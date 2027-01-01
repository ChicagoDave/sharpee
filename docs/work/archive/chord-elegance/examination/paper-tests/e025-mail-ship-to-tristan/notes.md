# Paper test: The Mail for the Far Island

The story is [`e025-mail-ship-to-tristan.reduced.story`](e025-mail-ship-to-tristan.reduced.story), all of it, by hand, in the draft. No compiler has read it. Only the grammar, its account and the 4.5.0 story were used, so "today" below means what the 4.5.0 words say, not what was seen in play.

It was written three times, because the draft was corrected after the first pass and again after the second. In sections 1 to 3 the text and the draft blocks of P1 to P24 are from the first pass, and are kept as they were. The lines "Second pass" and "Third pass" say how each stood after that pass, and a finding with no third line did not change. P25 to P28, with their blocks, are from the second pass. The story file, P29 to P32 and sections 4 to 6 are the third.

## 1. What the draft could not carry

**P1. A topic that is refused only in some situations.** The Cape will not repeat a message it has just given.

```chord docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.story:812
  about "the letter", "letters", "the mail", "the message", "the posting", "the sender", "the telegram":
    refuse when the-wire is fresh: cape-said-that
    refuse when the-wire is recent: cape-said-that
    make the Cape operator know the-wire, told, certain
    change the Cape operator to heard
    change the long envelope to singled-out when the long envelope is in the wire rack
    phrase cape-on-the-letter
```

`refuse when` is gone, `refuse` takes no `when` in the grammar, and a topic row takes no `while`. A clause on asking covers all of the operator's topics, and cannot name one by its quoted words. The refusal became an ordinary phrase:

```chord
  about "the letter", "letters", "the mail", "the message", "the posting", "the sender", "the telegram":
    phrase cape-said-that when wire-just-told
    phrase cape-on-the-letter when not wire-just-told
    change the Cape operator to heard when not wire-just-told
    change the long envelope to singled-out when not wire-just-told and the long envelope is in the wire rack
    make the Cape operator know the-wire, told, certain when not wire-just-told
```

The answer is now a conversation that took place and not a refusal. Every line of the row must also carry the opposite condition (see P6).

**Second pass**: settled. A row may have a `while` (R70), so the refusal is a refusal again, in a row of its own above the other. It costs a second copy of the subject (P25).

**P2. "Anyone but him" as the other thing in a clause.** The form is signed by one man, and handed back by everybody else.

```chord docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.story:510
  after the player giving
    phrase form-is-for-the-sender when not Mr Penhallow has the withdrawal form
    phrase form-signed when Mr Penhallow has the withdrawal form
    move the long envelope to Mr Penhallow when Mr Penhallow has the withdrawal form
    change the withdrawal form to signed when Mr Penhallow has the withdrawal form
    change Mr Penhallow to relieved when Mr Penhallow has the withdrawal form
    move the withdrawal form to the player
  end after
```

A head takes a name or `anything`, and nothing for "anything else" or for a list of people. A clause for Mr Penhallow followed by one for `anything` would make the second a fallback, which R18 forbids. A `while` cannot say it either, because the account asks it before the act, when he does not have the form yet. So the two situations stay in one clause, told apart by `when`:

```chord
  after the player giving the withdrawal form to anything
    phrase form-is-for-the-sender when not Mr Penhallow has the withdrawal form
    phrase form-signed when Mr Penhallow has the withdrawal form
    move the long envelope to Mr Penhallow when Mr Penhallow has the withdrawal form
    change the withdrawal form to signed when Mr Penhallow has the withdrawal form
    change Mr Penhallow to relieved when Mr Penhallow has the withdrawal form
    move the withdrawal form to the player
```

For the same reason, the pouch still needs four clauses with one answer, for the four people who are not Ruth Rook (`docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.story:690` to `:704`). With `anything`, they would also catch Ruth when neither of her refusals holds.

**Second pass**: not settled. A head still cannot say "anyone but him" or name several people. The body stays in one clause, and now reads `when Mr Penhallow does not have the withdrawal form`; the pouch keeps its four clauses.

**Third pass**: settled for the form, and not for the pouch. For the form, the second clause could be given its own reason, because where the form is now tells who was given it: `giving the withdrawal form to Mr Penhallow while Mr Penhallow is owned-up`, then `giving the withdrawal form to anything while Mr Penhallow does not have the withdrawal form`. The obvious opposite, `while Mr Penhallow is not owned-up`, would have been wrong: a form given to Agnes while he is owned-up would get no answer. For the pouch no reason could be written. Its clauses refuse, so they are asked before the pouch has gone anywhere, and `Ruth Rook is not here` fails when Agnes has followed the skipper into the Post Room. The four clauses stay.

