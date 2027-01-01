# What the examination of Chord found

Written in Phase 27, 2026-12-31, for Chord 4.5.0. It puts together the ten area reports, the five tables of rules, the draft of a reduced syntax and the friction logs of 48 stories. The files are listed in [`examination/README.md`](examination/README.md). Nothing here is built, and nothing in `packages/` has changed. Phase 28 records David's ruling on each change and each fault.

## In short

- **Chord can tell every kind of story David named.** 48 stories in fourteen genres are finished, and each is played to a win. None was stopped by the language, and all of them had to work round something.
- **Every form is worth keeping.** Of 212 forms, 177 are kept as they are, 31 are reworded and 4 are merged into another. No form was cut by its area's report. By David's later rulings one feature goes whole and three go in part.
- **The reduced syntax is not a smaller grammar.** It has 236 productions where 4.5.0 has 222. What gets smaller is what an author has to know.
- **The larger trouble is what compiles and does something else.** The logs hold 767 entries of that kind and of platform defects. With the confirmed failures and what the tables and probes found, they come to 284 faults. 134 of them were met in two stories or more.
- **Most of the faults are not filed.** 213 match no open issue. 71 match one or an ADR, or stand near one.

## The totals

`node docs/work/chord-elegance/tools/tally.mjs --all`, 2026-12-31, over 48 stories:

| Kind | Entries | Stories |
|---|---|---|
| Compiles and does the wrong thing | 518 | 48 |
| Platform defect | 249 | 47 |
| Cannot be said | 211 | 48 |
| A message that misled | 193 | 48 |
| Said awkwardly | 600 | 48 |
| Two ways to say one thing | 83 | 41 |
| Read well | 318 | 48 |

That is 1854 problems: 202 repeat a confirmed failure and 1652 do not. The reader found 546 entries that the writer had not logged.

# Part 1. The syntax

## By area

Each area has a report in `examination/areas/`, with an entry for every form. The numbers in brackets are of forms: kept, reworded, merged. "Settled" means that David has ruled on it and the draft has it.

### Things and names (35, 6, 0)

- **Works**: `create`, `aka`, the kinds and the bare trait words. Trait words with a rule of their own, such as `powered by`, `costs`, `concealed` and `patrol`.
- **Does not work**: `readable` with no text prints a heading and nothing under it (fault 10). `unlisted` does not take a loose thing off a list (fault 16). "In the Yard" is true of what the player carries there (fault 121).
- **Awkward, and settled**: a room called Exchange Street could not be written after `in` (R12). `singular` stood on 2,003 blocks and `proper` on every named person (R4, R5).
- **Missing**: a substance such as brine, a name that changes, a part that goes where its whole goes, a place under something.

### Clauses and statements (24, 3, 0)

- **Works**: `on`, `after`, `while`, `once`, ordinals, `each` over a named condition. 24 entries say that these read as meant.
- **Does not work**: a clause on an act the thing cannot take compiles and never answers, or loses its words (fault 17). A `when` in an `on` clause is read after the act (fault 73). A person who walks in and speaks in one clause is not heard (fault 19).
- **Awkward, and settled**: one thing needed a trait of its own to answer the story's own verb. 23 stories logged that (R16).
- **Missing**: a name for a group of statements used in two places, and an arm for the rest in `select on`.

### Conditions (12, 1, 2)

- **Works**: conditions with names, with `any`, `no` and `each` over them.
- **Does not work**: after `or`, a `must` line is dropped (fault 192). `refuse when` is tried before a `must` written above it (fault 40).
- **Awkward, and settled**: `must` took only some of what a condition takes, and a plural thing took `is` (R18, R20). Each reason is now a clause of its own.
- **Missing**: counting, comparing two counters, adding up, and a refusal that also changes something.

### States and time (9, 3, 0)

- **Works**: sequences, timers whose turns each say something, machines moved by the player's hands, chapters.
- **Does not work**: two `states:` lines in one block become one list (fault 22). `start` does nothing to a timer that has expired or was stopped (faults 86 and 199).
- **Awkward, and settled**: a long wait was a list of made-up names (R22). Nothing could ask a machine its state (R23).
- **Missing**: a step that comes round again, and whether a thing has got as far as a state.

### Traits and actions (12, 2, 2)

- **Works**: a trait that several things share, with a value for each. Grammar lines and `means`.
- **Does not work**: the second thing in a story's own verb is never asked (fault 32), nor is the room when the verb names nothing (fault 89). A trait's clause does not read the other noun on its head (fault 13). R25 settles how the clause is written, and the platform has still to be made to do it.
- **Missing**: a field that holds several things, liquids, a slot for a number or for a sort of thing.

### Words (15, 4, 0)

- **Works**: a trait that speaks with each thing's own words, `phrase detail while`, phrasebooks, brackets.
- **Does not work**: two values joined with `and` blank the line (fault 25). A phrasebook's text at a `{name}` in a description prints its braces (fault 31).
- **Awkward, and settled**: getting a number into a sentence (R28), and a thing's own words for each situation (R29).
- **Missing**: chance that never repeats itself, a number written as a word, a phrase inside a phrase.

### Places (23, 4, 0)

- **Works**: exits and the inferred way back, several `is blocked while` lines on one exit, vehicles and sailing as things to write.
- **Does not work**: what a region says every turn is lost (fault 8). A vehicle lists the player among its contents (fault 15), and the place it reaches is not described (fault 50). The stock line for the dark is a joke from another game (fault 11).
- **Awkward, and settled**: one direction with two destinations, scenery in two regions, something that happens when a vehicle arrives (R31 to R33).
- **Missing**: open country that can be walked, seats for people, a region that is dark while something is so.

### Talking (12, 3, 0)

- **Works**: a tale told in pieces, dropped and taken up again. Topics. Gestures that follow a person's state.
- **Does not work**: a second TALK TO says the person "doesn't respond" (fault 2, met in 28 stories). A question the player walks away from is lost (fault 18). One open conversation shuts out every other (fault 38).
- **Awkward, and settled**: a question asked only when it matters, a piece that waits to be asked for, being told as against being asked, one situation for all of a person's topics (R34 to R37).
- **Missing**: an answer the author did not list, and breaking in on the player's own talk.

### A person's inner life (15, 4, 0)

- **Works**: goals written in the words of actions, and what people remember.
- **Does not work**: `burdened by` (fault 1, met in 33 stories, more than any other). A mood set by `change mood` does not stay (fault 3).
- **Does nothing where authors use it**: words of personality, temperament and principle (fault 7). They act in two places, a topic marked `confided` and a line marked `claims`, and the guide names neither. No corpus story had found them before Phase 21.
- **Awkward, and settled**: whose mood is changed, what a feeling can say, goals that repeat or change something, an influence that holds only for a time, losing face (R38 to R43).
- **Missing**: a principle of the author's own.

### The story as a whole (20, 1, 0)

- **Works**: the header, `import`, comments between blocks, sounds with a near line and a far line, plain endings.
- **Does not work**: people, timers and ranks still speak after the ending (fault 23). A sound's line is printed after what it caused (fault 20). Food fills nobody (fault 98).
- **Awkward, and settled**: paying a score that another thing owns, and a score on a trait (R51, R52).
- **Missing**: a story told in the first or third person, a picture on the first screen.

## The rules that cut across areas

The five tables in `examination/rules/` played about 3,170 pairs: each statement in each body, each condition in each place, each shape of name, each way of passing a value. They also compiled 77 blocks with their endings changed. The rules they show, in 4.5.0:

