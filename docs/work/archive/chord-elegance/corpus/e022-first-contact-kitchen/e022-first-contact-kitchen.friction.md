# Friction log: Dinner for the Visitors

F1 to F11 were written before the first compile of all, and F16 to F25 and F27 to F29 before the compile that tried them. F12 to F15 had already failed in a scratch story when they were written down, and F26 and F30 to F38 were written after the event. Some first attempts were later tidied to match the names in the finished story. `Scratch story` marks what was learnt in a small story of its own, with the same tools.

### F1 — A flavour is known or unknown, and separately in the pot or not
- Kind: wrong-silently
- Topic: world/states
- Construct: two states lists in one trait
- Found by: writer
- Wanted: A flavour carries two facts at once: whether I can read it, and whether a pinch of it is in the pot.
- First attempt:
```chord
define trait flavour
  states: cryptic, understood
  states, reversible: dry, potted
```
- What happened: It compiles. Then changing one list wipes the other. Scratch story: `> put salt in pot` gave "A pinch goes in.", and the next `> put salt in pot` gave "You cannot read that word.", because `change it to potted` had unlearnt the word. This is the cause of K1, but with both lists in one trait, where the compiler can see both at once and still says nothing.
- Final form: e022-first-contact-kitchen.story:27
```chord
    pinch: entity
    word: name
  states: cryptic, understood
```
- Cost: Six extra things, one pinch for each flavour, moved in and out of the pot, only so that the second fact has somewhere to live. (The pot can then be looked into, which is a gain.)
- Changed the puzzle: no

### F2 — Amber teaches any flavour in one rule
- Kind: said-awkwardly
- Topic: behavior/topic-tables
- Construct: a topic row for a kind of thing
- Found by: writer
- Wanted: Asking Amber about any flavour makes me understand it and shows me its meaning.
- First attempt:
```chord
define topics for Amber
  about a flavour:
    change it to understood
    phrase its lesson
```
- What happened: `error [analysis.unknown-entity] No entity named `flavour`.` A topic row names one entity or some words, never a kind.
- Final form: e022-first-contact-kitchen.story:1215
```chord
  about "salt", "salty", "salt cellar", "sea salt":
    change the salt cellar to understood
    phrase salt-lesson
```
- Cost: The same three-line row written six times.
- Changed the puzzle: no

### F3 — A dish is a sentence made of two words
- Kind: said-awkwardly
- Topic: flow/select-on-a-value
- Construct: a result from a pair of things
- Found by: writer
- Wanted: Any two flavours in the pot make a dish that says the two words together, in either order.
- First attempt:
```chord
  phrase says with first = the first flavour in the pot and second = the second flavour in the pot
```
- What happened: `error [analysis.unknown-entity] No entity named `first flavour in the stockpot`.` There is no way to take the things a condition holds for one at a time outside `each`, or to look up a result from a pair.
- Final form: e022-first-contact-kitchen.story:145
```chord
define condition we-afraid: the pinch of brine is in the stockpot and the shred of bitterness is in the stockpot
```
- Cost: Fifteen named conditions, one for each pair, then two lines for each of the twelve unwanted pairs in `cooking`, and the same twelve again in a `select` when the plate is examined.
- Changed the puzzle: no

### F4 — A rude dish changes the mood of somebody else
- Kind: wrong-silently
- Topic: characters-and-conversation/mood
- Construct: change mood outside the person's block
- Found by: writer
- Wanted: Serving a rude plate moves Slate one step towards offence, and the rule is on the plate.
- First attempt:
```chord
  after the player serving
    change Slate's mood to angry
```
- What happened: `No entity named `Slate's mood`` and `` `angry` is not a state any thing or trait in the story declares ``. Then `change mood to angry`, still on the plate, compiles clean, though there is no person it could mean. Scratch story, seeded: `> touch plate` gave "One of the story's rules failed here: `change mood`/`change feeling` targets a character-model person. (line 28)". The compiler had everything it needed to say that. The mood guide says the statement "can sit in any row body", which is not the same as any clause.
- Final form: e022-first-contact-kitchen.story:1182
```chord
    phrase odd-insults when odd-is-rude
    emit slate-insulted when odd-is-rude
```
- Cost: An event, a machine that listens for it (F19), and declared states on Slate in place of a mood.
- Changed the puzzle: no

### F5 — Apologising is a face-act
- Kind: cannot-be-said
- Topic: characters-and-conversation/influence-and-face-acts
- Construct: the player performs a face-act
- Found by: writer
- Wanted: When I say sorry to Slate, I am seen to admit fault, and Slate treats me differently for it.
- First attempt:
```chord
  on the player saying_sorry
    the player admits fault
```
- What happened: `error [parse.unknown-statement] Unknown statement `the` in `on` block.` The guide says that face-acts "are observable events rather than declarations" and does not say what makes one happen. I found no statement, verb or condition that produces one or asks about one. `honor before anyone` on Slate is accepted, and taking it out of the story changed no line of the whole test run.
- Final form: e022-first-contact-kitchen.story:886
```chord
  on the player saying_sorry
    phrase slate-sorry-has-a-taste
  end on
```
- Cost: The one named act this story turns on is a phrase and an event of my own.
- Changed the puzzle: the apology is a lemon handed over, which was in the design, and the words alone do nothing

