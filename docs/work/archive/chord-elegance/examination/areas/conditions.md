# Conditions

How an author says what is true. Written in Phase 12, 2026-12-29, for Chord 4.5.0, under David's rule that every feature stays and only the syntax is trimmed (R10). "What it does in play" is quoted from two probes under [`../probes/`](../probes/) or taken from [`../rules/conditions.md`](../rules/conditions.md).

## In short

The area has 15 forms. 12 are kept, 2 become clauses of their own (R18), and 1 gains `are` (R20), all by David's rulings. No feature is dropped, and no new word is proposed.

**What works.**
- Conditions with names, with `any`, `no` and `each` over them. They read as an author would say them.
- `must` lines in a list, each with its own answer (`e003-F33`, `e006-F25`, `e018-F27`, `e021-F22`, `e030-F30`, `e039-F26`).
- Every test asks what its words say, but for where a thing is and who has it (K38, K58).

**What an author has to know that the feature does not need.**
- That `must` takes only some of what a condition takes. Seven stories.
- That a condition with a name cannot be required, and that its opposite has to be given a name of its own. Seven stories.
- That a plural thing takes `is`. Eleven stories.

**What does not work.**
- After `or`, a `must` line is dropped without a word (K29).
- `refuse when` is tried before `must` in a story action, whatever order they stand in (K47). Four entries.
- Two conditions that cannot both hold are often not seen to exclude each other (`e013-F22`, `e016-F10`, `e028-F6`, `e032-F14`).

**What is missing.**
- Several lines under one condition, in a body that is not a clause. In a clause R18 gives it.
- Counting what a condition holds for, comparing two counters everywhere, and adding up.
- A refusal that also changes something.

## One scene, before and after

Before, in Chord 4.5.0. It compiles.

```chord
define condition case-ready: the player has the coin and Rook is here
define condition case-not-ready: not case-ready

create the bell
  a thing, singular, scenery
  in the Yard

  A bell.

  on the player touching
    refuse when the coin is not here: no
    refuse when case-not-ready: no
    phrase yes when the pots is in the Yard
  end on
```

After, as David ruled (R18, R20). Not built.

```chord
define condition case-ready: the player has the coin and Rook is here

create a bell
  a thing, scenery
  in the Yard

  A bell.

  on the player touching while the coin is not here
    refuse no
  end on

  on the player touching while not case-ready
    refuse no
  end on

  on the player touching while case-ready and the pots are in the Yard
    phrase yes
  end on
```

## The forms

### `is-a` — Asking what a thing is
- What it is for: to ask what sort of thing it is.
- What the guide promises: `website/src/app/chord/guide/behavior/conditions/content.mdx:26` reads `` In full: `is a`/`is an` tests kind or trait, `is in` tests location, ``
- What it does in play: `probes/cn-asks` prints `The coin is minted.`
- Where it is used: 28 corpus stories, 100 lines; 1 repository stories, 1 lines.
- Friction: none that names it.
- What else says the same: nothing.
- Verdict: keep. Left to mend: `is minted` with no article is refused, and the message says there is no such trait when there is (`e021-F20`).
- Ledger rows: L37.

### `is-in` — Asking where a thing is
- What it is for: to ask where something is.
- What the guide promises: `website/src/app/chord/guide/behavior/conditions/content.mdx:26` reads `` In full: `is a`/`is an` tests kind or trait, `is in` tests location, ``
- What it does in play: it is true of what the player carries there (K38), and it is the word for a thing on a supporter too: a thing is put `on the ledge` and asked about `in the ledge`.
- Where it is used: 43 corpus stories, 735 lines; 9 repository stories, 446 lines.
- Friction: e001-F5 (wrong-silently), e016-F38 (said-awkwardly), e018-F10 (cannot-be-said), e018-F12 (wrong-silently), e031-F34 (two-ways), e044-F23 (said-awkwardly), e044-F50 (said-awkwardly)
- What else says the same: `is here`, for the player's own room.
- Verdict: keep. Left to mend: K38, and that `on the ledge` in a condition is read as a name (`e016-F38`, `e044-F50`).
- Ledger rows: L121.

