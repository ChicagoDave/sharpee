# The Night Shift: friction log

### F1 — SET does nothing for the rest of the game after an UNDO
- Kind: platform-defect
- Topic: flow/state-machines
- Construct: set a settable thing after undo
- Found by: writer
- Wanted: The mixer's lever goes to the notch the player names, always.
- First attempt:
```chord
create the lever
  a thing, singular, scenery, settable
  states, reversible: forward, middle, reverse
```
- What happened: After one UNDO, SET prints success and changes nothing. Scratch story: `x lever` "A lever. FORWARD." / `wait` / `undo` "Previous turn undone." / `set lever to middle` "You set the lever to middle." / `x lever` "A lever. FORWARD." The same commands without the undo give "MIDDLE." It also happens at the start of every branch of a test tree, which is how I found it. A `change` statement still works after an undo. Without the way round, one UNDO makes this story impossible to finish.
- Final form: oven-and-mixer.chord:165
```chord
  after the player setting to reverse
    change the lever to reverse
  end after
```
- Cost: three clauses, one for each notch, that repeat what `settable` already means
- Changed the puzzle: no

### F2 — A tray that knows it came out of the oven
- Kind: wrong-silently
- Topic: behavior/on-and-after
- Construct: when suffix in an on clause, after the refusals
- Found by: writer
- Wanted: Drawing a batch from the oven marks it baked and leaves the oven empty; picking up a tray anywhere else does neither.
- First attempt:
```chord
  on the player taking
    refuse when it is in the oven and the oven is baking: still-pale
    phrase tray-drawn when it is in the oven
    change it to baked when it is in the oven
    change the oven to cold when it is in the oven
  end on
```
- What happened: Clean compile, and no line under the refusals ran. The game printed only "You take the tray of tins from the oven." and the batch stayed dough. In one `on` clause, a `refuse when` reads the world before the action, and a `when` suffix reads it after. The smallest case (scratch story): a lime in an oven with `phrase in-oven-still when the lime is in the oven` and `phrase in-hand-already when the player has the lime` in its `on the player taking`. `take lime` prints "The lime is in your hand." The guide says "`on` runs before the action commits".
- Final form: oven-and-mixer.chord:13
```chord
  after the player taking
    phrase tray-drawn when just-drawn
    change it to baked when just-drawn
    change the oven to cold when just-drawn
  end after
```
- Cost: the tray cannot say where it came from, so two named conditions work it out: the oven is not cold, and there is nothing in it
- Changed the puzzle: no

### F3 — Benny's subject goes stale
- Kind: wrong-silently
- Topic: characters-and-conversation/topic-recency
- Construct: a topic is fresh, recent or stale
- Found by: writer
- Wanted: Ask Benny the same thing twice in a row and he notices. Leave it a while and he starts again.
- First attempt:
```chord
  about "the thump":
    phrase benny-thump when not asked again
    phrase benny-thump when asked again and the thump is stale
    phrase benny-asked-already when asked again and the thump is not stale
```
- What happened: After 24 turns of waiting he still said "You asked me that just now". The three words never become true of a subject that is only talked about: in a scratch story I asked about tea, waited up to 300 turns, and `tea is fresh`, `tea is recent` and `tea is stale` were all false every time, though `tea was discussed` was true. They become true when the person has a `knows` line for the topic. Then they count from when it was known: fresh on turn 1, recent on turn 3 and stale by turn 9, and asking about it on turn 2 did not make it fresh again. The guide says they tell "when something last came up".
- Final form: benny.chord:56
```chord
    phrase benny-thump when Old Benny's lull is at least 12 and not Old Benny knows thump-tonight
    phrase benny-asked-already when Old Benny's lull is less than 12 and not Old Benny knows thump-tonight
    phrase benny-thump-tonight when Old Benny knows thump-tonight
    set Old Benny's lull to 0
```
- Cost: a counter, a clause that raises it every turn, and a made-up starting value so that the first asking counts as a long time ago. Only one subject has it; each more would need its own
- Changed the puzzle: no

### F4 — Baking takes fifteen minutes
- Kind: said-awkwardly
- Topic: flow/timers
- Construct: a timer that lasts a number of turns
- Found by: writer
- Wanted: A batch is ready fifteen turns after it goes in, and burns twenty turns after that.
- First attempt:
```chord
define timer baking for the oven
  15 turns
end timer

  when baking expires
    change the oven to ready
    phrase oven-bell
  end when
```
- What happened: `[parse.timer-state] Expected a state name (one word), `meanwhile`, or `interrupted one chance in <n>` inside `define timer`.` A timer has one named state for each turn, so this would need thirty-five invented names.
- Final form: e012-death-on-the-night-shift.story:25
```chord
  on every turn while the oven is not cold
    raise the oven's minutes by 1
    phrase oven-bell when the oven is baking and the oven's minutes is at least 15
    change the oven to ready when the oven is baking and the oven's minutes is at least 15
    phrase oven-smell when the oven is ready and the oven's minutes is 30
    raise the oven's burnt by 1 when the oven's minutes is at least 35
    phrase batch-burns when the oven's minutes is at least 35 and the oven's burnt is less than 3
    lose cold-oven when the oven's burnt is at least 3
    change the oven to baking when the oven's minutes is at least 35
    set the oven's minutes to 0 when the oven's minutes is at least 35
  end on
```
- Cost: one clause of ten lines whose order matters: each phrase has to come before the change that makes its own condition false, and `set ... to 0` has to be last. A sequence can say `20 turns later`, and does for the rye (see the entry on that), but it runs once, and an oven is used three times
- Changed the puzzle: no

