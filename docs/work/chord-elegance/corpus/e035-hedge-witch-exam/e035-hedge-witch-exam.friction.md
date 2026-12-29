# Friction log: e035-hedge-witch-exam

### F1 — A place whose name has no article
- Kind: diagnostic-misled
- Topic: world/creating-things
- Construct: placement in a room named without an article
- Found by: writer
- Wanted: The hedge stands in Hollow Lane, and I live near Lane End and Ashlock's Kitchen. None of these names takes "the" in English.
- First attempt:
```chord
  in Hollow Lane
```
- What happened: For seven placements in the first compile: "Trait `in lane end` is not declared (`define trait in lane end`) and is not a v1 adjective." The message sends me to write a trait. Nothing says that the line is a placement short of an article. Exits (`east to Hollow Lane`) and `move the cheese to` accept the same name without one, so one name is written two ways in the file.
- Final form: e035-hedge-witch-exam.story:619
```chord
  in the Hollow Lane
```
- Cost: `in the Ashlock's Kitchen`, `in the Lane End` and `in the Hollow Lane` all through the story
- Changed the puzzle: no

### F2 — A gift meant for somebody with a proper name
- Kind: wrong-silently
- Topic: vocabulary/define-trait
- Construct: trait data field given a name without an article
- Found by: writer
- Wanted: Every present is meant for one person, and nobody else will be offered it.
- First attempt:
```chord
  a thing, singular, edible, gift with meant Granny Ashlock
```
- What happened: Compiled clean. Giving her the bun printed "One of the story's rules failed here: Field `meant` is not supported here." and the bun stayed with me. Scratch story p2: `with meant Ann` fails with "Expected an entity, got `Ann`"; `with meant the goat` works; `with meant the Ann` works. The compiler knows the field is an `entity`, so it could have said so, or resolved the name.
- Final form: e035-hedge-witch-exam.story:195
```chord
  a thing, singular, gift with meant the Mr Thwaite
```
- Cost: "meant the Mr Thwaite", which is not English, on eight things
- Changed the puzzle: no

### F3 — An inn called the Goat and Bucket
- Kind: diagnostic-misled
- Topic: world/creating-things
- Construct: a name with "and" in it
- Found by: writer
- Wanted: The carter sits in the Goat and Bucket.
- First attempt:
```chord
create the Goat and Bucket aka inn
  a room

create Nobbin aka carter
  a person, proper
  in the Goat and Bucket
```
- What happened: The `create` line is accepted. The placement is refused with "`Nobbin` is placed in several rooms — only scenery can be in more than one place (a thing the player could take cannot). Add `scenery`, or name one room." There is one room, and its name was declared above. A name with "and" ought to be refused where it is created, or matched whole.
- Final form: e035-hedge-witch-exam.story:261
```chord
create the Inn aka taproom
  a room
  in the Village
  room name:
    The Goat and Bucket
```
- Cost: the room has a dull name in the code and its real one in `room name:`
- Changed the puzzle: no

### F4 — A word that works only once I know it
- Kind: said-awkwardly
- Topic: behavior/requirements
- Construct: a requirement that the player knows something
- Found by: writer
- Wanted: If I say the word before anybody has taught me, I get the stress wrong.
- First attempt:
```chord
  Tansy must know the-word: wrong-stress
```
- What happened: "Unknown statement `Tansy` in `action` block." `refuse when not Tansy knows the-word: …` came before it and was refused with "State requirements positively … Write `<subject> must <predicate>: <phrase-key>` for the requirement". Following that advice gives the unknown statement: `know` is not among the verbs `must` takes. A named condition holding the `not` gets the same line past the compiler.
- Final form: e035-hedge-witch-exam.story:105
```chord
define condition word-unlearned: not Tansy knows the-word

define action clabbering
  grammar
    say clabber
    clabber
  refuse when word-unlearned: wrong-stress
  refuse when the pan of milk is not here: no-milk-here
  remove the pan of milk
  move the cheese here
```
- Cost: two conditions named for an absence (`word-unlearned`, `name-unlearned`), which is what the rule was meant to prevent
- Changed the puzzle: no

### F5 — Learning a word, for good
- Kind: read-well
- Topic: behavior/the-statements
- Construct: make … know
- Final form: e035-hedge-witch-exam.story:1424
```chord
    make Tansy know the-word, told, certain
    phrase sukey-laughs
```

### F6 — Something must be in the same room
- Kind: diagnostic-misled
- Topic: behavior/requirements
- Construct: must be here
- Found by: writer
- Wanted: The paper is handed to Mr Thwaite or to nobody. The bottle is filled where the pot is.
- First attempt:
```chord
    Mr Thwaite must be here: paper-waits
    the pot must be here: nothing-to-fill-from
```
- What happened: Two different errors for one sentence. "Unknown statement `Mr` in `on` block." and "`here` is not a state of pot or a known trait." `here` works after `is` and is taken for a state after `must be`. `refuse when Mr Thwaite is not here` compiles, although the primer says a requirement may not be written as a refusal with `not`.
- Final form: e035-hedge-witch-exam.story:588
```chord
    refuse when Mr Thwaite is not here: paper-waits
```
- Cost: a requirement written as a prohibition
- Changed the puzzle: no

