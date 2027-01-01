# Friction log

### F1 — A lie that weighs on the man who tells it
- Kind: read-well
- Topic: characters-and-conversation/conscience
- Construct: claims tag on a phrase, conscience bands
- Final form: e056-hospital-in-the-church.story:1342
```chord
    phrase dunn-lies when Amos Dunn is hidden and Amos Dunn is clear
    phrase dunn-lies-again when Amos Dunn is hidden and Amos Dunn is burdened
    phrase dunn-breaks-alone when Amos Dunn is hidden and Amos Dunn is breaking
    change Amos Dunn to confessed when Amos Dunn is breaking
```

### F2 — A secret kept, feared for, or sold
- Kind: wrong-silently
- Topic: characters-and-conversation/principles
- Construct: confided secret, what gives it up, temperament, desire over duty
- Found by: writer
- Wanted: Three people hold one confided secret. Duty keeps it in one, fear for a child keeps it in another, and desire gives it up in the third.
- First attempt:
```chord
  temperament desire over duty
  never betrays a confidence
  knows secret, told, certain, confided

  goal get-the-pews-back, high
    active when nightfall
    seek the nurse
  end goal
```
- What happened: Desire never gives up a secret. In a scratch story (s07) four people with `temperament desire over duty` and a live goal, one `low`, one `medium` and two `critical`, all answered "I don't know anything about that.", like the one with the goal and no temperament. Fear gives it up, and never keeps it: with `fear over duty` an anxious man told at the first asking (s04), and with no temperament a calm one told on the third turn of watching a child attacked (s35). Affection for the asker gives it up too: `feels devoted to the nurse` was enough (s03). So fear, which was to keep Hester silent, had to be what makes her speak.
- Final form: e056-hospital-in-the-church.story:667
```chord
  temperament frightened while dreading
  temperament steadied while assured
  never betrays a confidence
  knows secret, told, certain, confided
```
- Cost: The minister gives the secret up from fear, not from wanting his pews. Hester keeps it by principle, and tells when the provost has her son by the arm.
- Changed the puzzle: no

### F3 — A fevered man who sees a ship
- Kind: wrong-silently
- Topic: characters-and-conversation/feelings-and-knowledge
- Construct: define profile, cognitive-profile (L205)
- Found by: writer
- Wanted: In his fever he takes the church for a ship, and answers as if it were one. When it breaks he is himself.
- First attempt:
```chord
define profile fevered
  perception augmented
  belief-formation resistant
  coherence fragmented
  lucidity episodic
  self-model uncertain
end profile

  cognitive-profile fevered while Corporal Rudd is feverish
```
- What happened: `while` is refused: "`cognitive-profile while …` is not supported — fluctuation is the runtime's (the `lucidity` dimension), not a condition." Without `while` it compiles and changes nothing. Scratch stories `profile-with` and `profile-without` differ only in `cognitive-profile unquiet` and play 89 cards (attacks witnessed, news passed on, `make … know`, a taking, lies, a confided secret, moods, silences, an influence, a goal): the output is the same to the letter. So it was for each dimension on its own, in nine more runs, and for four profiles in a second story with greetings, a conversation, an exchange and a fading memory (s22). There is no condition to read it by either: `is lucid`, `is hallucinating` and `is fragmented` are each "not a state of abel or a known trait". The smallest pair is `profile-small-with` and `profile-small-without`. In the finished story, taking the line out changes no turn. What the player sees of the fever is written by hand on two states.
- Final form: e056-hospital-in-the-church.story:536
```chord
  cognitive-profile fevered
  thinks the place is ship, certain, hallucinated
```
- Cost: Two states on Rudd, and a `when` on every line he says. Not shown.
- Changed the puzzle: no

### F4 — News that arrives without the player
- Kind: read-well
- Topic: characters-and-conversation/feelings-and-knowledge
- Construct: spreads, knows as a condition
- Final form: e056-hospital-in-the-church.story:1452
```chord
    phrase poole-has-heard when Reverend Poole knows the-ambulances
    phrase poole-fears when not Reverend Poole knows the-ambulances
```

