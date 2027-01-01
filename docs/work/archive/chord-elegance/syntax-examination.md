# Chord's syntax, examined, 2026-12-29

David asked what is working, what is not, what is awkward and what is missing, so that Chord can be cut to the smallest syntax that still carries every feature added since June (D19).

**The evidence.** 43 complete stories in Chord 4.5.0 (67,530 lines) and their friction logs; the grammar, `packages/chord/chord.ebnf`; and counts of each form in those stories and in the 182 story directories elsewhere in the repository.

**Its limits.** The corpus stories were given their topics, so a form's use there shows it was tried, not that authors would choose it. The counts come from text searches. How entries are grouped, and every proposal here, is one reader's judgement. Nothing proposed has been built.

## The size of it

The grammar has 222 productions. There are 38 kinds of top-level block (33 `define` words, two `override` forms, `extend action`, `remove from action`, `import phrasebook`), about 45 kinds of line in a `create` block, 31 statements and 27 predicates.

Six `define` words are used by none of the 43 stories and by at most one directory elsewhere: `ambient`/`layer`, `profile`, `code`, `honor`, `temperament`, `topic`.

## What works

These were logged as reading like the intent, again and again, and the reduction must not touch how they read:

- **Named conditions**, with `each`, `any` and `no` over them (393 written, in all 43 stories).
- **Clause heads**: `on the player taking`, `after the player opening`, `on every turn while`.
- **`must` lines**, when they are allowed.
- **A trait that speaks, with each thing's own words for the line** (700 overrides, in all 43).
- **`phrase detail while …`** (510, in all 43).
- **Several `is blocked while` lines on one exit.**
- **Goals written in the words of actions**: `seek`, `say`, `move to`, and a story's own verb.
- **Gestures chosen by a declared state** in `define manner`.
- **Conversation beats** with parting and resuming.
- **Sequences**: `3 turns later`, `when the lamp becomes lit`.
- **`has seen`, `has examined`, `remembers`, `must be remembered`.**
- **Sounds heard near and from afar.**

## What is awkward

Stories that logged each, out of 43:

| Stories | What |
|---|---|
| 30 | placing a thing in a room whose name has no `the` (`in Exchange Street` is refused or never matches) |
| 26 | several statements under one condition, or an "otherwise" |
| 24 | a thing or person cannot answer the story's own verb in its own block; it needs a trait |
| 23 | `must` cannot start with a person's name |
| 18 | a goal that repeats, or that changes something when it ends |
| 16 | a timer of N turns, or one that repeats; its length is a list of made-up names |
| 13 | nothing outside a machine can read its state |
| 13 | `then asks` takes no condition, and works only in a topic row |
| 12 | changing another person's mood or feeling |
| 11 | `is` with a plural name; `are` is refused |
| 9 | a state invented only to mean "not yet" |
| 8 | the same statements needed in two places |
| 8 | two independent facts about one person |

The code shows the same thing:

- **456 neighbouring pairs of `… when X` and `… when not X`**, in all 43 stories.
- **241 runs of lines repeating one condition**, 555 lines, in 41 stories.
- **149 of 307 traits are carried by one thing**, in 39 stories.
- **2,532 `singular` or `plural` words and 455 `singular of` / `plural of` corrections**, in all 43.
- **43 copies of `before the game starts` / `change the player to …`**, one in every story.

## What does not work

- **The character words.** 22 stories logged that personality, temperament, `never`, `protects`, `honor`, `answers honestly` or `knows` made no difference. In about twenty of them the lines were taken out of a copy, and the played text did not change.
- **`voice`, `on silence` and `on leaving` in an exchange, `on showing`, `blocking`, `arrival`**: accepted, and nothing happens.
- **Forms that compile and then fail or go quiet**: K1 to K59 in `confirmed-failures.md`. Many are the same few causes: a word dropped after the part the parser understood, a rule that holds in one block and not in another, a condition read at another moment than the page suggests.

## What is missing

