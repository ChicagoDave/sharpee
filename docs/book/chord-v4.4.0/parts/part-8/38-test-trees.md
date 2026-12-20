::: {.part-page}

# Part VIII. Proving and shipping {.part .unnumbered}

:::

# Test trees

<!-- PENDING (Phase 5, 2026-11-16): the Chord Ava steps (recording a tree in
     the Testing tab) are pending under D-3; this chapter teaches the tree's
     files, which are the same whichever tool wrote them. The command line has
     no recorder and no way to put a hand-written file into canonical form;
     both are filed. -->

The Relighting is finished, and it has been played to its end many times
in the writing of this book. Each of those plays proved something on the
day. None of them proves anything about tomorrow, when you move a key or
reword a phrase and something four rooms away stops working.

A **test tree** is a play-through that has been written down, with a note
on each turn of what the story must say. The `sharpee test` command plays
it again, turn by turn, and tells you which notes no longer hold. It is
called a tree because a play-through can fork: from one position in the
story you may record several different continuations, and they share
everything before the fork.

This chapter builds a small tree by hand and then reads the full one that
comes with the story.

## Two ways to make one

Chord Ava has a Tests tab that records. You play the story there,
and each turn becomes a card that you can pin an expectation to.

The `sharpee` command has no recorder. From the command line a tree is
written as files, by hand, and the story's own output is read back from a
test run. That sounds laborious and is less so than it sounds, because a
tree is very regular. It is also worth learning whichever tool you use,
because the files are the same, they live beside your story, and they are
what you will read when a test fails.

## The folder

A story's tree is a folder beside the story file, named for the story's
`id` with `.tests` on the end. For The Relighting it is
`relighting.tests`. It holds one file called `manifest.json` and one file
for each stretch of the play-through.

```json
{
  "seed": 42,
  "story": "relighting",
  "version": 3
}
```

That is the whole manifest. `story` is the story's `id`. `version` is the
version of the tree format, which is 3. `seed` fixes the story's luck:
every `one chance in` condition and every `select randomly` of chapter 17
falls the same way on every run at the same seed, so a tree that passes
once passes always, until the story changes.

## A segment and its cards

The play-through itself is in **segment** files. A segment is a run of
turns with no fork in it. Its file is named for its identifier, and the
identifier is exactly eight lowercase letters or digits.

Here is `mainline.json`, a first segment of three cards.

```json
{
  "cards": [
    {
      "id": "card0001",
      "skip": true,
      "type": "opening"
    },
    {
      "command": "take lamp",
      "id": "card0002",
      "skip": true,
      "type": "turn"
    },
    {
      "command": "open press",
      "id": "card0003",
      "skip": true,
      "type": "turn"
    }
  ],
  "id": "mainline"
}
```

A **card** is one step. There are two types. The `opening` card is
everything the story prints before anything is typed: its prologue, its
title and credits, and the first look at the first room. A tree has
exactly one, and it is the first card of the first segment. A `turn` card
is a command the player types, given in `command`. The opening is not a
turn, so the first `turn` card is turn 1.

Every card has an `id` of its own, again eight lowercase letters or
digits. The identifiers mean nothing. They only have to be different from
one another, and they must never change once written, because other
things will come to refer to a card by its identifier.

`"skip": true` says that the card is played and nothing is checked. A card
must either check something or say `skip`, and a card that does neither
fails.

The layout of the file matters. The keys of every object are in
alphabetical order, which is why `cards` comes before `id` and `command`
before `type`. The indentation is two spaces, each element of a list is on
a line of its own, one space follows each colon, and the file ends with
one newline after its last brace. A tree file laid out any other way is
refused.

```text
test: relighting.tests/ has files not in canonical form (re-save them from the Testing tab):
  mainline.json
```

## Reading what the story says

To write an expectation you need the story's exact words. Run the tree
with two options and it will give them to you.

```shell
sharpee test . --json --capture-output > records.txt
```

The file `records.txt` now holds one JSON record to a line. The report of
derived tests that every run ends with still prints in the terminal, and
you can pass over it here. The records of type
`command-result` are the cards, and each carries the card's output in
`actualOutput`.

```text
{"schemaVersion":2,"seq":3,"elapsedMs":82,"type":"command-result","file":"mainline","line":0,"input":"take lamp","passed":true,"expectedFailure":false,"skipped":true,"cardId":"card0002","actualOutput":"You take it.","turn":1,"assertionResults":[{"description":"[SKIP]","passed":true,"message":"Skipped"}]}
```

