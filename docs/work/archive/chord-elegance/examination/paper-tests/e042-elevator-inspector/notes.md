# Notes: The elevator inspector in the reduced syntax

The story is `e042-elevator-inspector`, "Going Up". The whole of it is rewritten in [`e042-elevator-inspector.reduced.story`](e042-elevator-inspector.reduced.story). Nothing has been compiled or played. "The account" is `reduced-syntax.md`, and "the grammar" is `reduced-chord.ebnf`. A guess is marked as one.

There have been three passes, and the draft was corrected before the second and the third. The text and the draft blocks of P1 to P26 are from the first pass, and the line that begins "Second pass" says how each stood then. P27 to P32 are from the second pass. A line that begins "Third pass" stands under each finding that the third pass changes, and is the last word on it. The story file, P33 to P36 and sections 4 to 6 are of the third pass.

## 1. What the draft could not carry

Everything in the story has a line in the draft. Two of those lines go against the draft as it is written.

### P1. An answer to any question that no topic covers

```chord docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.story:1186
  on the player asking
    phrase voice-anything
  end on
```

I tried the same lines, with no `while`:

```chord
  on the player asking
    phrase voice-anything
```

The lift voice has topic rows, a conversation, and this clause for every other question. The clause is a fallback, and its situation is "no row matched", which no condition can say. The rule at the top of the grammar says that no clause is a fallback (R18). The comment on `clause-form` implies that a clause on asking without a `while` is read after the topics. I relied on the comment.

**Second pass**: Settled. A clause with no `while` may stand last (R69), and the draft now calls that an ordinary form. That such a clause on asking comes after the topic rows is still only implied, by the words "one on asking or telling with a `while` is read before the topics".

**Third pass**: Open again. No clause may be a default now, and this one is a default in everything but name: it answers the questions no row covers. A `while` could not be written, because no condition says "no topic covers it". I left the clause with no `while`, since it is the only one of its kind in the block. By the letter of the rule it then means every time the player asks, and the draft does not say that the topic rows still go first. Text under `no answer` in an extended `asking` would answer for every person in the story, and not only for the voice.

### P2. A thing whose other name is a number

```chord docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.story:853
create button four aka 4, four, fourth
  a thing, singular, scenery, wants-a-working-car, floor-button with landing the Fourth Floor
```

```chord docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.story:922
create the dark buttons aka 1, 2, 3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 20, 21, 22, 23, 24, 25, 26, 29, 30, 32, 33, 34, 35, 36, 37, 38, 39
  a thing, plural, scenery
```

I kept both `aka` lists word for word. In the grammar a `name` begins with a `WORD`, and a `WORD` begins with a letter, so `aka 4` and the 34 numbers of the dark buttons cannot be written. PUSH 4 is the natural command in a lift. I take this to be a fault of the grammar file and not a decision.

**Second pass**: Settled. `aka` now takes a number.

## 2. What it carried worse

### P3. A long list of requirements repeats itself at every step

```chord docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.story:165
define trait signable-certificate
  on the player signing
    the player must have the pen: need-pen
    the player must be in the Lobby: sign-in-lobby
    refuse when Ruthanne is not in the Lobby: sign-needs-ruthanne
    the controller must be sound: sign-relay-out
    refuse when the jumper lead is in the terminals: sign-lead-in
    the key switch must be run: sign-on-test
    the trunk must be proven: sign-landing
    the hose cabinet must be known: sign-one-way
    refuse when Ruthanne is guarded: sign-manager
    win certified
  end on
end trait
```

These are three of the ten clauses that take its place, the fifth, the ninth and the last:

```chord
  on the player signing while holding the pen and the player is in the Lobby and Ruthanne is in the Lobby and the safety chain is sound and the jumper lead is in the terminals
    refuse sign-lead-in
```

```chord
  on the player signing while holding the pen and the player is in the Lobby and Ruthanne is in the Lobby and the safety chain is sound and the jumper lead is not in the terminals and the key switch is run and the trunk is proven and the hose cabinet is known and Ruthanne is guarded
    refuse sign-manager
```

```chord
  on the player signing while holding the pen and the player is in the Lobby and Ruthanne is in the Lobby and the safety chain is sound and the jumper lead is not in the terminals and the key switch is run and the trunk is proven and the hose cabinet is known and Ruthanne is plain
    win certified
```

- Nine requirements were nine lines. They are now ten clauses that state 54 conditions between them.
- The last two heads are over 280 characters long and differ in one word. The grammar gives no way to go on to a second line.
- To add a requirement in the middle, an author edits every clause below it. A slip there leaves a case that no clause covers, and nothing in the text shows it.
- The old lines read as a checklist, which is what an inspector's form is. The new ones hide the one condition that matters in each clause at the end of its line.
- Named conditions would shorten the lines. They would not reduce the number of clauses, and each name would be there only to serve this rule.

**Second pass**: Settled (R69). It is ten clauses with nine conditions, one for each reason, and the last has none. The longest head has 65 characters. It reads as a checklist again, and a new requirement is one new clause. It takes 20 lines where 4.5.0 took ten.

**Third pass**: Still settled. The last clause now says `while Ruthanne is plain`, so there are ten clauses with ten conditions.

### P4. A guard in one trait is now written in every clause it guards

