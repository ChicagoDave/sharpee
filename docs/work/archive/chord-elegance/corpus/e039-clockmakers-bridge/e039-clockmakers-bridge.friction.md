# Friction log — e039-clockmakers-bridge

"Scratch story" marks what was learned in a small story made for the purpose. Two small differences from the intent file are slips of mine and not entries: it says twenty-four rooms where its own list has twenty-five, and the lantern is in the Workshop only.

### F1 — An `on` clause whose words and changes are thrown away
- Kind: wrong-silently
- Topic: behavior/on-and-after
- Construct: on clause when the standard action would refuse
- Found by: writer
- Wanted: Emptying the bucket pours the water out, and lighting the firebox lights the fire.
- First attempt:
```chord
define trait pail
  on the player emptying
    refuse when it is dry: pail-dry
    phrase pail-tipped-out when the player is not in the Boiler Room
    change it to dry

create the firebox
  on the player lighting
    refuse when the feed tank is dry: fire-no-water
    phrase fire-catches when charge-good
    change the boiler to raising when charge-good
```
- What happened: It compiled. `empty bucket` with water in it said "You can't empty the bucket.", and `light fire` with a good charge said "The firebox isn't something you can light.", though its refusals had printed ("Not with a dry tank!"). So the refusals of an `on` clause run first, then the standard action checks itself, and when it would refuse, the phrases and changes of the clause are dropped with nothing said. Scratch story: with a clause holding only `phrase poured`, `on the player emptying` never ran on a thing ("You can't empty the plain pail."), nor on an empty container ("The holding tub is already empty."), in a trait or in the thing's own block. The compiler had itself sent me there: my `define action emptying` was refused with "To give a thing its own response, write `on the player emptying` in that thing's block or its trait's." The guide says the clause "speaks in place of the stock lines".
- Final form: e039-clockmakers-bridge.story:147
```chord
  on the player tipping
    refuse when it is dry: pail-dry
```
- Cost: `remove from action emptying` with its three patterns copied out, a new action `tipping`, and a firebox that had to be declared a `light-source` and put out again by hand
- Changed the puzzle: no

### F2 — A line about the player's own nature silences other people
- Kind: wrong-silently
- Topic: characters-and-conversation/goals
- Construct: character line on the player with an NPC say goal
- Found by: writer
- Wanted: The fitter does not mind the doctor's look, and Sallow goes on talking as before.
- First attempt:
```chord
create the fitter
  a person
  playable
  resists plain-look
```
- What happened: It compiled, and Sallow's five lines, said on five turns running until then, stopped after the first. The second came about five turns later. Scratch story: a person with a goal of three `say` steps says One, Two, Three on three turns. Add `mood calm` to the player's person and nothing else, and One comes on the first turn, Two on the sixth, and Three had not come by the seventh.
- Final form: e039-clockmakers-bridge.story:1249
```chord
  goal receive-the-fitter, medium
    active when Mr Sallow is not unmet
    say sallow-welcomes to the player
```
- Cost: no character line of any kind may stand on the fitter
- Changed the puzzle: no

### F3 — A look that unsettles one man
- Kind: cannot-be-said
- Topic: characters-and-conversation/influence-and-face-acts
- Construct: influence aimed at one person
- Found by: writer
- Wanted: The doctor's plain look unsettles Sallow, and nobody else, when they are together.
- First attempt:
```chord
  influence plain-look, passive, proximity
    phrase sallow-fidgets on witnessed
  end influence
```
- What happened: "Mr Sallow finds that he cannot meet the doctor's eye." was printed on Causeway Road, with Sallow in his office. The influence lands on everybody near, the player and the boy in the wagon included, and there is no word in the block for who it is for. Scratch story: `targeted` in place of `proximity` compiles without naming a target and prints for the player. `resists plain-look` has to be written on every person except the one meant, and on the player's person it does the harm in F2.
- Final form: e039-clockmakers-bridge.story:1422
```chord
  when Dr Penrose moves
    phrase penrose-arrives when Dr Penrose is here and Mr Sallow is here
  end when
```
- Cost: the influence was given up for a clause on the doctor's arrival
- Changed the puzzle: no

### F4 — A number in a phrase
- Kind: diagnostic-misled
- Topic: world/prose-paragraphs-and-markers
- Construct: with <name> = <number> and its marker
- Found by: writer
- Wanted: The needle says how many pounds are in the box.
- First attempt:
```chord
    phrase needle-light with pounds = the trimming box's load
  needle-light:
    The pit is {pounds} pounds loaded.
```
- What happened: "[analysis.unbound-marker] `{pounds}` in phrase `needle-light` is not a declared phrase." The marker is one of the phrase's own parameters, which the guide page gives as allowed, and the statements page speaks a phrase `with girth = the pumpkin's tally`. The message does not mention `with`. `{bare pounds}` works. Scratch story: `{the pounds}` compiles too and prints "B the 60." So a number needs the word that means "no article".
- Final form: e039-clockmakers-bridge.story:1015
```chord
    phrase needle-light with pounds = the trimming box's load when the trimming box's load is less than 100
