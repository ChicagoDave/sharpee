# Friction log: The Lunar Games

### F1 — The belt weighs what is in it
- Kind: said-awkwardly
- Topic: world/scores-live-on-owners
- Construct: sum a number over several things
- Found by: writer
- Wanted: Each slug has a weight, and the belt weighs the sum of the slugs on it.
- First attempt:
```chord
define condition on-the-mark: the total kilos of slugs in the ballast belt is 14

  each slug-on-the-belt
    raise load by its kilos
  end each
```
- What happened: The first line gives `analysis.unknown-entity` "No entity named `total kilos of slugs in the belt`" (scratch story). The loop gives `parse.counter-amount` "Expected a non-negative number after `by`." A counter only moves by a number typed on the line, so a weight kept as trait `data` can be stored and never added up. Neither message says there is no other way.
- Final form: e021-low-gravity-olympics.story:16
```chord
    set load to 0
    raise load by 10 when the player has the tungsten slug
    raise load by 6 when the player has the iron slug
    raise load by 5 when the player has the steel slug
    raise load by 3 when the player has the brass slug
    raise load by 2 when the player has the lead slug
```
- Cost: A story-wide counter thrown away and rebuilt every turn, with one line for each slug. Each slug's weight is written three times: here, in its stamp, and in its scale reading. Nothing checks that they agree.
- Changed the puzzle: no

### F2 — A number in a sentence
- Kind: diagnostic-misled
- Topic: vocabulary/define-phrases
- Construct: number in a phrase marker
- Found by: writer
- Wanted: When you put on the belt, say how many kilos you are carrying.
- First attempt:
```chord
    phrase belt-worn with total = load
  belt-worn:
    You are carrying {total} kilos.
```
- What happened: `analysis.unbound-marker`: "`{n}` in phrase `w` is not a declared phrase" (the names in my first try were `n` and `w`). The page on prose markers says a bare marker may name one of the phrase's own parameters, and the page on statements passes `with girth = the pumpkin's tally`, but neither shows the marker for a number. `{the total}` compiles and prints "Load is the 10." `{verbatim:total}` prints "10", and I found that word only in the output of `./sharpee messages`. The message never says that the parameter was seen, or what to write.
- Final form: e021-low-gravity-olympics.story:1204
```chord
  belt-worn:
    You buckle on the belt. All told, you are carrying {verbatim:total} kilos of honest weight.
```
- Cost: Five spellings tried in a scratch story. A reader will wonder what is verbatim about a number.
- Changed the puzzle: no

### F3 — The scales answer a slug that has just been put on them
- Kind: wrong-silently
- Topic: behavior/on-and-after
- Construct: while on an after head
- Found by: writer
- Wanted: After a slug is put on the scales, its reading is given. After it is put in the belt, nothing is said.
- First attempt:
```chord
define trait slug
  after the player putting while it is in the scales
    phrase scale-reading
  end after
end trait
```
- What happened: It compiled, and `put lead slug on scales` printed only "You put the lead slug on the scales." The `while` on an `after` head is tested before the action, when the slug is not yet on the scales. In a scratch story the same head on a thing's own block is silent too, and `phrase by-when when the tin slug is in the scales` inside the body prints. So on `after`, `while X` on the head and `when X` on the line mean two different moments, and no message or page I read says so.
- Final form: e021-low-gravity-olympics.story:196
```chord
define trait slug
  after the player putting
    phrase scale-reading when it is in the scales
  end after
end trait
```
- Cost: One move of the condition, once the cause was found. The head that reads best is the one that never fires.
- Changed the puzzle: no

### F4 — A slug put in the belt is weighed
- Kind: wrong-silently
- Topic: behavior/on-and-after
- Construct: name the other noun in a trait clause
- Found by: writer
- Known: K5
- First attempt:
```chord
define trait slug
  after the player putting the scales
    phrase scale-reading
  end after
end trait
```
- Final form: e021-low-gravity-olympics.story:196
```chord
define trait slug
  after the player putting
    phrase scale-reading when it is in the scales
  end after
end trait
```

### F5 — A jump that fails sets you down somewhere else
- Kind: said-awkwardly
- Topic: behavior/refusals
- Construct: move the player and refuse
- Found by: writer
- Wanted: A jump with ballast on is a failed jump, and it leaves you on the Concourse.
- First attempt:
```chord
  on the player going to the Tram Roof while laden
    move the player to the Concourse
    refuse sank-slowly
  end on