```chord docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.story:92
define trait wants-a-working-car
  on the player pushing, before floor-button, before last-of-the-day
    refuse when the controller is tripped: brake-is-down
    refuse when the key switch is test: car-on-test
    refuse when the inspection switch is inspection: car-on-inspection
    refuse when over-limit: overloaded
  end on
end trait

define trait floor-button
  data
    landing: entity

  on the player pushing
    stop dwell
    move lift four to its landing
    phrase floor-called
  end on
end trait
```

```chord
define trait wants-a-working-car
  on the player pushing while the safety chain is tripped
    refuse brake-is-down

  on the player pushing while the safety chain is not tripped and the key switch is test
    refuse car-on-test

  on the player pushing while the safety chain is not tripped and the key switch is run and the inspection switch is inspection
    refuse car-on-inspection

  on the player pushing while the safety chain is not tripped and the key switch is run and the inspection switch is normal and over-limit
    refuse overloaded

define trait floor-button
  data
    landing: entity

  on the player pushing while fit-to-run
    stop dwell
    move lift four to its landing
    phrase floor-called
```

- In 4.5.0 the guard stood in one trait. The clauses it guards, which are `floor-button`, button nineteen and the call button, did not know about it.
- A clause must now state its whole situation, so all of them say `while fit-to-run`. That is six clauses, counting the four of button nineteen.
- `fit-to-run` has to be the exact opposite of the four refusals taken together. The story happened to have that condition already, for the lift voice. If a fifth refusal is added and the condition is not changed, two clauses answer one push.
- The guard's own four clauses repeat the conditions above them, as in P3.

**Second pass**: Settled for a clause in a trait. Between blocks the rule is the one of 4.5.0, and a refusal stops the rest, so the guard's four clauses state one reason each and `floor-button` states none. It is not settled for a clause in the thing's own block: see P27.

**Third pass**: Settled for a clause in the thing's own block too. See P27.

### P5. The two buttons on the car top

```chord docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.story:1021
  on the player pushing
    the inspection switch must be inspection: box-dead
    refuse when the controller is tripped: brake-is-down
    kill the player shaft-ceiling when lift four is at the Fortieth Floor and the up button is warned
    phrase ceiling-warning when lift four is at the Fortieth Floor and the up button is fresh
    change the up button to warned when lift four is at the Fortieth Floor
    phrase creeping-up when lift four is not at the Fortieth Floor
```

```chord
  on the player pushing while the inspection switch is normal
    refuse box-dead

  on the player pushing while the inspection switch is inspection and the safety chain is tripped
    refuse brake-is-down

  on the player pushing while the inspection switch is inspection and the safety chain is not tripped and lift four is at the Fortieth Floor and the up button is warned
    kill the player shaft-ceiling

  on the player pushing while the inspection switch is inspection and the safety chain is not tripped and lift four is at the Fortieth Floor and the up button is fresh
    phrase ceiling-warning
    change the up button to warned

  on the player pushing while the inspection switch is inspection and the safety chain is not tripped and lift four is not at the Fortieth Floor
    phrase creeping-up
```

Two conditions, the switch and the brake, open three of the five clauses, and open two of the four on the down button. They are the least interesting part of each head and they come first. In 4.5.0 they were said once for each button and then forgotten.

**Second pass**: Settled (R69). The switch and the brake are named once for each button, and the last clause of each has no `while`.

**Third pass**: Still settled. The last clause of each button now says where the lift is not, `while lift four is not at the Lobby`.

### P6. Work that several situations share is copied into each

```chord docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.story:117
  on the player pushing
    stop dwell
    phrase floor-called when lift four is not dined
    phrase odd-stop-wedged when lift four is dined and the wedge is stuck
    phrase odd-stop-refused when lift four is dined and the wedge is pulled and the controller is not bypassed
    phrase odd-stop-opens when lift four is dined and doors-will-open
    move lift four to the Nineteenth Floor when not (lift four is dined and doors-will-open)
    move lift four to the Unnumbered Landing when lift four is dined and doors-will-open
    restart dwell when lift four is dined and doors-will-open
    award odd-floor when lift four is dined and doors-will-open
    change lift four to idle
  end on
```

```chord
  on the player pushing while fit-to-run and lift four is not dined
    stop dwell
    phrase floor-called
    move lift four to the Nineteenth Floor
    change lift four to idle

  on the player pushing while fit-to-run and lift four is dined and the wedge is stuck
    stop dwell
    phrase odd-stop-wedged
    move lift four to the Nineteenth Floor
    change lift four to idle

  on the player pushing while fit-to-run and lift four is dined and the wedge is pulled and the safety chain is not bypassed
    stop dwell
    phrase odd-stop-refused
    move lift four to the Nineteenth Floor
    change lift four to idle

  on the player pushing while fit-to-run and lift four is dined and doors-will-open
    stop dwell
    phrase odd-stop-opens
    move lift four to the Unnumbered Landing
    restart dwell
    award odd-floor
    change lift four to idle
```

Stopping the timer and setting the lift back to `idle` belong to all four situations and are written four times. Each clause is easier to follow than the old body, where five lines carried the same condition. But if the last line is left out of one clause, the tenant's day is not reset in that case only, which is a hard fault to find. `on the player pushing while fit-to-run` with ten `when` lines would also be legal. The draft does not say which of the two an author should choose.

**Second pass**: Not settled. The heads are short now, but `stop dwell` and `change lift four to idle` are still written four times, and the move to the Nineteenth Floor three times. One clause with `when` lines is still the other way to write it.