### F5 — Whom she protects
- Kind: wrong-silently
- Topic: characters-and-conversation/principles
- Construct: protects, except to protect (half of L206)
- Found by: writer
- Wanted: She tells the secret because the boy she protects is in danger.
- First attempt:
```chord
  never betrays a confidence, except to protect Josiah
  protects Josiah
```
- What happened: `never betrays a confidence` works: take it out and she tells at the first asking. `protects` and `except to protect` do nothing that shows. Fourteen scratch runs of one woman watching a child attacked every turn, asked each turn (s35; `protects-with` and `protects-without` are kept): with the principle alone she keeps, keeps, then tells; with `protects` added, with `except to protect`, with both, and with `feels devoted to` the child, she keeps, keeps, then tells, on the same turn. Attack anyone at all in front of her and she would tell. It looks right in play, because the only one ever hurt there is her son.
- Final form: e056-hospital-in-the-church.story:834
```chord
  never betrays a confidence, except to protect Josiah
  protects Josiah
```
- Cost: The player cannot tell protecting from being frightened.
- Changed the puzzle: no

### F6 — The nun gossips
- Kind: wrong-silently
- Topic: characters-and-conversation/principles
- Construct: never betrays a confidence beside spreads, confided
- Found by: writer
- Wanted: Someone who never betrays a confidence does not pass it on.
- First attempt:
```chord
  never betrays a confidence
  knows coat, told, certain, confided
  spreads coat to anyone
```
- What happened: Scratch story s37: asked for it, she says "I don't know anything about that." Meanwhile she has told the man beside her, who two turns later says "I know it." The principle and the word `confided` hold only against the player's question. It is the same for a wide `spreads to anyone` line written for harmless talk.
- Final form: e056-hospital-in-the-church.story:458
```chord
  code the-rule
  temperament duty over fear and duty over desire
  knows secret, told, certain, confided
```
- Cost: The people who keep the secret have no `spreads` line, or `spreads nothing`.
- Changed the puzzle: no

### F7 — The keeper of a secret says she knows nothing
- Kind: said-awkwardly
- Topic: characters-and-conversation/principles
- Construct: what is said when a confided secret is withheld
- Found by: writer
- Wanted: Sister Agathe refuses in her own words, and names the rule of her order.
- First attempt:
```chord
  about "secret":
    phrase agathe-tells
    phrase agathe-keeps-the-rule when Sister Agathe keeps secret
```
- What happened: When a principle holds, the whole row is passed over and the platform's line is printed: "Sister Agathe says, \"I don't know anything about that.\"" That is a lie, from a nun. In a scratch story (s16) a second `phrase` in the row, `second time`, `on the player asking` beside the row, and `after the player asking` all printed nothing. Only `refuse when` in the row speaks, and it needs a condition of its own for something the platform has already decided, so it would speak just the same with the principle taken out.
- Final form: e056-hospital-in-the-church.story:1545
```chord
override message asking-unknown-topic
  {capitalize the target} {verb:gives target} a small shake of the head, and that is all the answer you get.
end override
```
- Cost: One line had to serve for everybody who does not know and everybody who will not say. Her refusal names no rule; the player must ask about the rule separately, on another row.
- Changed the puzzle: no

### F8 — What a man believes cannot be asked, or changed
- Kind: cannot-be-said
- Topic: characters-and-conversation/feelings-and-knowledge
- Construct: thinks as a condition, changing a belief
- Found by: writer
- Wanted: Hale accuses Maddox because he believes the fire was set, and stops when he no longer believes it.
- First attempt:
```chord
    phrase hale-accuses when Corporal Hale thinks the brushfire is set
```
- What happened: "No entity named `Corporal Hale thinks the brushfire`." and "`set` is not a state or a known trait — did you mean `lit`?" `knows` is a condition and `thinks` is not, and `make … know` has no fellow for a belief. A `thinks` line shows only through a phrase with `claims`: a man who says what he does not think is lying, and it weighs on him. Taking out Hale's line, or Rudd's, changes no turn. Taking out Dunn's stops him ever breaking, so a belief is seen to work there.
- Final form: e056-hospital-in-the-church.story:207
```chord
  states: bitter, persuaded
  thinks the brushfire is set, certain, told
```
- Cost: A state that says again what the belief beside it says.
- Changed the puzzle: no