1. **Some bodies run as part of the player's command and some on the story's own clock.** Of the pairs of statement and body that the compiler accepts, 1,835 of 2,099 ran. Many of the 264 that did not are on the story's clock. There a refusal is ignored, a machine does not hear an event, and a rule that fails says nothing (faults 99, 261, 262).
2. **When a condition is read depends on the word, the block and the statement together.** The refusals of an `on` clause are asked before the act and its other lines after it. `while` on an `after` clause is asked before the act on a thing and after it on a room.
3. **A name means the same with or without its article in most places, and not in five.** One of the five, the placement line, stopped 30 stories. R12 makes it one rule.
4. **The type of a value is never checked.** All 40 pairs that put a wrong value in a trait's field compiled. No story had noticed.
5. **Nothing is lost through the way a block ends.** The compiler refuses every wrong ending. That is what made it possible to drop the `end` lines (R66).

One pattern runs through the tables and the logs. The compiler reads the part of a line it knows, drops the rest, and says nothing. Faults 25, 85, 192, 202, 208 and 279 are of that sort, and issue 964 holds some of it.

## What stories of different kinds are missing

From `examination/variant-stories.md`. All fourteen genres can be written. Six of them rest on one story each.

- **Most of what is missing belongs to any story**, and is about people, questions, counting and names. Of the 78 gaps, 17 are settled by a ruling and are in the draft. 61 are open, or settled only in part.
- **The open gaps met by the most stories**: a principle of the author's own (12), counting and adding up (7), a trait's field that can be asked about (6), what sort of thing was given (5). Four more have 4 stories each: an answer the author did not list, breaking in on the player, a refusal that also changes something, and a substance.
- **Seven shapes of story have no form, or only part of one**: the first or third person, choices in place of typing, a flashback with a world of its own, a page the author lays out, another language, a clock, and a scene on foot in open country. The clock is ruled on (R47, R64, R65, R73, R74) and is in the draft.
- **Two shapes work today**: a whole story in one room and one talk, and a story with several player characters.

By R56 the draft takes in no form that David has not ruled on. The open gaps wait for a later plan.

## The reduced syntax

The draft is `examination/reduced/reduced-chord.ebnf`, and `examination/reduced/reduced-syntax.md` sets each of its 39 changes beside a passage of a real story.

| | 4.5.0 | Draft |
|---|---|---|
| Productions | 222 | 236 |
| Top-level blocks | 38 | 37 |
| Lines in a `create` block | 51 | 56 |
| Statements | 50 | 47 |
| Predicates | 32 | 42 |

**What an author no longer has to know**: which places want an article; when to write `singular`, `plural` and `proper`; the difference between `must`, `refuse when`, `refuse without` and `otherwise refuse`; that one thing needs a trait to answer the story's own verb; which blocks need an `end` line, and which word goes on it.

**What it costs**: the last of several clauses has to say its own situation, since none is a default for the others (R77). A situation that no clause covers says nothing. The article on a `create` line now matters, and so does every indent.

**How it was tested**: 200 of the 201 features in force have a form in it, each with an example that a program reads with the draft grammar. Four finished stories were rewritten in it by hand, and each came out 3 to 5 percent shorter. The rewriting made 92 findings on the first pass, and none is open. No compiler reads the draft, so nothing in it has been played.

### The changes, and the rulings that made them

David approved all 39 for building in Phase 28, 2026-12-31 (R85 to R91). Building them is a plan of its own, and nothing is built. ADR-423, accepted the same day, records them and lists the earlier decisions they replace.

| Change | What | Rulings | Phase 28 |
|---|---|---|---|
| 1 | The article is printed as written | R4 | approved for building (R85) |
| 2 | `singular` and `plural` only where the article does not tell | R5 | approved for building (R85) |
| 3 | A name with or without its article, on any line | R12 | approved for building (R85) |
| 4 | A long list of rooms has a section | R14 | approved for building (R85) |
| 5 | A clause with two things is written as the player types it | R15, R25, R27 | approved for building (R86) |
| 6 | An act is written as the player types it, with no underscore | R75 | approved for building (R86) |
| 7 | A thing answers the story's own verb in its own block | R16, R25 | approved for building (R86) |
| 8 | Each reason is a clause of its own | R17, R18, R69 | approved for building (R86) |
| 9 | What a story's own action needs, and what it says by default | R19, R71 | approved for building (R86) |
| 10 | A trait may answer for the person who acts | R57 | approved for building (R86) |
| 11 | A plural thing takes `are` | R20 | approved for building (R87) |
| 12 | `not` stands where English puts it | R72, R84 | approved for building (R87) |
| 13 | Each `states` line is a fact of its own | R21, R26 | approved for building (R87) |
| 14 | What a state is called is the author's choice | R24 | approved for building (R87) |
| 15 | A stage of a timer says how long it lasts | R22 | approved for building (R87) |
| 16 | A machine can be asked its state | R23 | approved for building (R87) |
| 17 | A text names a value where it stands | R28 | approved for building (R88) |
| 18 | A thing's own words may depend on its situation | R29 | approved for building (R88) |
| 19 | A vehicle placed by the state of things | R30 | approved for building (R88) |
| 20 | One direction, two places | R31 | approved for building (R88) |
| 21 | Scenery in several regions | R32 | approved for building (R88) |
| 22 | When a vehicle arrives | R33 | approved for building (R88) |
| 23 | A question asked only when it matters | R34 | approved for building (R89) |
| 24 | A piece of a tale that waits to be asked for | R35 | approved for building (R89) |
| 25 | Being told, as against being asked | R36 | approved for building (R89) |
| 26 | A topic refused only some of the time | R70 | approved for building (R89) |
| 27 | What a person says when no topic covers it | R80, R81 | approved for building (R89) |
| 28 | An answer or a greeting that depends on the situation | R78 | approved for building (R89) |
| 29 | One situation for all of a person's topics | R37 | approved for building (R89) |
| 30 | Whose mood it is | R38 | approved for building (R90) |
| 31 | What a feeling can say | R39, R63 | approved for building (R90) |
| 32 | Goals that change something, come round again, or stop | R40, R41, R49 | approved for building (R90) |
| 33 | An influence that holds only while something is so | R42 | approved for building (R90) |
| 34 | Losing face is a line | R43 | approved for building (R90) |
| 35 | The plain name of a score | R51, R52 | approved for building (R91) |
| 36 | No profile, no `protects`, no `honor` | R58, R59, R60 | approved for building (R90) |
| 37 | A burden from before the story | R61 | approved for building (R90) |
| 38 | No block has an `end` line | R66 | approved for building (R91) |
| 39 | A thing is asked about where it was put | R83 | approved for building (R91) |

### The rulings that shaped the rest

- **R9, R10, R18**: every feature stays, and only what an author has to write or know is trimmed. A form is judged by whether it is friendly to the author, then clear, then tight.
- **R56**: the draft holds what has been ruled on and nothing else.
- **R58 to R60**: how a person's mind works goes, with `protects` and `honor`. They did nothing in play.
- **R82**: whether one thing fits a named condition is no longer asked with one word. The author writes the condition out.
- **R69, R76, R77**: clauses for one act in one block are read from the top, each states only its own reason, and the first that holds answers. One that stands beside others always has its `while`, the last one too. That took back one part of R69.
- **R45 to R50**: requests from the player, kinds of goal, and speaking to somebody elsewhere. These add features and trim nothing.
- **R6, R7, R8, R13, R53, R54, R62**: forms that were questioned and stay as they are.

## The first survey, checked

`syntax-examination.md`, 2026-12-29, was the short survey made before this examination. "Changed" gives the figure that replaces it.

