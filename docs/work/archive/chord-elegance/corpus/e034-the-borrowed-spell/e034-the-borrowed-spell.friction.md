# Friction log: e034-the-borrowed-spell

### F1 — A spell whose title begins with "A"
- Kind: said-awkwardly
- Topic: world/states
- Construct: an entity title that begins with an article
- Found by: writer
- Wanted: The spells are books, and their titles are A Small Fire, A Long Sleep and A Loud Noise. The game prints the title as the title.
- First attempt:
```chord
create A Small Fire aka small fire, fire
  a thing, singular, proper, loose-spell
```
- What happened: `analysis.singular-plural-stopword-name`: "`A Small Fire`: write `singular of <its plural>` — a name with a small word inside it has its head before its last word". With a plural of a title that has none ("Small Fires") and `proper`, the game prints the title properly. Everywhere else the name needs a second article in front of its own: see F18.
- Final form: e034-the-borrowed-spell.story:379
```chord
create A Small Fire aka small fire, fire, red book
  a thing, singular of Small Fires, proper, loose-spell with neighbour the A Small Fire, comes-back
  on the trolley
```
- Cost: an invented plural for each of five titles
- Changed the puzzle: no

### F2 — The page knows Returning
- Kind: said-awkwardly
- Topic: characters-and-conversation/feelings-and-knowledge
- Construct: knows as a requirement (must know)
- Found by: writer
- Wanted: Once the page has read the spell in the right light, the page knows Returning, and casting it needs that.
- First attempt:
```chord
    make the player know returning when the player is in the Cistern Room
  the player must know returning: only-a-word
```
- What happened: `make Tibb know returning` works. Requiring it does not: `parse.must-predicate`, "Unknown predicate `know` after `must` — expected be, have, hold, wear, see, or reach." So I wrote `refuse when not Tibb knows returning`, and got `analysis.negated-requirement`: "Write `<subject> must <predicate>`", which is the form that had just been refused. The two messages send you round in a circle. A named condition holding the `not` passes.
- Final form: e034-the-borrowed-spell.story:31
```chord
define condition wordless: not Tibb knows returning
```
- Cost: a condition that exists only to carry a `not` past the compiler
- Changed the puzzle: no

### F3 — Pim calms down when the goose is a book again
- Kind: said-awkwardly
- Topic: characters-and-conversation/mood
- Construct: change mood of a person from another thing's clause
- Found by: writer
- Wanted: Turning the goose back calms Pim.
- First attempt:
```chord
  after the player returning
    change Pim's mood to calm
  end after
```
- What happened: `analysis.unknown-entity`: "No entity named `Pim's mood`." `change mood to` is only for the clause's owner. I next put the clause on Pim, `after the player returning the goose`: `analysis.head-counterpart-one-noun`. Then `after the player returning anything as the target`, on a person standing in the room: it compiled and never ran for the goose (scratch story). So Pim has a declared state for what his mood should have been, changed from the goose's clause, and everything reads the state.
- Final form: e034-the-borrowed-spell.story:641
```chord
  after the player returning
    change Pim to settled
    award goose-undone
  end after
```
- Cost: a second record of Pim's nerves beside his mood
- Changed the puzzle: no

### F4 — A wrong book empties the shelf
- Kind: read-well
- Topic: flow/each-blocks
- Construct: each over the things on a supporter
- Found by: writer
- What happened: The puzzle's whole rule is one field on each book and these three lines. `its` stays the book just placed while `the match` is each book on the shelf, so one wrong book throws them all, as meant.
- Final form: e034-the-borrowed-spell.story:66
```chord
    each shelved-spell
      move the match to the Quiet Bay when not its neighbour is in the quiet shelf
    end each
```

