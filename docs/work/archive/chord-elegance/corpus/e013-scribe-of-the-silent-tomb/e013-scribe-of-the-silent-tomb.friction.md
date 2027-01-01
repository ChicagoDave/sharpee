# The Silent Tomb: friction log

### F1 — A wall that asks whether its own sign is learned
- Kind: cannot-be-said
- Topic: world/kinds-traits-and-settings
- Construct: state of an entity held in a trait's data field
- Found by: writer
- Wanted: Each wall text names the sign it turns on, and reads differently once that sign is learned.
- First attempt:
```chord
define trait taught-sign
  states: strange, learned
end trait

define trait inscribed
  data
    sign: entity

  on the player examining
    phrase stopped when its sign is strange
    phrase reading when its sign is learned
  end on
end trait
```
- What happened: `analysis.unknown-value` "`strange` is not a state or a known trait." A data field is only `entity`; nothing says the field holds a `taught-sign`, so its states cannot be asked about. The message says the state does not exist, although it is declared eleven lines above. Placement can be asked, so "learned" became "the sign has been moved into the potsherd".
- Final form: e013-scribe-of-the-silent-tomb.story:30
```chord
define trait inscribed
  data
    sign: entity

  phrases en-US
    stopped:
      One sign stops me, and the rest will not go on without it.
    reading:
      I read it through to the end.

  on the player examining, reading
    phrase stopped when not its sign is in the potsherd
    phrase reading when its sign is in the potsherd
  end on
end trait
```
- Cost: the idea of a learned sign is now the place of an object; every sign must be a portable thing, the potsherd must be a container, and both need clauses to stop the player using them as such
- Changed the puzzle: no

### F2 — A name with a principle the seven categories do not hold
- Kind: cannot-be-said
- Topic: characters-and-conversation/principles
- Construct: never + an act of the author's own
- Found by: writer
- Wanted: Khaemwaset will not hear a man accused without proof, and will not bend on it.
- First attempt:
```chord
  never hears an accusation without proof
```
- What happened: `analysis.unknown-act-category` "`hears an accusation without proof` is not an act category — the vocabulary: betrays a confidence, lies, harms, steals, breaks a promise, abandons, trespasses — did you mean `harms`?" `never lies` and `answers honestly` are on him instead, and nothing in the story reads them. The refusal itself lives in the action.
- Final form: e013-scribe-of-the-silent-tomb.story:211
```chord
define condition proof-ready: not the offering text is forged and the player has the nicked chisel and the tally ostracon is read

define action accusing
  grammar
    accuse the man
  the man is a topic
  the player must be in the Draughtsmen's Room: nobody-to-judge
  the mallet must be in Khaemwaset: judged-already
  refuse when proof-lacking: no-proof
  about "huy":
```
- Cost: his principle is a line in a verb and is not in his block
- Changed the puzzle: no

### F3 — The question that follows a gift
- Kind: said-awkwardly
- Topic: characters-and-conversation/exchanges
- Construct: then asks from an after clause
- Found by: writer
- Wanted: I give him the full jar, he thanks me and asks his question.
- First attempt:
```chord
  after the player giving to Khaemwaset
    phrase jar-welcome
    then asks the-leaf-question
  end after
```
- What happened: `parse.then-context` "`then asks`/`then invites` belongs to conversation rows — topic, greetings, exchange, and initiative bodies only." The list leaves out the beats of a conversation, which do take it and are the way out. A thread with one beat, opening when he holds the jar, plays well.
- Final form: e013-scribe-of-the-silent-tomb.story:647
```chord
define conversation the-leaf-lesson for Khaemwaset, blocking
  opens when Khaemwaset has the water jar
  beat:
    phrase jar-welcome
    then asks the-leaf-question
  conclusion:
    phrase leaf-closing when the leaf sign is in the potsherd
    phrase left-unanswered when not the leaf sign is in the potsherd
end conversation
```
- Cost: three threads, each with a conclusion it had to have; the gift and its answer are in different blocks
- Changed the puzzle: no

### F4 — Walking out on a blocking question loses it for good
- Kind: wrong-silently
- Topic: characters-and-conversation/exchanges
- Construct: blocking exchange abandoned by leaving the room
- Found by: writer
- Wanted: If I walk away from the master's question, he still wants the answer when I come back.
- First attempt:
```chord
define conversation the-arms-lesson for Khaemwaset, blocking
  opens when Khaemwaset has the pattern ostracon
  beat:
    phrase pattern-welcome
    then asks the-arms-question
  conclusion:
    phrase arms-closing
end conversation
```
- What happened: I left and came back, and he said the line for a finished lesson: "Read the offering text again now that you have the arms". `answer refuse` then gave "No one has asked you anything." The sign could never be learned, so the story could not be finished. Smallest cause: a beat counts as done when its question is asked, not when it is answered. The guide says a blocking exchange "holds the floor" and does not say that leaving ends it.
- Final form: e013-scribe-of-the-silent-tomb.story:626
```chord
  about the arms sign:
    the pattern ostracon must be in Khaemwaset: sign-not-earned
    refuse when the arms sign is in the potsherd: sign-already-taught
    phrase arms-asked-again
    then asks the-arms-question
```
- Cost: a topic row for each sign that asks again, two phrases on every conclusion, and a line in the master's talk to tell the player
- Changed the puzzle: no