**P3. A temperament that weighs honor.** This line is left out, as R60 says:

```chord docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.story:895
  temperament love over honor
```

The account says such lines changed nothing in play. What is lost is the author's statement that Agnes puts love before honor. No other pair of forces says it.

**Second pass**: not settled, and by a ruling (R60). The line stays out.

## 2. What it carried worse

**P4. Six refusals in a row, in the story's main action.**

```chord docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.story:121
  refuse when the player is not in the Cockpit: not-at-the-tiller
  refuse when anchored: she-is-anchored
  refuse when running: already-about
  refuse when head-heavy: misses-stays
  refuse when bow-light: falls-off
  refuse when Hal is not in the Foredeck: nobody-at-the-jib
  send the Constant Ellen to the Anchorage
  change the story to running
  phrase comes-about
```

```chord
  on the player tacking while the player is not in the Cockpit
    refuse not-at-the-tiller

  on the player tacking while the player is in the Cockpit and anchored
    refuse she-is-anchored

  on the player tacking while the player is in the Cockpit and running
    refuse already-about

  on the player tacking while the player is in the Cockpit and old-tack and head-heavy
    refuse misses-stays

  on the player tacking while the player is in the Cockpit and old-tack and bow-light
    refuse falls-off

  on the player tacking while the player is in the Cockpit and old-tack and in-trim and Hal is not in the Foredeck
    refuse nobody-at-the-jib

  on the player tacking while the player is in the Cockpit and old-tack and in-trim and Hal is in the Foredeck
    send the Constant Ellen to the Anchorage
    change the story to running
    phrase comes-about
```

The body of 9 lines became 16, not counting blank ones. "The player is in the Cockpit" is written six times and "in the Cockpit and not under way or anchored" four times, even with a new named condition, `old-tack`. The old list reads as a check list. In the new one, the reader has to compare long lines to find the word that differs. Another refusal in the middle would mean editing every clause after it, and nothing warns the author who misses one. It also took some working out to see that `in-trim` is exactly "not head-heavy and not bow-light".

**Second pass**: settled by R69. Each clause gives only its own reason, the condition `old-tack` is gone, and what the act does stands as bare lines at the end. The body is 15 lines and the longest head 60 characters. It is a check list again, in the original's order.

**Third pass**: the bare lines are a clause again, `on the player tacking while Hal is in the Foredeck`, which makes 16 lines. See P30 for what that head tells a reader.

**P5. The same with the radio, where the conditions are not exclusive.**

```chord docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.story:797
  refuse when the player is not in the Radio Nook: not-at-the-set
  refuse when the radio is off: set-is-off
  refuse when cape-deaf: only-static
  refuse when the Cape operator is in the Radio Nook: already-through
  move the Cape operator to the Radio Nook
  phrase cape-answers
```

```chord
  on the player calling while the player is not in the Radio Nook
    refuse not-at-the-set

  on the player calling while the player is in the Radio Nook and the radio is off
    refuse set-is-off

  on the player calling while the player is in the Radio Nook and the radio is on and cape-deaf
    refuse only-static

  on the player calling while the player is in the Radio Nook and the radio is on and not cape-deaf and the Cape operator is in the Radio Nook
    refuse already-through

  on the player calling while the player is in the Radio Nook and the radio is on and not cape-deaf and the Cape operator is not in the Radio Nook
    move the Cape operator to the Radio Nook
    phrase cape-answers
```

The last two heads have four conditions each and differ by one `not`. The body goes from 6 lines to 11.

**Second pass**: settled by R69, in the same way. The body is 10 lines, and no head has more than one condition.

**Third pass**: the bare lines are a clause again, `while the Cape operator is not in the Radio Nook`, which makes 11 lines.

**P6. A row whose lines all repeat one condition, in an order that matters.** This is the cost of P1. Today two refusals stop the row, and the lines after them are plain. In the draft four lines end in `not wire-just-told`. `make the Cape operator know` had to move to the end, because it may be what makes the topic fresh: left first, as the original has it, the lines after it could read their condition as false and say the wrong thing. An author would easily get this wrong.

**Second pass**: settled by R70. The second row holds the original's lines in the original's order, with nothing repeated on them.

**Third pass**: the second row now has a `while` of its own, on its head and not on its lines. See P32.

**P7. A thing repeats the requirement of the action it answers.** The action says "you must be on deck", and today the envelope need not know it.

