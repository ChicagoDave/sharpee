# Friction log: Zugzwang

### F1 — Teodor will not speak until his move is made
- Kind: wrong-silently
- Topic: behavior/topic-tables
- Construct: on the player asking, for a person with a topic table
- Found by: writer
- Wanted: While it is his move Teodor says nothing to anyone, whatever he is asked.
- First attempt:
```chord
  on the player asking, telling, talking while Teodor Vas is thinking
    refuse teodor-will-not-speak
  end on
```
- What happened: It compiled, and `ask vas about tea` answered in full, "Lemon, no sugar. Every round since the war. The whole world knows it." Smallest case, scratch story: a person with `on the player asking while Ann is busy` / `refuse ann-busy` and one row `about "tea"`. `ask ann about tea` prints TEA; `ask ann about coffee`, which no row covers, prints BUSY. The topic-tables page does say the clause is a catch-all for a miss. But the same words on a thing are a gate on every action, and there is no way to close a whole table. The clause stays for the misses and for `talk to`, and the refusal is written again in every row, so a row added later will leak.
- Final form: e010-snowbound-chess-club.story:852
```chord
  on the player asking, telling, talking while Teodor Vas is thinking
    refuse teodor-will-not-speak
  end on

  about "roth", "casimir roth", "casimir":
    refuse when Teodor Vas is thinking: teodor-will-not-speak
    phrase teodor-on-roth
```
- Cost: the same refusal five times
- Changed the puzzle: no

### F2 — The character lines that change nothing
- Kind: wrong-silently
- Topic: characters-and-conversation/personality-and-temperament
- Construct: personality words, temperament, never lies, feels, knows
- Found by: writer
- Wanted: Ilse is vain and cunning and wants to win more than she wants to be honourable; Teodor is honest and stubborn and never lies; Lena is devoted to her father. I meant these to show in how they speak and what they do.
- First attempt:
```chord
  a person, proper, very vain, cunning, guilty, unthreatened
  temperament desire over honor
  knows the-poisoning, witnessed, certain
```
- What happened: No message, and nothing in the game. In a scratch copy I took out every such line (`very vain, cunning`, `honest, stubborn`, `curious`, two `temperament` lines, `never lies`, `knows the-poisoning`, `feels devoted to Casimir Roth`), and ran the whole play script on both. The 1036 lines of output are identical. The guide says "Neither generates behavior on its own", but it also says personality "colors how a line is delivered". Nothing tells the author that no clause, row or goal in the story reads the line.
- Final form: e010-snowbound-chess-club.story:794
```chord
  a person, proper, very vain, cunning, guilty, unthreatened
  mood calm
  temperament desire over honor
  knows the-poisoning, witnessed, certain
```
- Cost: everything the characters do is written in states, a counter and topic rows beside these lines
- Changed the puzzle: no

### F3 — Led through the vaults, one square at a time
- Kind: wrong-silently
- Topic: flow/select-on-a-value
- Construct: select on the player's location
- Found by: writer
- Wanted: `follow scoresheet` moves you from the square you are on to the next square on the sheet.
- First attempt:
```chord
    select on the player's location
      when Vault d1
        move the player to Vault d2
      when Vault d2
        move the player to Vault e2
```
- What happened: It compiled. In the vaults the command printed nothing at all, on every square, and the player stayed at d1. No arm matches a room. The same in a scratch story: `select on the player's location` with `when Hall` and `when Den` ran neither arm in the Hall. The guide says "The value after `on` is any value expression".
- Final form: e010-snowbound-chess-club.story:77
```chord
    phrase walk-ends when the player is in Vault f5
    move the player to Vault f5 when the player is in Vault f4
    move the player to Vault f4 when the player is in Vault e3
    move the player to Vault e3 when the player is in Vault e2
    move the player to Vault e2 when the player is in Vault d2
    move the player to Vault d2 when the player is in Vault d1
```
- Cost: the walk has to be written backwards, because each line sees the move made by the line above it
- Changed the puzzle: no