### F5 — What must a named person have, in a topic row
- Kind: diagnostic-misled
- Topic: behavior/requirements
- Construct: must line whose subject is a person's name
- Found by: writer
- Wanted: He refuses to talk about the door leaf until he has the jar.
- First attempt:
```chord
    refuse when not Khaemwaset has the water jar: sign-not-earned
```
- What happened: Three messages in a circle. First `analysis.negated-requirement` "Write `<subject> must <predicate>: <phrase-key>`". I wrote `Khaemwaset must have the water jar: sign-not-earned` and got `parse.unknown-statement` "Unknown statement `Khaemwaset` in `topics` block." I wrote `it must have the water jar` and got `analysis.it-removed` "name the owner: `Khaemwaset`". A must line may only open with a lowercase `the`, `it` or `its`, and neither message says so. The sentence had to be turned round so that the jar is "in" the man.
- Final form: e013-scribe-of-the-silent-tomb.story:622
```chord
    the water jar must be in Khaemwaset: sign-not-earned
```
- Cost: the sentence says where the jar is, not what he has
- Changed the puzzle: no

### F6 — A clause's requirement cannot use a condition I named
- Kind: said-awkwardly
- Topic: vocabulary/define-condition
- Construct: named condition as a must requirement
- Found by: writer
- Wanted: No accusation is heard unless the proof is ready.
- First attempt:
```chord
  proof-ready must be true: no-proof
```
- What happened: There is no `must` form for a closed condition, and `refuse when not proof-ready` is `analysis.negated-requirement`. So a second condition is defined only to say "not" of the first, which hides the same negation from the compiler. In the topic row for the balance sign I spelled a three-part condition out as three `must` lines with one phrase.
- Final form: e013-scribe-of-the-silent-tomb.story:228
```chord
define condition proof-lacking: not proof-ready
```
- Cost: one extra condition; one named condition written out again in full
- Changed the puzzle: no

### F7 — Rubbing salt into cloth
- Kind: wrong-silently
- Topic: vocabulary/define-action
- Construct: trait clause answered only by the direct object, seated by grammar line order
- Found by: writer
- Wanted: `rub salt into strip` salts the strip.
- First attempt:
```chord
define action salting
  grammar
    rub the item into or on the target
    salt the target with the item
```
- What happened: With the lines in that order, `rub salt into strip` printed the action's miss line, "That would only waste the salt.", though the strip carries the trait that answers salting. Smallest change: swapping the two grammar lines makes it work. The first line decides which slot is the direct object, and only the direct object's traits are asked. No message says the `target` slot's trait will never be asked.
- Final form: e013-scribe-of-the-silent-tomb.story:1214
```chord
define action salting
  grammar
    salt the target with the item
    rub the item into or on the target
  the item must be held
  the target must be reachable
  the item must be a mineral: only-salt
  otherwise refuse salt-wasted
```
- Cost: the order of two grammar lines decides whether the puzzle works
- Changed the puzzle: no

### F8 — Reading a wall, from a trait
- Kind: wrong-silently
- Topic: world/kinds-traits-and-settings
- Construct: on the player reading in a trait on a thing that is not readable
- Found by: writer
- Wanted: Every inscribed wall answers `read` as it answers `examine`.
- First attempt:
```chord
create the gate text
  a thing, singular, scenery, inscribed with sign the leaf sign
```
- What happened: `read gate text` printed "There's nothing written on the gate text." while `examine gate text` worked. The offering text, whose own block has the same `on the player examining, reading`, answered `read` without being `readable`. From outside, it looks as if a thing's own clause is asked before the platform's check and a trait's clause after it. Adding `readable` cures it. Nothing at compile time.
- Final form: e013-scribe-of-the-silent-tomb.story:548
```chord
  a thing, singular, scenery, readable, inscribed with sign the leaf sign
```
- Cost: a trait word on each wall that the trait should have carried for them
- Changed the puzzle: no

### F9 — A gift to one person, from a trait
- Kind: wrong-silently
- Topic: world/kinds-traits-and-settings
- Construct: second noun on a clause head inside a trait
- Found by: writer
- Wanted: Things I still need are not handed to the master.
- First attempt:
```chord
define trait needful
  on the player giving to Khaemwaset
    refuse still-needed
  end on
end trait
```
- What happened: The clause fired for everybody: `give firepot to meryet` was refused with the master's line. In a scratch story the same head in a thing's own block fired only for the named person, and in a trait for anyone. It compiles without a word. The clause had to be copied into eight things.
- Final form: e013-scribe-of-the-silent-tomb.story:673
```chord
    refuse still-needed
  end on
```
- Cost: the same three lines copied onto eight things
- Changed the puzzle: no

