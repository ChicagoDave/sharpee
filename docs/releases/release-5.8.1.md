# 5.8.1 - repairs to the testing tools

**Status**: PUBLISHED
**Published**: 2026-12-12
**Chord language**: 4.3.0
**Traces to**: ADR-411 · [#882](https://github.com/ChicagoDave/sharpee/issues/882)

## What shipped

A small release for the tools around a story. The Chord language stays at 4.3.0, no grammar
changed, and no story stops compiling. The report on a story's writing reads more plainly, and the
world index says which things are scenery. Chord Ava 3.0.0 was released with this version.

## Details

- **The writing report closes in plain words.** The note under the report from `sharpee test` and
  `sharpee lens examinable` now says that each finding was really typed into your story, in the
  room as it is when a player first walks in, and that a clean list is not proof, because rooms
  the check could not walk to and text that only shows in other states were not checked.
- **The world index marks scenery.** Every declaration in the output of `sharpee world-index`
  carries `scenery`, true or false, so a tool can tell prose that describes scenery from prose
  that describes an item. The document's schema is now `world-index/5`.
- **The rooms a walk reached are listed in a stated order.** The order is the same as before. It
  no longer depends on the machine's language settings.
- **The compiled story format did not move.** It is still `story language 7`.

## Upgrading

- Nothing in a story's source changes, and a story built on 5.8.0 does not have to be built again.
- A tool that reads the world index and checks its schema name needs to accept `world-index/5`.