### F4 — A door with a number on it
- Kind: diagnostic-misled
- Topic: behavior/conditions
- Construct: a number in a name
- Found by: writer
- Wanted: The rooms on the corridor are called by their numbers, as in any hotel.
- First attempt:
```chord
    refuse when door 21 is unlocked: guest-has-bolted
```
- What happened: `create door 21` compiles, `through door 23` works on an exit, and the player can type `listen to door 21`. In a condition the name cannot be read: "[parse.predicate] Expected a predicate (is, has, holds, wears) after the subject." and "[analysis.ambiguous-reference] `door` is ambiguous — it could be `door 21` or `door 22` or `door 23`. Use the full name, or rename an alias." I had used the full name. A claims file refuses `door 23 is unlocked` the same way: "Unexpected `23 is unlocked` after the condition." Because of it the ticking-door puzzle is judged by the player's place and not by the door. The way round was a trait, where the door is `it`.
- Final form: e010-snowbound-chess-club.story:577
```chord
define trait occupied
  on the player opening
    refuse when it is unlocked: guest-has-bolted
  end on
end trait
```
- Cost: a trait that exists so that a door need not be named
- Changed the puzzle: no

### F5 — Nobody can say "in Room 23"
- Kind: said-awkwardly
- Topic: world/creating-things
- Construct: placement of a thing in a place whose name takes no article
- Found by: writer
- Wanted: The washstand is in Room 23, the letter is in Vault f5, the photograph is in Roth's Room, the tea glass is on board one.
- First attempt:
```chord
create the letter aka envelope
  a thing, singular
  in Vault f5
```
- What happened: "[analysis.trait-not-declared] Trait `in vault f5` is not declared (`define trait in vault f5`) and is not a v1 adjective." For `on board one` it was "[analysis.head-actor] `on board one` — `board` cannot act; a head names the player or a character (`a person`): `on the player one`." Neither says that the article is what is missing. In a condition, on an exit and in a `move` the same names want no article, so the story says `move the player to Vault f5` and `in the Vault f5`. The dead man's room had to be renamed, since "in the Roth's Room" is not English, and board one became "the first board".
- Final form: e010-snowbound-chess-club.story:781
```chord
  in the Vault f5
```
- Cost: two renamed places, and lines that are not English
- Changed the puzzle: no

### F6 — A wrong turning in the vaults
- Kind: said-awkwardly
- Topic: world/exits-and-blocked-exits
- Construct: every other direction leads to
- Found by: writer
- Wanted: From any vault, every way but the right one brings you back to the foot of the stair, and says that you lost count of the arches.
- First attempt:
```chord
  any other direction to the Foot of the Stair: lose-count
```
- What happened: "[analysis.trait-not-declared] Trait `any other direction to the den` is not declared" (scratch story, with its own room name). No form names the directions that are left over, and an exit cannot speak as you take it. Each vault lists its four or five wrong ways one by one. They lead to a room that does not exist in the hotel, whose description is the message and which moves you on at once.
- Final form: e010-snowbound-chess-club.story:770
```chord
create Among the Arches
  a room

  You turn, and turn again, and lose count of the arches. When you stop you are at the bottom of the kitchen stair.

  after the player entering
    move the player to Vault d1
  end after
```
- Cost: a false room and twenty-four written exits
- Changed the puzzle: no

### F7 — The lost arches print another room's heading
- Kind: platform-defect
- Topic: world/exits-and-blocked-exits
- Construct: move the player in after the player entering, with a room name line
- Found by: writer
- Wanted: After a wrong turning the player reads "Among the Arches", the text, and then the vault they come out in.
- First attempt:
```chord
  after the player entering
    move the player to Vault d1
  end after
```
- What happened: Both headings are the second room's: "The Foot of the Stair / You turn, and turn again, and lose count of the arches. ... / The Foot of the Stair / A square vault with an arch in every wall". Smallest case, scratch story: a Den whose `after the player entering` moves the player to the Hall prints "Den" and then "Hall". Add `room name while Ann is busy:` / `The Named Hall` to the Hall, and it prints "The Named Hall / The den text. / The Named Hall / A hall." So the conditional heading of the room you end in is put on the room you passed through.
- Final form: e010-snowbound-chess-club.story:775
```chord
  after the player entering
    move the player to Vault d1
  end after
```
- Cost: a wrong heading on every wrong turning
- Changed the puzzle: no