### F10 — A machine that never hears my own verb
- Kind: wrong-silently
- Topic: flow/state-machines
- Construct: machine transition on a story-defined action
- Found by: writer
- Wanted: The gate counts the names as I say them, in order.
- First attempt:
```chord
define machine the naming
  role first is the Wakeful One
  starts unnamed

  state unnamed
    when naming the first: one-named
```
- What happened: The three names were spoken and the gate stayed shut, with no message. In a scratch story, `when touching the red ball` fired and `when calling the red ball` and `when hooting the red ball`, both story actions that succeeded, never did, by role or by name. The guide says an action trigger "fires the turn the action succeeds". Each guardian now emits an event after being named, and the machine listens for the events.
- Final form: e013-scribe-of-the-silent-tomb.story:967
```chord
  after the player naming
    emit wakeful-named
  end after
```
- Cost: three clauses and three event names that only carry the verb across to the machine
- Changed the puzzle: no

### F11 — One measure at a time
- Kind: wrong-silently
- Topic: behavior/the-when-suffix
- Construct: successive change ... when lines on one state
- Found by: writer
- Wanted: Tapping a bed takes it from full to half, or from half to empty.
- First attempt:
```chord
  on the player tapping
    change it to half when it is full
    change it to spent when it is half
  end on
```
- What happened: In a scratch story one tap went from full to spent: each `when` is tested after the line above has changed the state. It compiles clean. `select on its state` tests once. Putting the two lines in the other order would also work, which is a poor thing to depend on.
- Final form: e013-scribe-of-the-silent-tomb.story:168
```chord
    select on its state
      when full
        change it to half
      when half
        change it to spent
    end select
```
- Cost: six lines for two
- Changed the puzzle: no

### F12 — Meryet mends the text while I am away
- Kind: said-awkwardly
- Topic: characters-and-conversation/goals
- Construct: change as a goal step
- Found by: writer
- Wanted: She waits until I have gone, walks to the niche and changes the text.
- First attempt:
```chord
  goal mend-in-secret, medium
    active when the offering text is exposed
    wait for the player is not in the Offering Niche
    move to the Offering Niche
    change the offering text to mended
  end goal
```
- What happened: `parse.goal-step` "Unrecognized goal line: `change ...` — expected `active when`, seek, acquire, wait for, move to, act, say, give, drop, or an action's own words". The message is right and led straight to the form that works: an action of mending and a trait that answers Meryet doing it.
- Final form: e013-scribe-of-the-silent-tomb.story:700
```chord
  goal mend-in-secret, medium
    active when the offering text is exposed
    wait for the player is not in the Offering Niche
    move to the Offering Niche
    mend the offering text
    move to the Pillared Hall
  end goal
```
- Cost: an action and a trait, and the player can now type `mend` and must be refused. She mends one text in play, not several as the intent says; the well text was done before I came
- Changed the puzzle: no

### F13 — Her mood changes because of what I did elsewhere
- Kind: said-awkwardly
- Topic: characters-and-conversation/mood
- Construct: change another person's mood
- Found by: writer
- Wanted: The moment soot touches a star, Meryet is angry.
- First attempt:
```chord
    change Meryet's mood to angry
```
- What happened: `analysis.unknown-entity` "No entity named `Meryet's mood`." and `analysis.undeclared-state` "`angry` is not a state any thing or trait in the story declares." `change mood to` works only inside the person's own block, so she now looks at the stair every turn. The messages do not say that.
- Final form: e013-scribe-of-the-silent-tomb.story:688
```chord
  on every turn while the Descending Stair is smudged, once
    change mood to angry
    phrase meryet-smells-smoke
  end on
```
- Cost: an every-turn clause where one line in the stair would do
- Changed the puzzle: no

### F14 — A burden that never weighs
- Kind: wrong-silently
- Topic: characters-and-conversation/conscience
- Construct: burdened by, and the breaking band
- Found by: writer
- Wanted: Meryet carries her secret until pressing her makes her give it up.
- First attempt:
```chord
  knows false-signs, witnessed, certain
  burdened by false-signs
...
  about "the false signs", "signs":
    phrase meryet-breaks when Meryet is breaking
```
- What happened: In a scratch story, a person `burdened by` a topic they know read as `clear`, and was still `clear` after twelve askings about that topic. The guide says the band is derived "from what the person is holding and what has been asked of them". I found nothing that raises it. The breaking row was removed, and a plain goal makes her tell me when I can read the arms.
- Final form: e013-scribe-of-the-silent-tomb.story:693
```chord
  goal confide, high
    active when arms-known
    wait for the player is in the Pillared Hall
    seek the player
    say meryet-confides to the player
  end goal
```
- Cost: her conscience is two lines nothing reads; she tells me on a cue
- Changed the puzzle: yes

