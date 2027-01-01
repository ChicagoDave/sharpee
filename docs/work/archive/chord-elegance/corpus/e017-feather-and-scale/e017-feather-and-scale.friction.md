# The Weighing: friction log

### F1 — The derived test puts a weight "in" a balance
- Kind: platform-defect
- Topic: tooling/sharpee-test
- Construct: derived test of putting on a supporter
- Found by: writer
- Wanted: When the false weight goes back on the grain balance, the beam thumps and nothing is put right.
- First attempt:
```chord
  after the player putting the false weight
    phrase false-again
  end after
```
- What happened: It works in play: `put false weight on balance` gives "You set the leaded duck in the pan and the beam comes down with a confident little thump." The test that `sharpee test` makes from the clause types `put false weight in grain balance`, though the balance is a supporter, and fails: "the standard action refused first: if.action.inserting.not_container". The same happened with the clause on the weight instead (`after the player putting the grain balance`). Accepted in the puzzles file.
- Final form: regions/wrongs.chord:158
```chord
  after the player putting the false weight
    phrase false-again
  end after
```
- Cost: one accepted failure
- Changed the puzzle: no

### F2 — The counter in the heart's description
- Kind: wrong-silently
- Topic: vocabulary/define-phrases
- Construct: a counter inside a prose marker
- Found by: writer
- Wanted: Whenever you look at the heart it tells you how heavy it is.
- First attempt:
```chord
  It weighs {the heart's burden} stones.
```
- What happened: It compiles without a word. Scratch story: `x heart` prints "It weighs {the heart's burden} stones." as typed, braces and all. A marker the compiler does not know is an error (`{heart-weight}` gave `analysis.unbound-marker`), so I took silence for approval.
- Final form: e017-feather-and-scale.story:46
```chord
  phrase detail while the heart's burden is 4:
    There are four stones' weight of wrong in it. You could name them without trying: the field, the measure, the grain, the baker.

  phrase detail while the heart's burden is 3:
    There are three stones' weight of wrong left in it.

  phrase detail while the heart's burden is 2:
    There are two stones' weight of wrong left in it. You can hold it in one hand now.

  phrase detail while the heart's burden is 1:
    There is one stone's weight of wrong left in it, lying at the bottom like a pebble in a cup.

  phrase detail while the heart's burden is 0:
    There is nothing in it now but the heart. It weighs what a bird weighs.
```
- Cost: five sentences, one for each number. They read better than a number would, but a counter to 40 could not be done so.
- Changed the puzzle: no

### F3 — Each wrong makes the heart lighter
- Kind: said-awkwardly
- Topic: world/states
- Construct: a number derived from how many things are in a state
- Found by: writer
- Wanted: The heart is as heavy as the wrongs that are still open.
- First attempt:
```chord
define condition open-wrong: it is a wrong and it is not put-right
    set the heart's burden to the number of open-wrong
```
- What happened: `analysis.set-counter-value`: "`set burden to …` takes a number — tally arithmetic is later scope." (Scratch story, with a simpler open condition.) So the weight is a second copy of four states that already say it, and each clause has to remember to take one off.
- Final form: regions/wrongs.chord:102
```chord
    lower the heart's burden by 1
    phrase corn-returned
    phrase heart-lighter
```
and the same pair of lines in regions/wrongs.chord:255, regions/baker.chord:90 and regions/tomb.chord:72
- Cost: a counter, and the lines `lower` and `phrase heart-lighter` copied into four clauses
- Changed the puzzle: no

### F4 — The roll cannot be read out by the recorder
- Kind: cannot-be-said
- Topic: characters-and-conversation/feelings-and-knowledge
- Construct: several conditional lines in one answer
- Found by: writer
- Wanted: The recorder knows what your wrongs were, and will tell you which are still open.
- First attempt:
```chord
  about "wrongs", "heart":
    phrase recorder-heart
    phrase open-field when the boundary stone is misplaced
    phrase open-weight when the grain balance is crooked
    phrase open-corn when the storage jar is swept-out
    phrase open-baker when not Hepu is forgiving
```
- What happened: `analysis.phrase-overlap`: "`open-field` (line 310) and `open-weight` can both match the same state — response conditions must be provably exclusive." An answer may be only one line, and here any number of the four may be true. Sixteen exclusive lines would do it. A thing may do just this with `phrase detail while`, so a desk can list what a person cannot.
- Final form: regions/court.chord:333
```chord
  phrase detail while the boundary stone is misplaced:
    A field made smaller by ten paces.

  phrase detail while the grain balance is crooked:
    A false weight on the threshing floor.

  phrase detail while the storage jar is swept-out:
    A widow's seed corn.

  phrase detail while not Hepu is forgiving:
    A baker.
```
- Cost: the recorder sends you to the roll in the alcove, which has the list
- Changed the puzzle: yes, a little: the roll tells you and not the recorder

### F5 — A gate that learns its name
- Kind: read-well
- Topic: characters-and-conversation/memory
- Construct: must be remembered on a slot
- Final form: regions/words.chord:49
```chord
define action naming
  grammar
    say the name
    speak the name
  the name must be remembered
  otherwise refuse not-a-name
```
The name is a thing with no place. Reading the gate is `make Ankhu remember Long of Knives`, and an unread name falls to the next action by itself.

### F6 — Reading depends on what you have read
- Kind: read-well
- Topic: characters-and-conversation/memory
- Construct: has examined
- Final form: regions/gates.chord:20
```chord
  on the player examining
    phrase first-unread when not the player has examined the sign-list
    phrase first-read when the player has examined the sign-list
    make Ankhu remember Long of Knives when the player has examined the sign-list
  end on
```
I had begun with a state on the sign-list, and this did away with it.

### F7 — Saying a name out loud
- Kind: two-ways
- Topic: vocabulary/define-action
- Construct: comparing what was typed with a trait field
- Found by: writer
- Wanted: You say the name aloud and the gate opens.
- First attempt:
```chord
define trait gated
  data
    true-name: name

  on the player naming
    the words must be its true-name: wrong-name
    change it to open
  end on
end trait
```
- What happened: In a scratch story this works, if the gate is a slot of the command (`pronounce the words to the gateway`): "long of knives" gives RIGHT and "bananas" WRONG. The define-action page shows a slot that takes the rest of the line, and says nothing about testing it. A name as a thing one can remember does the same job. The two differ in one way that matters: the player here says the name to nobody, and without a gate in the command no trait of the gate is asked. Nothing in the guide would tell an author to choose either.
- Final form: regions/words.chord:5
```chord
define trait gate-name
  data
    gate: entity

  on the player naming
    the player must see its gate: name-not-here
    refuse when its gate is open: name-already-said
    change its gate to open
    phrase gate-opens
  end on
end trait
```
- Cost: three things that are names, each with the description "A name."
- Changed the puzzle: no