### `is-state` — Asking what state a thing is in
- What it is for: to ask what state a thing is in.
- What the guide promises: `website/src/app/chord/guide/behavior/conditions/content.mdx:58` reads `` State words resolve against their subject: `when the cat is dozing` works ``
- What it does in play: `probes/cn-asks` prints `The coin is dull.` and, for a state the platform keeps, `probes/cn-asks` prints `The box is closed.`
- Where it is used: 43 corpus stories, 2726 lines; 19 repository stories, 793 lines.
- Friction: e021-F31 (said-awkwardly) The entries about `are` are in the report on things and names.
- What else says the same: nothing.
- Verdict: reword. David ruled on 2026-12-29 (R20): a plural thing takes `are`, and `is` still works beside it. Today `the pots are dull` is refused, and the author writes `the pots is dull`. Eleven stories logged it. ADR-327 (David, 2026-08-26) saw that this spelling would be everywhere and accepted it. R5 has the author mark such a thing `plural`, so the compiler knows.
- Ledger rows: L120.

### `has-holds-wears` — Asking who has what
- What it is for: to ask who has something, or wears it.
- What the guide promises: `website/src/app/chord/guide/behavior/conditions/content.mdx:29` reads `` `holds`, and `wears` test possession, and `can see` / `can reach` test ``
- What it does in play: `probes/cn-asks` prints `You have the coin.` It is true of a thing in a closed pouch the player carries (K58).
- Where it is used: 37 corpus stories, 213 lines; 9 repository stories, 52 lines.
- Friction: e001-F43 (diagnostic-misled), e009-F22 (diagnostic-misled), e022-F9 (said-awkwardly), e025-F34 (wrong-silently)
- What else says the same: nothing.
- Verdict: keep. Left to mend: `does not have` is taken for a name, and the message does not say to put `not` in front.
- Ledger rows: L122.

### `can-perceive` — Asking what someone can see, reach or hear
- What it is for: to ask what someone can see, reach or hear.
- What the guide promises: `website/src/app/chord/guide/behavior/conditions/content.mdx:30` reads `what the platform says the subject can see and touch: light, a closed`
- What it does in play: `probes/cn-asks` prints `You can see the coin.` and `probes/cn-asks` prints `Rook can hear the bell.` In the dark shed the player still sees the coin in hand.
- Where it is used: 5 corpus stories, 7 lines; 1 repository stories, 1 lines.
- Friction: e015-F24 (said-awkwardly), e027-F32 (read-well)
- What else says the same: nothing.
- Verdict: keep. Seven corpus lines use it.
- Ledger rows: L124, L223.

### `compare` — Comparing a number
- What it is for: to ask about a number.
- What the guide promises: the page on conditions does not have it.
- What it does in play: `probes/cn-asks` prints `Rook has three coins.` A counter against another counter is accepted on some lines and refused on others (`e004-F13`, `e018-F11`).
- Where it is used: 30 corpus stories, 188 lines; 4 repository stories, 22 lines.
- Friction: e004-F13 (diagnostic-misled), e007-F39 (said-awkwardly), e015-F17 (wrong-silently), e018-F11 (cannot-be-said), e018-F42 (said-awkwardly), e019-F5 (said-awkwardly), e019-F12 (cannot-be-said), e022-F41 (said-awkwardly), e023-F7 (said-awkwardly), e025-F32 (said-awkwardly), e027-F5 (said-awkwardly), e027-F39 (diagnostic-misled), e029-F12 (cannot-be-said), e037-F36 (said-awkwardly), e040-F6 (said-awkwardly), e040-F39 (said-awkwardly), e044-F4 (said-awkwardly)
- What else says the same: nothing.
- Verdict: keep. Left to mend: no guide page teaches it. Missing: counting the things a condition holds for (six entries), and adding up what things weigh (issue 998). Each would be a new feature, so neither is a trim.
- Ledger rows: L120, L137.

### `and-or-not` — And, or, not
- What it is for: to join tests, and to turn one round.
- What the guide promises: the page gives the order they bind in, and says that `not` may stand in front or after `is`.
- What it does in play: `probes/cn-asks` prints `You are ready.` It joins three tests, one of them with `not` in front of brackets.
- Where it is used: 43 corpus stories, 1685 lines; 13 repository stories, 489 lines.
- Friction: e009-F22 (diagnostic-misled), e017-F22 (said-awkwardly), e026-F15 (said-awkwardly)
- What else says the same: `the coin is not dull` and `not the coin is dull` say the same.
- Verdict: keep. Two entries ask which place for `not` is the right one; both work.
- Ledger rows: L125.

