# Friction log: Glasshouse Nine

Scratch stories named below (s1 to s5) were made under `/tmp/elegance/e009-glasshouse-nine/` and run with the same seeded tools.

### F1 — A dial that cannot be set after UNDO
- Kind: platform-defect
- Topic: world/kinds-traits-and-settings
- Construct: settable after undo
- Found by: writer
- Wanted: The player sets the clock and the mister dial with the standard `set`, as often as they like.
- First attempt:
```chord
create the mister dial aka misters, mister, dial
  a thing, singular, scenery, settable
  in the Plant Room
  states, reversible: idle, gentle, full, sulphur
```
- What happened: It works until the player types UNDO once, anywhere, and then the dial never moves again for the rest of the game. Scratch story s4, three settable things: `> set knob to middling`, `> undo`, `> set knob to high` prints "You set the knob to high." and `> x knob` still says LOW. A dial with no setting clause of its own answers "The dial isn't something you can set." A thing with `on the player setting to south-mark / change the wheel to south-mark` does move. `./sharpee play` does the same as the seeded run. A branch of the test tree has the same fault, which is how I met it: the main line set the misters and the branch could not. In this story one UNDO would have made the game impossible to win.
- Final form: e009-glasshouse-nine.story:565
```chord
create the mister dial aka misters, mister, dial
  a thing, singular, scenery, settable
  in the Plant Room
  states, reversible: idle, gentle, full, sulphur

  A dial with four marks: idle, gentle, full, and sulphur in red. The last is for mildew, and for empty houses.

  on the player setting to idle
    change the mister dial to idle
  end on

  on the player setting to gentle
    change the mister dial to gentle
  end on

  on the player setting to full
    change the mister dial to full
  end on

  on the player setting to sulphur
    change the mister dial to sulphur
  end on

  after the player setting to sulphur
    phrase sulphur-starts
  end after

create the green button aka button
  a thing, singular, scenery, pushable
  in the Plant Room
  score reran-the-night worth 20

  A fat green button. RUN HOUR, it says. It gives Nine one minute of whatever the controls are set to, and trips the outer door to test the seal.
```
- Cost: ten extra clauses, one for each mark on two dials, each repeating what `settable` already means
- Changed the puzzle: no

### F2 — A thing that refuses to be taken is taken when it is read
- Kind: platform-defect
- Topic: behavior/refusals
- Construct: refuse on taking and the implicit take before reading
- Found by: writer
- Wanted: The potted plants on the bench answer TAKE with a refusal, and READ with what is on the label.
- First attempt:
```chord
define trait potted
  on the player taking, pushing, pulling, turning
    refuse clean-ring
  end on
end trait

create the blue vanda aka vanda
  a thing, singular, potted, readable with text "BLUE VANDA. Came to Carrow 1978."
```
- What happened: `> take vanda` refused as written. `> read vanda` printed "(first taking the blue vanda)" and "You take the blue vanda from the slate bench.", and I walked off with it. The take that READ makes for itself does not ask the thing's own `on the player taking`. Scratch story s1 shows it for a clause in a trait and for a clause in the thing's own block ("The vine stays." and then, on READ, "Taken."). Making the plants `scenery` stops it, because scenery is read where it stands.
- Final form: e009-glasshouse-nine.story:648
```chord
create the blue vanda aka vanda
  a thing, singular, scenery, potted, readable with text "BLUE VANDA. Came to Carrow 1978."
  in the Warm Aisle

  Blue, veined, and leaning hard towards the glass, as everything here does. It has a label.
```
- Cost: the four plants had to become scenery, so the room's prose lists them by hand
- Changed the puzzle: no

### F3 — A person's influence with two texts prints "variantses"
- Kind: platform-defect
- Topic: characters-and-conversation/influence-and-face-acts
- Construct: influence phrase with a cycling phrase
- Found by: writer
- Wanted: Lionel's arrival makes people uneasy, and is worded differently from one time to the next.
- First attempt:
```chord
    phrase lionel-looms on witnessed
...
define phrase lionel-looms, cycling
  Lionel comes one step nearer than he needs to. ...
or
  Lionel comes in as if the door had been held for him, ...
end phrase
```
- What happened: It compiled, and each time he came in the game printed the single line "variantses". In scratch story s5 the same kind of phrase works in a goal's `act`, a goal's `say` and a topic row, and only the `influence` line fails.
- Final form: e009-glasshouse-nine.story:977
```chord
  influence founders-weight, passive, room
    makes mood fearful
    phrase lionel-looms on witnessed
  end influence
```
- Cost: he is described with the same sentence each time, about a dozen times in a long night
- Changed the puzzle: no

### F4 — `then asks` inside `first time` or `select` in a topic row
- Kind: wrong-silently
- Topic: characters-and-conversation/exchanges
- Construct: conditional then asks
- Found by: writer
- Wanted: Priya asks me whether I think she did it, unless she trusts me already or Lionel is in the room.
- First attempt:
```chord
    phrase priya-rhyme when Priya is trusting
    phrase priya-asks when Priya is not trusting
    then asks did-i-do-it when Priya is not trusting
```
- What happened: The `when` is refused with a message about something else: "Expected an exchange key after `then asks` — a single kebab-case word naming a `define exchange` of the same owner." I had written exactly that. So I put it in an arm of `select on Priya's state`. That compiled clean, and in play she said nothing: "One of the story's rules failed here: Conversation statement `then-open` outside dialogue dispatch. (line 991)". Scratch story s2 does the same inside `first time`. The Initiative page warns of this for initiative rows; the Exchanges page does not, and the compiler lets it through.
- Final form: e009-glasshouse-nine.story:1047
```chord
  about "log", "climate log", "password":
    phrase priya-hushed when overheard
    phrase priya-asks when not overheard and Priya is not trusting
    phrase priya-asks-again when not overheard and Priya is trusting
    then asks did-i-do-it
```
- Cost: she opens the question every time, trusting or not, and even while Lionel is listening; an extra line "I'll tell you again" to excuse it, and the hush repeated in each answer
- Changed the puzzle: yes, she asks again each time where I meant her to repeat the answer