```
- What happened: `analysis.refusal-after-mutation`: "Move the check above the first set/change/move (`refuse sank` must precede mutations)" (scratch story). A refusal here is an outcome and not a check, and there is no form for a failure that has a consequence. I gave up the refusal and let the jump succeed in two directions.
- Final form: e021-low-gravity-olympics.story:580
```chord
  on the player jumping
    phrase sank when laden
    move the player to the Concourse when laden
    phrase leapt-tram when not laden
    move the player to the Tram Roof when not laden
  end on
```
- Cost: Every line of the clause carries its own `when`, and each condition is written once and then again with `not`. The gantry has three outcomes and so six conditional lines. The same block stands on three rooms.
- Changed the puzzle: no

### F6 — Two clauses for giving, one of them for the form
- Kind: wrong-silently
- Topic: behavior/on-and-after
- Construct: specific and general clause for the same action
- Found by: writer
- Wanted: Giving the judge the form lodges the protest. Giving him anything else gets the rule about gifts.
- First attempt:
```chord
  on the player giving the protest form
    ...
    change the story to upheld
    phrase protest-upheld
  end on

  on the player giving
    refuse rule-gifts
  end on
```
- What happened: It compiled. With every requirement of the first clause met, the game said "Rule 44 ... No gifts to the bench" and the story was still `unprotested`. A scratch story shows it with two one-line clauses: the general one runs as well, its refusal wins, and the `change` in the specific one is lost with no word said. The wrong attempts all worked, because a refusal in the first clause does stop there, so only the correct solution was broken. The page on heads says a clause with a tail "fires only when that noun is the one in the command"; it does not say that a clause without one fires too.
- Final form: e021-low-gravity-olympics.story:1090
```chord
  after the player giving
    phrase rule-gifts when any gift-to-the-bench
    each gift-to-the-bench
      move the match to the player
    end each
  end after
```
- Cost: The gift clause became an `after` clause that lets him take the thing and then hands it back, a condition for "a gift", and an empty trait `official` on the form so that the condition can leave it out. The stock line "You give the torque wrench to Judge Prewitt." now comes first.
- Changed the puzzle: no

### F7 — Whoever you give it to gives it back
- Kind: said-awkwardly
- Topic: behavior/what-a-clause-can-bind
- Construct: name the other noun in the body
- Found by: writer
- Wanted: Nobody will keep a thing you need for the final. They look at it and hand it back.
- First attempt:
```chord
define trait needed
  on the player giving
    refuse handed-back
  end on
end trait
```
- What happened: I did not compile this, because it would refuse every receiver. It would also stop the bolt being shown to the judge as a gift, and the trait cannot say who the receiver is: "There is no word in the body for the other noun" (guide, on and after). Without a clause, everybody accepts everything and keeps it, and the story cannot be finished.
- Final form: e021-low-gravity-olympics.story:826
```chord
define trait needed
  after the player giving
    phrase handed-back when Tansy has it or Mags has it or Lio has it or Coach Adeyemi has it
    move it to the player when Tansy has it or Mags has it or Lio has it or Coach Adeyemi has it
  end after
end trait
```
- Cost: The four people are listed by name, twice, in a trait about things. A fifth person would have to be added in both lines. The phrase cannot name the one who hands it back.
- Changed the puzzle: no

### F8 — The judge must have been addressed
- Kind: diagnostic-misled
- Topic: behavior/requirements
- Construct: must line that starts with a name
- Found by: writer
- Wanted: Refuse unless Judge Prewitt has heard the words "with respect".
- First attempt:
```chord
    Judge Prewitt must be addressed: rule-respect
```
- What happened: `parse.unknown-statement`: "Unknown statement `Judge` in `on` block." The requirements page says a `must` line opens with "a name anywhere", in lower case. So a person with a proper name cannot open one, and the message does not say that this is the trouble. `the judge must be addressed` works, but only because the person happens to have the alias `judge`. Lio or Mags could not be asked this at all (scratch story: "Unknown statement `Lio`").
- Final form: e021-low-gravity-olympics.story:1079
```chord
    the judge must be addressed: rule-respect
