# Release note entries for the ADR-423 build

Each phase adds what an author will see. The language phase of the plan checks the wording.

## Removed

- **No block has an `end` line** (Phase 3). Take out every line such as `end on`, `end phrase` or `end before`. A block ends where its indent does. A line that says only `or`, at the indent of the block's first line, carries the block on with another wording.
  - The compiler reports each old line as `parse.removed-end-line` and says to take it out.
  - A clause needs at least one line under it. `on the player taking` with nothing under it is read as a place, and is refused.

- **`proper`** (Phase 4). Take it out, and write the `create` line with no article: `create Slate`. The compiler reports it as `analysis.removed-proper`.
- **A bracketed list of rooms**, as in `patrol with route [the Hall, the Study]` (Phase 4). Write `route` on a line of its own in the block, and each room on a line under it. `allowed-rooms` and `forbidden-rooms` are written the same way. The compiler reports it as `parse.removed-bracketed-list`.

## Changed

- **The article on a `create` line is the one the player reads** (Phase 4). `create a coin` is listed "a coin", `create the queen` "the queen", `create some salt` "some salt", and `create Slate` "Slate". It used to be ignored, so a thing created with `the` was listed with "a". An `a` or `an` you write is kept, as in "a ukulele".
  - Look at each `create the` in your story. For a thing, write `create a` or `create an` to keep what it printed. A plural thing created with `some` is listed "some shears", where it was "shears".
  - A person created with `the` gets a warning that says what will be printed.
  - Every thing and door still says `singular` or `plural`. `plural` after `create a` is refused.
- **EXAMINE on a thing with no description uses its own article** (Phase 4): "The queen is just the queen."
- **A name may be written without its article on more lines** (Phase 4): `in Mill Road`, `lockable with iron key`, `attached to post`, a trait's field that holds a thing, and a machine's `when touching bell`.

- **A line of prose may begin with the word "end"** (Phase 3). It used to stop the compiler. In Chord Ava, a phrase may begin with it too. A line that is only `end` and the name of a block, such as `end phrase`, is still refused, except in a `verbatim` text.
- **A `##` comment may stand straight after a phrase, a topic table or any other top-level block** (Phase 3), with a blank line on each side of it.