### F5 — Casting on a worn glove hurts, and he remembers
- Kind: said-awkwardly
- Topic: behavior/refusals
- Construct: two outcomes in one clause, each with effects
- Found by: writer
- Wanted: Cast on the glove while Corvin wears it, the spell hurts him and he hides the hand; cast on the empty glove, it makes the book.
- First attempt:
```chord
  on the player returning
    refuse when Corvin wears it and Corvin is hurt: hand-behind-back
    phrase book-bites when Corvin wears it
    change it to book when it is not worn
  end on
```
- What happened: It works, but an outcome that changes something cannot be a refusal, and refusals must lead, so there is no way to say "if he is wearing it, do this and stop". Every line that belongs to the empty glove has to repeat `when it is not worn`.
- Final form: e034-the-borrowed-spell.story:101
```chord
    refuse when it is guarded and it is worn: hand-hidden
    phrase book-bites when it is worn
    change it to guarded when it is worn
    phrase turned-back with old = it with new = its before when it is not worn
    move its before to the player's location when it is not worn
    move its before to the player when the player has it
    remove it when it is not worn
```
- Cost: the same test on seven lines of one clause
- Changed the puzzle: no

### F6 — Corvin keeps going back to his table
- Kind: said-awkwardly
- Topic: characters-and-conversation/goals
- Construct: a goal that repeats for as long as it is active
- Found by: writer
- Wanted: Left alone, Corvin goes back to his table and draws, over and over.
- First attempt:
```chord
  goal keep-drawing, low
    active when Corvin is clinging
    move to the Map Shop
    act corvin-draws
  end goal
```
- What happened: The goal ran its steps once, while its condition stayed true for four turns (scratch story: "Pim draws." printed once). A goal begins again only when its condition has gone false and come back. An `on every turn` with a chance says it, and is no longer a goal. In the story he does not leave the table and return to it; his hand does.
- Final form: e034-the-borrowed-spell.story:1114
```chord
  on every turn while Corvin is clinging and Corvin is here and not persuaded and one chance in 3
    phrase corvin-draws
  end on
```
- Cost: the thing Corvin most wants is not among his goals
- Changed the puzzle: no

### F7 — Two arguments, in either order
- Kind: read-well
- Topic: world/states
- Construct: a state reached by two facts in either order
- Found by: writer
- What happened: The half-way facts belong to the two things he is shown, and this line joins them in either order. It is used by his goal, by the scoring and by the kettle.
- Final form: e034-the-borrowed-spell.story:34
```chord
define condition persuaded: the waiting slip is shown and the old chart is remembered
```

### F8 — Corvin's guilt grows when he learns who has waited
- Kind: cannot-be-said
- Topic: characters-and-conversation/conscience
- Construct: a burden taken up during play
- Found by: writer
- Wanted: Learning that Berrin has waited weighs on Corvin from then on.
- First attempt:
```chord
    make Corvin know the-waiting, told, certain
    make Corvin burdened by the-waiting
```
- What happened: `parse.make-verb`: "Expected `wear`, `take off`, `know`, `remember`, `forget`, `stop remembering` or `start remembering` after the actor in the `make` statement." A burden can only be there from the start. One that is there from the start does nothing either: in a scratch story, six questions about the burden all answered `clear` (that part is K11). The guilt is told by the state of the slip.
- Final form: e034-the-borrowed-spell.story:1120
```chord
    phrase corvin-refuses when Corvin is clinging and not the waiting slip is shown and not the old chart is remembered
    phrase corvin-ashamed when Corvin is clinging and the waiting slip is shown and not the old chart is remembered
    phrase corvin-tempted when Corvin is clinging and not the waiting slip is shown and the old chart is remembered
    phrase corvin-willing when Corvin is clinging and the waiting slip is shown and the old chart is remembered
    phrase corvin-after when Corvin is freed
```
- Cost: the burden line in Corvin's block is there and has no effect
- Changed the puzzle: no

### F9 — Pim's accidents
- Kind: read-well
- Topic: characters-and-conversation/initiative
- Construct: a mood that causes something now and then
- Found by: writer
- What happened: The accidents happen, change the pot, and stop when Pim is settled. `one chance in 3` and `select cycling` say just what was meant. (Read from a state and not the mood: see F3.)
- Final form: e034-the-borrowed-spell.story:682
```chord
  on every turn while Pim is fretful and Pim is here and one chance in 3
    select cycling
      change the paste pot to toadlike
      phrase pim-sneezes-toad
    or
      change the paste pot to frilled
      phrase pim-sneezes-lace
    or
      change the paste pot to gluey
      phrase pim-sneezes-pot
    end select
  end on
```