### F7 — A lost mark
- Kind: cannot-be-said
- Topic: flow/scoring
- Construct: a score that goes down
- Found by: writer
- Wanted: If I am polite to the gentleman in green, or offer Mr Thwaite a present, I lose a mark.
- First attempt:
```chord
  score slip worth -3
```
- What happened: "Expected a number after `worth`." Scratch story p1: `lower the score by 3` gives "`score` is not a declared counter." Nothing takes a mark away. I count slips beside the score, and the score the player asks for never shows them.
- Final form: e035-hedge-witch-exam.story:53
```chord
define counter slips between 0 and 9
```
- Cost: a second tally beside the score. SCORE says the same whether or not I was a fool
- Changed the puzzle: yes

### F8 — A grade for each number of slips
- Kind: said-awkwardly
- Topic: flow/select-on-a-value
- Construct: select on a counter
- Found by: writer
- Wanted: Mr Thwaite adds up my marks, and his words depend on the total.
- First attempt:
```chord
    select on slips
      when 0
        phrase thwaite-clean
        win passed-clean
      when 1
        phrase thwaite-blot
        win passed-with-a-blot
    end select
```
- What happened: "Expected a value after `when` in the select arm." The guide says the value after `on` is any value expression, and the grammar counts a number as one, but an arm takes only a word. The score itself cannot be read at all ("`score` is not a declared counter — a comparison reads a counter."). So each grade is two lines, with its condition written out on both.
- Final form: e035-hedge-witch-exam.story:394
```chord
    phrase thwaite-clean when slips is less than 1
    phrase thwaite-blot when slips is 1
    phrase thwaite-blots when slips is more than 1
    win passed-clean when slips is less than 1
    win passed-with-a-blot when slips is 1
    win passed-by-a-whisker when slips is more than 1
```
- Cost: every condition written twice, and the three must be kept exclusive by hand, because lines after `win … when` still run
- Changed the puzzle: no

### F9 — The first insult counts, and no other
- Kind: wrong-silently
- Topic: flow/ordinal-blocks
- Construct: first time in a define action body
- Found by: writer
- Wanted: Calling the wind the Nag costs me a mark once. Shouting it again makes things no worse.
- First attempt:
```chord
define action miscalling
  grammar
    say nag
  first time
    raise slips by 1
  phrase wind-worse
```
- What happened: Compiled clean, and the block never ran. I had made two slips and Mr Thwaite said "One blot." Scratch story p3, `define action tutting` with `first time` / `raise slips by 1` / `phrase tut-line with total = slips`: "Now 0." on the first TUT and "Now 0." on the second. A `phrase` in the block is lost the same way. The same block in a trait's `after the player taking` runs. The guide page says a behaviour body, and an action body looks like one.
- Final form: e035-hedge-witch-exam.story:1171
```chord
  raise slips by 1 when the wind is restless
  change the wind to insulted
  phrase wind-worse
```
- Cost: a pair of states on the wind that only remember whether I have been rude
- Changed the puzzle: no

### F10 — The notice gets duller each time I read it
- Kind: read-well
- Topic: flow/ordinal-blocks
- Construct: first, second and third time under a refusal
- Final form: e035-hedge-witch-exam.story:542
```chord
  on the player reading
    refuse when blowing: notice-flaps
    first time
      phrase drains-one
    second time
      phrase drains-two
    third time
      remove the drains notice
      move the examination paper to the Green
      award found-paper
      play sound pen-scratch
      phrase drains-three
  end on
```

### F11 — The wind heard all over the moor
- Kind: wrong-silently
- Topic: world/regions
- Construct: play sound in a region's every-turn clause
- Found by: writer
- Wanted: Each part of the map has its own noise now and then: geese, a curlew and the wind, a drip.
- First attempt:
```chord
create the Moor
  a region

  on every turn while blowing and one chance in 4
    play sound wind-howl
  end on
```
- What happened: Compiled clean. In a play of 146 turns no region's sound was heard once, while the fiddle, written the same way on the Inn, was heard within a few turns there. K8 says that a `phrase` here is lost; the `heard:` line of a `play sound` goes with it. The guide's own region example is an every-turn clause that speaks.
- Final form: e035-hedge-witch-exam.story:15
```chord
  on every turn while blowing and in-the-weather and one chance in 4
    play sound wind-howl
  end on
```
- Cost: four clauses moved from the places they describe to the story header, each with its place written in the condition
- Changed the puzzle: no

### F12 — Geese go by out of doors
- Kind: said-awkwardly
- Topic: world/regions
- Construct: part of a region
- Found by: writer
- Wanted: The geese are heard on the green and in the lane, and not in the kitchen.
- First attempt:
```chord
create the Village
  a region

create the Village Streets
  a region
  in the Village
```
- What happened: The guide rules this out before the compiler does: "a room is in at most one region, and regions do not nest". Indoors and outdoors cut across village, moor and wood, so I list the rooms in a condition. A new street has to be added to that list by hand.
- Final form: e035-hedge-witch-exam.story:49
```chord
define condition out-of-doors: the player is in the Lane End or the player is in the Hollow Lane or the player is in the Green or the player is in the Churchyard

define condition in-the-weather: the player is in the Moor and not the player is in the Shepherd's Hut
```
- Cost: a list of four rooms, and one exception for the hut
- Changed the puzzle: no

