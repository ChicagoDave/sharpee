# Friction log: The Fifth Ringer

The intent file was written before anything was compiled and has not been touched. The design moved in these places:

- Amos does not send the player down to the tower base. He is there already, and Ned Tull pulls the ropes above.
- The ringing chamber's first description has one coat on six pegs, Josiah's, and not five.
- The curate stays in the nave until the player has met him, and walks about after that.
- Naming the same person to the constable three times counts as three wrong names.
- Ringing by the player is heard only where the player is. The sexton and the landlady speak of it afterwards (F10). The church clock is the sound described for each part of the parish.

"Seeded run" means the story's own tree, or a scratch story's, played with seed 42.

### F1 — A curate who walks a round and then comes looking for you
- Kind: wrong-silently
- Topic: characters-and-conversation/goals
- Construct: patrol trait together with a goal that seeks
- Found by: writer
- Wanted: The curate walks between the nave, the chancel and the vestry on his own. Once the change has been rung he leaves his round, finds the player and speaks.
- First attempt:
```chord
  a person, proper, patrol with route [the Nave, the Chancel, the Vestry]

  goal fret, high
    active when Mr Lorimer is rattled
    seek the player
    say lorimer-frets to the player
  end goal
```
- What happened: it compiled, and for more than sixty turns he never spoke. Scratch story, seeded run: with the patrol trait and the goal together he stands beside the player for twenty turns, listed as "You can see a kid glove and Lorimer here.", and never says his line. Take the patrol trait off and nothing else, and he arrives and says "Fret!". It looks as though the patrol and the goal both act each turn. Putting the patrol under a condition is refused: `analysis.conditional-composition-unsupported`, "Conditional composition isn't supported for `patrol`".
- Final form: e011-the-fifth-bellringer.story:1111
```chord
  on every turn while Mr Lorimer is easy and the player has seen Mr Lorimer and Mr Lorimer is not here and one chance in 3
    select cycling
      Mr Lorimer goes east
    or
      Mr Lorimer goes north
    or
      Mr Lorimer goes south
    or
      Mr Lorimer goes west
    end select
  end on
```
- Cost: The round is four acting statements that are right only for this map, and a dice roll. The route list said it in one line.
- Changed the puzzle: no

### F2 — A frightened man who will not let you walk away from him
- Kind: wrong-silently
- Topic: characters-and-conversation/goals
- Construct: seek the player, then say
- Found by: writer
- Wanted: He catches the player up and says his piece, and if the player walks on he follows.
- First attempt:
```chord
    seek the player
    say lorimer-begs to the player
```
- What happened: `seek` is finished the moment he reaches the player's room, and the next step runs a turn later. If the player has left by then he does not follow. He stands where he is with the line unsaid. Scratch story, seeded run: he arrives in the Nave, the player goes east, eight turns pass with nothing, and on going back west the player hears "Fret!". The guide says a goal stays on a `say` step it cannot do. It does not say that the seeking is not taken up again.
- Final form: e011-the-fifth-bellringer.story:1123
```chord
  on every turn while Mr Lorimer is rattled and Mr Lorimer is here, once
    phrase lorimer-frets
  end on

  goal fret, high
    active when Mr Lorimer is rattled
    seek the player
    move to the Vestry
  end goal
```
- Cost: The speech moved out of the goal into a clause on the turn, so what he does is in one place and what he says is in another.
- Changed the puzzle: no

### F3 — The curate goes on begging after the story has ended
- Kind: platform-defect
- Topic: flow/endings
- Construct: another person speaks after win
- Found by: writer
- Wanted: The last thing the player reads is the ending.
- First attempt:
```chord
    win fifth-rings when Amos Fell is doubting
```
- What happened: seeded run, before the change: the ending printed down to "One rope each," he says. "Look to.", and then, below it, "It was silver," says Mr Lorimer. "It was only silver. He need not have come up." His goal still took its turn after the story was won. K17 is about the rest of the same clause. This is a different person's goal.
- Final form: e011-the-fifth-bellringer.story:1190
```chord
    phrase hobday-theft when Amos Fell is not doubting
    move Mr Lorimer offstage when Amos Fell is doubting
    win fifth-rings when Amos Fell is doubting
```
- Cost: He has to be put out of the world on the line above the ending. A story with many people would have to do that for each of them.
- Changed the puzzle: no

### F4 — Leaving on the evening train, asked twice
- Kind: wrong-silently
- Topic: flow/ordinal-blocks
- Construct: first time inside define action
- Found by: writer
- Wanted: The first time the player says they will catch the train, they are asked whether they mean it. The second time they go.
- First attempt:
```chord
define action departing
  grammar
    catch [the] train
  first time
    phrase sure-to-go
  second time
    lose left-alone
```
- What happened: it is gate-clean and does nothing. Seeded run: `catch train` twice, and each prints an empty line. No ending is reached. `sharpee test` does notice, and says "blank output" for the branch. The ordinals page says the blocks run "in statement position", and a `define action` body takes statements.
- Final form: e011-the-fifth-bellringer.story:1231
```chord
  lose left-alone when leaving
  phrase sure-to-go when staying
  change the story to leaving
```
- Cost: A story-wide state, `staying, leaving`, that exists only to remember having been asked, and an order of lines that matters.
- Changed the puzzle: no