So the working method is this. Add the next few commands as skip cards.
Run the tree, and read what each one printed. Then replace each `skip`
with the part of that output you care about.

## What a card can assert

A card's expectations go in `assertions`. Here are the last two cards
again, with their `skip` lines replaced.

```json
    {
      "assertions": {
        "exact": [
          "You take it."
        ]
      },
      "command": "take lamp",
      "id": "card0002",
      "type": "turn"
    },
    {
      "assertions": {
        "contains": [
          "In the oak press you see a library key."
        ],
        "states": [
          "the oak press is open"
        ]
      },
      "command": "open press",
      "id": "card0003",
      "type": "turn"
    }
```

There are six kinds of assertion, and a card may carry several.

- `contains` is a list of pieces of text, each of which must appear in the
  turn's output. This is the one you will use most.
- `notContains` is a list of pieces of text, none of which may appear.
- `exact` is the turn's whole output, line by line. Use it sparingly. It
  breaks when any sentence of the turn is reworded, including sentences
  the card was not about.
- `states` is a list of conditions, in the same words a `while` or a
  `when` uses, each of which must hold after the turn: `the oak press is
  open`, `Tamsin Vey is bound`, `the story is awake`.
- `events` is a list of event names, each of which the turn must have
  raised: `media.sound.play`, or the story's own
  `relighting-working-learned`.
- `channels` is a list of channel claims. Each names a channel by `id`
  and gives either `is`, the channel's exact value, or `contains`, a
  list of pieces its value must include.

The opening card conventionally checks the story's title, which travels
on a platform channel called `info.title`.

```json
    {
      "assertions": {
        "channels": [
          {
            "id": "info.title",
            "is": "The Relighting"
          }
        ]
      },
      "id": "card0001",
      "type": "opening"
    },
```

With all three cards changed, `mainline.json` is this.

```json
{
  "cards": [
    {
      "assertions": {
        "channels": [
          {
            "id": "info.title",
            "is": "The Relighting"
          }
        ]
      },
      "id": "card0001",
      "type": "opening"
    },
    {
      "assertions": {
        "exact": [
          "You take it."
        ]
      },
      "command": "take lamp",
      "id": "card0002",
      "type": "turn"
    },
    {
      "assertions": {
        "contains": [
          "In the oak press you see a library key."
        ],
        "states": [
          "the oak press is open"
        ]
      },
      "command": "open press",
      "id": "card0003",
      "type": "turn"
    }
  ],
  "id": "mainline"
}
```

Prefer `contains` and `states` together. The text says what the player
was told, and the state says what became true. A turn that prints the
right sentence and changes nothing is one of the commonest defects in
interactive fiction, and only a state assertion catches it.

The last two kinds are how chapters 36 and 37 are proved without a
browser. The card that sparks the lamp asserts the event
`media.sound.play`, and the card that reads the spark page asserts that
the channel `workings` contains `spark: wakes a flame`.

## Running the tree

```shell
sharpee test .
```

```text
Loading story from: /home/ansel/relighting
Test tree: relighting.tests/ (seed 42, 1 line(s))

✓ main line
3 cards passing, 4 assertions passing
```

The first line names the folder the story was loaded from, as `play` does,
and yours will name your own. Every report begins with it, and the reports
quoted from here on start at the line after it.

The command exits with 0 when everything passes and 1 when anything
fails. Here is the same tree after the `take lamp` card's `exact` list
was replaced by `"contains": ["Taken."]`, words the story does not say.

```text
Test tree: relighting.tests/ (seed 42, 1 line(s))

✗ main line — take lamp: Output does not contain "Taken."
    You take it.
2 cards passing, 3 assertions passing, 1 card failing, 1 assertion failing
```

A failure names the line, the command, and the assertion that failed, and
prints what the story said in its place. Then you decide which of the two
is wrong. If the story is, mend the story. If the story's new words are
what you now want, mend the card.

## A fork

So far the tree is one line. A **fork** is a card with more than one
continuation, and it is where a tree earns its name.

A fork is always the last card of its segment. Each way on from it is a
segment of its own, which names the segment it grows from in `parent`
and takes a number in `ordinal`. The continuation of the same line is
ordinal 0. The alternatives are 1, 2, 3 and so on.

After `open press`, the main line goes on to take the key.

```json
{
  "cards": [
    {
      "assertions": {
        "contains": [
          "You take the library key from the oak press.",
          "Hobb closes the oak press."
        ],
        "states": [
          "the oak press is closed"
        ]
      },
      "command": "take key",
      "id": "card0004",
      "type": "turn"
    }
  ],
  "id": "onward01",
  "ordinal": 0,
  "parent": "mainline"
}
```