### F8 — Saying anything at all
- Kind: said-awkwardly
- Topic: vocabulary/remove-from-action
- Construct: say, taken by the answering action
- Found by: writer
- Wanted: SAY followed by a name.
- First attempt:
```chord
define action naming
  grammar
    say the name
```
- What happened: `analysis.repeats-standard-grammar`: "`say :name` is already the standard `answering` grammar". The message is right and its third suggestion works. The form it leads to has no `grammar` line, though `extend action` has one: with `grammar` the answer is `analysis.unmatched-removal-pattern`, "no standard rule matches `grammar`". The primer has the right form in a sentence, which I had read past.
- Final form: regions/words.chord:46
```chord
remove from action answering
  say the response
```
- Cost: SAY no longer answers a question anywhere in the story
- Changed the puzzle: no

### F9 — A right name that has not been read
- Kind: said-awkwardly
- Topic: vocabulary/define-action
- Construct: a slot refused for memory
- Found by: writer
- Wanted: If you say the right name without having read it, the gate says that you are guessing. A wrong name gets a dry answer.
- First attempt:
```chord
  the name must be remembered: gate-says-guessing
```
- What happened: With a phrase after it the line is read as an ordinary requirement: `analysis.unknown-value`, "`remembered` is not a state or a known trait." (Scratch story.) A name the player does not remember goes to the next action, together with "bananas", so the gate cannot tell the one from the other.
- Final form: regions/words.chord:56
```chord
define action misnaming
  grammar
    say the words
    speak the words
  the words takes the rest of the line
  phrase wrong-name when the player is in the First Gate
  phrase wrong-name when the player is in the Second Gate
  phrase wrong-name when the player is in the Third Gate
  phrase idle-words when not at-a-gate
```
- Cost: one line for both cases, worded to fit both. The same phrase is on three lines, one for each gate, since the last line needs the condition.
- Changed the puzzle: yes: a wrong name and an unread one get the same answer

### F10 — The ferry, moored and then crossed
- Kind: said-awkwardly
- Topic: world/exits-and-blocked-exits
- Construct: two exits in one direction, each with while
- Found by: writer
- Wanted: The boat lets you out where it is.
- First attempt:
```chord
  out to the Ferry Landing while the reed boat is moored
  out to the Far Landing while the reed boat is crossed
```
- What happened: `analysis.duplicate-exit`: "`Ferry` already has a `out` exit — a room has one exit per direction. Remove one of the two lines." The two conditions can never both hold. I did not want to remove either. A passage whose command is `out` is accepted beside an `out` exit, and it is what a player would type.
- Final form: regions/river.chord:92
```chord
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
- Cost: three lines for one way out
- Changed the puzzle: no

### F11 — The servant who was left on the boat
- Kind: wrong-silently
- Topic: world/exits-and-blocked-exits
- Construct: inferred reverse of in, against a written out
- Found by: writer
- Wanted: The answerer follows you from then on.
- First attempt:
```chord
create the Far Landing
  a room
  in to the Ferry
```
- What happened: The clay servant followed me on to the boat, and when I got off it stayed there. No line said so. `in to the Ferry` also makes an exit `out` from the Ferry to the Far Landing. The Ferry has its own `out`, to the other bank, and the compiler, which had refused two written `out` lines, says nothing about a written one and an inferred one. The player is not hurt, and the follower takes no step. Adding `, one-way` cures it, and so does writing `south to the Ferry, one-way`. Taking out the passage does not.
- Final form: regions/river.chord:228
```chord
  in to the Ferry, one-way
```
- Cost: four altered copies of the story to find it
- Changed the puzzle: no

### F12 — The ferryman who waits to be asked
- Kind: cannot-be-said
- Topic: characters-and-conversation/continuation-prompts
- Construct: a thread that waits for go on
- Found by: writer
- Wanted: He stops in the middle of it to see whether you are listening. If you tell him to go on, he goes on.
- First attempt:
```chord
define conversation long-story for the ferryman, blocking
  about "crossing"
  beat:
    phrase ferry-one
  beat:
    phrase ferry-two
  conclusion:
    phrase ferry-three
end conversation
```
- What happened: He does not stop. He says the next part on every turn, whatever I type, so the player only has to stand there. Gating a beat (`beat, when the ferryman is heeded:`) makes him wait, but then "go on" prints "Talk to whom?", because a prompt finds nobody whose beat is ready, and no clause of mine is reached that could make it ready. The page says both things. Together they mean that a thread is told either on its own or not at all, and the player's "go on" can only hurry it. (Scratch story.)
- Final form: regions/river.chord:182
```chord
remove from action talking
  go on
  continue
  tell me more

define action prompting
  grammar
    go on
    continue
    tell me more
    and then
  the player must be in the Ferry: nobody-mid-story
  phrase nothing-to-go-on when the ferryman is waiting
  phrase ferryman-done when the ferryman is finished
  phrase ferry-three when the ferryman is midway
  change the reed boat to crossed when the ferryman is midway
  change the ferryman to finished when the ferryman is midway
  phrase ferry-two when the ferryman is begun
  change the ferryman to midway when the ferryman is begun

define phrases en-US
  nobody-mid-story:
```
- Cost: GO ON, CONTINUE and TELL ME MORE taken from the platform for the whole story, a state for each part of the story, and the order of the last lines, which run bottom part first so that one GO ON does not count twice
- Changed the puzzle: no

### F13 — Interrupting loses the story
- Kind: cannot-be-said
- Topic: characters-and-conversation/conversation-threads
- Construct: starting a thread again from its first beat
- Found by: writer
- Wanted: If you say anything else, he gives up and has to start again.
- First attempt:
```chord
  on parting:
    restart long-story
```
- What happened: `analysis.unknown-timer`: "`long-story` is not a declared timer of `hepu` or the story." A thread keeps its place for ever. There is no word for losing it. With the states of the entry above it is easy.
- Final form: regions/river.chord:138
```chord
  on the player asking, telling
    change the ferryman to waiting when mid-story
    phrase ferryman-interrupted when not the ferryman is finished
    phrase ferryman-done when the ferryman is finished
  end on
```
- Cost: see F12
- Changed the puzzle: no

### F14 — What the ferryman says about crossing
- Kind: said-awkwardly
- Topic: flow/select-on-a-value
- Construct: two when lines, the first changing what the second tests
- Found by: writer
- Wanted: Ask him about crossing when he has told the story, and he rows you to the other side, whichever it is.
- First attempt:
```chord
    change the reed boat to crossed when the reed boat is moored
    change the reed boat to moored when the reed boat is crossed