```
- Cost: An alias that has to be a common noun.
- Changed the puzzle: no

### F9 — A derived test puts the belt in the scales
- Kind: platform-defect
- Topic: tooling/sharpee-test
- Construct: derived test uses in for a supporter
- Found by: writer
- Wanted: The scales say something about the belt when it is put on them.
- First attempt:
```chord
  after the player putting the scales
    phrase belt-on-scales
  end after
```
- What happened: The derived test for this clause types `put ballast belt in scales`, and fails: "the standard action refused first: if.action.inserting.not_container". The scales are a supporter. In real play `put belt on scales` prints "The needle wobbles and will not say." The clause is right and is kept, and the failure is accepted in the puzzles file.
- Final form: e021-low-gravity-olympics.story:192
```chord
  after the player putting the scales
    phrase belt-on-scales
  end after
```
- Cost: One accepted failure.
- Changed the puzzle: no

### F10 — Standing on the white line
- Kind: platform-defect
- Topic: world/exits-and-blocked-exits
- Construct: walk away from an enterable supporter
- Found by: writer
- Wanted: You step on the line, and later you simply walk out of the room.
- First attempt:
```chord
  on the player going while the player is in the white line
    move the player to the Judges' Chamber
  end on
```
- What happened: From the line every direction says "You're not in a place where you can go anywhere." The clause compiled and never ran: in a scratch story neither the room's `on the player going` nor the player's own `on going` fires from a supporter. The message does not say you are on something or that you can get off it, and `out` gives it too. Getting on prints "You get into the white line.", though it is a supporter and the platform has a line that says "onto". And `stand on line` was "I don't understand that." until I extended `entering`.
- Final form: e021-low-gravity-olympics.story:1172
```chord
  going-not-in-room:
    You are still standing on the white line. Get off the line first.
```
- Cost: A story-wide message override that is only true because the story has a single thing to stand on, a clause to replace "get into", two more grammar lines, and one more command for the player.
- Changed the puzzle: no

### F11 — The judge is too far away to be asked
- Kind: platform-defect
- Topic: behavior/topic-tables
- Construct: ask someone while on a supporter
- Found by: writer
- Wanted: You stand on the line in front of the desk and ask the judge about a rule.
- First attempt:
```chord
define topics for Judge Prewitt
  about "the gun", "final", "the race": phrase prewitt-gun
```
- What happened: `ask judge about the gun` from the white line prints "Judge Prewitt is too far away." In the same place `give form to judge` works. Scratch story: `ask judge about tea` answers on the floor, and prints "Judge Pell is too far away." after `get on line`.
- Final form: e021-low-gravity-olympics.story:1170
```chord
  asking-too-far:
    Judge Prewitt holds up one finger. "From the line one protests," he says. "From the carpet one asks."
```
- Cost: The rule that you may not ask from the line was invented to cover it. It is an override of a message for the whole story, with one man's name in it.
- Changed the puzzle: the judge no longer answers from the white line

### F12 — The gun is heard after the race
- Kind: wrong-silently
- Topic: world/sound-music-and-images
- Construct: order of play sound and phrase
- Found by: writer
- Wanted: The gun cracks, and then you run.
- First attempt:
```chord
define sound starting-gun from "audio/starting-gun.wav"
  heard: The gun cracks, small and sharp.
  heard from afar: Somewhere under the dome, a gun goes off.
end sound

  when final-call expires
    play sound starting-gun
    win level-race when race-ready
```
- What happened: The last lines of the game were "It takes you another forty metres to stop." and then "The gun cracks, small and sharp." The `heard:` line prints after the text of the statements below it. A scratch button with `play sound thud` above `phrase after-sound` prints "WRITTEN AFTER THE SOUND." and then "THUD HEARD." In a clause of the story header the player also reads `heard:` wherever they are, never `heard from afar:`; the page speaks only of "the room of the block it is written in".
- Final form: e021-low-gravity-olympics.story:24
```chord
  when final-call expires
    play sound starting-gun
    play music lunar-anthem when race-ready and client has music
```
- Cost: The sound lost its two lines, and the gun is written into each ending.
- Changed the puzzle: no

### F13 — A clock with a number in it
- Kind: said-awkwardly
- Topic: flow/timers
- Construct: timer of n turns
- Found by: writer
- Wanted: When the protest is upheld, the gun goes twenty turns later, and the loudspeakers speak at ten, five and two.
- First attempt:
```chord
define timer final-call
  18 turns