### F5 — A proof that counts once
- Kind: wrong-silently
- Topic: behavior/while-once-before-after
- Construct: once after raise
- Found by: writer
- Wanted: Showing Amos the fibres shakes him a step, the first time only.
- First attempt:
```chord
  on the player showing the chalky fibres
    raise Amos Fell's doubts by 1, once
    phrase amos-fibres
  end on
```
- What happened: it compiles. Scratch story, seeded run: the clause raises the counter on the second showing too ("L. Two. One." after two showings). `award ..., once` and a clause head with `, once` both take the word, so it reads as if it worked.
- Final form: e011-the-fifth-bellringer.story:1258
```chord
    raise Amos Fell's doubts by 1 when the chalky fibres is unremarked
    change the chalky fibres to weighed
```
- Cost: Three proofs, and each needed an extra state to say it has been used: `weighed` on the fibres, `reported` on the bell and on Violet. The other two are on things that already had states, so every later question about them has to be `is not unheard` and `is not denying`.
- Changed the puzzle: no

### F6 — Fibres is
- Kind: said-awkwardly
- Topic: behavior/conditions
- Construct: a plural name with is
- Found by: writer
- Wanted: When the fibres are still unremarked.
- First attempt:
```chord
    raise Amos Fell's doubts by 1 when the chalky fibres are unremarked
```
- What happened: `parse.predicate`: "Unknown predicate `are` — expected is, is a, is in, has, holds, wears, feels, knows, remembers, or can see/reach/hear." The thing is declared `plural` two hundred lines above, and the condition still has to be bad English.
- Final form: e011-the-fifth-bellringer.story:1258
```chord
    raise Amos Fell's doubts by 1 when the chalky fibres is unremarked
```
- Cost: One ungrammatical line.
- Changed the puzzle: no

### F7 — He calls you stranger, and later ringer
- Kind: said-awkwardly
- Topic: world/prose-paragraphs-and-markers
- Construct: a phrase marker inside a phrase
- Found by: writer
- Wanted: Amos calls the player stranger until he has heard their ear, and ringer after that, in any line he says.
- First attempt:
```chord
  amos-no-liar:
    "I'll not hear one of them called a liar by {amos-word}."
```
- What happened: `analysis.phrase-in-phrase`: "a phrase body cannot invoke a phrase — the marker would print literally. Carry the text inline, or emit `phrase amos-word` beside this one at the call site." The message is clear. A room's description may have such a marker and a spoken line may not.
- Final form: e011-the-fifth-bellringer.story:1284
```chord
    phrase amos-no-liar-stranger when not violet-owned-up and Amos Fell is unconvinced
    phrase amos-no-liar-ringer when not violet-owned-up and Amos Fell is not unconvinced
```
- Cost: One line written twice to change a word. I kept the change of address to the few lines where it matters most, so he does it less than I meant.
- Changed the puzzle: no

### F8 — Any other answer
- Kind: said-awkwardly
- Topic: characters-and-conversation/exchanges
- Construct: a catch-all answer in an exchange
- Found by: writer
- Wanted: The right bell goes on to the next question. Anything else starts again from the first.
- First attempt:
```chord
  answer anything else:
    phrase ear-wrong
    then asks first-bell
```
- What happened: `analysis.unknown-entity`: "No entity named `anything else`." The message does not say whether another word would do. An answer that is not a bell is not caught at all: in the seeded run `hello` got "I don't know the verb "hello"."
- Final form: e011-the-fifth-bellringer.story:1339
```chord
  answer "fourth":
    phrase ear-one
    Ned Tull pulls the treble rope
    then asks second-bell
  answer "treble", "second", "third", "fifth", "tenor":
    phrase ear-wrong
    Ned Tull pulls the fourth rope
    then asks first-bell
```
- Cost: Three exchanges, each listing the five wrong bells, and the same three lines of consequence written three times.
- Changed the puzzle: no

### F9 — Pull anything out of turn
- Kind: said-awkwardly
- Topic: flow/state-machines
- Construct: a transition for any thing of a trait
- Found by: writer
- Wanted: From each step of the change, the right rope moves on and any other rope starts again.
- First attempt:
```chord
  state treble-away
    when pulling the third rope: third-away
    when pulling a bell-rope: standing
```
- What happened: `analysis.unknown-entity`: "No entity named `bell-rope`." A condition can ask `is a bell-rope`; a machine's trigger cannot. So the trait emits an event on every pull and the machine falls back on the event. Which line comes first decides the puzzle: with the event line above the rope's line in one state, compiled as cleanly, the seeded run prints "The bells fall over one another." on the right rope and the change can never be finished.
- Final form: e011-the-fifth-bellringer.story:451
```chord
  state treble-away
    when pulling the third rope: third-away
    when event rope-pulled: standing
```
- Cost: An event that exists only for the machine, six states, and the same fall-back line five times in an order that matters.
- Changed the puzzle: no