```
- What happened: In a scratch story of a punt, touching it leaves it `moored`: the second line undoes the first, and nothing says so. Each `when` is asked in turn, against what the lines above have done. `select on` asks once, so it has to be `select`, here one inside another.
- Final form: regions/river.chord:155
```chord
    select on the ferryman's state
      when waiting
        phrase ferry-one
        change the ferryman to begun
      when begun
        phrase ferry-one-again
      when midway
        phrase ferry-one-again
        change the ferryman to begun
      when finished
        select on the reed boat's state
          when moored
            change the reed boat to crossed
            phrase rows-over
          when crossed
            change the reed boat to moored
            phrase rows-back
        end select
    end select
end topics
```
- Cost: nested select, twelve lines for four cases
- Changed the puzzle: no

### F15 — A door carved in stone
- Kind: wrong-silently
- Topic: behavior/on-and-after
- Construct: on the player entering a thing that is not enterable
- Found by: writer
- Wanted: You walk through the false door.
- First attempt:
```chord
create the false door
  a thing, singular, scenery

  on the player entering, opening
    move the player to the Western Slope
    phrase through-the-stone
  end on
```
- What happened: It compiles, and `enter door` prints "You can't enter the false door." The clause never runs. An `on` clause for `pushing` runs on anything, so I expected the same here. The derived test does report it ("the standard action refused first: if.action.entering.not_enterable"), and the compiler could, since it knows that the thing has no `enterable`. Seen again in a scratch story with a stool.
- Final form: regions/tomb.chord:45
```chord
  passage to the Western Slope
    grammar
      enter or open or push the false door
      enter or open or push the door
      enter or open or push false door
      enter or open or push door
      go or walk through the false door
      go or walk through the door
      go or walk through door
  end passage
```
- Cost: none in the end, a passage says it better. Its grammar takes `or` between single words only, and "the" is not optional there, so each noun is written twice.
- Changed the puzzle: no

### F16 — Waking the servant
- Kind: wrong-silently
- Topic: vocabulary/define-action
- Construct: after clause on a story action with no body
- Found by: writer
- Wanted: When you wake it, it says "Here I am," and it follows you from then on.
- First attempt:
```chord
  after the player rousing
    change the clay servant to awake
    phrase here-i-am
  end after

define action rousing
  grammar
    wake the sleeper
  the sleeper must be reachable
```
- What happened: It compiles, and `wake servant` prints "You can't do that." The primer says that a story action runs a thing's `after` clauses. With one `phrase` line in the action the clause runs (scratch story). Without it, never. Neither the compiler nor the message says which half is missing. (Scratch story: the same.)
- Final form: regions/wrongs.chord:232
```chord
define trait rousable
  on the player rousing
    refuse when the clay servant is awake: servant-already
    change the clay servant to awake
    phrase here-i-am
  end on
end trait
```
- Cost: a trait with one carrier, away from the block of the servant it describes
- Changed the puzzle: no

### F17 — A follower who is asleep
- Kind: said-awkwardly
- Topic: world/kinds-traits-and-settings
- Construct: follower while a condition holds
- Found by: writer
- Wanted: It follows you once it is awake.
- First attempt:
```chord
create the clay servant
  a person, follower while the clay servant is awake
```
- What happened: `analysis.conditional-composition-unsupported`: "Conditional composition isn't supported for `follower` — move the condition inside the trait (`on the player <action>` clauses can test it) or split the behavior." `follower` is the platform's, so I cannot move anything inside it. Refusing its own going works, and the refusal does not print.
- Final form: regions/wrongs.chord:222
```chord
  on going
    refuse when the clay servant is asleep: servant-asleep
  end on
```
- Cost: a refusal with a phrase that is never seen there
- Changed the puzzle: no

### F18 — Telling the servant what to lift
- Kind: diagnostic-misled
- Topic: vocabulary/define-action
- Construct: two slots, and the trait on the second
- Found by: writer
- Wanted: Tell the answerer to set the stone back.
- First attempt:
```chord
define action ordering
  grammar
    tell the worker to move the load
  otherwise refuse servant-cannot
```
- What happened: The stone has the trait that answers `ordering`, and it is never asked. Scratch story: `tell servant to move boulder` prints CANNOT. Only the first noun's traits answer a story action. The compiler does warn, but of something else: "`the load` is a slot of `ordering` that nothing uses, so it accepts any noun the player types. For the word itself, write `[the] load`." I did want a noun, so I left the warning alone.
- Final form: regions/wrongs.chord:261
```chord
define action ordering
  grammar
    tell or order or ask [the] servant or answerer or shabti to move or lift or set or return or restore or replace or take or carry or push the load
    tell or order or ask [the] servant or answerer or shabti to put or set back the load
    tell or order or ask [the] servant or answerer or shabti to put or set or move the load back
    servant or answerer or shabti move or lift or set or return or restore or replace or take or carry or push the load
    servant or answerer or shabti put or set back the load
  otherwise refuse servant-cannot
```
- Cost: the servant is spelled out as words in every pattern so that the stone can be the first noun, and it can be called only what the patterns list
- Changed the puzzle: no

### F19 — SERVANT, MOVE THE STONE
- Kind: cannot-be-said
- Topic: vocabulary/define-action
- Construct: an order addressed with a comma
- Found by: writer
- Wanted: The player gives the answerer an order in the usual way.
- First attempt:
```chord
    servant or answerer or shabti move or lift the load
```
- What happened: `servant, move stone` prints "I don't understand that." with this pattern in the grammar. TELL SERVANT TO MOVE STONE works. No page I read says whether commands to a person are there.
- Final form: regions/wrongs.chord:266
```chord
    servant or answerer or shabti move or lift or set or return or restore or replace or take or carry or push the load
    servant or answerer or shabti put or set back the load
```
- Cost: the pattern is still there, for a player who leaves out the comma
- Changed the puzzle: no

### F20 — Somebody here to do the work
- Kind: said-awkwardly
- Topic: behavior/requirements
- Construct: must be here
- Found by: writer
- Wanted: There has to be somebody here who does what you tell them.
- First attempt:
```chord
    the clay servant must be here: nobody-to-ask
```
- What happened: `analysis.unknown-value`: "`here` is not a state of clay servant or a known trait." `the clay servant is here` is a good condition, and `must be in` takes a place, so `must be here` looks right. The requirements page lists the forms and `here` is not among them.
- Final form: regions/wrongs.chord:251
```chord
    the player must see the clay servant: nobody-to-ask