```
- Cost: `{bare pounds}` for a number that never had an article
- Changed the puzzle: no

### F5 — Weights that know their own weight
- Kind: cannot-be-said
- Topic: world/kinds-traits-and-settings
- Construct: raise a counter by a trait field
- Found by: writer
- Wanted: Each loose weight has its pounds, and the box weighs what is in it.
- First attempt:
```chord
define trait ballast
  data
    pounds: number

  after the player inserting the trimming box
    raise the trimming box's load by its pounds
  end after
```
- What happened: "[parse.counter-amount] Expected a non-negative number after `by`." Scratch story: the trait holds the number (`ballast with pounds 60`), and a phrase can print `its pounds`, but a counter may not be moved by it. There is no sum over what a container holds either.
- Final form: e039-clockmakers-bridge.story:1042
```chord
    set the trimming box's load to 0
    raise the trimming box's load by 60 when the lead pig is in the trimming box
    raise the trimming box's load by 40 when the iron block is in the trimming box
    raise the trimming box's load by 70 when the anvil is in the trimming box
    raise the trimming box's load by 30 when the kerbstone is in the trimming box
```
- Cost: the box adds itself up again every turn, and the pounds of each weight are written in the box and once more in the weight's description
- Changed the puzzle: no

### F6 — A machine nobody else can look at
- Kind: said-awkwardly
- Topic: flow/state-machines
- Construct: reading a machine's state in a condition
- Found by: writer
- Wanted: The fire is a machine with five states, and the valve, the gauge and the lever ask which one it is in.
- First attempt:
```chord
define machine fire
  starts cold

define condition steam-up: the fire is steaming
```
- What happened: "[analysis.unknown-entity] No entity named `fire`." and "`steaming` is not a state or a known trait." A machine's state can be read only by its own transitions, and the guide page does not say so. In a bridge where every part asks about the next, that rules machines out for every part but the last.
- Final form: e039-clockmakers-bridge.story:767
```chord
create the boiler aka steam
  a thing, singular, scenery
  in the Boiler Room
  states, reversible: idle, raising, steaming, smothered, foaming
```
- Cost: the boiler is plain states and two timers. The leaf is a machine, and copies its state into the story's states so that the rooms can read it
- Changed the puzzle: no

### F7 — A state called wary
- Kind: diagnostic-misled
- Topic: characters-and-conversation/feelings-and-knowledge
- Construct: a state word that is also a model word
- Found by: writer
- Wanted: Sallow is wary, then stiff, softened or confessed, and each has its own answer.
- First attempt:
```chord
  states, reversible: unmet, wary, stiff, softened, confessed

    phrase sallow-stiff when Mr Sallow is stiff
    phrase sallow-pit-lie when Mr Sallow is wary
```
- What happened: "[analysis.phrase-overlap] `sallow-stiff` and `sallow-pit-lie` can both match the same state — response conditions must be provably exclusive. Split them on a state axis". They are split on a state axis. The pairs that failed all had `wary` in them, and `wary` is also a threat level. Scratch story: two states `wary` and `stiff` fail, and the same story with `guarded` compiles. Nothing says the word is taken, at the `states:` line or here.
- Final form: e039-clockmakers-bridge.story:1235
```chord
  states, reversible: unmet, guarded, stiff, softened, confessed
```
- Cost: a word I had to avoid
- Changed the puzzle: no

### F8 — A trait that adds a sentence to its rooms
- Kind: said-awkwardly
- Topic: world/per-entity-phrase-overrides
- Construct: phrase detail in a trait
- Found by: writer
- Wanted: All three tunnels say that the shaft is turning, while it is.
- First attempt:
```chord
define trait tunnel
  phrase detail while engine-turning:
    The shaft is spinning in its bearings, and the noise is enormous.
```
- What happened: "[parse.trait-section] Unrecognized line in `define trait`: `phrase detail while engine-turning:` — expected data, states, score, phrases, or an `on`/`after` clause."
- Final form: e039-clockmakers-bridge.story:1469
```chord
define phrase shaft-spinning while engine-turning
  The shaft is spinning, and the noise is enormous.