### F5 — A clause on asking a person is ignored when a topic row matches
- Kind: wrong-silently
- Topic: behavior/topic-tables
- Construct: on the player asking beside define topics
- Found by: writer
- Wanted: While Lionel is in the room Priya will not talk about anything.
- First attempt:
```chord
  on the player asking while Lionel Carrow is in the Laboratory
    refuse priya-hushed
  end on
```
- What happened: It compiled, and she talked freely with Lionel beside her. The row answers first and the clause is only for topics no row takes, so a refusal that `on` gives everywhere else in Chord does nothing here. The guide says this in passing ("A miss falls to the owner's plain `on the player asking` catch-all"), and says of a book's `on the player consulting` that it "is consulted first, as `on the player asking` is for a person", which is the opposite. No warning is given for a clause every one of whose topics is covered.
- Final form: e009-glasshouse-nine.story:1052
```chord
  about "promise", "lionel", "lionel carrow", "sunday", "sunday night":
    raise Priya's pressings by 1
    phrase priya-hushed when overheard
    phrase priya-promised when not overheard and Priya's pressings is at most 1
    phrase priya-breaks when not overheard and Priya's pressings is more than 1
```
- Cost: `when overheard` and `when not overheard` on every line of every row she has
- Changed the puzzle: no

### F6 — A refusal that names the thing prints an empty line under another verb
- Kind: wrong-silently
- Topic: behavior/on-and-after
- Construct: one head for several actions with {the item}
- Found by: writer
- Wanted: One clause for taking, pushing, pulling and turning, and one sentence that names the plant.
- First attempt:
```chord
  on the player taking, pushing, pulling, turning
    refuse clean-ring
  end on

  phrases en-US
    clean-ring:
      I ease {the item} aside. Under it is a clean pale ring in the slate.
```
- What happened: `> take vanda` printed the sentence. `> push vanda` printed nothing at all, not even the sentence with a gap in it. Taking calls its noun `item` and pushing calls it `target`, so the marker has no filling, and the whole line is lost. In scratch story s1 `{the target}` prints under pushing. The guide's page on several actions under one head does not say the marker differs, and the compiler accepts it.
- Final form: e009-glasshouse-nine.story:632
```chord
define trait potted
  on the player taking, pushing, pulling, turning
    refuse clean-ring
  end on

  phrases en-US
    clean-ring:
      I ease the pot aside. Under it is a clean pale ring in the slate, the width of the pot and years old. I ease it back.
end trait

create the slate bench aka bench, slate
```
- Cost: the plant is not named: "I ease the pot aside"
- Changed the puzzle: no

### F7 — A clause that both changes something and says no
- Kind: cannot-be-said
- Topic: behavior/refusals
- Construct: refuse with an effect
- Found by: writer
- Wanted: Any wrong name wipes the terminal clean, and the wording says so.
- First attempt:
```chord
  otherwise
    change the terminal to locked-out
    phrase name-refused
```
- What happened: "Expected `otherwise refuse <phrase-key>`." A refusal changes nothing. With `otherwise refuse name-refused` the game said "NOT IN THAT ORDER, says the screen, and wipes itself clean." and `> examine terminal` still said "One name has been taken." The same thing happens to the queen of the night: TAKE cannot both turn the pot and refuse to lift it, and with `phrase` in place of `refuse` the platform's own "fixed in place" stops the action.
- Final form: e009-glasshouse-nine.story:742
```chord
  otherwise refuse name-unknown
```
- Cost: plants of the garden that are wrong get a row that wipes; a word that is no plant gets "NO SUCH PLANT AT CARROW" and wipes nothing; the pot refuses TAKE and hints at TURN
- Changed the puzzle: yes, a nonsense word no longer clears the names typed so far

### F8 — A state that depends on where it was: the order of two changes
- Kind: said-awkwardly
- Topic: behavior/the-when-suffix
- Construct: change ... when, one after another
- Found by: writer
- Wanted: The third name opens the log if two are already in, and otherwise wipes them.
- First attempt:
```chord
  about "queen of the night", "queen":
    when the terminal is two-names
      change the terminal to unlocked
      phrase log-opens
    otherwise
      change the terminal to locked-out
      phrase name-refused
```
- What happened: I wrote this down as the form I wanted and did not compile it, because the grammar has no two-way branch on a condition. `select on the terminal's state` would need an arm for each of the other states, with the wiping lines repeated in each. So each line carries the condition or its `not`, and each reads the state as the line above left it. In a scratch copy I swapped the two `change` lines. It compiled clean, the screen printed Sunday's log, and the state was wrong: "the terminal is "locked-out", expected "unlocked"". The game could then not be won until the names were typed again. The changes must come last, and in one order. The doze in the Gatehouse has the same trap, with its two changes written backwards so that one nap does not become two.
- Final form: e009-glasshouse-nine.story:733
```chord
  about "queen of the night", "queen":
    phrase log-opens when the terminal is two-names
    phrase name-refused when the terminal is not two-names
    award opened-the-log when the terminal is two-names
    change the terminal to locked-out when the terminal is not two-names
    change the terminal to unlocked when the terminal is two-names
```
- Cost: five conditions where there is one question, and an order that must not be touched
- Changed the puzzle: no

### F9 — A machine nobody can ask about
- Kind: said-awkwardly
- Topic: flow/state-machines
- Construct: reading a machine's state in a condition
- Found by: writer
- Wanted: The rerun of Sunday night is a machine with two states, and the chart describes itself from it.
- First attempt:
```chord
  phrase detail while the retrial is proved:
    Sunday's line runs dead level, and so does the one I have just made.
```
- What happened: "analysis.unknown-entity: No entity named `retrial`." and "`proved` is not a state or a known trait — did you mean `proper`?" No condition can read which state a machine is in. So its only work here is to move another state, on the chart, which the button's own clause could have moved in one line.
- Final form: e009-glasshouse-nine.story:617
```chord
define machine the retrial
  role button is the green button
  starts waiting

  state waiting
    when pushing the button while sunday-night: proved

  state proved, terminal
    on enter
      change the chart to worthless
    end on
end machine

## The bench. Three of the four plants have never been moved.
```
- Cost: a second state on the chart that copies the machine's, and the named condition `sunday-night` in the button and again in the machine
- Changed the puzzle: no