### F10 — Whatever is given to the wrong person comes back
- Kind: said-awkwardly
- Topic: vocabulary/define-trait
- Construct: hand a given thing back, except to the right person
- Found by: writer
- Wanted: Give any library thing to the wrong person and it is handed straight back.
- First attempt:
```chord
define trait comes-back
  after the player giving
    move it to the player when not Threlkeld has it
    phrase handed-back with item = it when not Threlkeld has it
  end after
end trait
```
- What happened: See F22 for the version with a field. By this one Madam Threlkeld keeps anything she is given, the five spells included, which could leave the story impossible to finish; I saw that on reading it over and did not play it. What she may keep is now marked by a trait with nothing in it. An `after` clause of the thing's own and this one both run, which the primer leads you to doubt.
- Final form: e034-the-borrowed-spell.story:145
```chord
  after the player giving
    phrase not-due-here with item = it when Madam Threlkeld is here and not (it is a library-debt and Madam Threlkeld has it)
    phrase handed-back with item = it when not Madam Threlkeld is here and not (it is a library-debt and Madam Threlkeld has it)
    move it to the player when not (it is a library-debt and Madam Threlkeld has it)
  end after
```
- Cost: an empty trait, and one long condition written three times
- Changed the puzzle: no

### F11 — The index asks before it tells
- Kind: read-well
- Topic: characters-and-conversation/exchanges
- Construct: a topic row that asks a question back
- Found by: writer
- What happened: Asked again after the page had walked out without answering, the cat put its question again and took the answer. K14 says such a question is spent; asked from a topic row it is not.
- Final form: e034-the-borrowed-spell.story:479
```chord
  about "key", "gate key", "gate", "iron gate":
    phrase index-key-question
    then asks looking-or-finding

define exchange looking-or-finding for the tabby cat
  answer "find", "find it", "finding", "i want to find it", "to find it":
    phrase index-key-told
  answer "looking", "look", "looking for it", "i am looking for it", "both":
    phrase index-washes-paw
end exchange
```

### F12 — The index says where a thing is now
- Kind: read-well
- Topic: behavior/topic-tables
- Construct: a topic answer that changes when the thing has moved
- Found by: writer
- What happened: One phrase, `index-where`, answers for four books, and is right when the book is moved or carried: "In the Catalogue Room," when the page is standing there holding it.
- Final form: e034-the-borrowed-spell.story:488
```chord
  about "moths":
    phrase index-where with place = Moths's location
```

### F13 — Corvin takes the glove off himself
- Kind: read-well
- Topic: characters-and-conversation/goals
- Construct: a goal of walking, acting, undressing and giving
- Found by: writer
- What happened: It reads as the scene does. He undresses the hand through the real action, and waits with the glove if the page is elsewhere.
- Final form: e034-the-borrowed-spell.story:1104
```chord
  goal soak-the-hand, high
    active when persuaded and the basin is steaming
    act corvin-gets-up
    move to Corvin's Kitchen
    act corvin-soaks
    take off the grey glove
    give the grey glove to the player
    say corvin-asks-the-price to the player
```

### F14 — A thing in Lantern Lane
- Kind: diagnostic-misled
- Topic: world/doors
- Construct: placement in a room whose name has no article
- Found by: writer
- Wanted: Lanterns stand in Lantern Lane.
- First attempt:
```chord
  in Lantern Lane
```
- What happened: `analysis.trait-not-declared`: "Trait `in lantern lane` is not declared (`define trait in lantern lane`) and is not a v1 adjective." The message talks about traits, and nothing in it says that a placement must have `the`. The same for Tanner's Row and Corvin's Kitchen. Exits take the name without an article.
- Final form: e034-the-borrowed-spell.story:930
```chord
  in the Lantern Lane
```
- Cost: "in the Lantern Lane", "in the Tanner's Row"
- Changed the puzzle: no

### F15 — After the page shows the slip to Corvin
- Kind: said-awkwardly
- Topic: behavior/what-a-clause-can-bind
- Construct: naming a person as the second noun of a clause head
- Found by: writer
- Wanted: The slip reacts when it is shown to Corvin.
- First attempt:
```chord
  after the player showing Corvin
```
- What happened: `analysis.head-counterpart-bare-name`: "`Corvin` follows `showing` with no article or preposition ... Name the other noun with `the`, or with `at`, `for` or `from`: `after the player showing at Corvin`." The fix works, but English shows a thing `to` somebody, and `to` is not offered.
- Final form: e034-the-borrowed-spell.story:1038
```chord
  after the player showing for Corvin
```
- Cost: "showing for Corvin", "giving for Madam Threlkeld"
- Changed the puzzle: no