**Third pass**: Not settled, and there is more of it. The answers of `which-floor` now stand twice each, and `change lift four to idle` and `stop dwell` are written 14 times there where they were written seven times (P30).

### P7. A gap between clauses is silent

```chord docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.story:603
  on the player pulling
    the relay must be seated: relay-already-out
    change the relay to drawn
    phrase relay-comes-out
  end on
```

```chord
  on the player pulling while the relay is drawn
    refuse relay-already-out

  on the player pulling while the relay is seated
    change the relay to drawn
    phrase relay-comes-out
```

A body that checks and then acts covers every case, because whatever is not refused goes on. A set of clauses covers only what its heads say. If a third state is added to the relay, pulling it would presumably fall through to the platform's own pull. Two short clauses for a small act like this also take twice the heads.

**Second pass**: Settled. The last clause has no `while`, so nothing falls through. The danger has moved: see P31.

**Third pass**: Open again in part. The last clause has a `while`, so a case that no clause covers goes to the platform in silence once more. What the author can do about it is P34.

### P8. "During the hour of six" takes two conditions, and the short form is a trap

```chord docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.story:67
define phrasebook first-light while hour is 6
```

```chord
define phrasebook first-light while building-time is not before 6 hours and building-time is before 7 hours
```

The counter for the hour could be asked for the whole hour. The clock has `is at`, `is before` and `is after`, and none of them means "six or later", so it has to be `is not before 6 hours`. `is at 6 hours` looks right, and by my reading it holds for one minute out of sixty. For the other 59 turns the player would get the wrong sky, or none, and the author no message.

**Second pass**: Settled (R73). The line is now `while building-time is from 6:00am until 7:00am`, and `is at` is defined as the one turn the clock reaches the time. Whether `until` takes in its last minute is P32.

**Third pass**: Still settled. `morning` now says `while building-time is not before 7:00am`. `is after 7:00am` would be the easy thing to write, and would leave the turn at seven o'clock with no sky.

### P9. The minute alone is longer to ask for

```chord docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.story:1135
  goal the-paperwork, low
    active when minute is less than 10 and hour is less than 8
```

```chord
  goal the-paperwork, low
    active when building-time's minutes is less than 10 and building-time is before 8 hours
```

Both goals run by the minute of any hour, so they need the figure and not the time. `minute` has become `building-time's minutes`, in three conditions and in one text. The clock has no words for something that comes round each hour.

**Second pass**: Not settled. No form says "every hour". The story still asks for the figure, which the grammar allows and the account does not mention in a condition. The other way is to list the ranges, and it needs only forms the draft describes:

```chord
define condition paperwork-time: building-time is from 5:00am until 5:10am or building-time is from 6:00am until 6:10am or building-time is from 7:00am until 7:10am

  goal the-paperwork, low
    active when paperwork-time
    wait for not paperwork-time
```

That plays the same here, because the story lasts under four hours. A story of a whole day would need 24 ranges for each goal. I kept the figure in the story because it is shorter and says what is meant.

**Third pass**: Not settled. The two goals are as they were. Since a range now ends when the clock reaches its second time, the version with ranges is exact.

## 3. What the draft does not say

### P10. When in a turn the clock moves

```chord docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.story:21
  on every turn
    raise minute by 1
    raise hour by 1 when minute is 60
    set minute to 0 when minute is 60
    set load to 0
    raise load by 80 when the player is in the Lift Car
    raise load by 400 when the trolley is in the Lift Car
    raise load by 120 when the trunk is in the Lift Car
    lose building-opens when hour is 8
  end on
```

```chord
    lose building-opens when building-time is at 8 hours
```

The old story raised its minute at the head of this clause, so the story was lost on turn 200, when the clock reached eight. The draft says only that each turn takes 1 minute. If the clock moves after the `on every turn` clauses have run, the ending comes on turn 201. The same doubt covers the chimes, the changes of phrasebook and both goals. I guessed that the clock moves first.

**Second pass**: Settled for the ending: the clock moves before the `on every turn` clauses, so the story is lost on turn 200. The rule does not name sequences, goals or phrasebooks. I take them to see the moved clock too. If 4.5.0 asks its goals before the header's clause raises the minute, they would start one turn sooner in the draft.

### P11. What `at` means, for a clock

```chord docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.story:81
define sequence the chimes
  at turn 80
    phrase chime-six
  at turn 140
    phrase chime-seven
  at turn 185
    phrase chime-quarter-to
end sequence
```

```chord
define sequence the chimes
  at 6 hours
    phrase chime-six
  at 7 hours
    phrase chime-seven
  at 7 hours and 45 minutes
    phrase chime-quarter-to
```

- `is at 8 hours` could mean eight o'clock exactly or the hour from eight to nine. I guessed exactly.
- Nothing says what happens when a turn is longer than a minute and steps over the time. With `each turn takes 7 minutes`, this story would never be at 8 hours, and could not be lost at eight. The same goes for a step of a sequence.

**Second pass**: Settled (R73). `is at` holds on the one turn that reaches or passes the time, so a turn of seven minutes cannot step over it. I take the same to hold for `at 7:45am` in a sequence.

### P12. How the figures of a clock are named, and where they may stand

```chord docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.story:1516
  the-time:
    It is {bare minutes} minutes past {bare hours}.
```

```chord
  the-time:
    It is {the building-time's minutes} minutes past {the building-time's hours}.
```