### F10 — What a person is like changes nothing
- Kind: said-awkwardly
- Topic: characters-and-conversation/personality-and-temperament
- Construct: personality, temperament, feels, never, honor, makes mood
- Found by: writer
- Wanted: Lionel is proud, quick to anger and will not lose face before Priya; Priya is honest and holds to a promise; and it shows in what they do.
- First attempt:
```chord
  a person, proper, very vain, impulsive
  temperament desire over honor
  honor before Priya
```
- What happened: All of it compiles and none of it shows. I took every such line out of a copy of the story (personality words, `temperament`, `feels`, `knows`, `never`, `burdened by`, `honor before`, `makes mood`, and every starting mood made `calm`) and ran all 177 cards of the play script. The output was the same to the letter. Everything these people do comes from `states:`, topic rows, goals, two actions of my own (praising, insulting) and a counter. No page of the guide says which of these lines, in which circumstances, a player would notice.
- Final form: e009-glasshouse-nine.story:965
```chord
create Lionel Carrow aka lionel
  a person, proper, very vain, impulsive, guilty, proud
  pronouns he
  in the Founder's Lodge
  mood content
  temperament desire over honor
  honor before Priya
  carries the founder's key
  states, reversible: expansive, preening, affronted

  Silver hair, a good jumper, and one hand always on the furniture, as if it might be taken from him.
```
- Cost: about fifteen lines that, in this play script, describe the characters to a reader of the source and to nobody else
- Changed the puzzle: no

### F11 — Priya's conscience
- Kind: said-awkwardly
- Topic: characters-and-conversation/conscience
- Construct: burdened by
- Found by: writer
- Known: K11
- First attempt:
```chord
  burdened by the-deletion
...
    phrase priya-breaks when Priya is breaking
    phrase priya-promised when Priya is not breaking
```
- Final form: e009-glasshouse-nine.story:1052
```chord
  about "promise", "lionel", "lionel carrow", "sunday", "sunday night":
    raise Priya's pressings by 1
    phrase priya-hushed when overheard
    phrase priya-promised when not overheard and Priya's pressings is at most 1
    phrase priya-breaks when not overheard and Priya's pressings is more than 1
```

### F12 — Dr Sato's mood wears off
- Kind: wrong-silently
- Topic: characters-and-conversation/mood
- Construct: change mood to
- Found by: writer
- Known: K2
- First attempt:
```chord
    change mood to content
...
  when Dr Imre Sato is content:
    beat "He turns his chair to face me."
```
- Final form: e009-glasshouse-nine.story:906
```chord
define manner for Dr Imre Sato
  when Dr Imre Sato is guarded:
    beat "He looks at my boots and not at me."
    beat "He squares the edge of a book to the edge of the table."
  when Dr Imre Sato is thawed:
    beat "He turns his chair to face me."
    beat "He almost smiles, and it goes."
end manner
```

### F13 — Bea goes back to the middle and never to the start
- Kind: wrong-silently
- Topic: characters-and-conversation/goals
- Construct: patrol route through a room twice
- Found by: writer
- Wanted: Bea walks round from the Fern House to the Palm House to the Arid House and begins again.
- First attempt:
```chord
  a person, proper, patrol with route [the Fern House, the Palm House, the Arid House]
```
- What happened: She did the first round and then never went to the Fern House again. In sixty turns in the Palm House I saw "Bea Nolan enters from the east." and "Bea Nolan leaves to the east." over and over. The way from the Arid House to the Fern House goes through the Palm House, and it seems that passing through a room on the route counts as stopping there, so the round starts again from that room.
- Final form: e009-glasshouse-nine.story:927
```chord
create Bea Nolan aka bea
  a person, proper, generous, remorseful, blameless, patrol with route [the Fern House, the Palm House, the Arid House, the Palm House] and wait-turns 5 and announces-movement true
  pronouns she
  in the Fern House
  mood anxious
  knows the-misters, witnessed, certain
```
- Cost: the Palm House is written in the route twice, which a reader would take for a mistake
- Changed the puzzle: no

### F14 — Where the words for a patrol are kept
- Kind: diagnostic-misled
- Topic: characters-and-conversation
- Construct: patrol fields
- Found by: writer
- Wanted: Bea stays a while in each house, and I see her come in and go out.
- First attempt:
```chord
patrol with route [the Fern House, the Palm House, the Arid House] and pause 5
```
- What happened: None of the pages on people or conversation mentions a pace or a way to announce her. I wrote my own lines first (`when Bea Nolan moves`, and `after Bea Nolan going` copied into three rooms). Then a wrong guess, `pause 5`, brought the answer: "`pause` is not a `patrol` field — known fields: route, loop, wait-turns, can-move, announces-movement, allowed-rooms, forbidden-rooms." It is a good message, and it is the only place I had met those words. `announces-movement true` prints "Bea Nolan enters from the north.", so the silence of K18 does not hold for a patrol. A person moved by a goal has no such word.
- Final form: e009-glasshouse-nine.story:928
```chord
  a person, proper, generous, remorseful, blameless, patrol with route [the Fern House, the Palm House, the Arid House, the Palm House] and wait-turns 5 and announces-movement true
```
- Cost: none in the end; four clauses and two phrases of mine were thrown away
- Changed the puzzle: no