### F13 — Sukey comes along the path
- Kind: wrong-silently
- Topic: behavior/the-statements
- Construct: a line about a person arriving, in that person's own clause
- Found by: writer
- Wanted: Sukey walks a round. I see her come and I see her go.
- First attempt:
```chord
  on every turn while Sukey Marl is not asking and Sukey Marl's lingered is at least 5
    phrase sukey-goes when Sukey Marl is here
    select cycling
      move Sukey Marl to Hollow Lane
    or
      move Sukey Marl to the Green
    end select
    phrase sukey-comes when Sukey Marl is here
  end on
```
- What happened: She was seen to go and never to come. `when Sukey Marl moves` with the same phrase is silent too. K18 says to write a clause that says so, and this is that clause. Scratch story p4: when Ann leaves me, the lines before the move, after it, and in `when Ann moves` all print ("[before the move]", "[after the move, unconditional]", "[when Ann moves]"). When she comes to me none of them do, with or without `when Ann is here`. Every line she says is shown or hidden by where she stood when the turn's clauses began.
- Final form: e035-hedge-witch-exam.story:24
```chord
  on every turn while Sukey Marl is here and Sukey Marl's lingered is 0 and Sukey Marl is not asking
    phrase sukey-comes
  end on
```
- Cost: her arrival is written in the story header, a long way from her walk, and depends on a counter being 0
- Changed the puzzle: no

### F14 — A walk that stops while she waits for an answer
- Kind: cannot-be-said
- Topic: characters-and-conversation/exchanges
- Construct: patrol during an exchange
- Found by: writer
- Wanted: Sukey walks a round of three places, and stands still when she has asked me a question.
- First attempt:
```chord
  a person, proper, patrol with route [Ashlock's Garden, Hollow Lane, the Green, Hollow Lane] and wait-turns 3 while Sukey Marl is not asking
```
- What happened: "Conditional composition isn't supported for `patrol` — move the condition inside the trait …". Without the condition she asked "Do I frighten you?" and walked off in the same turn, and NO got "Nobody asked you anything." The guide says that a conversation suspends a goal; it does not suspend a patrol. `patrol` is not the story's trait, so there is no inside to move the condition to.
- Final form: e035-hedge-witch-exam.story:1371
```chord
  on every turn while Sukey Marl is not asking
    raise Sukey Marl's lingered by 1
  end on

  on every turn while Sukey Marl is not asking and Sukey Marl's lingered is at least 5
    set Sukey Marl's lingered to 0
    phrase sukey-goes when Sukey Marl is here
    select cycling
      move Sukey Marl to Hollow Lane
    or
      move Sukey Marl to the Green
    or
      move Sukey Marl to Hollow Lane
    or
```
- Cost: a counter, two every-turn clauses, a state called `asking`, and a route written as moves
- Changed the puzzle: no

### F15 — One question, asked again until I am honest
- Kind: read-well
- Topic: characters-and-conversation/exchanges
- Construct: then asks from on return
- Final form: e035-hedge-witch-exam.story:1421
```chord
define exchange frightened for Sukey Marl, assertive
  answer "yes", "a bit", "you do":
    change Sukey Marl to friendly
    make Tansy know the-word, told, certain
    phrase sukey-laughs
  answer "no", "not at all":
    change Sukey Marl to prim
    phrase sukey-liar
end exchange

define greetings for Sukey Marl
  first time:
    phrase sukey-first
    change Sukey Marl to asking
    then asks frightened
  on return:
    phrase sukey-return-friendly when Sukey Marl is friendly
    phrase sukey-return-prim when Sukey Marl is not friendly
    change Sukey Marl to asking when Sukey Marl is not friendly
    then asks frightened
end greetings

```

### F16 — A cheerful Sukey
- Kind: wrong-silently
- Topic: characters-and-conversation/mood
- Construct: change mood to
- Found by: writer
- Known: K2
- First attempt:
```chord
  answer "yes", "a bit", "you do":
    change mood to cheerful

define manner for Sukey Marl
  when Sukey Marl is cheerful:
    beat "Her plait is still down. She leaves it."
```
- Final form: e035-hedge-witch-exam.story:1443
```chord
define manner for Sukey Marl
  when Sukey Marl is friendly:
    beat "She pushes a loose plait out of her face."
    beat "She does up a button and forgets the next one."
end manner
```

### F17 — Greeting the beggar twice
- Kind: platform-defect
- Topic: characters-and-conversation/greetings
- Construct: a second TALK TO while the talk is open
- Found by: writer
- Known: K21
- First attempt:
```chord
define greetings for the beggar
  asked again:
    phrase granny-nags
```
- Final form: e035-hedge-witch-exam.story:90
```chord
override message talking-no-response
  I have said my good morning. I could ask about something, or say goodbye and begin again.
end override
```