### F15 — A foreman who makes people nervous
- Kind: wrong-silently
- Topic: characters-and-conversation/influence-and-face-acts
- Construct: influence block, active, room
- Found by: writer
- Wanted: Merneb's bluster unsettles whoever stands near him.
- First attempt:
```chord
  influence bluster, active, room
    makes mood nervous
    phrase merneb-looms on witnessed
  end influence
```
- What happened: It compiled, and neither the witnessed phrase nor a change of mood ever came: not beside Merneb over eight turns, and not in a scratch story where another person and the player, both with a mood, stood with him for about twenty turns. The guide's example is this block. An every-turn clause says the line once.
- Final form: e013-scribe-of-the-silent-tomb.story:747
```chord
  on every turn while Merneb is here, once
    phrase merneb-looms
  end on
```
- Cost: the influence is a single printed sentence and affects nobody
- Changed the puzzle: no

### F16 — Merneb loses face
- Kind: cannot-be-said
- Topic: characters-and-conversation/influence-and-face-acts
- Construct: an authored face-act
- Found by: writer
- Wanted: Asking Merneb about grain in front of him makes him lose face, and asking politely is a different act from asking rudely.
- First attempt:
```chord
  after the player tapping
    Abe loses face
  end after
```
- What happened: The line was tried in a scratch story, under another person's name: `parse.unknown-statement` "Unknown statement `Abe` in `after` block." The guide lists the face-acts as events the platform notices and gives no way to cause or read one. Two story verbs, `praise` and `insult`, and three states on Merneb carry it.
- Final form: e013-scribe-of-the-silent-tomb.story:72
```chord
define trait touchy
  on the player praising
    phrase merneb-already when it is softened
    phrase merneb-softens when it is guarding
    phrase merneb-thaws when it is insulted
    select on its state
      when insulted
        change it to guarding
      when guarding
        change it to softened
    end select
  end on

  on the player insulting
    change it to insulted
    phrase merneb-bristles
  end on
end trait
```
- Cost: a trait, two actions and three states that stand for his pride
- Changed the puzzle: no

### F17 — A character who waits for an answer
- Kind: wrong-silently
- Topic: characters-and-conversation/exchanges
- Construct: on silence row in an exchange
- Found by: writer
- Wanted: If I say nothing, the master repeats his question.
- First attempt:
```chord
  on silence:
    phrase master-waits
    then asks the-leaf-question
```
- What happened: The row never ran. `wait` printed "Time passes...", and `say nothing` printed the platform's "Khaemwaset waits for an answer to the question." The same in a scratch story with a `passive` exchange, over three waits. The row was removed.
- Final form: e013-scribe-of-the-silent-tomb.story:657
```chord
define exchange the-leaf-question for Khaemwaset, blocking
  answer "gates", "gate", "among gates", "doors", "door":
    move the leaf sign to the potsherd
    phrase leaf-learned
  answer "boats", "boat", "among boats":
    phrase leaf-wrong
    then asks the-leaf-question
end exchange
```
- Cost: the master says nothing when I say nothing
- Changed the puzzle: no

### F18 — Talking to a man who has already spoken
- Kind: platform-defect
- Topic: characters-and-conversation/greetings
- Construct: talk to a person in a running conversation
- Found by: writer
- Wanted: `talk to khaemwaset` always gets some reply from a man with greetings written for him.
- First attempt:
```chord
define greetings for Khaemwaset
  first time:
    phrase master-sends-for-water
  on return:
    phrase master-looks-up
  asked again:
    phrase master-names-tasks
end greetings
```
- What happened: The second `talk to` in one visit prints "Khaemwaset doesn't respond.", even while his question is open. If he spoke first, by a thread, the `first time:` row is never said at all. `asked again:` answered only after `goodbye`. A miss is odd as well: asking about a topic with no row plays a greeting, so `tell khaemwaset about huy` printed "Well?"
- Final form: e013-scribe-of-the-silent-tomb.story:611
```chord
define greetings for Khaemwaset
  first time:
    phrase master-sends-for-water
  on return:
    phrase master-looks-up
  asked again:
    phrase master-names-tasks
```
- Cost: the opening instruction is lost if I arrive with the clean lamp already lit
- Changed the puzzle: no

### F19 — Asking about someone who is not in the room
- Kind: wrong-silently
- Topic: behavior/topic-tables
- Construct: entity topic row for a person elsewhere
- Found by: writer
- Wanted: I can ask Merneb about Huy, and accuse Huy to the master.
- First attempt:
```chord
  about Huy:
    change Huy to named
```
- What happened: `ask merneb about huy` printed "I don't know anything about that." and `accuse huy` said he was no carver, though I had just come from talking to him. An entity row matches only a thing in reach of the command. The guide says entity rows "resolve like any noun", which is true and easy to miss. Quoted rows work.
- Final form: e013-scribe-of-the-silent-tomb.story:220
```chord
  about "huy":
    change Huy to named
    phrase huy-named
    move the mallet to the player
```
- Cost: people are strings in every topic table
- Changed the puzzle: no