### F10 — A bell the whole village hears
- Kind: cannot-be-said
- Topic: world/sound-music-and-images
- Construct: a sound that carries further than two exits
- Found by: writer
- Wanted: When the player rings, people all over the village hear it, and some of them stop what they are doing.
- First attempt:
```chord
define sound tolling, loud
  heard: Bong.
end sound
```
- What happened: `parse.asset-from`: "Expected `from "<file>"` in the sound declaration." With the word taken off and the bell itself made `loud`, a listener three audible exits away did not react (scratch story, seeded run). The guide agrees that a played sound goes two exits at the most, "even from a `loud` thing". `acute-hearing` does not help with distance, only with exits that are not marked. Church bells are the loudest thing in most villages.
- Final form: e011-the-fifth-bellringer.story:949
```chord
    phrase ned-heard-bells when stroke-known
    phrase ned-no-bells when not stroke-known
```
- Cost: Nobody reacts at the time. Two people say afterwards that they heard it.
- Changed the puzzle: no, but the village is quieter than I meant

### F11 — What was shown to her, and what she only saw
- Kind: wrong-silently
- Topic: characters-and-conversation/memory
- Construct: has examined after showing
- Found by: writer
- Wanted: Violet remembers what you have shown her.
- First attempt:
```chord
    phrase violet-glove-again when Violet Marsh has examined the kid glove
```
- What happened: showing somebody a thing does not count as their examining it: in a scratch story, seeded run, a detail line on `has examined` stays silent after the showing. `remembers` and `has seen` are true as soon as the player stands in her room for a turn with the glove in hand, shown or not. In the story's own run she answered "The one you showed me?" about a glove she had never been shown.
- Final form: e011-the-fifth-bellringer.story:1011
```chord
    phrase violet-glove-again when Violet Marsh remembers the kid glove
    phrase violet-what-glove when not Violet Marsh remembers the kid glove
```
- Cost: I changed her words to fit what the condition means: "I saw it when you had it in here." To know that a thing was shown would take another state.
- Changed the puzzle: no

### F12 — Percy warms to you
- Kind: cannot-be-said
- Topic: characters-and-conversation/feelings-and-knowledge
- Construct: changing a feeling in play
- Found by: writer
- Wanted: Percy is wary of the player, and trusts them once they have been kind about his ear.
- First attempt:
```chord
    make Percy Gant trust Ellis Ward
```
- What happened: `parse.make-verb`: "Expected `wear`, `take off`, `know`, `remember`, `forget`, `stop remembering` or `start remembering` after the actor in the `make` statement." (Scratch story, with other names.) Knowledge and mood can both be changed by a statement, and a feeling can be read by a condition. I found no statement in the guide that changes one.
- Final form: e011-the-fifth-bellringer.story:1032
```chord
  feels wary of Ellis Ward
  states, reversible: guarded, sullen, trusting
```
- Cost: His states carry the whole feeling. The `feels` line stays true to the end, when he trusts the player and is still down as wary.
- Changed the puzzle: no

### F13 — Principles that nothing reads
- Kind: wrong-silently
- Topic: characters-and-conversation/principles
- Construct: never, temperament and personality lines
- Found by: writer
- Wanted: Amos will never hear a ringer called a liar, and a stubborn, honourable man gives way later than another would.
- First attempt:
```chord
  never hears a ringer called a liar
```
- What happened: the seven principles are a fixed list and this is not one, so I wrote the nearest, `never lies`, with a temperament and `stubborn`. Then I took those out of a copy, with Violet's `honest, remorseful`, `knows` and `burdened by` and Percy's `knows` and `feels`, and played the whole tree in both. The two outputs are the same, byte for byte. Nothing in the compiler or the guide says that none of these lines will be read unless a row asks about them.
- Final form: e011-the-fifth-bellringer.story:1240
```chord
create Amos Fell aka captain
  a person, proper, stubborn, innocent
  never lies
  temperament honor over fear
```
- Cost: What he will not hear is a topic row and a phrase. The lines on his block describe him to someone reading the source.
- Changed the puzzle: no

### F14 — A requirement about a man with a name
- Kind: diagnostic-misled
- Topic: behavior/requirements
- Construct: must with a proper name as subject
- Found by: writer
- Wanted: Before anyone pulls a rope, Amos must be satisfied.
- First attempt:
```chord
    Amos Fell must be satisfied: ropes-forbidden
```
- What happened: `parse.unknown-statement`: "Unknown statement `Amos` in `on` block." The line is a requirement and the message does not know it. The guide says the subject "opens the line in lowercase", which a person's name cannot do.
- Final form: e011-the-fifth-bellringer.story:282
```chord
    refuse when Amos Fell is unconvinced: ropes-forbidden
```
- Cost: It had to be turned round into a prohibition. With three states on Amos it is also the only one of the two forms that stays right after he moves on to `doubting`, which I found by luck.
- Changed the puzzle: no

### F15 — Showing it to Mr Lorimer
- Kind: diagnostic-misled
- Topic: behavior/on-and-after
- Construct: a proper name as the other noun on a head
- Found by: writer
- Wanted: A clause on the glove for showing it to the curate.
- First attempt:
```chord
  on the player showing Mr Lorimer
```
- What happened: `analysis.head-actor`: "`the player showing Mr` is not the player or a character. A head is `on <who acts> <action>`: the actor first, then the action word (here `Lorimer`) — e.g. `on the player Lorimer`." It takes the surname for the verb, and offers a line that is nonsense. The cure is the word `to`, and it is not mentioned.
- Final form: e011-the-fifth-bellringer.story:525
```chord
  on the player showing to Mr Lorimer
    change Mr Lorimer to cornered
    phrase lorimer-sees-glove
  end on
```
- Cost: None in the story. It took a second reading of the guide.
- Changed the puzzle: no