### F18 — My first good morning, whenever it comes
- Kind: wrong-silently
- Topic: characters-and-conversation/greetings
- Construct: first time in define greetings
- Found by: writer
- Wanted: If I say good morning to the gentleman in green, he takes a mark. If I say it to the magpie, it drops the flower. The first time is the first time I say it.
- First attempt:
```chord
define greetings for the gentleman
  first time:
    raise slips by 1
    phrase gentleman-delighted
  on return:
    phrase gentleman-again
```
- What happened: I asked him about the examination, said goodbye, and greeted him: ""Have you another?" says the gentleman." My first good morning had run `on return:` and cost me nothing. `first time:` is the first talk of any kind, and a question about a known topic uses it up without printing it. The other way round, asking the magpie about something it has no row for prints `first time:` in place of an answer, so I am told I have said good morning when I asked a question. Moving the effects to `after the player talking` did not help either: the row answered as if he were already delighted, so the clause seems to run before the row's `when` is read.
- Final form: e035-hedge-witch-exam.story:1315
```chord
define greetings for the gentleman
  first time:
    phrase gentleman-delighted
    raise slips by 1
    change the gentleman to delighted
  on return:
    phrase gentleman-delighted when the gentleman is watchful
    phrase gentleman-again when the gentleman is delighted
    raise slips by 1 when the gentleman is watchful
    change the gentleman to delighted
```
- Cost: a pair of states on the gentleman, and each effect on two rows
- Changed the puzzle: no

### F19 — A present Mr Thwaite pushes back
- Kind: said-awkwardly
- Topic: behavior/what-a-clause-can-bind
- Construct: the thing given, in the clause of the person it is given to
- Found by: writer
- Wanted: Whatever I offer Mr Thwaite, except the paper, he pushes back, and he writes it down.
- First attempt:
```chord
  after the player giving
    move the item to the player
    raise slips by 1
    phrase thwaite-no-gifts
  end after
```
- What happened: In his own block there is no word for the thing given: "No entity named `item`." (scratch story p1, `refuse when the item is not the sulkwort`). The guide says so: "There is no word in the body for the other noun". A general `giving` with a refusal would also have beaten his own `giving the examination paper`. So the rule about Mr Thwaite is a trait on eleven objects, tested with `while Mr Thwaite is here`, and he is not in it by any word of his own block.
- Final form: e035-hedge-witch-exam.story:68
```chord
define trait gift
  data
    meant: entity

  on the player giving
    refuse when its meant is not here and Mr Thwaite is not here: wants-keeping
  end on

  after the player giving while Mr Thwaite is here
    move it to the player
    first time
      raise slips by 1
    phrase thwaite-no-gifts
  end after
end trait

```
- Cost: his principle is written on the tin mug, the horseshoe and nine more. The slip is counted once for each thing I offer, because `first time` in a trait counts for each carrier
- Changed the puzzle: no

### F20 — Mr Thwaite takes no gifts
- Kind: cannot-be-said
- Topic: characters-and-conversation/principles
- Construct: never, with an act of one's own
- Found by: writer
- Wanted: He has two principles: he will not take a gift from a candidate, and he will not say that the examination has begun.
- First attempt:
```chord
  never takes a gift
```
- What happened: "`takes a gift` is not an act category — the vocabulary: betrays a confidence, lies, harms, steals, breaks a promise, abandons, trespasses." I kept `never lies`, which is true of him and changes nothing the player sees. The refusal is the trait in the entry above, and his evasion is only the way his line is worded.
- Final form: e035-hedge-witch-exam.story:386
```chord
  never lies
  temperament duty over desire
```
- Cost: neither of the principles that matter is on the person
- Changed the puzzle: no

### F21 — A pen scratches for every mark
- Kind: said-awkwardly
- Topic: flow/scoring
- Construct: something that happens at every award
- Found by: writer
- Wanted: Each time a mark goes down somewhere, I hear a pen scratch. That is the only sign that the examination is running.
- First attempt:
```chord
  after awarding anything
    play sound pen-scratch
  end after
```
- What happened: I found no clause for an award in the guide or the grammar and did not compile this one. `use scoring` can announce a rank and not an award. The two lines `award …` and `play sound pen-scratch` stand together at every place a mark is earned, and one forgotten pair would be a silent mark.
- Final form: e035-hedge-witch-exam.story:115
```chord
  award turned
  play sound pen-scratch
```
- Cost: `play sound pen-scratch` written ten times
- Changed the puzzle: no

### F22 — One rule for three strangers
- Kind: said-awkwardly
- Topic: flow/scoring
- Construct: score on a trait
- Found by: writer
- Known: K35
- First attempt:
```chord
define trait mannerly
  states: slighted, greeted
  score courtesy worth 5

  after the player talking
    award courtesy
    change it to greeted
  end after
end trait
```
- Final form: e035-hedge-witch-exam.story:57
```chord
define trait mannerly
  states: slighted, greeted

  after the player talking
    play sound pen-scratch when it is slighted
    change it to greeted
  end after
end trait

```

### F23 — Showing him the iron, or giving it to him
- Kind: said-awkwardly
- Topic: behavior/on-and-after
- Construct: two verbs and one other noun on a head
- Found by: writer
- Wanted: If I show the gentleman the horseshoe, or hand it to him, he goes.
- First attempt:
```chord
  after the player showing, giving the horseshoe
```
- What happened: "Expected one action word after the comma, not `giving the iron`. List the actions with commas: `showing, giving, the, iron`." (scratch story p5, where it is the iron). The advice printed would be another error. The guide says that a tail goes on a head with one action only.
- Final form: e035-hedge-witch-exam.story:1298
```chord
  after the player showing the horseshoe
    move the gentleman offstage
    award saw-him-off
    play sound pen-scratch
    phrase gentleman-goes
  end after

  after the player giving the horseshoe
    move the horseshoe to the player
    move the gentleman offstage
    award saw-him-off
    play sound pen-scratch
    phrase gentleman-goes
  end after

```
- Cost: one body written twice
- Changed the puzzle: no