### F6 — Eating raw lume stops your heart, and you come round
- Kind: cannot-be-said
- Topic: flow/death
- Construct: revive the player after kill
- Found by: writer
- Wanted: The cook really dies of raw lume and is brought back in the Infirmary, with everything still in hand.
- First attempt:
```chord
  on the player eating
    kill the player lume-death
    revive the player in the Infirmary
```
- What happened: `error [parse.unknown-statement] Unknown statement `revive` in `on` block.` With `move the player to the Infirmary` after the `kill`, the room was printed and the story still ended (scratch story). The guide says that a story policy "that revives the player during the turn" vetoes the ending, and gives no Chord that can do it. A second trap on the way: with `after the player eating`, the lume is already destroyed, and `move the lume to the player` gives "One of the story's rules failed here: Expected an entity, got `lume`."
- Final form: e022-first-contact-kitchen.story:1091
```chord
    phrase heart-stops
    move the player to the Infirmary
```
- Cost: The death is only told. Nothing in the world has died, and no died event fires.
- Changed the puzzle: slightly: the heart stops in prose only

### F7 — Hobart breaks in over the station speaker
- Kind: cannot-be-said
- Topic: characters-and-conversation/interruptions
- Construct: interrupts from another room
- Found by: writer
- Wanted: Hobart, at her door, cuts into my talk with Amber in the Lounge by way of the wall speaker.
- First attempt:
```chord
create Hobart
  a person, proper
  in the Anteroom
  interrupts Amber, audible, once:
    phrase hobart-on-the-speaker
```
- What happened: The guide says both people must be in the same room. The compiler's answer to the line was `` `interrupts` takes one person. Write a line for each: `interrupts Amber`, then `interrupts audible`, then `interrupts once` ``, which takes my two marks for people and offers them back to me as such.
- Final form: e022-first-contact-kitchen.story:847
```chord
  interrupts Amber:
    phrase hobart-cuts-in
```
- Cost: Hobart begins in the Lounge, watching Amber, and marches off to her door afterwards. In the room the feature does all I wanted (F33).
- Changed the puzzle: Hobart starts in another room, and the first cooked dish sends her to her door if the talk never has

### F8 — A machine's state cannot be read
- Kind: cannot-be-said
- Topic: flow/state-machines
- Construct: read a machine's state in a condition
- Found by: writer
- Wanted: The talks are a machine with stages, and what people say, and what a room looks like, depends on the stage.
- First attempt:
```chord
define topics for Pim
  about "the talks":
    phrase pim-waiting when the talks are waiting
```
- What happened: `error [analysis.unknown-entity] No entity named `temper`.` and `` `stiff` is not a state or a known trait `` for `when temper is stiff`, on a topic row and on `phrase detail while` alike. The guide tells you when to reach for a machine and does not say that nothing outside it can ask where it is.
- Final form: e022-first-contact-kitchen.story:300
```chord
  state stiff
    on enter
      change Slate to stiff
      phrase slate-stiffens
    end on
```
- Cost: The states of Slate's temper are written twice, once in the machine and once on Slate, and each `on enter` copies one to the other. The stages of the talks are story states and not a machine for this reason alone.
- Changed the puzzle: no

### F9 — Hobart stops a dish she has not cleared
- Kind: said-awkwardly
- Topic: behavior/conditions
- Construct: the player holds any thing of a kind
- Found by: writer
- Wanted: Hobart bars the door while I am carrying any dish and she has not been won over.
- First attempt:
```chord
  north is blocked while the player holds a course and Hobart is wary: hobart-bars
```
- What happened: `error [analysis.unknown-entity] No entity named `course`.` `holds` takes one named thing. The way is a named open condition and `any`.
- Final form: e022-first-contact-kitchen.story:821
```chord
  north is blocked while Hobart is wary and any held-course: hobart-bars
```
- Cost: One more named condition, `held-course`, a long way from the door it serves.
- Changed the puzzle: no

### F10 — Adding a pinch leaves the jar in your hand
- Kind: read-well
- Topic: vocabulary/define-action
- Construct: a story verb with a fixed word in it
- Final form: e022-first-contact-kitchen.story:166
```chord
    add the item to [the] pot
    add the item to [the] stockpot
    add the item
    put the item in [the] pot
```

### F11 — What Slate makes of a flavour, for six flavours and three visitors
- Kind: said-awkwardly
- Topic: vocabulary/define-trait
- Construct: a named second noun on a trait's clause
- Found by: writer
- Known: K5
- First attempt:
```chord
define trait flavour
  after the player giving to Slate
    phrase slate-tastes
```
- Final form: e022-first-contact-kitchen.story:63
```chord
    phrase slate-tastes when Slate is here
    phrase rust-tastes when Rust is here
    phrase handed-back when no visitor-present
```