### F16 — The noise comes before the bell
- Kind: said-awkwardly
- Topic: world/sound-music-and-images
- Construct: order of a sound line and other text in one turn
- Found by: writer
- Wanted: You pull the last rope, you hear the bell, and then you understand what you heard.
- First attempt:
```chord
  after the player pulling
    play sound tenor-voice
  end after
```
- What happened: a sound's `heard:` line prints last in the turn, after the machine's text and the every-turn lines. Seeded run: "You bring the six round in Queens [...]", and only then "You feel it in your teeth before you hear it." In the ear test, "Wind finds the louvres overhead and makes them hum." came between the captain's words and the bell.
- Final form: e011-the-fifth-bellringer.story:475
```chord
      change the fifth bell to dead-stroked
      change Mr Lorimer to rattled
      phrase queens-rung
```
- Cost: I rewrote the ending of that phrase so that the tenor's line can follow it, and stopped the wind while Amos is testing the player.
- Changed the puzzle: no

### F17 — Never the same line twice running
- Kind: said-awkwardly
- Topic: flow/select-with-a-strategy
- Construct: random without repeats
- Found by: writer
- Wanted: A noise now and then, in no order, and never the same one twice running.
- First attempt:
```chord
define phrase tower-noise, randomly
```
- What happened: of the five strategies, `randomly` is described as a fresh arm every firing, so it may repeat. `cycling` never repeats, and always goes round in the same order. None is both. I read this in the guide and did not wait for a repeat in play.
- Final form: e011-the-fifth-bellringer.story:37
```chord
define phrase tower-noise, cycling
  Wind finds the louvres overhead and makes them hum.
or
  A rook says something harsh, and another agrees.
```
- Cost: Three noises in a fixed round: wind, rook, clock.
- Changed the puzzle: no

### F18 — The curate's round is silent
- Kind: wrong-silently
- Topic: characters-and-conversation/goals
- Construct: another person coming or going
- Found by: writer
- Known: K18
- First attempt:
```chord
    seek the player
```
- Final form: e011-the-fifth-bellringer.story:1127
```chord
  on every turn while Mr Lorimer is cornered and Mr Lorimer is here, once
    phrase lorimer-begs
  end on
```

### F19 — What she did weighs on her
- Kind: wrong-silently
- Topic: characters-and-conversation/conscience
- Construct: burdened by
- Found by: writer
- Known: K11
- First attempt:
```chord
    phrase violet-cannot-again when Violet Marsh is breaking
```
- Final form: e011-the-fifth-bellringer.story:1017
```chord
  burdened by two-ropes

define phrase violet-lies, stopping
  "Josiah was at his rope," says Violet. "From first to last." She says it to the blackboard.
or
  "I have told you. He was at his rope." The chalk snaps in her fingers.
```

### F20 — A nervous curate
- Kind: wrong-silently
- Topic: characters-and-conversation/mood
- Construct: change mood to
- Found by: writer
- Known: K2
- First attempt:
```chord
    change mood to nervous
```
- Final form: e011-the-fifth-bellringer.story:1098
```chord
  mood calm
  states: easy, rattled, cornered
```

### F21 — Asking about people who are somewhere else
- Kind: said-awkwardly
- Topic: behavior/topic-tables
- Construct: a topic row on a person who is not here
- Found by: writer
- Known: K4
- First attempt:
```chord
  about Violet Marsh:
```
- Final form: e011-the-fifth-bellringer.story:966
```chord
  about "violet", "violet marsh", "chalk":
    phrase lettie-violet
```

### F22 — Noises in the tower
- Kind: wrong-silently
- Topic: world/regions
- Construct: phrase in a region's every turn
- Found by: writer
- Known: K8
- First attempt:
```chord
create the Tower
  a region

  on every turn while one chance in 5
    phrase tower-noise
  end on
```
- Final form: e011-the-fifth-bellringer.story:10
```chord
  on every turn while the player is in the Tower and Amos Fell is not unconvinced and one chance in 5
    phrase tower-noise
  end on
```

### F23 — Walking out on the captain's question
- Kind: wrong-silently
- Topic: characters-and-conversation/exchanges
- Construct: a question left unanswered
- Found by: writer
- Known: K14
- First attempt:
```chord
define exchange first-bell for Amos Fell, blocking
```
- Final form: e011-the-fifth-bellringer.story:1273
```chord
  about "the ropes", "ringing", "the test", "ear", "ringer":
    refuse when Amos Fell is not unconvinced: amos-tested
    phrase amos-offers-test
    Ned Tull pulls the fourth rope
    then asks first-bell
```

### F24 — Seven things in hand
- Kind: platform-defect
- Topic: world/creating-things
- Construct: the inventory list
- Found by: writer
- Known: K10
- First attempt:
```chord
  carries the letter
```
- Final form: e011-the-fifth-bellringer.story:1435
```chord
  ladder-taken:
    You get it on your shoulder. It is awkward, not heavy.
```