### F16 — Steady must be home before the fine is due
- Kind: diagnostic-misled
- Topic: behavior/requirements
- Construct: a must line whose subject has no article
- Found by: writer
- Wanted: The daybook is refused until Steady is home.
- First attempt:
```chord
    Steady must be home: nothing-due
```
- What happened: `parse.unknown-statement`: "Unknown statement `Steady` in `on` block." It does not say that a `must` line needs an article to be known as one. `Tibb must be lettered` met the same message. `Corvin gives the daybook to the player`, with no article, is fine.
- Final form: e034-the-borrowed-spell.story:1220
```chord
    the Steady must be home: nothing-due
```
- Cost: "the Steady"
- Changed the puzzle: no

### F17 — A card on the wall that can be read
- Kind: wrong-silently
- Topic: vocabulary/define-trait
- Construct: readable with no text
- Found by: writer
- Wanted: Reading the charter gives the same words as looking at it.
- First attempt:
```chord
  a thing, singular, scenery, readable
  in the Charter Room

  The library's rules, in brown ink.
```
- What happened: The card, compiled without a warning, read: "The shelving card reads:" and then nothing. The charter did the same. `readable` alone promises words and prints none.
- Final form: e034-the-borrowed-spell.story:782
```chord
  on the player reading, examining
    phrase charter-text
  end on
```
- Cost: six short descriptions nobody sees, and the real words moved to phrases
- Changed the puzzle: no

### F18 — The book each spell will stand beside
- Kind: wrong-silently
- Topic: vocabulary/define-trait
- Construct: an entity field given a name with no article
- Found by: writer
- Wanted: Each spell names its neighbour, and the goose names the book it was.
- First attempt:
```chord
  a thing, singular, turned with before A Loud Noise
```
- What happened: Gate-clean. In play: "One of the story's rules failed here: Field `before` is not supported here." Smallest change (scratch story): `with before A Loud Noise` fails in play; `with before Moths` compiles and prints "It was the Moths." for a proper name; `with before the Moths` prints "It was Moths." With `the` in front all is well, even in front of a name that has its own article.
- Final form: e034-the-borrowed-spell.story:631
```chord
  a thing, singular of geese, turned with before the A Loud Noise
```
- Cost: "the A Loud Noise" in five places
- Changed the puzzle: no

### F19 — Pim confesses once
- Kind: said-awkwardly
- Topic: characters-and-conversation/goals
- Construct: a goal that has been finished starts again
- Found by: writer
- Wanted: Pim blurts the confession out the first time the page comes in, and not every time.
- First attempt:
```chord
  goal confess, high
    active when the player is in the Bindery
    say pim-confesses to the player
  end goal
```
- What happened: He made the whole confession again each time the page came back: the goal starts over whenever its condition has been false and is true once more. Nothing in a goal says "once". The phrase itself now has a second wording for later visits.
- Final form: e034-the-borrowed-spell.story:1361
```chord
define phrase pim-confesses, stopping
```
- Cost: the once-ness of a goal lives in the words of a phrase
- Changed the puzzle: no

### F20 — A person hands something to the player
- Kind: platform-defect
- Topic: characters-and-conversation/goals
- Construct: a give step or an acting statement to the player
- Found by: writer
- Wanted: "Corvin gives you the grey glove."
- First attempt:
```chord
    give the grey glove to the player
```
- What happened: The platform prints "Corvin gives the grey glove to Tibb." and "Madam Threlkeld gives the recall notice to Tibb." In every other line the player is "you". The same comes from the statement `Berrin Oake gives the waiting slip to the player`.
- Final form: e034-the-borrowed-spell.story:1110
```chord
    give the grey glove to the player
```
- Cost: four sentences of the game name the player as a stranger
- Changed the puzzle: no