### F15 — A person's own `on going` says nothing
- Kind: wrong-silently
- Topic: behavior/on-and-after
- Construct: bare on going in a person's block
- Found by: writer
- Wanted: When Bea or Lionel leaves the room I am in, a line says so, and it is written once, on the person.
- First attempt:
```chord
  on going
    phrase bea-leaves when Bea Nolan is here
  end on
```
- What happened: It compiled and never printed. Scratch story s3: with an acting statement (`Lee goes north`) `phrase` in Lee's own `on going` is lost, while `refuse` in Max's own `on going` stops him and prints. `after Lee going` in the room's block prints. For a patrol the person's own clause prints nothing, and the room's clause does.
- Final form: e009-glasshouse-nine.story:188
```chord
  after Lionel Carrow going
    phrase lionel-goes-out
  end after
```
- Cost: the line sits on the Founder's Lodge and not on Lionel; for every room he passes through it would have to be copied
- Changed the puzzle: no

### F16 — Lionel calls on Priya from time to time
- Kind: said-awkwardly
- Topic: characters-and-conversation/goals
- Construct: repeating a goal
- Found by: writer
- Wanted: Now and then Lionel walks to the laboratory, leans on Priya for a few minutes, and goes home.
- First attempt:
```chord
  goal lean-on-priya, medium, now and then
    seek Priya
    act lionel-leans
    move to the Founder's Lodge
  end goal
```
- What happened: "Expected `, <priority>` on the goal header (critical, high, medium, low)." Without the last words, a goal with no `active when` starts on turn 1, and he had left home before I could get there. A goal with one runs again only after its condition has been seen false for a turn: in scratch story s2, making it true again straight after he got home did nothing, and two turns later it worked. The guide does not say whether a finished goal can run again. Lionel already has a `states:` list for his temper, so the fact that he is out visiting had nowhere to live on him.
- Final form: e009-glasshouse-nine.story:982
```chord
  on every turn while lodge-lit and one chance in 14
    change the story to lodge-empty
  end on

  when Lionel Carrow moves
    change the story to lodge-lit when Lionel Carrow is in the Founder's Lodge
  end when

  goal lean-on-priya, medium
    active when lodge-empty
    seek Priya
    act lionel-leans
    act lionel-lingers
    act lionel-lingers
    act lionel-straightens
    move to the Founder's Lodge
  end goal
```
- Cost: two states on the whole story, `lodge-lit` and `lodge-empty`, only to start one man walking; a clause to set each; and a repeated `act` step to make him stay
- Changed the puzzle: no

### F17 — The influence is felt by whoever walks in
- Kind: said-awkwardly
- Topic: characters-and-conversation/influence-and-face-acts
- Construct: influence, passive, room: phrase on witnessed
- Found by: writer
- Wanted: When Lionel comes into the room Priya stops moving.
- First attempt:
```chord
  influence founders-weight, passive, room
    phrase lionel-looms on witnessed
  end influence
...
    Lionel rests a hand on the back of Priya's chair, and she stops moving.
```
- What happened: I walked into the Founder's Lodge, where Priya has never been, and the game printed the line about her chair. The line is for anyone the influence reaches, me included, and nothing in it can say who that is. Nor is there any condition such as `while Priya is under the founder's weight`, so her silence in his company had to be asked of the room he is in.
- Final form: e009-glasshouse-nine.story:1187
```chord
  lionel-looms:
    Lionel comes one step nearer than he needs to. People stand up straight for Lionel, and dislike themselves for it.
```
- Cost: the sentence is about people in general, and Priya's obedience is a separate named condition, `overheard`
- Changed the puzzle: no

### F18 — Rooms that belong to "Glasshouse Nine"
- Kind: diagnostic-misled
- Topic: world/regions
- Construct: in a region whose name has no article
- Found by: writer
- Wanted: A region called Glasshouse Nine, and four rooms in it.
- First attempt:
```chord
create the Vestibule
  a room
  in Glasshouse Nine
```
- What happened: "analysis.trait-not-declared: Trait `in glasshouse nine` is not declared (`define trait in glasshouse nine`) and is not a v1 adjective." It offers to have me define a trait called "in glasshouse nine". A second message says to write `in the Glasshouse Nine`, which works and is not English. A container called `Dr Voss's coat` failed the same way: `in Dr Voss's coat`.
- Final form: e009-glasshouse-nine.story:331
```chord
create the Vestibule
  a room
  in the Glasshouse Nine
```
- Cost: a wrong "the" in four places, and the coat renamed "the wet coat"
- Changed the puzzle: no

### F19 — The vents are closed
- Kind: said-awkwardly
- Topic: behavior/conditions
- Construct: are with a plural name
- Found by: writer
- Wanted: Conditions about a plural thing in plain English.
- First attempt:
```chord
define condition sunday-night: the hour clock is ten and the vents are closed and the mister dial is full
```
- What happened: "Unknown predicate `are` — expected is, is a, is in, has, holds, wears, feels, knows, remembers, or can see/reach/hear." The thing is declared `plural`, and the compiler insists on that word, and then its sentences must be written as if it were singular.
- Final form: e009-glasshouse-nine.story:461
```chord
define condition sunday-night: the hour clock is ten and the vents is closed and the mister dial is full
```
- Cost: three lines that read as bad grammar
- Changed the puzzle: no

### F20 — The compiler suggests the word I wrote
- Kind: diagnostic-misled
- Topic: world/scores-live-on-owners
- Construct: award of another owner's score
- Found by: writer
- Wanted: The terminal owns the points for opening the log, and typing the last name awards them.
- First attempt:
```chord
create the terminal
  score opened-the-log worth 20
...
define action typing
    award opened-the-log when the terminal is two-names
```
- What happened: "`opened-the-log` is not a declared score of this owner or the story — did you mean `opened-the-log`?" The rule is sound and the suggestion is my own word back again. It does not say that the score is on the terminal, or that there is no way to award it from here.
- Final form: e009-glasshouse-nine.story:718
```chord
define action typing
  grammar
    type the word
  the word is a topic
  score opened-the-log worth 20