### F20 — The master hands me his mallet
- Kind: said-awkwardly
- Topic: behavior/the-statements
- Construct: acting statement in an action body
- Found by: writer
- Wanted: When I name the right man, Khaemwaset gives me his mallet and sends Meryet to put the text right.
- First attempt:
```chord
    Khaemwaset gives the mallet to the player
```
- What happened: `analysis.act-in-intercept` "a `action` body is not a place where a character acts." The refusal is clear. `define action` has no `after` part, so the mallet is moved and the prose says he held it out. Meryet's part is only told, not done.
- Final form: e013-scribe-of-the-silent-tomb.story:222
```chord
    phrase huy-named
    move the mallet to the player
```
- Cost: the gift is a move; an intent sentence about Meryet became one line of prose
- Changed the puzzle: no

### F21 — One text that reads three ways
- Kind: said-awkwardly
- Topic: world/per-entity-phrase-overrides
- Construct: while on a phrase override
- Found by: writer
- Wanted: The offering text is an inscribed wall like the others, with a different reading once it is mended.
- First attempt:
```chord
  phrase reading:
    A thousand of bread, not given.
  phrase reading while the offering text is mended:
    A thousand of bread, given.
```
- What happened: The form with `while` is, in a scratch story with the same shape, `analysis.override-gate` "`while` on `phrase reading:` has no defined semantics — only `detail` and `present` blocks take a gate." So the most important wall in the story does not use the trait made for walls, and repeats its logic.
- Final form: e013-scribe-of-the-silent-tomb.story:535
```chord
create the offering text
  a thing, singular, scenery, mendable
  in the Offering Niche
  states: forged, exposed, mended

  on the player examining, reading
    phrase offering-stopped when not arms-known
    phrase offering-false when arms-known and not the offering text is mended
    phrase offering-true when arms-known and the offering text is mended
    change the offering text to exposed when arms-known and the offering text is forged
  end on

```
- Cost: the trait's rule written a second time, and three gates that must not overlap
- Changed the puzzle: no

### F22 — Two states of one room are not exclusive
- Kind: diagnostic-misled
- Topic: behavior/the-when-suffix
- Construct: phrase-overlap between two states of the same owner
- Found by: writer
- Wanted: Meryet says one thing while the stair is clean and another once it is smudged.
- First attempt:
```chord
    phrase meryet-on-stars when the Descending Stair is clean
    phrase meryet-on-smudge when the Descending Stair is smudged
```
- What happened: `analysis.phrase-overlap` "`meryet-on-stars` (line 695) and `meryet-on-smudge` can both match the same state". They cannot: `states: clean, smudged` are the room's two states. Two moods in the same shape (`when Bob is calm`, `when Bob is nervous`) were accepted in a scratch story. Writing `not ... clean` satisfies it.
- Final form: e013-scribe-of-the-silent-tomb.story:714
```chord
    phrase meryet-on-smudge when not the Descending Stair is clean
```
- Cost: the second state is named by what it is not
- Changed the puzzle: no