```
- Cost: it says something slightly different, and in the dark it would be different
- Changed the puzzle: no

### F21 — Hepu must be listening
- Kind: diagnostic-misled
- Topic: behavior/requirements
- Construct: must with a named person as its subject
- Found by: writer
- Wanted: He will forgive you only when he is listening.
- First attempt:
```chord
    Hepu must be listening: hepu-for-what
```
- What happened: `parse.unknown-statement`: "Unknown statement `Hepu` in `on` block." Every other line in the clause says `Hepu`. `refuse when Hepu is forgiving` is accepted two lines above. The subject of a `must` line has to begin in lower case, so a person with a proper name cannot be one. The page does say that the subject "opens the line in lowercase", and in the same sentence "a name (`the player`, `the secateurs`) anywhere".
- Final form: regions/baker.chord:87
```chord
    it must be listening: hepu-for-what
```
- Cost: one `it` among many `Hepu`s, and it is possible only because this is a trait
- Changed the puzzle: no

### F22 — Not by the reeds
- Kind: said-awkwardly
- Topic: behavior/requirements
- Construct: a requirement with or in it
- Found by: writer
- Wanted: You must be at the water.
- First attempt:
```chord
define condition by-the-reeds: the player is in the Reed Shore or the player is in the Far Shore
  by-the-reeds must be true: not-at-the-water
```
- What happened: `parse.unknown-statement`: "Unknown statement `by-the-reeds` in `action` block." A `must` line takes one place. A named condition cannot be required, and `refuse when not` is refused as a requirement in disguise. So the condition is named by its opposite and refused.
- Final form: regions/reeds.chord:110
```chord
define condition away-from-the-reeds: not (the player is in the Reed Shore or the player is in the Far Shore)
```
- Cost: a condition that exists to be the `not` of another
- Changed the puzzle: no

### F23 — The rod in the baker's sight
- Kind: cannot-be-said
- Topic: characters-and-conversation/influence-and-face-acts
- Construct: an influence that holds only while something is so
- Found by: writer
- Wanted: He will not listen at all while you carry your rod of office.
- First attempt:
```chord
  influence office, passive, room while Ankhu holds the rod of office
    makes mood angry
    phrase hepu-rod on witnessed
  end influence
```
- What happened: `parse.influence-header`: "Unexpected trailing text in the `influence` header: `while`." An influence belongs to a person and never stops, and this one belongs to a stick. I looked for a face-act as well. The page names them (`pleads`, `admits fault`) and says that they are observable events, and does not show how one is made to happen, so confessing to Hepu could not be one.
- Final form: regions/baker.chord:77
```chord
  on the player confessing
    refuse when the player has the rod of office: hepu-rod
    refuse when Hepu is forgiving: hepu-at-peace
    change Hepu to listening
    phrase hepu-hears-it
  end on
```
- Cost: `refuse when the player has the rod of office: hepu-rod` on three clauses, and a condition of its own on every line of a fourth
- Changed the puzzle: no

### F24 — Something that frightens the servant
- Kind: wrong-silently
- Topic: characters-and-conversation/influence-and-face-acts
- Construct: who an influence is witnessed by
- Found by: writer
- Wanted: The Devourer is dreadful to be near, and the little servant hides behind your leg.
- First attempt:
```chord
  influence dread, passive, room
    phrase servant-hides on witnessed
  end influence
```
- What happened: "The clay servant gets behind your leg." came out in a game where the servant had never been woken and was in the tomb. The person influenced was the player. When the player changed to another character it was printed again, for that one. The page says "the people around them", and does not say that the player is one, or how to write about anyone else. The words must fit whoever it falls on.
- Final form: regions/court.chord:74
```chord
  influence dread, passive, room
    phrase dread-felt on witnessed
  end influence
```
The phrase now says what you feel, and the servant does nothing.
- Cost: the servant's fright is gone
- Changed the puzzle: no

### F25 — The baker's hatred
- Kind: wrong-silently
- Topic: characters-and-conversation/conscience
- Construct: burdened by
- Found by: writer
- Known: K11
- First attempt:
```chord
  knows the-hatred, witnessed, certain
  burdened by the-hatred
  phrase detail while Hepu is burdened:
```
- Final form: regions/baker.chord:14
```chord
  states, reversible: bitter, cold, listening, forgiving
```
He says it himself, when he is asked about hatred.

### F26 — A greeting that is lost by asking first
- Kind: wrong-silently
- Topic: characters-and-conversation/greetings
- Construct: first time, after ask
- Found by: writer
- Wanted: If you greet her she is a little less bored.
- First attempt:
```chord
define greetings for the Devourer
  first time:
    phrase she-is-greeted
    change the Devourer to amused
```
- What happened: `talk to devourer` as the first thing gives the greeting. `ask devourer about food` first and then `talk to devourer` gives "The Devourer doesn't respond." The first question opens the conversation, the greeting is not spoken then, and it is not spoken afterwards. A second `talk to` in the same scene also has that answer. So the state it changes may never change. (Scratch story: the same.) Here nothing depends on it.
- Final form: regions/court.chord:95
```chord
define greetings for the Devourer
  first time:
    phrase she-is-greeted
    change the Devourer to amused when the Devourer is bored
  on return:
    phrase she-nods when not the Devourer is fed
    phrase she-digests when the Devourer is fed
end greetings
```
and regions/court.chord:84
```chord
  on the player talking while not the Devourer is bored
    phrase she-nods when the Devourer is amused
    phrase she-digests when the Devourer is fed
  end on
```
- Cost: a second clause for talking to her, beside the greetings
- Changed the puzzle: no

### F27 — Bread, and everything that is not bread
- Kind: wrong-silently
- Topic: behavior/on-and-after
- Construct: a counterpart clause beside a general one
- Found by: writer
- Wanted: Give her the loaf and she gets up. Give her anything else and she tells you what is wrong with it.
- First attempt:
```chord
  on the player giving the loaf
    remove the loaf
    change the Devourer to fed
    phrase she-eats
  end on

  on the player giving
    refuse not-food
  end on
```
- What happened: It compiles. `give loaf to devourer` prints "She smells it. "Somebody made that to be looked at,"". Both clauses are asked and the general one refuses, in either order. The page describes the named form and the plain one, and does not say that they add up instead of the closer one winning. The other way, `refuse when the item is not the loaf`, is `analysis.unknown-entity`: "No entity named `item`."
- Final form: regions/court.chord:126
```chord
define trait not-for-eating
  on the player giving
    refuse when the Devourer is here: not-food
  end on