### F9 — Story tests that arrange a conscience as a state
- Kind: platform-defect
- Topic: tooling/sharpee-test
- Construct: derived tests for a row on a conscience band and a declared state
- Found by: writer
- Wanted: The row that waits on `hidden` and `clear` is tested as it is written.
- First attempt:
```chord
    phrase dunn-lies when Amos Dunn is hidden and Amos Dunn is clear
```
- What happened: The three derived tests fail: "`dunn-lies` was not emitted", with "arranged":["amos-dunn is hidden","amos-dunn is hidden","amos-dunn is clear"]. The band seems to be written over the declared state, so that `hidden` is no longer true. Writing the first row as `is not burdened and is not breaking` makes its test pass. In real play all three rows answer, as the cards first-lie, second-lie and breaks-alone show.
- Final form: e056-hospital-in-the-church.story:1342
```chord
    phrase dunn-lies when Amos Dunn is hidden and Amos Dunn is clear
    phrase dunn-lies-again when Amos Dunn is hidden and Amos Dunn is burdened
    phrase dunn-breaks-alone when Amos Dunn is hidden and Amos Dunn is breaking
```
- Cost: Three failures accepted in the puzzles file.
- Changed the puzzle: no

### F10 — A lie told outside a topic row
- Kind: wrong-silently
- Topic: characters-and-conversation/conscience
- Construct: claims, phrase in an on clause
- Found by: writer
- Wanted: Accused to his face, he swears to the false name, and that weighs on him like the other times.
- First attempt:
```chord
  on the player accusing
    phrase dunn-swears
```
- What happened: Accused five times running, he says the false name five times, and the first ASK DUNN ABOUT NAME after it still gets the easy lie: "He says it to the rafters, pat, like a boy saying his verse." The same words in a topic row would have broken him by then. `claims` counts only where the line is an answer in a conversation, and nothing says so.
- Final form: e056-hospital-in-the-church.story:1323
```chord
define phrase dunn-swears, claims the name is dunn
  "It's Dunn. It's on the paper, ain't it? Amos Dunn." You have nothing in your hand to say otherwise, and he sees that you have not.
end phrase
```
- Cost: The strongest lie he tells is the only one that costs him nothing.
- Changed the puzzle: no

### F11 — The burden he starts with
- Kind: wrong-silently
- Topic: characters-and-conversation/conscience
- Construct: burdened by
- Found by: writer
- Known: K11
- First attempt:
```chord
  burdened by secret
```
- Final form: e056-hospital-in-the-church.story:506
```chord
  burdened by secret
```

### F12 — Remorse
- Kind: read-well
- Topic: characters-and-conversation/personality-and-temperament
- Construct: very remorseful
- Final form: e056-hospital-in-the-church.story:499
```chord
  a person, proper, very remorseful, accusable, patient with cup the pewter cup
```

### F13 — A man who is frightened until he has heard the news
- Kind: read-well
- Topic: characters-and-conversation/personality-and-temperament
- Construct: temperament while a state
- Final form: e056-hospital-in-the-church.story:667
```chord
  temperament frightened while dreading
  temperament steadied while assured
```

### F14 — Calm for one turn
- Kind: wrong-silently
- Topic: characters-and-conversation/mood
- Construct: change mood
- Found by: writer
- Known: K2
- First attempt:
```chord
    change mood to calm
```
- Final form: e056-hospital-in-the-church.story:691
```chord
    change Reverend Poole to assured
    change mood to calm
```