### F12 — Branch on the stage of the talks
- Kind: cannot-be-said
- Topic: flow/select-on-a-value
- Construct: select on the story's state
- Found by: writer
- Wanted: One `select` for the stage of the talks, one arm for each stage.
- First attempt:
```chord
  select on the story's state
    when waiting
```
- What happened: `error [analysis.unknown-entity] No entity named `story`.` A thing's state may be selected on and the story's may not, though `the story is waiting` is a condition and `change the story to admitted` is a statement.
- Final form: e022-first-contact-kitchen.story:1113
```chord
    phrase broth-is-late when not waiting
    emit slate-insulted when not waiting
    phrase broth-lands when waiting
    move the black broth offstage when waiting
    change the story to admitted when waiting
```
- Cost: A `when` on every line, and the `change` has to stay last, because each line reads the state as it stands by then.
- Changed the puzzle: no

### F13 — A phrase with two blanks
- Kind: wrong-silently
- Topic: vocabulary/define-phrase
- Construct: two values passed to one phrase
- Found by: writer
- Wanted: The notebook lists each flavour with the word it stands for.
- First attempt:
```chord
    phrase notebook-line with thing = the match and word = the match's word
```
- What happened: It compiles, and the phrase prints nothing at all. Scratch story: the only change that mattered was `and` to a second `with`. `phrase t-one with thing = the match with word = the match's word` prints "One the salt cellar means we.", and the same line with `and` prints nothing, with things or with words. The guide shows one value and never two, while `emit ... with` and a kind's settings both join theirs with `and`. Beside it: `with word = the salt cellar's word`, naming the thing, also loses the whole line, where `the match's word` and `its word` work.
- Final form: e022-first-contact-kitchen.story:1208
```chord
      phrase notebook-line with thing = the match with word = the match's word
```
- Cost: Four scratch stories to find it.
- Changed the puzzle: no

### F14 — Pinches go into the lidded stockpot
- Kind: wrong-silently
- Topic: behavior/the-statements
- Construct: move a thing into a closed container
- Found by: writer
- Wanted: The pot has its lid on, and what I add is in it.
- First attempt:
```chord
create the stockpot aka pot
  a container, singular, scenery, openable, starts closed

    move its pinch to the stockpot
```
- What happened: It compiles, and the pinch does not move. Scratch story: after `move the salt pinch to the stockpot` with the lid on, `salt pinch.location is "offstage"`. After `change the stockpot to open`, the same statement worked. The guide says of `move` that "nothing can refuse it". Every condition that read the pot was then false, and all fifteen dishes with it, and no message anywhere said why.
- Final form: e022-first-contact-kitchen.story:345
```chord
create the stockpot aka pot
  a container, singular, scenery
```
- Cost: The pot has no lid.
- Changed the puzzle: no

### F15 — Bread that never runs out
- Kind: said-awkwardly
- Topic: flow/hunger
- Construct: food that is still there after eating
- Found by: writer
- Wanted: There is always bread, however often I eat.
- First attempt:
```chord
  after the player eating
    move the loaf to the bread board
  end after
```
- What happened: The loaf is destroyed by being eaten, before the `after` clause runs: "One of the story's rules failed here: Expected an entity, got `bread`." (scratch story). Nothing says that a food is endless, so it has a number of helpings nobody will reach.
- Final form: e022-first-contact-kitchen.story:363
```chord
  a thing, singular of loaves, edible with nutrition 200, kept
  servings 90
```
- Cost: A number that means "always".
- Changed the puzzle: no

### F16 — Pim's advice is the first that applies
- Kind: said-awkwardly
- Topic: vocabulary/define-phrasebook
- Construct: the first line that fits
- Found by: writer
- Wanted: Pim says the first piece of advice on his list that fits what is left to do.
- First attempt:
```chord
define topics for Pim
  about "next", "dinner":
    phrase pim-lund when Lund is frantic
    phrase pim-hobart when any held-dish and Hobart is wary
    phrase pim-learn
```
- What happened: `error [analysis.phrase-overlap] ... response conditions must be provably exclusive.` The fix offered is a `not` on each line for every line above it. A phrasebook has exactly the rule I wanted, first match in the order written, so Pim's advice is ten phrasebooks with one entry in each.
- Final form: e022-first-contact-kitchen.story:1460
```chord
define phrasebook advice-feed-hobart while any held-course and Hobart is not satisfied
  pim-advice:
```
- Cost: Forty lines of phrasebook in place of ten rows, and a second reason for the feature to exist that its page does not mention.
- Changed the puzzle: no