end phrase
```
- Cost: a gated phrase, and its marker written into three descriptions
- Changed the puzzle: no

### F9 — Forty turns without news
- Kind: said-awkwardly
- Topic: flow/timers
- Construct: a long timer
- Found by: writer
- Wanted: The mate runs short of patience after forty turns or so without news, and news starts the wait again.
- First attempt:
```chord
define timer patience for Mr Tarn
  waiting for 40 turns
end timer
```
- What happened: "[parse.timer-state] Expected a state name (one word), `meanwhile`, or `interrupted one chance in <n>` inside `define timer`." Forty turns would be forty made-up names. (The final numbers are fifty and a hundred, chosen after playing it.) A `define sequence` can count that far but cannot be started again.
- Final form: e039-clockmakers-bridge.story:1395
```chord
    raise Mr Tarn's waited by 1
    change Mr Tarn to short when Mr Tarn's waited is 50
    change Mr Tarn to furious when Mr Tarn's waited is 100
```
- Cost: a counter raised every turn, used as the timer the page says it is not. Sallow's five-turn sulk has the names first to fifth, which nothing reads
- Changed the puzzle: no

### F10 — A lever thrown either way
- Kind: said-awkwardly
- Topic: behavior/on-and-after
- Construct: one clause for two verbs, and which was used
- Found by: writer
- Wanted: Both ways of the lever need the whole machine to be right. Pulling it when the leaf is already up does nothing and says so.
- First attempt:
```chord
  on the player pulling, pushing
    the boiler must be steaming: lever-no-steam
    refuse when it was pulled and ship-through: leaf-already-up
```
- What happened: The second line was never compiled, because I know of no condition that asks which verb was used, and the primer says a second `on the player pulling` beside the first is a duplicate. So the refusal became an `after`, and the game says "You throw the great lever over." and then "The leaf is up already." The `after` runs before the machine moves, or the line would come on the throw that raises it. No page says which goes first.
- Final form: e039-clockmakers-bridge.story:490
```chord
  after the player pulling
    phrase leaf-already-up when ship-through
  end after
```
- Cost: a refusal that is not one, and an order learned by trying it
- Changed the puzzle: no

### F11 — Heard on the approach
- Kind: said-awkwardly
- Topic: world/sound-music-and-images
- Construct: can hear at three exits
- Found by: writer
- Wanted: The mate bellows, and is heard from the river, the bridge walk and the approach.
- First attempt:
```chord
define condition tarn-in-earshot: the player can hear Mr Tarn
```
- What happened: With every exit between them marked `audible`, `can hear` is true at one and two exits and false on the approach, three exits away. Scratch story: `loud` on a person compiles, but I did not find a loudness for a shout. The page says a played sound carries one or two exits, and does not say it of `can hear`.
- Final form: e039-clockmakers-bridge.story:51
```chord
define condition tarn-in-earshot: stuck and (the player can hear Mr Tarn or the player is in the Approach) and the player is not in the Landing Stage
```
- Cost: the approach named by hand beside the condition that was to replace such lists
- Changed the puzzle: no

### F12 — A shout from someone in another room
- Kind: wrong-silently
- Topic: world/sound-music-and-images
- Construct: phrase in a person's own every-turn clause, heard from elsewhere
- Found by: writer
- Wanted: The mate shouts from his own block, and a player who can hear him reads it.
- First attempt:
```chord
create Mr Tarn
  on every turn while the player can hear Mr Tarn and one chance in 6
    phrase tarn-calls
```
- What happened: Scratch story, with one audible exit between them: the clause's condition is true on the next deck, and the phrase is printed only when the player is in the same room as its owner. The same condition in the story header prints in both rooms. This is like K8, but in a person's block, and even for a player who can hear the person. `on an open floor` in his initiative was the other natural form, and the guide says it never runs.
- Final form: e039-clockmakers-bridge.story:25
```chord
    phrase tarn-calls-patient when Mr Tarn is patient
    phrase tarn-calls-short when Mr Tarn is short
    phrase tarn-calls-furious when Mr Tarn is furious
```
- Cost: his shouting is in the story header, far from his block
- Changed the puzzle: no

### F13 — The bed that plays while the engine turns
- Kind: said-awkwardly
- Topic: world/sound-music-and-images
- Construct: an ambient with a condition
- Found by: writer
- Wanted: The engine is heard all through the works for as long as it turns.
- First attempt:
```chord
create the Works
  a region

  while the steam valve is open
    play ambient engine-beat
```
- What happened: There is no such line, so I did not compile it. One fact is kept true by four clauses: entering the region, leaving it, opening the valve and closing it.
- Final form: e039-clockmakers-bridge.story:241
```chord
  after the player entering
    play ambient engine-beat when engine-turning
  end after
