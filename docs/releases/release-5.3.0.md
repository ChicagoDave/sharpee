# 5.3.0 - fixes for a new author's first hours, and the acting statement

**Status**: PUBLISHED
**Published**: 2026-09-04
**Chord language**: 3.6.0
**Traces to**: ADR-325 · ADR-326 · ADR-327 · ADR-328 · ADR-329 · ADR-330 · ADR-332 · the publish-readiness proposal (40 items)

## What shipped

The largest release of the 5.x line. It was planned by asking what goes wrong for an outside
author in the first hours of writing a modest Chord story. Forty defects were sorted into a
plan and fixed in sixteen phases. Three language decisions came with that work. A clause head now
names who acts (ADR-327). Every standard action takes an actor (ADR-328). And Chord has the acting
statement (ADR-329), in which one character performs one real action. That action is validated and
can be intercepted, and it runs the same way a player's command does.

## Details

- **5.2.0 is not missing.** Its version number was set on 2026-08-29 and it was never published.
  Everything in it is in this release. That is why Chord went from 3.3.0 to 3.6.0 in one step:
  3.4.0 and 3.5.0 were steps along the way and were never released.
- ADR-327 is a breaking change to Chord, and it is part of this release. `on <gerund> it` is
  removed. A clause head names the actor (`on the player taking`, `after Jack entering`). `it` and
  `its` can no longer be used in statements and conditions outside a `define trait` body.
- The player is now a role that a named character holds. `playable` marks who can hold it, and
  `change the player to <character>` gives it to a character and can move it during play.
  `create the player` is removed.
- Also new: places and timers (ADR-325), `move <entity> to a random adjacent room` (ADR-326), the
  chapters extension (ADR-330), `, one-way` exits, and `proper` on any create block.
- Fixes an author runs into early: a bare noun typed in answer to a "which do you mean" question
  is taken as the answer, a condition can use a possessive entity name, `remove` marks an entity
  as *gone* and no longer destroys it, and one-way exits work.
- A new package, `@sharpee/world-index` (ADR-321), works out a story's map, what can be reached,
  and the gaps in its vocabulary, and writes them as JSON. Chord Writer's World tab shows them.
- A Chord file that is imported can import other files (ADR-251 D5, amended). The new `Span.file`
  lets a diagnostic name the file it came from.
