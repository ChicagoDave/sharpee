# ADR-423: The reduced Chord syntax

**Planning**: OPEN

**Summary**: Chord's syntax changes in 39 places so that an author has less to write and remember, and nearly every feature stays: the article on a `create` line is printed as written and a name works anywhere with or without its article; every reason an act fails is a clause of its own with a `while`, so `must`, `refuse when`, `refuse without` and `otherwise refuse` go; a thing answers the story's own verb in its own block; actions and people have `default responses`; each `states` line is a fact of its own; a timer's stage says how long it lasts; topics, answers, greetings and influences take a `while`; a person can hold several feelings, each with a strength; no block has an `end` line; what a person sees, a condition or an influence can change a feeling, and the platform no longer changes one by itself; and `proper`, `feels`, `then asks`, `define profile`, `protects` and `honor` go. The old forms are removed, not kept beside the new ones.

**Status**: **ACCEPTED** (David, 2026-12-31, session 7a10ea: "yes", to "Do you accept ADR-423 as it stands, including those two rules?"). Nothing is built, and building it needs a plan that David approves. Drafted the same day. David asked for it: "yes, write it as one draft ADR". He approved each of the 39 changes for building that day, in seven groups (rulings R85 to R91). No question is open. Two reviews the same day found three, and David answered each. His answers are in changes 29, 31 and 36 and in D12. An earlier one, about three additions in the draft grammar, was answered: "yes, give them a separate ADR". That is ADR-424. The wording of this record is Claude's.

**Note, 2027-01-01** (session d79eb4, Phase 1 of `docs/work/reduced-chord-syntax/plan.md`): the grammar this record calls for, with D12's three forms and without the bare clause on asking, is `docs/work/reduced-chord-syntax/reduced-chord.ebnf`. It is a working copy, used while this record is built (David: "proceed"). The draft in the archive is unchanged.

**Amended, 2027-01-01** (session 1946e9, before Phase 4 of the plan). Change 2 is withdrawn. David was asked what the compiler does with `singular` or `plural` where the article already says the number, and answered: "explict definitions are always required". Every thing and door goes on declaring one of the two, whatever its article, and ADR-409 D1 stands with its Amendment 3. David was also asked about a person created with `the`, which prints "a zookeeper" in 4.5.0 and "the zookeeper" under change 1, and answered: "warn the author of the consequences". The compiler gives a warning there that says what will be printed. The text below is corrected to match.

**Date**: 2026-12-31

**Kind**: technical

**Scope**: packages/chord, packages/story-loader, packages/world-model, packages/stdlib, packages/character, packages/engine, packages/parser-en-us, packages/lang-en-us, packages/ide-protocol, packages/devkit, packages/bootstrap, packages/branch-tester, packages/world-index, packages/platform-browser, docs/core-concepts, docs/architecture/chord-grammar-changes.md, stories, test-stories, website/src/app/chord, tools/ide

## Context

Between 2026-12-29 and 2026-12-31 every form of Chord 4.5.0 was examined, using 48 finished stories in fourteen genres. All of them could be told in Chord, and all of them had to work round something. The same difficulties came back in story after story, by the logs that the writers and readers kept:

- 30 stories were stopped because a room's name had been written without `the`.
- 23 stories needed a trait written for one thing, only so that it could answer the story's own verb.
- 17 stories wanted a character to ask a question only when it mattered, and could not say so.
- 41 kinds of block need an `end` line and 36 do not, and nothing tells an author which.
- An author has four ways to refuse an act: `must`, `refuse when`, `refuse without` and `otherwise refuse`.

David ruled on each point as it came up. A draft grammar was written from his rulings and from nothing else. Four finished stories were rewritten in the draft by hand, and each came out 3 to 5 percent shorter. No compiler reads the draft yet, so nothing in it has been played.

Everything this record rests on is in `docs/work/archive/chord-elegance/`:

- `findings.md`: the report.
- `examination/rulings.md`: David's rulings, R1 to R91, in his own words.
- `examination/reduced/reduced-chord.ebnf`: the draft grammar.
- `examination/reduced/reduced-syntax.md`: each change beside a passage of a real story.

## Decision

### The rules behind the changes

**D1. Features stay, and what an author has to write or know is what gets trimmed** (R10). A form is judged by whether it is friendly to the author, then whether it is clear, then whether it is short (R18). A longer form is fine when it reads more plainly.

**D2. No clause is a default for the others** (R18, R77). When several clauses or rows answer the same act, each has its own `while`, the last one too. They are read from the top, and the first that holds answers. Each states only its own reason (R69, R76). A clause that stands alone needs no `while`. A general clause and one that names a thing, such as `showing` and `showing the tobacco tin`, can answer the same act, so each has its `while` wherever they stand (David, 2027-01-01). When no clause holds, the story gives no reply of its own, and the platform or the action answers.