| What it said | Now |
|---|---|
| 222 productions, 38 top-level blocks | confirmed |
| About 45 kinds of line in a `create` block, 31 statements, 27 predicates | changed: 51, 50 and 32 |
| 67,530 lines in the corpus, 182 story directories elsewhere | changed: 67,422 and 180 |
| 393 named conditions, in all 43 stories | confirmed |
| A trait that speaks with each thing's own words, 700 times in 43 stories | changed: 184, in 23 |
| `phrase detail while`, 510 times | changed: 509 |
| Pairs of `when X` and `when not X`, 456 | changed: 541 |
| 241 runs of lines that repeat a condition, 555 lines | changed: 243 and 559 |
| 149 of 307 traits are carried by one thing | confirmed |
| 2,532 `singular` or `plural` words, and 455 corrections | changed: 2,537. The 455 is confirmed |
| 43 copies of the block that names the player | confirmed. 32 of them hold nothing else |
| 590 `must` lines and 655 `refuse when` lines | changed: 547. The 655 is confirmed |
| Six `define` words are used by no corpus story | confirmed for the first 43. Phase 21 then wrote stories for those that had none |
| 30 stories: placing a thing in a room with no `the` | confirmed. The line is refused; it is an arm of `select on` that never matches |
| 26 stories: several statements under one condition | confirmed |
| 24 stories: a thing cannot answer the story's own verb | changed: 23 |
| 23 stories: `must` cannot start with a person's name | not counted again. Settled by R12 and R18 |
| 18 stories: a goal that repeats, or changes something | changed: 12 and 9, counted apart |
| 16 stories: a timer of N turns, or one that repeats | changed: 15 |
| 13 stories: nothing can read a machine's state | confirmed |
| 13 stories: `then asks` takes no condition | changed: 17 wanted a question asked only when it matters |
| 12 stories: changing another person's mood or feeling | changed: 8 |
| 11 stories: `is` after a plural name | confirmed |
| 9 stories: a state that only means "not yet" | changed: 12 |
| 8 stories: the same statements needed in two places | not counted again. The area report names three entries |
| 8 stories: two independent facts about one person | changed: 11 |
| 22 stories: the words of character made no difference | confirmed for those stories. The words act in two places the guide does not name |
| `voice`, `on silence`, `on leaving`, `on showing`, `blocking` and `arrival` do nothing | confirmed |
| 18 stories: counting, adding or comparing | confirmed |
| 13 stories: printing a number in a sentence | changed: 12 |
| 13 stories: a principle of the author's own | confirmed by the area report. 12 have an entry marked "cannot be said" |
| 12 stories: losing face. 11: a beat that waits | both confirmed |
| 8 stories: a follower or an influence only while something is so | changed: 6 for the follower, 5 for the influence |
| 7 stories: TELL answered differently from ASK. 5: an order to a person. 5: scenery in several regions. 4: chance with no repeat | all confirmed |
| Seven ideas each have several spellings | withdrawn as a reason to cut. Most of the spellings do something the others do not |
| Reduction 1, one branch with `otherwise`, and `select on` goes | withdrawn |
| Reduction 2, any verb in any block | confirmed (R16) |
| Reduction 3, machines and chapters go, and each `states` line is its own fact | withdrawn, but for the last part (R21) |
| Reduction 4, one clock, and timers go | withdrawn. The long wait is settled by R22 |
| Reduction 5, one way to hold words | withdrawn |
| Reduction 6, two talking blocks | withdrawn. A beat that waits is kept from it (R35) |
| Reduction 7, names as written, and `is` or `are` | changed (R4, R5, R12, R20). `singular` stays where the article does not tell |
| Reduction 8, one way to pass values | changed (R28). A text names the value, and `and` joins two |
| Reduction 9, no opening ritual | withdrawn (R6) |
| 38 top-level blocks would fall to 26, and to as few as 18 | withdrawn. The draft has 37 |
| Question 1, whether the character words are folded or taken out | withdrawn. They stay, but for R58 to R60 |
| Question 2, the smallest useful arithmetic | open, as a gap for a later plan |
| Question 3, whether `must` or `refuse when` could go | changed: both go (R18) |

# Part 2. The faults

284 faults: K1 to K59, every entry of the logs marked "compiles and does the wrong thing" or "platform defect", and what the tables and probes found. This is the part that may become issues in Phase 28.

- **How they were grouped.** 653 entries that name no confirmed failure were sorted by hand into 260 rows, K1 to K59 included. The pilot's logs are among them, for the first time. 24 more rows are faults that no story met. Which entries are in which row is in [`synthesis/fault-grouping.md`](synthesis/fault-grouping.md).
- **How they are ranked.** All of them are of the first rank in D11. They stand in order of the stories that met them, then by harm. "Harm" is one reader's sorting: what stops a story or breaks a rule, then what is lost or wrong, then wording alone.
- **Why the counts differ from the area reports.** A count here takes in all 48 stories and every repeat marked with its K. Most area reports count the first 43, by the form named.
- **How they were matched.** Against [`synthesis/known-gaps.md`](synthesis/known-gaps.md), gone through again on 2026-12-31. 44 match an open issue or an ADR. 27 stand near one that does not state them, or states only part. 213 are new.
- **What was reproduced.** The main session reproduced K1 to K10 and K19 to K59 in small stories of its own, and the last 24 rows come from its tables and probes. The others are as the writers and readers reported them, many from a small story of their own.

## What to look at first

A proposal for Phase 28, not a ruling. These do most harm to a player, or were met by most authors:

1. **The game says something false, or withholds what the player needs.** Fault 2 (a person "doesn't respond"), 18 (a question that can never be answered), 38 (nobody knows anything while a talk is open), 47 (a blank turn when the hands are full), 98 (food fills nobody: `packages/story-loader/src/build/trait-routes.ts:230` reads `new EdibleTrait()`, without the number), 139 (a person takes the one thing the story needs).
2. **UNDO breaks the story.** Fault 49. Issue 1000 names the cause, as a matter for extensions: `packages/world-model/src/traits/implementations.ts:236` reads `return traitData as unknown as ITrait`, so a trait that is not the platform's own comes back without its class. It reaches every Chord story with a `settable` thing.
3. **The compiler says the story is clean, and the player reads "One of the story's rules failed here".** Faults 21, 37, 46, 48, 65, 92, 95, 97, 135, 138 and 142.
4. **Words are lost and nobody is told.** Faults 8, 17, 19, 25, 31, 44, 53, 68 and 264.
5. **A refusal does not refuse.** Faults 30, 71, 163 and 261.
6. **A form that has never worked.** Faults 1, 24, 28, 39, 45, 106, 117, 149, 165 and 166.

These are commonly met and small, and each could be one issue: the inventory list that prints one article (5), the dark-room line (11), the player's name in a story told to "you" (14), and the tests that `sharpee test` makes for itself (6).

## Eight of them in one small story

`probes/fd-worst` is one yard with a few things and Rook the trader in it. The compiler calls it clean. The yard is in a region with this clause, and `The wind blows.` is printed on no turn (fault 8):

```chord docs/work/chord-elegance/examination/probes/fd-worst/fd-worst.story:9
create the Moor
  a region

  on every turn
    phrase wind-blows
  end on
```

The cap refuses to be taken, and the bell speaks a line with two values:

```chord docs/work/chord-elegance/examination/probes/fd-worst/fd-worst.story:52
  on the player taking
    refuse not-yours
  end on
```

```chord docs/work/chord-elegance/examination/probes/fd-worst/fd-worst.story:76
  on the player touching
    phrase two-numbers with first = 3 and second = 4
  end on
```

What a player gets, with the fault each answer shows:

- `inventory`: one article for two things (fault 5).
- `read notice`: a heading and no text (fault 10).
- `touch bell`: an empty line (fault 25). It is the one answer below that cannot be seen.
- `wear cap`: the cap is taken after all (fault 30).
- The second `talk to rook` (fault 2).
- `set dial to high`, after one UNDO (fault 49).
- `give letter to rook`: he has nothing written about gifts, and neither TAKE nor ASK gets the letter back (fault 139).