A second segment tries something else from the same position.

```json
{
  "cards": [
    {
      "assertions": {
        "contains": [
          "You find you cannot."
        ]
      },
      "command": "eat cake",
      "id": "card0005",
      "type": "turn"
    },
    {
      "assertions": {
        "notContains": [
          "library key"
        ]
      },
      "command": "inventory",
      "id": "card0006",
      "type": "turn"
    }
  ],
  "id": "thecake1",
  "ordinal": 1,
  "parent": "mainline"
}
```

```text
Test tree: relighting.tests/ (seed 42, 2 line(s))

✓ main line
✓ eat cake
6 cards passing, 9 assertions passing
5 commands (5 authored + 0 replayed), 1 restored at a fork
```

The tree now has two **lines**. A line is one path from the opening to an
end, and the report gives each a name. The line that begins at the opening
is always called `main line`. A branch is named by a command that tells it
from the other branches at its fork, and here that is its first command,
`eat cake`.

The second line did not replay the first three cards. The runner saved the
story at the fork and restored it, so a deep tree with many branches
costs little more to run than its cards.

The second card of the branch is worth a look. `inventory`, asserting
that the key is not there, proves that this line really did start from
before the key was taken. A branch is a different world from its
siblings, and nothing done in one is seen in another.

## An ending

A turn that ends the story says so on its card, with the ending's key
from chapter 18.

```json
    {
      "assertions": {
        "contains": [
          "The two lights hold one another.",
          "You have risen to the rank of a Lamplighter."
        ],
        "events": [
          "media.image.hide"
        ]
      },
      "command": "spark beacon",
      "ending": "beacon-lit",
      "id": "bjhmo3xt",
      "type": "turn"
    }
```

A card with `ending` asserts that the story ended on that turn, and in
that ending. It is the last card of its line.

## The whole tree, and what it covers

The companion folder `chapter-38` holds the story as chapter 37 left it
and the tree this book has been running since chapter 5, grown to its
full size: 182 cards on seven lines. The main line is the winning walk.
The six branches are the bargain refused and reopened, Tamsin Vey at the
grille, the pry bar heard from the Library, the cracked lens and its
ending, the parapet and its ending, and Hobb's trust.

```text
Test tree: relighting.tests/ (seed 42, 7 line(s))

✓ main line
✓ no
✓ north
✓ wait ×2 › examine newspapers › wait ×4
✓ spark lantern
✓ east
✓ ask hobb about last night
182 cards passing, 275 assertions passing
181 commands (181 authored + 0 replayed), 6 restored at a fork
```

Five of the six branches are named by one command. The third has no
single command to tell it by, so the report names it by the run of what
it types: two waits, a look at the newspapers, and four more waits.

After the cards, the report goes on at length, and the rest of it is not
about your tree. `sharpee test` also reads the story itself, finds every
clause and every branch inside a clause, and tries to write a small test
for each one unaided: arrange the world so that the clause applies, type
the command, and see that the clause's effects happened. These are the
**derived tests**. A `✓` is a clause that was exercised that way. A `◌`
is one the runner could not arrange, with its reason. A `✗` is a clause
whose effects did not happen, and it fails the run as a card does.

The derived tests close with three counts. The first is of **rule paths**, which
is the report's name for the clauses and branches it found. Under it the
report lists every one not exercised, 81 lines here, which this page
leaves out.

```text
Rule paths exercised: 53 / 134
```

```text
Endings reached: 2 / 3
Not reached (1):
  relighting.story:314 · night-falls (lose)
Rooms entered: 13 / 13
```

Read the counts as a list of what nobody has checked. The Relighting has
three endings and the tree reaches two. The third, `night-falls`, needs a
hundred and sixty turns of doing nothing, and it has been left out on
purpose so that this report has something to show you. In your own story,
an ending in that list is one that no test reaches.

## The lens

Chapter 4 said that every noun you put in a description is a promise to
the player that it can be examined. The last part of the report checks
that promise. It is headed `Examinable lens:`, and it is the work of a
third reader of your story, which this book calls the **lens**.

The lens walks the rooms of the story as a player finds them at the
start. In each room it reads the prose a player would read there: the
room's description, its first-visit text, and the descriptions of the
things in it. It picks the noun phrases out of that prose, and it types
`examine` with each one to the real story, as a player would. Then it
reports what the story said back.