```chord docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.story:774
define action jettisoning
  grammar
    throw or toss or drop the item overboard
    throw or toss or drop the item in or into [the] sea
  the item must be held
  refuse when the player is not in the Deck: not-on-deck
  otherwise refuse keep-that

define trait overboardable
  on the player jettisoning
    lose letter-drowned when the long envelope's second-thoughts is at least 1
    phrase sure-of-that when the long envelope's second-thoughts is 0
    raise the long envelope's second-thoughts by 1
  end on
end trait
```

```chord
  on the player jettisoning while the player is in the Deck and the long envelope's second-thoughts is at least 1
    lose letter-drowned

  on the player jettisoning while the player is in the Deck and the long envelope's second-thoughts is 0
    phrase sure-of-that
    raise the long envelope's second-thoughts by 1
```

Below deck, the action's own clause and the envelope's would both hold unless the envelope says `in the Deck` as well. A thing's author must now know every clause of the action. The draft does not say which of the two is asked first (P10), so I wrote it out. The gain is that the trait, which only the envelope had, is gone.

**Second pass**: settled. The action's own clauses are asked first and a refusal stops the rest, so the envelope no longer mentions the deck.

**P8. Requirements turned round.** `must have` and `must reach` read well. Their opposites do not.

```chord docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.story:635
  on the player weighing
    the player must reach the letter scale: needs-scale
    phrase weighs
  end on
```

```chord
  on the player weighing while not the player can reach the letter scale
    refuse needs-scale

  on the player weighing while the player can reach the letter scale
    phrase weighs
```

There is no `cannot reach`. `holding` has its own trap:

```chord
  on the player giving the withdrawal form to Mr Penhallow while not holding the long envelope and Mr Penhallow is owned-up
    refuse form-needs-the-letter
```

Written in the old order, `while Mr Penhallow is owned-up and not holding the long envelope`, it reads as if he were the one not holding it. The grammar takes both, and gives `holding` to the player in both.

**Second pass**: settled by R72. The heads say `the player cannot reach the letter scale` and `the player does not have the withdrawal form`. With R69 the form's clause says only `while not holding the long envelope`, so nobody can be mistaken for the holder.

**P9. Long heads.** The heads for the pouch, the form and the envelope name both things and then the situation. Three run past 130 characters. The act and the two names are repeated in every clause of the set: "on the player giving the withdrawal form to Mr Penhallow while Mr Penhallow is" stands three times in a row, for three states that were three short lines (`docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.story:503` to `:507`).

**Second pass**: settled in part. The heads that lost a repeated condition are short, and three still pass 100 characters, all for the pouch and Ruth Rook. The act and both names still stand in every clause of a set.

**Third pass**: better again. The clauses after Ruth Rook takes the pouch state one reason each. Three heads still pass 100 characters, two for the pouch and one, new, for the form. The longest is 134.

**P25. (New in the second pass.) A topic with two rows is named twice, in full.** This is what P1 costs now.

```chord
  about "the letter", "letters", "the mail", "the message", "the posting", "the sender", "the telegram" while the-wire is fresh or the-wire is recent:
    refuse cape-said-that
  about "the letter", "letters", "the mail", "the message", "the posting", "the sender", "the telegram":
    make the Cape operator know the-wire, told, certain
    change the Cape operator to heard
    change the long envelope to singled-out when the long envelope is in the wire rack
    phrase cape-on-the-letter
```

The seven wordings stand twice. If an author adds an eighth to one row and not the other, nothing warns them, and the refusal is lost for that wording. The draft also does not say what "the first on its subject" means when two rows share some wordings and not all.

**Third pass**: half settled. Two rows are on one subject for each word that both list, so rows may share some words and not all. The seven wordings still stand twice. A wording left out of one row now gets no answer in that situation, where before the refusal was lost.

## 3. What the draft does not say

**P10. Which clause is asked first when they stand in different blocks.** The grammar says "the first from the top". The envelope has the trait `letter`, with a clause on showing, and a clause of its own on showing it to Mr Penhallow.

```chord docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.story:648
  on the player showing
    phrase penhallow-too-relieved when Mr Penhallow is here
  end on
```

```chord docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.story:739
  on the player showing to Mr Penhallow
    refuse when the long envelope is unremarked: penhallow-one-letter-like-another
    change Mr Penhallow to shaken when Mr Penhallow is composed
    phrase penhallow-sees-it
  end on
```

```chord
  on the player showing
    phrase penhallow-too-relieved when Mr Penhallow is here
```

```chord
  on the player showing the long envelope to Mr Penhallow while the long envelope is unremarked
    refuse penhallow-one-letter-like-another
```

The trait stands higher in the file. By the letter of the rule it would answer, and the scene in which he sees his letter would never play. Nothing is said about a thing against its trait, or a thing against an action. I guessed that the thing's own clause comes before its trait's, and the action's requirements before both.