end trait
```
- Cost: a trait on eight things in four files. Giving the servant something in her doorway gets her answer and not its.
- Changed the puzzle: no

### F28 — Changing into a heron
- Kind: read-well
- Topic: world/the-player-role
- Construct: change the player as a change of shape
- Final form: regions/reeds.chord:125
```chord
  move the heron here
  change the player to the heron
  move Ankhu offstage
  phrase heron-now
```
The heron has its own description, its own empty hands and its own refusals, and what Ankhu carries goes nowhere.

### F29 — What a heron cannot do
- Kind: read-well
- Topic: behavior/on-and-after
- Construct: a list of verbs on a bare head
- Final form: regions/reeds.chord:102
```chord
  on taking, dropping, putting, inserting, opening, pushing, pulling, giving
    refuse no-hands
  end on
```

### F30 — Only a man is stopped by the reeds
- Kind: diagnostic-misled
- Topic: world/the-player-role
- Construct: asking who the player is
- Found by: writer
- Wanted: Beyond it are the Deep Reeds, which only a bird can cross.
- First attempt:
```chord
  north is blocked while the player is Ankhu: reeds-too-deep
```
- What happened: It works. I did not write it for a long time, because the primer says: "There is no condition that asks who the player is. Gate on a state of the person instead." I had `states, reversible: manlike, feathered` on Ankhu, changed in three clauses. The player-role page is silent about it.
- Final form: regions/reeds.chord:12
```chord
  north is blocked while the player is Ankhu: reeds-too-deep
  south is blocked while the player is the heron: heron-keeps-to-water
```
- Cost: two states and three `change` lines, since taken out
- Changed the puzzle: no

### F31 — Landing on either shore
- Kind: wrong-silently
- Topic: vocabulary/define-trait
- Construct: a trait on a room, with an entering clause
- Found by: writer
- Wanted: On the far shore you turn back into yourself. You can change again and fly back.
- First attempt:
```chord
define trait solid-ground
  after the player entering
    change the player to Ankhu when the player is the heron
    ...
  end after
end trait

create the Far Shore
  a room, solid-ground
```
- What happened: It compiles and nothing happens on arrival. The same clause in the room's own block works. In a scratch story neither `on the player entering` nor `after the player entering` in a room's trait ever printed.
- Final form: regions/reeds.chord:20
```chord
  after the player entering
    change the player to Ankhu when the player is the heron
    move Ankhu here when the player is the heron
    phrase man-again when the player is the heron
    phrase servant-wades-out when servant-behind
    move the clay servant here when servant-behind
    move the heron offstage when the player is the heron
  end after
```
and the same clause again at regions/reeds.chord:79
- Cost: a clause of seven lines written twice, and any change to it made twice
- Changed the puzzle: no

### F32 — Here, after changing the player
- Kind: wrong-silently
- Topic: world/the-player-role
- Construct: here, below change the player
- Found by: writer
- Wanted: What you were carrying is still with you, and the servant comes up out of the water behind you.
- First attempt:
```chord
    change the player to Ankhu when the player is the heron
    move Ankhu here when the player is the heron
    move the heron offstage when the player is the heron
    move the clay servant here when servant-behind
```
- What happened: The game printed "One of the story's rules failed here: Cannot move to heron's location — heron is offstage." and then "You're not in a place where you can go anywhere." for good: half of the clause had been done. `the player` and `here` go on meaning the old character until the clause is over, so the character may not be put away until everything else has been done. That the role changes late is a help elsewhere, as all the `when` lines still see the heron. Nothing says it.
- Final form: regions/reeds.chord:20
```chord
  after the player entering
    change the player to Ankhu when the player is the heron
    move Ankhu here when the player is the heron
    phrase man-again when the player is the heron
    phrase servant-wades-out when servant-behind
    move the clay servant here when servant-behind
    move the heron offstage when the player is the heron
  end after
```
- Cost: the last two lines must be in this order
- Changed the puzzle: no

### F33 — A servant two rooms behind
- Kind: said-awkwardly
- Topic: world/the-player-role
- Construct: a follower when the player changes
- Found by: writer
- Wanted: It follows you from then on.
- First attempt:
```chord
  a person, follower
```
- What happened: On the turn the heron becomes a man the servant does not follow, and if the player walks on at once it is two rooms behind, and I did not see it again. No line says that it was left. While the player was a heron it followed the heron, which is right.
- Final form: regions/reeds.chord:24
```chord
    phrase servant-wades-out when servant-behind
    move the clay servant here when servant-behind
```
- Cost: a condition that names the two rooms where it could be left, and a phrase to explain it
- Changed the puzzle: no

### F34 — Four denials in order
- Kind: said-awkwardly
- Topic: flow/select-on-a-value
- Construct: a wrong branch that undoes, then a right one
- Found by: writer
- Wanted: A denial out of its place is read back to you, and the sheet is thrown away, and you begin again.
- First attempt:
```chord
    the court sheet's next must be its place: contradiction
    set the court sheet's next to 1
```
- What happened: A refusal cannot tear up the sheet, because nothing may change on the way to one. Without it, both outcomes are lines with `when`, each asked after the ones above. Set the count back to 1 for a wrong denial, and the next line finds the denial in its place and writes it down, on the turn it was refused (scratch story: WRONG, then WRITTEN). So the sheet is marked `torn` and the count is put back at the start of the next denial.
- Final form: regions/court.chord:229
```chord
  on the player denying, naming
    set the court sheet's next to 1 when the court sheet is torn
    change the court sheet to clean when the court sheet is torn
    phrase contradiction when not the court sheet's next is its place
    phrase sheet-torn when not the court sheet's next is its place
    change the court sheet to torn when not the court sheet's next is its place
    phrase written-down when the court sheet's next is its place
    raise the court sheet's next by 1 when the court sheet's next is its place
    change the court sheet to finished when the court sheet's next is 5 and the court sheet is clean
    phrase court-content when the court sheet is finished
  end on
```
- Cost: the state `torn`, `when not the court sheet's next is its place` three times and its opposite twice, and an order of lines that is the whole of the puzzle and does not look it
- Changed the puzzle: no

### F35 — The same thing said two ways
- Kind: read-well
- Topic: vocabulary/define-trait
- Construct: one trait clause for two story actions
- Final form: regions/court.chord:229
```chord
  on the player denying, naming
```
DENY SPEAKING and SAY I HAVE NOT SPOKEN BEFORE THIS COURT, with the sentence as an `aka`.

### F36 — A counter that the script cannot judge
- Kind: cannot-be-said
- Topic: tooling/sharpee-test
- Construct: a counter in a state assertion
- Found by: writer
- Wanted: After the first weighing the heart's burden is four.
- First attempt:
```chord
  = the heart's burden is 4
```
- What happened: "State assertion failed: the heart's burden is 4. Entity "heart's burden" not found". It is a good condition in the story.
- Final form: regions/court.chord:184
```chord
  states, reversible: clean, torn, finished
  counter next starts 1 between 1 and 5
```
- Cost: `finished` on the sheet says what `next is 5` says. The heart is judged by its words.
- Changed the puzzle: no