What authors reached for and could not say, by number of stories:

| Stories | What |
|---|---|
| 18 | counting, adding, or comparing two numbers |
| 13 | printing a number in a sentence (it can be done, and few find how) |
| 13 | a principle of the author's own |
| 12 | making somebody lose face, or noticing it |
| 11 | a beat that waits until the player asks |
| 8 | a follower, or an influence, only while something is so |
| 7 | answering TELL differently from ASK |
| 5 | an order given to a person: `tom, open the gate` |
| 5 | one piece of scenery in several regions |
| 4 | random without repeating the last one |

## Why it is bigger than it needs to be

Seven ideas each have several spellings.

| Idea | Spellings today | Proposed |
|---|---|---|
| **choosing** | a `when` on each line, `select on`, opposite named conditions, two clauses with `while` | `when … otherwise … end when`, and the one-line `when` |
| **being in a state** | `states`, `define machine` with its own states, `define chapters` | `states`, with what moves them |
| **time passing** | `define timer`, `define sequence`, counters with `on every turn` | `define sequence`, which can be started, stopped and repeated |
| **words** | `define phrase`, `define phrases`, `define phrasebook`, `use phrasebook`, `override message`, `override messages`, a trait's `phrases`, text under a `phrase` line, `first time`, `room name` | `phrase <name>` with an optional `while`, wherever it stands |
| **talking** | `define topics`, `greetings`, `exchange`, `initiative`, `manner`, `conversation` | `define talk`, and `define conversation` for a story told in beats |
| **what a person is like** | 14 lines and 8 `define` words | see the open question |
| **naming a thing** | `proper`, `singular`, `plural`, `singular of`, `plural of`, `is`/`are`, with and without `the` | the name as written in `create` |

## The reductions

1. **One branch.** `when <condition>` with lines under it, `otherwise`, `end when`. Its condition is read once. `select on` goes. `select randomly` and the others stay, because they choose by chance.
2. **Any verb, in any block.** `on the player testing` works in the relay's own block whether the platform or the story made the verb. A trait is then only for behaviour that is shared.
3. **States that move.** A `states` line may say which act moves it to which state. `define machine` and `define chapters` go: a chapter is a state of the story with a title. Each `states` line on a thing is a fact of its own, so two lines are two facts.
4. **One clock.** A sequence can be started, stopped, restarted and marked `repeating`. Waiting is `3 turns later`, never a list of names. `define timer` goes.
5. **One way to hold words.** `define phrases while <condition>` is a phrasebook. A platform message is a phrase with the platform's name. A room's name and its first-visit text are phrases of the room.
6. **Two talking blocks.** `define talk for Moss` holds what he says when met, on return, about a subject, and in a silence. A question carries its answers under it, so `define exchange` and `then asks` go. Gestures are lines in the same block with a `while`. `define conversation` stays for beats, and a beat can wait `when asked`.
7. **Names as written.** `create the relay` is "the relay", `create Moss` is "Moss", and either can be written later with or without its article. `is` and `are` both work. `plural` is written only for a plural thing. `proper` and `singular` go.
8. **One way to pass values.** `with a = x and b = y`, for phrases, traits and events alike.
9. **No opening ritual.** The one `playable` person placed with `starts in` is the player. `before the game starts` stays for stories with something to do there.

## One scene, before and after

**Before.** Chord 4.5.0. It compiles, and it plays as meant.

