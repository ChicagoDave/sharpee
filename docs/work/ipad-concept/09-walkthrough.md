# 09 — The walkthrough, in place of testing

**Created**: 2026-12-05
**Status**: RULED (David, 2026-12-06, "a" to "A. One kept walkthrough", over
"B. No testing at all"). Proposed by Claude. What he was shown: no Tests tab
and no word "test", the offer to keep a playthrough that reaches an ending,
the hidden replay after every change, the one-sentence notice with Show me
and Play from here, Watch it, no comparing of wording, and the two things
under "Not built, not checked" that the replay depends on. Told to him with
it and not corrected: one walkthrough per story, kept with a tap (Open 1 and
2 below). Open 3 and "The questions that need no walkthrough" were not put to
him.

David, 2026-12-05: "removing the testing or consider how we might
super-simplify it".

## What goes

Everything Chord Ava calls Tests: the tab, lines, cards, assertions, the test
run log, claims, derived rules, coverage. None of it has a place here, and the
word "test" does not appear in the app.

## What stays: one behaviour

Interactive fiction already has a word for a list of commands that gets you
through a story: a **walkthrough**. The app keeps one.

1. The child plays their story. When a playthrough reaches an ending, Play
   offers to keep it as the walkthrough.
2. After every change, the app replays the walkthrough without showing it.
3. It says nothing while the walkthrough still reaches the ending.
4. When it no longer does, it says where it stopped, in a sentence: "Your
   walkthrough stops at `go north`. There is no way north now." **Show me**
   opens that place in the story. **Play from here** starts Play at that turn,
   and finishing from there offers to keep the new walkthrough.

Play is never held back by any of this, and nothing is scored. A walkthrough
that stopped working is a fact about the story, said once, and it goes away
when the child keeps a new one or deletes it.

### It does not compare wording

An earlier version of this idea compared what the story printed turn by turn
("it used to say X, now it says Y"). That is wrong for this audience. The most
common change a child makes is to their own sentences, and every one of those
would raise a notice about something they did on purpose. The only question
the walkthrough answers is: **can your story still be finished this way?**

## Watch it

The same replay, shown instead of hidden: the walkthrough types itself into
Play at reading speed. This is how a child shows a parent, and how a teacher
looks at twenty-five stories without solving twenty-five puzzles. It needs
nothing the hidden replay does not already have.

## What is underneath

- The walkthrough is a Chord Ava test tree with one line and no forks, kept
  where Chord Ava keeps it: the `<story-id>.tests/` directory beside the story.
  A child's story opened in Chord Ava arrives with its walkthrough as an
  ordinary line.
- Replays are repeatable because the seed is pinned. Chord Ava's Play already
  boots at a fixed seed (`tools/ide/PaneHost/Shell/PlaySurface.cs`, line 4), so
  a `randomly` phrase says the same thing on every replay.
- Reaching an ending is something the platform can tell, because an ending is
  declared in the story and is not inferred from the text.

## The questions that need no walkthrough

Three of the eight questions Chord Ava's World tab asks (ADR-411 D7) suit a
child as written, and none needs anything recorded:

- Can the player reach every room and every thing?
- Does everything have a description?
- Do the directions make sense?

They belong in the "What next" list (`05`), under that list's two honesty
rules: they are the app's opinions, and "on purpose" is an answer.

## Not built, not checked

- Replaying a tree inside a page. Today the replay is a command-line run
  (`02`, "Checked 2026-12-05").
- Telling "the story no longer understands or allows this command" apart from
  "the story said something different". Step 4 needs the first and must ignore
  the second. Which of the tree document's recorded families carries that was
  not read.
- Whether the analysis behind the three questions runs in a page (`02`).

## Open

1. **One walkthrough, or one per ending?** One is the simplest thing that
   could work. A story with two endings is the first case that wants two.
2. **Does keeping it need a tap at all?** The app could keep the latest
   playthrough that reached an ending without asking. Asking is more honest
   and costs one tap.
3. **A story with no ending yet.** Most of a child's first hour. The
   walkthrough has nothing to offer until there is a `win` or `lose` to reach,
   which may be the right amount of nothing.