- The account shows `{the building-time's minutes}` "in a sentence". It does not say that a condition may use it. The grammar allows it, and both goals need it.
- The clock's own line says `an hour`, and the figure is presumably `hours`. The draft does not say who makes the plural.
- Whether it is `minutes is less than 10` or `minutes are` is not said, because R20 speaks only of a thing marked `plural`. I wrote `is`.

**Second pass**: Settled in part. A clock with no units of its own "has hours and minutes", so both figures have a name. That a condition may ask for a figure is still said only by the grammar. `is` or `are` after `minutes` is still open.

### P13. A value and a thing with the same name, inside a text

```chord docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.story:835
create the gauge aka load, needle
  a thing, singular, scenery
  in the Lift Car

  on the player examining
    phrase gauge-reads with total = load
  end on
```

```chord
create a gauge aka load, needle
  a thing, scenery
  in the Lift Car

  The needle stands at {load} kilos. There is a red line at 480.
```

`load` is the story's counter and is also another name for the gauge. In 4.5.0 the text used a name made for it, `total`. In the draft the text names the value where it stands, and `{load}` could print the number or "the gauge". I guessed the number. The old markers also began with `bare`, and the account drops it from its example without saying what becomes of it.

**Second pass**: Not settled. Neither `{load}` nor `bare` is mentioned.

**Third pass**: Settled for the name: a value comes before a thing's other names, so `{load}` prints the number. `bare` is still not mentioned.

### P14. The joining word of a clause with two things

```chord docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.story:585
  on the player inserting the jumper lead
    phrase lead-across
  end on
```

```chord docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.story:209
extend action inserting
  grammar
    bridge the container with the item
    clip the item to or onto or across the container
    connect the item to the container
```

```chord
  on the player inserting the jumper lead into the terminals
    phrase lead-across
```

- The account says that the joining word comes from the action's grammar. This action has at least the platform's words and `with`, `to`, `onto` and `across`. I guessed `into`, which none of the three files confirms.
- In `bridge the container with the item` the two things stand the other way round. Nothing says whether `bridging the terminals with the jumper lead` would be another way to write the same clause, or a mistake.

**Second pass**: Settled in part. Any joining words of the action's grammar will do, so `into` stands if the platform's INSERT has it, and `across` would do if not. Nothing is said of a pattern that names the two things the other way round.

### P15. Asking a person for a thing

```chord docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.story:1157
  on the player asking_for the drop key
    phrase ozzie-lends-key when Ozzie has the drop key
    phrase ozzie-key-lent when not Ozzie has the drop key
    move the drop key to the player when Ozzie has the drop key
  end on
```

```chord
  on the player asking Ozzie for the drop key while Ozzie has the drop key
    phrase ozzie-lends-key
    move the drop key to the player

  on the player asking Ozzie for the drop key while not Ozzie has the drop key
    phrase ozzie-key-lent
```

`asking_for` is one act in 4.5.0. Written as the player types it, it becomes `asking Ozzie for the drop key`, and only the word `for` tells it from asking about a topic. Asking with a `while` is read before the topics (R37), and nothing says that asking for a thing is kept apart from that. I guessed that it is.

**Second pass**: Settled (R75). The account uses these lines as its example and says that asking about the lead never reaches this clause. The clause for a key already lent now comes first, and the last has no `while`.

### P16. "The first from the top", when the clauses are in different blocks

```chord docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.story:93
  on the player pushing, before floor-button, before last-of-the-day
```

```chord
  on the player pushing while the safety chain is tripped
    refuse brake-is-down
```

A button here has clauses from two or three traits and its own block. The draft gives no order for them. It keeps `before` and `after` on a clause, which 4.5.0 used here for exactly that. I left them out, because clauses that state their whole situation do not need them. If that is right in general, it is not clear what those two words are still for.

**Second pass**: Settled. The order is stated: the action's own clauses, the thing's, then its traits as they are listed, and `before` and `after` change that. The guard is listed first on every button, so I still leave the two words out. The order brings P27 with it.

### P17. When a `when` in a body is asked

```chord docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.story:1044
    move the wedge here when the wedge is stuck and lift four is at the Unnumbered Landing
    move the wedge offstage when the wedge is stuck and lift four is not at the Unnumbered Landing
```

```chord
    set load to 0
    raise load by 80 when the player is in the Lift Car
    raise load by 400 when the trolley is in the Lift Car
    raise load by 120 when the trunk is in the Lift Car
```

The account says that `while` is asked before the act and `when` after it. This story needs more: each line must be asked when its turn comes, after the lines above it have run. The wedge appears only if the lift has just been moved by the `select on` above. The count of Ruthanne's askings is raised and then compared in the next line. I guessed that 4.5.0's behaviour stays.

**Second pass**: Settled. The grammar now says that a line sees what the lines above it did. The account's page on conditions still says only that `when` is asked after the act.

### P18. Whether a machine's lines may lean on each other

```chord docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.story:634
  state sound
    when pulling the relay while the key switch is test and the jumper lead is in the terminals: bypassed
    when pulling the relay: tripped
```

```chord
  state sound
    when pulling the relay while the key switch is test and the jumper lead is in the terminals: bypassed
    when pulling the relay while not (the key switch is test and the jumper lead is in the terminals): tripped
```