That is the rule inside one block. Between blocks the order is the one 4.5.0 has (ADR-118), and the draft grammar states it:

- A story's own action asks its own clauses first, then its topic rows.
- Then the thing's own block is asked, and then each of its traits in the order they are listed. `, before <trait>` and `, after <trait>` change that.
- Every refusal, in whichever block, is asked before any clause does its work, and one refusal stops them all. With no refusal, each block runs its own one clause.
- Two kinds are not read this way. Every `on every turn` clause whose `while` holds runs, and every `phrase detail` whose `while` holds is printed.

`while` on an `on` clause is asked before the act. `when` on a line in its body is asked when that line runs.

**D3. The old forms are removed.** There is no period in which both are read. Existing stories do not weigh in the decision (David, 2026-12-31: "I am not at all concerned about existing code"). Where a form below is said to "still work", it is because David ruled that both ways of saying it stay.

### The changes

The numbers are those of `reduced-syntax.md`. The exact form of each is its production in `reduced-chord.ebnf`, with the rules at the head of that file. The clock, requests and voices in that file belong to ADR-424 and not to this record.

**D4. Names**

1. The article on a `create` line is printed as written: `create a coin`, `create the queen`, `create Slate`. `proper` goes (R4). A person created with `the` gets a compiler warning that says the name will print with "the", and how to write it for "a" (amended 2027-01-01).
2. Withdrawn 2027-01-01. Every thing and door declares `singular` or `plural`, whatever its article, a person may, and a room and a region never do, as ADR-409 D1 and its Amendment 3 say. `plural` after `create a` or `create an` is refused, because the two disagree. (It was: the two words are written only where the article does not tell, R5.)
3. A name means the same with or without its article, on any line: `in Mill Road` (R12).
4. A long list of rooms has a section of its own, one room to a line. The bracketed list goes (R14).

**D5. How things answer what the player does**

5. A clause with two things is written as the player types it, and either thing may answer. Acts are joined with commas and `or`: `after the player showing or giving the waiting slip to Corvin` (R15, R25, R27).
6. No act has an underscore: `asking Ozzie for the jumper lead`. The joining word is part of the act (R75).
7. A thing answers the story's own verb in its own block, and the room answers a verb that names nothing (R16, R25).
8. Each reason is a clause of its own. `must` and `refuse when` go, and `refuse <phrase>` stays. `holding` and `wearing` mean the one who acts (R17, R18, R69).
9. A story's own action has `default responses`, with the headings `nothing named`, `out of reach` and `no answer`. `refuse without` and `otherwise refuse` go (R19, R71).
7a. A clause may be about whoever acts: `on anyone icing`, `after anyone taking`, for a story's verbs and the platform's. `the one who acts` names them in its `while` and its body, as in D12. It can fit the same command as a clause about one person, so beside one each has its `while`. A story's verb asks the one who acts last, after the things named, as the platform's verbs do (added 2027-01-01; David: "yes, add on anyone and the list fix").
10. A trait may hold a clause that names no actor, `on taking`, which answers for whoever carries the trait. The words `as the taker` and their fellows go (R57).

```chord
create the cold box
  a thing, singular
  on the player icing while not near-ice
    refuse no-ice-here

  on the player icing while near-ice
    set the cold box's ice to 60
```

**D6. Conditions, states and time**

11. A plural thing takes `are`. `is` still works (R20).
12. `not` stands where English puts it: `has not examined`, `does not have`, `cannot reach`, `does not trust`. `not` before the whole condition still works (R72, R84).
13. Each `states` line is a fact of its own. A thing with one line need not name it. With two or more, each has a name, `temper states: easy, angry`, and in a trait the line always has one. The bare word of a state still works where only one group has it (R21, R26).
14. What a state is called is the author's choice, `unmatched` included. `true`, `false`, `yes`, `no` and pairs the platform keeps, such as `open` and `closed`, are still refused (R24).
15. A stage of a timer says how long it lasts: `ten-minutes for 5 turns` (R22).
16. A machine can be asked its state: `while the start sequence is flowing` (R23).

**D7. Words and places**

17. A text names a value where it stands: `{minute}`, `{the purse's pence}`. A value can still be passed, and two are joined with `and` (R28).
18. Any of a thing's own words may take a `while` (R29).
19. A vehicle's `position` has no `otherwise` row. When no row holds, the vehicle stays where it is (R30, R88).
20. A room may have several exits in one direction when each has its own `while` (R31).
21. Scenery may be in several regions, or in regions and rooms together (R32).
22. `when <vehicle> arrives at <place>` runs once for each arrival, on that turn (R33).

