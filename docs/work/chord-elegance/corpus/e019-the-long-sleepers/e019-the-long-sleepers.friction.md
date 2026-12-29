# Friction log: The Long Sleepers

Told in the second person. Where the story and the intent file have drifted for reasons that are not Chord's: Osei has been aboard forty-one years, not "thirty-odd" (my arithmetic); he goes up to the Galley when he trusts you, not as soon as he is found, because leaving in the middle of his own question would be odd; and you may throw the garden breaker or give him bread in any order.

### F1 — Recency measures when a person learned a topic, not when it came up
- Kind: wrong-silently
- Topic: characters-and-conversation/topic-recency
- Construct: `<topic> is fresh` in a topic row
- Found by: writer
- Wanted: Ask Marguerite's recording about the list twice running and it says it has just played you that; ask much later and it plays something else.
- First attempt:
```chord
  about "the list", "the passenger list", "names":
    refuse when the list is fresh: marguerite-just-played
    phrase marguerite-list-second when the list is recent
    phrase marguerite-list when the list is not recent
```
- What happened: The compiler was content, and the first passage played every time, word for word: "The list is not in order of the alphabet," says Marguerite. In a scratch story I asked for a topic and then for each of the three words. With no `knows` line for the topic in that person's block, `fresh`, `recent` and `stale` are all false for ever, however often it is asked. With a `knows` line the topic reads `recent` from turn 1 for about eight turns and then `stale`, whether or not anybody has mentioned it. With `make Ann know ledger, told` in the row, it is `fresh` on the next turn, `recent` for seven more, then `stale`, and asking again does not start it again. So the clock starts when the person learns the topic. The guide page says recency is about when something last came up. `was discussed` does work.
- Final form: people/marguerite.chord:31
```chord
    refuse when the list is fresh: marguerite-just-played
    refuse when the list is recent: marguerite-list-second
    refuse when the list is stale: marguerite-list-second
    make Marguerite know list, told
    phrase marguerite-list
```
- Cost: a recording has to be told about its own list; an answer is written as a refusal; "just played you that" works once in the whole game
- Changed the puzzle: no

### F2 — Asking about a thread's topic opens it before `opens when` holds
- Kind: wrong-silently
- Topic: characters-and-conversation/conversation-threads
- Construct: `opens when` with `about` on a thread
- Found by: writer
- Wanted: Wen will talk about the brake only after she has read the letter; before that the question makes her grip it.
- First attempt:
```chord
define conversation the-brake for Wen, assertive
  about "the brake", "the long brake", "the handle", "the voyage", "the ship", "stopping"
  opens when Wen is has-read
  beat: phrase wen-brake-one
```
- What happened: Before the letter, `ask wen about the brake` answered "If I pull it, everybody wakes up," says Wen. That is the first beat. Scratch story: a thread with `opens when Ann is in the Yard`, and Ann in the Hall. Waiting does nothing, but `ask ann about well` prints "One.", and the thread then runs on by itself: "Two.", "Three." `opens when` holds back only the person's own turns. The guide says it gates the thread from starting at all.
- Final form: people/wen.chord:48
```chord
define conversation the-brake for Wen, assertive
  opens when Wen is weighing
  beat: phrase wen-brake-two
```
- Cost: the thread claims no topics; its first beat lives in a topic row, which moves Wen to a state (`speaking-of-lio`, `weighing`) that exists only to open the thread
- Changed the puzzle: no

### F3 — The first greeting is lost if you ask before you talk
- Kind: wrong-silently
- Topic: characters-and-conversation/greetings
- Construct: `first time:` in greetings
- Found by: writer
- Wanted: The first time you speak to Wen, she says who she is looking for, and then sets off for the helm.
- First attempt:
```chord
define greetings for Wen
  first time:
    change Wen to holding-on when Wen is beside-lio
    phrase wen-first
```
- What happened: This worked for `talk to wen`. But `ask wen about lio` as the first command answers from the topic table, and `talk to wen` after that says "Wen doesn't respond." The greeting is spent without being said, its `change` never runs, and Wen would have stood in Gallery Two for ever with the story impossible to finish. Osei's question about the log was lost the same way.
- Final form: people/wen.chord:18
```chord
  on every turn while Wen is beside-lio and Wen is here
    change Wen to holding-on
    phrase wen-first
  end on
```
- Cost: Wen speaks before you do, and walks off on the turn you arrive, instead of after you have spoken to her as the intent says; Osei needed an `on silence` row to ask his question again
- Changed the puzzle: yes: she leaves without being spoken to

### F4 — "Wen doesn't respond" in the middle of a conversation
- Kind: platform-defect
- Topic: characters-and-conversation/greetings
- Construct: `talk to` while a conversation is live
- Found by: writer
- Wanted: Talking again to someone who has just answered you gets some small answer.
- First attempt:
```chord
define greetings for Wen
  first time: phrase wen-first
  on return: phrase wen-again
  asked again: phrase wen-again
```
- What happened: One turn after Wen has told you about her husband, `talk to wen` prints "Wen doesn't respond." The `asked again:` row did not run for it, and neither did `on return:`. The platform line is false in the scene: she has just responded.
- Final form: people/wen.chord:33
```chord
define greetings for Wen
  first time: phrase wen-again
  on return: phrase wen-again
end greetings
```
- Cost: the flat line is still there in play
- Changed the puzzle: no