### F15 — An influence that will not stop
- Kind: cannot-be-said
- Topic: characters-and-conversation/influence-and-face-acts
- Construct: influence with a condition
- Found by: writer
- Wanted: He reproaches everybody who comes near him about the pews, until he has heard that the church will stand.
- First attempt:
```chord
    phrase poole-reproach on witnessed when Reverend Poole is dreading
```
- What happened: "Expected `on witnessed`, `on resisted`, or `on expired` after the phrase key." On the head line, `while dreading` is "Unexpected trailing text in the `influence` header: `while`." There is no way to turn an influence off, or to vary what it says.
- Final form: e056-hospital-in-the-church.story:680
```chord
  influence reproach, passive, proximity
    makes mood anxious
    phrase poole-reproach on witnessed
  end influence
```
- Cost: He says the same sentence on every visit, after he has been comforted and after he has lent the cloth. It reads badly.
- Changed the puzzle: no

### F16 — Giving way to him or standing against him
- Kind: said-awkwardly
- Topic: characters-and-conversation/influence-and-face-acts
- Construct: resists chosen in play, face-acts done by the player
- Found by: writer
- Wanted: The player decides whether his shaming works. Flattery and insult are a gain or a loss of face.
- First attempt:
```chord
create the nurse
  resists reproach while small-hours
```
- What happened: "Unexpected trailing text in the `resists` line: `while`." `resists` is fixed for the whole story, and the six face-acts (`accepts insult`, `backs down`) can be named in `define honor` but no line makes one happen. The choice became a yes-or-no question, and the insult a counter and three new verbs.
- Final form: e056-hospital-in-the-church.story:1296
```chord
define trait face-keeping
  on the player flattering
    lower Reverend Poole's offence by 1
    phrase poole-flattered
  end on

  on the player insulting
    raise Reverend Poole's offence by 1
    phrase poole-insulted
  end on

  on the player apologizing
    set Reverend Poole's offence to 0
    phrase poole-forgives
  end on
end trait

## What they say
```
- Cost: A counter, a trait with one owner and three `define action` blocks.
- Changed the puzzle: no

### F17 — A patrol that never comes home
- Kind: wrong-silently
- Topic: characters-and-conversation/feelings-and-knowledge
- Construct: patrol with route, first and last rooms not joined
- Found by: writer
- Wanted: Finch hears the news from the surgeon as he passes through.
- First attempt:
```chord
  a person, proper, patrol with route [the Chancel, the Nave, the Porch, the Churchyard] and wait-turns 1
```
- What happened: The news never arrived. A patrol does not walk back from the last room of its route to the first when no exit joins them: he goes up and down at the far end for good, and nothing is said about it. In scratch story s33 (Nave, Yard, Barn) he never sees the Nave again; in s34, with the way back written out, he goes round. Here he left the surgeon's room before the news came, and never went back to hear it, and the only sign was a minister who had not heard forty turns later.
- Final form: e056-hospital-in-the-church.story:324
```chord
  a person, proper, patrol with route [the Chancel, the Nave, the Porch, the Churchyard, the Porch, the Nave] and wait-turns 3
```
- Cost: The way back is written out room by room.
- Changed the puzzle: no

### F18 — Every cup that is wrong
- Kind: read-well
- Topic: flow/each-blocks
- Construct: each over an open condition with state tests
- Final form: e056-hospital-in-the-church.story:100
```chord
define condition wrong-cup: (it is a whole-owed and it is not whole-dosed) or (it is a half-owed and it is not half-dosed) or (it is a none-owed and it is not undosed)
```

### F19 — The cup that belongs to a man
- Kind: cannot-be-said
- Topic: world/kinds-traits-and-settings
- Construct: reading a state through a trait's entity field
- Found by: writer
- Wanted: The dose goes in the man's own cup, unless there is some in it already.
- First attempt:
```chord
  on the player halving
    refuse when its cup is half-dosed: cup-has-some
    change its cup to half-dosed
```
- What happened: `change its cup to half-dosed` works. To ask is an error: "`half-dosed` is not a state or a known trait." A field's state can be written and not read.
- Final form: e056-hospital-in-the-church.story:110
```chord
  on the player halving
    change its cup to half-dosed
    lower halves by 1
    phrase half-measured
  end on
```
- Cost: A man can be dosed twice, and the refusal was dropped. The count at the end catches it.
- Changed the puzzle: no