### F8 — The apologies cost you ten minutes
- Kind: said-awkwardly
- Topic: flow/sequences
- Construct: move a sequence or a clock forward
- Found by: writer
- Wanted: The gong sounds at five and at a quarter to six, the round starts at six, and waking a guest loses ten minutes of that same clock.
- First attempt:
```chord
    skip the evening ahead 10 turns
```
- What happened: "[analysis.act-in-intercept] `skip the evening ahead 10 turns` — a `action` body is not a place where a character acts." (scratch story). `define sequence` counts `at turn N` from the start and nothing can hurry it, and a `define timer` never sees a number. I kept my own clock: a counter lowered on every turn, and one `on every turn while ..., once` for each hour struck. The guide's `when <name> becomes <state>` has no counterpart for a counter that reaches a value.
- Final form: e010-snowbound-chess-club.story:14
```chord
  on every turn
    lower minutes-left by 1
  end on

  on every turn while minutes-left is at most 60, once
    phrase gong-five
  end on
```
- Cost: a counter and four every-turn clauses in place of one timeline
- Changed the puzzle: no

### F9 — The watch says how long is left
- Kind: diagnostic-misled
- Topic: world/prose-paragraphs-and-markers
- Construct: a counter's value in a phrase
- Found by: writer
- Wanted: The watch says how many minutes there are to six.
- First attempt:
```chord
    phrase watch-face with left = minutes-left

  watch-face:
    It is {left} minutes to six.
```
- What happened: "[analysis.unbound-marker] `{left}` in phrase `watch-face` is not a declared phrase." The page on markers says that inside a phrase spoken `with <name> = <value>` a bare marker names "one of the phrase's own parameters", which is what I wrote. A number has to be marked as one, `{number:left}`, and the guide gives that form only in its table for overriding platform messages. The error does not mention it. The same for a slot that holds words, `{verbatim:word}`.
- Final form: e010-snowbound-chess-club.story:257
```chord
    phrase watch-face with left = minutes-left

  watch-face:
    It is {number:left} minutes to six.
```
- Cost: several compiles
- Changed the puzzle: no

### F10 — Accusing her needs the whole case
- Kind: said-awkwardly
- Topic: behavior/requirements
- Construct: a named condition in a requirement
- Found by: writer
- Wanted: Ilse takes you apart unless the case is complete.
- First attempt:
```chord
    refuse when not case-complete: ilse-takes-you-apart
```
- What happened: "[analysis.negated-requirement] State requirements positively — `refuse when not …` is not a form. Write `<subject> must <predicate>: <phrase-key>`". A named condition has no subject. `it must be case-complete: ilse-takes-you-apart` gave "[analysis.unknown-value] `case-complete` is not a state or a known trait." So the positive form cannot take the one thing I had named for it. A second condition that is only the `not` of the first passes without complaint, which says exactly what the rule forbids.
- Final form: e010-snowbound-chess-club.story:37
```chord
define condition case-has-a-hole: not case-complete

    refuse when case-has-a-hole: ilse-takes-you-apart
```
- Cost: a condition named for the lack of another
- Changed the puzzle: no

### F11 — A must line about Teodor
- Kind: diagnostic-misled
- Topic: behavior/requirements
- Construct: a requirement whose subject is a proper name
- Found by: writer
- Wanted: The chess clock can be started only while it is Teodor's move.
- First attempt:
```chord
    Teodor Vas must be thinking: clock-has-done-its-work
```
- What happened: "[parse.unknown-statement] Unknown statement `Teodor` in `on` block." `the safe dial must be released` is accepted in the same place, so the trouble is a subject that starts with a name and not with `the`. In a scratch story `Ann must be busy: ann-busy` fails the same way. The message does not say so. I turned the requirement round into a named condition for the two other states.
- Final form: e010-snowbound-chess-club.story:39
```chord
define condition adjournment-over: Teodor Vas is free or Teodor Vas is warned

    refuse when adjournment-over: clock-has-done-its-work
```
- Cost: a named condition that must be widened if he ever gets another state
- Changed the puzzle: no

### F12 — Read the letter
- Kind: wrong-silently
- Topic: world/kinds-traits-and-settings
- Construct: readable with no text
- Found by: writer
- Wanted: Reading a paper prints what is on it, and that is what its description already says.
- First attempt:
```chord
create the carbon copy aka carbon, carbon scoresheet, copy
  a thing, singular, readable, honest-sheet, square-list
```
- What happened: `read carbon` printed "The carbon copy reads:" and then nothing. The compiler is silent about a `readable` thing with neither `with text` nor a clause on reading. For two frames on a wall I had also written the same clause twice, once for reading and once for examining. Both went away with one line that gives `read` to examining, straight from the extend-action page. It is right for this story, and `readable` came off every paper.
- Final form: e010-snowbound-chess-club.story:220
```chord
extend action examining
  grammar
    read the target
```
- Cost: none once found
- Changed the puzzle: no