### F5 — The oven bell is heard all over the building
- Kind: said-awkwardly
- Topic: behavior/what-a-clause-can-bind
- Construct: on every turn on a thing, heard from another room
- Found by: writer
- Wanted: The oven rings its own bell, and the player hears it anywhere.
- First attempt:
```chord
create the oven
  on every turn while the oven is baking
    raise the oven's minutes by 1
    phrase oven-bell when the oven's minutes is 15
  end on
```
- What happened: I did not play this form. The guide says a thing's `on every turn` prints nothing where the player is not, and Benny's clause (the next entry) showed it is so. A clause in the story header is heard everywhere, so the oven's whole life is written there and not in the oven's block.
- Final form: e012-death-on-the-night-shift.story:25
```chord
  on every turn while the oven is not cold
```
- Cost: the most important thing in the story has its behaviour in another file from its description
- Changed the puzzle: no

### F6 — Benny comes into the room
- Kind: wrong-silently
- Topic: behavior/the-statements
- Construct: phrase after a move, in the mover's own on every turn
- Found by: writer
- Wanted: When Benny's round brings him to where the player is, the player sees him come in.
- First attempt:
```chord
create Old Benny
  on every turn while not Old Benny is here
    raise Old Benny's rounds by 1
    move Old Benny to the Canteen when Old Benny's rounds is 6
    phrase benny-comes-in when Old Benny is here
  end on
```
- What happened: He arrived and nothing was printed. Scratch story with only this clause: he is in the room at the next `look`, and "Benny comes in." never appears. The condition is true, but whether the player can see the words seems to be decided by where he stood when the clause began. The same lines in the story header print. This is the way round for K18, and it fails when it is written on the person who moves.
- Final form: e012-death-on-the-night-shift.story:44
```chord
    phrase benny-comes-in when Old Benny is here
```
- Cost: Benny's walk is in the story header and not in Benny's block
- Changed the puzzle: no

### F7 — Benny's round of the building
- Kind: cannot-be-said
- Topic: characters-and-conversation/goals
- Construct: a goal or route that repeats, and stops for a conversation
- Found by: writer
- Wanted: Benny sweeps from the stairs to the canteen to the flour store and round again, all night. If you are talking to him, he stops.
- First attempt:
```chord
  goal rounds, low
    move to the Canteen
    move to the Back Stairs Foot
    move to the Flour Store
    move to the Back Stairs Foot
    repeat
  end goal
```
- What happened: `[parse.goal-step] Unrecognized goal line: `repeat``. Without that line a goal runs once: in a scratch story he went round once and stood still for good. `patrol with route [ … ]` does repeat, but he walked away in the middle of being talked to: `talk to benny` got his whole greeting, and the next command got "You can't see any such thing." A patrol also stops for good, with no message, when two rooms next to each other in the route have no exit between them.
- Final form: e012-death-on-the-night-shift.story:37
```chord
  on every turn while not Old Benny is here
    raise Old Benny's rounds by 1
    move Old Benny to the Canteen when Old Benny's rounds is 6
    move Old Benny to the Back Stairs Foot when Old Benny's rounds is 12
    move Old Benny to the Flour Store when Old Benny's rounds is 18
    move Old Benny to the Back Stairs Foot when Old Benny's rounds is 24
    set Old Benny's rounds to 0 when Old Benny's rounds is 24
```
- Cost: a counter and five numbered lines. He now stands still whenever he has company, which is kinder than what I meant but is not what I meant
- Changed the puzzle: no

### F8 — Two parameters joined with and
- Kind: wrong-silently
- Topic: behavior/the-statements
- Construct: phrase with two values
- Found by: writer
- Wanted: The clock says both the hour and the minutes.
- First attempt:
```chord
    phrase clock-face with hour = the wall clock's hour and minute = the wall clock's minute
```
- What happened: Clean compile, and `x clock` printed an empty line: not the time, and not the clock's description either. `emit` joins its fields with `and`, so this looks right. `phrase` wants `with` a second time. No page I read shows a phrase with two values.
- Final form: ground-floor.chord:136
```chord
    phrase clock-face with hour = the wall clock's hour with minute = the wall clock's minute when the wall clock's minute is at least 1
```
- Cost: several tries to find it, because nothing points at the line
- Changed the puzzle: no

### F9 — What time is it
- Kind: said-awkwardly
- Topic: vocabulary/define-phrase
- Construct: the time of day
- Found by: writer
- Wanted: Every turn is a minute, and the clock says "five past three".
- First attempt:
```chord
    phrase clock-face with time = the time
```
- What happened: There is no clock in the language, and I found no way to read the turn number, though `at turn 40` uses it. A story that keeps time keeps its own. `{number:minute}` prints 5 and not 05, so the clock cannot say 3:05.
- Final form: ground-floor.chord:140
```chord
  on every turn
    raise the wall clock's minute by 1
    raise the wall clock's hour by 1 when the wall clock's minute is 60
    set the wall clock's minute to 0 when the wall clock's minute is 60
  end on
```
- Cost: two counters and a clause, kept in step by hand with a sequence that counts the same night in turns. It says "It is 28 minutes past 2."
- Changed the puzzle: no