```chord
define action testing
  grammar
    test the target
  the target must be reachable
  otherwise refuse nothing-to-test

define trait testable-relay
  on the player testing
    phrase relay-hums when the relay is sound
    phrase relay-clicks when the relay is tripped
    start warning when the relay is tripped
    change Moss to worried when the relay is tripped
  end on
end trait

define machine the safety chain
  starts sound
  state sound
    when pulling the relay: tripped
  state tripped
    on enter
      change the relay to tripped
      phrase chain-trips
    end on
    on exit
      change the relay to sound
    end on
    when pushing the relay: sound
end machine

define timer warning
  first-turn
  second-turn
  third-turn
    A bell rings somewhere below.
end timer

create the Motor Room
  a room

  Grease and warm copper.

create the relay
  a thing, singular, scenery, pullable, pushable, testable-relay
  in the Motor Room
  states, reversible: sound, tripped

  A relay in a glass case.

create Moss
  a person, proper
  in the Motor Room
  states, reversible: easy, worried
  mood calm

  Moss keeps the motors.

define greetings for Moss
  first time:
    phrase moss-hello
  on return:
    phrase moss-again
end greetings

define topics for Moss
  about "relay":
    phrase moss-asks-key when Moss is worried
    phrase moss-shrugs when Moss is not worried
  about "key":
    phrase moss-asks-key
    then asks moss-key
end topics

define exchange moss-key for Moss
  answer "yes":
    phrase moss-thanks
    change Moss to easy
  answer "no":
    phrase moss-frowns
end exchange

create Wren
  a person, proper
  playable
  starts in the Motor Room

  The new hand.

before the game starts
  change the player to Wren
end before
```

**After.** Proposed. No compiler reads this yet.

```chord
define action testing
  grammar
    test the target
  otherwise refuse nothing-to-test

create the Motor Room
  a room

  Grease and warm copper.

create the relay
  a thing, scenery, pullable, pushable
  in the Motor Room
  states: sound, tripped
    pulling: tripped
    pushing: sound

  A relay in a glass case.

  on the player testing
    when the relay is tripped
      phrase relay-clicks
      start warning
      change Moss to worried
    otherwise
      phrase relay-hums
    end when
  end on

  when the relay becomes tripped
    phrase chain-trips
  end when

define sequence warning
  3 turns later
    phrase bell-below
end sequence

create Moss
  a person
  in the Motor Room
  states, reversible: easy, worried

  Moss keeps the motors.

define talk for Moss
  on meeting:
    phrase moss-hello
  on return:
    phrase moss-again
  about "relay":
    when Moss is worried
      phrase moss-asks-key
    otherwise
      phrase moss-shrugs
    end when
  about "key":
    phrase moss-asks-key
    answer "yes":
      phrase moss-thanks
      change Moss to easy
    answer "no":
      phrase moss-frowns
end talk

create Wren
  a person, playable
  starts in the Motor Room

  The new hand.
```

It is shorter, about 60 lines against 76, but the larger gain is in what an author no longer has to know: a trait to let one relay be tested, a machine whose state has to be copied on to the relay, a timer made of three empty names, and a second block for the answer to a question.

## What this would do to the size

Of the 38 top-level blocks, these go or fold into another: `machine`, `timer`, `chapters`, `phrase`, `phrasebook`, `import phrasebook`, `override message`, `override messages`, `topics`, `greetings`, `exchange`, `initiative`, `manner` (thirteen), and `talk` is new. That leaves 26 before the character words are settled, and as few as 18 after.

## Not looked at closely

Vehicles, expanses and sailing have about twenty lines of their own. They are used by few stories and describe one subject, so they do not weigh on an author who has no ship. Channels, browser classes and media were hardly tried by the corpus.

## Open questions

1. **The character words.** The 14 lines are `mood`, `feels`, `knows`, `thinks`, `spreads`, `resists`, `influence`, `temperament`, `never`, `protects`, `honor`, `answers honestly`, `burdened by`, `code`. The 8 blocks are `mood`, `personality`, `temperament`, `fact`, `profile`, `code`, `honor`, `topic`. `mood`, `feels`, `knows` and `influence` have uses an author can see. The rest mostly do not. They were built since June, so whether they are folded into one line, or taken out until something reads them, is David's to say.
2. **Numbers.** 18 stories wanted to count, add or compare. That is an addition, and the smallest useful one is not worked out here.
3. **`must` and `refuse when`.** Both read well, and both are used in nearly every story (590 and 655 lines). They are opposites, so one could go. This page keeps both and only lifts their restrictions.