### F13 — The nocturne in the last scene
- Kind: said-awkwardly
- Topic: vocabulary/define-phrase
- Construct: a phrase inside a phrase
- Found by: writer
- Wanted: The winning text ends with Lena playing, but only if you were kind to her.
- First attempt:
```chord
  mate:
    ... After a time she lays down her king. {lena-coda}

define phrase lena-coda while Lena Roth is open-hearted
```
- What happened: "[analysis.phrase-in-phrase] `{lena-coda}` in phrase `mate` names another phrase, but a phrase body cannot invoke a phrase". The message is clear and suggests a second `phrase` beside the first. Beside a `win`, a `phrase` before it would print the coda first. It works only because statements after `win` still run, so the last line of the story is written after the story has ended.
- Final form: e010-snowbound-chess-club.story:160
```chord
    win mate
    phrase lena-coda when Lena Roth is open-hearted
```
- Cost: an order of lines that looks like a mistake
- Changed the puzzle: no

### F14 — The arbiter's hands are full
- Kind: cannot-be-said
- Topic: world/people
- Construct: how much the player can carry
- Found by: writer
- Wanted: The arbiter carries all the evidence of the case, a dozen papers and small things.
- First attempt:
```chord
create the arbiter aka me, myself
  a person
  playable
  holds 30
```
- What happened: "[analysis.holds-owner] `holds` bounds what a container, a supporter or a vehicle can hold — `arbiter` is a person." In play, with ten things in hand: "You're carrying too much already." for a one-page agreement the ending needs. The limit is not on the people page and I found no way to set it. The player has to put things down, and no clue says which.
- Final form: e010-snowbound-chess-club.story:263
```chord
  starts in the Playing Hall
  carries the pocket watch
```
- Cost: the winning line leaves four papers behind
- Changed the puzzle: yes, evidence must now be chosen

### F15 — The ten minutes, tested
- Kind: platform-defect
- Topic: tooling/sharpee-test
- Construct: a derived test beside an every-turn counter
- Found by: writer
- Wanted: Waking a guest takes ten minutes off the clock, and a turn takes one.
- First attempt:
```chord
  on the player unlocking
    lower minutes-left by 10
    phrase disturbs-guest
  end on
```
- What happened: The derived test fails: "minutes-left = 110: minutes-left is 109". The clause took ten and the header's `on every turn` took the turn's one. In play the watch goes from 69 to 57 over the two turns, as meant. Accepted for both doors.
- Final form: e010-snowbound-chess-club.story:583
```chord
    lower minutes-left by 10
```
- Cost: two accepted failures
- Changed the puzzle: no

### F16 — Lena holds the carbon copy
- Kind: platform-defect
- Topic: tooling/sharpee-test
- Construct: a derived test for a thing another person carries
- Found by: writer
- Wanted: The sheet cannot be followed before the plan is read.
- First attempt:
```chord
  the sheet must be held
```
- What happened: The derived tests type `follow carbon copy` in the salon while Lena still holds it: "parse failure: Parse failed: SCOPE_VIOLATION". They arrange the plan's state but not the player's holding, though the action says `must be held`. Both refusals work in play. Accepted.
- Final form: e010-snowbound-chess-club.story:70
```chord
  the sheet must be held
```
- Cost: two accepted failures
- Changed the puzzle: no

### F17 — What the examinable lens says the prose says
- Kind: diagnostic-misled
- Topic: tooling/sharpee-test
- Construct: singular and plural findings of the examinable lens
- Found by: writer
- Wanted: A list of the nouns in my prose that a player cannot examine.
- First attempt:
```chord
create Casimir Roth aka body, dead man, grandmaster
```
- What happened: The list is useful, and it is also wrong about my words: "the prose says \"deads\"; add `deads` to aka", "the prose says \"iron saves\"; add `saves` to aka", "the prose says \"concerts\"". The story says "dead man's", "iron safe" and "for concerts" of a dress. The iron safe declares its plural, `singular of iron safes`, and the lens made up another.
- Final form: e010-snowbound-chess-club.story:195
```chord
create Casimir Roth aka body, dead man, grandmaster
```
- Cost: about eighteen lines to read past
- Changed the puzzle: no