### F24 — A story the hedge is too shy to tell
- Kind: said-awkwardly
- Topic: characters-and-conversation/continuation-prompts
- Construct: a thread whose beat is waiting, when asked about its topic
- Found by: writer
- Wanted: If I ask Bram about the wind before he trusts me he says he is too shy. When he does, he tells it a piece at a time, and I say GO ON. Afterwards he will remind me of the name.
- First attempt:
```chord
define conversation the-winds-tale for Bram
  about "the wind", "the nag", "the tor"
  beat, when Bram feels trusts Tansy:
    phrase bram-tale-one
```
- What happened: Before the beat was ready, and again after the conclusion: "Bram says, "I don't know anything about that."" He knows more about it than anybody, and the story has a `knows` line for it. A thread has rows for parting, resuming and refusing, and none for "not yet". The same three topics written again in `define topics` answer at both ends, and the thread takes over in the middle.
- Final form: e035-hedge-witch-exam.story:676
```chord
  about "the wind", "the nag", "the tor":
    refuse when Bram is slighted: bram-rustles
    phrase bram-name-again when the-winds-tale is concluded
    phrase bram-too-shy when not the-winds-tale is concluded
```
- Cost: one list of topics written twice, which must be kept the same
- Changed the puzzle: no

### F25 — Go on, and walking off in the middle
- Kind: read-well
- Topic: characters-and-conversation/continuation-prompts
- Construct: define conversation
- Final form: e035-hedge-witch-exam.story:683
```chord
define conversation the-winds-tale for Bram
  about "the wind", "the nag", "the tor"
  beat, when Bram feels trusts Tansy:
    phrase bram-tale-one
  beat:
    phrase bram-tale-two
  on parting:
    phrase bram-parts
  conclusion:
    make Tansy know the-winds-name, told, certain
    phrase bram-tale-three
end conversation
```

### F26 — Curtseying to nine stones
- Kind: said-awkwardly
- Topic: vocabulary/extend-action
- Construct: an extended talking action aimed at a thing
- Found by: writer
- Wanted: I can curtsey to the Nine Aunts, who are stones, and they hum.
- First attempt:
```chord
create the nine stones aka stones, aunts
  a thing, plural of stone, scenery

  on the player talking
    phrase aunts-hum
  end on
```
- What happened: Compiled clean, and CURTSEY TO STONES printed "You can only talk to people." The clause is never reached for a thing, and nothing says so. The stones are now a person with a mood.
- Final form: e035-hedge-witch-exam.story:1082
```chord
create the nine stones aka stones, aunts, stone
  a person, plural, scenery
  in the Nine Aunts
  mood calm

  Broad, grey and disapproving. One of them is humming.

define greetings for the nine stones
  first time: phrase aunts-hum
```
- Cost: nine stones are one calm person, and count as one
- Changed the puzzle: no

### F27 — A picture of the village at the start
- Kind: said-awkwardly
- Topic: world/sound-music-and-images
- Construct: show image in the opening
- Found by: writer
- Wanted: There is a picture of the village on the first page, and none after that.
- First attempt:
```chord
when the game starts
  show-prologue
  show image thrumble-map
  show-banner
  do-first-look
end when
```
- What happened: "`show image thrumble-map` cannot go in a `when the game starts` block. The block holds only the opening's routines, each alone on its line". In `before the game starts` it compiles. I cannot place it between the prologue and the first room, and from the text client I cannot tell whether it is shown.
- Final form: e035-hedge-witch-exam.story:1469
```chord
  show image thrumble-map
```
- Cost: the place of the picture on the page is not mine to choose
- Changed the puzzle: no

### F28 — Told in the first person
- Kind: cannot-be-said
- Topic: world/the-story-header
- Construct: the person the story is told in
- Found by: writer
- Wanted: I tell the story: "I take the milk from the slab."
- First attempt:
```chord
story
  told in the first person
```
- What happened: Not compiled, because it is known that Chord has no form for it. My prose says "I" and the platform says "you" in the next line. The ones that jar most: "You are carrying:" with a bun of mine under it; "You give the bun to the beggar." just before "She eats the bun in two bites … I say I don't."; and "You can't see any such thing."
- Final form: e035-hedge-witch-exam.story:31
```chord
    I am Tansy Mugg, and I have failed the hedge witch's examination twice. The first year I failed it for setting fire to the invigilator. The second year I failed it for apologising to the wrong end of him.
```
- Cost: two voices on one page
- Changed the puzzle: no

### F29 — What the disposition words are
- Kind: diagnostic-misled
- Topic: characters-and-conversation/feelings-and-knowledge
- Construct: trusts toward
- Found by: writer
- Wanted: A bit of gossip makes Bram trust me.
- First attempt:
```chord
    change feeling toward Tansy to trusts toward
```
- What happened: "`trusts toward` is not a disposition word — the vocabulary: despises, hates, dislikes, wary of, neutral, likes, trusts, devoted to." The message is right and the guide page is wrong: it lists `trusts toward` and `dislikes toward` and says that "the disposition and its preposition are one unit".
- Final form: e035-hedge-witch-exam.story:636
```chord
    change feeling toward Tansy to trusts
```
- Cost: none, once found
- Changed the puzzle: no