### F10 — A sandwich that fills you
- Kind: cannot-be-said
- Topic: flow/hunger
- Construct: food with nutrition
- Found by: writer
- Wanted: The bacon sandwich puts an end to the hunger.
- First attempt:
```chord
create the bacon sandwich
  a thing, singular, edible
  nutrition 100
```
- What happened: `[parse.composition-trailing] Unexpected trailing text in composition line: `100`.` and `[analysis.trait-not-declared] Trait `nutrition` is not declared`. The hunger page says "A food item carries a `nutrition` value", and gives no way to write one. The grammar file does not have the word. With `use hunger`, eating the sandwich changes nothing, and "Shaking." is announced on time all the same (scratch story).
- Final form: e012-death-on-the-night-shift.story:18
```chord
  on every turn while the driver is fasting
    raise the driver's emptiness by 1
    phrase feeling-peckish when the driver's emptiness is 40
    phrase feeling-hungry when the driver's emptiness is 70
    phrase feeling-shaky when the driver's emptiness is 95
  end on
```
- Cost: the hunger extension is not used at all. A counter, two states on the player's character, and four lines do its work
- Changed the puzzle: no

### F11 — Hands that shake when you are hungry
- Kind: cannot-be-said
- Topic: flow/hunger
- Construct: a hunger band in a condition
- Found by: writer
- Wanted: When the driver is very hungry he cannot lift a tray.
- First attempt:
```chord
    refuse when the player is shaking: hands-shake
```
- What happened: `[analysis.unknown-value] `shaking` is not a state or a known trait.`, with `shaking at 4 says feel-shaking` declared under `use hunger`. The bands can announce themselves, and nothing in the story can ask about them.
- Final form: oven-and-mixer.chord:10
```chord
    refuse when the driver's emptiness is at least 95: hands-shake
```
- Cost: the number 95 is written in two files and has to stay the same in both
- Changed the puzzle: no

### F12 — What the mixer is doing
- Kind: said-awkwardly
- Topic: flow/state-machines
- Construct: reading a machine's state in a condition
- Found by: writer
- Wanted: The green button is dead while the mixer has tripped, and the lever cannot be moved while the mixer turns.
- First attempt:
```chord
    refuse when kneading is tripped: button-dead
```
- What happened: `[analysis.unknown-entity] No entity named `kneading`.` The machine holds the state, and nothing outside it can ask what the state is: not the mixer's description, not a refusal, not a goal, and not a test. The page does not say so.
- Final form: oven-and-mixer.chord:218
```chord
  state unwinding
    on enter
      change the dough mixer to unwinding
      move the bunch of keys to the Mixing Room
      phrase keys-come-up
    end on
```
- Cost: the mixer has a `states:` list that is a second copy of the machine's, and every `on enter` keeps the two in step. With that list the machine is no longer needed; I kept it because its transitions read well
- Changed the puzzle: no

### F13 — Benny knows which night it was
- Kind: said-awkwardly
- Topic: characters-and-conversation/feelings-and-knowledge
- Construct: a belief that changes in play
- Found by: writer
- Wanted: Benny thinks the thump was on Tuesday. The caraway makes him think it was tonight.
- First attempt:
```chord
  thinks the thump-night is tuesday, believes, assumed

  after the player showing the caraway tin
    make Old Benny think the thump-night is thursday, certain
  end after
```
- What happened: `[parse.make-verb] Expected `wear`, `take off`, `know`, `remember`, `forget`, `stop remembering` or `start remembering` after the actor`. Asking is no better: `while Benny thinks the thump-night is thursday` gives `[analysis.unknown-entity] No entity named `Benny thinks the thump-night``. A belief can be written down and never changed or asked about, so I could not find a use for a `thinks` line in a puzzle.
- Final form: benny.chord:22
```chord
  on the player showing the caraway tin
    make Old Benny know thump-tonight, inferred, certain
    phrase benny-smells-caraway
    change Old Benny to sorted when Old Benny knows sacks-tuesday
    phrase benny-sorted when Old Benny knows sacks-tuesday
  end on
```
- Cost: the answer is part of each topic's name, and that he was wrong before is only in his prose. `sorted` is there because an `=` line in the test needs a state
- Changed the puzzle: no

### F14 — Comparing two aprons
- Kind: cannot-be-said
- Topic: vocabulary/define-action
- Construct: two slots of one action compared with each other
- Found by: writer
- Wanted: You compare any two aprons, and are told whether the same flour is on both.
- First attempt:
```chord
  refuse when the item is the other: same-apron
  phrase aprons-match when the item's flour is the other's flour
```
- What happened: `[analysis.unknown-value] `other` is not a state or a known trait.` Two nouns in one command cannot be compared, not even to refuse comparing a thing with itself. The only question that can be asked of a slot is what kind of thing it is, so each of the two guilty aprons has a trait of its own, and those traits are really names.
- Final form: verbs.chord:24
```chord
  refuse when the item is a loft-rye-on-his and the other is a loft-rye-on-his: same-apron
  refuse when the item is a loft-rye-on-hers and the other is a loft-rye-on-hers: same-apron
  phrase aprons-match when (the item is a loft-rye-on-his and the other is a loft-rye-on-hers) or (the item is a loft-rye-on-hers and the other is a loft-rye-on-his)
```
- Cost: the same long condition three times, because a `define condition` cannot hold a slot; two empty traits; and a third rye apron would need all of it written again
- Changed the puzzle: no