```text
Examinable lens:

story             relighting.story  (seed 42)
rooms reached     6 of 13 declared  (0.5s of 30s, 16 moves typed)
  not reached     Stack 1: it lies beyond Library, and the west way from Cloister is locked until the player deals with library door, library key
  not reached     Stack 2: it lies beyond Library, and the west way from Cloister is locked until the player deals with library door, library key
  not reached     Stack 3: it lies beyond Library, and the west way from Cloister is locked until the player deals with library door, library key
  not reached     Library: the west way from Cloister is locked until the player deals with library door, library key
  not reached     Lantern Gallery: the up way from Bell Stair is guarded until the player deals with iron grille
  not reached     Beacon Isle: no exit from any room leads here
  not reached     Water Stair: the route "north, north, down, north" ended in Undercroft
phrases examined  346
by class          Not answered 147, Described 26, Singular/plural 1
```

The second line is how far the lens got. It solves nothing. It goes
where the exits lead and stops at a locked door or a guarded stair, so
in The Relighting it sees six rooms of thirteen, and it says why it did
not see each of the others. It also works to a clock, thirty seconds
inside `sharpee test`, and a room the clock cut off is listed in the
same way. The first figure in the parentheses is the time this walk
took. It will not be the same on your machine, or from one run to the
next.

The last line sorts the phrases into classes.

- **Described** is a phrase that named a thing with a description of its
  own. The promise was kept. These are counted and not listed.
- **Not answered** is a phrase the story did not answer. Nothing where
  the player stands goes by that name.
- **No text** is a phrase that named a thing you created and never
  described, so that the player is told there is nothing special about
  it. The Relighting has none.
- **Singular/plural** is a phrase that was not answered in the number
  the prose used and was answered in the other.
- **Ambiguous** is a phrase that made the story ask which of two things
  was meant. The Relighting has none of these either.

The Relighting's one Singular/plural finding is in the Lodge, and it is
mistaken.

```text
   Singular/plural     "hobbs"  ("hobb" resolves)  -> Hobb
                         from: hand lamp description at relighting.story:635   [Validation failed: ENTITY_NOT_FOUND]
                         fix: the prose says "hobbs"; add `hobbs` to aka
```

A finding of this class has a third line, which says what to write. Do
not write it here. The hand lamp's description says "which is Hobb all
over", and the word "hobbs" is nowhere in that description. At this
edition the
lens sometimes tries the other number of a word the prose did use, and
reports it as though the prose had used both. When a Singular/plural
line names a word you cannot find in the passage it cites, leave it. A
true finding of this class looks the same and is worth acting on: the
prose calls a thing by a form of its name that the story does not know.

Everything but Described is a **finding**, and the findings follow, room
by room. This is the Gate Court.

```text
== Gate Court  [north]
   Not answered        "term"
                         from: Gate Court first-visit text at relighting.story:424   [Validation failed: ENTITY_NOT_FOUND]
   Not answered        "books"
                         from: Gate Court first-visit text at relighting.story:424   [Validation failed: ENTITY_NOT_FOUND]
   Not answered        "arm"
                         from: Gate Court first-visit text at relighting.story:424   [Validation failed: ENTITY_NOT_FOUND]
   Not answered        "cloister arch"
                         from: Gate Court first-visit text at relighting.story:424, Gate Court description at relighting.story:418   [Validation failed: ENTITY_NOT_FOUND]
   Not answered        "square"
                         from: Gate Court description at relighting.story:418   [Validation failed: ENTITY_NOT_FOUND]
   Not answered        "worn flagstones"
                         from: Gate Court description at relighting.story:418   [Validation failed: ENTITY_NOT_FOUND]
   Not answered        "grass"
                         from: Gate Court description at relighting.story:418   [Validation failed: ENTITY_NOT_FOUND]
   Not answered        "joints"
                         from: Gate Court description at relighting.story:418   [Validation failed: ENTITY_NOT_FOUND]
   Not answered        "craft needs"
                         from: Gate Court description at relighting.story:418   [Validation failed: ENTITY_NOT_FOUND]
   Not answered        "craft"
                         from: Gate Court description at relighting.story:418   [Validation failed: ENTITY_NOT_FOUND]
   (1 more hidden as not-a-thing; --all shows them)
   (13 listed above under "seen in more than one room")
```

Each finding is two lines: the class and the phrase, and then the
passage the phrase was read from, with its place in your file. The words
in square brackets are the story's own reason for not answering.