### F5 — Louder than the last place you listened
- Kind: said-awkwardly
- Topic: world/sound-music-and-images
- Construct: comparing two counters
- Found by: writer
- Wanted: Listening tells you whether the hum is louder or fainter than where you last stopped to listen.
- First attempt:
```chord
  on the player listening
    phrase hum-louder when its level is more than the player's last-level
    phrase hum-fainter when its level is less than the player's last-level
    set the player's last-level to its level
  end on
```
- What happened: `level` is not a declared counter — a comparison reads a counter. And: `set last-level to …` takes a number — tally arithmetic is later scope. A comparison takes only a written number on its right, and a trait's `data` number cannot be compared at all, though `its level is 2` is allowed.
- Final form: traits.chord:48
```chord
    phrase hum-louder when hum-lives and its level is 3 and the caretaker's last-level is 1
    phrase hum-louder when hum-lives and its level is 3 and the caretaker's last-level is 2
    phrase hum-fainter when hum-lives and its level is 3 and the caretaker's last-level is more than 3
    set the caretaker's last-level to 3 when its level is 3
```
- Cost: three sentences became twenty lines, and a sixth level would need more
- Changed the puzzle: no

### F6 — A loud thing two rooms off sounds just like one beside you
- Kind: cannot-be-said
- Topic: world/sound-music-and-images
- Construct: `loud` thing with `audible` exits, and LISTEN
- Found by: writer
- Wanted: Make the pod `loud` and the exits `audible`, and let the platform say how near it is.
- First attempt:
```chord
create the Hall
  a room
  east to the Nave, audible

create the engine
  a thing, singular, loud
  in the Crypt
```
- What happened: Scratch story, three rooms in a row. `listen` in the far room and `listen` beside the engine both print "You hear an engine." Nothing says that one is distant, and it names the thing, which gives the puzzle away. `can hear` is only true or false. So the world has loudness and distance, and a story cannot ask for either.
- Final form: decks/sleepers.chord:19
```chord
create the Fore Spine
  a room, humming with level 1
```
- Cost: the distance to the pod is written by hand on eleven rooms
- Changed the puzzle: no

### F7 — In a gallery nobody shouts: a room's trait does not hear a verb with no noun
- Kind: wrong-silently
- Topic: vocabulary/define-action
- Construct: a room's trait answering a story action with no slot
- Found by: writer
- Wanted: The three galleries are one sort of place, and in all of them you cannot raise your voice.
- First attempt:
```chord
define trait sleeping-place
  on the player shouting
    refuse not-in-here
  end on
end trait
```
- What happened: With `define action shouting` and `otherwise refuse nobody-hears`, shouting in Gallery One printed "Your voice goes away down the ship and does not come back." The room's trait was never asked. `listening`, a standard action with no noun, does ask the room's trait, so the two kinds of action differ here.
- Final form: traits.chord:135
```chord
define action shouting
  grammar
    shout or yell
  phrase hush when the player is in the Galleries
  phrase nobody-hears when not the player is in the Galleries
```
- Cost: what is special about a gallery is said in the verb and not in the place
- Changed the puzzle: no

### F8 — Gate-clean, and then it does not load
- Kind: diagnostic-misled
- Topic: tooling/sharpee-compose
- Construct: `on the player <verb>` for a verb that does not exist
- Found by: writer
- Wanted: A place that answers shouting and singing, which I took to be standard verbs.
- First attempt:
```chord
  on the player shouting
    refuse not-in-here
  end on
```
- What happened: compose said `gate-clean`. The run then said: Error running the tree: `on shouting it` — no standard action consults `if.action.shouting`, so this clause would never fire. (line 36). It is a mistake the compiler has all it needs to see. The message quotes a form that cannot be written (`on shouting it`), names a dotted key, and gives a line with no file in a story of nine files. Only one is reported at a time: singing, in the next clause, took a second run.
- Final form: traits.chord:141
```chord
define action singing
  grammar
    sing
```
- Cost: two runs to find two of the same slip
- Changed the puzzle: no

### F9 — `in Bay Nine` is read as a trait
- Kind: diagnostic-misled
- Topic: world/creating-things
- Construct: placement in a room whose name has no article
- Found by: writer
- Wanted: Put the lamp posts in Lantern Street.
- First attempt:
```chord
create the lamp posts aka posts, lamp post
  a thing, plural, scenery
  in Lantern Street
```
- What happened: Trait `in lantern street` is not declared (`define trait in lantern street`) and is not a v1 adjective. A placement needs an article, but `west to Gallery One`, `down to Lantern Street` and `starts in Bay Nine` do not. The message offers to help me define a trait with that name.
- Final form: decks/empty.chord:30
```chord
  in the Lantern Street
```
- Cost: "in the Bay Nine", "in the Gallery Two", all through the story
- Changed the puzzle: no