```
- Cost: two clauses on the region and two on the valve
- Changed the puzzle: no

### F14 — A word kept back by the language
- Kind: said-awkwardly
- Topic: world/creating-things
- Construct: match as a name or aka word
- Found by: writer
- Wanted: A box of matches the player can call a match.
- First attempt:
```chord
create the box of matches aka matches, match
  a thing, singular of boxes of matches
```
- What happened: "[analysis.reserved-name] `match` is reserved for the `each`-block binder `the match` — pick another name." The story has no `each` block. The message is clear, but `plural of match` is accepted and gives the player the same word, which it does not say. The box also had to lose its name: `put lead in box` asked "Which do you mean: the box of matches, the great box, or the trimming box?"
- Final form: e039-clockmakers-bridge.story:1218
```chord
create the matches
  a thing, plural of match
```
- Cost: the box is only in the description now
- Changed the puzzle: no

### F15 — Interrupted on whatever turn she comes
- Kind: said-awkwardly
- Topic: characters-and-conversation/interruptions
- Construct: two people's lines falling on one turn
- Found by: writer
- Wanted: Sallow is holding forth when the doctor arrives, and she breaks in.
- First attempt:
```chord
  goal hold-forth, medium
    active when Dr Penrose is here
    say sallow-holds-forth to the player
```
- What happened: The interruption needs both lines on the same turn, and there is no way to say "while she has something to say". With this goal he spoke, and turned to go, before she was ready: "Sallow looks at his watch, excuses himself, and turns toward his office." If the player had asked her a question first, she came two turns later still, because a conversation holds up a goal.
- Final form: e039-clockmakers-bridge.story:1253
```chord
    say sallow-praises-himself to the player
    say sallow-warns-off to the player
    say sallow-blames-weather to the player
```
- Cost: Sallow talks for five turns so that some line of his is there to be cut off. It suits him, but the length was chosen for the turn count
- Changed the puzzle: no

### F16 — The grue
- Kind: platform-defect
- Topic: world/starting-state
- Construct: going into a dark room
- Found by: writer
- Wanted: Going down into the pit gallery without a light says that it is dark.
- First attempt:
```chord
create the Pit Gallery
  a room, dark
```
- What happened: "It is pitch dark. You are likely to be eaten by a grue." The platform's own line is a joke out of another game, printed in an engine house in 1893 and in every story with a dark room and no override. It is also printed after the player has gone in, not as a refusal, though its name is `going-too-dark`.
- Final form: e039-clockmakers-bridge.story:1465
```chord
override message going-too-dark
  It is pitch dark. {You} {take} each step by touch.
end override
```
- Cost: a message override
- Changed the puzzle: no

### F17 — Two gear wheels that hang alike
- Kind: said-awkwardly
- Topic: world/kinds-traits-and-settings
- Construct: a named second noun in a trait clause
- Found by: writer
- Known: K5
- First attempt:
```chord
define trait gear-wheel
  on the player putting the gear frame
    refuse when engine-turning: wheels-moving
```
- Final form: e039-clockmakers-bridge.story:420
```chord
  on the player putting the gear frame
    refuse when engine-turning: wheels-moving
    refuse when the big iron wheel is in the gear frame: no-room-for-small
  end on
```

### F18 — A conscience that grows heavier
- Kind: said-awkwardly
- Topic: characters-and-conversation/conscience
- Construct: burdened by
- Found by: writer
- Known: K11
- First attempt:
```chord
  knows the-missing-iron, witnessed, certain
  burdened by the-missing-iron

    phrase sallow-wheel-yields when Mr Sallow is breaking
```
- Final form: e039-clockmakers-bridge.story:1243
```chord
  phrase detail while Mr Sallow's lies is at least 2 and Mr Sallow is not confessed:
```

### F19 — The mate's temper
- Kind: said-awkwardly
- Topic: characters-and-conversation/mood
- Construct: change mood to
- Found by: writer
- Known: K2
- First attempt:
```chord
  on every turn while stuck
    change mood to furious when Mr Tarn's waited is 100
```
- Final form: e039-clockmakers-bridge.story:1384
```chord
  states, reversible: patient, short, furious
  counter waited
```

### F20 — The doctor comes up the ramp
- Kind: said-awkwardly
- Topic: characters-and-conversation/goals
- Construct: another person arriving
- Found by: writer
- Known: K18
- First attempt:
```chord
  goal ask-how-long, medium
    move to the Approach
```
- Final form: e039-clockmakers-bridge.story:1549
```chord
  penrose-arrives:
    A small woman in a long coat hurries up
```

### F21 — The engine heard through the works
- Kind: said-awkwardly
- Topic: world/regions
- Construct: phrase in a region's every-turn clause
- Found by: writer
- Known: K8
- First attempt:
```chord
create the Works
  a region

  on every turn while engine-turning and one chance in 6
    phrase works-beat