**D8. Talking**

23. `<person> asks <question>` takes a `when`, and may stand in a clause of that person's own. `then asks` goes, and `then invites` becomes `<person> invites <question>` (R34, R89).
24. `beat, when asked:` waits until the player asks for it (R35).
25. `told about` answers TELL, `asked about` answers ASK, and `about` answers both (R36).
26. A topic row takes a `while` (R70).
27. A person with nothing to say on a topic says "I don't know anything about {the topic}." A person's block may hold `default responses` with `no answer:` to say something else (R80, R81).
28. An answer and a greeting take a `while` (R78).
29. A clause on asking or telling says what it is about, `on the player asking Ozzie about anything`, and is read before the person's topics. With a `while` it answers every question for as long as that is so. Without one it answers every question, and no topic is reached. `on the player asking` and `on the player telling`, with nothing after them, are refused for everybody, because they do not say whether every question is meant or only those no topic covers. What a person says when no topic covers it is change 27 (R37, R97). David, 2026-12-31, of the bare line: "this reads without explicit intent".

```chord
create Ozzie
  a person

  on the player asking Ozzie about anything while Ozzie is asleep
    phrase ozzie-grunts

  default responses
    no answer:
      phrase ozzie-shrugs
```


**D9. A person's inner life**

30. A mood is changed by naming whose it is, `change Merneb's mood to angry`, in any block. The form that names nobody goes (R38, R90).
31. A feeling has a strength, a person may hold several toward one target, and the target may be a person, a thing or an event. `feels` goes: `dislikes the rower`, `is wary of Hale`, `is neutral toward Hale`. `make Bram trust Tansy` changes one feeling and leaves the others, and `make Bram stop trusting Tansy` ends one. `change feeling` goes (R39, R63, R90). The platform never changes a feeling by itself: seeing somebody give or take something no longer moves one. A feeling changes only where the author has written that it does. Passing a fact to somebody trusted asks whether the person `trusts` them. The platform's own changes to mood and to threat are not affected. David, 2026-12-31: "A for sure, but we should enable mechanisms for feelings to be influenced by the world model and its actors". The mechanisms are in D12.
32. A goal may be `repeating` or `once`. It may have a `while`, which stops it partway when it no longer holds. With neither word it runs once each time its `active when` becomes true, as now. `change` may be a step, and a step may take a `when` (R40, R41, R49).
33. An influence takes a `while` (R42).
34. `Ansgar admits fault` makes one of the six acts of losing face happen. It prints nothing, and those who see it know of it (R43).
36. `define profile`, `cognitive-profile`, `protects`, `except to protect`, `honor before`, `define honor` and `honor` in `temperament` go. They had no effect in play (R58, R59, R60). They go from Chord because they are not finished, and not because they are not wanted. The platform code behind them stays. David, 2026-12-31: "just because we never used something doesn't mean it doesn't hold value. The goal is alignment and elegance, not reduction at all cost", and "if the intent of the code is not complete, it's okay to pull it from Chord and wrap it in a future set of work".
37. A person who is `burdened by` something starts the story burdened (R61).

**D10. Scores, block endings and surfaces**

35. `award fairly-bought` works in any block when one thing alone has a score of that name. When several have, a thing's own comes first, and any other is named with its owner. A score on a trait is paid once by each thing that carries it, and the maximum counts them all (R51, R52).
38. No block has an `end` line. A block ends where its indent does. A line with only `or`, at the indent of the line that opened the block, carries the block on (R66, R91).
39. A thing is asked about with the word it was placed with: `is on` for a surface, and `is in` for a room, a region or a container. A vehicle takes the word of its `carries:` line (R83, R91).

**D11. `must be any` goes with `must`** (R82). An author who wants to know whether one thing fits a named condition writes the condition out. `define condition` stays, and so do `any`, `no` and `each` with a condition's name.

**D12. Three ways for the world and its people to change a feeling.** They come from David's answer about who changes a feeling, quoted under change 31. He was shown this story and the three forms on 2026-12-31, and answered "yes". They are additions to the 39 changes, and the draft grammar does not have them yet.

```chord
create Bram
  a person
  in the Kitchen
  likes Tansy

  is wary of Hale while the kitchen lamp is not lit

  after seeing anyone taking the silver spoon
    make Bram stop trusting the one who acts

  after seeing Tansy giving anything to the player
    make Bram trust Tansy

create Hale
  a person
  in the Kitchen

  influence menace, passive, room while Hale is armed
    makes them dislike Hale
    phrase bram-stiffens on witnessed
```