### F20 — Is she here
- Kind: two-ways
- Topic: behavior/requirements
- Construct: refuse when not, is not, and must with a proper name
- Found by: writer
- Wanted: Only Sister Agathe may check the doses, so she has to be in the room.
- First attempt:
```chord
  Sister Agathe must be here: agathe-must-count
```
- What happened: "Unknown statement `Sister` in `action` block." A `must` line cannot begin with a proper name. `refuse when not Sister Agathe is here` is refused: "State requirements positively — `refuse when not …` is not a form." `refuse when Sister Agathe is not here` means the same and compiles. The message sends the author to `must`, which is the one that cannot be written.
- Final form: e056-hospital-in-the-church.story:163
```chord
  refuse when Sister Agathe is not here: agathe-must-count
```
- Cost: Three tries for one requirement.
- Changed the puzzle: no

### F21 — A room whose name has no article
- Kind: diagnostic-misled
- Topic: world/placing-and-wearing
- Construct: in a proper-named room
- Found by: writer
- Wanted: The fences stand in Church Lane.
- First attempt:
```chord
  in Church Lane
```
- What happened: "Trait `in church lane` is not declared (`define trait in church lane`) and is not a v1 adjective." The line has to say `in the Church Lane`, and `in the Beyond the Wall`. Exits take the name without an article. The message says to declare a trait.
- Final form: e056-hospital-in-the-church.story:735
```chord
  in the Beyond the Wall
```
- Cost: Placement lines that nobody would say aloud.
- Changed the puzzle: no

### F22 — Something to read
- Kind: platform-defect
- Topic: world/kinds-traits-and-settings
- Construct: readable
- Found by: writer
- Wanted: The player reads the slate and gets what is written on it.
- First attempt:
```chord
create the slate
  a thing, singular, scenery, readable
  in the Chancel

  In Pell's chalk: MORPHIA, 3 POWDERS.
```
- What happened: READ SLATE prints "The slate reads:" and then nothing. EXAMINE prints the description. It was so for every `readable` thing in scratch story s36. No line gives a readable thing its words.
- Final form: e056-hospital-in-the-church.story:286
```chord
  on the player examining, reading
    phrase slate-text
  end on
```
- Cost: A clause and a phrase for each thing with writing on it, and `readable` has no use.
- Changed the puzzle: no

### F23 — Under his own name
- Kind: cannot-be-said
- Topic: world/people
- Construct: a person's name changing
- Found by: writer
- Wanted: Once he has said who he is, the story calls him Jesse Laird.
- First attempt:
```chord
  name while confessed:
    Jesse Laird
```
- What happened: "Conditional composition isn't supported for `name`". A room may have `room name while`; a person has nothing. To the last the game says "You can see Amos Dunn and Corporal Rudd here.", after he has broken his heart to say otherwise. Both names are `aka` words, so a player can type his true one from the start and be understood.
- Final form: e056-hospital-in-the-church.story:498
```chord
create Amos Dunn aka dunn, private, private dunn, jesse laird, laird, jesse
```
- Cost: The game itself goes on telling the lie. The truth is in the register and the last page.
- Changed the puzzle: no

### F24 — She holds that both armies are alike
- Kind: cannot-be-said
- Topic: characters-and-conversation/principles
- Construct: never with an act of the story's own
- Found by: writer
- Wanted: Pell treats both armies alike, on principle.
- First attempt:
```chord
  never favours a side
```
- What happened: "`favours a side` is not an act category — the vocabulary: betrays a confidence, lies, harms, steals, breaks a promise, abandons, trespasses." The principle is one topic row that nothing else can read.
- Final form: e056-hospital-in-the-church.story:1424
```chord
  about "sides", "favour", "favor", "rebels", "confederates":
    phrase pell-on-sides
```
- Cost: A principle that is only a sentence.
- Changed the puzzle: no