end timer
```
- What happened: `parse.timer-state`: "Expected a state name (one word), `meanwhile`, or `interrupted one chance in <n>` inside `define timer`" (scratch story). A `define sequence` takes numbers, but it cannot be stopped or started, only gated.
- Final form: e021-low-gravity-olympics.story:69
```chord
define timer final-call
  twenty
  nineteen
  eighteen
  seventeen
  sixteen
  fifteen
  fourteen
  thirteen
  twelve
  eleven
  ten
```
- Cost: Twenty made-up names, and they are numbers, because that is what I meant. To make the walk longer I had to think of four more.
- Changed the puzzle: no

### F14 — Two clocks, and one of them cannot be stopped
- Kind: two-ways
- Topic: flow/sequences
- Construct: sequence or timer for one clock
- Found by: writer
- Wanted: The gun goes at turn 240. An upheld protest stops that clock and starts another.
- First attempt:
```chord
    stop the hour
    start final-call
```
- What happened: I knew from the page that a sequence takes no verbs, so I did not compile this. A sequence can count to 240 and cannot be stopped; a timer can be stopped and cannot count. A story with a long clock that may be called off needs the first form with a condition on every line, and nothing in either page helps to choose.
- Final form: e021-low-gravity-olympics.story:57
```chord
define sequence the hour
  at turn 120
    phrase half-gone when unprotested
  at turn 180
    phrase nearly-gone when unprotested
  at turn 220
    phrase almost-out when unprotested
  at turn 240
    lose fell-at-sixth when unprotested and at-the-line
    lose ran-without-you when unprotested and not at-the-line
end sequence
```
- Cost: `when unprotested` on all five lines, and two mechanisms for one gun.
- Changed the puzzle: no

### F15 — A lie that weighs on Lio
- Kind: cannot-be-said
- Topic: characters-and-conversation/conscience
- Construct: burdened by
- Found by: writer
- Known: K11
- First attempt:
```chord
  knows the-loosening, witnessed, certain
  burdened by the-loosening

    change Lio to confessed when Lio is breaking
```
- Final form: e021-low-gravity-olympics.story:969
```chord
    raise Lio's pangs by 1
    phrase lio-lies when Lio is not confessed and not at-breaking-point
    phrase lio-cracks when Lio is not confessed and at-breaking-point
    phrase lio-truth when Lio is confessed
    change Lio to confessed when at-breaking-point
```

### F16 — The question you walked away from
- Kind: said-awkwardly
- Topic: characters-and-conversation/exchanges
- Construct: unanswered question asked again
- Found by: writer
- Known: K14
- First attempt:
```chord
  beat, when Lio is here:
    phrase lio-hello
    then asks hard-feelings
```
- Final form: e021-low-gravity-olympics.story:974
```chord
  about "hard feelings", "the fall", "the practice fall":
    phrase lio-hello-again
    then asks hard-feelings
```

### F17 — A judge who will not break a rule
- Kind: said-awkwardly
- Topic: characters-and-conversation/principles
- Construct: principle of your own
- Found by: writer
- Wanted: Judge Prewitt will never do anything against the rules, for any reason.
- First attempt:
```chord
  never breaks the rules
```
- What happened: I knew from the page that the seven categories are fixed and did not compile this. The lines he has instead (`never lies`, `never breaks a promise`, `answers honestly`) describe him and change nothing in play: no turn of my play script reads differently for them. Every refusal of his is a `must` line, a topic row or the gift clause.
- Final form: e021-low-gravity-olympics.story:1068
```chord
  never lies
  never breaks a promise
  answers honestly
  temperament duty over desire
```
- Cost: Four lines that look like the character and do no work, beside the ones that do it.
- Changed the puzzle: no

### F18 — What you are carrying, in the list
- Kind: platform-defect
- Topic: world/creating-things
- Construct: inventory list articles
- Found by: writer
- Known: K10
- First attempt:
```chord
> i
a lead slug, tungsten slug
```
- Final form: e021-low-gravity-olympics.story:204
```chord
create the tungsten slug aka ten slug
  a thing, singular, slug
  in the Ballast Bay
```

### F19 — A free sample that squeaks
- Kind: diagnostic-misled
- Topic: tooling/reading-diagnostics
- Construct: clause for a verb that does not exist
- Found by: writer
- Wanted: Squeeze the rubber moon and it squeaks.
- First attempt:
```chord
  on the player squeezing
    phrase moon-squeaks
  end on