```
- Final form: e039-clockmakers-bridge.story:16
```chord
  on every turn while engine-turning and the player is in the Works and one chance in 6
    phrase works-beat
  end on
```

### F22 — Whether you could have heard it
- Kind: said-awkwardly
- Topic: characters-and-conversation/exchanges
- Construct: two lines on a condition and its opposite
- Found by: writer
- Known: K16
- First attempt:
```chord
    phrase edie-heard-true when the player has the stethoscope and engine-turning
    phrase edie-heard-false when not (the player has the stethoscope and engine-turning)
```
- Final form: e039-clockmakers-bridge.story:1367
```chord
    phrase edie-heard-true when could-have-heard
    phrase edie-heard-false when not could-have-heard
```

### F23 — Speaking to someone twice
- Kind: said-awkwardly
- Topic: characters-and-conversation/exchanges
- Construct: talk to, while the talk is open
- Found by: writer
- Known: K21
- First attempt:
```chord
define greetings for Edie Crank
  first time: phrase edie-hello
```
- Final form: e039-clockmakers-bridge.story:1333
```chord
  on the player talking
    phrase edie-hello when the boiler is not steaming
```

### F24 — Caught lying
- Kind: cannot-be-said
- Topic: characters-and-conversation/influence-and-face-acts
- Construct: making a person lose face
- Found by: writer
- Wanted: Shown the ticket, Sallow is caught lying in front of whoever is there, and they treat him differently afterwards.
- First attempt:
```chord
  after the player showing
    Mr Sallow admits fault
```
- What happened: "[parse.unknown-statement] Unknown statement `Edie` in `after` block." (scratch story, with Edie Crank in his place). The guide lists `admits fault` and `caught lying` as events that others record, and says they are "rather than declarations". It does not say what makes one happen, and shows none.
- Final form: e039-clockmakers-bridge.story:1268
```chord
    change Mr Sallow to confessed
    phrase sallow-confesses
```
- Cost: a state on Sallow, and Edie told by her own clause
- Changed the puzzle: no

### F25 — What a bearing sounds like
- Kind: read-well
- Topic: world/per-entity-phrase-overrides
- Construct: a trait speaks, and each thing has its own words
- Final form: e039-clockmakers-bridge.story:1119
```chord
  phrase bearing-sound:
    Through the stethoscope it knocks: a dull double knock, like a visitor who
    knows you are at home.
```

### F26 — What must be right before you can listen
- Kind: read-well
- Topic: behavior/on-and-after
- Construct: must lines
- Final form: e039-clockmakers-bridge.story:127
```chord
    the steam valve must be open: shaft-still
    the player must have the stethoscope: bearing-roar
```

### F27 — The machine's last stage
- Kind: read-well
- Topic: flow/state-machines
- Construct: a machine moved by a lever
- Final form: e039-clockmakers-bridge.story:60
```chord
  state half-raised
    when pulling the lever: raised-first
    when pushing the lever: lowered-first
```

### F28 — Cutting in, and being cut off
- Kind: read-well
- Topic: characters-and-conversation/interruptions
- Construct: interrupts, with a phrase to cut in
- Final form: e039-clockmakers-bridge.story:1416
```chord
  interrupts Mr Sallow:
    phrase penrose-cuts-in
```

### F29 — What she goes and does
- Kind: read-well
- Topic: characters-and-conversation/goals
- Construct: a goal in the action's own words
- Final form: e039-clockmakers-bridge.story:1430
```chord
    act penrose-leaves
    move to the Toll House
    take the grey blanket
    move to the Causeway Road
    act penrose-tucks-in
```

### F30 — One weight at a time
- Kind: read-well
- Topic: vocabulary/define-condition
- Construct: an open condition with any
- Final form: e039-clockmakers-bridge.story:49
```chord
define condition carried-weight: it is a ballast and the player has it
```

### F31 — The label under the lever
- Kind: read-well
- Topic: world/brackets-in-prose
- Construct: centred lines
- Final form: e039-clockmakers-bridge.story:470
```chord
  [center:PULL to raise][center:PUSH to lower]
```

### F32 — Showing him the ticket, or handing it over
- Kind: diagnostic-misled
- Topic: behavior/on-and-after
- Construct: a list of verbs with a named second noun
- Found by: writer
- Wanted: Sallow answers the ticket in the same way whether it is shown to him or given to him.
- First attempt:
```chord
  on the player showing, giving the scrap ticket