### F25 — Telling is asking
- Kind: said-awkwardly
- Topic: behavior/topic-tables
- Construct: tell and ask share one row
- Found by: writer
- Wanted: Telling Hale about the hands changes his mind. Asking him about them does not.
- First attempt:
```chord
  told about "hands":
    phrase hale-hears
```
- What happened: "Unrecognized line in `define topics`: `told about "hands":` — expected an `about …: <response>` row or `end topics`." TELL HALE ABOUT HANDS and ASK HALE ABOUT HANDS run the same row, so asking him also counts as telling him.
- Final form: e056-hospital-in-the-church.story:1492
```chord
    phrase hale-wont-hear when Corporal Hale is bitter and the wrapped hands is not explained
    phrase hale-hears when Corporal Hale is bitter and the wrapped hands is explained
    phrase hale-at-peace when Corporal Hale is persuaded
    move the scalpel to the player when the wrapped hands is explained and Corporal Hale is bitter
    change Corporal Hale to persuaded when the wrapped hands is explained
```
- Cost: The player can win the argument by asking a question.
- Changed the puzzle: no

### F26 — Handing it to the wrong person
- Kind: cannot-be-said
- Topic: behavior/what-a-clause-can-bind
- Construct: giving anything as the recipient
- Found by: writer
- Wanted: Nobody takes from the player a thing they will need later.
- First attempt:
```chord
  on the player giving anything as the recipient
    refuse not-theirs
```
- What happened: "`recipient` is not a role of `giving` — roles: (none)." A person cannot answer for what is given to them.
- Final form: e056-hospital-in-the-church.story:1134
```chord
define trait needed
  on the player giving
    refuse keep-that
  end on
end trait
```
- Cost: A trait on eight things in place of one clause on the people, and a second one for the tobacco.
- Changed the puzzle: no

### F27 — The room's flag of truce
- Kind: read-well
- Topic: world/exits-and-blocked-exits
- Construct: is blocked while a named condition
- Final form: e056-hospital-in-the-church.story:972
```chord
  south is blocked while not flag-shown: fired-over
```

### F28 — Asking him to go on
- Kind: read-well
- Topic: characters-and-conversation/continuation-prompts
- Construct: define conversation, go on
- Final form: e056-hospital-in-the-church.story:1472
```chord
define conversation the-grievance for Reverend Poole, passive
  about "pews", "grievance"
  beat:
    phrase poole-grievance-one
  beat:
    phrase poole-grievance-two
  beat:
    phrase poole-grievance-three
  conclusion:
    phrase poole-grievance-done
end conversation
```

### F29 — Who they are
- Kind: two-ways
- Topic: vocabulary/define-pronouns
- Construct: define pronouns that repeats they
- Found by: writer
- Wanted: The two diggers are always spoken of together, as they.
- First attempt:
```chord
define pronouns the-pair
  subject they
```
- What happened: A set that repeats `they` compiles beside the standard one, and nothing says that it adds only `themselves`. No line in the story prints a pronoun for them. TALK TO DIGGERS, before they had a clause, printed "The two diggers doesn't respond.", though they are `plural`.
- Final form: e056-hospital-in-the-church.story:47
```chord
define pronouns the-pair
  subject they
  object them
  possessive their
  possessive-pronoun theirs
  reflexive themselves
end pronouns
```
- Cost: Seven lines that do nothing the player can see.
- Changed the puzzle: no

### F30 — Everything that must be right by dawn
- Kind: read-well
- Topic: behavior/conditions
- Construct: define condition over five people and things
- Final form: e056-hospital-in-the-church.story:94
```chord
define condition all-set-right: the morphia packet is shared and Amos Dunn is confessed and Corporal Hale is persuaded and Corporal Rudd is cooled and Elam Tate is answered
```

