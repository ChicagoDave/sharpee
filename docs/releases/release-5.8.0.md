# 5.8.0 - every thing says whether its name is singular or plural

**Status**: PUBLISHED
**Published**: 2026-12-02
**Chord language**: 4.3.0
**Traces to**: [#835](https://github.com/ChicagoDave/sharpee/issues/835) · [#870](https://github.com/ChicagoDave/sharpee/pull/870)

## What shipped

Two changes to the Chord language, and both stop an existing story compiling until its source is
updated. Every thing and door now declares `singular` or `plural`, so the story knows both forms of
each name and a player can use either. And a thing's other names moved onto its `create` line:
`create the jars aka crocks, pots`. The `aka` line inside the block, and a kind written on the
`create` line, are removed forms.

`sharpee test` also gained a report on the story's writing: the things your prose mentions that a
player cannot examine. Chord Ava 2.0.0 was released with this version.

## Details

- **A thing or a door declares `singular` or `plural`.** The word goes with the kind, as in
  `a thing, singular`. A person may declare it and does not have to. A thing with neither is the
  compile error `analysis.singular-plural-missing`.
- **Chord works out the other form by rule, or you write it.** A bare `singular` or `plural` takes
  the ordinary English ending. Where the rule cannot tell, as with `mercenaries`, the compiler
  reports `analysis.singular-plural-unsafe-ending` and you write `plural of mercenary`, or
  `singular of <the plural>` for a thing declared singular.
- **The player can use either form.** A thing answers to its singular and to its plural. A form you
  wrote outranks one worked out by rule when two things could match.
- **Other names go on the `create` line.** `create the watering can aka can, tin can`, and
  `rooms Cell 1 to 3 aka cell` for a group of rooms. The `create` line holds the name and its `aka`
  words and nothing else, so the kind is the next line.
- **Two forms are removed.** An `aka` line in the body of a block reports `parse.removed-aka-line`.
  A kind on the `create` line, as in `create the Potting Shed, a room`, reports
  `parse.removed-folded-kind`. Each message shows the form to write.
- **Problems that carry a fix.** A missing `singular` or `plural` comes with an edit that adds it.
  Chord Ava offers that edit as a button on the problem.
- **`sharpee test` reports on the writing.** After the test lines, a run walks to every room a
  player can reach, types `examine` for each noun in the prose shown there, in both numbers, and
  lists the phrases the story could not answer and the things that answer with no text. These are
  things to look at. They never fail the run.
- **`sharpee lens examinable` runs that report by itself.** `sharpee world-index` reads a `.story`
  file and places each noun at its own line. Both refuse a story whose language has no noun
  extractor; English has one.
- **The compiled story format did not move.** It is `story language 7`, as in 5.7.1.

## Upgrading

- Add `singular` or `plural` to every thing and door. The compiler lists each one that lacks it.
- Move each `aka` line onto its `create` line, after the name.
- Move a kind written on a `create` line to the line below it.
- Compile again. Nothing else in a story's source has to change.