### F10 — A requirement that is a named condition
- Kind: said-awkwardly
- Topic: behavior/requirements
- Construct: `must` with a named condition
- Found by: writer
- Wanted: Osei opens only if you have worked out that somebody is there.
- First attempt:
```chord
    refuse when not stranger-known: held-breath
```
- What happened: State requirements positively — `refuse when not …` is not a form. Write `<subject> must <predicate>: <phrase-key>` for the requirement. A named condition has no subject, and `stranger-known must be true: held-breath` is Unknown statement `stranger-known` in `on` block. So the fix-it cannot be followed. The way out is to name the negative, which gets the same negated test past the rule.
- Final form: traits.chord:13
```chord
define condition stranger-known: the tin cup is noticed and the cut tomato is noticed and the mended glasses is noticed
define condition stranger-unknown: not stranger-known
```
- Cost: a second condition for each one, three pairs in this story
- Changed the puzzle: no

### F11 — What was said cannot be asked about outside a conversation
- Kind: said-awkwardly
- Topic: characters-and-conversation/topic-recency
- Construct: `was discussed` and `is concluded` in an ordinary clause
- Found by: writer
- Wanted: You will not open a sleeper's drawer until Marguerite has told you about the key; the garden breaker is sealed until the machine has finished about the night.
- First attempt:
```chord
define condition no-reason-to-pry: not the archive key was discussed
```
- What happened: `was discussed` holds only inside dialogue […] Outside it, record the fact where the row can see it. `the-night must be concluded: lamps-are-guarded` was Unknown statement `the-night` in `on` block. The message is clear and its advice works. The guide says of `is concluded` that you can test it later in the story, and does not say only in dialogue.
- Final form: people/marguerite.chord:8
```chord
  states: unasked, asked-for-the-key
```
- Cost: two people carry a state that only remembers that something was said
- Changed the puzzle: no

### F12 — At least two breakers off
- Kind: cannot-be-said
- Topic: behavior/conditions
- Construct: counting the things a condition holds for
- Found by: writer
- Wanted: The lever holds if two breakers are off, whichever two they are.
- First attempt:
```chord
define condition freed-breaker: it is a breaker and it is off
  the player must have at least 2 freed-breaker: too-few-loads
```
- What happened: Scratch story: No entity named `at least 2 freed-breaker`. There is `any`, `no` and `each` over an open condition, and no count. The cases are written out instead.
- Final form: decks/aft.chord:22
```chord
define condition garden-only: the garden breaker is off and the heat breaker is on
define condition heat-only: the garden breaker is on and the heat breaker is off
define condition nothing-freed: the garden breaker is on and the heat breaker is on
```
- Cost: three conditions for two breakers; a fourth breaker that could be thrown would need eight
- Changed the puzzle: no

### F13 — One turn later
- Kind: diagnostic-misled
- Topic: flow/sequences
- Construct: `1 turn later`
- Found by: writer
- Wanted: The lamps sink, and one turn later the hum drops.
- First attempt:
```chord
  1 turn later
    phrase hum-drops
```
- What happened: Expected `at turn <n>`, `<n> turns later`, or `when <owner> becomes <state>` to open a sequence step. Seven of these, one for each line of the two steps, and none says that the trouble is the missing `s`.
- Final form: decks/sleepers.chord:183
```chord
  1 turns later
    phrase hum-drops
```
- Cost: a line that is not English
- Changed the puzzle: no

### F14 — The machine's round walks off in mid-sentence
- Kind: said-awkwardly
- Topic: characters-and-conversation/goals
- Construct: a round of rooms (`patrol`, or a goal)
- Found by: writer
- Wanted: The gardener goes round three rooms in order, for ever, and stays while you are talking to it.
- First attempt:
```chord
  a person, singular, patrol with route [the Garden, the Shed, the Store]
```
- What happened: Scratch story. The patrol reads just like the intent, but it leaves the turn after you greet it, and the next question gets "You can't see any such thing." `wait-turns 3` only puts that off. A goal of three `move to` steps does wait for a conversation, but it is walked once and never again. Neither says that it has gone.
- Final form: people/gardener.chord:16
```chord
  on every turn while the gardener machine is not here and one chance in 2
    select cycling
      the gardener machine goes north
    or
      the gardener machine goes south
```
- Cost: the route is written as compass moves, and the machine stands still whenever you can see it
- Changed the puzzle: no

### F15 — The beats come whether or not you say "go on"
- Kind: cannot-be-said
- Topic: characters-and-conversation/continuation-prompts
- Construct: a beat that waits to be asked for
- Found by: writer
- Wanted: The machine says one thing and stops dead. You must say "go on", or the subject is dropped.
- First attempt:
```chord
define conversation the-night for the gardener machine, passive
  about "night", "the lamps", "the garden lamps"
  beat: phrase night-one
  beat: phrase night-two
```
- What happened: "go on" and "tell me more" work very well, but so does `wait`: "Three. Somebody left the lamps on, to have company." arrived in answer to nothing (scratch story). The thread was `passive`. There is no gate for a beat that means "only when asked". I tried `phrase night-two when the gardener machine is asked` in the scratch story: the beat was used up on a silent turn, its line was never said, and the thread went on to "Three."
- Final form: people/gardener.chord:49
```chord
define conversation the-night for the gardener machine, passive
  beat: phrase night-one
  beat: phrase night-two
```
- Cost: the machine is chattier than I meant
- Changed the puzzle: no