### `chance` — Chance
- What it is for: to have something so only some of the time.
- What the guide promises: `website/src/app/chord/guide/behavior/conditions/content.mdx:4` reads `` override; `one chance in N` rolls dice. ``
- What it does in play: `probes/cn-asks` prints `You are lucky.` at one chance in one.
- Where it is used: 34 corpus stories, 79 lines; 4 repository stories, 46 lines.
- Friction: none that names it.
- What else says the same: nothing.
- Verdict: keep.
- Ledger rows: L126.

### `define-condition` — Conditions with a name
- What it is for: to give a test a name.
- What the guide promises: `website/src/app/chord/guide/vocabulary/define-condition/content.mdx:1` reads `` `define condition <name>: <condition>` names a condition so you can ``
- What it does in play: `probes/cn-asks` prints `You are ready.`
- Where it is used: 43 corpus stories, 393 lines; 5 repository stories, 22 lines.
- Friction: e003-F40 (two-ways), e004-F31 (read-well), e006-F24 (diagnostic-misled), e007-F47 (diagnostic-misled), e009-F29 (read-well), e010-F10 (said-awkwardly), e012-F28 (read-well), e013-F6 (said-awkwardly), e013-F28 (read-well), e016-F10 (said-awkwardly), e016-F27 (read-well), e019-F10 (said-awkwardly), e026-F38 (read-well), e027-F32 (read-well), e027-F37 (said-awkwardly), e029-F22 (wrong-silently), e031-F24 (said-awkwardly), e033-F43 (diagnostic-misled), e038-F26 (read-well), e039-F30 (read-well)
- What else says the same: nothing.
- Verdict: keep. Nine entries read well, more than for any other form here. Left to mend: the page says a named condition about any thing cannot ask its state, and it can (`e006-F24`, `e007-F47`).
- Ledger rows: L127.