### F25 — Ned pulls the rope, and you hear it below
- Kind: read-well
- Topic: world/sound-music-and-images
- Construct: an acting statement and a sound heard from afar
- Final form: e011-the-fifth-bellringer.story:1275
```chord
    phrase amos-offers-test
    Ned Tull pulls the fourth rope
    then asks first-bell
```

### F26 — Each rope refuses in its own words
- Kind: read-well
- Topic: world/per-entity-phrase-overrides
- Construct: a trait refuses and each thing words it
- Final form: e011-the-fifth-bellringer.story:290
```chord
  on the player taking
    refuse rope-stays
  end on
```

### F27 — What Percy saw
- Kind: read-well
- Topic: characters-and-conversation/continuation-prompts
- Construct: a passive thread and go on
- Final form: e011-the-fifth-bellringer.story:1051
```chord
define conversation what-percy-saw for Percy Gant, passive
  about "thursday", "the tower", "that night"
  opens when Percy Gant is trusting
  beat:
    phrase percy-saw-eyes
  beat:
    phrase percy-saw-light
```

### F28 — A ladder under the ivy
- Kind: read-well
- Topic: world/creating-things
- Construct: a concealed thing in scenery
- Final form: e011-the-fifth-bellringer.story:541
```chord
create the long ladder aka ladder
  a thing, singular, concealed, leanable
  in the ivy
```

### F29 — The captain gives way
- Kind: read-well
- Topic: behavior/on-and-after
- Construct: every turn on a person, with a counter
- Final form: e011-the-fifth-bellringer.story:1263
```chord
  on every turn while Amos Fell is satisfied and Amos Fell's doubts is at least 3
    change Amos Fell to doubting
    phrase amos-gives-way
  end on
```

### F30 — Accusing somebody who is not in the room
- Kind: read-well
- Topic: characters-and-conversation/memory
- Construct: must be remembered
- Final form: e011-the-fifth-bellringer.story:1208
```chord
define action accusing
  grammar
    accuse the suspect
  the suspect must be remembered
  the player must be in the Lychgate: nobody-to-tell
  otherwise refuse accuse-nobody
```

### F31 — Three o'clock, from four places
- Kind: read-well
- Topic: world/regions
- Construct: is in a region, on a sequence step
- Final form: e011-the-fifth-bellringer.story:57
```chord
  at turn 25
    phrase clock-near when the player is in the Tower
    phrase clock-church when the player is in the Church
    phrase clock-yard when the player is in the Churchyard
    phrase clock-far when the player is in the Village
```

### F32 — Rattled, when he is already cornered
- Kind: platform-defect
- Topic: world/states
- Construct: change to an earlier state in a forward-only list, at run time
- Found by: reader
- Wanted: The curate is nervous once the change is rung and frightened once the silver is found, in whichever order the player does the two.
- First attempt: the line in the finished story
```chord
      change Mr Lorimer to rattled
```
- What happened: gate-clean. Find the silver first, which needs only the ladder and the lantern, then ring the change, and the last rope stops the turn. Scratch copy, script changed and story untouched, seeded run: "Engine error during skipped command: `change` to `rattled` moves mr-lorimer backward in a forward-only set (currently `cornered`)". The bell has already become `dead-stroked` on the line above, so the game goes on, but the `queens-rung` text is never printed and the player is not told what they heard. The states guide says a change back is a load error. The compiler said nothing here, although `cornered` can be set by two other clauses.
- Final form: e011-the-fifth-bellringer.story:474
```chord
      change the fifth bell to dead-stroked
      change Mr Lorimer to rattled
      phrase queens-rung
```
- Cost: The central clue of the story is lost on one ordinary order of play. Every forward `change` needs `when` and the state it leaves.
- Changed the puzzle: no

### F33 — Percy tells everything to anyone who asks
- Kind: wrong-silently
- Topic: characters-and-conversation/conversation-threads
- Construct: opens when on a thread, asked by topic
- Found by: reader
- Wanted: Percy tells what he saw only when the player has been kind about his ear, and shuts up when he is mocked.
- First attempt: the line in the finished story
```chord
  opens when Percy Gant is trusting
```
- What happened: asking about one of the thread's topics opens it whatever the condition says. Scratch copy, story untouched, seeded run: walk into the forge, `ask percy about thursday`, and he says "I saw Josiah look up. At the ceiling, like a man hearing mice. [...]"; `go on` gives the rest. Directly after `mock percy` it is the same. The guide says `opens when` "gates it from starting at all". A condition on the first beat does hold: with `beat, when Percy Gant is trusting:` he answers "Can't say," until he is trusted.
- Final form: e011-the-fifth-bellringer.story:1053
```chord
  about "thursday", "the tower", "that night"
  opens when Percy Gant is trusting
  beat:
    phrase percy-saw-eyes
```
- Cost: The puzzle of Percy's ear can be walked past, and neither kindness nor cruelty matters.
- Changed the puzzle: no, but it does not hold