### F16 — Osei's fear of you cannot turn into trust
- Kind: cannot-be-said
- Topic: characters-and-conversation/feelings-and-knowledge
- Construct: changing what a person `feels`
- Found by: writer
- Wanted: Osei begins wary of you, and kindness makes him trust you.
- First attempt:
```chord
  answer "no", "never", "I will not":
    make Osei feel trusts toward the caretaker
    phrase osei-believes
```
- What happened: Expected `wear`, `take off`, `know`, `remember`, `forget`, `stop remembering` or `start remembering` after the actor in the `make` statement. A `feels` line can be written and read, and never changed. A mood can move and a feeling cannot, though the feeling is the one the story is about.
- Final form: people/osei.chord:8
```chord
  states: hiding, found, trusting, confessed
```
- Cost: the `feels` line was taken out, and trust is a state beside being found and having confessed
- Changed the puzzle: no

### F17 — Conscience that never weighs
- Kind: wrong-silently
- Topic: characters-and-conversation/conscience
- Construct: `burdened by`
- Found by: writer
- Known: K11
- First attempt:
```chord
  knows lio-marchetti, witnessed, certain
  burdened by lio-marchetti
```
- Final form: people/osei.chord:68
```chord
define conversation the-weight for Osei, passive, high
  opens when Osei's weight is at least 2 and Osei is trusting
```

### F18 — Another person leaves the room without a word
- Kind: wrong-silently
- Topic: characters-and-conversation/goals
- Construct: a person walking out
- Found by: writer
- Known: K18
- First attempt:
```chord
  goal to-the-brake, high
    active when Wen is holding-on
    move to the Helm
  end goal
```
- Final form: people/wen.chord:27
```chord
  goal to-the-brake, high
    active when Wen is holding-on
    act wen-sets-off
    move to the Helm
  end goal
```

### F19 — A voice in a grille is listed as a person standing there
- Kind: wrong-silently
- Topic: world/people
- Construct: `unlisted` on a person
- Found by: writer
- Wanted: Marguerite is a recording. The room's own words place her, and she should not be listed.
- First attempt:
```chord
create Marguerite aka recording, recordings, voice
  a person, proper, unlisted
```
- What happened: It compiled, and the Log Room still said "You can see Marguerite here." A person marked `scenery` is not listed and can still be talked to.
- Final form: people/marguerite.chord:3
```chord
create Marguerite aka recording, recordings, voice
  a person, proper, scenery
```
- Cost: a person described as scenery
- Changed the puzzle: no

### F20 — Join the halves
- Kind: said-awkwardly
- Topic: vocabulary/define-action
- Construct: one command that names two things together
- Found by: writer
- Wanted: `join halves`, `join toothed half`, and `join one to the other` all make the key.
- First attempt:
```chord
define trait key-half
  on the player joining
    the player must have the toothed half: other-half-wanted
    the player must have the looped half: other-half-wanted
```
- What happened: With both in hand, `join halves` asked "Which do you mean: the toothed half or the looped half?", when both was the answer. Adding the line `join or fit [the] halves` gives a command with no noun, and a trait is not consulted for that (F7). So the whole behaviour went into the action, and the trait is empty.
- Final form: traits.chord:115
```chord
define action joining
  grammar
    join or fit [the] halves
    join or fit the item
    join or fit the item to or with the partner
    put [the] halves together
  refuse when the item is not a key-half: nothing-to-join
```
- Cost: an action that names the two halves of one key
- Changed the puzzle: no

### F21 — Ask again only if it has not been settled
- Kind: said-awkwardly
- Topic: characters-and-conversation/exchanges
- Construct: `then asks <key> when`
- Found by: writer
- Wanted: Raise the log with Osei: if he does not trust you yet he asks his question again, and otherwise he says it is settled.
- First attempt:
```chord
    phrase osei-asks-again when Osei is found
    then asks the-log when Osei is found
    phrase osei-log-settled when not Osei is found
```
- What happened: Expected an exchange key after `then asks` — a single kebab-case word naming a `define exchange` of the same owner. I had given one. What it does not say is that `then asks` takes no `when`, which nearly every other statement does.
- Final form: people/osei.chord:46
```chord
    refuse when Osei is trusting: osei-log-settled
    refuse when Osei is confessed: osei-log-settled
    phrase osei-asks-again
    then asks the-log
```
- Cost: his ordinary answer is written as two refusals
- Changed the puzzle: no

