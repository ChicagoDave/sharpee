# Friction log: Aunt Ida's Last Game

The story is in four files: `e002-paper-trail-of-aunt-ida.story` holds the header and the chapters, `house.chord` the rooms, `people.chord` the people, and `hunt.chord` the cards and puzzles. `words.chord` holds most of the prose. First attempts were written before the compiler saw them, except where an entry says so.

Where the story and the intent file have drifted apart: Silas's vague answer is for SHOW only (F15); Lottie asks about the secret even when she has told it (F10); Bertram's uneasiness about the stolen card is a fixed answer and does not grow (F21); nothing in the terminal shows the chapter titles, which the guide says go to a channel of their own.

### F1 — Gong strokes that begin again after a wrong count
- Kind: said-awkwardly
- Topic: flow/ordinal-blocks
- Construct: first time / second time, counted from a reset
- Found by: writer
- Wanted: Each stroke has its own words, and after Mrs Pell says the count was wrong the next stroke is ONE again.
- First attempt:
```chord
  on the player ringing
    first time
      phrase stroke-one
    second time
      phrase stroke-two
```
- What happened: Ordinals count every ring since the story began and nothing resets them. In a scratch story with two ordinals, the third ring, after the count had been judged, printed nothing at all. The guide says as much ("the Nth time the enclosing clause fires"), but there is no way to start the count again.
- Final form: hunt.chord:246
```chord
  on the player ringing, attacking
    raise the gong's strokes by 1
    restart the gong's hush
    phrase stroke-one when the gong's strokes is 1
    phrase stroke-two when the gong's strokes is 2
    phrase stroke-three when the gong's strokes is 3
    phrase stroke-four when the gong's strokes is 4
    phrase stroke-more when the gong's strokes is more than 4
  end on
```
- Cost: a counter, and five `when` suffixes that each name the counter in full
- Changed the puzzle: no

### F2 — Saying a line for one card and one frame
- Kind: read-well
- Topic: vocabulary/define-trait
- Construct: the slot must be its field
- Final form: hunt.chord:23
```chord
    refuse when it is pinned: card-stays-pinned
    it must be understood: only-a-guess
    the frame must be its portrait: clip-gapes
    change it to pinned
    move it to the Portrait Passage
    phrase clip-closes with card = it
  end on
```

### F3 — A score every rhyme card can earn
- Kind: wrong-silently
- Topic: flow/scoring
- Construct: score on a trait, awarded by each carrier
- Found by: writer
- Wanted: Each of the five cards scores five points when found and ten when pinned, said once in the trait they share.
- First attempt:
```chord
define trait rhyme
  score found worth 5
  score placed worth 10
```
- What happened: The trait pays once for all its carriers together. With two cards pinned the score had risen by one card's worth, and with all else done SCORE said "You have achieved a perfect score of 40 points!" although only two cards were pinned. The only clue was an error about a rank: `Rank "Niece After All" sits at 100, above the 40 points this story declares`. The guide page says a trait owns "a score every entity composed with it can grant". Smallest case (scratch story): two gems with a trait that awards `found` on touching; touching both gives 5 of 5.
- Final form: hunt.chord:62
```chord
  after the player pinning
    award placed
  end after
```
- Cost: two `score` lines, an `on every turn` clause and an `after` clause copied onto five cards
- Changed the puzzle: no

### F4 — Silas must be awake
- Kind: diagnostic-misled
- Topic: behavior/requirements
- Construct: must line whose subject is a named person
- Found by: writer
- Wanted: Silas has to be awake before he can be shown anything.
- First attempt:
```chord
    Great-Uncle Silas must be awake: silas-snores
```
- What happened: ``Unknown statement `Great-Uncle` in `on` block.`` In a scratch story plain `Silas must be awake: snores` gives ``Unknown statement `Silas` in `on` block.`` A proper name cannot open a `must` line, because the subject has to start in lower case, and the message neither says so nor mentions `must`. The page says "a name (`the player`, `the secateurs`) anywhere".
- Final form: hunt.chord:356
```chord
    refuse when Great-Uncle Silas is napping: silas-snores
```
- Cost: the requirement is written as a prohibition
- Changed the puzzle: no

### F5 — The receipts is read
- Kind: said-awkwardly
- Topic: behavior/conditions
- Construct: is / are with a plural thing
- Found by: writer
- Wanted: Ask about the receipts, which are a plural thing and declared `plural`.
- First attempt:
```chord
    phrase bertram-owns-up when the receipts are admitted
```
- What happened: ``Unknown predicate `are` — expected is, is a, is in, has, holds, wears, feels, knows, remembers, or can see/reach/hear.`` The kind line insists that I say the name is plural, and then every condition has to treat it as singular.
- Final form: people.chord:248
```chord
    change the receipts to admitted when the receipts is read
    phrase bertram-owns-up when the receipts is admitted
    phrase bertram-what-doctor when not the receipts is admitted
```
- Cost: six lines that read as bad English
- Changed the puzzle: no

### F6 — A dial that is set to a year
- Kind: said-awkwardly
- Topic: world/kinds-traits-and-settings
- Construct: numbers as the values of a settable thing
- Found by: writer
- Wanted: The hatbox dial is set to 1919, and any other year only clicks.
- First attempt:
```chord
create the brass dial
  a thing, singular, scenery, settable
  states, reversible: 1900, 1888, 1896, 1904, 1919

  after the player setting to 1919
    phrase dial-falls
```
- What happened: ``Expected a comma-separated list of state names.`` for each number. My second try put the number in a grammar line, `dial 1919`, and got ``Unexpected `1919` in a grammar pattern.`` Comparing the rest-of-the-line text with "1919" does work, and no guide page I read shows that a text slot can be compared at all. A combination lock is the commonest use of a dial.
- Final form: hunt.chord:455
```chord
define action dialling while the player is in the Dressing Room
  grammar
    set [the] dial to the number
    turn [the] dial to the number
    dial the number
  the number takes the rest of the line
  change the brass dial to astray
  change the brass dial to aligned when the number is "1919"
  phrase dial-clicks when the brass dial is astray
  phrase dial-falls when the brass dial is aligned

```
- Cost: a story verb standing in for the standard SET, claimed only in one room, and a state that means "the number is right"
- Changed the puzzle: no