### F34 — Ask first, and he will not say hello
- Kind: platform-defect
- Topic: characters-and-conversation/greetings
- Construct: talk to somebody after asking them something
- Found by: reader
- Wanted: Everybody has a line for the first time they are spoken to and one for afterwards.
- First attempt: the lines in the finished story
```chord
  first time: phrase hobday-hello
  on return: phrase hobday-again
```
- What happened: ask a person anything first, then talk to them, and neither line is said. Scratch copy, story untouched, seeded run: `ask constable about amos`, `talk to constable`, "Constable Hobday doesn't respond." After a turn's wait it is the same. He has just answered a question.
- Final form: e011-the-fifth-bellringer.story:1329
```chord
define greetings for Constable Hobday
  first time: phrase hobday-hello
  on return: phrase hobday-again
end greetings
```
- Cost: Seven people have greetings, and a player who asks before talking may see neither.
- Changed the puzzle: no

### F35 — Telling somebody a thing they have no answer to
- Kind: wrong-silently
- Topic: behavior/topic-tables
- Construct: catch-all for asking and telling
- Found by: reader
- Wanted: Each person has their own way of not answering.
- First attempt: the clause in the finished story
```chord
  on the player asking
    phrase amos-shrugs
  end on
```
- What happened: `ask amos about weather` gives "That's not a tower matter," and `tell amos about weather` gives "Amos Fell doesn't seem interested." (scratch copy, story untouched, seeded run). The guide says the table serves both ask and tell, and that a miss "falls to the owner's plain `on the player asking` catch-all". For telling it does not. `on the player asking, telling` works, and that page does not mention it.
- Final form: e011-the-fifth-bellringer.story:1253
```chord
  on the player asking
    phrase amos-shrugs
  end on
```
- Cost: Seven people lose their own voice when the player tells rather than asks.
- Changed the puzzle: no

### F36 — Eaten by a grue in Marl Saxby
- Kind: platform-defect
- Topic: world/kinds-traits-and-settings
- Construct: moving about in a dark room
- Found by: reader
- Wanted: The bell chamber is dark, and without a light you cannot do much there.
- First attempt: the line in the finished story
```chord
  a room, dark
```
- What happened: going up from the clock room without the lantern prints "It is pitch dark. You are likely to be eaten by a grue." (scratch copy, story untouched, seeded run). It is a joke from another game, and it is the standard line for every story with a dark room. The message can be overridden (`going-too-dark`), but nothing on the way to writing `dark` says that it needs to be. The play script never goes up there unlit, so the writer did not meet it.
- Final form: e011-the-fifth-bellringer.story:183
```chord
create the Bell Chamber
  a room, dark
```
- Cost: A sentence that breaks a sober story, on a move most players will try.
- Changed the puzzle: no

### F37 — "You can't see any percy here."
- Kind: platform-defect
- Topic: characters-and-conversation/memory
- Construct: must be remembered, with a person not yet met
- Found by: reader
- Wanted: The player cannot accuse someone they have not come across.
- First attempt: the line in the finished story
```chord
  the suspect must be remembered
```
- What happened: seeded run, card `wrong-names-1`: `accuse percy` prints "You can't see any percy here." It treats a man's name as a common noun and leaves out the capital. It also talks about seeing, when the rule is about remembering. The line cannot be given a phrase of its own: with `: accuse-nobody` after it, it is refused (scratch copy) as `analysis.unknown-value`, "`remembered` is not a state or a known trait."
- Final form: e011-the-fifth-bellringer.story:1208
```chord
  the suspect must be remembered
  the player must be in the Lychgate: nobody-to-tell
  otherwise refuse accuse-nobody
```
- Cost: One bad sentence at the point where the player first tries to accuse.
- Changed the puzzle: no

### F38 — A smooth man, a nervous man, a frightened man
- Kind: two-ways
- Topic: characters-and-conversation/manner
- Construct: manner on a declared state
- Found by: reader
- Wanted: The curate is smooth at first, grows nervous, and is frightened in the end.
- First attempt: the line in the finished story
```chord
  when Mr Lorimer is calm:
```
- What happened: his mood stays calm while his states move, so once he is `cornered` and has confessed he answers with "He smiles a moment after he should." (scratch copy, seeded run). The guide says a manner is for "a given mood" and shows only moods. A declared state works in the same place: with `when Mr Lorimer is easy:` and `when Mr Lorimer is cornered:` each beat came in its own state. Nothing says so.
- Final form: e011-the-fifth-bellringer.story:1169
```chord
define manner for Mr Lorimer
  when Mr Lorimer is calm:
    beat "He smooths the front of his coat."
    beat "He smiles a moment after he should."
end manner
```
- Cost: The smooth beats follow him into his fright, and the change the intent asks for is not in his bearing.
- Changed the puzzle: no

### F39 — Three different people, wrongly
- Kind: two-ways
- Topic: behavior/while-once-before-after
- Construct: once on a trait's clause
- Found by: reader
- Wanted: Accuse three people wrongly and the constable puts you on the train.
- First attempt: the line the intent suggests
```chord
  on the player accusing, once
```
- What happened: the writer gave this up, and the log's opening says that naming one person three times counts as three. The one word does it. Scratch copy, seeded run: with `, once` on the clause in `innocent`, a second `accuse percy` is not counted, and Lettie after him still is, so it fires once for each person who has the trait. The guide says `, once` means "a single firing for the whole story", which would send a careful reader away from it.
- Final form: e011-the-fifth-bellringer.story:1213
```chord
  on the player accusing
    raise Constable Hobday's wrong-names by 1
    phrase hobday-writes when Constable Hobday's wrong-names is less than 3
    lose evening-train when Constable Hobday's wrong-names is at least 3
  end on
```
- Cost: The bad ending comes from saying "Percy" three times.
- Changed the puzzle: yes