The second line is a fallback for the first. The rule in the grammar speaks of clauses that answer an act, and does not mention the lines of a machine. I wrote the condition out. If the rule does not reach machines, the shorter form could stay.

**Second pass**: Not settled in words. The rule still speaks of clauses that answer an act. Since a last clause may now stand without a `while`, I put the shorter line of 4.5.0 back, and guess that a machine's lines are read from the top.

**Third pass**: Settled. A machine's lines are read from the top. The second line stands beside the first for the same act, so I gave it a `while` again. See P35.

### P19. Whether phrasebooks may lean on each other

```chord docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.story:74
define phrasebook morning
```

```chord
define phrasebook morning while building-time is not before 7 hours
```

The old story's third phrasebook had no condition and served whenever the other two did not. The draft keeps `while` optional there and gives no rule for two that both hold. I wrote the condition out.

**Second pass**: Not settled in words. I put `define phrasebook morning` back without a condition, as in 4.5.0, and guess that phrasebooks are read from the top too.

**Third pass**: Settled. Phrasebooks are read from the top, and `morning` has its condition.

### P20. How often a goal runs when its line does not say

```chord docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.story:1210
  goal the-morning, low
    active when minute is less than 40
```

```chord
  goal the-morning, low
    active when building-time's minutes is less than 40
```

R41 adds `repeating` and `once`. What a goal does with neither word is not stated. "I make it at the same time every day" suggests that these two should come round each hour, but I cannot tell from the story file whether they do today. I added neither word, on the ground that the account says no story has to change.

**Second pass**: Settled. A goal with neither word runs once each time its `active when` becomes true, so both goals come round each hour, and neither line changes.

### P21. What asks for `singular`, and what became of `singular of`

```chord docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.story:1107
create the wristwatch aka watch
  a thing, singular of watches, wearable
```

```chord docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.story:799
create lift four aka lift, elevator
  a vehicle, singular, proper, scenery, condemnable
```

```chord
create a wristwatch aka watch
  a thing, wearable
```

```chord
create lift four aka lift, elevator
  a vehicle, singular, scenery, condemnable
```

- The rule speaks of "a thing or door". Lift four is a vehicle with no article. I kept `singular`.
- The comment on `composition` says `singular of` is never asked for, and the production still has it. I took it off the wristwatch, and I cannot tell what the player loses by that.
- The rule at the top of the grammar speaks of a thing created with `some`, and `ARTICLE` has only `the`, `a` and `an`.

**Second pass**: Settled. Every kind but a person, a room and a region counts as a thing, so lift four says `singular`. `singular of` may be written, so I put it back on the wristwatch. `some` is an article.

### P22. Which article everything else prints

```chord docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.story:1233
create the Inspector aka me
  a person, proper
```

```chord
create the Inspector aka me
  a person
```

R4 says that a list prints the article of the `create` line. It does not say whether the heading of a room does, so `create the Lobby` could give "the Lobby" as a title. The Inspector was `proper`, so "Inspector" was printed with no article. The draft would print "the Inspector". I kept `the`.

**Second pass**: Settled. A room's heading prints no article. A name created with none takes none in a sentence either, so I now write `create Inspector`, which prints what `proper` did.

### P23. The text of a default response has no name

```chord docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.story:180
define action signing
  grammar
    sign the paper
  the paper must be reachable
  otherwise refuse cannot-sign
```

```chord
define action signing
  grammar
    sign the paper
  the paper must be reachable

  default responses
    cannot be signed:
      Your signature would not improve it.
```

The old line named a phrase, which stood in `define phrases en-US` with the rest. The new text stands in the action and has no key. The draft does not say how a second language or a phrasebook would replace it. It also does not say what is printed for a heading that is left out. I guessed that it is the platform's own line.

**Second pass**: Settled in part (R71). The heading is `no answer` and a phrase stands under it, so `cannot-sign` and `cannot-condemn` are back in `define phrases en-US`. What a heading left out prints is still only implied, by "the first two lines replace the platform's own".

### P24. A thing with no description except the ones that have a `while`

```chord docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.story:283
create the leaving card aka card, envelope
  a thing, singular, signable-card
  on the desk
  states: blank, signed

  on the player examining
    phrase card-blank when the leaving card is blank
    phrase card-has-you when the leaving card is signed
  end on
```

```chord
create a leaving card aka card, envelope
  a thing
  on the desk
  states: blank, signed

  phrase description while the leaving card is blank:
    HAPPY RETIREMENT OZZIE, with a picture of a hammock. Nobody has
    signed it. He goes tomorrow.

  phrase description while the leaving card is signed:
    HAPPY RETIREMENT OZZIE. There is one signature in it, and it is
    yours.
```

The account's example of `phrase description while` is a room. I used it for four things, in place of a clause on examining. I guessed that it answers EXAMINE, that a thing needs no plain description beside it, and that the first whose `while` holds is the one printed. I kept clauses on examining where one text serves two things or where several lines are said together.

**Second pass**: Not settled. The rule about the first that holds speaks of clauses and not of texts, so I left every one of the ten conditions written out.

**Third pass**: Settled. A thing's descriptions with a `while` are read from the top. All ten had one already.

### P25. When the `while` of a moving, expiring or arriving clause is asked

```chord docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.story:1229
  when Dilys moves
    phrase dilys-comes when Dilys is here and hour is less than 8
  end when
```