```play fd-worst
> inventory
You are carrying:
a coin, oar
> read notice
The notice reads:
> touch bell
> take cap
That is not yours.
> wear cap
(first taking the cap)
Taken.
You put on the cap.
> talk to rook
"Good day," says Rook.
> talk to rook
Rook doesn't respond.
> set dial to middling
You set the dial to middling.
> undo
Previous turn undone.
> set dial to high
The dial isn't something you can set.
> give letter to rook
(first taking the letter)
Taken.
You give the letter to Rook.
> take letter
You can't reach the letter.
> ask rook for letter
Rook doesn't seem inclined to hand over the letter.
```

## Phase 28: the ruling on each fault

Every fault is here, ruled on by David on 2026-12-31 (R99 to R105). "Covered by ADR-423" means that the plan that builds the new syntax has to show the fault gone.

| Fault | Ruling | Where |
|---|---|---|
| 2 | Added to an existing issue | #778 |
| 18 | Filed | #1065 |
| 38 | Filed | #1066 |
| 47 | Filed | #1067 |
| 98 | Added to an existing issue, with the cause | #781 |
| 21 | `then asks` is covered by ADR-423, change 23. `deflect to` and `leave` stay with the open issue | #1041 |
| 37 | Covered by ADR-423, changes 30 and 31 | |
| 46 | Added to an existing issue | #771 |
| 48, 92, 135, 142 | Filed as one | #1069 |
| 49 | Filed | #1068 |
| 65 | Covered by ADR-423, change 3 | |
| 95 | Covered by ADR-423, change 35 | |
| 97 | Added to an existing issue | #647 |
| 138 | Filed | #1070 |
| 1 | Covered by ADR-423, change 37 | |
| 8 | Filed | #1071 |
| 17 | Filed | #1072 |
| 19, 68 | Filed as one | #1073 |
| 24 | Added to an existing issue | #777 |
| 25 | Covered by ADR-423, change 17 | |
| 28, 39, 45, 165 | Added to an existing issue | #778 |
| 30 | Filed | #1076 |
| 31 | Filed | #1074 |
| 44 | Added to an existing issue | #564 |
| 53 | Filed | #1075 |
| 71 | Filed | #1077 |
| 106, 117 | Filed as one | #1079 |
| 149 | Covered by ADR-423, change 10 | |
| 163, 261 | Filed as one | #1078 |
| 166 | Added to the issue on lost questions | #1065 |
| 264 | Filed | #1080 |
| 3, 7, 43 | Already filed. The number of stories was added | #777 |
| 5 | Already filed. The number of stories was added | #594 |
| 10 | Already filed. The number of stories was added | #761 |
| 12 | Already filed. The number of stories was added | #242 |
| 15 | Already filed. The number of stories was added | #760 |
| 51, 74, 88, 100, 102, 104, 111, 113, 127, 130, 131, 143, 152, 154, 161, 196, 210, 227, 232, 277 | Already filed | The number in the table below |
| 16 | Filed | #1081 |
| 122 | Filed | #1082 |
| 283 | Filed | #1083 |
| 244 | Already filed | #749, #783 |
| 41 | Works as meant. Each `when` is asked when its line runs | |
| 61 | Works as meant (R53) | #675, closed |
| 13, 22, 27, 32, 34, 35, 40, 57, 62, 69, 75, 80, 83, 89, 90, 119, 123, 147, 151, 157, 167, 168, 183, 184, 192, 207, 209, 219, 240, 262, 265, 267, 273, 275, 278 | Covered by ADR-423 | |
| 4 | Filed | #1084 |
| 6 | Added to an existing issue | #592 |
| 9 | Filed | #1085 |
| 11 | Filed | #1086 |
| 14 | Filed | #1087 |
| 20 | Filed | #1088 |
| 23 | Filed | #1089 |
| 26 | Filed | #1090 |
| 29 | Filed | #1091 |
| 33 | Added to an existing issue | #741 |
| 36 | Added to an existing issue | #1059 |
| 54, 59, 93, 108, 114, 120, 128, 136, 156, 158, 159, 160, 162, 164, 208, 211, 216, 217, 220, 221, 222, 224, 231, 235, 246, 266, 272 | Filed by subject | #1092 |
| 42, 66, 101, 181, 182, 212, 214, 228, 229, 230, 238, 239 | Filed by subject | #1093 |
| 60, 87, 118, 129 | Filed by subject | #1094 |
| 77, 78, 79, 107, 125, 137, 145, 155, 172, 176, 178, 190, 200, 257, 270, 284 | Filed by subject | #1095 |
| 50, 72, 91, 112, 132, 144, 146, 150, 170, 171, 177, 189, 197, 206, 225, 233, 242, 248, 250, 258 | Filed by subject | #1096 |
| 67, 70, 76, 84, 121, 124, 180, 187, 188, 191, 236, 256 | Filed by subject | #1097 |
| 63, 64, 82, 105, 173, 174, 179, 203, 205, 215, 226, 237, 241, 254, 255 | Filed by subject | #1098 |
| 55, 81, 133, 134, 169, 195, 249, 251, 252, 253, 259, 260 | Filed by subject | #1099 |
| 52, 58, 86, 99, 103, 115, 199, 234, 263, 271 | Filed by subject | #1100 |
| 56, 85, 96, 116, 126, 140, 148, 153, 175, 185, 198, 202, 204, 223, 243, 268, 269, 274, 276, 279, 280, 281, 282 | Filed by subject | #1101 |
| 109, 110, 186, 245 | Filed by subject | #1102 |
| 247 | Added to an existing issue | #781 |
| 73 | Works as meant. A `when` is asked when its line runs (ADR-423) | |
| 94 | Dropped. A phrase in `on giving` replaces the line, and does not refuse | |
| 141 | Covered by ADR-423, change 27 | |
| 193 | Dropped. What a goal does out of sight prints nothing | |
| 194 | Dropped. A clause that answers EXAMINE replaces the description | |
| 201 | Dropped. `costs` is about BUY | |
| 213 | Dropped. Showing a thing is not examining it | |
| 139 | Dropped. GIVE does what it says, and a dead end is the author's concern | |
| 218 | Filed, widened to taking from another person in general | #1064 |

## Every fault, in order