```
- What happened: "[parse.head-gerund] Expected one action word after the comma, not `giving the scrap ticket`. List the actions with commas: `showing, giving, the, scrap, ticket`." A list of verbs and a named noun both work alone and not together, and the correction offered is nonsense. (This attempt was compiled before it was written here.)
- Final form: e039-clockmakers-bridge.story:335
```chord
  on the player giving
    refuse ticket-worth-keeping
  end on
```
- Cost: giving is refused with a hint to show it, because the alternative was Sallow's whole clause written twice
- Changed the puzzle: no

### F33 — Edie warms to you
- Kind: wrong-silently
- Topic: characters-and-conversation/feelings-and-knowledge
- Construct: change feeling toward, and a feeling in a condition
- Found by: reader
- Wanted: Edie thinks little of you at first, and trusts you once her boiler is right.
- First attempt:
```chord
  when climb expires
    change the boiler to steaming
    change feeling toward the player to trusts
    phrase steam-is-up
```
- What happened: This is the line the intent suggests, in a scratch copy. It compiled, and on the turn the steam came up the game printed only "Time passes...". The steam line was lost, and she still said "I'll tell it to somebody who can light a fire." The clause stands in the boiler's block, and the statement has no place to say whose feeling it is. Putting `phrase steam-is-up` first does not save it. In Edie's own exchange the same statement works, and `when not Edie Crank feels wary of the player` then picks the right answer. The feelings page shows neither the statement nor the condition. I learned the first from a parse error, and the second from the word `feels` in the message F7 quotes.
- Final form: e039-clockmakers-bridge.story:1327
```chord
  feels wary of the player
  states, reversible: doubting, trusting
```
- Cost: a pair of states that says over again what the feeling was for. The `feels` line above it never changes and nothing reads it
- Changed the puzzle: no

### F34 — Whether you have met him
- Kind: two-ways
- Topic: characters-and-conversation/memory
- Construct: a state that means the player has met someone
- Found by: reader
- Wanted: Sallow begins to talk, and the doctor sets out, once you have met Sallow.
- First attempt:
```chord
    active when the player has seen Mr Sallow
```
- What happened: The first compile already has the state `unmet`, so the log shows no other try. In a scratch copy with both goals gated as above, and `unmet` and its `change` removed, the same scene plays, one turn later. The memory page documents `has seen`. The goals page speaks only of states and moods, and the primer has nothing on `has seen`.
- Final form: e039-clockmakers-bridge.story:1250
```chord
    active when Mr Sallow is not unmet
```
- Cost: a fifth state on Sallow used only as a flag, and a clause on the Approach to clear it
- Changed the puzzle: no

### F35 — A man who will not speak asks you a question
- Kind: said-awkwardly
- Topic: characters-and-conversation/exchanges
- Construct: then asks on a condition
- Found by: reader
- Known: K24
- First attempt:
```chord
    then asks the-report when Mr Sallow is not stiff
```
- Final form: e039-clockmakers-bridge.story:1289
```chord
    phrase sallow-stiff when Mr Sallow is stiff
    phrase sallow-pit-lie when Mr Sallow is guarded
    phrase sallow-pit-soft when Mr Sallow is softened
    phrase sallow-pit-truth when Mr Sallow is confessed
    then asks the-report
```

### F36 — His mouth shuts, and he goes on talking
- Kind: wrong-silently
- Topic: characters-and-conversation/goals
- Construct: active when, after the goal has begun
- Found by: reader
- Known: K15
- First attempt:
```chord
    active when Mr Sallow is guarded
    say sallow-welcomes to the player
```
- Final form: e039-clockmakers-bridge.story:1250
```chord
    active when Mr Sallow is not unmet
    say sallow-welcomes to the player
```

### F37 — A gauge that loses its dial
- Kind: two-ways
- Topic: behavior/on-and-after
- Construct: examining, by on, by after, or by phrase detail
- Found by: reader
- Wanted: Looking at the gauge shows the dial, and then what the needle is doing.
- First attempt:
```chord
  A brass dial, marked in pounds, with a red line at eighty.

  on the player examining
    select on the boiler's state
```
- What happened: `x gauge` prints only "The needle is climbing." The description above the clause can never be read, and nothing says so. The clockmaker's plate loses its description in the same way. The balance needle and the gear frame use `after the player examining` and keep theirs, and the bucket and the tank use `phrase detail while`. So one story has three forms for one idea. With `after` in a scratch copy the gauge says "A brass dial, marked in pounds, with a red line at eighty." and then "The needle rests on its pin." The primer has the rule in one sentence, that a phrase in `on` replaces the action's message, and its own bell example leaves the bell's description unread too.
- Final form: e039-clockmakers-bridge.story:810
```chord
  on the player examining
    select on the boiler's state