### F18 — Two guests, one clause
- Kind: read-well
- Topic: world/per-entity-phrase-overrides
- Construct: a thing's own words for a phrase its trait speaks
- Final form: e010-snowbound-chess-club.story:598
```chord
  phrase disturbs-guest:
    Dr Keel is in the bath. He is slow to anger and slower to finish. It takes ten minutes.
```

### F19 — A dial that starts again
- Kind: said-awkwardly
- Topic: vocabulary/define-action
- Construct: a combination of values given in order
- Found by: writer
- Wanted: The safe opens to h5, d1, g7 in that order, and any other square sends the dial back.
- First attempt:
```chord
  change the dial to first-right when the square is h5 and the dial is at-rest
```
- What happened: Comparing the typed words works once the square is in quotes, `the square is "h5"`, which I found by trying; I saw it on no page I read. What is awkward is "otherwise". A `when` suffix has no other half, so every arm says its condition and then says it again with `not`, for the change and for the words.
- Final form: e010-snowbound-chess-club.story:98
```chord
    when one-set
      change the safe dial to two-set when the square is "d1"
      phrase dial-clicks when the square is "d1"
      change the safe dial to at-rest when not the square is "d1"
      phrase dial-spins-back when not the square is "d1"
```
- Cost: eleven suffixes for three squares
- Changed the puzzle: no

### F20 — The lie weighs on her
- Kind: wrong-silently
- Topic: characters-and-conversation/conscience
- Construct: burdened by
- Found by: writer
- Known: K11
- First attempt:
```chord
  burdened by the-poisoning
    phrase ilse-slips when Ilse Brandt is breaking
```
- Final form: e010-snowbound-chess-club.story:820
```chord
    raise Ilse Brandt's pressure by 1
    phrase ilse-slips when Ilse Brandt's pressure is at least 3
    phrase ilse-on-roth when Ilse Brandt's pressure is less than 3
```

### F21 — Numb, then sad
- Kind: wrong-silently
- Topic: characters-and-conversation/mood
- Construct: change mood to
- Found by: writer
- Known: K2
- First attempt:
```chord
    change mood to sad
```
- Final form: e010-snowbound-chess-club.story:922
```chord
  states, reversible: numb, open-hearted, shut-away
```

### F22 — Mr Okafor's question
- Kind: said-awkwardly
- Topic: characters-and-conversation/exchanges
- Construct: a question left unanswered
- Found by: writer
- Known: K14
- First attempt:
```chord
define exchange a-trade for Mr Okafor
  answer "poison", "poisoned", "murder", "monkshood", "he was poisoned":
```
- Final form: e010-snowbound-chess-club.story:906
```chord
define topics for Mr Okafor
  about "poison", "murder", "monkshood", "roth":
    change Mr Okafor to fed when the tea glass is suspect
    phrase okafor-tells when the tea glass is suspect
    phrase okafor-wants-proof when not the tea glass is suspect
```

### F23 — Okafor ends the talk before you answer
- Kind: wrong-silently
- Topic: characters-and-conversation/conversation-threads
- Construct: conclusion of a thread after then asks
- Found by: writer
- Wanted: He asks how the old man died, waits for the answer, and then says it was a pleasure doing business.
- First attempt:
```chord
  beat:
    phrase okafor-offers
    then asks a-trade
  conclusion:
    phrase okafor-done
```
- What happened: I walked north instead of answering, met him in the salon, and comforted Lena. The game then printed: "A pleasure doing business," says Okafor. Nothing had been traded. The conclusion comes by itself on a later turn whether or not the question was answered, and the threads page shows a beat with a question and a conclusion in just this shape. The conclusion now has a second line for the trade that did not happen.
- Final form: e010-snowbound-chess-club.story:890
```chord
  conclusion:
    phrase okafor-done when Mr Okafor is fed
    phrase okafor-gives-up when Mr Okafor is hungry
```
- Cost: a state that remembers whether he was answered
- Changed the puzzle: no

### F24 — Ilse goes to see to the tea
- Kind: said-awkwardly
- Topic: characters-and-conversation/goals
- Construct: a person seen leaving a room
- Found by: writer
- Known: K18
- First attempt:
```chord
  goal see-to-the-tea, high
    active when minutes-left is at most 30
    move to the Kitchen
```
- Final form: e010-snowbound-chess-club.story:814
```chord
  when Ilse Brandt moves
    phrase ilse-passes when Ilse Brandt is here
  end when
```

