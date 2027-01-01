# Release note entries for the ADR-423 build

Each phase adds what an author will see. The language phase of the plan checks the wording.

## Removed

- **No block has an `end` line** (Phase 3). Take out every line such as `end on`, `end phrase` or `end before`. A block ends where its indent does. A line that says only `or`, at the indent of the block's first line, carries the block on with another wording.
  - The compiler reports each old line as `parse.removed-end-line` and says to take it out.
  - A clause needs at least one line under it. `on the player taking` with nothing under it is read as a place, and is refused.

## Changed

- **A line of prose may begin with the word "end"** (Phase 3). It used to stop the compiler. In Chord Ava, a phrase may begin with it too. A line that is only `end` and the name of a block, such as `end phrase`, is still refused, except in a `verbatim` text.
- **A `##` comment may stand straight after a phrase, a topic table or any other top-level block** (Phase 3), with a blank line on each side of it.