```chord docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.story:32
  when dwell expires
    phrase car-stays when over-limit
    phrase car-leaves-with-you when not over-limit and the player is in the Lift Car
    phrase car-leaves-without-you when not over-limit and the player is in the Unnumbered Landing
    move lift four to the Lobby when not over-limit
  end when
```

```chord
  when Dilys moves
    phrase dilys-comes when Dilys is here and building-time is before 8 hours
```

`when Dilys moves` may take a `while`, and "Dilys is here" has a different answer before the move and after it. The rule about before and after speaks only of acts. I left the condition in the body, and left the four lines under `when dwell expires` as they were. The draft also does not say whether `move lift four to …` counts as an arrival for `when lift four arrives at`, so I did not use that form.

**Second pass**: Not settled. The draft now says when the `while` of an `on` clause is asked, and nothing about `after`, `moves`, `expires` or `arrives`. Whether `move lift four to …` counts as an arrival is still not said.

**Third pass**: Settled in part. A vehicle arrives when it comes to be at the place, however it got there, so `move lift four to …` counts. That rules the form out for `restart dwell`, because the car also comes to the hidden floor by the buttons on its top, and then the timer must not start. When the `while` of an `after`, `moves` or `expires` clause is asked is still not said.

### P26. Rooms as the arms of a `select on`

```chord docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.story:1028
    select on lift four's location
      when lobby
        move lift four to the Fourth Floor
      when fourth-floor
        move lift four to the Nineteenth Floor
```

```chord
    select on lift four's location
      when lobby
        move lift four to the Fourth Floor
      when fourth-floor
        move lift four to the Nineteenth Floor
```

I kept these lines. The rule about names says that one is written with its article or without one on any line, and here it must be a single word with hyphens, `fourth-floor`. The account lists this as still to mend. The two car top buttons need it for all eight floors.

**Second pass**: Not settled. The account still lists it as to be mended.

**Third pass**: Not settled. A machine may now be selected on, and nothing is said of a room.

## New findings of the second pass

P27, P28, P29 and P31 are of the second kind, worse or easier to get wrong. P30 and P32 are of the third.

### P27. A guard in a trait comes too late for the thing's own clause

```chord docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.story:932
create the call button
  a thing, singular, scenery, wants-a-working-car
  in the Landings

  A round button in a steel plate.

  on the player pushing
    phrase car-already-here when lift four is here
    phrase car-comes when lift four is not here
    stop dwell
    move lift four here
  end on
```

```chord
create a call button
  a thing, scenery, wants-a-working-car
  in the Landings

  A round button in a steel plate.

  on the player pushing
    phrase car-already-here when lift four is here
    phrase car-comes when lift four is not here
    stop dwell
    move lift four here
```

- The rule between blocks asks the thing's own clauses first and its traits after them. So the call button would say "The button lights" and move the lift before the guard in `wants-a-working-car` can refuse. `before <trait>` names a trait, and cannot put a trait's clause before the thing's own.
- "A refusal stops them all" may mean that every refusal is asked before anything is done. The draft does not say which.
- The rule is given as that of 4.5.0, so I took out the first pass's `while fit-to-run` and wrote the button as it was. It plays as today either way. If the first reading is right, the story has this fault now.
- It also undoes part of the first pass. I had moved `last-of-the-day` into button nineteen's block, since only that button has it. There it would come before the guard, or need `while fit-to-run` on all four clauses. I put it back in a trait of its own.

**Third pass**: Settled. Every refusal, in whichever block, is asked before any clause does its work, so the guard comes in time for the call button. `last-of-the-day` had no other reason to be a trait, so its clauses and its score are in button nineteen's block again, and none of them says `fit-to-run`.

### P28. A set of `after` clauses is not read as a set of `on` clauses is

```chord docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.story:1170
  after the player giving the leaving card
    phrase ozzie-gets-card when the leaving card is signed
    phrase ozzie-blank-card when the leaving card is blank
    change Ozzie to cheered when the leaving card is signed
    move the leaving card to the player when the leaving card is blank
  end after
```

```chord
  after the player giving the leaving card to Ozzie while the leaving card is signed
    phrase ozzie-gets-card
    change Ozzie to cheered

  after the player giving the leaving card to Ozzie while the leaving card is blank
    phrase ozzie-blank-card
    move the leaving card to the player
```

- Of several `on` clauses the first that holds answers. Of several `after` clauses every one that holds runs. The two look alike and stand side by side in Ozzie's block.
- An author who leaves the `while` off the last one, as is right for `on`, would have Ozzie take the signed card and then hand it back as empty.
- The two `after` clauses on button thirty-one are safe only in the order they stand in, or if both conditions are asked before either clause runs. The draft does not say which.

**Third pass**: Settled (R76). Several `after` clauses for one act are read as `on` clauses are. The two on button thirty-one no longer depend on their order.

### P29. A topic row with a `while` repeats its list of names

```chord docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.story:1286
  about "the jumper lead", "lead", "jumper", "the cable":
    phrase ozzie-no-lead when Ozzie is gloomy
    phrase ozzie-lends-lead when Ozzie is cheered and Ozzie has the jumper lead
    phrase ozzie-lead-lent when Ozzie is cheered and not Ozzie has the jumper lead
    move the jumper lead to the player when Ozzie is cheered and Ozzie has the jumper lead
```