| No. | Stories | K | Fault | Known gap | In the draft |
|---|---|---|---|---|---|
| 1 | 33 | K11 | `burdened by` does nothing | #777 |  |
| 2 | 28 | K21 | A second TALK TO while the talk is open: "doesn't respond" | #778, #665 |  |
| 3 | 28 | K2 | A mood set by `change mood` does not stay | #777 |  |
| 4 | 24 | K18 | Another person's coming or going prints no line | new |  |
| 5 | 23 | K10 | An inventory list has an article on its first thing only | #594, #761, #780 |  |
| 6 | 22 |  | The rule tests `sharpee test` makes fail through their own setup | #592, #1037 are near |  |
| 7 | 19 |  | Personality, temperament, principles, `feels` and `knows` can be taken out and the played text does not change | #777 |  |
| 8 | 15 | K8 | `phrase`, or a sound's `heard:` line, in a region's `on every turn` is lost | new |  |
| 9 | 13 | K16 | Two topic lines for the two states of one other thing are refused as overlapping | new |  |
| 10 | 13 |  | `readable` with no text compiles, and READ prints a heading with nothing under it | #761, #726 |  |
| 11 | 12 |  | The stock line for walking into the dark is another game's joke about a grue | new |  |
| 12 | 11 | K4 | A topic row that names a thing or person answers only while it is in sight | #242, #778 |  |
| 13 | 11 | K5 | In a trait, the other noun on a clause head is read and not used | new | R25 |
| 14 | 11 |  | "gives it to <the player's name>" in a story told to "you" | new |  |
| 15 | 10 |  | The player is listed among the things in the vehicle, or on the supporter, they are in | #760 |  |
| 16 | 10 |  | `unlisted` on a person or a loose thing does nothing, and `phrase present` does not stop the listing | new | R7 |
| 17 | 10 |  | An `on` clause on something the standard action refuses: its words are lost, or it never runs, though its changes may stand | new |  |
| 18 | 9 | K14 | A question left by walking away, or by waiting, cannot be answered any more | new |  |
| 19 | 9 | K54 | A person's own clause that moves them to the player and speaks: the words are lost | new |  |
| 20 | 9 |  | A sound's `heard:` line prints after everything else in the turn, so people react before it | new |  |
| 21 | 8 | K24 | `then asks` and `deflect to` inside `select` or `first time`: a rule failure in play | #1041 | R34 |
| 22 | 8 | K1 | Two `states:` lines in one block, or a thing's and its trait's, become one list | new | R21, R26 |
| 23 | 8 |  | Goals, timers, followers and rank lines still print after the ending | new |  |
| 24 | 8 | K13 | An `influence` set `active` runs nothing, and `makes mood` cannot be seen | #777 |  |
| 25 | 7 | K40 | `phrase x with a = … and b = …` loses the second value, and the line prints nothing | #964 in part | R28 |
| 26 | 7 |  | A gesture is chosen after the row's change and printed before the words it goes with | new |  |
| 27 | 7 | K23 | A refusal on asking is passed over by a matching topic row, and an `after` clause too | new | R37 |
| 28 | 7 | K12 | `on silence` in an exchange never runs | #778 |  |
| 29 | 6 |  | A greeting's `first time:` is used up by a question, and TALK TO then says "doesn't respond" | new |  |
| 30 | 6 | K20 | WEAR, READ, EAT and SHOW take a thing whose taking is refused | new |  |
| 31 | 6 | K46 | A phrasebook key as a `{marker}` in a description prints its braces, or blanks the line | new |  |
| 32 | 6 |  | A trait's clause on the second noun of a story verb never runs | #999 is near | R25 |
| 33 | 6 |  | Every-turn clauses, machines and timers run in an order that no page gives | #741 is near |  |
| 34 | 6 | K34 | A general refusal on giving wins over the clause that names the thing, or both run | new | R69, R76 |
| 35 | 6 |  | How often a goal runs is not as authors expect, and no page says | new | R41 |
| 36 | 6 |  | A person who is absent is "any tam", in small letters | #1059 is near |  |
| 37 | 5 | K42 | `change mood` or `change feeling` in another thing's clause: a rule failure in play | #780 | R38, R39 |
| 38 | 5 | K45 | One open conversation makes everybody else answer "I don't know anything about that." | #347 is near |  |
| 39 | 5 |  | `voice` in a manner changes nothing | #778 |  |
| 40 | 5 | K47 | In a `define action`, every `refuse when` is tried before a `must` written above it | #674 | R18, R19 |
| 41 | 5 |  | A `when` is read again on each line, after an earlier line changed what it asks | new | as in the draft |
| 42 | 5 |  | A `say` step holds back the goal's next step | new |  |
| 43 | 5 |  | `is fresh`, `is recent` and `is stale` do not go by when a subject was talked of | #777 |  |
| 44 | 5 |  | A marker that cannot be filled drops the whole line, and nothing says so | #564 is near |  |
| 45 | 5 | K25 | `on leaving:` in an exchange never runs | #778 is near |  |
| 46 | 4 |  | A trait's field left empty, or `optional`: a rule failure when it is read | #771 |  |
| 47 | 4 |  | An act that takes a thing first prints a blank turn when the hands are full | new |  |
| 48 | 4 |  | A counter read through `its` in a trait: a rule failure in play | new |  |
| 49 | 4 | K19 | After one UNDO, SET no longer works on a `settable` thing | #1000 |  |
| 50 | 4 |  | A place reached by vehicle is not described | new |  |
| 51 | 4 |  | OUT is refused aboard a vehicle, where EXIT works | #604 |  |
| 52 | 4 | K55 | A timer or every-turn clause on scenery in several rooms speaks only in the first | new |  |
| 53 | 4 |  | `phrase` in `on going` never prints | new |  |
| 54 | 4 |  | A conversation goes on, concludes or says its parting line by itself | new |  |
| 55 | 4 |  | A refusal for a two-noun command takes the rest of the line as part of the name | new |  |
| 56 | 4 |  | A story verb with no body: "You can't do that.", and the `after` clauses never run | new |  |
| 57 | 4 | K35 | A score on a trait is paid once for all its carriers | new | R52 |
| 58 | 4 | K27 | An arm that names a room in `select on` never matches | new |  |
| 59 | 4 | K22 | `opens when` is passed over when the player asks about the subject | new |  |
| 60 | 4 |  | An influence's line does not say whom it reached, and prints for anybody | new |  |
| 61 | 4 | K17 | Lines under `win` or `lose` still run | #675 | R53, as meant |
| 62 | 4 | K15 | A goal goes on when its reason has gone, and `wait for` is asked once | new | R49 |
| 63 | 4 |  | TAKE of several things answers "a sextant: Taken." | new |  |
| 64 | 4 |  | An act that takes a thing first says so twice | new |  |
| 65 | 3 | K57 | A trait's `entity` field given a name without `the`: a rule failure in play | new | R12 |
| 66 | 3 |  | A goal whose step cannot be done waits for ever, in silence | new |  |
| 67 | 3 |  | A part `attached to` something that moves stays behind | ADR-381 |  |
| 68 | 3 |  | A clause that speaks and then moves the player or the speaker away: the words are lost | new |  |
| 69 | 3 |  | No way to print "the" before a person or ship known by a title | new | R4 |
| 70 | 3 |  | `on the player listening` in a region never runs | new |  |
| 71 | 3 |  | `refuse` in a room's `on the player entering` does nothing | new |  |
| 72 | 3 | K48 | A room's `after the player entering` does not run when the player rides in | new |  |
| 73 | 3 | K49 | A `when` in the body of an `on` clause is read after the act | new |  |
| 74 | 3 |  | Another person's refused act prints the refusal to the player as their own | #779 |  |
| 75 | 3 |  | `proper` on a room is ignored: "arrives at the Alongside" | new | R4 |
| 76 | 3 |  | An inferred way back replaces a written exit, or another one | new |  |
| 77 | 3 |  | A room lists people as they stand at another moment than its text does | new |  |
| 78 | 3 |  | What a person does or says in their own clause is told by where they stand, not by who can perceive it | new |  |
| 79 | 3 |  | `after hearing` prints above the line it reacts to | new |  |
| 80 | 3 |  | `phrase`, or `nothing`, under a timer's turn is printed as words or lost | new | R22 |
| 81 | 3 |  | HIM and HER are never understood | new |  |
| 82 | 3 |  | Scenery on a supporter or in a container is listed | new |  |
| 83 | 3 |  | `seek the player` ends once it has arrived, and a line said next can miss them | new | R41 |
| 84 | 3 |  | A trait's clause about entering a room never runs | new |  |
| 85 | 3 |  | Words after the part the compiler knows are dropped, or become the description | #964, #606 are near |  |
| 86 | 3 | K7 | `start` on a timer that has expired does nothing | ADR-217 is near |  |
| 87 | 3 | K32 | An influence that speaks a phrase with variants prints "variantses" | new |  |
| 88 | 3 | K31 | `while` on a `define phrase` is ignored when a statement speaks it | #769 |  |
| 89 | 3 | K26 | A room's clause for a story verb with no noun never runs | new | R25 |
| 90 | 3 |  | An article is printed before a possessive, a number or a proper name | new | R4 |
| 91 | 2 | K59 | `out to outside` aboard an open-water vehicle: "The undefined can't go that way." | #604 is near |  |
| 92 | 2 |  | A trait's field read outside the trait's own clause: a rule failure in play | new |  |
| 93 | 2 |  | "I don't know anything about that." once a conversation on the subject is concluded | new |  |
| 94 | 2 |  | A `phrase` alone in `on giving` replaces the line and lets the gift go | new |  |
| 95 | 2 |  | Awarding a score that another thing owns: an error whose advice is what was written, or a rule failure in play | new | R51 |
| 96 | 2 |  | A person named You: the story does not start | new |  |
| 97 | 2 |  | A thing eaten or drunk cannot be named afterwards: a rule failure in play | #647 |  |
| 98 | 2 |  | The number after `nutrition` is dropped, so food fills nobody | #781 |  |
| 99 | 2 |  | A machine does not hear an event raised on the story's own clock | new |  |
| 100 | 2 |  | News reaches only people who have a `spreads` line of their own | #777 |  |
| 101 | 2 |  | A patrol whose route repeats a room, or does not join up, never gets round | new |  |
| 102 | 2 | K39 | A person with a conversation and no character line: the story does not load | #768 |  |
| 103 | 2 | K6 | A machine does not hear a story's own verb | new |  |
| 104 | 2 |  | A pronoun or counter marker in a description prints its braces | #946 |  |
| 105 | 2 | K41 | `move` into a closed container does nothing | new |  |
| 106 | 2 |  | `when <vehicle> moves` never runs | new | R33 |
| 107 | 2 | K52 | `phrase … when` inside `each` is tested after the loop has made its changes | new |  |
| 108 | 2 | K53 | A beat already said is said again when the next beat's `when` is false | new |  |
| 109 | 2 |  | The examinable check cannot reach a room behind a conditional exit, or start aboard a vehicle | new |  |
| 110 | 2 |  | `phrase detail while` prints stale text on a branch of a test tree | new |  |
| 111 | 2 |  | A counter passed to a phrase is read when the turn prints | #771 |  |
| 112 | 2 |  | The vehicle the player sits in is listed in the room as if they were outside | new |  |
| 113 | 2 |  | `first time` in a `define action` never runs | #926 |  |
| 114 | 2 |  | TELL ME MORE does not find a parked conversation, nor GO ON one just opened | new |  |
| 115 | 2 |  | An illegal `change` on a forward-only list is found only in play | new |  |
| 116 | 2 |  | A phrase override for a platform message on one thing is ignored | new |  |
| 117 | 2 |  | An initiative row for `arrival` never runs | new |  |
| 118 | 2 |  | A person's gestures stop when another person is in the room | new |  |
| 119 | 2 |  | TELL on a subject with no row gives the platform's line and not the person's | new | R80, R81 |
| 120 | 2 |  | `remembers` asked in a greeting is always true | new |  |
| 121 | 2 | K38 | "In the Yard" is true of what the player carries there | new |  |
| 122 | 2 |  | WAKE a person: no such standard verb, and a clause for it compiles and never runs | new | R16 |
| 123 | 2 |  | A subject with no row is answered with a greeting | new | R80 |
| 124 | 2 |  | `phrase detail` on a region is never printed | new |  |
| 125 | 2 | K33 | `while` on an `after` head is read before the act | new |  |
| 126 | 2 |  | A second noun that may be left out is never checked | new |  |
| 127 | 2 |  | The first change of subject after an exchange opens is missed, or a silence is taken for one | #1040 |  |
| 128 | 2 |  | GOODBYE parks a conversation and takes it up again in one turn | new |  |
| 129 | 2 | K3 | A `define mood` with no modifier is never true | new |  |
| 130 | 2 |  | A marker that does not apply leaves its space | #795 |  |
| 131 | 2 |  | A goal's act on a thing prints the player's own line, "Taken." | #779 |  |
| 132 | 2 |  | Examining a landmark prints a bare fragment | new |  |
| 133 | 2 |  | "enters from the up" | new |  |
| 134 | 2 |  | `phrase detail` on a thing with no description follows the platform's stock line | new |  |
| 135 | 1 |  | A trait's field that nobody declared compiles, and is a rule failure in play | new |  |
| 136 | 1 |  | TALK TO a person who has topics and no greetings says "doesn't respond" | new |  |
| 137 | 1 | K51 | A trait's `on` clause runs after the thing's own `after`, and undoes it | #741 is near |  |
| 138 | 1 |  | `select on` a timer: a rule failure in play | new |  |
| 139 | 1 |  | Anyone with nothing written about giving takes the gift and keeps it | new |  |
| 140 | 1 |  | One verb with two actors in a trait compiles and does not load | new |  |
| 141 | 1 |  | An animal answers "I don't know anything about that." | new |  |
| 142 | 1 | K37 | `set its <counter> to N` in a trait: the rest of the clause is lost | new |  |
| 143 | 1 |  | `, before <trait>` on a story action compiles and does not load | #773 |  |
| 144 | 1 |  | `move <person> here` to a player in a vehicle leaves them behind | new |  |
| 145 | 1 |  | `here`, below `change the player`, breaks the clause half way | #618 is near |  |
| 146 | 1 |  | From an enterable supporter no direction works, and no clause runs | new |  |
| 147 | 1 | K9 | A paragraph that starts with the word `end` stops or hangs the compiler | new | R66 |
| 148 | 1 |  | `move … to a random adjacent room` with no way out loses the whole clause | new |  |
| 149 | 1 |  | `anything as the taker` in a trait compiles and does not load | new | R57 |
| 150 | 1 |  | A deadly exit does not kill a player on a vehicle | new |  |
| 151 | 1 |  | `protects`, `except to protect`, `honor` and `define profile` are accepted and nothing reads them | #777 | R58, R59, R60 |
| 152 | 1 |  | `temperament desire over duty` never gives up a secret | #777 |  |
| 153 | 1 |  | `play sound` is lost when the clause's owner moves or goes | new |  |
| 154 | 1 |  | `starts` on a `one of` field is never applied | #771 |  |
| 155 | 1 | K50 | Two traits with an `on` clause for one verb: the second one's first line is lost | #773 is near |  |
| 156 | 1 | K43 | `each` in a topic row speaks one line only | new |  |
| 157 | 1 |  | A beat cannot wait for GO ON | #780 | R35 |
| 158 | 1 |  | A conversation resumed says only that it resumes | new |  |
| 159 | 1 |  | GO ON, AND and TELL ME MORE as answers in an exchange do not all work | new |  |
| 160 | 1 |  | A topic row on a conversation's words makes it lose its first line | new |  |
| 161 | 1 |  | `after hearing` prints where the player is not | #783 |  |
| 162 | 1 |  | A listener misses a line if the player talked to them last | #1015 is near |  |
| 163 | 1 | K44 | `refuse` in an exchange's answer is ignored | new |  |
| 164 | 1 |  | `asked once` and `asked again` in an exchange's answer are never true | new |  |
| 165 | 1 |  | `on showing:` in an exchange never runs | #778 is near |  |
| 166 | 1 |  | A `blocking` exchange does not block | new |  |
| 167 | 1 |  | A restarted timer spends a turn in no state | new | R22 |
| 168 | 1 |  | A timer's last line prints a turn before it expires | new | R22 |
| 169 | 1 |  | A two-noun story verb with one thing absent: "I don't understand that." | new |  |
| 170 | 1 |  | A vehicle moved to a landmark does not get its coordinates | new |  |
| 171 | 1 |  | People and things moved into open country with the player are "too far away", and animals are lost | new |  |
| 172 | 1 |  | `is in <expanse>` is read before the boat has moved | new |  |
| 173 | 1 | K58 | `has` is true of a thing in a closed container | new |  |
| 174 | 1 | K56 | `remove` on scenery in a region leaves it there | new |  |
| 175 | 1 |  | `on the player talking` on a thing that is not a person never runs | new |  |
| 176 | 1 |  | A person who walks several rooms in one clause is announced in each | new |  |
| 177 | 1 |  | `move to` from inside a vehicle never happens | new |  |
| 178 | 1 |  | Putting a person somewhere prints nothing | #779 is near |  |
| 179 | 1 |  | A thing on a thing on a supporter is not listed | new |  |
| 180 | 1 |  | A region's entering clause does not run where the player starts | new |  |
| 181 | 1 |  | A character line on the player's own person slows other people's goals | new |  |
| 182 | 1 |  | A `patrol` person is listed after setting off | new |  |
| 183 | 1 |  | A clause for "ask someone for" on the thing answers whoever is asked | new | R25 |
| 184 | 1 |  | No clause catches every way of speaking to a person | new | R36 |
| 185 | 1 |  | `stopping` keeps one count for each phrasebook | new |  |
| 186 | 1 |  | TELL does not count as having been asked, in a claim | new |  |
| 187 | 1 |  | `admits pushing` on an exit to outside is ignored | new |  |
| 188 | 1 |  | A thing's `pushing` clause cannot tell whether a direction was given | new |  |
| 189 | 1 |  | "There are no obvious exits." where OUT works | new |  |
| 190 | 1 |  | An `on` clause that moves the player away still prints the standard line | new |  |
| 191 | 1 |  | Another person cannot be refused entry to a room | new |  |
| 192 | 1 | K29 | `must be in the Yard or in the Barn` drops everything after `or` | new | R17, R18 |
| 193 | 1 |  | A goal's act that the player cannot see leaves no trace | new |  |
| 194 | 1 |  | A clause that always answers EXAMINE hides the thing's description | new |  |
| 195 | 1 |  | One word inside a thing's name answers for something else | new |  |
| 196 | 1 |  | `leave` in a topic row does not take the person out of the room | #778 |  |
| 197 | 1 |  | Which way the second coordinate runs is not said | new |  |
| 198 | 1 |  | READ on a readable thing that is attached prints nothing | new |  |
| 199 | 1 | K36 | `start` on a timer that was stopped does nothing | ADR-217 is near |  |
| 200 | 1 |  | A phrasebook is chosen when the turn is printed, after the change | new |  |
| 201 | 1 |  | `costs` does not stop TAKE without paying | new |  |
| 202 | 1 | K28 | `when red or green` in a `select` matches only the first | new |  |
| 203 | 1 |  | A concealed thing is shown by opening its container | new |  |
| 204 | 1 |  | Of grammar lines that begin alike, only the first works | new |  |
| 205 | 1 |  | A thing placed in a room and carried by a person: carrying wins, and nothing says so | new |  |
| 206 | 1 |  | The player moved by a machine: the new room is not described until the next command | new |  |
| 207 | 1 |  | A verb of two things works one way round only | new | R25 |
| 208 | 1 | K30 | `knows <topic>, certain` in a condition ignores how sure the person is | new |  |
| 209 | 1 |  | A person in a clause's second place is any thing at all | new | R25 |
| 210 | 1 |  | Putting or giving yourself prints nothing | #1032, #1056 |  |
| 211 | 1 |  | ASK someone FOR a thing whose name the player also carries | new |  |
| 212 | 1 |  | A patrol and a goal on one person: the goal never speaks | new |  |
| 213 | 1 |  | Showing a thing to somebody does not count as their examining it | new |  |
| 214 | 1 |  | A person who is dead at the start still answers questions | new |  |
| 215 | 1 |  | A hidden player stays hidden after leaving the room | new |  |
| 216 | 1 |  | A conversation opens to a player who is hidden | new |  |
| 217 | 1 |  | `then asks` opens a question that nobody has put into words | new |  |
| 218 | 1 |  | Taking what another person carries: "You can't reach", with the person beside you | new |  |
| 219 | 1 |  | A supporter that conditions call `in` refuses PUT IN | new | R83 |
| 220 | 1 |  | With two people in the room, `on silence` goes on for one of them only | new |  |
| 221 | 1 |  | `on silence` waits until the person has been spoken to | new |  |
| 222 | 1 |  | A question in ordinary words is answered "Ask it where?" | new |  |
| 223 | 1 |  | `on every turn` in a playable person's own block never runs | new |  |
| 224 | 1 |  | Asking about something else gets only the parting line, and the question is lost | new |  |
| 225 | 1 |  | A vehicle cannot refuse its own journey | new |  |
| 226 | 1 |  | TAKE ALL takes the cell out of a lit lamp in hand | new |  |
| 227 | 1 |  | Asking somebody from a supporter: "too far away" | #1010 |  |
| 228 | 1 |  | People remember what the player only carried past them | new |  |
| 229 | 1 |  | A goal step with words added by `extend action` never happens | new |  |
| 230 | 1 |  | Of two goals with equal priority, one never speaks | new |  |
| 231 | 1 |  | A question asked while another person's talk is open is lost | new |  |
| 232 | 1 |  | A vehicle's own clause does not speak to those in its rooms | #607 |  |
| 233 | 1 |  | A vehicle on a line stays in the room until it arrives | new |  |
| 234 | 1 |  | What a machine says is heard everywhere | new |  |
| 235 | 1 |  | `win` in a conclusion reached by WAIT loses the last words | new |  |
| 236 | 1 |  | `move … to a random adjacent room` goes through closed doors | #601 is near |  |
| 237 | 1 |  | SMELL and LISTEN on a closed container give a different answer from the room's | new |  |
| 238 | 1 |  | `never betrays a confidence` holds only against the player's questions | new |  |
| 239 | 1 |  | A `claims` line spoken from an `on` clause costs the speaker nothing | new |  |
| 240 | 1 |  | A thing's clause runs when the thing is only the tool | new | R57 |
| 241 | 1 |  | TAKE of several things checks a limit before any of them is moved | new |  |
| 242 | 1 |  | A vehicle cannot be named from its own seat in the dark | new |  |
| 243 | 1 |  | `play ambient` before the game starts plays nothing | new |  |
| 244 | 1 |  | A theme or template name is not checked | #749, #783 | R62 |
| 245 | 1 |  | A claim cannot compare a channel that carries a number | new |  |
| 246 | 1 |  | A greeting row's `when` is read after the row has moved the person | new |  |
| 247 | 1 |  | The player goes on fighting after being knocked out | new |  |
| 248 | 1 |  | A change of heading keeps the old speed for a step | new |  |
| 249 | 1 |  | EMPTY says "onto the floor" out of doors | new |  |
| 250 | 1 |  | "You take the line from the Mark Buoy", a room, from inside a vehicle | new |  |
| 251 | 1 |  | SIT is unknown, and one gets "into" a stool | new |  |
| 252 | 1 |  | "The notes reads:" | new |  |
| 253 | 1 |  | A bracket in `readable with text` is printed as typed | #979 is near |  |
| 254 | 1 |  | A container's own list of contents follows the author's sentence about opening it | new |  |
| 255 | 1 |  | TAKE ALL with nothing to take is answered with a joke | new |  |
| 256 | 1 |  | The player moved on arriving: the second room's heading prints twice | #815 is near |  |
| 257 | 1 |  | A line heard from an unseen speaker gets quotation marks round its own | new |  |
| 258 | 1 |  | "You're already in the sled", of a thing one gets on | new |  |
| 259 | 1 |  | The stock line for touching scenery calls steam solid | new |  |
| 260 | 1 |  | The stock line for switching on says the thing hums to life | new |  |
| 261 | 0 |  | A refusal is accepted and ignored everywhere but in an `on` clause, an action and a topic row | new |  |
| 262 | 0 |  | `change mood` or `change feeling` on the story's own clock fails without a word, and in `before the game starts` stops the story loading | #780 is near | R38, R39 |
| 263 | 0 |  | `first time` never runs in a timer, a machine, an action's topic row or a greeting's `on leaving` | #926 is near |  |
| 264 | 0 |  | `win`, `lose` or `kill` in a topic row, an initiative row or `on parting` loses the row's own words | new |  |
| 265 | 0 |  | In a greeting's `on leaving` the talking statements break the rule, and in `on parting` they do nothing | #1041 is near | R34 |
| 266 | 0 |  | `deflect` beside a phrase: only one of the two is said | new |  |
| 267 | 0 |  | A goal reads `remove`, `start` and `move … to` as the person's own acts | new | R49 in part |
| 268 | 0 |  | `before the game starts` accepts a `phrase` inside a block and loses it, and `win` there ends the story before the first command | new |  |
| 269 | 0 |  | Text written under a `phrase` is not read in a timer's `meanwhile` or an action's topic row | new |  |
| 270 | 0 |  | `while` on an `after` head is asked before the act on a thing and after it on a room | new |  |
| 271 | 0 |  | A machine cannot wait for a condition that opens with `not` | new |  |
| 272 | 0 |  | A topic row that names a room never answers | #242 is near |  |
| 273 | 0 |  | A machine's trigger reads a name with no article as a condition | new | R12 |
| 274 | 0 |  | A hyphen in a `create` line has to be typed by the player | new |  |
| 275 | 0 |  | `refuse … with` stops the act and prints nothing | new | R28 |
| 276 | 0 |  | A trait's field takes a value of any type | new |  |
| 277 | 0 |  | A second `with` on a trait line or an `emit` compiles in part and fails in play | #771 |  |
| 278 | 0 |  | `{number:…}` prints nothing for a value that is no number | new | R28 |
| 279 | 0 |  | `raise` and `change` drop what follows their value | #964 is near |  |
| 280 | 0 |  | `announce combined` prints nothing | new |  |
| 281 | 0 |  | The rank at 0 is announced with the first points | new |  |
| 282 | 0 |  | A comment inside a block, above its prose, is read out to the player | new |  |
| 283 | 0 |  | A story that imports a grammar file has its `grammar` line ignored, with no message | new | R54 |
| 284 | 0 |  | On the turn the player's role moves, the line speaks of the old player as somebody else | #618 is near |  |