### F22 — An order holds her off only the first time
- Kind: said-awkwardly
- Topic: characters-and-conversation/topic-recency
- Construct: a passing sulk
- Found by: writer
- Wanted: Give Wen an order and she tells you to go away until you change the subject, every time you do it.
- First attempt:
```chord
  about "osei", "the old man", "the stranger", "the list":
    refuse when duty is fresh: wen-go-away
```
- What happened: For the reason in F1 it never refused. Told in the row that she now knows of a scolding, she refuses for one turn. A second order does nothing, because someone who knows a topic already is left as they were. In a trait, `make it know` was refused (`make … know` names who learns — a character declared in this story, or `the player`), so the trait names Wen.
- Final form: people/wen.chord:93
```chord
define trait hates-orders
  on the player ordering
    make Wen know the-scolding, told
    phrase wen-orders
  end on
end trait
```
- Cost: she remembers one order and is indifferent to the next; the refusal is copied onto three rows
- Changed the puzzle: no

### F23 — A clause on every turn in the player character's block never runs
- Kind: wrong-silently
- Topic: world/people
- Construct: `on every turn` in a playable person's block
- Found by: writer
- Wanted: The caretaker feels the hum in every room where it can be heard.
- First attempt:
```chord
create me
  a person
  playable
  on every turn
    phrase mine
  end on
```
- What happened: Scratch story. It compiles, and "Mine." is never printed. `sharpee test` did find it: FAILED derived rule test: me · on every-turn, "mine" was not emitted. The same clause in the story header works.
- Final form: traits.chord:40
```chord
  on the player listening
    phrase hum-gone when hum-over
```
- Cost: the player has to type LISTEN; nothing is felt in passing
- Changed the puzzle: no

### F24 — Two words that cannot both be true are said to overlap
- Kind: diagnostic-misled
- Topic: characters-and-conversation/topic-recency
- Construct: `phrase ... when` lines on recency words and their negation
- Found by: writer
- Wanted: One line if the subject is fresh or recent, and another if it is neither.
- First attempt:
```chord
    phrase roof-fresh when the roof is fresh
    phrase roof-new when not (the roof is fresh or the roof is recent)
```
- What happened: Scratch story: `roof-fresh` (line 31) and `roof-new` can both match the same state — response conditions must be provably exclusive […] or add a `not`. The second is the first with a `not`. K16 is about two states of another thing; this is a condition and its own negation, once an `or` is inside the brackets.
- Final form: people/marguerite.chord:31
```chord
    refuse when the list is fresh: marguerite-just-played
    refuse when the list is recent: marguerite-list-second
```
- Cost: refusals, which are read in order, stand in for answers
- Changed the puzzle: no

### F25 — "Likely to be eaten by a grue"
- Kind: platform-defect
- Topic: vocabulary/define-phrase
- Construct: `override message going-too-dark`
- Found by: writer
- Wanted: Walking into the dark house in a quiet story about grief says something in keeping.
- First attempt:
```chord
create the Unlived House
  a room, dark
```
- What happened: "It is pitch dark. You are likely to be eaten by a grue." is the platform's own line. It is another game's joke, and every story with a dark room gets it unless the author thinks to go in without a lamp. Replacing it was easy once I had found its name in a list of 797.
- Final form: words.chord:121
```chord
override message going-too-dark
  It is dark down there, and you do not know the floor. Your own breathing comes back to you from the walls.
end override
```
- Cost: one override that should not be needed
- Changed the puzzle: no

### F26 — Goodbye parks the talk and takes it up again in one breath
- Kind: platform-defect
- Topic: characters-and-conversation/conversation-threads
- Construct: `on parting:` and `on resuming:` with `goodbye`
- Found by: writer
- Wanted: Say goodbye to Wen in the middle and she lets the subject go; come back and she takes it up.
- First attempt:
```chord
  on parting: phrase well-parked
  on resuming: phrase well-resumed
```
- What happened: Scratch story, an assertive thread with a beat still to come. `goodbye` prints "You say goodbye to Ann.", "Parked.", "Resumed." in the one turn. Walking out and back in puts them on the two turns where they belong.
- Final form: people/wen.chord:38
```chord
define conversation lio for Wen, assertive
  opens when Wen is speaking-of-lio
```
- Cost: in the story it prints "That's right," says Wen. "Talk about something else." and then "Lio," says Wen. She had not stopped. It happens to suit her, by luck
- Changed the puzzle: no

### F35 — Letting a subject go eats the answer to the next one
- Kind: platform-defect
- Topic: characters-and-conversation/conversation-threads
- Construct: `on parting:` when the player asks about something else
- Found by: writer
- Wanted: In the middle of Wen's talk about Lio you ask about Nell. She remarks on the change of subject and answers.
- First attempt:
```chord
  on parting: phrase wen-lio-parked
```
- What happened: `ask wen about nell` in the middle prints only "That's right," says Wen. "Talk about something else." Her answer about Nell is never said, and nothing warns of it. Scratch story, one thread and one topic row: `ask ann about weather` prints "Parked." and not "Fine." The question has to be asked twice. If a person says one line a turn, the answer should be the one that wins.
- Final form: people/wen.chord:41
```chord
  on parting: phrase wen-lio-parked
```
- Cost: her line has to make sense as the whole reply to any question at all
- Changed the puzzle: no

