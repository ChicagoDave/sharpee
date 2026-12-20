# 5.6.0 - food that is eaten is removed from the world, and three packages export less

**Status**: PUBLISHED
**Published**: 2026-11-06
**Chord language**: 4.0.1
**Traces to**: ADR-388 · ADR-389 · ADR-390 · ADR-391 · [#641](https://github.com/ChicagoDave/sharpee/pull/641) · [#645](https://github.com/ChicagoDave/sharpee/issues/645) · [#394](https://github.com/ChicagoDave/sharpee/issues/394)

## What shipped

One small language change, and cleanup in the platform under it. A thing that is fully eaten or
drunk is now removed from the world, and Chord gains `servings <n>` so a story can say a thing
lasts more than one bite. Chord moves to 4.0.1. The rest is cleanup: three packages now export
only what is used, and state that two pieces of code used to write is now written by one.

## Details

- A thing that is fully eaten or drunk is removed from the world. A vessel that holds liquid
  stays when it is emptied.
- `servings <n>` is a new line on an edible or drinkable thing. It says how many bites or sips
  the thing has before it is finished. A thing with no line has one serving, as before.
- The player is a role (ADR-390). The world records it as a flag on an actor and works out who
  holds it. `WorldModel.playerCharacter` replaces `getPlayer()` and `playerId`. `setPlayer` gives
  the role at the start, and `changePlayer` moves it during play.
- The Chord compiler and the loader use the same rule to refuse an invalid story (ADR-389), and
  a Chord entity's id in the world is the id the compiler gave it.
- `@sharpee/core` lists each of its exports by name (ADR-391), and its unused `constants`,
  `extensions`, `debug` and `execution` subsystems are deleted.
- `@sharpee/event-processor` writes no state for a standard action. Only the action's behavior
  writes it. The package exports six names, and opening and closing each emit one event.
- `@sharpee/bootstrap` takes the engine's `Story` type where it took `any` (#645).
- 5.5.1 was published on 2026-10-30 without a note of its own. It carried ADR-388: what a Chord
  save records is keyed by the names the author wrote, so a save still restores after the story
  is edited.