```
- Cost: the points for the log are on the verb, while the other four are on the thing found
- Changed the puzzle: no

### F21 — Two things he may be shown
- Kind: said-awkwardly
- Topic: behavior/on-and-after
- Construct: the other noun on the head, for two nouns
- Found by: writer
- Wanted: Dr Sato thaws when I show him the press, or the sheet that was in it.
- First attempt:
```chord
  on the player showing the flower press, showing the pressed sheet
```
- What happened: "Expected one action word after the comma, not `showing the pressed sheet`. List the actions with commas: `showing, showing, the, pressed, sheet`." The advice is nonsense if followed. There is no `or` for the other noun.
- Final form: e009-glasshouse-nine.story:894
```chord
  on the player showing the flower press
    phrase sato-thaws when Dr Imre Sato is guarded
    phrase sato-again when Dr Imre Sato is thawed
    change Dr Imre Sato to thawed
  end on

  on the player showing the pressed sheet
    phrase sato-thaws when Dr Imre Sato is guarded
    phrase sato-again when Dr Imre Sato is thawed
    change Dr Imre Sato to thawed
  end on
```
- Cost: the same four-line clause twice
- Changed the puzzle: no

### F22 — Tamsin does not have the flask
- Kind: diagnostic-misled
- Topic: behavior/conditions
- Construct: negated has
- Found by: writer
- Wanted: A line for when she has it and a line for when she does not.
- First attempt:
```chord
    phrase tamsin-gave when Tamsin does not have the flask
```
- What happened: "Expected a predicate (is, has, holds, wears) after the subject." It does not say that the `not` goes in front of the whole condition. `not Tamsin has the flask` is what works.
- Final form: e009-glasshouse-nine.story:1098
```chord
    phrase tamsin-gave when not Tamsin has the flask
```
- Cost: one line that nobody would say aloud
- Changed the puzzle: no

### F23 — The sounds of the four parts
- Kind: wrong-silently
- Topic: world/regions
- Construct: phrase in a region's every turn
- Found by: writer
- Known: K8
- First attempt:
```chord
create the Grounds
  a region

  on every turn while one chance in 9
    phrase grounds-sound
  end on
```
- Final form: e009-glasshouse-nine.story:5
```chord
  on every turn while the player is in the Grounds and one chance in 9
    phrase grounds-sound
  end on
```

### F24 — What I am carrying
- Kind: platform-defect
- Topic: world/creating-things
- Construct: inventory list
- Found by: writer
- Known: K10
- First attempt:
```chord
create the guard keys aka key ring, my keys, keys
  a thing, plural
```
- Final form: e009-glasshouse-nine.story:798
```chord
create the guard keys aka key ring, my keys, keys
  a thing, plural
```

### F25 — I take the torch, and "You take the torch"
- Kind: cannot-be-said
- Topic: world/the-player-role
- Construct: first-person narration
- Found by: writer
- Wanted: The whole story is told by Nell Harker: "I take the torch."
- First attempt:
```chord
create Harker
  a person, proper
  playable, narrated in the first person
```
- What happened: "Trait `narrated in the first person` is not declared (`define trait narrated in the first person`) and is not a v1 adjective." My prose says "I" and the platform's says "you", often in one turn. The three that jar most: "You give the flask to Bea Nolan." directly above "Bea holds the flask in both hands and drinks"; "(first taking the pressed sheet) You take the pressed sheet from the flower press." above Dr Sato's speech; and at the end, "You have achieved a perfect score of 100 points!"
- Final form: e009-glasshouse-nine.story:809
```chord
create Harker
  a person, proper
  playable
  starts in the Gatehouse
  carries the guard keys
```
- Cost: two narrators in one story; left as it is
- Changed the puzzle: no

### F26 — A grue in the cloakroom
- Kind: platform-defect
- Topic: world/states
- Construct: the line for entering a dark room
- Found by: writer
- Wanted: Going down to an unlit cloakroom in a present-day murder story reads like the rest of it.
- First attempt:
```chord
create the Cloakroom
  a room, dark
```
- What happened: The platform's own line for it is "It is pitch dark. You are likely to be eaten by a grue." It is a joke from one particular old game, and every story gets it that does not know to replace it. `override message` did replace it cleanly.
- Final form: e009-glasshouse-nine.story:1268
```chord
override message going-too-dark
  It is pitch dark down here. The bulb has been dead since spring.
end override
```
- Cost: one override
- Changed the puzzle: no

### F27 — A finding that needs something learned first
- Kind: read-well
- Topic: characters-and-conversation/memory
- Construct: the player has examined
- Final form: e009-glasshouse-nine.story:508
```chord
    phrase sheet-flowers when not the player has examined the brass plate
    phrase sheet-hour when the player has examined the brass plate
    change the pressed sheet to timed when the player has examined the brass plate
    award read-the-hour when the pressed sheet is timed
```

### F28 — Names typed at a terminal
- Kind: read-well
- Topic: vocabulary/define-action
- Construct: about rows in an action with a topic slot
- Final form: e009-glasshouse-nine.story:718
```chord
define action typing
  grammar
    type the word
  the word is a topic
  score opened-the-log worth 20
  the player must be in the Records Office: no-keyboard
  refuse when the terminal is unlocked: log-already-open
  about "fan palm", "palm":
    change the terminal to one-name
    phrase name-taken
```

### F29 — Violet light in the dark
- Kind: read-well
- Topic: behavior/conditions
- Construct: define condition over two lights
- Final form: e009-glasshouse-nine.story:462
```chord
define condition violet-only: the ultraviolet lamp is lit and the torch is not lit
```

### F30 — Misters heard through the glass door
- Kind: read-well
- Topic: world/sound-music-and-images
- Construct: heard and heard from afar with an audible exit
- Final form: e009-glasshouse-nine.story:67
```chord
define sound mister-roar
  heard: The misters roar, and I am wet to the skin.
  heard from afar: Through the glass I can hear the misters running.