## The other kinds of entry

D11 ranks these below the faults. They are examined form by form in the area reports, and not grouped into faults here.

- **Cannot be said**, 211 entries: all of them are placed under the 78 gaps of `examination/variant-stories.md`.
- **A message that misled**, 193 entries, and **said awkwardly**, 600: each is cited in its area's report. The commonest messages are about a name with no article, which the compiler takes for a missing trait. R12 removes the cause.
- **Two ways to say one thing**, 83 entries: each is weighed in its area's report, under "What else says the same".

# Part 3. Memory

For Phase 11 of `docs/work/every-actor-remembers/plan.md`, which is paused (D13). Phase 28 copies this part there.

**It is the best-liked part of a person's inner life.** Of the 28 entries on its form, 16 read well. Authors used `has seen` as proof for an accusation (`e006-F27`), a gate that opens to a name the player has learned (`e017-F5`), and a captain who forgets a face (`e018-F16`).

What to mend, or to say in the guide:

1. **Reading a thing does not count as examining it** (`e030-F21`, `e044-F25`). There is no `has read` (`e009-F45`).
2. **Showing a thing to a person does not count as their examining it** (`e011-F11`), and carrying it past them counts as their having seen it. So a puzzle that waits for the player to show something is solved without showing it (`e007-F46`). This is fault 228.
3. **Nobody is ever found to have forgotten the player, once the player can speak.** The memory is made again at the end of the turn on which the player walks in, so a greeting that asks `remembers` always finds it true (`e012-F38`, `e041-F7`). The guide should say to ask on the turn of arrival. This is fault 120.
4. **A person not yet met is "any percy"**, in small letters, when `must be remembered` refuses (`e011-F37`). This is fault 36.
5. **`must be remembered` cannot have its own answer.** With a phrase after it, the compiler says that `remembered` is not a state (`e017-F9`).
6. **`remembers the player's location` is refused**, though the conditions page lists `the player's location` among the things that can be asked about (`e031-F8`).
7. **There is no form for having been in a room by its name.** `has been in the Ewe Pasture` was refused, and the author found `has seen` something in the room (`e006-F35`).
8. **What was told does not fade** (`e003-F15`, `e018-F15`), and no form takes knowledge away (`e072-F23`). The guide should say that memory and knowledge are two things where it introduces `forget`.
9. **Where a person last saw a thing cannot be asked**, though the platform keeps it (`e007-F4`).
10. **Two clocks for one idea**: `remembers for 25 turns` and a greeting's `on return, after a while` (`e002-F11`).
11. **Authors wrote a state for what memory already keeps** (`e008-F39`, `e039-F34`, `e010-F35`). The pages on states and on goals do not mention `has seen` or `has examined`.
12. **A test that `sharpee test` makes asks before a memory has formed**, and fails (`e072-F21`). This is part of fault 6.