```
- What happened: The compile said gate-clean, and then the story would not load: "`on squeezing it` — no standard action consults `if.action.squeezing`, so this clause would never fire." The message is clear, but it comes from the test run and not from the check, and it quotes a head, `on squeezing it`, which I did not write and which Chord removed.
- Final form: e021-low-gravity-olympics.story:1151
```chord
extend action pushing
  grammar
    squeeze or squeak the target
```
- Cost: The moon answers `push`, and `squeeze` is a word for pushing.
- Changed the puzzle: no

### F20 — Is it official
- Kind: diagnostic-misled
- Topic: behavior/conditions
- Construct: is not with a trait name
- Found by: writer
- Wanted: A gift is anything the judge has that is not paperwork.
- First attempt:
```chord
define condition gift-to-the-bench: Judge Prewitt has it and it is not paperwork
```
- What happened: `analysis.unknown-value`: "`paperwork` is not a state or a known trait." It was a trait, declared four lines above. A trait of the story is asked for with an article, `is a paperwork`, and the message denies that the trait exists instead of saying so.
- Final form: e021-low-gravity-olympics.story:1060
```chord
define condition gift-to-the-bench: Judge Prewitt has it and it is not an official
```
- Cost: The trait was renamed until it could follow `an`, and it still does not read as English.
- Changed the puzzle: no

### F21 — Five slugs, and one was the wrong weight
- Kind: said-awkwardly
- Topic: world/creating-things
- Construct: change to the design
- Found by: writer
- Wanted: Slugs stamped eight, six, five, three and one, where too much on the belt drops you short.
- First attempt:
```chord
create the tin slug aka one slug
```
- What happened: This is my own arithmetic and not the language. With three loops, and the eight weighing two, the heaviest belt is six, five and three, which is the answer, so too much was impossible. The slug stamped one became a slug stamped ten.
- Final form: e021-low-gravity-olympics.story:204
```chord
create the tungsten slug aka ten slug
  a thing, singular, slug
  in the Ballast Bay

  A dull, dense slug. It is stamped [stamp:TEN].
```
- Cost: None. The intent file is out of date on this point.
- Changed the puzzle: one slug is stamped ten instead of one

### F22 — What must be true to lodge a protest
- Kind: read-well
- Topic: behavior/requirements
- Construct: a list of must lines
- Final form: e021-low-gravity-olympics.story:1077
```chord
    the player must wear the green sash: rule-sash
    the player must be in the white line: rule-line
    the judge must be addressed: rule-respect
    the protest form must be witnessed: rule-witness
    the player must have the loose bolt: rule-evidence
    the player must have the champion's key: rule-tool
    the loose bolt must be matched: rule-fit
```

### F23 — Each slug speaks for itself on the scales
- Kind: read-well
- Topic: world/per-entity-phrase-overrides
- Construct: phrase override on a thing
- Final form: e021-low-gravity-olympics.story:219
```chord
  phrase scale-reading:
    The needle gives a small, embarrassed twitch and settles at two. A slug stamped eight, and it weighs two. Somebody has drilled it hollow.
```

### F24 — A vent that puffs
- Kind: read-well
- Topic: flow/timers
- Construct: named turns that repeat
- Final form: e021-low-gravity-olympics.story:663
```chord
define timer gusts for the air vent
  rising
    The air vent draws a breath and begins to blow, straight up.
  roaring
  falling
  quiet
    The air vent sighs and stops.
  still
  waiting
end timer

create the air vent aka vent, grille
```

### F25 — Mags tells what she saw once she trusts you
- Kind: read-well
- Topic: characters-and-conversation/goals
- Construct: goal that says a line
- Final form: e021-low-gravity-olympics.story:1031
```chord
  goal tell-what-she-saw, high
    active when Mags is trusting
    say mags-saw to the player
  end goal
```

### F26 — A proverb, explained, and explained again
- Kind: read-well
- Topic: characters-and-conversation/continuation-prompts
- Construct: conversation beats
- Final form: e021-low-gravity-olympics.story:914
```chord
define conversation the-proverb for Coach Adeyemi, passive
  about "the jump", "proverbs", "advice", "the fall"
  beat:
    phrase proverb-one
  beat:
    phrase proverb-two
  beat:
    phrase proverb-three
  conclusion:
    phrase proverb-four