end sound
```

### F31 — The night, by the flowers
- Kind: read-well
- Topic: flow/sequences
- Construct: define sequence at turn
- Final form: e009-glasshouse-nine.story:819
```chord
define sequence the-night
  at turn 140
    phrase goats-beard-opens when the player is in the Flower Clock and the flower bed is night-blooming
    change the flower bed to small-hours when the flower bed is night-blooming
  at turn 230
    phrase daylilies-open when the player is in the Flower Clock and the flower bed is small-hours
    change the flower bed to daybreak when the flower bed is small-hours
  at turn 300
    lose taken-at-six
end sequence
```

### F32 — Greeting the dead
- Kind: read-well
- Topic: flow/ordinal-blocks
- Construct: first time and second time in after entering
- Final form: e009-glasshouse-nine.story:380
```chord
      phrase good-evening
    second time
      phrase no-greeting
```

### F33 — Lionel, who laughs until he cannot
- Kind: read-well
- Topic: flow/endings
- Construct: win when a named condition
- Final form: e009-glasshouse-nine.story:846
```chord
    win nine-answered when case-complete
    phrase lionel-laughs when not case-complete
```

### F34 — A door that swings open only in words
- Kind: said-awkwardly
- Topic: world/doors
- Construct: change a door to open for a moment
- Found by: writer
- Wanted: The green button swings the outer door open and shut, and the needle answers to the door.
- First attempt:
```chord
  on the player pushing
    change the glass door to open
    phrase needle-dips when not sunday-night
    change the glass door to closed
```
- What happened: I did not compile this, so it is a drift from the intent and not a failure of Chord. The outer door of the Vestibule is not a door in the story, since the player always walks through it freely, and nothing in the model links a door to a needle. The intent says the door opens; the code only says so in prose.
- Final form: e009-glasshouse-nine.story:600
```chord
    phrase needle-dips when not sunday-night
    phrase needle-holds when sunday-night
```
- Cost: the door is described and does not exist
- Changed the puzzle: no

### F35 — Most of the flower bed stands still
- Kind: said-awkwardly
- Topic: flow/sequences
- Construct: a thing with a state for each hour
- Found by: writer
- Wanted: The flowers of the Flower Clock open and close by the hour as the night passes.
- First attempt:
```chord
  states: night-blooming, small-hours, daybreak
```
- What happened: It works as written, and it is less than I meant: two changes in the night, at three and at five, and no flower closes. Each further hour would need a state, a detail line, a step in the sequence with its guard, and an arm of the doze, since dozing and waiting both move the same clock.
- Final form: e009-glasshouse-nine.story:481
```chord
create the flower bed aka bed, flowers, wedges, primrose, moonflower, phlox, daylilies
  a thing, singular, scenery
  in the Flower Clock
  states: night-blooming, small-hours, daybreak

  Each wedge has its flower and its hour.

  phrase detail while the flower bed is night-blooming:
    The primroses, the moonflowers and the phlox are wide open. The goat's-beard is shut, so it is not yet three.
  phrase detail while the flower bed is small-hours:
    The goat's-beard is open, pale as a struck match. It is past three, and the daylilies are still shut.
  phrase detail while the flower bed is daybreak:
    The daylilies are open. It is past five, and six is coming.

create the flower press aka press, boards
  a container, singular of flower presses, openable, starts closed
```
- Cost: an hour is written in four places
- Changed the puzzle: yes, only the goat's-beard and the daylilies are seen to open

### F36 — A second TALK TO gets "doesn't respond"
- Kind: platform-defect
- Topic: characters-and-conversation/greetings
- Construct: define greetings, on return
- Found by: reader
- Wanted: Each person says one thing when I first speak to them and another whenever I speak to them again.
- First attempt: the lines as they stand in the finished story
```chord
define greetings for Lionel Carrow
  first time: phrase lionel-hello
  on return: phrase lionel-nods
end greetings
```
- What happened: Scratch copy, only the play script changed. `> talk to lionel` prints his greeting. `> talk to lionel` straight after it prints "Lionel Carrow doesn't respond.", and so does a third. The line written for `on return` came only after `> goodbye`. If I ask him about something first and then type `talk to lionel`, he "doesn't respond" even the first time. Talking twice is the most ordinary thing a player does, and the platform tells them that a person who has just spoken is silent.
- Final form: e009-glasshouse-nine.story:1064
```chord
define greetings for Lionel Carrow
  first time: phrase lionel-hello
  on return: phrase lionel-nods
end greetings
```
- Cost: five `on return` lines that are not heard until the talk has first been ended
- Changed the puzzle: no

### F37 — A question with no answer is answered with hello
- Kind: wrong-silently
- Topic: behavior/topic-tables
- Construct: a topic no row takes, on a person with greetings
- Found by: reader
- Wanted: A person asked about something they have no row for says that they do not know.
- First attempt: the line the intent suggests is only the rows themselves; nothing in the story says what a miss should do
```chord
define topics for Lionel Carrow
  about "key", "founder's key":
```
- What happened: The guide says "A miss falls to the owner's plain `on the player asking` catch-all if it has one", and does not say what happens without one. Scratch copy, only the play script changed: `> ask lionel about bea`, as the first words to him, prints "Harker," says Lionel. "Still at your post. Good." `> ask sato about bea` prints "Yes?" says Dr Sato. With Bea moved to the kitchen, `> ask bea about lionel` prints "Oh," says Bea. "Oh, hello, Nell. Mind the wet." Later in the same talk a miss prints the platform's "Lionel Carrow says, "I don't know anything about that."", which is the same sentence for all five people and in nobody's voice. No turn of the play script asks about a missing topic, and nothing warns that these people have no catch-all.
- Final form: e009-glasshouse-nine.story:1002
```chord
define topics for Lionel Carrow
  about "key", "founder's key":
    phrase lionel-key when Lionel Carrow is preening
```
- Cost: none in the code; the player's question seems to have been misheard
- Changed the puzzle: no

### F38 — Priya never calls after me
- Kind: wrong-silently
- Topic: characters-and-conversation/exchanges
- Construct: on leaving in an exchange
- Found by: reader
- Wanted: If I walk out without answering her, Priya says so.
- First attempt: the lines as they stand in the finished story, which are the shape on the guide page
```chord
  on leaving:
    phrase priya-calls-after
    leave