### F30 — A rule test that puts the flower in two places
- Kind: platform-defect
- Topic: tooling/sharpee-test
- Construct: the derived test for a refusal while somebody else holds the thing
- Found by: writer
- Wanted: If I snatch at the flower while the magpie has it, the magpie laughs.
- First attempt:
```chord
  on the player taking
    refuse when the magpie has the vainglory: magpie-laughs
  end on
```
- What happened: In play it works: "The magpie hops up one branch and laughs like a rattle." The test made from the clause fails: ""magpie-laughs" was not emitted. Emitted: if.event.taken". It arranges "magpie.inventory contains vainglory" and then "vainglory.location = magpie-thorn", and the second undoes the first.
- Final form: e035-hedge-witch-exam.story:1070
```chord
    refuse when the magpie has the vainglory: magpie-laughs
```
- Cost: one failure accepted in the puzzles file
- Changed the puzzle: no

### F31 — Three herbs in one pot
- Kind: read-well
- Topic: world/states
- Construct: the states of a pot
- Final form: e035-hedge-witch-exam.story:813
```chord
  after the player inserting the vainglory
    change the pot to boiling-over when the pot is not sulking
    change the pot to crowded when the pot is sulking
    phrase vainglory-floats when the pot is crowded
  end after

  after the player inserting the grudgeroot
    change the pot to boiling-over when the pot is not coaxed
    change the pot to full when the pot is coaxed
    phrase grudgeroot-sinks when the pot is full
  end after

  on every turn while the pot is boiling-over
    each stewing-herb
      move the match to Ashlock's Kitchen
    end each
    change the pot to empty
    phrase pot-boils-over
```

### F32 — A carter who hiccups through whatever he says
- Kind: read-well
- Topic: characters-and-conversation/manner
- Construct: manner on a declared state
- Final form: e035-hedge-witch-exam.story:309
```chord
define manner for Nobbin
  when Nobbin is hiccuping:
    beat "HIC. The settle moves an inch."
    beat "HIC. He holds his breath, goes red, and lets it go."
    beat "HIC. Beer slops over his thumb."
end manner
```

### F33 — A small book of manners
- Kind: read-well
- Topic: behavior/topic-tables
- Construct: topics for a readable thing
- Final form: e035-hedge-witch-exam.story:985
```chord
define topics for the book of manners
  about "beggar", "beggars": phrase manners-beggar
  about "bird", "birds", "magpie": phrase manners-bird
  about "bush", "hedge", "hedges": phrase manners-bush
  about "crossroads", "gentleman", "gentlemen": phrase manners-gentleman
end topics
```

### F34 — Where the story and the intent part
- Kind: said-awkwardly
- Topic: flow/scoring
- Construct: what the intent says and the code does not
- Found by: writer
- Wanted: Five sentences of the intent. A lost mark lowers my marks. The vainglory must be stirred in at once. Sukey does something competent in each place she walks to. Mr Thwaite passes me only if I have done all the tasks. Offering him a present costs a mark.
- First attempt:
```chord
define trait stirrable
  on the player stirring while the vainglory has just gone in
```
- What happened: I did not compile this; the changes are mine except the first, which is the entry about a lost mark. The vainglory waits as long as I like, and only the next herb upsets it. Sukey comes and goes with a line and does nothing that lasts. Mr Thwaite tests nothing, because the tasks lead into each other and nobody can reach the paper without having done them. A present costs a mark for each different thing offered.
- Final form: e035-hedge-witch-exam.story:394
```chord
    phrase thwaite-clean when slips is less than 1
    phrase thwaite-blot when slips is 1
    phrase thwaite-blots when slips is more than 1
```
- Cost: none to the player
- Changed the puzzle: yes

### F35 — A thing that is meant for nobody
- Kind: wrong-silently
- Topic: vocabulary/define-trait
- Construct: a trait data field left out or optional
- Found by: reader
- Wanted: The spoon, the mug, the book, the bottle and the herbs are not meant as presents for anybody. Mr Thwaite pushes back whatever I offer.
- First attempt:
```chord
  a thing, singular, gift
```
- What happened: The first attempt is the line the intent suggests; the compile log has none. Scratch copy: with `with meant …` left off the spoon it compiles clean, although `meant` is not marked optional, and GIVE SPOON TO THWAITE prints "One of the story's rules failed here: Field `meant` is not supported here." With the field written `meant: optional entity` it compiles clean and prints the same. The guide shows `optional` and gives no way to ask whether the field was filled. So seven things say that they are meant for the one man who refuses them. F2 is about how the name is spelt; this is about having no name to give.
- Final form: e035-hedge-witch-exam.story:195
```chord
  a thing, singular, gift with meant the Mr Thwaite
```
- Cost: a false statement on seven things
- Changed the puzzle: no