### F22 — The one person a thing may be given to
- Kind: wrong-silently
- Topic: vocabulary/define-trait
- Construct: an optional entity field tested in a trait clause
- Found by: writer
- Wanted: Everything is handed back, except by the person it is owed to.
- First attempt:
```chord
  data
    owed-to: optional entity
  after the player giving
    move it to the player when not its owed-to has it
```
- What happened: Gate-clean, and in play the clause stopped at the first carrier with no `owed-to`: "One of the story's rules failed here: Field `owed-to` is not supported here." An `optional` field that has been left out cannot be asked about, and the compiler does not say so. The thing given was gone.
- Final form: e034-the-borrowed-spell.story:134
```chord
define trait library-debt
end trait
```
- Cost: an empty trait in place of the field
- Changed the puzzle: no

### F23 — Showing it to Corvin or giving it to him is the same act
- Kind: said-awkwardly
- Topic: behavior/on-and-after
- Construct: two verbs in one clause head with a named second noun
- Found by: writer
- Wanted: Whether the page shows Corvin the slip or gives it to him, he reads it.
- First attempt:
```chord
  after the player showing, giving for Corvin
```
- What happened: `parse.head-gerund`: "Expected one action word after the comma, not `giving for Corvin`. List the actions with commas: `showing, giving, for, Corvin`." The suggestion is not a head either. Verbs may be listed, or a second noun named, and not both.
- Final form: e034-the-borrowed-spell.story:1045
```chord
  after the player giving for Corvin
    phrase corvin-slip-first when the old chart is rolled
    phrase corvin-slip-last when the old chart is remembered
    change the waiting slip to shown
    award corvin-persuaded when persuaded
  end after
```
- Cost: the same clause twice on the slip, the chart and the notice
- Changed the puzzle: no

### F24 — A cat asleep on the drawers
- Kind: wrong-silently
- Topic: world/prose-paragraphs-and-markers
- Construct: a present phrase, and the list of what is here
- Found by: writer
- Wanted: The room says in its own words that the cat is lying on the drawers, and does not then list a cat.
- First attempt:
```chord
  a person, unlisted, courteous, curious

  phrase present:
    The index is lying on top of the drawers, being a cat.
```
- What happened: The room printed "The index is lying on top of the drawers, being a cat." and then "You can see an index here." In a scratch story a thing and a person, each with and without `unlisted`, were all still listed after their own sentence. `unlisted` changed nothing I could see.
- Final form: e034-the-borrowed-spell.story:458
```chord
create the tabby cat aka index, cat, tabby
  a person, courteous, curious
  pronouns it
```
- Cost: the sentence was dropped, and the cat renamed so that the list reads well
- Changed the puzzle: no

### F25 — She says her piece, then hands over the notice
- Kind: wrong-silently
- Topic: characters-and-conversation/goals
- Construct: a give step after a say step
- Found by: writer
- Wanted: Madam Threlkeld speaks, and then gives you the notice.
- First attempt:
```chord
    say threlkeld-sends-you to the player
    give the recall notice to the player
```
- What happened: She spoke, and three turns later the notice was still hers; it came long after, when the page returned to the room. In a scratch story, where the two had not talked before, the same two steps ran on two turns running. After a talk, saying seems to open a conversation, and an open conversation holds the next step back. The steps in the other order work.
- Final form: e034-the-borrowed-spell.story:290
```chord
  goal hand-over-the-notice, high
    active when quiet
    give the recall notice to the player
    say threlkeld-sends-you to the player
  end goal
```
- Cost: an order of lines that matters; she gives it silently and explains a turn later
- Changed the puzzle: no

### F26 — Checking that the page knows Returning
- Kind: said-awkwardly
- Topic: characters-and-conversation/feelings-and-knowledge
- Construct: knows in a test's state line
- Found by: writer
- Wanted: The play script checks that the page knows Returning, in the words the story uses.
- First attempt:
```chord
  = Tibb knows returning
```
- What happened: The compiler takes `Tibb knows returning` as a condition. The test does not: "State assertion failed: Tibb knows returning. Could not parse expression: Tibb knows returning". The book has a state now, which also lets it be read anywhere once it has been met.
- Final form: e034-the-borrowed-spell.story:901
```chord
    change the Rede of Returning to legible when the player is in the Cistern Room
```
- Cost: a second record of what the page knows
- Changed the puzzle: no