```
- Cost: two descriptions no player will see
- Changed the puzzle: no

### F38 — A hole where the sentence was
- Kind: wrong-silently
- Topic: vocabulary/define-phrase
- Construct: a gated phrase set between two sentences of a description
- Found by: reader
- Wanted: The tunnels read properly when the shaft is still.
- First attempt:
```chord
  west bearing. {shaft-spinning} The gallery is west and the tunnel goes on east.
```
- What happened: With the engine stopped, all three tunnels print two spaces: "passes through the west bearing.  The gallery is west". The define-phrase page says the platform owns the join and that "Writing the separator yourself earns a diagnostic." No diagnostic came. In a scratch copy `west bearing.{shaft-spinning} The gallery` is right in both cases, though it looks like a typing error in the source.
- Final form: e039-clockmakers-bridge.story:1061
```chord
  west bearing. {shaft-spinning} The gallery is west and the tunnel goes on east.
```
- Cost: a gap in three rooms
- Changed the puzzle: no

### F39 — The brass that does not stay in
- Kind: two-ways
- Topic: behavior/on-and-after
- Construct: undoing an act in after, or refusing it with a named second noun
- Found by: reader
- Wanted: Fitted to a sound bearing, the spare comes back to you.
- First attempt:
```chord
  after the player inserting the west bearing or the middle bearing
    phrase old-brass-perfect
    move the new brass to the player
  end after
```
- What happened: The line the intent suggests, in a scratch copy, is "[analysis.head-counterpart-one-noun] `or` acts on one thing, so this head cannot name `the middle bearing` as a second." So the clause is written twice. The game also says "You put the new brass in the west bearing." just before "you put it back and keep the new one." In a scratch copy `on the player inserting the west bearing` with `refuse old-brass-perfect`, beside the general `on the player inserting`, prints only the author's lines, needs no `move`, and still refuses first while the shaft turns. The guide has the named noun under "The other noun on the head", but nothing says that an outcome which leaves things as they were is best written as a refusal.
- Final form: e039-clockmakers-bridge.story:748
```chord
  after the player inserting the west bearing
    phrase old-brass-perfect
    move the new brass to the player
  end after
```
- Cost: the clause twice, a move to undo the act, and a sentence that is not true
- Changed the puzzle: no

### F40 — "Taken.", says nobody
- Kind: platform-defect
- Topic: characters-and-conversation/goals
- Construct: a goal's take step, seen by the player
- Found by: reader
- Wanted: The doctor picks up a blanket in front of you.
- First attempt:
```chord
    move to the Toll House
    take the grey blanket
```
- What happened: The line in the story. In a scratch copy the player dropped the blanket in the Toll House with the doctor there. The game printed "Dropped." and then "Taken." The doctor had taken it. The line is the one for the player's own act and names neither her nor the blanket, so it reads as if the player had picked it up again.
- Final form: e039-clockmakers-bridge.story:1432
```chord
    take the grey blanket
```
- Cost: none in the winning play, because the player is not there to see it
- Changed the puzzle: no

### F41 — The doctor waits for ever for a blanket
- Kind: wrong-silently
- Topic: characters-and-conversation/goals
- Construct: a goal step that cannot be done
- Found by: reader
- Wanted: The doctor looks for a blanket, and goes back to the boy whether or not she finds one.
- First attempt:
```chord
    move to the Toll House
    take the grey blanket
    move to the Causeway Road
```
- What happened: The line in the story. In a scratch copy the player took the blanket before meeting Sallow. The doctor went to the Toll House and was still there, with nothing printed, for as long as the player held it. The boy was left alone, and the hint about hot water never came. The goals page says a goal that cannot make its next step "simply does not act this turn", and that there is no `when` on a step. There is no step to skip or give up.
- Final form: e039-clockmakers-bridge.story:1430
```chord
    act penrose-leaves
    move to the Toll House
    take the grey blanket
    move to the Causeway Road
    act penrose-tucks-in
```
- Cost: one early TAKE by the player stops her for good. The bottle can still be given to her in the Toll House
- Changed the puzzle: no

### F42 — What you are carrying
- Kind: platform-defect
- Topic: world/placing-and-wearing
- Construct: the inventory list
- Found by: reader
- Known: K10
- First attempt:
```chord
  carries the spanner
  carries the matches
  carries the telegram
```
- Final form: e039-clockmakers-bridge.story:1207
```chord
  carries the spanner
  carries the matches
  carries the telegram
```

### F43 — One case, several things happen
- Kind: said-awkwardly
- Topic: behavior/the-when-suffix
- Construct: several effects under one condition
- Found by: reader
- Wanted: Slack smothers the fire, brackish water makes the boiler foam, and a good charge raises steam.
- First attempt:
```chord
    when charge-smothers
      phrase fire-smothers
      change the boiler to smothered