Issue 1062 (`must be remembered` added to a standard action) and issue 1061 (three branches with no test) are open. No story met either.

# Part 4. Limits

- **The topics were assigned.** Each story was given its mechanisms and its features. That a form was used shows that it was tried, not that an author would choose it. How often a fault was met depends on how often its form was assigned.
- **The writers were agents who know interactive fiction and had read the primer.** What a newcomer trips over is not measured.
- **Many first attempts were written down after compiling.** The intent files are the firmer evidence.
- **The counts of stories are not comparable across the batches.** The five stories of the pilot had no list of confirmed failures to mark a repeat against, and Batch A had only K1 to K18.
- **The grouping of faults is one reader's judgement.** For the pilot, Batch A and the five later stories, each entry was sorted by its form and the opening of what happened. 57 of the less certain ones were then read further, and one was moved. `tools/faults.mjs` checks that each entry is in one row and that the counts are right. It cannot tell whether two entries are one fault, or whether one row holds two.
- **"New" means not found.** The titles of all 407 open issues were read, and their texts searched for about fifty words. The 534 closed issues were searched in Phase 28. Three of the faults are old ones that are there again, and 14 were mended in one place and are still in another (`synthesis/known-gaps.md`, "Closed issues").
- **Most faults met in one story only were not reproduced by the main session.** Some may be as the guide says, or a mistake of the story's.
- **A paper test is not a compiler.** The draft has never been compiled or played. `tools/draft-parse.mjs` reads it, and does not check the depth of an indent, whether a name names anything, or whether `in` or `on` is right for the thing.
- **Six genres rest on one story each**, and the thirty other premises were judged by reading them.
- **Some things have not been seen.** Nobody has looked at the hum, the map layers or the signal dial on a real page. Recording a test was tried with the platform's own runner and not in Chord Ava.
- **52 of the 100 premises are not written.** New faults had slowed to about three a story by the end of Batch B, and had not stopped.
- **Not taken in**: Chord Ava's own faults, and the platform when used from TypeScript.