### F7 — Asking Silas the same thing twice in a row
- Kind: wrong-silently
- Topic: characters-and-conversation/topic-recency
- Construct: <topic> is fresh
- Found by: writer
- Wanted: Silas notices if he is asked about dinner twice in a row, and has forgotten a while later.
- First attempt:
```chord
  about "dinner", "tea", "lunch":
    phrase silas-you-just-asked when dinner is fresh
    phrase silas-dinner when dinner is not fresh
```
- What happened: It compiled and `is fresh` was never true. In scratch stories `is fresh`, `is recent` and `is stale` stayed false straight after the topic was asked, on later turns, for a hyphenated topic, for a topic the person `knows`, for a thread's key, for an exchange's key, and in a `refuse when` row. `dinner was discussed` did become true. The page does not say what makes a topic fresh.
- Final form: people.chord:283
```chord
    phrase silas-you-just-asked when Great-Uncle Silas's dinnerless is less than 4
    phrase silas-dinner when not Great-Uncle Silas's dinnerless is less than 4
    set Great-Uncle Silas's dinnerless to 0
```
- Cost: a counter on Silas, raised every turn and kept under a ceiling, which is a hand-made clock for one topic
- Changed the puzzle: no

### F8 — A state called wary
- Kind: diagnostic-misled
- Topic: characters-and-conversation/feelings-and-knowledge
- Construct: a state word that is also a disposition word
- Found by: writer
- Wanted: Lottie is wary of you, and then trusting, and answers differently.
- First attempt:
```chord
  states, reversible: wary, trusting
  ...
    phrase lottie-told when Lottie is trusting
    phrase lottie-asks-secret when Lottie is wary
```
- What happened: ``analysis.phrase-overlap: `lottie-told` and `lottie-asks-secret` can both match the same state``. They cannot: they are two states of one list. In a scratch story the same two lines are clean with `guarded, trusting` and fail with `wary, trusting`. `wary` is also a disposition (`feels wary of`), so the overlap check seems to read it as one. Declaring the state gives no warning. This differs from K16, which is about the states of another thing.
- Final form: people.chord:159
```chord
  states, reversible: guarded, trusting
```
- Cost: a word I had to avoid; `guarded` is close
- Changed the puzzle: no

### F9 — What Bertram says before and after the receipts
- Kind: diagnostic-misled
- Topic: behavior/topic-tables
- Construct: two topic lines for two states of another thing
- Found by: writer
- Known: K16
- First attempt:
```chord
    phrase bertram-owns-up when the receipts is admitted
    phrase bertram-what-doctor when the receipts is folded
```
- Final form: people.chord:249
```chord
    phrase bertram-owns-up when the receipts is admitted
    phrase bertram-what-doctor when not the receipts is admitted
```