- **A feeling with a `while`.** The person has the feeling only while the condition holds.
- **`after seeing <person> <act>`**, in a person's block. It runs when that person perceives the act, and the `PerceptionService` decides whether they did. Any statement may stand under it. `anyone` stands for whoever acts, and `the one who acts` names them in the body. A person does not see their own acts this way. They react to the player in the same turn and to anybody else on their next turn, as the perception queue works now. It is the partner of `after hearing`, which 4.5.0 has. `seeing` is then a word of the clause and cannot be the name of an act.
- **`makes them <feeling> <target>`** in an influence. The feeling lasts as long as the influence is on the person. Somebody who resists the influence does not get it.

Claude's drafting, for cases the three forms raise. The second and third were put to David by themselves and accepted with this record:

- Two `after seeing` clauses in one block that can fit the same act, such as one with `anyone` and one with `Tansy`, each have a `while`, or the compiler refuses them. That is the rule of D2.
- `make … stop` ends a feeling that a plain line or a `make` gave. A feeling with a `while`, or one from an influence, lasts as long as its condition or the influence does.
- When a person has the same feeling toward one target from two places, the stronger counts.

## What this supersedes

When this record was accepted, on 2026-12-31, each ADR below got a note under its Status that names the part replaced. Chord 4.5.0 goes on working as they say until this is built. None of them is replaced whole, so each keeps its `**Planning**` value.

| Record | The part replaced | By change |
|---|---|---|
| ADR-141 | One feeling for each target, on one scale, and the default rules by which a gift or a theft changes it. Its rules for mood and threat stay | 31 |
| ADR-145 | What stops a goal | 32 |
| ADR-239 D5 | A clause on asking with no `while` answers what no topic does, and a matching topic always comes first | 27, 29 |
| ADR-242 | `proper`, and that the article on a `create` line means nothing. `pronouns` stays | 1 |
| ADR-310 D3 | `feels`, and `change` for a mood or a feeling with nobody named | 30, 31 |
| ADR-310 D4 | Profiles of how a person's mind works | 36 |
| ADR-310 D8 | The steps of a goal, and what stops it | 32 |
| ADR-318 D4, D5 | `protects` and `except to protect` | 36 |
| ADR-318 D7 | Honor, and the platform detecting the six acts. The six acts themselves stay | 34, 36 |
| ADR-320 | `then asks` and `then invites` | 23 |
| ADR-325 D3 | A story never gives a number for a timer | 15 |
| ADR-327 | `is` as the only word for a plural thing | 11 |
| ADR-360 D3a | Two exits in one direction are always an error | 20 |
| ADR-366 D5a | The last row of a `position` begins with `otherwise` | 19 |
| ADR-368 | `or` is refused between acts | 5 |
| ADR-369 | Its note that a placement line needs an article after `in`. Its exits `in to` and `out to` stay | 3 |
| ADR-372 D1 | A list of acts may not also name the other thing, and how that thing is named | 3, 5 |
| ADR-374 D2 | A list on a piece of scenery names rooms only | 21 |
| ADR-394 D9 | A thing's own block may not answer the story's own verb | 7 |

It also replaces David's rulings of 2026-07-11 on `must` and on state names that are a word and its opposite (the third part of that day's D9), and of 2026-07-12 on `refuse when` and `must be any`. In `docs/architecture/chord-grammar-changes.md` it replaces the row of 2026-07-18 on `[ … ]` list values (change 4), and the words `anything as the <role>` on a clause (change 10). ADR-359 D10 left open how blocks end, and change 38 answers it.

## Consequences