### F27 — The ship is read deck by deck
- Kind: read-well
- Topic: project/multi-file-stories
- Construct: `import`
- Final form: e019-the-long-sleepers.story:17
```chord
import "decks/sleepers"
import "decks/garden"
import "decks/empty"
import "people/osei"
```

### F28 — The ship takes a few breaths to answer
- Kind: read-well
- Topic: flow/sequences
- Construct: `when <thing> becomes <state>` opening a sequence
- Final form: decks/sleepers.chord:179
```chord
define sequence the ship answers
  when the middle pod becomes steadying
    phrase lamps-sink
```

### F29 — Osei confesses of his own accord
- Kind: read-well
- Topic: characters-and-conversation/conversation-threads
- Construct: a thread with `opens when` and no topics
- Final form: people/osei.chord:68
```chord
define conversation the-weight for Osei, passive, high
  opens when Osei's weight is at least 2 and Osei is trusting
  beat: phrase osei-begins
  beat: phrase osei-goes-on
  conclusion:
    change Osei to confessed
    phrase osei-confesses
end conversation
```

### F30 — Manner by a person's own state
- Kind: read-well
- Topic: characters-and-conversation/manner
- Construct: `define manner` with a declared state
- Final form: people/wen.chord:100
```chord
define manner for Wen
  when Wen is not let-go:
    beat "She does not look round."
    beat "Her hand is white on the edge of the blanket."
end manner
```

### F31 — Two shall not be open at once
- Kind: read-well
- Topic: behavior/refusals
- Construct: `refuse when any <condition>`
- Final form: traits.chord:99
```chord
    refuse when any leaking-pod: close-that-first
```

### F32 — She hears the lever from the next room
- Kind: read-well
- Topic: world/sound-music-and-images
- Construct: `after hearing the <sound>` over an `audible` exit
- Final form: people/wen.chord:23
```chord
  after hearing the lever-locks
    make Wen know the-lever, witnessed
  end after
```

### F33 — The list can be looked things up in
- Kind: read-well
- Topic: behavior/topic-tables
- Construct: `define topics` for a readable thing
- Final form: decks/watch.chord:177
```chord
define topics for the passenger list
  about "hana", "hana virtanen", "virtanen": phrase list-hana
```

### F34 — Garden by day and by night
- Kind: read-well
- Topic: world/prose-paragraphs-and-markers
- Construct: a gated phrase set into a description
- Final form: decks/garden.chord:31
```chord
define phrase garden-by-night while garden-dark
  The lamps are down, and in the light from the doorway the leaves have begun to droop, like people who have finally been allowed to sit.
end phrase
```

### F36 — The glasses is noticed
- Kind: said-awkwardly
- Topic: behavior/conditions
- Construct: `are` after a plural thing
- Found by: writer
- Wanted: The third trace is a pair of glasses, declared `plural`.
- First attempt:
```chord
define condition stranger-known: the tin cup is noticed and the cut tomato is noticed and the mended glasses are noticed
```
- What happened: Unknown predicate `are` — expected is, is a, is in, has, holds, wears, feels, knows, remembers, or can see/reach/hear. The message is clear. The compiler makes me say that the glasses are plural, and then will not let me speak of them so.
- Final form: traits.chord:13
```chord
define condition stranger-known: the tin cup is noticed and the cut tomato is noticed and the mended glasses is noticed
```
- Cost: one sentence that is not English
- Changed the puzzle: no

### F37 — Osei never goes up to the Galley if you leave him first
- Kind: wrong-silently
- Topic: characters-and-conversation/goals
- Construct: a `say ... to` step before a `move to` step in a goal
- Found by: reader
- Wanted: When he trusts you, Osei leaves the Schoolroom and goes up to the Galley, so that the heat can be turned off.
- First attempt:
```chord
  goal up-to-the-lights, medium
    active when Osei is trusting
    say osei-sets-off to the player
    move to the Galley
  end goal
```
- What happened: This is the finished form, tried in compile 6 and never changed. Scratch copy: answer `no`, then go west at once and wait nine turns. On coming back, "You can see Osei here." and only then does he say "I should like to sit in a chair". The `say` step waits for its listener, and holds up the walk behind it. In a second copy the player asks about the heat and Osei says "Turn it off". The player walks to the Power Room, waits three turns and turns off the breaker: "You have your hand on it, and then you think of the empty decks, and of whoever is keeping a light on down there." Nothing tells the player to go back and stand beside him. With `act osei-sets-off` in place of the `say` line, he is gone when the player comes back. The goals page says a `say` that cannot be said keeps its step; it does not say that `act` never waits. Wen's goal in this same story uses `act`.
- Final form: people/osei.chord:13
```chord
  goal up-to-the-lights, medium
    active when Osei is trusting
    say osei-sets-off to the player
    move to the Galley
  end goal
```
- Cost: a needed step of the fifth puzzle stands still for a player who does the natural thing, and the winning play hides it by waiting seven turns
- Changed the puzzle: yes: the player has to stay with Osei until he speaks