**Second pass**: settled: the action's own clauses, then the thing's, then its traits'. The envelope's scene is safe. What happens when the first of these answers without refusing is P28.

**Third pass**: settled further. Every refusal, in any block, is asked before any clause does its work.

**P11. Whether only one `on every turn` or `after` clause answers.** The rule is for "several clauses [that] answer one act". The story header has three `on every turn` clauses, and more than one can hold in a turn. These two both hold if the skipper leaves the nook as the half hour strikes:

```chord docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.story:28
  on every turn while the Cape operator is in the Radio Nook and cape-deaf
    phrase cape-signs-off when the player is in the Radio Nook
    move the Cape operator offstage
  end on

  on every turn while the Cape operator is in the Radio Nook and the player is not in the Radio Nook
    move the Cape operator offstage
  end on
```

I guessed that every one that holds runs. Because of that guess the clause that turns the chronometer over keeps `select on`: split into two by its state, the first would make the second true. For `after`, I guessed that only the first runs.

**Second pass**: settled. Every `on every turn` and every `after` clause that holds runs. My guess for `after` was wrong, and the story did not depend on it, because its `after` clauses exclude each other. The chronometer keeps `select on` for the reason given.

**Third pass**: changed. In one block only the first `after` clause that holds runs, which was my first guess. Every `on every turn` clause that holds still runs, so the chronometer keeps `select on`.

**P12. When an `after` clause asks its `while`.** The account says "before the act" of `while` on a clause, without saying whether that covers `after`.

```chord docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.story:682
  after the player giving to Ruth Rook
    lose notice-served when Mr Penhallow is not relieved and the registered pouch's doubts is at least 1
    phrase ruth-warns when Mr Penhallow is not relieved and the registered pouch's doubts is 0
    move the registered pouch to the player when Mr Penhallow is not relieved
    raise the registered pouch's doubts by 1
    win mail-delivered when Mr Penhallow is relieved
  end after
```

```chord
  after the player giving the registered pouch to Ruth Rook while Mr Penhallow is not relieved and the registered pouch's doubts is at least 1
    lose notice-served

  after the player giving the registered pouch to Ruth Rook while Mr Penhallow is not relieved and the registered pouch's doubts is 0
    phrase ruth-warns
    move the registered pouch to the player
    raise the registered pouch's doubts by 1
```

The second clause raises the counter that the first asks about. I put the clause for "at least 1" first, so that the first warning cannot end the story under either reading. P2 depends on the same point.

**Second pass**: not settled. The rule now names only `on` clauses as asked before the act. I kept the order that is safe under either reading.

**Third pass**: still not said, and it no longer matters to this story. Every `after` clause here gives the same result under either reading.

**P13. When a clock moves, and what can be asked of it.** The story counts its hours and minutes by hand, which is what `define clock` is for.

```chord docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.story:15
  on every turn
    raise the minutes by 5
    raise the hours by 1 when the minutes is at least 60
    set the hours to 0 when the hours is at least 24
    select on the chronometer's state
      when quiet-hour
        change the chronometer to cape-hour when the minutes is at least 60
      when cape-hour
        change the chronometer to quiet-hour when the minutes is at least 60
    end select
    set the minutes to 0 when the minutes is at least 60
```

```chord docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.story:44
define counter hours starts 15
define counter minutes starts 5

define condition cape-deaf: the chronometer is quiet-hour or the minutes is at least 30
```

```chord
define clock ship-time
  60 minutes make an hour
  24 hours make a day
  each turn takes 5 minutes
  starts at 15 hours and 5 minutes

define condition cape-deaf: the chronometer is quiet-hour or the ship-time's minutes is at least 30
```

```chord
  on every turn while the ship-time's minutes is 0
    select on the chronometer's state
      when quiet-hour
        change the chronometer to cape-hour
      when cape-hour
        change the chronometer to quiet-hour
```

- The account does not say whether the clock moves before or after the `on every turn` clauses of the same turn. I guessed before. If it is after, the Cape opens and closes one turn later than today.
- The account shows `{the building-time's minutes}` in a text only. I guessed that a condition can ask it too, as the grammar allows.
- I guessed that `24 hours make a day` brings the hours back to 0, and that `starts at` may leave out the day.
- A clock cannot be asked "is it an even hour", so the chronometer keeps its two states.

**Second pass**: settled, apart from the hours in P26. The clock moves before the `on every turn` clauses, has hours and minutes without being told, and starts at `15:05`. The chronometer keeps its two states: twelve ranges, one for each even hour, would be the only other way to say it.

**P14. A number in a text with a word before it.** The original has `{number:hours}`.