### F37 — A view for a man and a view for a bird
- Kind: wrong-silently
- Topic: vocabulary/define-phrasebook
- Construct: a phrasebook key as a marker in a description
- Found by: writer
- Wanted: When you are a heron, the rooms of the reeds are described as a bird would see them.
- First attempt:
```chord
define phrasebook heron-eyes while the player is the heron
  shore-view:
    None of it looks difficult now.
end phrasebook

create the Reed Shore
  a room

  Out of the water come the reeds. {shore-view}
```
- What happened: The page says "you write `phrase vane-mood` in a clause body, or a `{vane-mood}` marker in prose". The marker is accepted and prints as typed. First seen on the boat: "There is a bench for the dead, polished by use. {boat-place}". Scratch story: a `define phrase` key in the same description prints its text, and a phrasebook key does not, whether the book has a `while` or not, for a room and for a thing. `phrase boat-place` in a clause works.
- Final form: regions/reeds.chord:17
```chord
  phrase detail while the player is the heron:
    None of it looks difficult now.
```
and regions/river.chord:107
```chord
  phrase detail while the reed boat is moored:
    The steps of the west bank are alongside, and you could get out.

  phrase detail while the reed boat is crossed:
    The steps of the far bank are alongside, going up to the north, and you could get out.
```
- Cost: `phrase detail` can only add a sentence, so the shore cannot have two descriptions. The other reed rooms are only ever seen by the bird and are simply written that way.
- Changed the puzzle: no

### F38 — A clerk whose manner cools
- Kind: read-well
- Topic: vocabulary/define-phrasebook
- Construct: a phrasebook gated by a feeling
- Final form: regions/court.chord:293
```chord
define phrasebook stiff-recorder while the recorder feels dislikes toward Ankhu
  recorder-writes:
    The recorder writes it down. They do not look up. "Also noted," they say.
  recorder-heart:
    "You asked me to write what is not so," says the recorder. "Read the roll in the alcove. I do not have to be the one to tell you."
end phrasebook
```

### F39 — They, for one person
- Kind: two-ways
- Topic: vocabulary/define-pronouns
- Construct: pronouns they, or a set of one's own
- Found by: writer
- Wanted: The recorder is spoken of as "they", in the platform's sentences as well as mine.
- First attempt:
```chord
  pronouns they
```
- What happened: The standard set would say "themselves" of one person, I supposed, so I wrote five rows to change one word. I then took, kissed, attacked, pushed, remembered and listened to the recorder, and gave and showed things. Every answer said "the recorder", and no line used a pronoun of either set. Nothing in the guide says which platform lines would.
- Final form: regions/court.chord:248
```chord
define pronouns scribe-they
  subject they
  object them
  possessive their
  possessive-pronoun theirs
  reflexive themself
end pronouns
```
- Cost: seven lines whose effect I have not seen
- Changed the puzzle: no

### F40 — A Devourer
- Kind: cannot-be-said
- Topic: world/people
- Construct: the only one of a kind, named with the
- Found by: writer
- Wanted: There is one Devourer.
- First attempt:
```chord
create the Devourer
  a person
```
- What happened: The room says "You can see a Devourer here." and "You can see a recorder here." With `proper` the article goes altogether (scratch story: "You can see a heron, Eater, a punt"). In a scratch story `create the The Eater` with `proper` gives "a servant, The Eater, and a boulder", and then "You can't take The Eater." with a capital in the middle of the sentence. The people page says that the article on the `create` line is never read.
- Final form: regions/court.chord:56
```chord
create the Devourer aka beast, monster, crocodile
  a person
```
- Cost: the wrong article for the ferryman, the recorder and the Devourer, on every arrival
- Changed the puzzle: no

### F41 — Followed out of the story
- Kind: platform-defect
- Topic: flow/endings
- Construct: a follower after win
- Found by: writer
- Wanted: The last words are the last words.
- First attempt:
```chord
  after the player entering
    win true-of-voice when the great scale is level
```
- What happened: Going north into the Field of Reeds prints the ending, and then under it "The clay servant follows you."
- Final form: regions/court.chord:358
```chord
    win true-of-voice when the great scale is level
    win nobody-answers when the great scale is hushed
```
- Cost: none, it stands
- Changed the puzzle: no

### F42 — A boat that the noun report cannot board
- Kind: platform-defect
- Topic: tooling/sharpee-test
- Construct: examinable lens and an exit with while
- Found by: writer
- Wanted: A list of the nouns that nobody can examine, for every room.
- First attempt:
```chord
  in to the Ferry while the reed boat is moored
```
- What happened: `sharpee test` says "rooms reached 5 of 26 declared" and "Ferry: the in way from Ferry Landing exists only while its condition holds". The boat is moored when the story begins, so the condition does hold, and the player boards it at once. The report did not take the exit, so for this story it covers a fifth of the rooms.
- Final form: regions/river.chord:49
```chord
  in to the Ferry while the reed boat is moored
```
- Cost: I looked for the missing nouns in 21 rooms by eye
- Changed the puzzle: no

### F43 — Reading is looking
- Kind: read-well
- Topic: vocabulary/extend-action
- Construct: read, moved to examining
- Final form: regions/words.chord:40
```chord
extend action examining
  grammar
    read the target
    peruse the target
    study the target
```
One block made READ SIGN, READ ROLL and READ STONE work, and count as examined.

### F44 — What you are carrying
- Kind: platform-defect
- Topic: world/creating-things
- Construct: inventory list and articles
- Found by: writer
- Known: K10
- First attempt:
```chord
> inventory
```
- Final form: none. It prints "a heart, scarab, papyrus, true weight, grey feather, loaf".