### F15 — Get in the cab first
- Kind: wrong-silently
- Topic: vocabulary/define-action
- Construct: order of must and refuse when in an action
- Found by: writer
- Wanted: Trying to drive from anywhere else says you have to be in the cab. Only in the cab does it say the trays are missing.
- First attempt:
```chord
  the player must be in the Cab: get-in-first
  refuse when any still-to-load: not-without-bread
```
- What happened: In the dispatch room `drive van` printed "Not without all three trays. The bread goes out." The `refuse when` is tested before the `must`, though it is written under it. Scratch story: an action with `the player must be in the Study: not-here` and then `refuse when the gong is in the Hall: gong-here`, tried in the Hall, prints "The gong is in the hall." The other way to put it first, `refuse when not the player is in the Cab`, is not allowed.
- Final form: verbs.chord:37
```chord
  the player must be in the Cab: get-in-first
  refuse when any still-to-load: not-without-bread
```
- Cost: none in lines: I kept the order, and the player is told the less useful thing first
- Changed the puzzle: no

### F16 — Him and her
- Kind: platform-defect
- Topic: vocabulary/define-pronouns
- Construct: him and her in a command
- Found by: writer
- Wanted: After talking to Magda, `ask her about her apron` asks Magda.
- First attempt:
```chord
  pronouns she
```
- What happened: `ask magda about bread` is answered, and `ask her about her apron` straight after it gets "You can't see any such thing." So do `x anna` then `x her`, and `talk to benny` then `x him`, in a scratch story, for people with a `pronouns` line. `it` works for things.
- Final form: magda.chord:5
```chord
  pronouns she
```
- Cost: the player types every name every time
- Changed the puzzle: no

### F17 — The oven is a she
- Kind: cannot-be-said
- Topic: vocabulary/define-pronouns
- Construct: pronouns on a thing
- Found by: writer
- Wanted: Everybody here calls the oven "she", and the player may too.
- First attempt:
```chord
create the oven
  a container, singular, scenery
  pronouns she
```
- What happened: `[analysis.pronouns-person-only] `pronouns` is a person line — `oven` is not a person.` A boat, a car or a well-loved machine is "she" in ordinary English.
- Final form: oven-and-mixer.chord:47
```chord
  Brick and iron, built in 1911, with a bell on a clockwork timer. Everybody calls her she.
```
- Cost: only my own prose says it. No character in the story has a use for a `define pronouns` set, so there is none
- Changed the puzzle: no

### F18 — Say hello twice
- Kind: platform-defect
- Topic: characters-and-conversation/greetings
- Construct: talking to someone already in conversation
- Found by: writer
- Wanted: The first TALK TO gets a greeting. Another gets a shorter one.
- First attempt:
```chord
define greetings for Magda
  first time:
    phrase magda-hello
  on return:
    phrase magda-again
end greetings
```
- What happened: The second `talk to magda` in one sitting printed "Magda doesn't respond." `on return` means that you went away and came back, and nothing covers a second hello while the talk is still open. Adding `asked again:` was worse (scratch story): the second `talk to anna` printed the `first time:` line again.
- Final form: magda.chord:33
```chord
  on the player talking
    select stopping
      phrase magda-hello
    or
      phrase magda-again
    end select
  end on
```
- Cost: no greetings block for anyone; the same clause is written on all four people
- Changed the puzzle: no

### F19 — Len is dead
- Kind: platform-defect
- Topic: world/people
- Construct: a person who is dead at the start
- Found by: writer
- Wanted: Len lies in the proving room. You can look at him and take his apron, and he does not answer.
- First attempt:
```chord
create Len Garside
  a person, proper, open-inventory
  in the Proving Room
  carries Len's apron
```
- What happened: Scratch story: `ask len about bread` printed "Len says, "I don't know anything about that."" There is no word for a person who is dead or cannot speak when the story starts, and each of the talking verbs would need its own refusal.
- Final form: oven-and-mixer.chord:265
```chord
create the foreman aka len garside, len, garside, body
  a supporter, singular, scenery
```
- Cost: he is a supporter, so the game says "On the foreman you see Len's apron."
- Changed the puzzle: no

### F20 — On Len
- Kind: diagnostic-misled
- Topic: world/placing-and-wearing
- Construct: placing a thing on something with a proper name
- Found by: writer
- Wanted: Len's apron is on Len.
- First attempt:
```chord
create Len's apron
  a thing, singular
  on Len Garside
```
- What happened: `[analysis.head-actor] `on Len Garside` — `Len` cannot act; a head names the player or a character (`a person`): `on the player Garside`.` and a missing `end on`. `in Len Garside` gives ``Trait `in len garside` is not declared``. The placing page does say that `on` needs an article, and neither message does. Something with a proper name, which has no article, can hold nothing at the start.
- Final form: aprons.chord:15
```chord
  on the foreman
```
- Cost: Len has no proper name of his own in the code; he is `the foreman aka len garside`
- Changed the puzzle: no

