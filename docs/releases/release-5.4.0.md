# 5.4.0 - a story's ending is recorded in the world

**Status**: PUBLISHED
**Published**: 2026-09-11
**Chord language**: 3.6.0
**Traces to**: ADR-347 · ADR-345 · [#414](https://github.com/ChicagoDave/sharpee/issues/414) · [#415](https://github.com/ChicagoDave/sharpee/issues/415) · [#416](https://github.com/ChicagoDave/sharpee/issues/416)

## What shipped

The platform now records, in one place, that a story has ended. Before, the ending was held four
ways: a world-state flag, the `story.victory`/`story.defeat` events, the engine's own
`game.won`/`game.lost` pair, and a `Story.isComplete()` hook called once a turn. Five places in the
code each worked the answer out again, and none of them stored it. A player who reached an ending
in the browser could not type `restart`, and reloading the page put them back at the same prompt,
which still did not work. The ending is now a record on the world, set by one function, and the
three defects behind that report are fixed with it.

## Details

- The ending is a record on the world (ADR-347). `IStoryEnding` holds the kind, the turn, the
  message id of the ending phrase and a cause. While the story is still being played there is no
  record.
- One function sets it. `endStory(world, kind, opts)` writes the record and returns the standard
  ending event. Chord's `win` and `lose` compile to a call to it and have no code of their own, as
  `kill` has always compiled to `killPlayer`. Only the first ending counts: a second call on a
  world that has ended writes nothing and emits nothing.
- **`Story.isComplete()` is removed.** A story calls `endStory` when it ends, and the engine no
  longer asks once a turn. No story in the repository worked out its ending inside the hook.
  Chord's own version only read back a flag that had already been set. The hook could also have
  answered "complete" while the world held no ending record, and this change removes that
  possibility.
- The engine reads the record. The stage of the turn that checks for an ending used to work the
  answer out from three separate sources every turn.
- **A Chord `lose` ends the story as a defeat.** Before, it set the world flag, the completion
  check read the flag, and the engine stopped the game as a *victory*, because `story.victory` was
  the only event the engine looked for.
- Every ending emits an event. A death is ended by the engine, not by the story, and it now emits
  `story.defeat` among the turn's events as any other ending does. Before, the record was written
  and no event was emitted.
- When a save is restored, the engine sets its phase from the record. A save that holds an ending
  restores stopped, and one without it restores to play. The patch that 5.3.2 needed to make the
  two agree is removed, and RESTORE and UNDO now work at the prompt shown after an ending.
- A client learns of the ending from data and does not have to read the printed text. A new
  `story-ending` channel carries the record. The existing `endgame` notification is kept beside
  it. The browser page uses the channel to turn its input box off when the story ends, and on
  again when a restore or an undo takes the player back to a turn they can type into.
- The prompt shown after an ending comes from the language package and is built from the same
  record, so every host shows the same prompt and no client writes its own.
- Reloading the page after a story has ended now works. The ended world is still saved as it is,
  and the reload arrives at an end-game prompt that works. The other possible fix, not saving an
  ended game, was not taken.

## Upgrading

Breaking, which is why this is a minor release and not a patch:

- `Story.isComplete?()` is removed from the `Story` interface. A story that ended itself by
  returning `true` from it calls `endStory(world, kind, { turn })` when its condition becomes true.
- `ChordStory.triggerEnding` and `RuntimeHost.triggerEnding` take `(world, ending, turn, messageId?)`
  and return `ISemanticEvent | undefined`. They return `undefined` when the story had already
  ended.
- `TurnStageContext.victory` is removed. A `story.victory` event emitted by hand no longer stops
  the engine. Call `endStory` to end a story.
- A Chord `lose` now ends as a defeat, not a victory, and a death turn emits `story.defeat`.
- New public names: `IStoryEnding`, `endStory`, `WorldModel.getEnding`/`setEnding`, the
  `story-ending` channel, and `EndGamePrompt`.

Saved games written before this release hold the old world-state flag, and it is not read as an
ending. No story has been released, so there are no saves to convert, and no compatibility code is
included.