```
- What happened: The line the intent suggests, in a scratch copy: "[parse.unknown-statement] Unknown statement `when` in `on` block." `select on` branches on one thing's state, and these cases depend on the coal and the water together. So the three outcomes are taken apart and filed by kind of effect, and each line repeats its case. The bucket's tipping clause has "the player is in the Boiler Room" four times over in the same way, and there the last line must stay last, or every condition above it changes.
- Final form: e039-clockmakers-bridge.story:840
```chord
    phrase fire-smothers when charge-smothers
    phrase fire-foams when charge-foams
    phrase fire-catches when charge-good
    change the boiler to smothered when charge-smothers
    change the boiler to foaming when charge-foams
    change the boiler to raising when charge-good
    restart the boiler's climb when charge-good
    restart the boiler's raking when not charge-good
```
- Cost: eight conditions for three cases, and four named conditions to keep them short
- Changed the puzzle: no

### F44 — Fill the tank from the bucket
- Kind: said-awkwardly
- Topic: vocabulary/define-action
- Construct: one verb carried out as another
- Found by: reader
- Wanted: Filling the tank from the bucket is the same act as pouring the bucket into the tank.
- First attempt:
```chord
  on the player filling
    the player must have the bucket: tank-needs-pail
    the player tips the bucket
```
- What happened: The line the intent suggests, in a scratch copy: "[parse.unknown-statement] Unknown statement `the` in `on` block." The statements page says an acting statement never has `the player` as its actor. So `fill tank`, with a full bucket in hand, says "Pour the bucket into it.", and `fill tank from bucket` says "There is no water to be had from that."
- Final form: e039-clockmakers-bridge.story:171
```chord
  on the player filling
    the player must have the bucket: tank-needs-pail
    phrase tank-pour-it
```
- Cost: a phrase that tells the player what to type
- Changed the puzzle: no

### F45 — A ladder that cannot be climbed
- Kind: two-ways
- Topic: world/exits-and-blocked-exits
- Construct: a ladder as an exit, and as a thing
- Found by: reader
- Wanted: An iron ladder goes up from the Bridge Walk to the Control Cabin.
- First attempt:
```chord
create the iron ladder aka ladder, ladders
  a thing, singular, scenery, climbable
```
- What happened: In the finished story `climb ladder` in the Bridge Walk says "You can't climb the iron ladder.", and the room's own description says the ladder goes up. The trait word `climbable`, in a scratch copy, gives "Climbing the iron ladder would get you nowhere." What works is a `passage` block in the room, with `climb the ladder` under `grammar`, and that is on the exits page. The word on the ladder does not lead there, and the passage repeats the `up to` line for every room and direction.
- Final form: e039-clockmakers-bridge.story:504
```chord
create the iron ladder aka ladder, ladders
  a thing, singular, scenery
```
- Cost: six rooms with a ladder that refuses to be climbed
- Changed the puzzle: no

### F46 — A line nobody can hear
- Kind: said-awkwardly
- Topic: world/per-entity-phrase-overrides
- Construct: a default phrase every carrier overrides
- Found by: reader
- Wanted: Each bearing has its own sound, and there is no other.
- First attempt:
```chord
    phrase bearing-sound when the new brass is not in it
```
- What happened: With the default taken out in a scratch copy: "[analysis.missing-phrase] Phrase `bearing-sound` is not declared in en-US — did you mean `bearing-roar`?." All three carriers of the trait declare it.
- Final form: e039-clockmakers-bridge.story:1823
```chord
  bearing-sound:
    It hums.
```
- Cost: a sentence that is never printed. If a fourth bearing lacked its own words, it would hum and nothing would warn the author
- Changed the puzzle: no

### F47 — Coal on fire, listed like coal
- Kind: cannot-be-said
- Topic: world/placing-and-wearing
- Construct: how a thing is listed inside a scenery container
- Found by: reader
- Wanted: Things that are lit or fixed in place say so wherever they are described.
- First attempt:
```chord
  phrase present while the firebox is lit:
    Steam coal is blazing in the firebox.
```
- What happened: The line the intent suggests, in a scratch copy. It compiled and changed nothing. With the fire burning, the Boiler Room still ends "In the firebox you see a shovelful of steam coal.", and the East Tunnel says "In the east bearing you see a new brass." of a part that is bolted down.
- Final form: e039-clockmakers-bridge.story:623
```chord
create the shovelful of steam coal aka steam coal, coal
  a thing, singular of shovelfuls of steam coal, fuel, needed
```
- Cost: two sentences that contradict what has just been done, on every visit
- Changed the puzzle: no