### F38 — Every trace has been noticed
- Kind: two-ways
- Topic: behavior/conditions
- Construct: `any` and `no` over a trait's own state
- Found by: reader
- Wanted: When you have noticed all three traces you put them together; knock before that and somebody holds their breath.
- First attempt:
```chord
define condition missed-trace: it is a trace and it is overlooked
    refuse when any missed-trace: held-breath
    phrase pieces-fit when no missed-trace
```
- What happened: The first attempt here is the reader's, and it works. Scratch copy: those lines in place of both conditions compile, and the whole played output is the same, letter for letter. The writer listed the three things by name, which led to F10 (a second condition for the negative) and F36 ("the mended glasses is noticed"), though `leaking-pod` in the same file has this very shape. The guide is a likely cause. Its conditions page says that inside an open condition "A state test on `it` (`it is ripe`) is rejected as an unknown value". That is not so when a trait declares the state. The primer, section 7, shows the form with `it is not glowing`.
- Final form: traits.chord:13
```chord
define condition stranger-known: the tin cup is noticed and the cut tomato is noticed and the mended glasses is noticed
define condition stranger-unknown: not stranger-known
```
- Cost: two conditions for one, and a fourth trace would have to be added to the list by hand
- Changed the puzzle: no

### F39 — `Wen must be softened` is an unknown statement
- Kind: diagnostic-misled
- Topic: behavior/requirements
- Construct: `must` with a person whose name has no article
- Found by: reader
- Wanted: Wen takes the letter only after you have asked her about Lio.
- First attempt:
```chord
  on the player giving to Wen
    Wen must be softened: wen-wont-look
  end on
```
- What happened: The first attempt is the reader's, from the intent. Scratch copy: Unknown statement `Wen` in `on` block. `the Wen must be softened: wen-wont-look` compiles, and plays just as the story does. `Osei must be found` in a topic row fails and is mended the same way. The requirements page says that the subject opens the line in lowercase, but not what to do with a person called Wen, and the message does not mention it. It is the reverse of F9's trouble with places. The writer listed instead every state in which she refuses.
- Final form: decks/aft.chord:130
```chord
    refuse when Wen is beside-lio: wen-wont-look
    refuse when Wen is holding-on: wen-wont-look
    refuse when Wen is speaking-of-lio: wen-wont-look
```
- Cost: three refusals for one requirement, and a new state before `softened` would let the letter through unless a fourth is added
- Changed the puzzle: no

### F40 — The breaker powers down with a soft whir, and then it drops
- Kind: two-ways
- Topic: behavior/on-and-after
- Construct: a success `phrase` in `on` or in `after`
- Found by: reader
- Wanted: You throw the garden breaker, it drops, and one load is free.
- First attempt:
```chord
  after the player switching_off
    phrase garden-freed
  end after
```
- What happened: The play prints "The garden breaker powers down with a soft whir." and then "The breaker drops. One load, free." The same clash comes with the heat breaker. The first sentence is the platform's, and it is wrong for a breaker. Scratch copy: with `phrase garden-freed` moved to the end of the `on` clause, the platform's sentence is gone and the action still happens. So the word `on` or `after` decides whether the platform speaks first. The primer says so in section 5; the guide's page on the two words says only that one runs before and one after.
- Final form: decks/aft.chord:36
```chord
  after the player switching_off
    phrase garden-freed
  end after
```
- Cost: two sentences for one event, and they disagree
- Changed the puzzle: no

### F41 — Lying down is written twice
- Kind: said-awkwardly
- Topic: behavior/on-and-after
- Construct: one response for a verb with a noun and a verb without one
- Found by: reader
- Wanted: You go back to the Waking Room and lie down; too early, and you cannot sleep and are told what is undone.
- First attempt:
```chord
create the open pod aka pod
  on the player entering, sleeping
    refuse when nell-in-danger: cannot-sleep-hum
    refuse when wen-undecided: cannot-sleep-wen
    win the-watch-kept
  end on
```
- What happened: The first attempt is the reader's. Scratch copy: it compiles, and `sleep` in the Waking Room prints "You aren't tired." `sleep` has no noun, so only the room is asked; `entering` on the room would mean walking in. No warning says that half of the head can never run.
- Final form: decks/watch.chord:9
```chord
  on the player sleeping
    refuse when nell-in-danger: cannot-sleep-hum
    refuse when wen-undecided: cannot-sleep-wen
    win the-watch-kept
  end on
```
- Cost: the good ending and both of its conditions are written out twice, on the room and on the pod
- Changed the puzzle: no