### F21 — Pressing Curtis
- Kind: said-awkwardly
- Topic: characters-and-conversation/influence-and-face-acts
- Construct: setting how threatened a person feels
- Found by: writer
- Wanted: Press Curtis and he feels cornered, and will not talk for a few minutes.
- First attempt:
```chord
  on the player pressing
    change Curtis to cornered
    phrase curtis-shuts
  end on
```
- What happened: `[analysis.undeclared-state] `cornered` is not a declared state of curtis.` The word is good in `while Curtis is cornered`, and no statement I found makes it true. The influence page offers `makes threat cornered` inside an influence block, which does nothing that can be seen (K13). The face-acts are only "observable events", with no way to make one happen.
- Final form: curtis.chord:34
```chord
  on the player pushing
    set Curtis's wariness to 8
    phrase curtis-shuts
  end on
```
- Cost: a counter that runs down, and `refuse when Curtis's wariness is at least 1: curtis-silent` copied on to all five of his topic rows, because a refusal cannot cover a whole table
- Changed the puzzle: no

### F22 — Pressing is pushing
- Kind: diagnostic-misled
- Topic: vocabulary/define-action
- Construct: a verb the platform already has in another sense
- Found by: writer
- Wanted: PRESS CURTIS leans on a witness.
- First attempt:
```chord
define action pressing
  grammar
    press the witness
```
- What happened: `[analysis.repeats-standard-grammar] `press :witness` is already the standard `pushing` grammar`. The message is clear, and its advice works. What it cannot say is that the two meanings are now one: PUSH CURTIS, PRESS CURTIS and LEAN ON CURTIS are all `on the player pushing`.
- Final form: verbs.chord:55
```chord
extend action pushing
  grammar
    pressure the target
    lean on the target
```
- Cost: a clause about questioning a witness is headed `pushing`
- Changed the puzzle: no

### F23 — What weighs on Curtis
- Kind: wrong-silently
- Topic: characters-and-conversation/conscience
- Construct: burdened by
- Found by: writer
- Known: K11
- First attempt:
```chord
  burdened by the-back-door

  phrase detail while Curtis is burdened:
    He has shaped the same loaf three times.
```
- Final form: curtis.chord:20
```chord
  phrase detail while Curtis is promised and Curtis's weight is at least 40 and Curtis's weight is less than 90:
    He has shaped the same loaf three times. He looks as if he might be sick.
```
- Changed the puzzle: no

### F24 — Nobody else has been mentioned
- Kind: diagnostic-misled
- Topic: behavior/topic-tables
- Construct: not in front of an or, in two topic lines
- Found by: writer
- Wanted: Shireen says one thing if she knows about Len or about Curtis, and another if she knows about neither.
- First attempt:
```chord
    phrase shireen-who-alone when not (Shireen knows lens-death or Shireen knows curtis-blamed)
    phrase shireen-who-knows when Shireen knows lens-death or Shireen knows curtis-blamed
```
- What happened: `[analysis.phrase-overlap] `shireen-who-alone` (line 77) and `shireen-who-knows` can both match the same state … or add a `not``. They cannot both match, and one of them already is the other with a `not` in front. The same words given a name pass. It differs from K16 in that nothing here is about two states of one thing: these are one condition and its opposite.
- Final form: shireen.chord:78
```chord
    phrase shireen-who-alone when not told-who-is-here
    phrase shireen-who-knows when told-who-is-here
```
- Cost: a named condition in another file, for one use
- Changed the puzzle: no

### F25 — The third batch
- Kind: wrong-silently
- Topic: flow/endings
- Construct: lines after lose ... when
- Found by: writer
- Known: K17
- First attempt:
```chord
    lose cold-oven when the oven's burnt is at least 3
    phrase batch-burns when the oven's minutes is at least 35
```
- Final form: e012-death-on-the-night-shift.story:31
```chord
    phrase batch-burns when the oven's minutes is at least 35 and the oven's burnt is less than 3
```
- Changed the puzzle: no

### F26 — Not in the oven twice
- Kind: said-awkwardly
- Topic: behavior/on-and-after
- Construct: the other noun in a trait's clause
- Found by: writer
- Wanted: A baked tray cannot go back in the oven, and a raw one cannot go in the van.
- First attempt:
```chord
  on the player inserting in the oven
    refuse when it is baked: baked-once
  end on

  on the player inserting in the van
    refuse when it is dough: not-raw
  end on
```
- What happened: I did not try it, because K5 says a trait's clause ignores the noun named on its head, and a trait has no word for the other noun. The room the player is in stands in for it: the only thing to load on the oven floor is the oven.
- Final form: oven-and-mixer.chord:19
```chord
  on the player inserting
    refuse when it is baked and the player is in the Oven Floor: baked-once
    refuse when it is dough and the player is in the Loading Bay: not-raw
  end on
```
- Cost: the rule is about the oven and the van, and the code says it is about rooms. Putting a raw tray in some other container in either room would get the wrong answer
- Changed the puzzle: no