### F31 — Where the story left the intent
- Kind: said-awkwardly
- Topic: flow/chapters
- Construct: intent kept against the finished story
- Found by: writer
- Wanted: Every sentence of the intent is true of the story.
- First attempt:
```chord
    phrase agathe-keeps-the-rule when Sister Agathe keeps secret
```
- What happened: Five sentences are not. Hester was to be silent from fear and to speak when she had the pass; now she is silent on principle and speaks while the boy is held, before he has it (F2, F5). Poole was to sell the secret for his church; he lets it go because he is afraid, and keeps it once he has heard the news (F2). Agathe was to say which rule she keeps when she refuses (F7). The player's giving way to Poole was to be answered as an influence; it is a question (F16). Taking the scalpel by force was to make Hale worse; it is refused, and nothing changes, because a worse Hale would only have needed a third state with the same way out.
- Final form: e056-hospital-in-the-church.story:1545
```chord
override message asking-unknown-topic
  {capitalize the target} {verb:gives target} a small shake of the head, and that is all the answer you get.
end override
```
- Cost: None of the five changes what the player must do to finish.
- Changed the puzzle: no

### F32 — He must say nothing in order to hear
- Kind: wrong-silently
- Topic: characters-and-conversation/feelings-and-knowledge
- Construct: spreads, the person who receives the news
- Found by: reader
- Wanted: The orderly tells the minister that the church will be left standing, and the minister now knows it.
- First attempt:
```chord
create Reverend Poole aka poole, reverend, minister
  a person, proper, vain, devout, face-keeping
  mood anxious
  knows secret, told, certain, confided
```
- What happened: The first attempt is what the intent suggests; the compile log has no version without the line. In a scratch copy with `spreads nothing` taken off Poole, he never hears: ASK POOLE ABOUT ARMY still prints "They will burn it when they go.", he never lends the cloth, and the story cannot be finished. In a scratch story one gossip stands with two listeners who differ only in that line. The one with `spreads nothing` says "I have heard.", and the one without it says "I have heard nothing." A `spreads` line about something else opens his ears too; `knows`, `feels`, `never` and `temperament` lines do not. Nothing says so when the story compiles, and the guide page on `spreads` does not mention it.
- Final form: e056-hospital-in-the-church.story:671
```chord
  spreads nothing
```
- Cost: A line that says he does not gossip, there only so that he can be told.
- Changed the puzzle: no

### F33 — He says it to the orderly, and the player hears it again
- Kind: wrong-silently
- Topic: characters-and-conversation/influence-and-face-acts
- Construct: influence, on witnessed, who is near
- Found by: reader
- Wanted: He reproaches the player when the player comes up to him.
- First attempt:
```chord
  influence reproach, passive, proximity
    phrase poole-reproach on witnessed
```
- What happened: The first attempt is the line the intent suggests, and it is what the story has. The line is printed whenever anybody comes within reach, and the player reads it as if it were for them. In a scratch copy the player walks up and hears it, then stays there; twelve turns later, with nobody arriving that the player can see, it is printed again: "\"Three days,\" says Reverend Poole as you come up, to the air beside you." Finch is in the room one turn after. In a scratch story with a person on a patrol it comes back at each of his rounds, and with nobody walking about it is said once in 25 turns. `proximity`, `room` and `targeted` print the same. In the played story it follows straight on the player's NO to him about the pews. F15 is about stopping it; this is about whom it is said to.
- Final form: e056-hospital-in-the-church.story:680
```chord
  influence reproach, passive, proximity
    makes mood anxious
    phrase poole-reproach on witnessed
  end influence
```
- Cost: "As you come up" is said to a player who has been standing there.
- Changed the puzzle: no

### F34 — A man who will not defend himself before his accuser
- Kind: wrong-silently
- Topic: characters-and-conversation/influence-and-face-acts
- Construct: honor before, define honor
- Found by: reader
- Wanted: Maddox will not defend himself in front of Hale. It is a matter of pride with him.
- First attempt:
```chord
  honor before Corporal Hale
```
- What happened: The line was in every version up to compile 12, and compile 13 took it out with no entry. Put back in a scratch copy, on Maddox or on Poole, it changes no turn. Scratch stories of 121 turns each (attacks, lies, a confided secret asked for in front of a witness, an influence landing or resisted) are the same to the letter with and without `honor before the nurse`, `honor before anyone`, and `honor gentleman before anyone` over a `define honor gentleman` that names all six face-acts; also beside `temperament honor over fear`, `honor over duty`, `honor over love` and `fear over honor`. The witness never came to know that he `backs down`, `shows fear` or was `caught lying`, though she did learn that he `harms` and `betrays a confidence`. Naming the set is a guess as well: `honor gentleman` is refused with "Expected `before <scope>` in the `honor` line (e.g. `honor before the regiment`)."
- Final form: e056-hospital-in-the-church.story:234
```chord
create Sergeant Maddox aka maddox
  a person, proper, stubborn, patient with cup the horn cup
  pronouns he
  in the Nave
  mood resigned
```
- Cost: The honor half of L207 is not in the story. His silence is a `when` on two topic rows.
- Changed the puzzle: no