- **The grammar does not get smaller.** The draft has 236 productions and 4.5.0 has 222 (`node docs/work/archive/chord-elegance/tools/ebnf.mjs` on each file, 2026-12-31). What an author has to know gets smaller.
- **Much of this is work in the platform.** Feelings (31) are the largest piece. Changes 5, 7, 10, 22, 29, 32, 33, 34, 35 and 37 also need the platform to do something it does not do today. This list was made from the rulings and not by reading the code for each, so the build plan checks it.
- **Indents carry more meaning.** With no `end` lines, a wrong indent changes what a story does.
- **A situation that no clause covers gets no reply from the story.** The compiler does not refuse it.
- **The same words may stand on several topic rows or answers**, and an author can change one and forget another.
- **Three features wait to be finished, in a set of work of their own**: how a person's mind works (`define profile`), whom a person protects, and honor. That work decides what each does and how Chord says it. Honor can use the six acts of change 34. Until then the platform has code that no Chord story can reach.
- **The draft grammar needs the three forms of D12** before the build starts. It also has to refuse the bare clause on asking, which it reads today, and `reduced-syntax.md` shows that bare form under change 29.
- **Saved games change.** Several feelings with strengths, how many times a goal has run, and a score for each carrier of a trait are all kept in the saved world. A save from before the change is not read.
- **Every story and test in the repository that uses an old form stops compiling** until it is rewritten.
- **Chord source is in many places besides the stories.** On 2026-12-31 a search for `end` lines found them in the tests of six packages, in `packages/devkit`, in `packages/bootstrap` and in the guide. The published editions of the book stay with their own versions of Chord.
- **`docs/core-concepts/README.md` changes.** It says that the character model's observer changes feelings.
- **The guide changes with the build.** The page on requirements stops teaching `must` and `must be any`. The page on conscience stops saying that asking about a burden adds to its weight.
- **Building this is a plan of its own.** That plan writes a row in `docs/architecture/chord-grammar-changes.md` for each change, and decides the order.
- **Not in this record**: the clock, requests to a person and voices carried elsewhere, which the draft grammar has and ADR-424 holds; the 61 things that Chord still cannot say, listed in `reduced-syntax.md`, and the 284 faults in `findings.md`.

## Acceptance

1. **Each change plays.** Each of the 39 changes has at least one card in a story under `test-stories/`, compiled and played through the real engine, that shows what the change says.
2. **Each removed form is refused.** `proper`, `must`, `refuse when`, `refuse without`, `otherwise refuse`, `feels`, `change feeling`, `change mood` with nobody named, `then asks`, `then invites`, `define profile`, `cognitive-profile`, `protects`, `except to protect`, `honor before`, `define honor`, `anything as the <role>`, an act with an underscore, `on the player asking` and `on the player telling` with nothing after them, a bracketed list, `otherwise` in a `position` block and every `end` line each give a compile error that names what to write now, where there is something to write.
3. **A thing answers the story's own verb.** The player types ICE BOX with the cold box of D5. Away from the ice they read the text of `no-ice-here`, and the box's `ice` counter does not change. Beside the ice the counter is 60.
4. **The first clause that holds is the one that answers.** With two clauses in one block whose `while` both hold, only the first one's text is printed and only its changes are made. With none that holds, the platform's own answer is printed. A refusal in a trait's clause stops the thing's own clause from changing anything.
5. **Two feelings stand together.** Bram is wary of Tansy, and `make Bram trust Tansy` runs. Both feelings hold in the world afterward, and both hold after a save and restore, and the second is gone after an undo.
6. **Asking is answered in the right order.** With the Ozzie of change 29 and a topic on the lift, ASK OZZIE ABOUT THE LIFT prints `ozzie-grunts` while he is asleep and the topic's text once he is awake. ASK OZZIE ABOUT THE WEATHER prints `ozzie-shrugs` once he is awake.
7. **The world and its people change a feeling.** In the story of D12, Bram is wary of Hale with the lamp out and is not once it is lit. With `trusts the player` added to Bram, the player takes the spoon where he sees it, and he no longer trusts them. In the dark the same act changes nothing. He dislikes Hale only while Hale is armed. Giving or taking something in front of a person whose block says nothing about it changes none of their feelings.
8. **A trait's score is paid by each thing.** Two things carry a trait with a score worth 5. The maximum counts 10, and each pays once.
9. **An unclear case is an error.** Two exits in one direction are refused when either has no `while`. `is in` is refused for a surface, and `is on` for a container. `true` and `open` are still refused as names of states. A thing with two `states` lines and no names for them is refused, and so are two clauses for one act in one block when either has no `while`.
10. **The grammar file matches the parser**, `docs/architecture/chord-grammar-changes.md` has a row for each change, and the suites of the packages in Scope pass.

## Alternatives not taken

- **A smaller language with fewer kinds of block.** The first survey proposed going from 38 top-level blocks to 26 or fewer, by merging machines, timers, chapters and the ways of holding words. It was withdrawn, because most of the forms do something the others do not.
- **Keeping `must` with a clearer ending**, `the coin must be here, otherwise refuse no-coin`. David ruled it out: "I don't like the must have inline "switch statement" - an author has no problem being verbose and pedantic" (R18).
- **An `end` line on every block.** It would also have been one rule, with more to write (R66).
- **A last clause with no `while` that answers the rest of the time.** David ruled it out: "I don't like default definitions and I've stated this clearly" (R77).

## Session

Drafted 2026-12-31 in session 7a10ea, in Phase 28 of the `chord-elegance` plan. The rulings were given between 2026-12-29 and 2026-12-31.