```
- What happened: Scratch copy, only the play script changed: `> ask priya about log`, then `> south`. The game prints the corridor and nothing else, then or on the next turn. `> goodbye` prints only "You say goodbye to Priya." Taking `leave` out of the row changed nothing. The guide says an act row "fires when the player does something instead of replying". Close to K12, which is `on silence`; here the walking away of K14 did not spend the question, because asking about the log opens it again.
- Final form: e009-glasshouse-nine.story:1041
```chord
  on leaving:
    phrase priya-calls-after
    leave
```
- Cost: a row and a phrase that no player will ever see
- Changed the puzzle: no

### F39 — Dr Voss is a coat
- Kind: cannot-be-said
- Topic: world/people
- Construct: a dead person
- Found by: reader
- Wanted: Dr Ada Voss lies dead in the Cool Aisle, and the small key is in the pocket of the coat she is wearing.
- First attempt: the line the intent suggests, compiled in a scratch copy
```chord
create Dr Ada Voss aka dr voss, ada voss, voss, body, wound
  a person, proper, scenery
  pronouns she
  in the Cool Aisle
  wears the wet coat
```
- What happened: It compiles. Then `> ask voss about lionel` prints "Dr Ada Voss says, "I don't know anything about that."", `> talk to voss` prints "Dr Ada Voss doesn't respond.", and `> search coat` prints "You can't see any such thing." though `> x coat` had just described it. No page of the guide says how a person who is already dead is written. So in the finished story she is a coat with her names as other words for it, and the room introduces the victim's body with "In the wet coat you see a notebook and a small brass key."
- Final form: e009-glasshouse-nine.story:780
```chord
create the wet coat aka coat, dr voss, ada voss, dr ada voss, voss, body, wound, pocket
  a container, singular, scenery
  in the Cool Aisle
```
- Cost: the murdered woman does not exist in the code, and her description hangs on a garment
- Changed the puzzle: no

### F40 — Each finding is kept twice
- Kind: said-awkwardly
- Topic: world/scores-live-on-owners
- Construct: asking whether a score has been awarded
- Found by: reader
- Wanted: Five findings are worth points once each, and when I have all five I can accuse Lionel.
- First attempt: the line the intent suggests, compiled in a scratch copy
```chord
define condition case-complete: the player has read-the-hour and ...
```
- What happened: "[analysis.unknown-entity] No entity named `read-the-hour`." Every finding is a `score` with a name, paid once, and no condition can ask whether it has been paid. So each finding also has a pair of states, and the pair on the jacket, `plain-cloth, glowing`, does nothing else. The jacket stays `glowing` for good when the torch is on and the cuff looks plain.
- Final form: e009-glasshouse-nine.story:464
```chord
define condition case-complete: the pressed sheet is timed and the chart is worthless and the queen of the night is shifted and the terminal is unlocked and the dinner jacket is glowing
```
- Cost: five lists of states beside five scores, and an `award` and a `change` side by side for every finding
- Changed the puzzle: no

### F41 — A doze that moves the flowers and not the night
- Kind: two-ways
- Topic: flow/sequences
- Construct: at turn beside when ... becomes, for time that can jump
- Found by: reader
- Wanted: The night passes as I act, and sleeping at my desk spends hours of it.
- First attempt: the finished story's own form, a step at each fixed turn, with the doze changing the same states by hand
```chord
  at turn 230
    phrase daylilies-open when the player is in the Flower Clock and the flower bed is small-hours
    change the flower bed to daybreak when the flower bed is small-hours
  at turn 300
    lose taken-at-six
```
- What happened: Scratch copy: `> sleep` twice brings "it is past five" on turn 3, and the police then come only at turn 300, after 297 more turns. A fixed turn cannot be brought nearer. The form that fits is on the sequences page, `when <name> becomes <state>`, though the page never says that `N turns later` may follow it, or that this is the one to use when time can jump. In another scratch copy, with short counts, this worked as meant after a doze, and needed none of the `when the flower bed is ...` guards on the phrases:
```chord
define sequence after-three
  when the flower bed becomes small-hours
    phrase goats-beard-opens when the player is in the Flower Clock
  5 turns later
    phrase daylilies-open when the player is in the Flower Clock
    change the flower bed to daybreak when the flower bed is small-hours
  4 turns later
    lose taken-at-six
end sequence
```
- Final form: e009-glasshouse-nine.story:819
```chord
define sequence the-night
  at turn 140
    phrase goats-beard-opens when the player is in the Flower Clock and the flower bed is night-blooming
    change the flower bed to small-hours when the flower bed is night-blooming
  at turn 230
    phrase daylilies-open when the player is in the Flower Clock and the flower bed is small-hours
    change the flower bed to daybreak when the flower bed is small-hours
  at turn 300
    lose taken-at-six
end sequence
```
- Cost: a guard on each step so that it does not repeat what the doze did, and an hour from five to six that can last most of the game
- Changed the puzzle: yes, a doze costs the player nothing unless they doze three times

### F42 — Asking about tea and asking for tea
- Kind: two-ways
- Topic: behavior/on-and-after
- Construct: asking about a thing beside asking_for
- Found by: reader
- Wanted: Tamsin gives me the flask if I ask about tea.
- First attempt: the line the intent suggests, which is one row in her topics
```chord
  about "tea", "flask":
    phrase tamsin-gives
    move the flask to the player
```
- What happened: `ask tamsin about tea` and `ask tamsin for tea` are two actions, so the gift is written twice, in two blocks and in two styles. `asking_for`, with an underscore, is the only gerund in the story spelled as no English word is. The second copy, on the flask, names no person and so answers for all of them. Scratch copy, with Bea moved to the kitchen: `> give flask to bea`, then `> ask bea for flask`, prints "Take the flask," says Tamsin. "It's sweet, for shock. Give it to somebody who's had one." The guide has the better form, `on the player asking_for the flask` in the person's block, but nothing warns that the clause on the thing fires whoever is asked.
- Final form: e009-glasshouse-nine.story:1108
```chord
  on the player asking_for
    phrase tamsin-gives
    move the flask to the player
  end on