### F27 — Where the story and the intent have drifted apart
- Kind: said-awkwardly
- Topic: characters-and-conversation/feelings-and-knowledge
- Construct: what a feeling changes
- Found by: writer
- Wanted: Accusing the wrong person makes them think less of you. Knowing that Curtis is being blamed is what helps Shireen most.
- First attempt:
```chord
    change feeling toward the driver to dislikes
```
- What happened: Four sentences of the intent file are not quite true of the story. (1) The feeling changes, and it shows only where I wrote a line for it, so an accused Shireen says "I thought you were nice" and is then no harder to talk to. I left it that way so that a wrong guess cannot make the story impossible to finish. (2) Shireen has to have the tea before the news about Curtis can reach her; I meant the news to count for more. (3) The game goes through the trays one by one on your docket, and not the aprons on their pegs, because the platform already lists what is on a supporter and mine would have said it twice. (4) Benny does not move while you are with him.
- Final form: shireen.chord:35
```chord
  after the player accusing
    change feeling toward the driver to dislikes
    phrase shireen-accused
  end after
```
- Cost: none in lines
- Changed the puzzle: yes, the tea is needed and not only a help

### F28 — Who saw what, and when it is enough
- Kind: read-well
- Topic: vocabulary/define-condition
- Construct: a named condition over three people and things
- Found by: writer
- Final form: e012-death-on-the-night-shift.story:54
```chord
define condition case-made: Old Benny is sorted and Magda's apron is matched and Curtis is spoken
```

### F29 — Magda goes to the mixer because the bread needs her
- Kind: read-well
- Topic: characters-and-conversation/goals
- Construct: a goal with an active when
- Found by: writer
- Final form: magda.chord:18
```chord
  goal see-to-the-rye, high
    active when the dough mixer is mixing
    move to the Mixing Room
    act magda-tips-the-flour
    move to the Oven Floor
    act magda-back-at-the-oven
  end goal
```

### F30 — Benny has forgotten who you are
- Kind: read-well
- Topic: characters-and-conversation/memory
- Construct: remembers for, and a condition that asks
- Found by: writer
- Final form: e012-death-on-the-night-shift.story:47
```chord
  on every turn while Old Benny is here and not Old Benny remembers the driver
    phrase benny-new-face
  end on
```

### F31 — Twenty minutes from the bowl to the rack
- Kind: read-well
- Topic: flow/sequences
- Construct: a sequence that starts when a thing changes state
- Found by: writer
- Final form: oven-and-mixer.chord:241
```chord
define sequence the rye
  when the dough mixer becomes mixing
    phrase rye-begun
  20 turns later
    move the tray of rye to the Proving Room
    phrase rye-proved
end sequence
```

### F32 — What the start button does, notch by notch
- Kind: read-well
- Topic: flow/state-machines
- Construct: a transition with a while
- Found by: writer
- Final form: oven-and-mixer.chord:207
```chord
  state jammed
    when pushing the start while the lever is forward: tripped
    when pushing the start while the lever is reverse: unwinding
```

### F33 — Shireen when she is frightened
- Kind: read-well
- Topic: characters-and-conversation/manner
- Construct: beats by a declared state
- Found by: writer
- Final form: shireen.chord:54
```chord
  when Shireen is guarded:
    voice clipped
    beat "She looks past you at the stairs."
    beat "She clicks the biro in and out."
```

### F34 — Ticking off the trays
- Kind: read-well
- Topic: flow/each-blocks
- Construct: each over a named condition
- Found by: writer
- Final form: e012-death-on-the-night-shift.story:91
```chord
    each van-tray
      phrase ticked-off with tray = the match
    end each
```

### F35 — In the oven when it was taken
- Kind: two-ways
- Topic: behavior/while-once-before-after
- Construct: while on a clause head and when on a line, read at different moments
- Found by: reader
- Wanted: Drawing a batch from the oven marks it baked and leaves the oven empty; picking up a tray anywhere else does neither.
- First attempt:
```chord
  after the player taking while it is in the oven
    phrase tray-drawn
    change it to baked
    change the oven to cold
  end after
```
- What happened: This is my form, not one from the compile log. In a scratch copy without the two named conditions it compiles, and the whole played tree, 436 turns, is the same as in the finished story. The tins drawn from the oven are baked, and cobs lifted from the proving room floor, or tins dropped and picked up again, print only "Taken." So a `while` on the head is read before the action, even on an `after` clause, and a `when` on a line inside is read after it. F2 found the second half and worked out where the tray had been from other facts. The page on `while` says only that it is "checked each time the clause would fire". It does not say which side of the action that is, so nothing pointed the writer to this form.
- Final form: oven-and-mixer.chord:13
```chord
  after the player taking
    phrase tray-drawn when just-drawn
    change it to baked when just-drawn
    change the oven to cold when just-drawn
  end after
```
- Cost: two named conditions in another file, `oven-load` and `just-drawn`, that are not needed
- Changed the puzzle: no