```chord
  about "the jumper lead", "lead", "jumper", "the cable" while Ozzie is gloomy:
    phrase ozzie-no-lead
  about "the jumper lead", "lead", "jumper", "the cable" while Ozzie does not have the jumper lead:
    phrase ozzie-lead-lent
  about "the jumper lead", "lead", "jumper", "the cable":
    phrase ozzie-lends-lead
    move the jumper lead to the player
```

Three rows carry the same four names. The draft reads rows "on one subject" from the top, and does not say whether two rows are on one subject when their lists differ by a word. I used the form for three subjects, where one condition governed several lines. I left Ruthanne's row about the tenant with its `when` lines, because its list has eight names.

**Third pass**: Settled for the question about lists: two rows are on one subject for each word that both list. The repeated names remain, and the last row of each set now carries a condition as well.

### P30. The answers of an exchange cannot take a `while`

```chord docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.story:1365
  answer "ground", "g", "ground floor":
    phrase voice-ground when fit-to-run
    phrase voice-will-not when not fit-to-run
    change lift four to idle
    stop dwell
    move lift four to the Lobby when fit-to-run
```

```chord
  answer "ground", "g", "ground floor":
    phrase voice-ground when fit-to-run
    phrase voice-will-not when not fit-to-run
    change lift four to idle
    stop dwell
    move lift four to the Lobby when fit-to-run
```

A clause and a topic row may now state a situation, and an answer may not. All seven answers of `which-floor` still ask `fit-to-run` three times each, 21 times in all. This is no worse than 4.5.0, but the author has to remember which rows take a `while`.

**Third pass**: Settled (R78). All seven answers are now two rows each, `while fit-to-run` and `while not fit-to-run`. `fit-to-run` is asked 14 times and not 21. Each list of names is written twice, and the block grew from 42 lines to 63. Each row is easy to read.

### P31. The last clause does not say when it answers

```chord docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.story:186
define trait condemnable
  on the player condemning
    phrase condemn-first when the certificate is blank
    lose condemned when the certificate is hovering
    change the certificate to hovering
  end on
end trait
```

```chord
  on the player condemning while the certificate is blank
    phrase condemn-first
    change the certificate to hovering

  on the player condemning
    lose condemned
```

- The clause that loses the story has no condition. A reader has to work out from the clause above it that it means the second time.
- If the certificate is given a third state, condemning it in that state ends the story, with no message to the author. In the first pass such a case would have fallen through to the platform.
- The same holds for button nineteen. The rarest thing it does, opening on the hidden floor, stands under a bare `on the player pushing`, and moving that clause up one place breaks the puzzle.

**Third pass**: Settled (R77). `lose condemned` stands under `while the certificate is hovering`, and a third state would get the line under `no answer` and not the end of the story. Button nineteen's last clause says `while the safety chain is bypassed`. That is only its own reason, so a reader still needs the three above it to know that the lift is `dined` and the wedge is out.

### P32. Whether `until` takes in its last minute

```chord docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.story:67
define phrasebook first-light while hour is 6
  sky:
    There is a grey line along the river. It is still raining.
  lobby-light:
    The lights are coming on in rows.
end phrasebook

define phrasebook morning
```

```chord
define phrasebook first-light while building-time is from 6:00am until 7:00am
  sky:
    There is a grey line along the river. It is still raining.
  lobby-light:
    The lights are coming on in rows.

define phrasebook morning
```

At 7:00am exactly the old story had moved on to `morning`. If `until 7:00am` takes in seven o'clock, the sky changes one turn late. The two goals would be affected in the same way if they were written with ranges (P9). I guessed that it does not take it in.

**Third pass**: Settled. The range ends when the clock reaches seven.

## New findings of the third pass

P34 and P35 are of the second kind, worse or easier to get wrong. P33 and P36 are of the third.

### P33. Whether an exit and its closed form each need a `while`

```chord docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.story:248
  in to the Lift Car, one-way admits pushing
  in is blocked while lift four is not at the Lobby: car-elsewhere
```

```chord
  in to the Lift Car, one-way admits pushing
  in is blocked while lift four is not at the Lobby: car-elsewhere
```

Two lines stand beside each other for one direction, and the first has no `while`. The rule against defaults names clauses, rows, answers, greetings and more, and not exits. If it reaches them, all eight landings and the car top need a condition on the open line as well, which is the opposite of the one below it. I left the lines as they were.

### P34. The opposite of a state, by its name or with `not`

```chord docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.story:175
    refuse when Ruthanne is guarded: sign-manager
    win certified
```

```chord
  on the player signing while Ruthanne is guarded
    refuse sign-manager

  on the player signing while Ruthanne is plain
    win certified
```

- The last clause can say `while Ruthanne is plain` or `while Ruthanne is not guarded`. Today they mean the same.
- If she is given a third state, the first form leaves a gap. The player signs and is told that their signature would not improve it, and the author is told nothing. The second form covers the new state, and is a default in all but its look.
- The draft does not say which is meant. I used the name of the state wherever there are two, because it says when the clause answers.

### P35. The opposite of a reason with two parts

```chord docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.story:635
    when pulling the relay while the key switch is test and the jumper lead is in the terminals: bypassed
    when pulling the relay: tripped
```

```chord
    when pulling the relay while the key switch is test and the jumper lead is in the terminals: bypassed
    when pulling the relay while the key switch is run or the jumper lead is not in the terminals: tripped
```