```chord docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.story:1313
  clock-on-the-hour:
    The hands stand exactly on the hour of {number:hours}.
  clock-reads:
    The hands stand at {number:minutes} minutes past the hour of {number:hours}.
```

```chord
  clock-on-the-hour:
    The hands stand exactly on the hour of {the ship-time's hours}.
  clock-reads:
    The hands stand at {the ship-time's minutes} minutes past the hour of {the ship-time's hours}.
```

The grammar keeps "every marker of 4.5.0" and does not list them, and the account says only that the bare name prints the figures. I guessed that `number:` prints figures today, and dropped it. If it prints words, the text changes. Whether `{number:the ship-time's hours}` is allowed is not said.

**Second pass**: not settled. The markers of 4.5.0 are still not listed. The guess stands.

**P15. What a clause inside an action looks like, and where the act itself goes.** The account says a refusal in an action "becomes a clause, as in change 7", and shows none. The grammar still allows bare statements in an action. Those would run when no clause answers, which is a fallback. I guessed `on the player tacking while …` for everything, with what the act does as the last clause (see P4).

**Second pass**: settled by the rule on bare lines, which are what the action does when no clause of its own and no thing answers. Tacking and calling now end in bare lines, as in 4.5.0. No example in the account shows it.

**Third pass**: settled, and the other way. An action with clauses has no bare lines, so what tacking and calling do is a last clause with its `while`. The three other actions have no act of their own.

**P16. The owner's name in a trait, and the joining word.** Both things must be named, but a trait's owner is a different letter each time.

```chord docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.story:652
  after the player inserting
    phrase nothing-to-go-on when it is in the wire rack and the Cape operator is waiting
    phrase not-this-one when it is in the wire rack and the Cape operator is heard
    change the long envelope to singled-out when the long envelope is in the wire rack and the Cape operator is heard
  end after
```

```chord
  after the player inserting it in the wire rack while the Cape operator is waiting
    phrase nothing-to-go-on

  after the player inserting it in the wire rack while the Cape operator is heard
    phrase not-this-one
    change the long envelope to singled-out when the long envelope is in the wire rack
```

I guessed `it`. The joining word "comes from the action's grammar", and the author of a story does not see the platform's grammar: `in`, `into` and `inside` are all possible, and "inserting" is not what a player types. The account does not say whether `giving` with no second thing, as in `on the player giving` in the same trait, is still allowed. The grammar takes it, so I kept it.

**Second pass**: settled. `it` is the owner, the joining word may be any in the action's grammar, and an act is written as the player types it, so the head is `after the player putting it in the wire rack`. That `giving` may stand with no second thing is still only in the grammar.

**P17. `some`.** The rules at the top of the grammar speak of a thing "created with `the`, `some` or no article". `ARTICLE` in the same file is `the`, `a` and `an`.

```chord docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.story:602
create the flour aka cargo, sacks, mailbags
  a thing, singular, scenery
```

```chord
create some flour aka cargo, sacks, mailbags
  a thing, singular, scenery
```

As the production stands, the thing would be called "some flour", and `the flour` would not find it. I took the rules at the top to be right, and used `some` for eleven things.

**Second pass**: settled. `some` is in `ARTICLE`.

**P18. `singular of`.** The comment on `composition` says it is "never" asked for, and the production still has it.

```chord docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.story:453
create the radio aka set, wireless
  a thing, singular of radios, scenery, switchable, starts off
```

```chord docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.story:479
create the chart aka chart of skerrow
  a thing, singular of charts, scenery
```

```chord
create a radio aka set, wireless
  a thing, scenery, switchable, starts off
```

I dropped it from both. Whether the player can still type "radios" is not said.

**Second pass**: settled. It may be written and is never asked for. I left it out. Whether "radios" is still understood without it is not said.

**P19. Which kinds need `singular`, and what the article does for a place.** The rule names "a thing or door". It does not say whether a container, a supporter or a vehicle counts as a thing. I kept `singular` on the ketch, which has no article:

```chord docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.story:196
create the Constant Ellen
  a vehicle, singular, proper
```

```chord
create Constant Ellen
  a vehicle, singular
```

It is also not said whether the article of a room is printed, as "the Cockpit", in its heading. I followed the examples, which write `create the Motor Room`.

**Second pass**: settled. Every kind but a person, a room and a region counts as a thing, so the ketch keeps `singular`. A room's heading prints no article.

**P20. Whether `arrives at` works for a ship on open water.** The account shows a tram at a stop. Here the ship is sent across an expanse to a landmark.

```chord docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.story:37
  on every turn while running and the Constant Ellen is at the Anchorage
    change the story to anchored
    phrase anchor-down
  end on
```