```
- Cost: the gift is written twice, and Tamsin speaks from rooms she is not in
- Changed the puzzle: no

### F43 — Four people marked blameless
- Kind: said-awkwardly
- Topic: vocabulary/define-action
- Construct: a default answer for every person but one
- Found by: reader
- Wanted: If I accuse anybody but Lionel, I have named an innocent person, and the story ends badly.
- First attempt: the line the intent suggests, compiled in a scratch copy
```chord
define action accusing
  grammar
    accuse the suspect
  the suspect must be visible
  lose wrong-name when the suspect is a person and the suspect is not Lionel Carrow
  otherwise refuse not-a-suspect
```
- What happened: "[analysis.slot-identity-test] `the suspect is not the Lionel Carrow` asks which thing the player named. A response that belongs to one thing is written on that thing". `lose wrong-name when the suspect is a person and not the suspect is a guilty` compiles and ends the story for Tamsin, but then `> accuse desk` prints nothing at all: with a statement in the action's body, the `otherwise refuse` below it is never reached, and nothing says so. So innocence is a trait of its own, and each innocent person has to be given it by hand.
- Final form: e009-glasshouse-nine.story:838
```chord
define trait blameless
  on the player accusing
    lose wrong-name
  end on
end trait
```
- Cost: a trait that means only "not Lionel", and the word on four people; a fifth person without it could be accused and the game would say "That did not kill anybody"
- Changed the puzzle: no

### F44 — A trait for one man's temper
- Kind: said-awkwardly
- Topic: vocabulary/define-trait
- Construct: on a story's own action in a person's block
- Found by: reader
- Wanted: If I praise Lionel he preens, if I insult him he shuts up, and if I accuse him he laughs.
- First attempt: the line the intent suggests, compiled in a scratch copy
```chord
create Lionel Carrow aka lionel
...
  on the player praising
    phrase lionel-preens
    change Lionel Carrow to preening
  end on
```
- What happened: "[analysis.story-action-on-clause] `on the player praising` in `Lionel Carrow`'s block would never run: `praising` is this story's own action, and it runs a thing's `after` clauses and the `on` clauses of its traits, never a thing's own `on` clause." The message is clear and says what to do. The rule is the awkward part: `on the player showing` may stand in Dr Sato's block, and `on the player praising` may not stand in Lionel's.
- Final form: e009-glasshouse-nine.story:869
```chord
define trait proud
  on the player praising
    phrase lionel-preens
    change it to preening
  end on

  on the player insulting
    phrase lionel-offended
    change it to affronted
  end on
end trait
```
- Cost: two traits, `proud` and `guilty`, that only one person will ever have, a hundred lines from him; and `proud` uses the states `preening` and `affronted`, which only Lionel declares
- Changed the puzzle: no

### F45 — "There's nothing written on the brass plate"
- Kind: cannot-be-said
- Topic: characters-and-conversation/memory
- Construct: has read
- Found by: reader
- Wanted: I must read the plate before I can read the sheet.
- First attempt: the line the intent suggests, compiled in a scratch copy
```chord
    phrase sheet-hour when the player has read the brass plate
```
- What happened: "[analysis.unknown-entity] No entity named `read the brass plate`." There is `has examined` and no `has read`, so the plate's words had to be its description. The plate is then not `readable`, and in the finished story `> read brass plate` prints "There's nothing written on the brass plate." straight after `> examine brass plate` has printed seven lines of it. Making it `readable with text` as well would mean the same words twice, and reading them still could not be asked about.
- Final form: e009-glasshouse-nine.story:508
```chord
    phrase sheet-flowers when not the player has examined the brass plate
    phrase sheet-hour when the player has examined the brass plate
    change the pressed sheet to timed when the player has examined the brass plate
```
- Cost: a player who types the natural verb is told a falsehood about the clue the first puzzle rests on
- Changed the puzzle: yes, the plate must be examined, and reading it does nothing

### F46 — Lionel comes home in silence
- Kind: wrong-silently
- Topic: characters-and-conversation/goals
- Construct: another person arriving
- Found by: reader
- Known: K18
- First attempt: the lines as they stand; on the winning line's last wait in the Lodge the only sign that he has come in is the influence sentence, "Lionel comes one step nearer than he needs to."
```chord
    move to the Founder's Lodge
```
- Final form: e009-glasshouse-nine.story:977
```chord
  influence founders-weight, passive, room
    makes mood fearful
    phrase lionel-looms on witnessed
  end influence
```

### F47 — Every name of a person, again in each table
- Kind: said-awkwardly
- Topic: behavior/topic-tables
- Construct: about a person who is not in the room
- Found by: reader
- Known: K4
- First attempt: the line the intent suggests; the compile log shows quoted words from the start
```chord
  about Lionel Carrow: phrase sato-on-lionel
```
- Final form: e009-glasshouse-nine.story:922
```chord
  about "lionel", "lionel carrow", "carrow": phrase sato-on-lionel
```

### F48 — I ask Lionel for his key and am told I have mine
- Kind: platform-defect
- Topic: behavior/on-and-after
- Construct: asking for a thing whose name I also carry
- Found by: reader
- Wanted: `ask lionel for key` is about the founder's key, which he carries.
- First attempt: the lines as they stand in the finished story
```chord
  carries the founder's key
```
- What happened: Scratch copy, only the play script changed. `> ask lionel for key` prints "You already have the guard keys." In Dr Sato's cottage `> ask sato for key` prints "Which do you mean: the guard keys or the small brass key?", and both of those are in my own pocket. ASK FOR looks first among the things I am holding, which are the only things it can never sensibly mean.
- Final form: e009-glasshouse-nine.story:972
```chord
  carries the founder's key
```
- Cost: none in the code; the request is misread
- Changed the puzzle: no