The heading gives the room and the commands that lead to it from the
start. The two lines in brackets at the foot account for the rest. A
phrase the lens judges not to be a thing at all is counted and hidden.
A finding that turned up in several rooms is listed once, in a section
of its own at the top of the report, and not again under each room.

Now read the list as an author. "Term", "books" and "arm" are from the
sentence about crossing the court every morning for a term, with books
under an arm. They are Ansel's memory, and nobody will try to examine a
term. "Worn flagstones", "grass" and "joints" are another matter. They
are in the court's description, a player is standing on them, and
`examine flagstones` gets "You can't see any such thing." The lens
cannot tell the two kinds apart, and it does not try. It lists what was
not answered, and the judgement is yours: make the thing as scenery,
give an existing thing another word on its `create` line, reword the
sentence, or leave it.

Most of a first report is Not answered, and most of that will be left.
A handful of its lines will be ones you want to fix, and those are what
the list is for.

The report ends by saying what it is worth.

```text
Each finding was really typed into your story, in the room as it is when a
player first walks in. A clean list is not proof: rooms the check could not
walk to, and text that only shows in other states, were not checked.
```

Both halves matter. A finding is not a guess, because the phrase was
typed to the story and the story's answer was read. A clean room proves
less. The lens saw each room once, in the state the walk found it in,
and prose that appears only later, when a candle is lit or a grille is
gone, was never read.

The lens never fails a run. `sharpee test` exits with 0 or 1 on the
cards, the derived tests and the locks of chapter 39, whatever the lens
found.

The same report can be had without running the tree.

```shell
sharpee lens examinable .
```

Run this way the lens allows itself two minutes in place of thirty
seconds, and the first line of its report names the seed it used. Four
options change it. `--seed` followed by a number sets the seed, and 42 is
the tree's. `--max-seconds` followed by a number sets the clock. `--all`
also lists the Described phrases and the ones hidden as not a thing.
`--json` prints the report as data for a program to read.

## Build and try it

Make the folder `relighting.tests` beside your story. Write the manifest
into it, and `mainline.json` with its three skip cards, with their keys in
alphabetical order and two spaces of indentation for each level. Run the
command of "Reading what the story says".

Then replace `mainline.json` with the whole file printed under "What a
card can assert", and run `sharpee test .`. Write the other two segments,
`onward01.json` and `thecake1.json`, and run it again. The second and
third segments go in together, because a segment that continues a line is
refused until a branch leaves the card it continues from.

Then break something on purpose. In the story, find the phrase
`cake-watched`, which the seed cake's refusal prints, and change its last
sentence from "You find you cannot." to "You decide against it." Run the
tree and read the failure. Then put the sentence back and run the tree
again.

When you have seen a failure and mended it, replace your `relighting.tests`
folder with the `relighting.tests` folder from the companion folder
`chapter-38`, and run the full tree. Your story stays as it is. Read the
lens report at the end of the run, and find the Gate Court in it.

```shell
sharpee test .
```

::: under-the-hood
**Under the Hood: the tree runner** · manifest `seed`, card `states`, platform channel `info.title`

The runner loads the compiled story exactly as `sharpee play` does, sets
the story's random seed from the manifest, and feeds each card's command
to the real parser and the real turn loop. A `contains` assertion reads
the turn's prose. A `states` assertion is compiled as a Chord condition
and evaluated against the world after the turn. An `events` assertion
reads the turn's event list, and a `channels` assertion reads the values
the turn would have sent to a page. Nothing is simulated, which is why a
tree that passes is evidence about the story a player will get.
:::

::: from-another-system
**From another system: test commands and scripts**

Inform 10 lets a story name a list of commands in its source, as in `Test
balloon with "get balloon / blow balloon / drop balloon".`, and typing
TEST BALLOON in the running story plays them. *Writing with Inform* adds
that "The Skein and Transcript tools of the Inform application are
provided for exactly this purpose". TADS 3 has input scripts: its System
Manual says "The Interpreter provides "script" files for this purpose",
read at start with the interpreter's `-i` option, and a game built on the
standard library offers RECORD and REPLAY commands. Each of these replays
commands. What a Chord card adds is the expectation stored beside the
command, and the fork.
:::

## What you have so far

You can write a play-through down as cards, say on each card what the
story must print and what must have become true, fork it wherever the
player has a choice worth checking, and run the whole thing in a few
seconds after every change.

A tree proves what happens along the paths you recorded. It does not, by
itself, say which of those results you are promising to keep. The next
chapter is about writing the promises down.