```chord
  when the Constant Ellen arrives at the Anchorage while running
    change the story to anchored
    phrase anchor-down
```

I guessed that it works, since `is at` does. It also says the line comes after the platform's own, which for a ship may be a line this story does not expect.

**Second pass**: not settled. The only example is still a tram at a stop.

**Third pass**: settled. A vehicle arrives when it comes to be at the place, however it got there.

**P21. How near `holding` is.** `the player must have` becomes `holding` in the account. The story's letters sit in a pouch that the player carries. Neither file says whether a thing in a carried pouch is held. I guessed that `holding` means what `must have` and `the player has` mean.

```chord docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.story:507
    the player must have the long envelope: form-needs-the-letter
```

```chord
  on the player giving the registered pouch to Ruth Rook while no stray-letter and not holding the withdrawal form and Mr Penhallow is relieved
    refuse ruth-wants-the-form
```

**Second pass**: not settled. Neither file says whether a thing in a carried pouch is held, or whether `holding` and `have` differ.

**P22. Which failures the default responses cover.** `nothing named`, `out of reach` and `cannot be …` do not name what answers when `the crewman must be visible` or `the item must be held` fails.

```chord docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.story:137
  the crewman must be visible
  otherwise refuse not-crew
```

```chord
define action ordering
  grammar
    send or order the crewman forward or fore
    send or order the crewman to [the] jib or foredeck
    send or order the crewman to [the] jib sheet
    tell the crewman to go forward or fore
  the crewman must be visible

  default responses
    cannot be ordered:
      You can only give orders to the crew.
```

I gave the third and left the rest to the platform. `nothing named` has no use in this story: two of the actions take no object, and the patterns of the other three always name one. The account does not say whether such an action may leave it out.

**Second pass**: settled in part. `no answer` is what is said when nothing in the story answers, and the three phrases have their names back. What answers when `must be visible` or `must be held` fails is still not said.

**P23. Whether "no clause is a fallback" reaches the lists inside a goal.** The entries of `say to the player:` are tried in order, and the last has no condition.

```chord docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.story:916
    say to the player:
      phrase agnes-dock-road-asked when Agnes Rook is asked
      phrase agnes-dock-road
```

