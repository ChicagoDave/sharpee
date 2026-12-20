# 5.3.2 - the Chord word `playable` now takes effect

**Status**: PUBLISHED
**Published**: 2026-09-11
**Chord language**: 3.6.0
**Traces to**: ADR-343 · ADR-344 · ADR-345 · ADR-346 · [#400](https://github.com/ChicagoDave/sharpee/issues/400) · [#401](https://github.com/ChicagoDave/sharpee/issues/401) · [#402](https://github.com/ChicagoDave/sharpee/issues/402) · [#404](https://github.com/ChicagoDave/sharpee/issues/404) · [#410](https://github.com/ChicagoDave/sharpee/issues/410)

## What shipped

The Chord word `playable` now has an effect when a story runs. It had been in the language since
2026-08-26, and the analyzer had checked it from that day. But the loader step that writes the flag
onto the actor was never built, and the trait's default was *true*. So every actor in every story
counted as playable, and the check that reads the flag could never refuse anything. Fixing that led
to three more changes, and all four are in this release.

## Details

- When a story is installed, the character that holds the player role is checked (ADR-344). It
  must exist, be placed, have an actor trait, and be `playable`. The loader used to put an unplaced
  protagonist in the first declared room. It no longer does, so every story places its own.
- `GameEngine` no longer takes a player when it is constructed. The player comes from the story's
  source, for Chord and TypeScript stories alike.
- `ActorTrait.isPlayable` now defaults to **false**, which is what leaving the word out means in
  Chord. A protagonist made with the author's builder is marked with `.playable()`.
- The engine now records which phase it is in: `empty → ready → playing ⇄ stopped` (ADR-345).
  Before, each method worked the phase out from other fields. `resume()` now emits `game.resumed`.
  It used to resume without an event.
- A trait no longer refuses an unfinished connection (ADR-346). A door may have one side, and an
  exit may be half-built, while a story is still setting up the passage. Finding an unfinished
  connection is left to the checks that look at the whole world.
- Changes to the project's own checks: `pnpm typecheck` now compiles the source (it had been
  compiling no files) and covers test files, seven more packages' test suites run in `test:ci`,
  and the engine's tests no longer depend on the real clock.