### F25 — Two sheets in one hand
- Kind: read-well
- Topic: vocabulary/define-trait
- Construct: is a trait, asked of the second noun
- Final form: e010-snowbound-chess-club.story:52
```chord
define trait brandt-written
  on the player comparing
    the second must be a brandt-written: two-hands
    the player must have the magnifying glass: only-a-suspicion
    change the official scoresheet to matched
    phrase one-hand
  end on
end trait
```

### F26 — Start the clock, and he moves
- Kind: read-well
- Topic: flow/state-machines
- Construct: a machine moved by a standard action
- Final form: e010-snowbound-chess-club.story:361
```chord
  state waiting
    when pushing the timepiece: resumed

  state resumed, terminal
    on enter
      change Teodor Vas to free
      phrase teodor-moves
    end on
```

### F27 — The piano next door
- Kind: read-well
- Topic: world/sound-music-and-images
- Construct: heard from afar, with audible exits
- Final form: e010-snowbound-chess-club.story:969
```chord
define sound one-note
  heard: Lena presses one key and listens until it has quite gone.
  heard from afar: From the salon comes one piano note, the same one as before.
end sound
```

### F28 — A room that names itself once you can read the plan
- Kind: read-well
- Topic: world/exits-and-blocked-exits
- Construct: room name while
- Final form: e010-snowbound-chess-club.story:719
```chord
  room name while the cellar plan is framed:
    A Vault
```

### F29 — Ilse's errand and Okafor's round
- Kind: read-well
- Topic: characters-and-conversation/goals
- Construct: a goal with a place to go and a place to come back to
- Final form: e010-snowbound-chess-club.story:807
```chord
  goal see-to-the-tea, high
    active when minutes-left is at most 30
    move to the Kitchen
    act ilse-at-the-kettle
    move to the Bar
  end goal
```

### F30 — Locking the matched sheets as a claim
- Kind: diagnostic-misled
- Topic: tooling/claims
- Construct: the needs set sharpee claim proposes
- Found by: writer
- Wanted: A claim that the two sheets can be matched, needing the hall, the office, two sheets and a glass.
- First attempt:
```chord
  claim one hand wrote both sheets
    the official scoresheet is matched
```
- What happened: Written by hand with two rooms and three things, it was "HELD ... by line main line at turn 13". `sharpee claim "stop clock" "the official scoresheet is matched" --propose`, on a scratch copy, locked it at the last turn, 89, and proposed 21 rooms, 27 things and 21 verbs, the chess clock, the order card and Ilse Brandt among them. The guide says the set is "trimmed to what the claim can depend on". It also proposes `x` as a verb. The claims stayed in the scratch copy.
- Final form: e010-snowbound-chess-club.story:56
```chord
    change the official scoresheet to matched
```
- Cost: the set must be written by hand
- Changed the puzzle: no

### F31 — What Lena does when you comfort her is not written on Lena
- Kind: said-awkwardly
- Topic: vocabulary/define-trait
- Construct: a person's own clause for a story verb
- Found by: reader
- Wanted: A kind word makes Lena sad and open.
- First attempt:
```chord
  on the player comforting
    change Lena Roth to open-hearted
    phrase lena-comforted
  end on
```
- What happened: First attempt: the line the intent suggests, scratch copy. In Lena's own block it is refused: "[analysis.story-action-on-clause] `on the player comforting` in `Lena Roth`'s block would never run: `comforting` is this story's own action, and it runs a thing's `after` clauses and the `on` clauses of its traits, never a thing's own `on` clause." The message is clear, and the primer says the same. But the clause for `pushing` stands on the clock itself, and the one for `comforting` may not stand on Lena. So `bereaved`, `next-victim`, `guilty` and `square-list` are traits with one wearer each, and what Lena, Teodor and Ilse do at the turning points is eight hundred lines from where they are created.
- Final form: e010-snowbound-chess-club.story:117
```chord
define trait bereaved
  on the player comforting
    change it to open-hearted
    phrase lena-comforted
  end on
end trait
```
- Cost: four traits that each describe one person or thing
- Changed the puzzle: no