### F40 — The first time, without a state to remember it
- Kind: two-ways
- Topic: flow/ordinal-blocks
- Construct: first time, select stopping, and select first-time
- Found by: reader
- Wanted: The train is offered once and then caught. A proof counts once.
- First attempt: the two forms that would have done
```chord
  select stopping
    phrase sure-to-go
  or
    lose left-alone
  end select
```
- What happened: F4 and F5 each end with a state that only remembers. Neither needed one. The `select` above works in the `departing` action (scratch copy, seeded run), where `first time` is silent. In Amos's clause `first time` with the `raise` under it counts one proof however often the fibres are shown, where `, once` is ignored. A third form, `select first-time` with a single arm, compiles and fires every time: three showings brought him round. So the two that read most alike fail in opposite places, and nothing warns of it.
- Final form: e011-the-fifth-bellringer.story:1258
```chord
    raise Amos Fell's doubts by 1 when the chalky fibres is unremarked
    change the chalky fibres to weighed
```
- Cost: The story's `staying, leaving` and the fibres' `unremarked, weighed` could both go.
- Changed the puzzle: no

### F41 — A rope sounds the same whoever pulls it
- Kind: said-awkwardly
- Topic: behavior/on-and-after
- Construct: a clause for whoever acts, and a sound as trait data
- Found by: reader
- Wanted: When a rope is pulled, its bell sounds.
- First attempt: the line the intent suggests
```chord
  after anyone pulling
```
- What happened: scratch copy: `analysis.head-actor`, "`anyone` is not the player or a character." `after the player, Ned Tull pulling` and a bare `after pulling` are refused too. The trait all six ropes share cannot do it for them either: given a `voice`, `play sound its voice` is `parse.media`, "Unexpected trailing text: `voice`."
- Final form: e011-the-fifth-bellringer.story:305
```chord
  after the player pulling
    play sound treble-voice
  end after

  after Ned Tull pulling
    play sound treble-voice
  end after
```
- Cost: Twelve clauses for one sentence. A third ringer would make it eighteen.
- Changed the puzzle: no

### F42 — The same bell from below
- Kind: said-awkwardly
- Topic: world/sound-music-and-images
- Construct: heard and heard from afar
- Found by: reader
- Wanted: A bell has one voice, and from the floor below you hear it overhead.
- First attempt: the lines in the finished story
```chord
  heard: You feel it in your teeth before you hear it.
  heard from afar: From overhead: you feel it in your teeth before you hear it.
```
- What happened: a line the sound does not state prints nothing, so the far line has to be the near one again with two words in front. The sound does not know which way it came, so "From overhead" is right only because every listener in this story is below.
- Final form: e011-the-fifth-bellringer.story:412
```chord
define sound tenor-voice
  heard: You feel it in your teeth before you hear it.
  heard from afar: From overhead: you feel it in your teeth before you hear it.
end sound
```
- Cost: Six sentences written twice to add two words.
- Changed the puzzle: no

### F43 — A trait called thin-skinned
- Kind: said-awkwardly
- Topic: vocabulary/define-action
- Construct: an on clause for a story action needs a trait
- Found by: reader
- Wanted: Mock Percy and he shuts up. Say sorry and he mends.
- First attempt: the clause the intent suggests, in Percy's own block
```chord
  on the player mocking
    change Percy Gant to sullen
    phrase percy-mocked
  end on
```
- What happened: scratch copy: `analysis.story-action-on-clause`, "would never run: `mocking` is this story's own action, and it runs a thing's `after` clauses and the `on` clauses of its traits, never a thing's own `on` clause." The message is clear and gives the cure. A standard verb takes the clause directly.
- Final form: e011-the-fifth-bellringer.story:1078
```chord
define trait thin-skinned
  on the player mocking
    change it to sullen
    phrase percy-mocked
  end on
```
- Cost: Three traits with one carrier each: `thin-skinned` for Percy, `guilty` for the curate, `leanable` for the ladder. `thin-skinned` changes states that only Percy's own block declares, so it could not be put on anyone else.
- Changed the puzzle: no

### F44 — Ask it only while he is unconvinced
- Kind: diagnostic-misled
- Topic: characters-and-conversation/exchanges
- Construct: then asks with a when suffix
- Found by: reader
- Wanted: Amos offers the test if he has not tried you yet.
- First attempt: from the compile log
```chord
    then asks first-bell when Amos Fell is unconvinced
```
- What happened: `parse.then-exchange`: "Expected an exchange key after `then asks` — a single kebab-case word naming a `define exchange` of the same owner." The key is there and is right. What is not allowed is the `when`, and the message does not say so.
- Final form: e011-the-fifth-bellringer.story:1274
```chord
    refuse when Amos Fell is not unconvinced: amos-tested
    phrase amos-offers-test
    Ned Tull pulls the fourth rope
    then asks first-bell
```
- Cost: The row was turned round into a refusal. It reads well enough, but it was not the first thought.
- Changed the puzzle: no