### F17 — Asking Hobart to taste one named dish
- Kind: diagnostic-misled
- Topic: behavior/on-and-after
- Construct: the second noun of a story verb on a clause head
- Found by: writer
- Wanted: Hobart says something of her own about each dish she is asked to taste.
- First attempt:
```chord
define action coaxing
  grammar
    ask the person to eat or taste the dish

create Hobart
  after the player coaxing the black broth
    phrase hobart-tastes-the-broth
```
- What happened: `error [analysis.head-counterpart-one-noun] `coaxing` acts on one thing, so this head cannot name `the black broth` as a second.` The grammar of `coaxing` has two nouns, and the action's own lines may test the second (`the dish must be a course`). The message does not say what would make the second noun count.
- Final form: e022-first-contact-kitchen.story:124
```chord
  on the player coaxing
    phrase hobart-declines when Hobart is wary
    phrase hobart-tastes when Hobart is mollified
```
- Cost: Hobart has one answer for every dish.
- Changed the puzzle: she clears the whole kitchen by tasting any one dish

### F18 — One lesson, reached by asking or by handing over
- Kind: said-awkwardly
- Topic: vocabulary/define-phrase
- Construct: a phrase that names another phrase
- Found by: writer
- Wanted: Each flavour owns its lesson, and the same words come whether I ask or hand it over.
- First attempt:
```chord
  phrase amber-tastes:
    {salt-lesson}
```
- What happened: `error [analysis.phrase-in-phrase] ... a phrase body cannot invoke a phrase`. A trait's data can hold a word and not the name of a phrase, so `phrase its lesson` is not there either.
- Final form: e022-first-contact-kitchen.story:49
```chord
    select on its word
      when we
        phrase salt-lesson when Amber is here
```
- Cost: A six-armed `select` inside the trait, which asks each flavour which flavour it is. The response belongs to the thing, and I could not leave it there without writing the text twice.
- Changed the puzzle: no

### F19 — Slate's temper moves on insults
- Kind: read-well
- Topic: flow/state-machines
- Construct: a machine moved by an event
- Final form: e022-first-contact-kitchen.story:300
```chord
  state stiff
    on enter
      change Slate to stiff
      phrase slate-stiffens
    end on
    when event slate-insulted: offended
    when event slate-soothed: composed
```

### F20 — Lund fidgets while he is frantic
- Kind: read-well
- Topic: characters-and-conversation/manner
- Construct: manner by a declared state
- Final form: e022-first-contact-kitchen.story:1313
```chord
  when Lund is frantic:
    beat "He straightens a pen that was already straight."
```

### F21 — Thanks are what win Hobart over
- Kind: read-well
- Topic: behavior/on-and-after
- Construct: a person's own reaction to a story verb
- Final form: e022-first-contact-kitchen.story:870
```chord
  after the player thanking
    change Hobart to mollified when Hobart is wary
  end after
```

### F22 — Slate's hauteur is felt by whoever comes near
- Kind: read-well
- Topic: characters-and-conversation/influence-and-face-acts
- Construct: a passive influence that speaks
- Final form: e022-first-contact-kitchen.story:927
```chord
  influence hauteur, passive, room
    makes mood nervous
    phrase slate-hauteur on witnessed
  end influence
```

### F23 — You cook the wrong thing and read it at once
- Kind: said-awkwardly
- Topic: vocabulary/define-action
- Construct: the player acts from an action's own body
- Found by: writer
- Wanted: Cooking an unwanted dish is followed by reading what it says, exactly as examining it would.
- First attempt:
```chord
define action cooking
  move the odd plate to the player when not wanted-dish
  the player examines the odd plate when not wanted-dish
```
- What happened: `error [analysis.act-in-intercept] ... A character acts in a reaction: move this line to an `after` clause, a `when` clause, `on every turn`, or a conversation row.` An action with no noun has no `after` clause to move it to.
- Final form: e022-first-contact-kitchen.story:211
```chord
  change the odd plate to be-afraid when you-afraid
  phrase odd-be-afraid when you-afraid
```
- Cost: The twelve sentences are named once in `cooking` and once in the plate's own block.
- Changed the puzzle: no

### F24 — A room's mood comes from the phrasebook of the stage
- Kind: wrong-silently
- Topic: vocabulary/define-phrasebook
- Construct: a phrasebook key at a marker in prose
- Found by: writer
- Wanted: The corridor's description has a clause that changes with the stage of the talks.
- First attempt:
```chord
  Stairs go up to the Lounge. {corridor-mood}

define phrasebook before-the-first-course while waiting
  corridor-mood:
    Everybody who passes is walking on tiptoe
end phrasebook
```
- What happened: It compiles, and the game prints the braces: "the Mess Hall is south. {corridor-mood}". Scratch story: the same for a room and for a thing, with a gated book, with a gated and a default book, and with a default book alone, while `phrase mood-b` from the same books speaks properly. The guide says "The consuming side is unchanged: you write `phrase vane-mood` in a clause body, or a `{vane-mood}` marker in prose." The second half is not so.
- Final form: e022-first-contact-kitchen.story:649
```chord
Mess Hall is south{corridor-waiting}{corridor-admitted}{corridor-apologised}.
```
- Cost: Six `define phrase ... while` blocks and three markers in a row, with the gate of the phrasebook written out again on each.
- Changed the puzzle: no