### F32 — Accuse anybody else
- Kind: said-awkwardly
- Topic: vocabulary/define-action
- Construct: what an action does when no trait answered
- Found by: reader
- Wanted: If you accuse anybody but Ilse, the game is lost.
- First attempt:
```chord
define action accusing
  grammar
    accuse the suspect
  the suspect must be reachable
  the suspect must be a person: accuse-whom
  lose wrong-mate
```
- What happened: First attempt: the line the intent suggests, scratch copy. It compiled with `guiltless` removed, and accusing Okafor lost the game. But the action's own lines run after a trait's clause as well as in place of one: `accuse ilse` printed the winning text, the coda, and then "You say the name in front of them all. There is an outcry". The only line that means "nobody answered" is `otherwise refuse`, and it can speak but not `lose`. So innocence is a trait put on four people by hand. For warning, `the target must be a person: warn-whom` with `otherwise refuse warned-the-wrong-one` does the whole job, and the trait `unthreatened` and its four wearers could go (scratch copy: `warn ilse`, `warn board` and `warn vas` all answer as they do now).
- Final form: e010-snowbound-chess-club.story:151
```chord
define trait guiltless
  on the player accusing
    lose wrong-mate
  end on
end trait
```
- Cost: two traits, on four people each, that say only "not the special one"; a fifth person would need both
- Changed the puzzle: no

### F33 — Stop and start are the same verb
- Kind: two-ways
- Topic: vocabulary/extend-action
- Construct: stop and start as commands
- Found by: reader
- Wanted: You may stop the dead man's clock, and only you may start Teodor's.
- First attempt:
```chord
extend action pushing
  grammar
    stop the target
    start the target
```
- What happened: First attempt: from the compile log, unchanged since compile 1. Two opposite commands became one, and the clause cannot tell which was typed. In a scratch copy `stop clock` in the Winter Garden starts it: "You press the lever, and Teodor Vas's clock begins to run." Both commands were there already. `define action` with `stop the target` is refused with "`stop :target` is already the standard `switching_off` grammar", but `extend action` took the same words without a sound. With both clocks `switchable`, the dead man's `starts on`, and clauses `on the player switching_off` and `on the player switching_on`, the whole script passes in a scratch copy, the machine hears `switching_on`, and `stop clock` in the garden says "The chess clock is already off." No guide page says that STOP and START belong to switching; `switching_on` appears only as an example of a two-word verb on the on-and-after page.
- Final form: e010-snowbound-chess-club.story:224
```chord
extend action pushing
  grammar
    stop the target
    start the target
```
- Cost: STOP CLOCK solves the puzzle whose answer is START CLOCK
- Changed the puzzle: no

### F34 — The adjournment is kept in two places
- Kind: two-ways
- Topic: flow/state-machines
- Construct: asking what state a machine is in
- Found by: reader
- Wanted: When you start the clock he moves at once and is free to talk; after that the clock has done its work.
- First attempt:
```chord
    refuse when the adjournment is resumed: clock-has-done-its-work
```
- What happened: First attempt: the line the intent suggests, scratch copy. "[analysis.unknown-entity] No entity named `adjournment`." and "`resumed` is not a state or a known trait." Nothing outside a machine can ask where it is, so the machine's one step is copied at once into Teodor's own `thinking, free, warned`, and every condition reads that. The machine then does nothing that two lines in the clock's own clause do not do. With it removed, and `change Teodor Vas to free` and `phrase teodor-moves` in the clause, the output of these turns is the same and the script passes (scratch copy). The page says when to reach for a machine, but not that its state cannot be read.
- Final form: e010-snowbound-chess-club.story:364
```chord
  state resumed, terminal
    on enter
      change Teodor Vas to free
      phrase teodor-moves
    end on
```
- Cost: thirteen lines and a second set of states
- Changed the puzzle: no

### F35 — Once you have read the plan
- Kind: two-ways
- Topic: characters-and-conversation/memory
- Construct: whether the player has examined a thing
- Found by: reader
- Wanted: Once you have read the plan you can follow the scoresheet, and the vaults have their squares for names.
- First attempt:
```chord
  states: unstudied, studied
```
- What happened: First attempt: from the compile log, compile 4. "[analysis.negated-state] `unstudied` names the absence of `studied`, not a condition of cellar plan. Name what it IS when not studied". So the plan is `framed` until it is read, though it hangs in its frame all through the game, and five room names ask whether it is framed. The state only remembers that the player looked, and the game remembers that already. In a scratch copy the states are gone and `define condition plan-unread: not the player has examined the cellar plan` serves the refusal and the five names, with every turn as before. It is on the memory page and not in the primer, which was written for 4.4.0. The message sends the author to a better adjective and never mentions it.
- Final form: e010-snowbound-chess-club.story:438
```chord
  states: framed, studied

  on the player examining
    change the cellar plan to studied
    phrase plan-text
  end on
```
- Cost: a state used only as a flag, with a name that is untrue of the plan
- Changed the puzzle: no