### `any-no` — Any and none
- What it is for: to ask whether anything fits a condition, or nothing does.
- What the guide promises: `website/src/app/chord/guide/behavior/conditions/content.mdx:81` reads `` Quantifiers demand an open condition; `any` over a closed one (no free ``
- What it does in play: `probes/cn-asks` prints `Nothing minted is in your hand.` and, once the coin is taken, `probes/cn-asks` prints `Something minted is in your hand.`
- Where it is used: 20 corpus stories, 69 lines; 2 repository stories, 3 lines.
- Friction: e003-F40 (two-ways), e004-F31 (read-well), e019-F31 (read-well), e019-F38 (two-ways), e022-F9 (said-awkwardly), e022-F43 (said-awkwardly), e027-F32 (read-well), e032-F14 (diagnostic-misled), e039-F30 (read-well)
- What else says the same: `not any`, which David refused on 2026-07-12 in favour of `no`.
- Verdict: keep. Four entries read well.
- Ledger rows: L128.

### `possession` — What belongs to a thing, and what the command named
- What it is for: to speak of what belongs to a thing: its place, its state, its counter.
- What the guide promises: the page shows it as a subject.
- What it does in play: `probes/cn-asks` prints `Rook is with you.` It asks after `the player's location`.
- Where it is used: 43 corpus stories, 772 lines; 13 repository stories, 217 lines.
- Friction: e029-F22 (wrong-silently)
- What else says the same: nothing.
- Verdict: keep.
- Ledger rows: L131.

### `must` — Requirements
- What it is for: to say what has to be so before an act goes on.
- What the guide promises: `website/src/app/chord/guide/behavior/requirements/content.mdx:1` reads `` A `must` line states what has to be true for the action to proceed, and ``
- What it does in play: `probes/cn-requires` prints `You need the coin.` and then `probes/cn-requires` prints `You need the hat.` The lines are tried in the order they stand. After `or` everything is dropped: SURVEY in the shed gives `probes/cn-requires` prints `Nothing to survey here.`
- Where it is used: 42 corpus stories, 341 lines; 10 repository stories, 45 lines.
- Friction: e001-F17 (wrong-silently), e002-F4 (diagnostic-misled), e002-F41 (said-awkwardly), e003-F33 (read-well), e006-F14 (diagnostic-misled), e006-F25 (read-well), e008-F4 (diagnostic-misled), e010-F10 (said-awkwardly), e010-F11 (diagnostic-misled), e011-F14 (diagnostic-misled), e012-F15 (wrong-silently), e013-F5 (diagnostic-misled), e013-F6 (said-awkwardly), e014-F6 (wrong-silently), e014-F7 (diagnostic-misled), e015-F16 (diagnostic-misled), e015-F17 (wrong-silently), e016-F8 (diagnostic-misled), e017-F20 (said-awkwardly), e017-F21 (diagnostic-misled), e017-F22 (said-awkwardly), e018-F27 (read-well), e019-F10 (said-awkwardly), e019-F39 (diagnostic-misled), e020-F11 (diagnostic-misled), e021-F8 (diagnostic-misled), e021-F22 (read-well), e022-F46 (diagnostic-misled), e023-F50 (diagnostic-misled), e023-F51 (diagnostic-misled), e024-F18 (diagnostic-misled), e024-F19 (diagnostic-misled), e024-F39 (two-ways), e025-F11 (wrong-silently), e027-F39 (diagnostic-misled), e029-F12 (cannot-be-said), e029-F29 (wrong-silently), e030-F30 (read-well), e032-F34 (diagnostic-misled), e033-F27 (diagnostic-misled), e034-F16 (diagnostic-misled), e035-F6 (diagnostic-misled), e035-F44 (two-ways), e038-F15 (diagnostic-misled), e039-F26 (read-well), e042-F21 (diagnostic-misled), e044-F21 (diagnostic-misled)
- What else says the same: `refuse when`, for what must not be so. David made them one form for each on 2026-07-11.
- Verdict: merge into `clause-while`. David ruled on 2026-12-29 (R18): each situation is a clause of its own, `on the player touching while not holding the coin`, with its refusal under it. Each states its situation in full, and none is a fallback for the others. He found `the coin must be here: no-coin` terrible to read, and a list of such lines no better. What can be asked after `while` is then what can be required, which settles the seven stories that met a shorter list. A story's own action is R19.
- Ledger rows: L102, carried by `clause-while` and `refuse`.

### `refuse` — Refusing
- What it is for: to stop an act and say why.
- What the guide promises: the page says it stops the action and speaks a phrase.
- What it does in play: `probes/cn-requires` prints `The jug stays.`
- Where it is used: 40 corpus stories, 188 lines; 8 repository stories, 560 lines.
- Friction: e001-F14 (cannot-be-said), e002-F47 (platform-defect), e009-F2 (platform-defect), e009-F7 (cannot-be-said), e014-F15 (said-awkwardly), e015-F8 (said-awkwardly), e017-F46 (cannot-be-said), e021-F5 (said-awkwardly), e024-F48 (platform-defect), e025-F10 (said-awkwardly), e025-F31 (said-awkwardly), e030-F27 (said-awkwardly), e037-F11 (said-awkwardly), e041-F22 (said-awkwardly)
- What else says the same: nothing.
- Verdict: keep. Left to mend: a verb that takes the thing first goes round it (K20), and with a value it says nothing. Missing: a refusal that also changes something (seven entries).
- Ledger rows: L101.

### `refuse-when` — Refusing on a condition
- What it is for: to stop an act when something is so.
- What the guide promises: the page shows it on a list of lines.
- What it does in play: `probes/cn-requires` prints `Not in mittens.` In a story action it is tried before every `must`, wherever it stands: CALL gives `probes/cn-requires` prints `Too dull.` from the yard, below a `must` about the place (K47).
- Where it is used: 43 corpus stories, 655 lines; 10 repository stories, 291 lines.
- Friction: e012-F15 (wrong-silently), e014-F6 (wrong-silently), e018-F35 (read-well), e019-F31 (read-well), e025-F11 (wrong-silently), e026-F15 (said-awkwardly), e027-F46 (two-ways), e029-F29 (wrong-silently), e031-F24 (said-awkwardly)
- What else says the same: `must`, the other way round.
- Verdict: merge into `clause-while`. David ruled on 2026-12-29 (R18), as for `must`. A condition with a name is `while not case-ready`, which settles the seven stories that could not require one.
- Ledger rows: L101, carried by `clause-while` and `refuse`.

### `when-suffix` — A condition on one statement
- What it is for: to have one line of a body depend on a condition.
- What the guide promises: `website/src/app/chord/guide/behavior/the-when-suffix/content.mdx:2` reads `` `lose`, and `kill the player` can carry a trailing `when <condition>`, ``
- What it does in play: `probes/cn-requires` prints `The gong shines.` The page says `set` does not take it, and the grammar does.
- Where it is used: 43 corpus stories, 2968 lines; 17 repository stories, 553 lines.
- Friction: e001-F45 (said-awkwardly), e002-F30 (said-awkwardly), e003-F45 (said-awkwardly), e006-F13 (said-awkwardly), e007-F35 (said-awkwardly), e014-F37 (two-ways), e018-F40 (cannot-be-said), e023-F52 (said-awkwardly), e025-F36 (said-awkwardly), e028-F5 (wrong-silently), e030-F29 (said-awkwardly), e031-F33 (said-awkwardly), e036-F38 (wrong-silently), e039-F43 (said-awkwardly), e040-F36 (two-ways), e042-F39 (said-awkwardly)
- What else says the same: `select on`, `while` on the head, and a clause of its own.
- Verdict: keep. All 16 of its entries are about several lines under one condition. That needs a form Chord does not have, so it stays on the list of what is missing.
- Ledger rows: L104.

## Entries that name no form of the area

- **Several lines under one condition, and their order.** `e001-F24` Show Pike the map; `e014-F38` The wall must crack last; `e026-F48` Several things that follow from one condition; `e032-F22` Halting the train and stopping the timetable; `e036-F5` A freed echo goes to one of three places.
- **Counting and adding.** `e021-F1` The belt weighs what is in it; `e025-F3` One bag forward and two aft; `e041-F2` The weights in the pan add up.
- **Where `not` stands.** `e006-F41` Two places for not; `e019-F46` `not Osei is confessed`.
- **What cannot be asked, or is asked the long way.** `e007-F40` Asking whether a thing is offstage; `e023-F26` Who else can hear; `e037-F40` An empty bucket.
- **Two conditions that exclude each other.** `e028-F6` Proving two conditions exclusive.
- **One thing accepted and the rest refused.** `e031-F32` Everything but the bun is refused; `e040-F37` Nobody takes what is not for them.
- **What reads well.** `e044-F36` A label in the wrong home.

These name a form of another area, and touch this one: `e021-F20` is not with a trait name: Is it official; `e042-F1` a sum over the things in a place: The car weighs the sum of what is in it; `e009-F8` change ... when, one after another: A state that depends on where it was: the order of two changes; `e013-F11` successive change ... when lines on one state: One measure at a time; `e015-F30` change and phrase under the same when: Learn, then say so, in the wrong order; `e034-F5` two outcomes in one clause, each with effects: Casting on a worn glove hurts, and he remembers; `e044-F48` when repeated on each statement of one outcome: The same condition on every line, in the right order; `e005-F29` a change of state on a refused act: Taking stock; `e013-F22` phrase-overlap between two states of the same owner: Two states of one room are not exclusive; `e004-F33` refusing to take, and a command that takes first: The sandwich can be eaten without paying; `e016-F25` lose with a when, and the lines after it: Told once, then asked again.

## The first survey, checked

| What it said | Now |
|---|---|
| Named conditions, with `each`, `any` and `no`, read well in all 43 stories (393 written) | confirmed |
| 23 stories met `must` that cannot start with a person's name | settled by R12 |
| 18 stories wanted to count, add or compare two numbers | the count stands. It is a feature to add, and not a trim |
| Its third question: whether `must` or `refuse when` could go | both go from clauses, by R18. The first survey asked only whether one could |

## Questions for David

1. **Whether `must` takes whatever a condition takes.** Answered: yes (R17), and then settled another way (R18).
2. **Whether `refuse when not` may stand before a condition with a name.** Settled by R18.
3. **How a story's own action says what it needs.** Answered: in clauses, with its default responses in the definition (R19).
4. **Whether a plural thing takes `are`.** Answered: yes, and `is` stays (R20).