The form is marked "keep", so I left both lists as they are (the other is Hal's, `hold their tongue`).

**Second pass**: settled in effect. A last clause may now stand with no condition, so a last entry may too. The list itself is not mentioned.

**Third pass**: settled by R77. Both lists now have a `when` on every entry: `hold their tongue when in-trim`, and `phrase agnes-dock-road when Agnes Rook is not asked`.

**P24. A counter named with its article.** `raise the minutes by 5` works today (`docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.story:16`). In the grammar `counter-ref` is a bare word, though R12 says that a name takes its article on any line. The clock took this story's two counters away, so no line of the draft depends on it.

**Second pass**: settled. `counter-ref` takes an article.

**P26. (New in the second pass.) Which hours a clock gives.** A clock may start at `3:05pm` or `15:05`. The story prints the hour in a sentence, and must print 16 at four in the afternoon, as the counter did.

```chord
define clock ship-time
  each turn takes 5 minutes
  starts at 15:05
```

The draft does not say whether `the ship-time's hours` is then 16 or 4, or whether the way the start is written decides it. I wrote `15:05`, and guessed 16, and a return to 0 at midnight.

**P27. (New in the second pass.) Two rules for clauses that look alike.** Among `on` clauses the first that holds answers. Among `after` clauses all that hold run. So an `on` clause may leave out what the ones above it say, and an `after` clause may not:

```chord
  after the player giving the registered pouch to Ruth Rook while Mr Penhallow is relieved
    win mail-delivered

  after the player giving the registered pouch to Ruth Rook while Mr Penhallow is not relieved and the registered pouch's doubts is at least 1
    lose notice-served

  after the player giving the registered pouch to Ruth Rook while Mr Penhallow is not relieved and the registered pouch's doubts is 0
    phrase ruth-warns
    move the registered pouch to the player
    raise the registered pouch's doubts by 1
```

If the last two were cut down as `on` clauses are, winning would also lose the game or bring the warning. The longest head in the story is one of these. The rule is stated in the grammar and not in the account, which says "One rule for several clauses: the first from the top that holds answers", with no exception.

**Third pass**: settled. `after` clauses are read as `on` clauses are, so Ruth Rook's three say `while Mr Penhallow is relieved`, `while the registered pouch's doubts is at least 1` and `while the registered pouch's doubts is 0`.

**P28. (New in the second pass.) Whether a thing's clause that answers without refusing stops its trait's.** The rule says the thing's clauses are asked, "then" each trait's, and that "a refusal stops them all". The envelope's own clause does not refuse.

```chord
  on the player showing the long envelope to Mr Penhallow
    change Mr Penhallow to shaken when Mr Penhallow is composed
    phrase penhallow-sees-it
```

```chord
  on the player showing
    phrase penhallow-too-relieved when Mr Penhallow is here
```

If the trait is still asked, he sees the letter and goes to pieces, and then says that it is nothing to do with him. The rule is said to be as in 4.5.0, and the original has the same two clauses, so it plays as the original does. The words of the draft do not say which that is.

**Third pass**: settled in words: with no refusal, each block runs its own one clause. So both lines are said, he goes to pieces, and then calls it nothing to do with him. The draft says this is as in 4.5.0. I kept the two clauses as they are. If 4.5.0 says only the first, this is a difference in play, and it could not be put right in the trait, because nothing asks whether `it` is the long envelope.

**P29. (New in the third pass.) A thing's descriptions are now read from the top, and two of Agnes Rook's may never be said.** The rule lists "a thing's descriptions with `while`" among what is read from the top. It does not say "as in 4.5.0".

```chord docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.story:900
  phrase detail while Agnes Rook is in the Saloon:
    She has her hands folded on a book she is not reading.
  phrase detail while Agnes Rook is in the Skerrow:
    She is looking at everything as if it might have been moved.

  phrase detail while Agnes Rook is offended:
    She has turned her shoulder to you. It would be as well to let her alone for a while.
  phrase detail while Agnes Rook is interrupted:
    She has something to say to you. Her eyes go from the envelope to Mr Penhallow and back.
```

She starts in the Saloon and is moved only to Skerrow, so one of the first two always holds. If only the first that holds is said, the player never sees that she has turned her shoulder, or that she has something left to say. If 4.5.0 says every one that holds, this plays differently, and both facts could be told only by writing out each pair. I kept the order. The other `detail` lines in the story exclude each other.

**P30. (New in the third pass.) The head of the clause that does the work names only the last obstacle.**

```chord
  on the player tacking while Hal is not in the Foredeck
    refuse nobody-at-the-jib

  on the player tacking while Hal is in the Foredeck
    send the Constant Ellen to the Anchorage
    change the story to running
    phrase comes-about
```

Read alone, the second head says that the ketch goes about whenever Hal is forward. The other five needs are above it. The head is also tied to the clause just before it. If an author adds a seventh refusal at the end, the last `while` has to be changed as well, or the new refusal must go higher up. If the last two are not exact opposites, there is a case in which nothing answers. The draft gives no warning of that, and does not say what the player then sees from an action, such as this one, with no `no answer` line.

**P31. (New in the third pass.) Whether two clauses that name different people are for one act.** The pouch has a clause each for Hal, Agnes, Mr Penhallow and Enoch Marl, with no `while`, beside two for Ruth Rook.

```chord
  on the player giving the registered pouch to Hal
    refuse pouch-is-for-the-post-room

  on the player giving the registered pouch to Agnes Rook
    refuse pouch-is-for-the-post-room

  on the player giving the registered pouch to Mr Penhallow
    refuse pouch-is-for-the-post-room

  on the player giving the registered pouch to Enoch Marl
    refuse pouch-is-for-the-post-room
```

Each is the only clause for its person, so I read it as standing alone. If "one act" means giving the pouch to anybody, each of the four needs a `while`, and there is no true one to write.

**P32. (New in the third pass.) The opposite of a reason with `or` in it.** The Cape's first row says `the-wire is fresh or the-wire is recent`.

```chord
  about "the letter", "letters", "the mail", "the message", "the posting", "the sender", "the telegram" while the-wire is not fresh and the-wire is not recent:
    make the Cape operator know the-wire, told, certain
    change the Cape operator to heard
    change the long envelope to singled-out when the long envelope is in the wire rack
    phrase cape-on-the-letter
```

The author has to turn `or` into `and` and put `not` in both halves. It is easy to write `is stale` instead, which looks like the opposite and leaves out a message that was never given. Apart from the form in P2, it was the only hard one. The eight other last clauses have a plain opposite.

## 4. What it carried better

- The clock. Two counters and a clause of twelve lines became three lines and a clause of six.
- The anchor. "When the ship arrives" says what is meant, where the old clause asked every turn.
- The traits `deckhand` and `overboardable`, each made for one owner, are gone. Hal and the envelope answer for themselves.
- `after the player putting the registered pouch on the counter` is clear. `putting the counter` was not.
- Ruth Rook's three outcomes, winning, warning and losing, are three clauses with one reason each, in place of five lines, four of which ask whether Mr Penhallow is relieved.
- A refusal and its reason make a short clause, and a list of them keeps the original's order.
- The signing of the form is a clause of its own, with no `when` on its lines. The original asked who had the form on five lines.
- Every clause says when it runs, so a clause can be read without looking for the one it stands in for. P30 is the other side of that.
- The Cape's refusal is the first of two rows, and the other row is what the operator says.
- `does not have`, `cannot reach` and `switching on` are plain English.
- `proper` and 42 uses of `singular` are gone, with all 80 `end` lines. `in the Skerrow`, which nobody would say, is `in Skerrow`.

## 5. What would play differently

- **Mr Penhallow starts burdened** (R61). The line `burdened by the-survey` is unchanged, and by change 36 he would be closer to breaking from the start. No topic or condition in the story asks whether he is `clear`, so I expect no other words. The files do not say whether a person who breaks says something of their own accord.
- **The clock** (P14, P26) plays the same if the guesses are right. If not, it prints other figures. The anchor is no longer in doubt.
- **Agnes Rook's descriptions** (P29) and **the envelope shown to Mr Penhallow** (P28) play the same only if 4.5.0 already does what the draft now says.
- **Articles.** Everything that can be listed was given `a` or `an`, and the ketch, the Skipper and the people have none, so lists read as now. The sea, the wind and the bow have `the`, and the flour, kelp and black sand have `some`. They are scenery, so I expect no list to print them. "Constant Ellen" has no article, to match `proper`. `create the Constant Ellen` would read better, and would change the story.

One difference from the first pass is gone. Asking the Cape twice is refused again, as in 4.5.0.

I checked each last clause that had no `while` in the second pass against the cases it used to catch. Each new `while` is the exact opposite of the one above it, so no case is lost: carrying a bag or not, anchored or not, in reach of the scale or not, Hal bristling or not, Hal forward or not, the operator there or not, the envelope `unremarked` or `singled-out`, and `second-thoughts`, which only goes up from 0. The Cape's row is P32.

## 6. Counts

| | 4.5.0 | First pass | Second pass | Third pass |
|---|---|---|---|---|
| Non-blank lines | 1278 | 1222 | 1223 | 1227 |
| `end` lines | 80 | 0 | 0 | 0 |
| Non-blank lines without the `end` lines | 1198 | 1222 | 1223 | 1227 |
| Clauses, `on` and `after`, with `on every turn` | 42 | 68 | 66 | 69 |
| Of those, with a `while` | 6 | 43 | 35 | 45 |
| Clauses on what the player does | 35 | 62 | 60 | 63 |
| Of those, with a `while` | 0 | 37 | 29 | 39 |
| Longest clause head, in characters | 98 | 144 | 140 | 134 |
| Clause heads over 100 characters | 0 | 10 | 3 | 3 |
| `create` blocks | 92 | 92 | 92 | 92 |
| Actions | 5 | 5 | 5 | 5 |
| Traits | 4 | 2 | 2 | 2 |
| Topic rows | 27 | 27 | 28 | 28 |
| Phrases under `define phrases` | 136 | 133 | 136 | 136 |
| Named conditions | 12 | 14 | 12 | 12 |

Without the `end` lines, the draft is 29 lines longer than 4.5.0. The third pass is four lines longer than the second: a head each for the clauses that tacking and calling end in, and two for the form.

Draft forms used in the third pass: 42 `create a` or `an`, and 11 `create some`; 7 `singular` in place of 49; names with no article; 39 clauses with a `while` for one reason each; 10 heads with acts joined by `or`; 21 heads with both things named; 1 act of two words; 2 traits moved into their owner's block; 3 `default responses`, each a `no answer` with a phrase; 2 topic rows with a `while`; 2 `say to` lists with a `when` on every entry; 1 `define clock`, and its values named in 2 texts; 1 `arrives at`; 1 `holding`. No greeting has a `while`: Mr Penhallow's first greeting is two phrases with a `when` each, and reads better as one row.

Not in the story, and so not tested: feelings, machines, joined stages of a timer (all four of Agnes's stages speak, so each stays one turn), values passed to a phrase, `position` blocks, `route` sections, `then asks`, and a clock asked with `is at` or `from … until …`.

Accounted for, against the original:

- The traits `deckhand` and `overboardable` are in Hal's block and the long envelope's.
- The counters `hours` and `minutes` are the clock.
- The header's clause for the anchor is in the block of the Constant Ellen.
- `temperament love over honor` is left out (P3).
- Every other block, clause, row, phrase and text is there, and the player's text is word for word apart from the value names in P14.