The first line asks two things joined with `and`. Its opposite needs each of them turned round and `or` between them. That was the one `while` in the story that was hard to write. An author who keeps the `and` gets a relay that comes out with no effect on the brake when only one of the two is right, which is the mistake the puzzle is about. `not ( … )` is safer and reads worse.

### P36. A phrase that is there in case a thing has none of its own

```chord docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.story:1469
  floor-called:
    The doors close, and open again.
```

```chord
  floor-called:
    The doors close, and open again.
```

`floor-button` says `floor-called`, and each button has its own text for it. The one in `define phrases en-US` serves a button that has none. It is a default in the plain sense of the word, and no player ever sees it, because all seven buttons have their own. The draft does not say whether the rule reaches phrases. I kept it, so as to leave nothing out.

## 4. What it carried better

- **Requirements.** The certificate is a checklist again, with the reason for each refusal on its own line, and the last line says when it is signed.
- **The clock.** The three lines that counted minutes and hours are gone. `at 7:45am` stands where `at turn 185` did, which an author had to work out. All three chimes agree with the old turn numbers, counting from 4:40am. The clock itself is three lines.
- **The machine.** The controller no longer copies the state of the safety chain, and six lines and a `states` line went with the copies.
- **The time in a text.** The phrase is said from two places, and neither passes it anything.
- **A thing's own block.** Three traits that served one thing each are gone. The certificate, the leaving card and button nineteen can be read in one place.
- **Button nineteen.** Each of its four outcomes can be read by itself, and the condition `doors-will-open` is no longer needed.
- **Texts that depend on a state.** Ten texts moved beside the thing they describe, and their ten names are gone.
- **Asking and giving.** `asking Ozzie for the jumper lead while Ozzie is gloomy` is plain English.
- **Mr Lindgren's key.** The row about the lift asked where the lift was five times. It is now three rows with one short condition each.
- **The lift voice's answers.** Each answer has a row for a car that can run and a row for one that cannot.
- **The timer.** `opened for 2 turns` says what the empty name `lingering` did not.
- **`the lift voice asks which-floor`** says who asks.
- **The indent.** 95 `end` lines are gone and I did not miss them.

## 5. What would play differently

Nothing that I know of in the player's text or the course of play, if the guesses are right. Where they are not:

- If goals in 4.5.0 are asked before the minute is raised, both goals start one turn sooner (P10).
- If the lift voice's clause on asking means every time, the voice answers every question with the next floor on its list and never reaches its topics (P1).
- If 4.5.0 does ask a thing's own clauses before its traits, the call button works there with the brake down, and in the draft it is refused (P27). The text of the story shows that a refusal is what its author meant.
- The buttons with no article, such as button G, would be "button G" in a list and in a sentence, where 4.5.0 has an article. That is how the author wrote the names, so I left them.
- I left `status line:` out of the clock, so the turn count still shows, as in 4.5.0.

## 6. Counts

| | 4.5.0 | First pass | Second pass | Third pass |
|---|---|---|---|---|
| Non-blank lines | 1650 | 1576 | 1584 | 1604 |
| Non-blank lines without the `end` lines | 1555 | 1576 | 1584 | 1604 |
| `end` lines | 95 | 0 | 0 | 0 |
| Clauses that begin `on the player`, `after the player` or `on every turn` | 52 | 84 | 84 | 84 |
| Of those, with a `while` | 2 | 62 | 46 | 60 |
| Longest clause head, in characters | 125 | 283 | 125 | 125 |
| Topic rows and answers | 40 | 40 | 45 | 52 |
| Of those, with a `while` | 0 | 0 | 5 | 22 |
| `create` blocks | 87 | 87 | 87 | 87 |
| Traits | 8 | 5 | 6 | 5 |

Without the `end` lines the third pass is 49 lines longer than 4.5.0. The answers of `which-floor` account for 21 of them.

**Draft forms used**: `define clock` with no units of its own, `is at`, `is before`, `from … until …`, its times in a sequence, and its figures in a text and in conditions; `default responses` with `no answer` and a phrase (2 actions); a stage of a timer with its length (1); a machine asked its state (15 places); clauses read from the top, each with its `while`; a topic row with a `while` (8 rows, on 3 subjects); an answer with a `while` (14 rows); `phrase description while` (10); a value named in a text (3); the `route` section (1); a clause with two things as the player types it (9); acts joined with `or`; `are` for a plural thing; `does not have`; `<person> asks` (3); `a` or `an` in place of `singular` (35 things); a number as an `aka` name; no `proper`; no `end` lines.

**Draft forms the story had no use for**: feelings, moods that change, influences, `told about` and `asked about`, `beat, when asked`, `carries voices to`, requests to a person, one direction to two places, and `arrives at`.

**What is no longer there, and where it went**

- The traits `last-of-the-day`, `signable-card` and `signable-certificate` are in the blocks of button nineteen, the leaving card and the certificate.
- The condition `doors-will-open` is not needed, because the clauses above the last one have ruled out a stuck wedge.
- The counters `hour` and `minute` are the clock.
- The controller's states are the machine's.
- These phrases are now texts of a thing: `card-blank`, `card-has-you`, `cabinet-outside`, `cabinet-inside`, `odd-doors-above`, `odd-doors-level`, `odd-doors-free`, `other-doors`, `wedge-near`, `wedge-out-now`, `gauge-reads`.
- Every other block, topic, score and phrase is there. The player's text is word for word the same, apart from the three named values.