### F27 — Two values for one phrase
- Kind: wrong-silently
- Topic: vocabulary/define-phrase
- Construct: a phrase statement with two values
- Found by: writer
- Wanted: The goose is named, and so is the book it becomes.
- First attempt:
```chord
    phrase turned-back with old = it and new = its before
```
- What happened: Gate-clean, and the turn printed an empty line. In a scratch story the smallest change was `and` to a second `with`. `and` joins two values in an `emit` line and in a `with` list on a kind line, so it is the natural guess here.
- Final form: e034-the-borrowed-spell.story:104
```chord
    phrase turned-back with old = it with new = its before when it is not worn
```
- Cost: none, once known
- Changed the puzzle: no

### F28 — What Madam Threlkeld will never do
- Kind: wrong-silently
- Topic: characters-and-conversation/principles
- Construct: never, answers honestly, temperament and personality words
- Found by: writer
- Wanted: Madam Threlkeld is honest and stubborn, never lies and keeps her promises, and it shows.
- First attempt:
```chord
  temperament duty over desire
  never lies
  never breaks a promise
  answers honestly
```
- What happened: I made a scratch copy of the finished story without any principle, temperament, personality word, burden or knowledge line, on her or on anybody else (the page's own knowledge apart), and played the same script of some 260 turns. What the game printed was the same to the letter. The guide says they "are read by the conversation layers"; an author has no way to learn from the compiler that nothing in this story reads them.
- Final form: e034-the-borrowed-spell.story:276
```chord
  temperament duty over desire
  never lies
  never breaks a promise
  answers honestly
```
- Cost: her character is all in the words of her phrases
- Changed the puzzle: no

### F29 — Talking to Corvin a second time
- Kind: platform-defect
- Topic: characters-and-conversation/greetings
- Construct: a second TALK TO while the talk is open
- Found by: writer
- Known: K21
- First attempt:
```chord
  on return: phrase corvin-again
```
- Final form: e034-the-borrowed-spell.story:1142
```chord
define greetings for Corvin
  first time:
    phrase corvin-hello
    then asks from-the-library
  on return: phrase corvin-again
end greetings
```

### F30 — The cat's answer for a book on or off its shelf
- Kind: said-awkwardly
- Topic: behavior/topic-tables
- Construct: two topic lines for the two states of another thing
- Found by: writer
- Known: K16
- First attempt:
```chord
    phrase index-goose when Pim is fretful
    phrase index-noise when Pim is settled
```
- Final form: e034-the-borrowed-spell.story:486
```chord
    phrase index-goose when not Pim is settled
    phrase index-noise when Pim is settled
```

### F31 — A book reacts to being put on this shelf only
- Kind: wrong-silently
- Topic: vocabulary/define-trait
- Construct: a named second noun on a trait's clause head
- Found by: writer
- Known: K5
- First attempt:
```chord
  after the player putting the quiet shelf
```
- Final form: e034-the-borrowed-spell.story:64
```chord
    phrase shelf-throws with item = it when it is in the quiet shelf and not its neighbour is in the quiet shelf
```

### F32 — Showing it to Corvin, with the word "to"
- Kind: diagnostic-misled
- Topic: behavior/on-and-after
- Construct: naming a person as the second noun of a clause head
- Found by: reader
- Wanted: The slip reacts when it is shown to Corvin.
- First attempt: the line in the compile log (compile 2)
```chord
  after the player showing Corvin
```
- What happened: The message offers "`the`, or ... `at`, `for` or `from`", and F15 concludes that `to` is not offered. It is not in the message, but it works. In a scratch copy I changed every `showing for`, `giving for` to `showing to`, `giving to`; it compiled, and the whole script printed the same to the letter. The guide says so in half a sentence ("`giving to Tobias` works as you would read it"), after a list of prepositions that leaves `to` out. The primer's list leaves it out too.
- Final form: e034-the-borrowed-spell.story:1038
```chord
  after the player showing for Corvin
```
- Cost: nine clause heads in the story read "for" where English says "to", for nothing
- Changed the puzzle: no

### F33 — Casting the spell at nothing
- Kind: two-ways
- Topic: vocabulary/define-action
- Construct: a story verb whose noun may be left out
- Found by: reader
- Wanted: The page casts Returning. If the page names nothing to cast it on, the game asks for something.
- First attempt: the line the intent suggests; the log shows no try at it
```chord
define action returning
  grammar
    cast returning on or at or over the target
    cast returning
  the target must be visible
  refuse when wordless: only-a-word
  refuse without target: returning-at-what
  otherwise refuse nothing-to-return
```
- What happened: The story has a second action, `murmuring`, only for the command with no noun. `refuse without <slot>` is documented on the guide page and is not in the primer. In a scratch copy the one action above does the work of both, and all 35 judged cards pass. It also mends a drift from the intent, "Cast before it is learned, it is only a word": the finished story answers an early `cast returning on ladder` with "You say the word, and nothing changes", and the scratch copy with "It is only a word, and nobody has taught it to you."
- Final form: e034-the-borrowed-spell.story:188
```chord
define action murmuring
  grammar
    cast returning
    say returning
  refuse when wordless: only-a-word
  phrase returning-at-what
```
- Cost: a second verb, and the same refusal in three places
- Changed the puzzle: no

### F34 — One kettle, one basin
- Kind: said-awkwardly
- Topic: vocabulary/define-action
- Construct: a story verb that concerns one particular thing
- Found by: reader
- Wanted: The page pours the kettle into the basin.
- First attempt: the line the intent suggests, on the kettle (scratch copy)
```chord
  on the player pouring the basin
```
- What happened: Two refusals. `analysis.head-counterpart-one-noun`: "`pouring` acts on one thing, so this head cannot name `the basin` as a second", though the action's own grammar has a source and a vessel. `analysis.story-action-on-clause`: "it runs a thing's `after` clauses and the `on` clauses of its traits, never a thing's own `on` clause." Asking inside the action fails as well: `the vessel must be the basin: pour-elsewhere` is `analysis.slot-identity-test`, "asks which thing the player named". So the story has a trait that only the kettle carries, and an empty trait that only the basin carries.
- Final form: e034-the-borrowed-spell.story:178
```chord
define trait washbowl
end trait

  the vessel must be a washbowl: pour-elsewhere
```
- Cost: two traits, each with one carrier, and the kettle's behaviour a thousand lines from the kettle
- Changed the puzzle: no

### F35 — She gives back what is not hers
- Kind: said-awkwardly
- Topic: behavior/on-and-after
- Construct: the other noun of a giving clause, named in the body
- Found by: reader
- Wanted: "If something needed is given to the wrong person, it comes back." This is something people do, whatever they are given.
- First attempt: the line the intent suggests, on Berrin Oake (scratch copy)
```chord
  after the player giving
    phrase handed-back with item = the item
    move the item to the player
  end after
```
- What happened: `analysis.unknown-entity`: "No entity named `item`." The guide says "There is no word in the body for the other noun". A person can hear that she was given something and cannot say what. The rule therefore sits on every gift, as a trait on each, and there the same gap shows from the other side: the clause cannot name who was given it. That is why the test for Madam Threlkeld is that she `is here`, and why the reply has nobody in it: "The waiting slip is looked at, turned over, and handed back to you." It also depends on remembering every gift. The kettle has no `comes-back`: in a scratch copy with only the script changed, Berrin Oake kept it ("You can't reach the kettle."). If the basin has not been filled by then, Corvin's hand can never be soaked.
- Final form: e034-the-borrowed-spell.story:145
```chord
  after the player giving
    phrase not-due-here with item = it when Madam Threlkeld is here and not (it is a library-debt and Madam Threlkeld has it)
    phrase handed-back with item = it when not Madam Threlkeld is here and not (it is a library-debt and Madam Threlkeld has it)
```
- Cost: a trait on thirteen things, a sentence with no person in it, and one thing missed that can make the story impossible to finish
- Changed the puzzle: no

### F36 — Left to right along the shelf
- Kind: said-awkwardly
- Topic: world/placing-and-wearing
- Construct: the order of things on a supporter
- Found by: reader
- Wanted: Five spells stand left to right. Fire is first, Rain is beside it, Moths does not touch Rain, and A Loud Noise is last and does not touch A Long Sleep.
- First attempt: the lines the story settled on; the log shows no try at a position
```chord
    neighbour: entity
```
- What happened: No form I found in the primer or the guide says where a thing stands on a supporter, or what it stands next to. The story asks instead whether one other book is on the shelf already, so the rule is about the order of putting and not about places. In a scratch copy with only the script changed: fire, rain, sleep and moths on the shelf, take rain off, put the noise, put rain back. The game declares the shelf solved, then lists "A Small Fire, A Long Sleep, Moths, A Loud Noise, and Rain on Request." Rain is last, by the window, and the room says the books stand "in good order". F4 praises these lines as "the puzzle's whole rule"; they are half of it. A Small Fire has to name itself as its own neighbour.
- Final form: e034-the-borrowed-spell.story:64
```chord
    phrase shelf-throws with item = it when it is in the quiet shelf and not its neighbour is in the quiet shelf
```
- Cost: two of the card's rules (who must not touch whom) are never tested
- Changed the puzzle: yes, from places on a shelf to an order of putting

### F37 — In any other light the pages are blank
- Kind: said-awkwardly
- Topic: flow/select-on-a-value
- Construct: an otherwise arm in select on
- Found by: reader
- Wanted: The book shows a recipe in the Amber Room and the spell in the Cistern Room, and is blank anywhere else.
- First attempt: the lines the intent suggests (scratch copy)
```chord
    select on the player's location
      when cistern-room
        phrase rede-read
      when amber-room
        phrase rede-soup
      otherwise
        phrase rede-blank
    end select
```
- What happened: `parse.select-body`: "Expected `when <value>` arm in `select on`, got `otherwise`." There is no arm for the rest. "Anywhere else" has to be written as a list of the rooms it is not, and the list grows with each room that matters. `otherwise` is a Chord word already, in `otherwise refuse`.
- Final form: e034-the-borrowed-spell.story:896
```chord
    phrase rede-known when the Rede of Returning is legible
    phrase rede-blank when the Rede of Returning is shy and the player is not in the Amber Room and the player is not in the Cistern Room
    phrase rede-soup when the Rede of Returning is shy and the player is in the Amber Room
    phrase rede-read when the Rede of Returning is shy and the player is in the Cistern Room
    change the Rede of Returning to legible when the player is in the Cistern Room
```
- Cost: seven lines that each carry their own test, and the `change` must stay below the phrases that read the state
- Changed the puzzle: no

### F38 — A small gesture, now and then
- Kind: said-awkwardly
- Topic: characters-and-conversation/manner
- Construct: a manner beat that comes only sometimes
- Found by: reader
- Wanted: Now and then Madam Threlkeld winces at the noise while she talks.
- First attempt: the lines in the story
```chord
  when noisy:
    beat "Something bangs in another room. She shuts her eyes until it has finished."
    beat "She moves the date stamp a quarter of an inch, and then moves it back."
```
- What happened: A beat is printed with every answer, and two beats take strict turns. Eight questions to her in a row print each of these four times. The beat also comes before the reply whatever the reply says, so Corvin's first line reads "The gloved hand goes on ruling a line while he talks." and then "his right hand stops". The guide page says only that beats rotate, and shows only `when <the person> is <mood>`. In a scratch copy `when noisy and one chance in 3:` compiled and thinned the beats from ten in the whole script to two; nothing on the page suggests it.
- Final form: e034-the-borrowed-spell.story:344
```chord
define manner for Madam Threlkeld
  when noisy:
    beat "Something bangs in another room. She shuts her eyes until it has finished."
    beat "She moves the date stamp a quarter of an inch, and then moves it back."
```
- Cost: a gesture that should be noticed once becomes a tic
- Changed the puzzle: no

### F39 — What the page is carrying
- Kind: platform-defect
- Topic: world/creating-things
- Construct: the inventory list of several things
- Found by: reader
- Known: K10
- First attempt: "a gate key, Rede of Returning, recall notice" is what INVENTORY prints
```chord
create the gate key aka key, black key
  a thing, singular, comes-back
```
- Final form: e034-the-borrowed-spell.story:853
```chord
create the gate key aka key, black key
  a thing, singular, comes-back
```