### F36 — Just a tray of tins
- Kind: platform-defect
- Topic: world/prose-paragraphs-and-markers
- Construct: phrase detail on a thing with no description
- Found by: reader
- Wanted: Looking at a tray says what is on it, raw or baked.
- First attempt: from the first compile, never changed
```chord
  phrase detail while the tray of tins is dough:
    Tin loaves, still in their tins.
  phrase detail while the tray of tins is baked:
    Tin loaves, square and gold, ticking as they cool.
```
- What happened: The play script never examines a tray. In a scratch copy `x tins` prints "The tray of tins is just a tray of tins. Tin loaves, still in their tins." and `x cobs` prints "The tray of cobs is just a tray of cobs. Cobs, risen and pale, ready for the oven." The platform's line for a thing nobody described is printed in front of the description the author did write. One plain sentence above the details ("Twelve to the tray.") takes it away.
- Final form: oven-and-mixer.chord:78
```chord
  phrase detail while the tray of tins is dough:
    Tin loaves, still in their tins.
```
- Cost: all three trays read badly in the finished story, and there is no warning
- Changed the puzzle: no

### F37 — She does not lie, and he does not break a promise
- Kind: wrong-silently
- Topic: characters-and-conversation/principles
- Construct: never lies, never breaks a promise, temperament, protects
- Found by: reader
- Wanted: Magda will not lie, and answers a different question. Curtis will not break a promise until Shireen lets him off it.
- First attempt: from the first compile, never changed
```chord
  temperament honor over fear
  never breaks a promise
```
- What happened: These lines compile and change nothing. In a scratch copy I took out Magda's `honest, stubborn`, `temperament duty over fear`, `never lies` and `protects Old Benny`, Curtis's `loyal`, `temperament honor over fear`, `burdened by the-back-door` and `never breaks a promise`, and Shireen's `voice clipped`. The whole played tree, 436 turns, came out the same to the letter. (`burdened by` is K11.) What the two people do is all in topic rows and phrases written by hand. The principles page says of such a person that "the principle holds, and the pressure goes somewhere else", and does not say what the player would see, or what an author must add for it to show.
- Final form: curtis.chord:64
```chord
    phrase curtis-wont when not Shireen is releasing
    phrase curtis-tells when Shireen is releasing and not Curtis is spoken
    phrase curtis-has-told when Shireen is releasing and Curtis is spoken
    change Curtis to spoken when Shireen is releasing
```
- Cost: the lines that say most plainly who these two are do no work, and the work is done again beside them
- Changed the puzzle: no

### F38 — Benny asks who you are, and then knows you
- Kind: wrong-silently
- Topic: characters-and-conversation/memory
- Construct: a remembers condition in the answer to a command
- Found by: reader
- Wanted: Leave Benny a while and he starts again as though you had not spoken.
- First attempt: from the compile log, compiles 1 to 13
```chord
define greetings for Old Benny
  first time:
    phrase benny-hello
  on return:
    phrase benny-knows-you when Old Benny remembers the driver
    phrase benny-new-face when not Old Benny remembers the driver
end greetings
```
- What happened: In a scratch copy with this block put back, I left him for 24 turns, came back, and `talk to benny` got "Now then, driver," the line for when he remembers. He sees you at the end of the turn you walk in, so his memory is new again before you can type anything to him. No answer to a command can ever find that he has forgotten you. The writer moved the question to a clause in the story header, which catches the turn of arrival, and gave the greeting to `select stopping`, which never starts again. So the finished story prints "Are you the new driver?" and, on the next command, `talk to benny`, "Now then, driver," says Benny. (scratch copy)
- Final form: benny.chord:42
```chord
  on the player talking
    select stopping
      phrase benny-hello
    or
      phrase benny-knows-you
    end select
  end on
```
- Cost: a clause in the story header, and a greeting that contradicts it one turn later
- Changed the puzzle: no

### F39 — Telling him is not asking him
- Kind: cannot-be-said
- Topic: behavior/topic-tables
- Construct: a topic row for TELL and not for ASK
- Found by: reader
- Wanted: If you tell Benny it was some other night he agrees at once. When you tell Curtis that Shireen has let him off, he talks.
- First attempt: suggested by the intent
```chord
  on the player telling about "wednesday"
    phrase benny-agrees
  end on
```
- What happened: Scratch copy: `[analysis.head-actor] `on the player telling about` — `the player telling` is not the player or a character.` The topic page says that one table serves both ASK and TELL. A plain `on the player telling` clause compiles, and never runs for a topic the table has. So in the finished story `ask benny about wednesday` prints "That'll be it," says Benny at once, and "He would have said the same whatever you told him." In the same way, `curtis-tells` begins "Shireen's let you off," you say, and `shireen-hears-of-len` begins "You tell her", when the player has only asked.
- Final form: benny.chord:65
```chord
  about "monday", "tuesday", "wednesday", "thursday", "friday", "tonight", "last night":
    phrase benny-agrees
```
- Cost: a question gets an answer that was written for a statement, on three people
- Changed the puzzle: no

### F40 — Nothing happens unless you say it out loud
- Kind: said-awkwardly
- Topic: vocabulary/define-action
- Construct: a story verb answered by each person in their own block
- Found by: reader
- Wanted: You accuse somebody by name, and each of them takes it in a different way.
- First attempt: suggested by the intent
```chord
create Curtis
  on the player accusing
    phrase curtis-accused
  end on
```
- What happened: Scratch copy: `[analysis.story-action-on-clause] `on the player accusing` in `Curtis`'s block would never run: … it runs a thing's `after` clauses and the `on` clauses of its traits`. With only the `after` clauses, and no trait and no line in the action itself, `accuse magda` prints "You can't do that." So the action has to print something of its own before anybody can answer it.
- Final form: verbs.chord:3
```chord
define trait accusable
  on the player accusing
    phrase you-say-it
  end on
end trait
```
- Cost: a trait worn by all four people, and "You say it out loud." printed before every answer, Magda's confession included
- Changed the puzzle: no