### F10 — A question asked only sometimes
- Kind: said-awkwardly
- Topic: characters-and-conversation/exchanges
- Construct: then asks <exchange> when <condition>
- Found by: writer
- Wanted: Lottie asks whether you can keep a secret only if she has not already told it.
- First attempt:
```chord
    then asks can-you-keep-a-secret when Lottie is guarded
```
- What happened: ``Expected an exchange key after `then asks` — a single kebab-case word naming a `define exchange` of the same owner.`` (met first on Silas's greeting, in a scratch story). `then asks` is the one statement in a row that takes no `when`, and rows cannot be split by a condition either. A person's own clause cannot ask at all: `then asks` in `on the player showing the white card` is `parse.then-context`.
- Final form: people.chord:309
```chord
    phrase lottie-told when Lottie is trusting
    phrase lottie-asks-secret when Lottie is guarded
    then asks can-you-keep-a-secret
```
- Cost: she asks every time, so I rewrote the "already told" line to end in a question that a yes will fit
- Changed the puzzle: no

### F11 — How long until Silas forgets you
- Kind: two-ways
- Topic: characters-and-conversation/greetings
- Construct: on return, after a while / remembers for <n> turns
- Found by: writer
- Wanted: Silas remembers you for about twenty-five turns, and after that his greeting is that of a man who has never met you.
- First attempt:
```chord
  on return, when not Silas remembers Win:
    phrase silas-who-are-you
    then asks your-name
```
- What happened: ``Expected an absence word after `on return,` — the vocabulary: `again so soon`, `after a while`, `after days`.`` So a person has two clocks for one idea: `remembers for 25 turns`, which I set, and the greeting's absence words, whose lengths I found nowhere. Nor does a longer absence fall back on a shorter one. After 37 turns away `after a while` did not fire and he said "Ah, Win. Come and sit in the warm.", because that was `after days` and I had no such row. A day in that sense is under forty turns.
- Final form: people.chord:263
```chord
  on return, after a while:
    phrase silas-who-are-you
    then asks your-name
  on return, after days:
    phrase silas-who-are-you
    then asks your-name
```
- Cost: the same row written twice, and Silas's real memory is used only for his glance when you walk in
- Changed the puzzle: no

### F12 — Bertram runs off at once
- Kind: wrong-silently
- Topic: characters-and-conversation/exchanges
- Construct: leave, in a topic row, with a goal waiting
- Found by: writer
- Wanted: Told of a hiding place, Bertram leaves the room that moment.
- First attempt:
```chord
    change Cousin Bertram to digging
    phrase bertram-hurries-off
    leave
```
- What happened: The words said he had gone and he was still there. He stood in the Parlour for four more turns and slapped my wrist again. The guide says `leave` "carries them out of the scene", and it also says a goal is suspended during a conversation, but not that `leave` lets the conversation go on. In a scratch story a person with `goal ... move to the Yard` and `leave` in the row was in the room for four more LOOKs and gone at the fifth. The player saying GOODBYE frees him at once.
- Final form: people.chord:238
```chord
    change Cousin Bertram to digging
    phrase bertram-hurries-off
    Cousin Bertram goes east
```
- Cost: `Cousin Bertram goes east` takes his first step by hand, so the row has to know the map, and the goal does the rest
- Changed the puzzle: no

### F13 — People who are doing something when you walk in
- Kind: wrong-silently
- Topic: world/per-entity-phrase-overrides
- Construct: phrase present on a person
- Found by: writer
- Wanted: The room says "Cousin Bertram is standing guard over his own medals" in place of listing him.
- First attempt:
```chord
  phrase present while Cousin Bertram is boasting:
    Cousin Bertram is standing guard over his own medals.
```
- What happened: The line prints and he is listed as well: "Cousin Bertram is standing guard over his own medals." and then "You can see Cousin Bertram here." The word `unlisted` is accepted on a person and changes nothing (scratch story: a person and a pot, both listed twice over). Two `present` lines with different `while` gates are ``Phrase `great-uncle-silas.present` is declared twice``, and a gated phrase inside one `present` line is `analysis.phrase-in-phrase`. The reference says only that `unlisted` is for containers and supporters.
- Final form: people.chord:60
```chord
  phrase detail while Cousin Bertram is digging:
    He has taken off the blazer, and he is not going to say why.
```
- Cost: nobody is described as doing anything until examined
- Changed the puzzle: no

### F14 — Reading the notice by the gong
- Kind: wrong-silently
- Topic: world/kinds-traits-and-settings
- Construct: readable without a text
- Found by: writer
- Wanted: The notice, the cards and the letter say their words whether you read them or look at them.
- First attempt:
```chord
create the notice aka gong notice
  a thing, singular, scenery, readable
```
- What happened: READ NOTICE printed "The notice reads:" and nothing after it. `readable` compiles without a `with text`, and nothing warns that it has nothing to say. With a text, the words have to be written twice, once for EXAMINE and once for READ.
- Final form: hunt.chord:376
```chord
extend action examining
  grammar
    read the target
```
- Cost: none in the end; the extension on the guide page fits exactly
- Changed the puzzle: no

### F15 — Silas takes only the right thing
- Kind: cannot-be-said
- Topic: behavior/what-a-clause-can-bind
- Construct: the item, inside a person's own giving or showing clause
- Found by: writer
- Wanted: Whatever you hand Silas, he says something kind and hands it back, unless it is the trimmer.
- First attempt:
```chord
create Great-Uncle Silas
  on the player showing, giving
    the item must be a keepsake: silas-very-nice
```
- What happened: ``No entity named `item`.`` A person's clause knows that something was given and has no word for what. A narrowed clause beside a general one (`on the player showing the wick trimmer` and `on the player showing`) is `analysis.duplicate-clause`. Splitting them, the trimmer's on the trimmer and the general one on Silas, works for showing. For giving, when Silas's clause ended in `refuse`, his refusal won over the trimmer's own clause and the puzzle could not be solved that way.
- Final form: hunt.chord:4
```chord
define trait hunters-own
  on the player giving
    refuse not-for-me
  end on
end trait
```
- Cost: Silas's kind words are kept for SHOW. Being given things is refused by a trait on every object, in words that are not his
- Changed the puzzle: yes: giving Silas the wrong thing no longer gets the vague answer in the intent file

### F16 — Show it or give it
- Kind: said-awkwardly
- Topic: behavior/on-and-after
- Construct: several gerunds with one counterpart
- Found by: writer
- Wanted: Showing Silas the trimmer and giving it to him do the same thing.
- First attempt:
```chord
  on the player showing, giving the wick trimmer
```
- What happened: ``Expected one action word after the comma, not `giving the wick trimmer`. List the actions with commas: `showing, giving, the, wick, trimmer`.`` The suggested line is not Chord either. A head may list gerunds or name a second noun, and not both.
- Final form: hunt.chord:364
```chord
  on the player giving to Great-Uncle Silas
    refuse when Great-Uncle Silas is napping: silas-snores
    the yellow card must be puzzling: silas-already-told
    change the yellow card to understood
    award light-kept
    move the green card to the player
    phrase silas-remembers
  end on
```
- Cost: eight lines copied whole
- Changed the puzzle: no

### F17 — Waking Silas
- Kind: wrong-silently
- Topic: behavior/what-a-clause-can-bind
- Construct: on the player waking, on a person
- Found by: writer
- Wanted: WAKE SILAS wakes him.
- First attempt:
```chord
create Great-Uncle Silas
  on the player waking
    change Great-Uncle Silas to awake
```
- What happened: It compiled, and WAKE SILAS answered "I don't understand that." The standard `waking` is only the player waking up ("You're already awake.") and takes no noun, so a clause for it on somebody else can never run. The compiler knows the action's slots and says nothing.
- Final form: people.chord:18
```chord
define action rousing
  grammar
    wake or rouse the sleeper
    wake up the sleeper
    wake the sleeper up
  the sleeper must be reachable
  otherwise refuse not-asleep
```
- Cost: a story verb and a trait with one carrier, which prints a line so that the thing's `after` clause can do the work
- Changed the puzzle: no

### F18 — Perry's pronoun in Perry's description
- Kind: wrong-silently
- Topic: vocabulary/define-pronouns
- Construct: {pronoun:…} in a description
- Found by: writer
- Wanted: Every sentence about Perry uses the pronoun set I declared, without my typing the word.
- First attempt:
```chord
  A thin person of no particular age in a velvet jacket, with a pencil behind
  each ear. {capitalize pronoun:subject Perry} sets the crossword.
```
- What happened: The player saw "{capitalize pronoun:subject Perry} sets the crossword for a London newspaper.", braces and all, and the compiler was silent. In a phrase the marker works, but only as `{pronoun:subject}` after `{who}`; a wrong form such as `{pronoun:who}` makes the whole phrase vanish (scratch story). The guide mentions `{pronoun:…}` once and never shows a complete one; I found the spelling in the generated API reference. The declared set cannot be typed by the player either: EXAMINE THON finds nothing.
- Final form: words.chord:326
```chord
  perry-is-shown:
    {who} holds it up to the light. Then {pronoun:subject} hands it back with {pronoun:possessive} best
    manners. "No hidden message," says Perry. "How disappointing."
```
- Cost: the word is typed by hand in the description, in the table lines and in Mrs Pell's speech
- Changed the puzzle: no

### F19 — Examine her
- Kind: platform-defect
- Topic: world/people
- Construct: her, for the woman last named
- Found by: writer
- Wanted: After EXAMINE LOTTIE, EXAMINE HER means Lottie.
- First attempt:
```chord
create Lottie
  a person, proper
  pronouns she
```
- What happened: "There is nothing of that sort here, or nothing anyone will admit to." (my wording of `parser-entity-not-found`). Steps in a scratch story: a person with `pronouns she`, then `examine joan`, then `examine her`: "You can't see any such thing." `examine them` for the person with a declared set was understood.
- Final form: people.chord:154
```chord
create Lottie
  a person, proper, curious, honest, well-brought-up
  pronouns she
```
- Cost: none; I left it
- Changed the puzzle: no

### F20 — Lottie calls after you
- Kind: wrong-silently
- Topic: characters-and-conversation/exchanges
- Construct: on leaving, in an exchange
- Found by: writer
- Wanted: If you walk off without answering, Lottie calls "I didn't say it yet!"
- First attempt:
```chord
  on leaving:
    phrase lottie-calls-after
```
- What happened: Nothing printed when I went east with the question open, and in a scratch story nothing printed for GOODBYE either. The page says the row "fires when the player does something instead of replying". If it runs, its line is lost with the room the player has left. Unlike K14, asking about the subject again did open the question again.
- Final form: people.chord:331
```chord
  on leaving:
    phrase lottie-calls-after
```
- Cost: a row the player never hears; I kept it as what I meant
- Changed the puzzle: no

### F21 — Bertram's stolen card on his conscience
- Kind: wrong-silently
- Topic: characters-and-conversation/conscience
- Construct: burdened by, and is breaking
- Found by: writer
- Known: K11
- First attempt:
```chord
  knows the-theft, witnessed, certain
  burdened by the-theft
  ...
    phrase bertram-cracks when Cousin Bertram is breaking
```
- Final form: people.chord:245
```chord
    phrase bertram-cracks when the receipts is admitted
    phrase bertram-red when not the receipts is admitted
```

### F22 — Who these people are, in the words made for it
- Kind: said-awkwardly
- Topic: characters-and-conversation/principles
- Construct: personality, temperament and never, with nothing that reads them
- Found by: writer
- Wanted: Mrs Pell will not break her promise to Ida, because she is a person who never breaks a promise.
- First attempt:
```chord
  a person, proper, loyal, stubborn
  temperament duty over love
  never breaks a promise
```
- What happened: The lines compile and do nothing here. I copied the finished story, took out every personality word, the temperament, the principle, `answers honestly` and `burdened by`, and played the whole script again: not one word of the output changed. Her refusal is a `must` line about the gong, and it is where her character really is. No page says how to tell the platform that opening the door would break the promise, or that telling would.
- Final form: people.chord:350
```chord
    the bronze gong must be answered: pell-keeps-the-rule
```
- Cost: a dozen words and lines that describe people to the reader of the source and to nobody else
- Changed the puzzle: no

### F23 — Bertram digs for a good while and comes home
- Kind: said-awkwardly
- Topic: characters-and-conversation/goals
- Construct: a goal that waits some turns, then changes a state
- Found by: writer
- Wanted: One errand: walk to the Boathouse, dig for ten turns or so, walk back, be yourself again.
- First attempt:
```chord
  goal dig-for-it, high
    active when Bertram is digging
    move to the Boathouse
    act bertram-digs
    wait for the errand has expired
    move to the Parlour
    change Bertram to guarding
  end goal
```
- What happened: In a scratch story the last line gives ``Unrecognized goal line: `change Old Ann to idle` — expected `active when`, seek, acquire, wait for, move to, act, say, give, drop, or an action's own words``. So a goal cannot end by resetting itself, and `wait for` is checked once (K15). A timer would need fourteen named turns, because it "never sees a number". What is one paragraph of behaviour became two goals, a third state, a counter and two `on every turn` clauses, and the length of the dig includes the walk.
- Final form: people.chord:75
```chord
  on every turn while Cousin Bertram is digging
    raise Cousin Bertram's spadework by 1
    change Cousin Bertram to returning when Cousin Bertram's spadework is at least 14
  end on

  on every turn while Cousin Bertram is returning and Cousin Bertram is in the Parlour
    change Cousin Bertram to boasting
    set Cousin Bertram's spadework to 0
  end on
```
- Cost: two goals, one extra state, one counter, two every-turn clauses
- Changed the puzzle: no

### F24 — A front door standing open
- Kind: diagnostic-misled
- Topic: world/doors
- Construct: starts open on a door
- Found by: writer
- Wanted: The front door is open when the story begins.
- First attempt:
```chord
  a door, singular, starts open
```
- What happened: ``starts open` requires `openable` composed on this entity.`` The message is right about what to write. The doors page says "`a door` starts closed (`starts open` overrides)", and a plain `a door, singular` can be opened and closed in play without the word.
- Final form: house.chord:14
```chord
  a door, singular, openable, starts open
```
- Cost: one redundant word
- Changed the puzzle: no

### F25 — A derived test and a man in a hurry
- Kind: platform-defect
- Topic: tooling/sharpee-test
- Construct: derived test of a refusal while an every-turn clause moves the state on
- Found by: writer
- Wanted: Bertram will not be distracted while he is on his way home.
- First attempt:
```chord
    refuse when Cousin Bertram is returning: bertram-busy
```
- What happened: The test's own set-up puts him in the Parlour in the state `returning`, which his next every-turn clause ends at once, as it should: `cousin-bertram's state changed from "returning" to "boasting"`. The refusal itself printed correctly in play while he was in the Boathouse. The test blames the refusal for what another clause did on the same turn.
- Final form: people.chord:237
```chord
    refuse when Cousin Bertram is returning: bertram-busy
```
- Cost: one accepted derived failure
- Changed the puzzle: no

### F26 — Things in Bertram's Room
- Kind: diagnostic-misled
- Topic: world/creating-things
- Construct: placement in a room whose name has no article
- Found by: writer
- Wanted: The ties are in Bertram's Room.
- First attempt:
```chord
  in Bertram's Room
```
- What happened: ``Trait `in bertram's room` is not declared (`define trait in bertram's room`) and is not a v1 adjective.`` The advice is to define a trait called "in bertram's room". The exit line `west to Bertram's Room` takes the name as it is, and placement wants an article that English does not allow. The same message met `in Silas`, where the answer was a `carries` line on Silas.
- Final form: house.chord:269
```chord
  in the Bertram's Room
```
- Cost: `in the Bertram's Room`, on five things
- Changed the puzzle: no

### F27 — A slot name with a hyphen
- Kind: diagnostic-misled
- Topic: vocabulary/define-action
- Construct: the name of a slot
- Found by: writer
- Wanted: A readable slot name.
- First attempt:
```chord
define action ringing
  grammar
    ring the bell-thing
```
- What happened: The compiler said the story was gate-clean, and the story then failed to load: "Error running the tree: Invalid slot name: bell-thing", with no file or line. (Scratch story.)
- Final form: hunt.chord:257
```chord
define action ringing
  grammar
    ring or sound or beat the target
    ring or sound or beat the target once
  the target must be reachable
  otherwise refuse does-not-ring
```
- Cost: none, once known
- Changed the puzzle: no

### F28 — Mr Tansley hands you the envelope
- Kind: platform-defect
- Topic: behavior/the-statements
- Construct: <person> gives the <thing> to the player
- Found by: writer
- Wanted: Mr Tansley gives you the envelope, as an act of his.
- First attempt:
```chord
    Mr Tansley gives the envelope to the player
```
- What happened: The game printed "Mr Tansley gives the envelope to Win." in a story told in the second person. The player's character has to have a name, and the acting statement uses it where everything else says "you".
- Final form: house.chord:83
```chord
    move the envelope to the player
    phrase tansley-hands-over
```
- Cost: a `move`, which nobody is seen to do, and a phrase that says he did it
- Changed the puzzle: no

### F29 — Asked about something unknown after a pause
- Kind: platform-defect
- Topic: characters-and-conversation/greetings
- Construct: an unmatched topic when a conversation has lapsed
- Found by: writer
- Wanted: ASK LOTTIE ABOUT WHELKS says she would rather not say.
- First attempt:
```chord
define greetings for Lottie
  on return: phrase lottie-again
```
- What happened: "It's you!" says Lottie. "I knew it was. I know everybody's feet." Steps in a scratch story: ask Ann about a thing she has no row for, after four or more turns without talking. She gives her `on return` greeting and the question is lost; asked again at once, she says "I don't know anything about that." A topic that does have a row is answered.
- Final form: people.chord:302
```chord
define greetings for Lottie
  first time: phrase lottie-first
  on return: phrase lottie-again
end greetings
```
- Cost: none; I left it
- Changed the puzzle: no

### F30 — Four strokes, and everything that follows
- Kind: said-awkwardly
- Topic: behavior/the-when-suffix
- Construct: several effects under one condition
- Found by: writer
- Wanted: If the count is right, Mrs Pell comes, gives you the card and unlocks the door; if not, she says so.
- First attempt:
```chord
  when hush expires
    phrase gong-right when the gong's strokes is 4 and the bronze gong is waiting
    phrase gong-wrong when the gong's strokes is not 4 and the bronze gong is waiting
```
- What happened: It works only when every line carries the condition, and the line that changes the gong's state has to be the last, because each `when` is read again as its line runs. I first left the effects off and the game cheerfully said "puts it in your hand" about a card that had not moved.
- Final form: hunt.chord:230
```chord
  when hush expires
    phrase gong-wrong when the bronze gong is waiting and not rung-truly
    phrase gong-right when rung-truly
    move Mrs Pell here when rung-truly
    move the yellow card to the player when rung-truly
    change the white door to unlocked when rung-truly
    change the bronze gong to answered when rung-truly
    set the gong's strokes to 0
  end when
```
- Cost: a named condition said five times, and an order of lines that matters
- Changed the puzzle: no

### F31 — One list of states for a person with two sides
- Kind: wrong-silently
- Topic: world/states
- Construct: two independent facts about one person
- Found by: writer
- Wanted: Bertram is on an errand or not, and separately has owned up or not.
- First attempt:
```chord
create Cousin Bertram
  states, reversible: boasting, digging, returning
  states: hiding-it, owned-up
```
- What happened: I wrote this one straight in its bent form, and tried the pair afterwards in a scratch story. Two `states:` lines in one person's block compile clean and become one list. Moving the second fact wiped out the first (she was `owned-up` and no longer `idle`), and then the errand failed in play: "One of the story's rules failed here: `change` to `busy` moves old-ann backward in a forward-only set (currently `owned-up`)", although `busy` was in the list marked reversible. K1 is the same loss between a trait and its carrier; here both lists are in one block, where the compiler can see them. So whether Bertram has owned up is a state of the receipts, which are a bundle of paper in a trunk.
- Final form: hunt.chord:320
```chord
  states: folded, read, admitted
```
- Cost: a reader looking at Bertram's block will not find out that he can confess
- Changed the puzzle: no

### F32 — Bertram leaves, comes home, and nobody says so
- Kind: cannot-be-said
- Topic: world/people
- Construct: another person coming or going
- Found by: writer
- Known: K18
- First attempt:
```chord
  goal come-home, high
    active when Cousin Bertram is returning
    move to the Parlour
```
- Final form: words.chord:127
```chord
  bertram-hurries-off:
    You watch it go in at one ear. "Is that so," says Bertram, very carelessly. "The boathouse, eh? It's always the
    boathouse." You had not said it was. He strolls to the door, and then you hear him run.
  bertram-digs:
```

### F33 — Mrs Pell's story in pieces
- Kind: read-well
- Topic: characters-and-conversation/conversation-threads
- Construct: beats, parting, resuming and conclusion
- Final form: people.chord:368
```chord
define conversation a-place-for-thomas for Mrs Pell, passive
  about "the table", "table", "the extra place", "extra place", "place", "seventh place", "the napkin", "napkin", "thomas", "the boat"
  beat:
    phrase pell-thomas-one
  beat:
    phrase pell-thomas-two
  on parting:
    phrase pell-thomas-parting
  on resuming:
    phrase pell-thomas-resuming
  conclusion:
    phrase pell-thomas-end
    change the green card to understood when the green card is puzzling
    award heard-out
end conversation

```

### F34 — When you stop, she counts
- Kind: read-well
- Topic: flow/timers
- Construct: a timer with no named turns, restarted by each stroke
- Final form: hunt.chord:242
```chord
define timer hush for the bronze gong
end timer
```

### F35 — Lottie drifts when you are not looking
- Kind: read-well
- Topic: behavior/while-once-before-after
- Construct: on every turn while not here and one chance in 8
- Final form: people.chord:165
```chord
  on every turn while Lottie is not here and one chance in 8
    select cycling
      move Lottie to the Linen Room
    or
      move Lottie to the Attic
    or
      move Lottie to the Nursery
    end select
    phrase lottie-appears when Lottie is here
```

### F36 — The house's own way of refusing
- Kind: read-well
- Topic: vocabulary/define-phrases
- Construct: override messages
- Final form: words.chord:365
```chord
override messages en-US
  going-no-exit-that-way:
    There is only wall that way, and it looks offended.
  going-no-exit:
    There is only wall that way, and it looks offended.
  parser-unknown-verb:
    The house has heard a good many things, but never anybody "{verbatim:verb}".
```

### F37 — Whether you know enough to pin it
- Kind: read-well
- Topic: flow/chapters
- Construct: a condition over every card, and a chapter that begins on a state
- Final form: house.chord:251
```chord
  on every turn while no loose-rhyme, once
    change the story to settled
    win house-is-yours
  end on
```

### F38 — Under the board, under the frame
- Kind: cannot-be-said
- Topic: world/creating-things
- Construct: under, as a place
- Found by: reader
- Wanted: The trimmer is under the loose board, and a pinned card hangs under its frame.
- First attempt:
```chord
  a thing, singular
  under the loose board
```
- What happened: The first attempt is the line the intent file suggests (scratch copy). It gives ``Trait `under the loose board` is not declared (`define trait under the loose board`) and is not a v1 adjective.`` A thing can only be in or on another. So opening the board prints "In the loose board you see a wick trimmer." The pinned cards are moved to the room itself (hunt.chord:27), and the passage lists them as if they lay about: "You can see a red card, a white card, a green card, and a yellow card here." EXAMINE OAK FRAME does not mention its card. With the frames as supporters and `move it to the frame`, a scratch copy printed "On the oak frame you see a red card.", which is nearer and still the wrong word.
- Final form: hunt.chord:347
```chord
create the wick trimmer aka trimmer, scissors, brass scissors
  a thing, singular
  in the loose board
```
- Cost: a board that is a container, and five finished rhymes that read as litter
- Changed the puzzle: no

### F39 — The dial on the hatbox
- Kind: cannot-be-said
- Topic: world/kinds-traits-and-settings
- Construct: a part of another thing, which goes where it goes
- Found by: reader
- Wanted: The hatbox has a four-figure dial.
- First attempt:
```chord
create the brass dial aka dial, figures
  a thing, singular, attached to the hatbox
```
- What happened: The first attempt is the nearest form in the guide (scratch copy). It compiles, and EXAMINE DIAL then finds nothing in the Dressing Room, because `attached to` gives the dial no place. With `in the Dressing Room` as well, it is listed on its own and stays behind when the hatbox is taken. In the story as written the hatbox can be carried off and its dial cannot. In the next room EXAMINE HATBOX still says "The lid is held by a four-figure brass dial.", EXAMINE DIAL says "There is nothing of that sort here", and DIAL 1919 says "The house has heard a good many things, but never anybody "dial"."
- Final form: hunt.chord:448
```chord
create the brass dial aka dial, figures
  a thing, singular, scenery
  in the Dressing Room
  states, reversible: astray, aligned
```
- Cost: the dial is scenery in the room, and the verb is claimed for that room
- Changed the puzzle: no

### F40 — A key that nobody ever holds
- Kind: diagnostic-misled
- Topic: world/doors
- Construct: lockable without a key
- Found by: reader
- Wanted: Ida's door is locked until Mrs Pell opens it. No key comes into it.
- First attempt:
```chord
  a door, singular, lockable with the house key, starts locked
```
- What happened: The first attempt is from the first version in the compile log, where no house key existed: `` `house key` (config `key`) names no entity.`` The writer then made the key, with a description, and gave it to Mrs Pell. The player never sees it or gets it, and the door is opened by a `change`. In a scratch copy with the key deleted and plain `lockable, starts locked`, the whole play script gave the same output. The primer and the doors page show only `lockable with the <key>`, and the message does not say that `with` can be left out.
- Final form: hunt.chord:283
```chord
create the house key
  a thing, singular

  A plain steel key on a loop of kitchen string.
```
- Cost: a thing that exists to satisfy a line that did not need it
- Changed the puzzle: no

### F41 — You must know who it is about
- Kind: said-awkwardly
- Topic: behavior/requirements
- Construct: must know
- Found by: reader
- Wanted: You may not pin a rhyme until you have learned the fact behind it.
- First attempt:
```chord
    the player must know its-secret: only-a-guess
```
- What happened: The first attempt is the line the intent file suggests; the writer began with states. In a scratch copy `the player must know the-truth` gives ``Unknown predicate `know` after `must` — expected be, have, hold, wear, see, or reach.`` `make Win know` and `Win knows` exist for a person with a character line, but not as a requirement. So what Win has learned is kept as a state of each card: hearing Mrs Pell speak of her son changes the green card, even while Silas still has it. What Silas has remembered is kept the same way, on the yellow card, and his answers ask whether that card `is not puzzling`.
- Final form: hunt.chord:22
```chord
  on the player pinning
    refuse when it is pinned: card-stays-pinned
    it must be understood: only-a-guess
```
- Cost: five people's facts and one old man's memory are read off five pieces of card
- Changed the puzzle: no

### F42 — Learning the same thing twice
- Kind: said-awkwardly
- Topic: world/states
- Construct: change to an earlier state of a forward-only list
- Found by: reader
- Wanted: Reading the receipts teaches you what the red rhyme means.
- First attempt:
```chord
    change the red card to understood
```
- What happened: The first attempt is the plain line (scratch copy). It compiles with no warning. If the card has already been pinned, reading the receipts again prints, in the game: "One of the story's rules failed here: `change` to `understood` moves red-card backward in a forward-only set (currently `pinned`) — declare the set as `states, reversible: puzzling, understood, pinned` to permit back-transitions. (line 328)". A forward-only list does not take "at least this far" for an answer, so each line has to name the state it starts from.
- Final form: hunt.chord:326
```chord
  after the player examining
    change the receipts to read when the receipts is folded
    change the red card to understood when the red card is puzzling
  end after
```
- Cost: four copies of `change the ... card to understood when the ... card is puzzling`, and the same guard on the receipts, the loose board and the story
- Changed the puzzle: no

### F43 — Silas naps every few turns
- Kind: said-awkwardly
- Topic: flow/timers
- Construct: a timer of n turns
- Found by: reader
- Wanted: Silas naps and wakes by himself every few turns.
- First attempt:
```chord
define timer drowse for Great-Uncle Silas
  6 turns
end timer
```
- What happened: The first attempt is the line the intent file suggests (scratch copy): ``Expected a state name (one word), `meanwhile`, or `interrupted one chance in <n>` inside `define timer`.`` So the length is six invented words. None of them says anything, and nothing reads them. F23 mentions the same rule as the reason Bertram has a counter; here is what it costs to obey it. The timer must also be started from another file (e002-paper-trail-of-aunt-ida.story:55) and restarted by its own expiry.
- Final form: people.chord:145
```chord
define timer drowse for Great-Uncle Silas
  settling
  drifting
  humming
  sinking
  sagging
  snuffling
end timer
```
- Cost: six state names that mean "one more turn"
- Changed the puzzle: no

### F44 — After the story of Thomas has been told
- Kind: said-awkwardly
- Topic: characters-and-conversation/conversation-threads
- Construct: a topic of a thread, once the thread is concluded
- Found by: reader
- Wanted: When Mrs Pell has told all of it, asking about the table again still gets an answer.
- First attempt:
```chord
  about "supper", "seven", "places":
    phrase pell-seven-for-dinner
```
- What happened: The first attempt is the row as it stood in the compile log up to version 18. A thread lets go of its words when it ends. With that row, a scratch copy of the finished story answers ASK PELL ABOUT TABLE, after the last beat, with "Mrs Pell would rather not say, or doesn't know." There is no row in a thread for "it has been told". So the words of the thread are listed again in her topic table, and nothing at the table says that the thread takes them first or that the row is only for afterwards.
- Final form: people.chord:361
```chord
  about "supper", "seven", "places", "table", "thomas", "napkin", "extra place", "boat":
    phrase pell-seven-for-dinner
```
- Cost: five of the words are in both lists, and a new one must be added twice
- Changed the puzzle: no

### F45 — What is in the box, said twice
- Kind: platform-defect
- Topic: behavior/on-and-after
- Construct: after the player opening, on a container
- Found by: reader
- Wanted: Opening the hatbox shows the grey card, in my words.
- First attempt:
```chord
  after the player opening
    phrase hatbox-opens
  end after
```
- What happened: The game adds its own list after the author's sentence: "The lid comes up on a breath of violets. In a nest of tissue lies one grey card." and then "In the hatbox you see a grey card." The envelope does the same: "Inside are a letter and a white card." and then "In the envelope you see a white card and a letter." `unlisted` on the card or on the hatbox changes nothing (scratch copies), and a scratch story with a tin and a pea does the same. The author's line cannot come last and cannot replace the list.
- Final form: hunt.chord:443
```chord
  after the player opening
    phrase hatbox-opens
    change the story to nearly-there when hunting
  end after
```
- Cost: the two best discoveries in the hunt each end on an inventory line
- Changed the puzzle: no

### F46 — Pinning a card that is not in your hand
- Kind: platform-defect
- Topic: vocabulary/define-action
- Construct: the <slot> must be held, with a second slot
- Found by: reader
- Wanted: PIN WHITE CARD UNDER SHELL FRAME, with the card on the floor, says that you are not holding it.
- First attempt:
```chord
  the card must be held
```
- What happened: It says "There is no white card under shell frame here, or none that anyone will admit to." The rest of the command is taken for the name of one thing. Smallest case (scratch story): the red card and the frame are both in the room. `frob the card` with `the card must be held` gives "You aren't holding the red card.", as the guide says. `pin the card under the frame` with the same slot line gives "You can't see any red card under oak frame here." Take the card first and it works.
- Final form: hunt.chord:34
```chord
define action pinning
  grammar
    pin the card under the frame
    pin the card to the frame
    pin the card on the frame
    clip the card under the frame
    clip the card to the frame
    put the card under the frame
  the card must be held
  the frame must be reachable
  otherwise refuse only-rhymes-pin
```
- Cost: none in the code; the player is told that a card in plain sight is not there
- Changed the puzzle: no

### F47 — Take all, and one thing refuses
- Kind: platform-defect
- Topic: behavior/refusals
- Construct: refuse, during TAKE ALL
- Found by: reader
- Wanted: TAKE ALL in the passage says which card will not come.
- First attempt:
```chord
    refuse when it is pinned: card-stays-pinned
```
- What happened: With the red card pinned and the white one on the floor: "a white card: Taken." and then "The clip has closed on it, and it will stay where it belongs." A thing that is taken has its name in front and a thing whose clause refuses has none, so the refusal seems to be about the card just taken. A scratch story with a nail that refuses gives "a red card: Taken.", "It is stuck fast.", "a tin: Taken."
- Final form: hunt.chord:18
```chord
  on the player taking
    refuse when it is pinned: card-stays-pinned
  end on
```
- Cost: none; the refusal would have to name its own card to be safe
- Changed the puzzle: no

### F48 — A skiff, as opposed to several skiffs
- Kind: said-awkwardly
- Topic: world/creating-things
- Construct: singular of / plural of, for scenery
- Found by: reader
- Wanted: There is a skiff in the Boathouse.
- First attempt:
```chord
  a thing, singular, scenery
```
- What happened: The first attempt is in the first version of the compile log: `` `skiff`: write `singular of <its plural>` — the rule cannot tell the other form of `skiff`.`` The message is clear and the answer is easy. But a piece of scenery that will never be more than one has to state its plural before the story will compile.
- Final form: house.chord:430
```chord
create the skiff aka trestles, rope, floor, tar
  a thing, singular of skiffs, scenery
```
- Cost: nine such lines, `singular of lists of rules` and `singular of dressmaker's dummies` among them
- Changed the puzzle: no

### F49 — Four snapshots with writing on the back
- Kind: two-ways
- Topic: world/per-entity-phrase-overrides
- Construct: one clause in a trait, with each thing's own words
- Found by: reader
- Wanted: Turn over any snapshot and read what is on the back of it.
- First attempt:
```chord
define trait written-on
  on the player turning
    phrase back
  end on
end trait

create the Lisbon snapshot
  a thing, singular, written-on

  phrase back:
    In pencil: LISBON, 1888.
```
- What happened: The writer did not try this. It is the form the per-entity-phrase-overrides page describes, and it works (scratch copy: all four backs print, with one default phrase). The trait pages do not point to it. The writer wrote the clause out for each snapshot instead, with a phrase key of its own, and put the pencil writing in another file, away from the picture it is on.
- Final form: hunt.chord:395
```chord
  on the player turning
    phrase lisbon-back
  end on
```
- Cost: one clause written four times, and four keys
- Changed the puzzle: no

### F50 — Asking about somebody by name
- Kind: wrong-silently
- Topic: behavior/topic-tables
- Construct: about <person>, when that person is elsewhere
- Found by: reader
- Known: K4
- First attempt:
```chord
  about Cousin Bertram: phrase lottie-bertram
```
- Final form: people.chord:316
```chord
  about "bertram", "cousin bertram": phrase lottie-bertram
```

### F51 — What you are carrying
- Kind: platform-defect
- Topic: world/creating-things
- Construct: inventory list
- Found by: reader
- Known: K10
- First attempt:
```chord
create the wick trimmer aka trimmer, scissors, brass scissors
  a thing, singular
```
- Final form: hunt.chord:347
```chord
create the wick trimmer aka trimmer, scissors, brass scissors
  a thing, singular
```