### F25 — After the long story, Amber will still say the short of it
- Kind: read-well
- Topic: characters-and-conversation/conversation-threads
- Construct: a topic row beside a thread on the same topic
- Final form: e022-first-contact-kitchen.story:1236
```chord
    phrase dinner-in-short when the-first-dinner is concluded
    phrase dinner-not-yet when the-first-dinner is not concluded
```

### F26 — Eating with full hands says nothing at all
- Kind: platform-defect
- Topic: flow/hunger
- Construct: an implied take that fails
- Found by: writer
- Wanted: A hungry cook walks into the Galley, types EAT BREAD, and eats.
- First attempt:
```chord
create the loaf
  on the bread board

create the cook aka me, myself
  a person
  playable
  holds 40
```
- What happened: With eleven things in hand and the loaf on the board, `> eat loaf` prints an empty line. Nothing is eaten, and the hunger warning follows a turn later. `> take loaf` does explain: "You're carrying too much already." So the implied take fails and its reason is lost, and with `use hunger` a player can starve beside the bread without being told why. The limit on what the player carries was not set by the story, and cannot be: `error [analysis.holds-owner] `holds` bounds what a container, a supporter or a vehicle can hold — `cook` is a person.`
- Final form: e022-first-contact-kitchen.story:1194
```chord
  carries the notebook
  carries the loaf
```
- Cost: The loaf had to move from the board to the cook's apron pocket, so that no take is needed.
- Changed the puzzle: the bread is carried, and not kept in the Galley as the intent says

### F27 — Saying sorry with nobody named
- Kind: said-awkwardly
- Topic: behavior/on-and-after
- Construct: saying_sorry outside a conversation
- Found by: writer
- Wanted: Typing SORRY in front of Slate gets Slate's answer.
- First attempt:
```chord
create Slate
  on the player saying_sorry
    phrase slate-sorry-has-a-taste
  end on
```
- What happened: Only while a talk with Slate is open. Straight after an insult, `> sorry` gave "There is nothing to apologize for.", which is the worst moment for it. The guide does say so. The clause has to be written on Slate and on the room.
- Final form: e022-first-contact-kitchen.story:886
```chord
  on the player saying_sorry
    phrase slate-sorry-has-a-taste
  end on

create the white table
```
- Cost: The same clause twice.
- Changed the puzzle: no

### F28 — Hurrying Lund makes him worse only while he is frantic
- Kind: said-awkwardly
- Topic: world/per-entity-phrase-overrides
- Construct: while on an entity's own phrase
- Found by: writer
- Wanted: Lund has one answer to being hurried when he is frantic and another when he is calm.
- First attempt:
```chord
create Lund
  phrase hurried while Lund is frantic, cycling:
    "Hurry? Hurry!"
```
- What happened: `error [analysis.override-gate] `while` on `phrase hurried:` has no defined semantics — only `detail` and `present` blocks take a gate.`
- Final form: e022-first-contact-kitchen.story:1415
```chord
define phrasebook hurrying-a-frantic-man while Lund is here and Lund is frantic
  hurried, cycling:
```
- Cost: Lund's words left Lund's block for two phrasebooks, and the default line for everybody else had to move into a third, because a plain `define phrases` entry would beat them all.
- Changed the puzzle: no

### F29 — Slate's answer to every rough word is one line each
- Kind: read-well
- Topic: world/per-entity-phrase-overrides
- Construct: a trait speaks and each person answers in their own words
- Final form: e022-first-contact-kitchen.story:921
```chord
  phrase hurried:
    "Hurry," says the voice-box, giving the word back to you as if by one corner.
```

### F30 — The test made for Rust's jar tries to season with it from the loft
- Kind: platform-defect
- Topic: tooling/sharpee-test
- Construct: a derived test on a thing somebody else holds
- Found by: writer
- Wanted: The rule refuses a flavour the cook cannot read, and it does so in play for every flavour within reach.
- First attempt:
```chord
  on the player adding
    it must be understood: word-not-known
```
- What happened: The derived test `lume jar · on adding · refused word-not-known` fails, because the jar is in Rust's hands at the start and the test does not put it within the player's reach. The other five flavours pass the same test. Accepted in the puzzles file.
- Final form: e022-first-contact-kitchen.story:31
```chord
  on the player adding
    it must be understood: word-not-known
```
- Cost: One accepted failure.
- Changed the puzzle: no