### F45 — Unweighed is refused, unremarked is not
- Kind: diagnostic-misled
- Topic: world/states
- Construct: a state named with un-
- Found by: reader
- Wanted: The fibres have not been weighed as evidence, and then they have.
- First attempt: from the compile log
```chord
  states: unweighed, weighed
```
- What happened: `analysis.negated-state`: "A state names what the thing IS, never the absence of another state." The writer changed the word to `unremarked`, which is just as much an absence, and it passes. So do `unheard` and `unconvinced`. The compiler compares spellings. The message states a rule about meaning, and the quickest way past it is a synonym that no longer matches its partner. The same thing happened to the ladder's `unset, set`.
- Final form: e011-the-fifth-bellringer.story:436
```chord
  states: unremarked, weighed
```
- Cost: Two words for one idea.
- Changed the puzzle: no

### F46 — Six bells, and the Six Bells
- Kind: said-awkwardly
- Topic: world/creating-things
- Construct: a room and a thing of one name
- Found by: reader
- Wanted: The inn is called the Six Bells, and there are six bells in the tower.
- First attempt: from the compile log
```chord
create the six bells aka bells
```
- What happened: `analysis.duplicate-entity`: "An entity named `six bells` is already declared at line 218." Capital letters do not tell the two apart.
- Final form: e011-the-fifth-bellringer.story:859
```chord
create the hanging bells aka bells, second bell, third bell, fourth bell
```
- Cost: A name that appears nowhere in the room's own description.
- Changed the puzzle: no

### F47 — Calm, because everybody has to be something
- Kind: wrong-silently
- Topic: characters-and-conversation/greetings
- Construct: a character line needed before greetings will load
- Found by: reader
- Wanted: Ned has two greetings.
- First attempt: Ned's block without its `mood` line
```chord
  pronouns he
  in the Ringing Chamber
```
- What happened: scratch copy: gate-clean, and then the story does not load: "`Ned Tull` declares conversation blocks but no character model — scenes need a modeled owner." The primer warns of it and the greetings page does not.
- Final form: e011-the-fifth-bellringer.story:935
```chord
  mood calm
```
- Cost: Ned, Lettie and the constable are each declared calm, and no line of the story reads it.
- Changed the puzzle: no

### F48 — Mock him and he shuts up, row by row
- Kind: said-awkwardly
- Topic: behavior/topic-tables
- Construct: one condition over a whole topic table
- Found by: reader
- Wanted: If you mock Percy he shuts up until you apologise.
- First attempt: the line the intent suggests
```chord
define topics for Percy Gant while Percy Gant is not sullen
```
- What happened: scratch copy: `analysis.unknown-entity`, "No entity named `Percy Gant while Percy Gant is not sullen`." The refusal goes on each row instead. The thread and the greetings are separate blocks and would need it again, and there it was left out: after being mocked he tells his whole story (F33).
- Final form: e011-the-fifth-bellringer.story:1043
```chord
    refuse when Percy Gant is sullen: percy-sullen
```
- Cost: One fact about a man's temper in three places, and missing from two more.
- Changed the puzzle: no

### F49 — You cannot raise the ladder
- Kind: said-awkwardly
- Topic: vocabulary/define-action
- Construct: a story action that shares a verb with a standard one
- Found by: reader
- Wanted: You bring the ladder up and set it against the frame.
- First attempt: from the compile log
```chord
    raise the item
```
- What happened: `analysis.repeats-standard-grammar`: "`raise :item` is already the standard `raising` grammar, so this action would take that command from it." It offers three cures, and the first is the right one. The writer dropped the word. In the finished story `raise ladder` prints "You can't raise the long ladder." in the one place where that is the thing to do (scratch copy, story untouched, seeded run).
- Final form: e011-the-fifth-bellringer.story:557
```chord
define action leaning
  grammar
    lean the item
```
- Cost: The story's own state is called `raised`, and the verb is refused. An `on the player raising` clause on the ladder, repeating the trait's four lines, mends it (scratch copy).
- Changed the puzzle: no

### F50 — Reading the book on the shelf
- Kind: said-awkwardly
- Topic: world/kinds-traits-and-settings
- Construct: reading takes the thing first
- Found by: reader
- Wanted: The tower book lies open on a shelf, and you read it there.
- First attempt: the lines in the finished story
```chord
  a thing, singular, readable with text "Thursday. Three quarters of an hour, no fault. [...]"
  in the Ringing Chamber
```
- What happened: seeded run, card `m-26`: `read tower book` prints "(first taking the tower book)", "Taken." and then the text. The player walks off with sixty years of parish records, and the room goes on saying "the tower book lies open on a shelf". The painted board, which is `scenery`, is read where it hangs, so the choice of `scenery` also decides this.
- Final form: e011-the-fifth-bellringer.story:605
```chord
create the tower book aka book
  a thing, singular, readable with text "Thursday. Three quarters of an hour, no fault. Finished in Queens as we always do: treble, third, fifth, second, fourth, tenor. V. Marsh, N. Tull, L. Orme, P. Gant, J. Crane, A. Fell."
```
- Cost: A room description that is false after the player's most natural command there.
- Changed the puzzle: no