### F23 — A sentence that wraps on the word end
- Kind: platform-defect
- Topic: world/prose-paragraphs-and-markers
- Construct: prose line that begins with end
- Found by: writer
- Wanted: A room description may break its lines anywhere.
- First attempt:
```chord
  The top of the great slab stands in the middle of the floor. It rests at each
  end on a bed of sand, one east and one west.
```
- What happened: `parse.create-property` "Unrecognized line in `create` block: `end on a bed of sand, one east and one west...`". Rewrapping the paragraph changes whether it compiles. Worse, when a paragraph after a blank line begins with `end` (`end of the room.` under a room's description), the compiler never returns: it runs for about forty seconds and dies with "FATAL ERROR: Ineffective mark-compacts near heap limit Allocation failed - JavaScript heap out of memory". Two scratch stories of under thirty lines, one with a room and one with a thing, both do it.
- Final form: e013-scribe-of-the-silent-tomb.story:476
```chord
  The top of the great slab stands in the middle of the floor. A bed of sand
  holds up each end of it, one east and one west. A sand text is cut in the
  wall above.
```
- Cost: a sentence rewritten to keep one word off the start of a line
- Changed the puzzle: no

### F24 — The narrator is I
- Kind: cannot-be-said
- Topic: world/the-story-header
- Construct: person of the narration
- Found by: writer
- Wanted: Hori tells the story: "I take the lamp."
- First attempt:
```chord
story
  title: The Silent Tomb
  person: first
```
- What happened: `parse.header-unknown-field` "Unknown story-header field `person:`". The platform's lines stay in the second person beside mine. The ones that jar most: "You light the lamp." directly above "I tip a coal to the wick."; "You give the water jar to Khaemwaset."; "You take the nicked chisel from the tool chest."
- Final form: e013-scribe-of-the-silent-tomb.story:1246
```chord
  after the player lighting
    phrase lights-clear when clear-wick
    phrase lights-smoky when not clear-wick
  end after
```
- Cost: two narrators in one paragraph, on most turns
- Changed the puzzle: no

### F25 — The dark of a tomb
- Kind: platform-defect
- Topic: world/kinds-traits-and-settings
- Construct: dark room message
- Found by: writer
- Wanted: Going down without a light says something that belongs in a tomb.
- First attempt:
```chord
create the Descending Stair
  a room, dark
```
- What happened: The platform printed "It is pitch dark. You are likely to be eaten by a grue.", a joke from another game that no Egyptian tomb can carry. The way down is now blocked without a light, so the line is met only by a player who puts the lamp out below.
- Final form: e013-scribe-of-the-silent-tomb.story:366
```chord
  down is blocked while not lit-way: stair-too-dark
```
- Cost: a blocked exit, which the puzzle wanted anyway
- Changed the puzzle: no

### F26 — A list that loses its articles
- Kind: platform-defect
- Topic: world/creating-things
- Construct: inventory list
- Found by: writer
- Wanted: The inventory reads as a sentence.
- First attempt:
```chord
  carries the firepot
```
- What happened: "You are carrying: a potsherd, firepot, lump of salt, lamp, dirty wick". Only the first thing gets its article. Lists of what is in a room have them all: "a leaf sign, an arms sign, and a balance sign".
- Final form: e013-scribe-of-the-silent-tomb.story:1656
```chord
  carries the firepot
```
- Cost: none; it reads badly
- Changed the puzzle: no

### F27 — Words a state may not be
- Kind: diagnostic-misled
- Topic: world/states
- Construct: state named false or unread
- Found by: writer
- Wanted: The offering text is false until it is mended, and the tally is unread until I read it.
- First attempt:
```chord
  states: false, exposed, mended
...
  states: unread, read
```
- What happened: `analysis.boolean-state` "`false` is a boolean literal, not a state". Here it was the plain English word for a false text. And `analysis.negated-state` "`unread` names the absence of `read`... feedable's answer was `hungry`/`content`", which speaks of an example I cannot see. The tally has no state worth naming before it is read, so it is called `dusty`.
- Final form: e013-scribe-of-the-silent-tomb.story:1065
```chord
  states: dusty, read
```
- Cost: one state renamed for the better (`forged`), one invented to fill a place
- Changed the puzzle: no

### F28 — A flame that needs the right wick
- Kind: read-well
- Topic: vocabulary/define-condition
- Construct: define condition
- Final form: e013-scribe-of-the-silent-tomb.story:1194
```chord
define condition fitted-wick: it is a wick and it is in the lamp
define condition clear-wick: the linen strip is in the lamp and the linen strip is salted
define condition burning-clear: the lamp is lit and clear-wick
define condition smoking: the lamp is lit and not clear-wick
define condition lit-way: the player has the lamp and the lamp is lit
```

### F29 — The lamp goes out when its wick is taken
- Kind: read-well
- Topic: behavior/while-once-before-after
- Construct: on every turn while
- Final form: e013-scribe-of-the-silent-tomb.story:1251
```chord
  on every turn while the lamp is lit and no fitted-wick
    change the lamp to unlit
    phrase lamp-dies
  end on
```

### F30 — The stair that sends me back
- Kind: read-well
- Topic: behavior/while-once-before-after
- Construct: after the player entering while
- Final form: e013-scribe-of-the-silent-tomb.story:390
```chord
  after the player entering while smoking
    phrase soot-touches when the Descending Stair is clean
    phrase soot-again when the Descending Stair is smudged
    change the Descending Stair to smudged
    move the player to the Pillared Hall
  end after
```

### F31 — A greeting is what he was waiting for
- Kind: read-well
- Topic: characters-and-conversation/greetings
- Construct: first time greeting row that changes a state
- Final form: e013-scribe-of-the-silent-tomb.story:800
```chord
define greetings for Nebnefer
  first time:
    change Nebnefer to asking
    phrase nebnefer-greets
  on return:
    phrase nebnefer-returns
end greetings
```

### F32 — Go in peace
- Kind: read-well
- Topic: characters-and-conversation/conversation-threads
- Construct: on parting
- Final form: e013-scribe-of-the-silent-tomb.story:808
```chord
define conversation the-watch for Nebnefer, passive
  opens when Nebnefer is asking
  beat:
    phrase nebnefer-asks-names
  beat, when Nebnefer is satisfied:
    phrase nebnefer-content
  on parting:
    phrase nebnefer-go-in-peace
  conclusion:
    phrase nebnefer-last
end conversation

```

### F33 — The same lines, before and after the names
- Kind: read-well
- Topic: characters-and-conversation/manner
- Construct: define manner with beats on a state
- Final form: e013-scribe-of-the-silent-tomb.story:825
```chord
define manner for Nebnefer
  when Nebnefer is satisfied:
    beat "He smiles, and it takes him some time."
    beat "He pats the side of the gate as if it were a cow."
  when not Nebnefer is satisfied:
    beat "He strikes the floor once with his staff."
end manner
```

### F34 — What a wall says
- Kind: read-well
- Topic: world/per-entity-phrase-overrides
- Construct: trait phrase answered by the thing
- Final form: e013-scribe-of-the-silent-tomb.story:547
```chord
create the gate text
  a thing, singular, scenery, readable, inscribed with sign the leaf sign
  in the Lower Corridor

  phrase stopped:
    I can pick out an eye, a knife and a mouth. Each column begins with the same
    tall shape like a plank on two pegs, and I do not know what it says.
  phrase reading:
    A door leaf stands at the head of each column, so these are gates, and the
    columns are in order. At the first door, the Wakeful One. At the second
    door, the Knife Bearer. At the last door, She Who Swallows Shadows.
```

### F35 — She mends the text while I stand and watch
- Kind: wrong-silently
- Topic: characters-and-conversation/goals
- Construct: wait for in a goal, tested once
- Found by: reader
- Wanted: Meryet corrects the signs one at a time, when nobody is in the room with the text.
- First attempt: the line the intent suggests, and the one in the story
```chord
    wait for the player is not in the Offering Niche
    move to the Offering Niche
    mend the offering text
```
- What happened: In the winning play I walk in and she mends the wall in front of me: "You can see Meryet here." then "Meryet wets a brush, looks once over her shoulder, and lays plaster over the two spread arms." The `wait for` is a step that is passed once, and four rooms of walking follow it. In a scratch copy, moving the test up to `active when the offering text is exposed and the player is not in the Offering Niche` changed nothing: she still mended with me there, so a goal once begun is not stopped when its `active when` turns false. A `refuse when the player is in the Offering Niche` in the trait's mending clause does hold her back, but its phrase is printed again on every turn I stay.
- Final form: e013-scribe-of-the-silent-tomb.story:700
```chord
  goal mend-in-secret, medium
    active when the offering text is exposed
    wait for the player is not in the Offering Niche
    move to the Offering Niche
    mend the offering text
    move to the Pillared Hall
  end goal
```
- Cost: the secret is not a secret in the play the script judges, and the later line "Somebody has been here with a brush" is said to someone who saw her
- Changed the puzzle: no

### F36 — A farewell to someone who has not left
- Kind: wrong-silently
- Topic: characters-and-conversation/conversation-threads
- Construct: on parting when the talk lapses
- Found by: reader
- Wanted: If I leave, he bids me go in peace.
- First attempt: the line the intent suggests, and the one in the story
```chord
  on parting:
    phrase nebnefer-go-in-peace
```
- What happened: After four turns without talk he says it to me where I stand. Scratch copy: `talk to nebnefer`, then `wait` five times, and the fifth prints "Time passes... "Go in peace," says Nebnefer." The story's own play has it too, in the middle of the puzzle: `name shadows` prints "I say the name aloud", then "Go in peace," then "They do not stand in that order." The guide says the row is for "when the talk drifts away", which is this case, but one row serves the lapse, the walk out and `goodbye`, and no row tells them apart. In a scratch copy, adding `when the player is not in the Hall of Gates` to the phrase cures the lapse and keeps the walk out, but then `goodbye` gets no reply. F32 shows the same block as one that reads well. It does read well; this is what it does.
- Final form: e013-scribe-of-the-silent-tomb.story:814
```chord
  on parting:
    phrase nebnefer-go-in-peace
```
- Cost: a solemn man says goodbye to a player who is still answering him
- Changed the puzzle: no

### F37 — She goes through the room and nothing is said
- Kind: platform-defect
- Topic: characters-and-conversation/goals
- Construct: a person's movement seen by the player
- Found by: reader
- Wanted: She waits until I have gone, then walks to the niche. If I am on her way I see her pass.
- First attempt: the line the intent suggests, and the one in the story
```chord
    move to the Offering Niche
```
- What happened: The only way to the niche is through the First Corridor. In a scratch copy I stood there and spent nine turns while she went in and came out, eight of them on `wait`, and each `wait` printed "Time passes..." alone. `look` each turn instead shows "You can see Meryet here." on one turn going and one turn coming back. She also leaves the niche beside me without a line. A new scratch story with two rooms and one goal does the same. No arrival and no departure is printed, and nothing in the goals page says that the author must write them.
- Final form: e013-scribe-of-the-silent-tomb.story:703
```chord
    move to the Offering Niche
    mend the offering text
    move to the Pillared Hall
```
- Cost: people appear and vanish between one turn and the next
- Changed the puzzle: no

### F38 — Two measures in each bed
- Kind: wrong-silently
- Topic: vocabulary/define-trait
- Construct: a number counted inside a trait
- Found by: reader
- Wanted: Each bed holds two measures, one runs out at each stroke, and the slab binds when one side is two ahead.
- First attempt: the lines the intent suggests, tried in a scratch story. The compile log shows the writer went straight to named states.
```chord
  data
    measures: number, starts 2

  on the player tapping
    refuse when its measures is 0: bed-empty
    lower its measures by 1
```
- What happened: It compiles clean and never counts: three strokes on a bed of two are all accepted. With `counter measures starts 2 between 0 and 2` on each bed instead of the trait's number, it also compiles clean, and in play the first stroke prints "One of the story's rules failed here: Field `measures` is not supported here." Written as `its measures is at most 0`, it is `analysis.unknown-counter` "`measures` is not a declared counter — a comparison reads a counter." So a trait has no way to read a number of its own. The measures became three named states, and "two ahead" became a list of the pairs of states that are two apart.
- Final form: e013-scribe-of-the-silent-tomb.story:157
```chord
define condition slab-tilted: (the east bed is full and the west bed is spent) or (the west bed is full and the east bed is spent)
define condition slab-seated: the east bed is spent and the west bed is spent

define trait sand-bed
  states, reversible: full, half, spent
```
- Cost: a select of six lines for each stroke and each basketful, and a condition that would have to be written again for a third measure
- Changed the puzzle: no

### F39 — How much sand is left
- Kind: two-ways
- Topic: world/per-entity-phrase-overrides
- Construct: phrase detail while on a state that a trait declares
- Found by: reader
- Wanted: Looking at a bed tells me how much sand is in it.
- First attempt: the line the intent suggests, tried in a scratch story
```chord
define trait sand-bed
  states, reversible: full, half, spent

  phrase detail while it is full:
    It is full.
```
- What happened: `parse.trait-section` "Unrecognized line in `define trait`: `phrase detail while it is full:` — expected data, states, score, phrases, or an `on`/`after` clause." In the story the three sentences are written out on each bed, six blocks that differ only in the word east or west. One `after the player examining` clause in the trait, with a `phrase ... when it is full` for each state, says it once for both. It was played in a scratch copy, and the only difference is that the sentence stands in a paragraph of its own. The page on overrides shows `detail` on a thing and does not say that a trait can do the same work this way.
- Final form: e013-scribe-of-the-silent-tomb.story:1121
```chord
  phrase detail while the east bed is full:
    It is full.
  phrase detail while the east bed is half:
    One measure has run out of it.
  phrase detail while the east bed is spent:
    It is empty.
```
- Cost: twelve lines where the trait could have said it in one clause
- Changed the puzzle: no

### F40 — Any other name is wrong
- Kind: said-awkwardly
- Topic: flow/state-machines
- Construct: a transition for every other trigger
- Found by: reader
- Wanted: A wrong name makes him shake his head, and I begin again from the first.
- First attempt: the line the intent suggests, tried in a scratch story
```chord
  state one-named
    when event knife-named: two-named
    otherwise: faltered
```
- What happened: In the scratch story, where the state was called `c`, `parse.machine-state-body` "Unrecognized line in a machine `state` block: `otherwise: c` — expected `when …: <state>`, `on enter`, or `on exit`." Every wrong name is therefore listed in every state. Eight of the machine's twelve transitions say only "anything else". The compile log shows what that costs: up to version 14 the `faltered` state had no line for a second wrong name, so nobody shook his head at it, and version 15 adds the two lines.
- Final form: e013-scribe-of-the-silent-tomb.story:129
```chord
  state one-named
    when event knife-named: two-named
    when event wakeful-named: faltered
    when event shadows-named: faltered
```
- Cost: eight lines that a fourth guardian would turn into fifteen
- Changed the puzzle: no

### F41 — Only salt will do
- Kind: said-awkwardly
- Topic: vocabulary/define-action
- Construct: an empty trait that stands for one thing
- Found by: reader
- Wanted: I must rub salt into the clean linen strip.
- First attempt: the line the intent suggests, tried in a scratch copy
```chord
  the item must be the lump of salt: only-salt
```
- What happened: `analysis.slot-identity-test` "`the item is the lump of salt` asks which thing the player named... To ask what sort of thing it is, `the item is a <kind or trait>` is the test." So there is a trait called `mineral` with nothing in it, carried by the salt alone. `wick` is empty too, but it is a true sort, with two carriers. The message is clear. The clause that asks sits on the strip's side of the verb, and the rule has no place for a verb that needs one particular second thing.
- Final form: e013-scribe-of-the-silent-tomb.story:1203
```chord
define trait mineral
end trait
```
- Cost: an empty trait, and a word that a reader must look up to learn that it means the salt
- Changed the puzzle: no

### F42 — The mallet is in the master's hands
- Kind: diagnostic-misled
- Topic: world/placing-and-wearing
- Construct: placing a thing in a person
- Found by: reader
- Wanted: Khaemwaset has his mallet until he gives it to me.
- First attempt: from the compile log, version 11
```chord
create the mallet
  a thing, singular
  in Khaemwaset
```
- What happened: `analysis.trait-not-declared` "Trait `in khaemwaset` is not declared (`define trait in khaemwaset`) and is not a v1 adjective." The line is a placement and the message takes it for a trait. The form that works, `carries` on the person, is on the page for placing and wearing, and the message does not name it. It is the harder to guess because conditions do put things in people: `the water jar must be in Khaemwaset` (F5) is the form that line has to take.
- Final form: e013-scribe-of-the-silent-tomb.story:604
```chord
  carries the mallet
```
- Cost: none once found; the mallet's own block does not say where it is
- Changed the puzzle: no