### F36 — Three marks that make no scratch
- Kind: wrong-silently
- Topic: world/sound-music-and-images
- Construct: play sound in the clause of something that moves or goes
- Found by: reader
- Wanted: Each time a mark goes down I hear a pen scratch, as it goes down.
- First attempt:
```chord
    move Nobbin to the Moor Gate
    award cured-nobbin
    play sound pen-scratch
    phrase nobbin-drinks
```
- What happened: The first attempt is in the finished story. It compiles, and no scratch is heard when Nobbin is cured, when the gentleman is shown the iron, or when the small print is read. In each, the owner of the clause is moved or removed in the same clause. Scratch copy: with `play sound` put before the move or the `remove`, there is still no scratch. With the move or the `remove` taken out, "Somewhere, quite close, a pen scratches." prints in all three. So the place of the sound seems to be settled when the clause is over, and not at the line that plays it. Where the line does print, it comes after the clause's own words whatever the order: putting `play sound` after `phrase` on the beggar prints the same text. The last line of the whole game is the pen, after "The hat fits."
- Final form: e035-hedge-witch-exam.story:301
```chord
    move Nobbin to the Moor Gate
    award cured-nobbin
    play sound pen-scratch
    phrase nobbin-drinks
```
- Cost: three of the marks on the winning line are silent, and the writer did not notice; F21 feared a silent mark from a forgotten line, and these have the line
- Changed the puzzle: no

### F37 — Her plait is loose before it comes down
- Kind: wrong-silently
- Topic: characters-and-conversation/manner
- Construct: a manner beat on the turn the state changes
- Found by: reader
- Wanted: I say yes, Sukey laughs until a plait comes down, and after that her manner is looser.
- First attempt:
```chord
  answer "yes", "a bit", "you do":
    change Sukey Marl to friendly
    make Tansy know the-word, told, certain
    phrase sukey-laughs
```
- What happened: YES prints "She pushes a loose plait out of her face." and then ""Yes," I say. "Horribly." Sukey stares, and then she laughs until a plait comes down." The beat is chosen by the state after the answer has changed it, and printed before the answer that changed it. The guide says a beat is printed "alongside the reply" and gives no order. Nothing in the block can leave out the turn of the change.
- Final form: e035-hedge-witch-exam.story:1443
```chord
define manner for Sukey Marl
  when Sukey Marl is friendly:
    beat "She pushes a loose plait out of her face."
    beat "She does up a button and forgets the next one."
end manner
```
- Cost: the effect is told before its cause, on the turn that matters most to her
- Changed the puzzle: no

### F38 — A friend who asks again
- Kind: cannot-be-said
- Topic: characters-and-conversation/exchanges
- Construct: then asks under a condition
- Found by: reader
- Wanted: Sukey asks whether she frightens me again and again until I say yes. After that she is a friend and does not ask.
- First attempt:
```chord
    then asks frightened when Sukey Marl is not friendly
```
- What happened: The first attempt is the line the intent suggests. Scratch copy: "Expected an exchange key after `then asks` — a single kebab-case word naming a `define exchange` of the same owner." K24 is the same want tried inside `select`, where it compiles; the suffix is refused at once. So the finished story asks every time. Scratch copy: after she has laughed and made friends, GREET SUKEY prints ""Tansy!" says Sukey. "How are you getting on?", with no question in it, and NO then prints ""No," I say. "Liar," says Sukey, and all her buttons seem to do themselves up." She is prim again.
- Final form: e035-hedge-witch-exam.story:1436
```chord
  on return:
    phrase sukey-return-friendly when Sukey Marl is friendly
    phrase sukey-return-prim when Sukey Marl is not friendly
    change Sukey Marl to asking when Sukey Marl is not friendly
    then asks frightened
```
- Cost: a silent question stays open behind every later greeting, and one stray NO undoes the friendship
- Changed the puzzle: no

### F39 — Testy, stubborn, cunning and vain
- Kind: wrong-silently
- Topic: characters-and-conversation/personality-and-temperament
- Construct: personality adjectives and temperament on a person
- Found by: reader
- Wanted: Granny is testy and hides that she is pleased. Mr Thwaite is strict. The gentleman is charming and false.
- First attempt:
```chord
  a person, mannerly, very stubborn, slightly generous
  pronouns she
  in the Lane End
  mood calm
  temperament duty over love
```
- What happened: The first attempt is the final form. Scratch copy: I took out all twelve personality words on seven people, both `temperament` lines and `never lies`, and played the whole script. Every line the game printed was the same. The guide says that personality "colors how a line is delivered". In this story it colours nothing, and no message says that nothing here reads it. All of the character is in the prose of the phrases.
- Final form: e035-hedge-witch-exam.story:171
```chord
  a person, mannerly, very stubborn, slightly generous
  pronouns she
  in the Lane End
  mood calm
  temperament duty over love
```
- Cost: fifteen settings that look like characterisation and do nothing
- Changed the puzzle: no

### F40 — An animal that says it does not know
- Kind: platform-defect
- Topic: behavior/topic-tables
- Construct: the answer to a topic with no row, from an animal
- Found by: reader
- Wanted: The badger and the magpie are animals. They sniff, bob and laugh, and never speak.
- First attempt:
```chord
define greetings for the badger
  first time: phrase badger-snores
  on return: phrase badger-snores
end greetings
```
- What happened: Scratch copy: ASK BADGER ABOUT EXAM the second time prints "The badger says, "I don't know anything about that."" The magpie does the same: "The magpie says, "I don't know anything about that."" Anything that can be greeted must be a person, and the platform then gives every person a voice. The first question to either gets the greeting instead, which is F18. The intent wants an answer about the examination from everybody, and these two have no row for it.
- Final form: e035-hedge-witch-exam.story:1249
```chord
define greetings for the badger
  first time: phrase badger-snores
  on return: phrase badger-snores
end greetings
```
- Cost: two animals talk
- Changed the puzzle: no

