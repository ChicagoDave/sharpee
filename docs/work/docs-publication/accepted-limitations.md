# Naive-reader protocol addendum: accepted limitations (The Chord Manual, Chord 4.4.0 / Sharpee 5.8.2)

Carried over from the second edition's list
(`docs/work/archive/chord-manual-4-3-0/accepted-limitations.md`) on 2026-12-19,
with the edition pin changed and nothing else. That file records the rulings
David made before the second edition's runs. Any other change to this list is
David's ruling, made before a run and never after one.

Rulings before run 1 of this edition:

- Item 1 and the brief say "Chord Ava", as the book does. This is David's
  standing rule for the app's name, and he confirmed on 2026-12-19 that it
  needed no asking (D5 in the docs-publication plan,
  `docs/work/docs-publication/plan-20261219-docs-publication.md`).

- Item 3 gains two values that belong to the run: a record's `elapsedMs`
  (chapter 38) and the states and commands of a walk the clock stopped
  (chapter 39). David, 2026-12-19, asked whether to add both: "d6 a" (D6 in
  that plan).

This list is repeated in `naive-prompt.txt`, which is the brief a container run
is given. Edit the two together. Every item is a design decision or a fault the
book already states, not a defect a run should report: a run that reports none
of them and no new issues is a clean run.

Items 1, 2 and 5 were proposed by the session that wrote this file (cd304d,
2026-11-17) and accepted as written by David the same session ("a"). Item 2
was rewritten after run 1, on the two rulings it quotes.

## Accepted by design: do not report

1. **No Chord Ava.** The book says Chord Ava does the same work as the
   `sharpee` command, and chapters 4 and 38 describe it, but this edition
   prints no Chord Ava steps and the container has no Chord Ava. Every
   step is done with the `sharpee` command the book gives. Report only a step
   that the book says can be done and for which it gives no command.
2. **The companion folders are part of the book.** The chapters do not print
   every line of the story: from chapter 5 on, a chapter's "Build and try it"
   copies that chapter's whole story file from its companion folder (David,
   2026-11-17, asked how much the reader takes: "a", the whole file), and the
   book gives a sharpee.net address for the folders (David, same day, on run
   1: "b and the companion folder would be at sharpee.net from the
   website"). For a naive run the folders are put in the
   container, at ~/repos/book-test/companion, and the brief says to look there
   and not at the website (David, same day: "we can provide the companion
   folder directly and have a simple qualifier to look there and not the
   website"). A run does not report that a step needs a companion folder,
   that the address differs, or that a chapter leaves lines of the story
   unprinted. Chapter 35 has no companion folder, as it says.
3. **Values that belong to the run.** The IFID a build mints, build timings and
   file sizes, the address `npx serve` prints, absolute paths in messages, the
   `elapsedMs` of a record (chapter 38), and the states and commands a walk
   had counted when the clock stopped it (chapter 39) differ from the book's.
   Report only when a line's wording or shape differs.
4. **Faults the book states.** Chapter 39 says `sharpee claim`, asked to lock
   the win at turn 138, proposes the Mere as a room and then refuses its own
   proposal, and that a `needs verbs` line naming `put` stops `sharpee test`
   from finishing. Chapter 38 says the command line has no recorder. Do not
   try these to see whether they are true.
5. **Sound cannot be heard in the container.** Chapters 36, 37 and 40 play
   recordings. A headless run cannot hear them. Report only a recording or
   picture the page fails to load, or an error the page prints.
6. **Text that varies on purpose.** Where a chapter teaches a choice that
   cycles, is random, or changes after the first time (chapters 17 and 20, and
   every clause built on them afterwards), the wording differs between turns.
   Three more cases the book states: after the spark page is read, every
   turn ends with one line from the waking timer or the bell, and which line
   depends on the turn (chapter 19); a fight under `use combat` is rolled
   afresh by each `sharpee play` (chapter 35); and an empty inventory is
   reported in one of three sentences (chapter 31). Report a line that is
   missing or added, not which of the stated variants came up.
   Report only output that contradicts what the chapter says the choice does.
7. **Reference material is read, not run.** The appendices are not executed.
   The boxes headed "From another system" quote Inform 10 and TADS 3 and are
   never typed in. Commands inside "Under the Hood" boxes are run.

Item 8, the version numbers, was withdrawn during the 4.1.0 edition's runs
(2026-11-19, session aed920, #755), and what follows is that edition's history.
It let a run made on an interim release (5.6.2 to 5.6.4, each reporting Chord
4.0.3) print numbers other than that book's `Sharpee 5.7.0 · Chord 4.1.0`, in
the command's version lines and in each appendix's "Generated from" line.
Sharpee 5.7.0 with Chord 4.1.0 is published, the appendices were regenerated
on it, and the book and the command now print the same pair. A difference in
a version number is a finding again. Runs 1 to 17 of the 4.1.0 edition were
made under the item. No run of a later edition is.

## Versions this run expects

`npm install -g @sharpee/devkit` must give a `sharpee` whose `--version` line
is exactly `Sharpee 5.8.2 · Chord 4.4.0`, the release the book's title page
names. Anything else is a stale registry or a stale container: an environment
failure, not a book defect.

## What "clean" means

Every chapter PASS, zero BLOCKED, zero deviations, and every reported issue
either absent or on the list above.