### F36 — You unlock the door 23
- Kind: wrong-silently
- Topic: world/doors
- Construct: an article before a numbered name
- Found by: reader
- Wanted: You unlock door 23.
- First attempt:
```chord
create door 23
  a door, singular, openable, lockable with the pass key, starts locked
```
- What happened: First attempt: from the compile log. "You unlock the door 23 with the pass key." and "You open the door 23." `proper` on the door mends both (scratch copy: "You unlock door 23 with the pass key."). The page on people says `proper` may go on any block. The doors page does not mention it, and nobody thinks of a door as having a proper name. The name was created with no article, as the guide says is "never read for identity".
- Final form: e010-snowbound-chess-club.story:615
```chord
  a door, singular, openable, lockable with the pass key, starts locked
```
- Cost: two sentences that are not English, on the way to the solution
- Changed the puzzle: no

### F37 — Showing Herr Amsler the glass
- Kind: diagnostic-misled
- Topic: behavior/on-and-after
- Construct: a person as the other noun on a clause head
- Found by: reader
- Wanted: Herr Amsler gives you the pass key when you show him the tea glass.
- First attempt:
```chord
  after the player showing Herr Amsler
```
- What happened: First attempt: from the compile log, compile 4. "[analysis.head-actor] `after the player showing Herr Amsler` — `the player showing Herr` is not the player or a character. A head is `after <who acts> <action>`: the actor first, then the action word (here `Amsler`) — e.g. `after the player Amsler`." What is missing is one word, `to`, because the name has no article. The message takes the surname for the verb and offers a line that means nothing. All three clauses on showing failed this way. The rule is in the on-and-after page.
- Final form: e010-snowbound-chess-club.story:245
```chord
  after the player showing to Herr Amsler
```
- Cost: one compile, and a head that needs `to` for a name and not for a thing with `the`
- Changed the puzzle: no

### F38 — The plural of the only safe
- Kind: said-awkwardly
- Topic: world/creating-things
- Construct: the other number of a name
- Found by: reader
- Wanted: There is an iron safe. There is a piano.
- First attempt:
```chord
  a container, singular, scenery, openable, starts closed
```
- What happened: First attempt: from the compile log, compile 4. "[analysis.singular-plural-unsafe-ending] `iron safe`: write `singular of <its plural>` — the rule cannot tell the other form of `safe`." The same for `piano`, `skis` and `arches`. The message is clear, and the page explains it. But the plurals of an only safe and an only piano are nowhere in the story. After that the author wrote them where nothing asked: `singular of official scoresheets` passes as plain `singular`, as `Brandt scoresheet` does ten lines on.
- Final form: e010-snowbound-chess-club.story:506
```chord
  a container, singular of iron safes, scenery, openable, starts closed
```
- Cost: nine lines that name a plural
- Changed the puzzle: no

### F39 — A sheet compared with itself
- Kind: cannot-be-said
- Topic: vocabulary/define-action
- Construct: whether two slots hold the same thing
- Found by: reader
- Wanted: You must hold both sheets and compare them.
- First attempt:
```chord
    refuse when the second is the first: nothing-to-compare
```
- What happened: First attempt: the line the intent suggests, scratch copy. "[analysis.unknown-value] `first` is not a state or a known trait." No form asks whether the two nouns are one. As the story stands, `compare brandt scoresheet with brandt scoresheet`, glass in hand, prints "Under the glass there is no doubt ... she wrote the one that carries Casimir Roth's name" and sets the official scoresheet to matched (scratch copy). The official sheet need not be in the room. The trait clause asks only what sort of thing the second one is.
- Final form: e010-snowbound-chess-club.story:54
```chord
    the second must be a brandt-written: two-hands
```
- Cost: the puzzle can be solved with one sheet
- Changed the puzzle: yes, by accident: one sheet is enough

### F40 — At six he dies, or he does not
- Kind: said-awkwardly
- Topic: flow/endings
- Construct: lines after lose with a when
- Found by: reader
- Known: K17
- First attempt:
```chord
    lose second-game when not Teodor Vas is warned
    phrase round-without-him
```
- Final form: e010-snowbound-chess-club.story:27
```chord
    lose second-game when not Teodor Vas is warned
    phrase round-without-him when Teodor Vas is warned
```