### F41 — A quiet examination
- Kind: diagnostic-misled
- Topic: flow/scoring
- Construct: use scoring, announce silent
- Found by: reader
- Wanted: The scratch of the pen is the only sign that I am being marked.
- First attempt:
```chord
  use scoring
```
- What happened: With ranks declared, the platform announces them: "You have risen to the rank of Hopeful Candidate." when the milk turns, and twice more on the winning line. That tells me the thing everybody in the story refuses to tell me. The plainer form was there: `use scoring, announce silent`, on the guide page for scoring. Scratch copy: the three lines go, and SCORE still reports the rank. The primer shows ranks and does not mention `announce`, so a writer who works from it does not learn that the line can be turned off.
- Final form: e035-hedge-witch-exam.story:7
```chord
  use scoring
    rank "Nobody in Particular" at 0
    rank "Hopeful Candidate" at 20
    rank "Promising Candidate" at 45
    rank "Hedge Witch, Nearly" at 65
```
- Cost: the platform gives away the premise three times
- Changed the puzzle: no

### F42 — One pot to stir and one bottle to fill
- Kind: said-awkwardly
- Topic: vocabulary/define-action
- Construct: an on clause for a story verb on one thing
- Found by: reader
- Wanted: Stirring the pot does this, and filling the bottle does that.
- First attempt:
```chord
create the pot aka black pot, cauldron, brew
  a container, singular, scenery

  on the player stirring
    select on the pot's state
```
- What happened: The first attempt is the line the intent suggests. Scratch copy: "`on the player stirring` in `pot`'s block would never run: `stirring` is this story's own action, and it runs a thing's `after` clauses and the `on` clauses of its traits, never a thing's own `on` clause." The message is clear. The rule makes a trait for the only pot and another for the only bottle, and `stirrable` names the pot inside itself, so it could not be put on anything else. The same clause for a standard verb, such as `on the player reading` on the notice, goes straight on the thing.
- Final form: e035-hedge-witch-exam.story:761
```chord
define trait stirrable
  on the player stirring
    select on the pot's state
```
- Cost: two traits with one carrier each, and the pot's rules in two places
- Changed the puzzle: no

### F43 — Three ways to upset a pot
- Kind: said-awkwardly
- Topic: flow/state-machines
- Construct: the same effects from several clauses
- Found by: reader
- Wanted: If I get the order wrong, the pot throws everything back out.
- First attempt:
```chord
  after the player inserting the sulkwort
    each stewing-herb when the pot is not empty
      move the match to Ashlock's Kitchen
    end each
```
- What happened: The first attempt is the line the intent suggests. Scratch copy: "Unexpected `when` after the condition name — an `each` header is `each <condition-name>`." Without the `when` it would still have to be written three times. There is no name for a group of statements, so the three clauses set a state, `boiling-over`, and an every-turn clause does the work and clears it in the same turn. The state is never seen by the player and has no description. F31 gives the pot as something that reads well. The first five steps do; this one is a message passed from one clause to another.
- Final form: e035-hedge-witch-exam.story:825
```chord
  on every turn while the pot is boiling-over
    each stewing-herb
      move the match to Ashlock's Kitchen
    end each
    change the pot to empty
    phrase pot-boils-over
  end on
```
- Cost: a state that exists only to call another clause
- Changed the puzzle: no

### F44 — A name for not being on the tor
- Kind: two-ways
- Topic: behavior/requirements
- Construct: must be in, or a condition for its absence
- Found by: reader
- Wanted: If I call the wind anywhere but the High Tor, it does not hear me.
- First attempt:
```chord
  the player must be in the High Tor: too-far-down
```
- What happened: The first attempt is the line the intent suggests. Scratch copy: it compiles in place of `refuse when off-the-tor`, and prints the same refusal in the same place. The requirements page has the form. The writer had just been told that `must be here` and `must know` are not forms (F4, F6), and wrote this one as a named absence too. Nothing in the messages says which predicates `must` takes.
- Final form: e035-hedge-witch-exam.story:1162
```chord
define condition off-the-tor: not the player is in the High Tor
```
- Cost: a third condition named for an absence, which was not needed
- Changed the puzzle: no

### F45 — One sheet of paper that is two things
- Kind: said-awkwardly
- Topic: world/creating-things
- Construct: a thing whose name changes when it is understood
- Found by: reader
- Wanted: The notice about drains is the examination paper. When I have read the small print, I know what it is and can take it.
- First attempt:
```chord
      rename the drains notice to the examination paper
```
- What happened: The first attempt is the line the intent suggests. Scratch copy: "Unknown statement `rename` in `third time` block." I found no statement in the guide that changes a name. So the third reading removes one thing and puts another in its place, with its own description, reading clause and noun `paper`. The board, the room and the notice each need to be told which of the two is there.
- Final form: e035-hedge-witch-exam.story:548
```chord
    third time
      remove the drains notice
      move the examination paper to the Green
      award found-paper
      play sound pen-scratch
      phrase drains-three
```
- Cost: two objects for one sheet, and conditions on the board and the Green to keep them straight
- Changed the puzzle: no