### F41 — You take it, and then you take it
- Kind: said-awkwardly
- Topic: behavior/on-and-after
- Construct: the author's line in place of the platform's, only in some cases
- Found by: reader
- Wanted: Drawing a batch, loading one and putting one on the van each have one sentence.
- First attempt: suggested by the intent
```chord
  on the player taking while it is in the oven
    refuse when the oven is baking: still-pale
    phrase tray-drawn
    change it to baked
    change the oven to cold
  end on
```
- What happened: The finished story says everything twice: "You take the tray of tins from the oven." and then "You run the peel in, find the edge, and bring it out on to your arm"; "You put the tray of rye in the van." and then "The tray clicks home in the racking." An `on` clause that prints takes the place of the platform's line, and an `after` clause adds to it. The form above prints only the author's line (scratch copy). But the rule about shaking hands must hold for a tray that is not in the oven, and a second `on the player taking` with another `while`, or with none, is refused as `[analysis.duplicate-clause]`.
- Final form: oven-and-mixer.chord:24
```chord
  after the player inserting
    set the oven's minutes to 0 when it is in the oven
    change the oven to baking when it is in the oven
    phrase oven-loaded when it is in the oven
    phrase tray-on-van when it is in the van
  end after
```
- Cost: two sentences for one act, on every tray the player moves in or out of the oven or the van
- Changed the puzzle: no

### F42 — Two aprons that match, once you have looked
- Kind: said-awkwardly
- Topic: characters-and-conversation/feelings-and-knowledge
- Construct: what the player's character has found out
- Found by: reader
- Wanted: The driver knows that the aprons match, and can use it when he accuses Magda.
- First attempt: from compile 1, for what he learns in the order book
```chord
  after the player examining
    make the driver know the-fiddle, witnessed, certain
  end after
```
- What happened: `[analysis.know-not-character] `driver` cannot know a topic: only a person with a character line (`mood`, `knows`, `feels`, a goal) keeps knowledge. Add one to that block, e.g. `mood calm`.` The writer took the clause out, and the order book now tells the docket nothing. The advice works: in a scratch copy with `mood calm` on the driver, `make the player know aprons-same, witnessed, certain` in the action, and `phrase detail while the player knows aprons-same` on the docket, the docket prints the same line. But the player's character then needs a mood that means nothing. The story keeps the fact as a state of the apron, which is no different after you have looked at it.
- Final form: aprons.chord:22
```chord
  states: soiled, matched
```
- Cost: a state that exists only to remember something. The play script also needs a declared state to judge the puzzle by
- Changed the puzzle: no

### F43 — When the tea is what she is given
- Kind: two-ways
- Topic: behavior/on-and-after
- Construct: the other noun on a giving head
- Found by: reader
- Wanted: A mug of tea helps Shireen to trust you.
- First attempt: my form; the on-and-after page has it under "The other noun on the head"
```chord
  after the player giving the mug of tea
```
- What happened: The writer asks afterwards whether she has the mug, on each of three lines. She still has it when she is given anything else, so in a scratch copy `give mug to shireen` and then `give bun to shireen` prints the tea paragraph a second time: "She looks at the mug as if it might be a trick, and then sits down, all at once, and drinks half of it." With the mug named on the head, the bun gets only "You give the currant bun to Shireen."
- Final form: shireen.chord:29
```chord
  after the player giving
    change Shireen to trusting when Shireen is guarded and Shireen has the mug of tea
    change feeling toward the driver to trusts when Shireen has the mug of tea
    phrase shireen-takes-tea when Shireen has the mug of tea
  end after
```
- Cost: one condition written three times, and a wrong paragraph
- Changed the puzzle: no

### F44 — Any benny here
- Kind: platform-defect
- Topic: vocabulary/define-action
- Construct: must be visible, with a person who is somewhere else
- Found by: reader
- Wanted: Accusing somebody who is not in the room says that they are not there.
- First attempt: from the first compile, never changed
```chord
  the suspect must be visible
```
- What happened: On the oven floor `accuse benny` prints "You can't see any benny here." A person's name is treated as a common noun, and in small letters. `talk to benny` in the same case prints "You can't see any such thing."
- Final form: verbs.chord:14
```chord
  the suspect must be visible
```
- Cost: a bad sentence in the played output, and two wordings for one refusal
- Changed the puzzle: no

### F45 — Asking about somebody in another room
- Kind: wrong-silently
- Topic: behavior/topic-tables
- Construct: a person as a topic
- Found by: reader
- Known: K4
- First attempt: suggested by the intent
```chord
  about Old Benny:
```
- Final form: magda.chord:56
```chord
  about "benny", "old benny":
```

### F46 — Magda goes back to the oven
- Kind: cannot-be-said
- Topic: characters-and-conversation/goals
- Construct: a person leaving the room
- Found by: reader
- Known: K18
- First attempt: from the first compile, never changed
```chord
    move to the Oven Floor
```
- Final form: magda.chord:22
```chord
    move to the Oven Floor
    act magda-back-at-the-oven
```