end conversation
```

### F27 — Lio goes his rounds, and is seen to
- Kind: read-well
- Topic: world/people
- Construct: patrol that announces itself
- Final form: e021-low-gravity-olympics.story:936
```chord
  a person, proper, generous, remorseful, patrol with route [the Locker Room, the Village Passage, the Refectory, the Village Passage, the Locker Room, the Athletes' Tunnel] and loop true and wait-turns 5 and announces-movement true
```

### F28 — A proverb that is never heard
- Kind: wrong-silently
- Topic: behavior/on-and-after
- Construct: phrase in an on clause when the standard action refuses
- Found by: reader
- Wanted: Ask Coach for the card when you already have it, and she answers with a proverb.
- First attempt:
```chord
    phrase coach-card-given when Coach Adeyemi is satisfied
```
- What happened: This is the line in the finished story, and the play script shows it lost: after the coach has signed, `ask coach for card` prints "You already have the start card." The clause's phrase is dropped because the standard action refuses, and nothing says so. The clause above it, for the pocket tool, uses `refuse when` and does print "You have it already." Scratch copy: `refuse when Coach Adeyemi is satisfied: coach-card-given` in this clause prints the proverb. So in one place `phrase` and `refuse` differ in whether the player reads the words at all. The primer says that a phrase in an `on` clause "replaces" the action's own message, with no exception for a refusal.
- Final form: e021-low-gravity-olympics.story:891
```chord
  on the player asking_for the start card
    phrase coach-card-not-yet when Coach Adeyemi is waiting
    phrase coach-card-given when Coach Adeyemi is satisfied
  end on
```
- Cost: One line of the coach's that nobody reads while it is true. It prints only if the card has been put down, and then it says "You have your card."
- Changed the puzzle: no

### F29 — The crowd falls silent at the sixth hurdle
- Kind: wrong-silently
- Topic: world/regions
- Construct: on the player listening in a region
- Found by: reader
- Wanted: The crowd can be heard from the track.
- First attempt:
```chord
create the Track
  a region

  on the player listening
    phrase crowd-heard
  end on
```
- What happened: The first attempt is the line the intent suggests; the writer did not try it. Scratch copy: it compiles, and `listen` prints "You hear nothing out of the ordinary." in every room of the region. The story has the clause on the Start Line only, so in the finished story `listen` at the Sixth Hurdle and at the Finish Arch prints the same line, with nine thousand people sitting round. The page on regions names the clauses a region can have, and the compiler accepts this one without a word.
- Final form: e021-low-gravity-olympics.story:418
```chord
  on the player listening
    phrase crowd-heard
  end on
```
- Cost: The clause would have to be copied into each room of the track, and here it was not.
- Changed the puzzle: no

### F30 — You see yourself on the line
- Kind: platform-defect
- Topic: world/creating-things
- Construct: the player listed on a supporter
- Found by: reader
- Wanted: Look round the chamber while you are standing on the white line.
- First attempt:
```chord
> look
```
- What happened: Scratch copy, with `look` typed after `stand on line`: the room ends with "On the white line you see Robin Vale." `x line` ends with the same sentence. The player is told of themselves by name, as one more thing in the room. The play script never looks from the line.
- Final form: e021-low-gravity-olympics.story:735
```chord
create the white line aka line
  a supporter, singular, scenery, enterable
```
- Cost: None in the code. Anybody who looks before protesting reads it.
- Changed the puzzle: no

### F31 — One of three turns of the vent
- Kind: said-awkwardly
- Topic: behavior/conditions
- Construct: is one of several states
- Found by: reader
- Wanted: The vent is blowing on the first three of its six turns.
- First attempt:
```chord
define condition vent-blowing: the air vent's gusts is rising or roaring or falling
```
- What happened: The first attempt is the line the intent suggests. Scratch copy: `analysis.unknown-condition`, "`roaring` is not a declared condition or story state." After `or` the subject has to be written again, and the message does not say so.
- Final form: e021-low-gravity-olympics.story:661
```chord
define condition vent-blowing: the air vent's gusts is rising or the air vent's gusts is roaring or the air vent's gusts is falling
```
- Cost: The timer's name three times in one condition. The timer itself reads well (F24); asking it what it is doing does not.
- Changed the puzzle: no

### F32 — A trait that means the bolt
- Kind: said-awkwardly
- Topic: vocabulary/define-action
- Construct: ask for one thing in an action
- Found by: reader
- Wanted: You try a tool on the bolt, and the bolt's head decides whether it fits.
- First attempt:
```chord
  the workpiece must be the loose bolt: nothing-to-fit
```
- What happened: The first attempt is the line the intent suggests. Scratch copy: `analysis.slot-identity-test`, which offers a trait instead. So the bolt has an empty trait, `five-sided-head`, whose only use is this line. The tools carry a `socket` as data, but the bolt's five sides are only in the trait's name, and the two are never compared: the tool's clause knows by itself which socket is right, and names the loose bolt in its body.
- Final form: e021-low-gravity-olympics.story:821
```chord
  the workpiece must be a five-sided-head: nothing-to-fit
  otherwise refuse not-a-tool
```
- Cost: An empty trait with one owner. A second bolt with six sides would be reported by the wrong lines, and would mark the first one as matched.
- Changed the puzzle: no

### F33 — Jump to the statue, and land on the tram
- Kind: said-awkwardly
- Topic: vocabulary/extend-action
- Construct: a destination for jumping
- Found by: reader
- Wanted: You say where you are jumping, and you jump there.
- First attempt:
```chord
extend action jumping
  grammar
    jump or leap to the destination
```
- What happened: The first attempt is the line the intent suggests. Scratch copy: it compiles, and `jump to the fountain` on the Fountain Terrace lands you on the tram. The room's clause has no way to ask what was named. The story spells the places out as fixed words, which are read and then forgotten. In the finished story `jump to the statue` from the terrace lands on the tram, and `jump to the tram` from the gantry lands in the statue's palm.
- Final form: e021-low-gravity-olympics.story:1162
```chord
    jump or leap east
    jump or leap up
    jump or leap to [the] tram or roof or gantry or statue or palm or hand
    jump or leap across
```
- Cost: Five grammar lines that look like directions and mean nothing. A player who names the wrong place is moved without a remark.
- Changed the puzzle: no

### F34 — What Lio feels and Mags knows
- Kind: wrong-silently
- Topic: characters-and-conversation/feelings-and-knowledge
- Construct: character lines with no effect
- Found by: reader
- Wanted: Lio is generous and sorry, and likes you. Mags saw him, and is wary of you.
- First attempt:
```chord
  feels wary of the player
  knows lio-at-the-hurdles, witnessed, certain
```
- What happened: The lines compile and nothing in play depends on them. Scratch copy: I took out both `feels` lines, both `knows` lines, `burdened by`, the judge's `stubborn`, `answers honestly`, `never breaks a promise` and `temperament`, and changed Lio's `generous, remorseful` to `honest`. All of the play script printed the same words. Mags has a declared state `wary` beside `feels wary`, and her lines ask only about the state. F17 says this of the judge's principles, and F15 of the burden; it is true of nearly every line about character in the story.
- Final form: e021-low-gravity-olympics.story:1009
```chord
  feels wary of the player
  knows lio-at-the-hurdles, witnessed, certain
  states: wary, trusting, signed
```
- Cost: Each person is described twice, once in lines that read like the intent and once in the states that do the work. Nothing tells the author that the first set is unused.
- Changed the puzzle: no

### F35 — A protest begins with two words
- Kind: said-awkwardly
- Topic: vocabulary/define-action
- Construct: words that must open a command
- Found by: reader
- Wanted: You must begin the protest with the words "with respect".
- First attempt:
```chord
extend action giving
  grammar
    with respect give the item to the recipient
```
- What happened: The first attempt is the line the intent suggests. Scratch copy: it compiles and gives the form, but the judge's clause cannot ask which wording was typed, so he answers with Rule 21 to a player who has just said the words. `with respect, give form to judge`, with the comma, is "I don't understand that." The story makes the words a separate command, which changes a state on the judge, and the protest asks for that state. The state is never taken back, so the words count from the carpet, before anything is handed over, and at any time after.
- Final form: e021-low-gravity-olympics.story:1122
```chord
  the player must see the judge: respect-to-nobody
  change Judge Prewitt to addressed
  phrase respect-paid
```
- Cost: A state, `addressed`, that only remembers that a command was typed, with `stiff` as its opposite, which nothing reads. An action of six lines for two words of courtesy.
- Changed the puzzle: the words come some time before the protest, and do not open it