### F42 — The third pod cannot be a pod like the other two
- Kind: said-awkwardly
- Topic: vocabulary/define-trait
- Construct: a thing that differs from its trait in one clause
- Found by: reader
- Wanted: Three pods look the same. You listen to each, open one at a time, and one of them hums.
- First attempt:
```chord
create the middle pod aka middle panel, nell
  a thing, singular, scenery, openable, starts closed, cold-glass, sound-pod
```
- What happened: The first attempt is the reader's. Scratch copy, with the middle pod's own `on ... opening` taken out: opening it prints Nell's text and then "This is not the one, and you are spending somebody's winter." Its own `on` clause silences the trait's, but its own `after` clause is added to the trait's. Giving the pod its own `phrase warmth-lost:` mends that. Then `sharpee test` fails the trait's listening clause for this pod, because the pod's own clause answered. So the writer left it out of the trait and copied the refusal.
- Final form: decks/sleepers.chord:168
```chord
  on the player opening
    refuse when any leaking-pod: close-that-first
  end on
```
- Cost: the one-at-a-time rule is written twice and works one way only: with the middle pod open, the left one still opens. Closing the middle pod prints none of the line that the others have
- Changed the puzzle: no

### F43 — A trait so that one door can be knocked on
- Kind: said-awkwardly
- Topic: vocabulary/define-action
- Construct: a story verb answered in the thing's own block
- Found by: reader
- Wanted: Knock on the Schoolroom door, and Osei opens it if you know who he is.
- First attempt:
```chord
create the schoolroom door
  on the player knocking
    refuse when stranger-unknown: held-breath
    change Osei to found
    phrase osei-opens
  end on
```
- What happened: The first attempt is the reader's. Scratch copy: `on the player knocking` in `schoolroom door`'s block would never run: `knocking` is this story's own action, and it runs a thing's `after` clauses and the `on` clauses of its traits. The message is clear. `on the player opening` is allowed in the same block, so one door's two answers live in two files.
- Final form: traits.chord:24
```chord
define trait knockable
  on the player knocking
    it must be closed: nobody-to-knock-for
    refuse when stranger-unknown: held-breath
    change it to open
    change Osei to found
```
- Cost: a trait with one carrier that names Osei, so it could not be put on another door; `hates-orders` is the same for Wen
- Changed the puzzle: no

### F44 — "It tells you nothing."
- Kind: said-awkwardly
- Topic: world/per-entity-phrase-overrides
- Construct: a trait's phrase that every carrier supplies
- Found by: reader
- Wanted: Examining each trace tells you one thing about the person who left it.
- First attempt:
```chord
define trait trace
  after the player examining
    phrase tells-you
  end after
end trait
```
- What happened: Compile 1, with `phrase tells-you:` on all three carriers: Phrase `tells-you` is not declared in en-US. The scratch copy says the same of the finished story when the default is removed. A trait cannot say that each carrier must bring its own words. With a default in place, a trace that forgot its line would print the default, and nobody would be warned.
- Final form: words.chord:4
```chord
  tells-you:
    It tells you nothing.
```
- Cost: a line of the story that no player can ever see
- Changed the puzzle: no

### F45 — Wen is raw from beginning to end
- Kind: two-ways
- Topic: characters-and-conversation/mood
- Construct: a mood or a declared state for how a person has changed
- Found by: reader
- Wanted: Wen's mood is raw at first. Orders make her harder, and asking about Lio makes her softer.
- First attempt:
```chord
define manner for Wen
  when Wen is raw:
    beat "She does not look round."
```
- What happened: That is compile 6. Compile 13 changed it to `when Wen is not let-go`, and the log does not say why. No `change mood` line was ever compiled, so she would have stayed raw: in a scratch copy with the old line, her hand is still "white on the edge of the blanket" after she has let go. A scratch copy with `change mood to sad` and `change mood to resigned` in the two conclusions gave a manner that stopped when she softened. The states do the mood's work, and nothing in the guide says when to use which. The mood page says a scene is expected to move it.
- Final form: people/wen.chord:9
```chord
  mood raw
  feels devoted to the dark pod
  states: beside-lio, holding-on, speaking-of-lio, softened, has-read, weighing, let-go
```
- Cost: the story's own mood is defined, given and never read; orders make her harder for one turn only
- Changed the puzzle: no

### F46 — `not Osei is confessed`
- Kind: two-ways
- Topic: behavior/conditions
- Construct: `not` before the subject or after `is`
- Found by: reader
- Wanted: The list reads one way until Osei has confessed, and another way after.
- First attempt:
```chord
    phrase list-as-found when Osei is not confessed
```
- What happened: The first attempt is the reader's. Scratch copy: it compiles and plays the same. The story uses both orders, `Wen is not let-go` in one place and `not Wen is let-go` in another. The conditions page says that both are allowed and prefers neither.
- Final form: decks/watch.chord:173
```chord
    phrase list-as-found when not Osei is confessed
```
- Cost: about ten conditions in word order that is not English
- Changed the puzzle: no

### F47 — "a hand lamp, grey blanket, brown loaf"
- Kind: platform-defect
- Topic: world/creating-things
- Construct: a list of things carried
- Found by: reader
- Known: K10
- First attempt:
```chord
create the grey blanket aka blanket
  a thing, singular
```
- Final form: decks/watch.chord:85
```chord
create the grey blanket aka blanket
  a thing, singular
```