### F35 — The words on the slate
- Kind: two-ways
- Topic: behavior/topic-tables
- Construct: readable with text
- Found by: reader
- Wanted: The slate has words on it, in chalk, which look different from the rest.
- First attempt:
```chord
  a thing, singular, scenery, readable with text "In chalk: [slate-chalk:MORPHIA, 3 POWDERS.]{br}Sister counts."
```
- What happened: F22 says that no line gives a readable thing its words. One does: `readable with text "..."`, which the guide shows only in passing, on the page about topic tables. In a scratch copy, plain words in it print after "The slate reads:", and EXAMINE keeps the description. But markup is not read there: the first attempt compiles, and prints "In chalk: [slate-chalk:MORPHIA, 3 POWDERS.]{br}Sister counts." with the brackets and braces showing. The intent wants letters and the register in a different style, so the clause and the phrase are needed after all.
- Final form: e056-hospital-in-the-church.story:286
```chord
  on the player examining, reading
    phrase slate-text
  end on
```
- Cost: A clause and a phrase for each written thing whose words have a style.
- Changed the puzzle: no

### F36 — A trait for every kettle
- Kind: said-awkwardly
- Topic: behavior/what-a-clause-can-bind
- Construct: on clause for a story verb in a thing's own block
- Found by: reader
- Wanted: The kettle says what happens when it is filled, boiled and poured.
- First attempt:
```chord
create the kettle
  a container, singular

  on the player filling
    change the kettle to watered
    phrase kettle-filled
  end on
```
- What happened: The first attempt is the line the intent suggests, tried in a scratch copy: "`on the player filling` in `kettle`'s block would never run: `filling` is this story's own action, and it runs a thing's `after` clauses and the `on` clauses of its traits, never a thing's own `on` clause." The message is clear. The altar cloth answers `raising` and the coat answers `searching` in their own blocks, because those verbs are the platform's.
- Final form: e056-hospital-in-the-church.story:1162
```chord
define trait fillable
  on the player filling
    refuse when the kettle is watered: kettle-has-water
    refuse when the kettle is boiled: kettle-has-boiled
    change the kettle to watered
    phrase kettle-filled
  end on
end trait
```
- Cost: Six traits that only one thing or person ever has: `fillable`, `boilable`, `pourable`, `strainable`, `accusable` and `face-keeping`. What the kettle does is told eight hundred lines from the kettle.
- Changed the puzzle: no

### F37 — Hands nobody has looked at yet
- Kind: said-awkwardly
- Topic: world/kinds-traits-and-settings
- Construct: states, a word for not yet
- Found by: reader
- Wanted: Maddox's hands are unseen until the player looks at them, and the powders are unshared until they are shared.
- First attempt:
```chord
  states: unseen, seen, explained
```
- What happened: Compile 1: "`unseen` names the absence of `seen`, not a condition of wrapped hands. Name what it IS when not seen". `unshared` was refused in the same way. The check looks at the spelling and not the sense: `undosed` passes in this story beside `half-dosed`, and so does `unlooked` beside `seen` in a scratch copy.
- Final form: e056-hospital-in-the-church.story:255
```chord
  states: covered, seen, explained
```
- Cost: The hands are `covered` in the code while the bandages are on them to the last page, and the powders are `undivided` after they have been divided.
- Changed the puzzle: no