### F45 — The thing done, told twice
- Kind: two-ways
- Topic: behavior/on-and-after
- Construct: after clause on a standard action that prints its own line
- Found by: reader
- Wanted: There is a small trial balance in the Hall of Waiting, and when you put the heart on it the balance says how far it sinks.
- First attempt: the compile log shows only this form (compile 8, and it was never rewritten)
```chord
  after the player putting the trial balance
    phrase trial-four when the heart's burden is 4
```
- What happened: The platform says it and then the story says it again: "You put the heart on the trial balance." and, under it, "You lay your heart in the pan. It goes down like a bucket down a well". The same doubling comes at the great scale, at the grain balance with either weight, at the widow's jar, and at the seal: "The clay seal breaks!" and then "The seal of the Collector of the Grain Tax goes to crumbs". Scratch copy: with `on` in place of `after` on the trial balance, and `on the player attacking` on the seal, only the story's sentence prints, the action still happens, and every card passes. The primer says in one bullet that a phrase in an `on` clause replaces the action's message. The guide's page on `on` and `after` calls them "before" and "once it has happened", and does not mention that the choice also decides whether the platform's sentence is printed.
- Final form: e017-feather-and-scale.story:61
```chord
  after the player putting the trial balance
    phrase trial-four when the heart's burden is 4
    phrase trial-some when the heart's burden is more than 0 and the heart's burden is less than 4
    phrase trial-level when the heart's burden is 0
  end after
```
and in the same way e017-feather-and-scale.story:67, regions/tomb.chord:70, regions/wrongs.chord:86, 100 and 158
- Cost: a flat platform sentence in front of six of the story's best ones, the final weighing included
- Changed the puzzle: no

### F46 — A bribe that makes them think less of you
- Kind: cannot-be-said
- Topic: behavior/refusals
- Construct: an effect on the way to a refusal
- Found by: reader
- Wanted: Ask them to, or offer them something, and they refuse, and they think less of you.
- First attempt: the line the intent suggests
```chord
  on the player giving
    change feeling toward Ankhu to dislikes
    refuse no-bribes
  end on
```
- What happened: Scratch copy: `analysis.refusal-after-mutation`: "Refusal after mutation — move the check above the first set/change/move (`refuse no-bribes` must precede mutations)." This `refuse` is no check. With `phrase no-bribes` in its place it compiles, the recorder "hands it back to you", and the scarab is gone: the giving went through, and `put scarab on great scale` then answers "You can't see any such thing." So a person can turn a gift down or be offended by it, but not both. F34 has the same rule behind it, where a wrong denial had to tear the sheet.
- Final form: regions/court.chord:273
```chord
  on the player giving
    refuse no-bribes
  end on
```
- Cost: a bribe changes nothing. Only asking the recorder about lying or mercy makes them cooler.
- Changed the puzzle: no

### F47 — Whether the rules have been read out
- Kind: said-awkwardly
- Topic: characters-and-conversation/conversation-threads
- Construct: is concluded, on a talking clause
- Found by: reader
- Wanted: When the recorder has explained the denials, talking to them again gets a short answer.
- First attempt: the line the guide suggests. The compile log shows the state added at compile 15.
```chord
  on the player talking while court-rules is concluded
    phrase recorder-waits
  end on
```
- What happened: Without a clause a finished thread leaves "The recorder doesn't respond." (scratch copy). The clause above gives `analysis.dialogue-only`: "`is concluded` holds only inside dialogue", and tells the author to record it in a state. A clause on `talking` is not dialogue to the compiler. The threads page says that `is concluded` "is a condition any row can read", "so you can test it later in the story".
- Final form: regions/court.chord:261
```chord
  states: explaining, explained
```
with regions/court.chord:277
```chord
  on the player talking while the recorder is explained
    phrase recorder-waits
  end on
```
and `change the recorder to explained` in the thread's conclusion, regions/court.chord:290
- Cost: two states and a `change` line that repeat what the thread already knows
- Changed the puzzle: no

### F48 — If you say anything else
- Kind: cannot-be-said
- Topic: behavior/on-and-after
- Construct: a clause for any speech at all
- Found by: reader
- Wanted: If you tell him to go on, he goes on. If you say anything else, he gives up and has to start again.
- First attempt: the line the intent suggests
```chord
  on the player saying anything but go on
```
- What happened: No clause head means "speaks". Each verb has to be named, and the clauses name `asking`, `telling` and `talking`. Scratch copy, in the middle of the story: `talk to servant` ("The clay servant doesn't respond."), `flatter ferryman` ("That will get you nowhere.") and `say banana` ("You say it aloud. Nothing here was waiting to hear it."), and then `go on` gives the end of the story as if nobody had spoken. FLATTER, CONFESS, THREATEN and SAY are the story's own verbs, so a clause of the ferryman's own block could not answer them either: it would take a trait.
- Final form: regions/river.chord:138
```chord
  on the player asking, telling
    change the ferryman to waiting when mid-story
    phrase ferryman-interrupted when not the ferryman is finished
    phrase ferryman-done when the ferryman is finished
  end on
```
and a second clause for `talking` at regions/river.chord:144
- Cost: two clauses with nearly the same lines, and the rule holds for three ways of speaking only
- Changed the puzzle: yes, a little: most ways of interrupting him do nothing

### F49 — A room that looks different afterwards
- Kind: two-ways
- Topic: vocabulary/define-phrase
- Construct: a phrase with while, as a marker in a description
- Found by: reader
- Wanted: When you are a heron, the rooms of the reeds are described as a bird would see them.
- First attempt: the form the guide has, which the log never tries
```chord
  {man-shore} {bird-shore}

define phrase bird-shore while the player is the heron
  Shallow water, frogs, and a way north over the tops.
end phrase
```
- What happened: F37 tried a phrasebook key in the prose, which fails, and settled on `phrase detail`, which "can only add a sentence, so the shore cannot have two descriptions". Scratch copy: it can. Two phrases with opposite `while` lines and two markers give the man and the heron a description each. The define-phrase page has this form. The page on markers does not mention `while`, and neither does the phrasebook page's promise about `{vane-mood}`. It is not quite clean: the page says to write such a phrase without its full stop, and the marker that prints nothing leaves its space behind ("beside a dry channel.  A boundary stone").
- Final form: regions/reeds.chord:17
```chord
  phrase detail while the player is the heron:
    None of it looks difficult now.
```
- Cost: the heron reads the man's description with a sentence added. Three other rooms go on saying what is no longer so. In the Moved Field the stone still "stands well inside it, and ten paces away there is a square hole" when it has been put back (regions/wrongs.chord:172). In the Granary "that one has your seal on it" when the seal is crumbs (68). In the Widow's Yard there is "a tall jar with nothing in it" when it is full (111).
- Changed the puzzle: no