### F31 — Hobart's principles do nothing that can be seen
- Kind: wrong-silently
- Topic: characters-and-conversation/principles
- Construct: never, protects, temperament
- Found by: writer
- Wanted: Hobart's refusal to eat on duty comes from what she will not do, and the persuasion works by finding a way inside it.
- First attempt:
```chord
create Hobart
  temperament duty over fear
  never breaks a promise
  protects Lund
```
- What happened: All of it compiles. I took the six lines of this kind out of a copy (Hobart's three, Amber's `never lies` and `answers honestly`, Slate's `honor before anyone`), and the whole run, every branch, printed the same text to the letter. In a scratch story, `> attack lund` beside a Hobart who `protects Lund` brought no word or move from her. The guide says the seven acts are fixed, and does not say what an author will see when one of them holds. "Will not take orders" and "will not eat on duty" are not among the seven.
- Final form: e022-first-contact-kitchen.story:846
```chord
  states, reversible: wary, mollified, satisfied
```
- Cost: The principle is three states and a trait. The declared lines stay in the story as description and have no effect I could find.
- Changed the puzzle: no

### F32 — The spice trade
- Kind: read-well
- Topic: behavior/on-and-after
- Construct: one gift does the trade, in the thing's own block
- Final form: e022-first-contact-kitchen.story:984
```chord
  after the player giving
    move the lume jar to the player
    phrase rust-trades
  end after
```

### F33 — Hobart cuts across Amber, and Amber waits
- Kind: read-well
- Topic: characters-and-conversation/interruptions
- Construct: interrupts, with is interrupted
- Final form: e022-first-contact-kitchen.story:789
```chord
  phrase detail while Amber is interrupted:
    Two of the fronds are still raised, holding a sentence that somebody walked through.
```

### F34 — Making both of them ready to speak at once
- Kind: said-awkwardly
- Topic: characters-and-conversation/interruptions
- Construct: a goal timed against a thread
- Found by: writer
- Wanted: Hobart cuts in while Amber is telling the story.
- First attempt:
```chord
  goal ask-about-the-soup, high
    active when Amber is telling
    say hobart-asks to the player
```
- What happened: Amber's first beat comes as the answer to my question, and an answer cannot be interrupted, so Hobart spoke after it and her cutting-in phrase was never used. Amber has a line of her own only on the next turn, so Hobart has to be made to waste one.
- Final form: e022-first-contact-kitchen.story:876
```chord
    act hobart-coughs
    say hobart-asks to the player
```
- Cost: A step that exists to use up a turn, though the cough turned out to suit her. Changing the order of two people's lines means counting turns.
- Changed the puzzle: no

### F35 — Talking to Pim a second time
- Kind: said-awkwardly
- Topic: characters-and-conversation/greetings
- Construct: talk to somebody already spoken to
- Found by: writer
- Known: K21
- First attempt:
```chord
define greetings for Pim
  first time: phrase pim-hello
```
- Final form: e022-first-contact-kitchen.story:1362
```chord
define greetings for Pim
  first time: phrase pim-hello
end greetings
```

### F36 — Adding a jar that is in plain sight and not in hand
- Kind: platform-defect
- Topic: vocabulary/define-action
- Construct: must be held, when the thing is only near
- Found by: writer
- Wanted: With the salt on the shelf beside me, ADD SALT TO POT is refused in a sentence that makes sense.
- First attempt:
```chord
define action adding
  grammar
    add the item to [the] pot
  the item must be held
```
- What happened: "You can't see any salt to pot here." (scratch story). The fixed words of the grammar line are read as part of the noun. The guide promises that the refusal "names the thing and the reason": "You aren't holding the brass lantern."
- Final form: e022-first-contact-kitchen.story:171
```chord
    season [the] pot with the item
  the item must be reachable
```
- Cost: The slot asks only for reach, so a flavour can be used without being picked up.
- Changed the puzzle: no

### F37 — Serving at a table with somebody named
- Kind: said-awkwardly
- Topic: vocabulary/define-action
- Construct: an optional second noun
- Found by: writer
- Wanted: SERVE BROTH and SERVE BROTH TO SLATE are the same command.
- First attempt:
```chord
define action serving
  grammar
    serve the dish
    serve the dish to the person
```
- What happened: `warning [analysis.slot-unused] `the person` is a slot of `serving` that nothing uses`. The person is there only so that the longer sentence is understood. A `must` line on the person would have to hold for the short sentence too, where there is nobody.
- Final form: e022-first-contact-kitchen.story:243
```chord
    serve the dish
    serve the dish to the person
```
- Cost: A standing warning, and SERVE BROTH TO THE TABLE is taken as well.
- Changed the puzzle: no

### F38 — What the finished story does not do that the intent says
- Kind: said-awkwardly
- Topic: behavior/on-and-after
- Construct: a general refusal that names the thing given
- Found by: writer
- Wanted: Anything I offer Rust is refused with what it said to them.
- First attempt:
```chord
create Rust
  on the player giving
    refuse rust-says-what-it-says
```
- What happened: Held against the intent, sentence by sentence, three have drifted. Rust answers in that way for the six flavours only: anything else gets "Better to hang on to that.", because a refusal on Rust would also stop the biscuit (K34). Hurrying Lund "makes him worse" in words and not in any state. Hobart starts in the Lounge and not in the Anteroom (F7).
- Final form: e022-first-contact-kitchen.story:91
```chord
  on the player giving
    refuse keep-hold-of-it
  end on
```
- Cost: A trait, `kept`, on every thing dinner depends on.
- Changed the puzzle: slightly, as said above

### F39 — Butter, brine and chicory have no "a"
- Kind: cannot-be-said
- Topic: world/creating-things
- Construct: a name for a substance, with no article or with "some"
- Found by: reader
- Wanted: The cook sees smoked butter in the Cold Store, and brine in the pot.
- First attempt:
```chord
create the smoked butter aka butter, smoke
  a thing, singular, flavour with pinch the smokiness and word home
```
- What happened: From the compile log: compiles 2 to 5 have this form, compile 6 renames the butter and the chicory, and compile 7 renames all six things in the pot. No entry says why. Scratch story: `create the smoked butter` with `a thing, singular` prints "You can see a smoked butter, a pot, Rust, and a lemon here.", and `create the brine` prints "In the pot you see a brine." A thing is `singular` or `plural`, and the page on creating things offers no third word.
- Final form: e022-first-contact-kitchen.story:467
```chord
create the crock of smoked butter aka butter, smoke, smoked butter
  a thing, singular of crocks of smoked butter, flavour with pinch the wisp of smokiness and word home
```
- Cost: Eight things renamed after a measure: a crock, a head, a pinch, a thread, a splash, a shred, a wisp and a speck. Each then needs its plural written out in full, and the fifteen conditions of F3 carry the long names.
- Changed the puzzle: no

### F40 — Lund signs the pass, however he is asked
- Kind: said-awkwardly
- Topic: behavior/the-statements
- Construct: one set of statements used in two places
- Found by: reader
- Wanted: When he is calm he signs a pass if I ask about the ship. Asking him for the pass is the same request.
- First attempt:
```chord
define topics for Lund
  about "ship", "boarding pass", "pass", "lock", "lume", "spice":
    the player asks Lund for the boarding pass
```
- What happened: Scratch copy: `error [analysis.act-player-actor] ... the player cannot be made to act; an acting statement names a character.` I found no way to name a group of statements and use it twice. The advice in F23's message, to move `the player examines the odd plate` to "a conversation row", leads to this second error.
- Final form: e022-first-contact-kitchen.story:1291
```chord
    phrase lund-cannot-sign when Lund is frantic
    phrase lund-signs when Lund is steady
    phrase lund-has-signed when Lund is signed
    move the boarding pass to the player when Lund is steady
    change Lund to signed when Lund is steady
```
- Cost: The signing is written again in other words in the pass's own block (line 702), and the two must be kept in step. Emptying the pot is also written twice, in `scraping` (line 181) and in `cooking` (line 228).
- Changed the puzzle: no

### F41 — How many flavours are in the pot
- Kind: said-awkwardly
- Topic: behavior/conditions
- Construct: count the things a condition holds for
- Found by: reader
- Wanted: You add two, then cook. A third is refused, and one alone is not a sentence.
- First attempt:
```chord
    refuse when the number of in-pot is at least 2: pot-is-full
```
- What happened: The line the intent suggests, tried in a scratch copy: `error [analysis.unknown-counter] `number of in-pot` is not a declared counter — a comparison reads a counter.` `any` and `no` ask whether there are some or none, and nothing asks how many.
- Final form: e022-first-contact-kitchen.story:34
```chord
    refuse when pinches is at least 2: pot-is-full
    the player must be in the Galley: no-pot-here
    move its pinch to the stockpot
    raise pinches by 1
```
- Cost: A counter, `pinches`, that repeats what the pot already holds. It is raised in one place and set back to 0 in two, and a line forgotten in any of them would leave the pot full or empty for good.
- Changed the puzzle: no

### F42 — Hobart breaks in once the story has begun
- Kind: cannot-be-said
- Topic: characters-and-conversation/conversation-threads
- Construct: ask whether a conversation has begun
- Found by: reader
- Wanted: Hobart breaks into Amber's story about the first dinner while it is being told.
- First attempt:
```chord
  goal ask-about-the-soup, high
    active when the-first-dinner has begun
```
- What happened: The line the intent suggests, tried in a scratch copy: `error [analysis.unknown-entity] No entity named `the-first-dinner`.` The same for `the-first-dinner is active`. A thread can be asked only whether it `is concluded`. `when the first dinner was discussed` is refused outside a dialogue row, and that message does give the way round: change a state in the row.
- Final form: e022-first-contact-kitchen.story:785
```chord
  states: resting, telling
```
- Cost: A pair of states on Amber that only this goal reads. Amber is still `telling` after the story is over, because nothing needs it to stop.
- Changed the puzzle: no

### F43 — Which of the wrong dishes are rude
- Kind: said-awkwardly
- Topic: behavior/conditions
- Construct: one thing in any of several states
- Found by: reader
- Wanted: A dish that says something rude is an insult, and six of the twelve do.
- First attempt:
```chord
define condition odd-is-rude: the odd plate is be-sorry or be-afraid or go-home
```
- What happened: The line the intent suggests, tried in a scratch copy: `error [analysis.unknown-condition] `be-afraid` is not a declared condition or story state — did you mean `we-afraid`?.` Each state after `or` is read as a condition of its own, and the suggestion is a different dish.
- Final form: e022-first-contact-kitchen.story:1186
```chord
define condition odd-is-rude: the odd plate is be-sorry or the odd plate is be-afraid or the odd plate is go-home or the odd plate is divide-you or the odd plate is pity-your-home or the odd plate is regret-sharing
```
- Cost: `the odd plate is` six times in one line.
- Changed the puzzle: no

### F44 — A trait for the one person who tastes
- Kind: said-awkwardly
- Topic: vocabulary/define-trait
- Construct: a person's own answer to a story verb
- Found by: reader
- Wanted: Hobart eats what she is asked to eat only when somebody has noticed her work. The rule is hers alone.
- First attempt:
```chord
create Hobart
  after the player coaxing
    phrase hobart-declines when Hobart is wary
    phrase hobart-tastes when Hobart is mollified
```
- What happened: The line the intent suggests. An `on` clause for a story verb in a thing's own block is an error, `analysis.story-action-on-clause`, which says to move it to a trait. With `after` in her own block (scratch copy) it compiles, and `> tell hobart to eat broth` gives "That would be a kindness wasted.": the clause does not run, because no trait of hers answered the verb. `after the player thanking` works in her block (F21) only because `aboard` answers thanks for everybody.
- Final form: e022-first-contact-kitchen.story:123
```chord
define trait taster
  on the player coaxing
    phrase hobart-declines when Hobart is wary
```
- Cost: A trait with one carrier, which names Hobart in every line, seven hundred lines above her. The primer calls this normal.
- Changed the puzzle: no

### F45 — A warning about phrasebooks that leave nothing out
- Kind: diagnostic-misled
- Topic: vocabulary/define-phrasebook
- Construct: gated phrasebooks that cover every state
- Found by: reader
- Wanted: Everybody can be asked how the talks are going, and answers by the stage they are at.
- First attempt:
```chord
define phrasebook before-the-first-course while waiting
  pim-on-talks:
    "Not started, Chef. They're sitting there. Nobody's said anything, because nobody's cooked anything."
```
- What happened: `warning [analysis.phrasebook-partial-coverage] `pim-on-talks` is only defined in conditional phrasebooks — when no book is active it renders nothing.` Six of these stand in the finished story, one for each speaker. The three books cover every stage but `agreed`, and the story ends on the turn it is reached. Scratch story: with two story states and a gated book for each, so that nothing is left out, the warning is the same. It does not name the state that is missing, or say that there may be none.
- Final form: e022-first-contact-kitchen.story:1368
```chord
define phrasebook before-the-first-course while waiting
  pim-on-talks:
```
- Cost: Six standing warnings, in which a real gap would not be noticed. To silence them needs a default book of lines that nobody will ever hear.
- Changed the puzzle: no

### F46 — Lund must be here
- Kind: diagnostic-misled
- Topic: behavior/requirements
- Construct: a named person as the subject of a must line
- Found by: reader
- Wanted: The tea can be given only where Lund is.
- First attempt:
```chord
  on the player giving
    Lund must be here: tea-is-for-lund
```
- What happened: From compile 2, for Lund and for Rust: `error [parse.unknown-statement] Unknown statement `Lund` in `on` block.` It does not mention `must`. The guide does say that the subject "opens the line in lowercase", which leaves out everybody with a proper name. `Rust must be in the Yard` gets the same message (scratch story), and `the smoked butter must be here` gets "`here` is not a state of smoked butter or a known trait", though `is here` is a condition.
- Final form: e022-first-contact-kitchen.story:561
```chord
    refuse when Lund is not here: tea-is-for-lund
```
- Cost: A requirement written as a refusal with `not` in it, which is what the `must` line is there to avoid. The same again for Rust (line 981).
- Changed the puzzle: no

### F47 — Walking away from Amber's question
- Kind: wrong-silently
- Topic: characters-and-conversation/exchanges
- Construct: a question left unanswered
- Found by: reader
- Known: K14
- First attempt:
```chord
    phrase dinner-two
    then asks are-you-afraid
```
- Final form: e022-first-contact-kitchen.story:1259
```chord
    phrase dinner-two
    then asks are-you-afraid
```

### F48 — What the cook is carrying
- Kind: platform-defect
- Topic: world/placing-and-wearing
- Construct: inventory list articles
- Found by: reader
- Known: K10
- First attempt:
```chord
  carries the notebook
  carries the loaf
```
- Final form: e022-first-contact-kitchen.story:1194
```chord
  carries the notebook
  carries the loaf
```