### F50 — A sign you can read or cannot
- Kind: two-ways
- Topic: world/per-entity-phrase-overrides
- Construct: on examining, against phrase detail while
- Found by: reader
- Wanted: Once you have learned the sign, reading the gate gives you its name.
- First attempt: the form that was there, tried in a scratch copy
```chord
  Two leaves of black wood, and no handle.

  phrase detail while not the player has examined the sign-list:
    The sign over the lintel is a row of upright strokes with points on them.

  phrase detail while the player has examined the sign-list:
    The gate is called LONG OF KNIVES.

  after the player examining
    make the player remember Long of Knives when the player has examined the sign-list
  end after
```
- What happened: It plays, and every card passes. The story has an `on` clause that takes the place of the description. So each gate's own description, "Two leaves of black wood, and no handle. Over the lintel is a sign.", is never printed, and its first sentence is written again at the head of both phrases. The guide says in one place that `detail` adds to a description, and in another that a clause may answer `examining`. It does not say that the second hides the first.
- Final form: regions/gates.chord:18
```chord
  Two leaves of black wood, and no handle. Over the lintel is a sign.

  on the player examining
    phrase first-unread when not the player has examined the sign-list
    phrase first-read when the player has examined the sign-list
    make Ankhu remember Long of Knives when the player has examined the sign-list
  end on
```
and the same at regions/gates.chord:54 and regions/court.chord:18
- Cost: three descriptions that nobody sees, and the look of each gate written three times
- Changed the puzzle: no

### F51 — A sentence nobody can hear
- Kind: said-awkwardly
- Topic: world/per-entity-phrase-overrides
- Construct: a phrase every carrier overrides still needs a story-wide text
- Found by: reader
- Wanted: A denial out of its place is read back to you with the reason.
- First attempt: the compile log, compile 10. Each of the four denials has its own `phrase contradiction:` and there is no other.
```chord
  on the player denying
    phrase contradiction when not the court sheet's next is its place
```
- What happened: `analysis.missing-phrase`: "Phrase `contradiction` is not declared in en-US." It is declared four times, once on each thing that has the trait. A story-wide text was then written to satisfy the compiler. Scratch copy of the finished story: taking it out brings the error back.
- Final form: regions/court.chord:397
```chord
  contradiction:
    The recorder reads that back to you, and it does not hold.
```
- Cost: a sentence that can never be printed, and which reads as though it were the usual one
- Changed the puzzle: no

### F52 — More than one Long of Knives
- Kind: said-awkwardly
- Topic: world/creating-things
- Construct: singular of, for a name with a small word in it
- Found by: reader
- Wanted: The names are Long Of Knives, She Who Counts, and Lady Of The Last Word.
- First attempt: the line the intent suggests, tried in a scratch copy
```chord
create Long of Knives
  a thing, proper, singular, gate-name with gate the black gate
```
- What happened: `analysis.singular-plural-stopword-name`: "`Long of Knives`: write `singular of <its plural>` — a name with a small word inside it has its head before its last word, so the rule cannot tell its other form." It is a proper name, and it has no other form. The same error comes for `Lady of the Last Word`, `feather of truth`, `door of daylight`, `rod of office` and `sack of seed corn`. There is no way to say that there is only one.
- Final form: regions/words.chord:23
```chord
create Long of Knives
  a thing, proper, singular of Longs of Knives, gate-name with gate the black gate
```
- Cost: "Longs of Knives", "Ladies of the Last Word", "feathers of truth" and "doors of daylight", written for the compiler. Having learned to, the writer did it where nothing asks: "They Who Count", "speakings", "silences", "unfinished businesses", "black earths" and "skies".
- Changed the puzzle: no

### F53 — The gate in the room called after it
- Kind: said-awkwardly
- Topic: world/creating-things
- Construct: a room and a thing with one name
- Found by: reader
- Wanted: North of the Far Landing is the First Gate. Each gate has a name written over it.
- First attempt: the compile log, compile 5
```chord
create the First Gate
  a room
create the first gate aka gate, sign, lintel, doors, knives
  a door, singular, openable, gateway
```
- What happened: `analysis.duplicate-entity`: "An entity named `first gate` is already declared at line 7." A place named for the one thing in it cannot share the name, so the door was given a colour. The story now refers to the gates by words that are not in the intent: black, green and white.
- Final form: regions/gates.chord:15
```chord
create the black gate aka gate, first gate, sign, lintel, leaves
  a door, singular, openable, gateway
```
- Cost: three names to keep in mind beside the three rooms and the three secret names
- Changed the puzzle: no

### F54 — A gate with more than one dry answer
- Kind: diagnostic-misled
- Topic: vocabulary/define-phrases
- Construct: a strategy on an entry of define phrases
- Found by: reader
- Wanted: A wrong name gets a dry answer from the gate.
- First attempt: the compile log, compiles 5 and 6
```chord
define phrases en-US
  wrong-name, cycling:
    The gate considers this. "No," it says, in a voice like a hinge.
```
- What happened: `parse.phrase-entry`: "Expected `key: <text>` in the phrases block.", on that line and on the next, together with "This import's fragment did not parse into complete declarations" and three times "Phrase `wrong-name` is not declared". None says that `cycling` is the trouble, or that a phrase with a strategy needs a `define phrase` block of its own. The same header, `phrase <key>, cycling:`, is right inside a `create` block. The define-phrases page does say it. The writer took the word out at compile 7.
- Final form: regions/words.chord:81
```chord
  wrong-name:
    The gate considers this. "No," it says, in a voice like a hinge. "And you have not read it, so you are guessing. We get a great many guesses."
```
- Cost: a gate that hears any number of wrong names says the same three sentences each time
- Changed the puzzle: no

### F55 — Wings over the reeds
- Kind: wrong-silently
- Topic: world/regions
- Construct: phrase in a region's own on every turn
- Found by: reader
- Known: K8
- First attempt: the line the intent suggests, tried in a scratch copy. The wings are never heard.
```chord
create the Reeds
  a region

  on every turn while one chance in 4
    phrase wings-overhead
  end on
```
- Final form: e017-feather-and-scale.story:17
```chord
  on every turn while the player is in the Reeds and one chance in 4
    phrase wings-overhead
  end on
```
The sounds of two regions are in the story's header, away from the files those regions are in.

### F56 — Any hepu
- Kind: platform-defect
- Topic: vocabulary/define-action
- Construct: a story action's reply to a noun that is not there
- Found by: reader
- Wanted: Flatter the baker, or confess to him, when he is somewhere else.
- First attempt:
```chord
define action flattering
  grammar
    flatter or praise or compliment the person
  the person must be visible
```
- What happened: Scratch copy, at the First Gate: `flatter hepu` prints "You can't see any hepu here." and `confess to hepu` the same, with a man's name as a common noun and without its capital. `deny many words` prints "You can't see any words here." A standard action in the same place (`talk to hepu`) prints "You can't see any such thing."
- Final form: regions/baker.chord:97
```chord
define action flattering
  grammar
    flatter or praise or compliment the person
  the person must be visible
  otherwise refuse no-use-here
```
- Cost: none in the code. Two different answers to the same mistake, and one of them wrong for a person with a name.
- Changed the puzzle: no
