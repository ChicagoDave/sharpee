# For the memory plan: what the examination of Chord found about memory

Written 2026-12-31, session 7a10ea, in Phase 28 of the `chord-elegance` plan, for Phase 11 of `docs/work/every-actor-remembers/plan.md`. The text below is Part 3 of `findings.md`. The codes such as `e030-F21` are entries in the story logs under `corpus/`, beside this file.

## What has been decided since

- Every fault of the examination has David's ruling. These bear on memory:
  - A person not yet met is "any percy" (4 below): #1059.
  - `remembers` in a greeting is always true (3 below): #1092, fault 120.
  - Carrying a thing past somebody counts as their having seen it (2 below): #1093, fault 228. It may be right as it is, by ADR-418.
  - A test that `sharpee test` makes asks too early (12 below): #592.
  - Showing a thing to somebody is not their examining it (2 below): not a fault, by David's ruling of 2026-12-31.
- ADR-423 is accepted and not built. It adds `after seeing <person> <act>`, which asks the perception service. It changes no form of memory. `has not seen` and `does not remember` become legal.
- Numbers 1 and 5 to 11 below have no issue. They are about what can be said or what the guide says, and not faults.
- For Phase 11, which is about wording, the ones that touch its pages are 3, 8 and 11.

## What was found

**It is the best-liked part of a person's inner life.** Of the 28 entries on its form, 16 read well. Authors used `has seen` as proof for an accusation (`e006-F27`), a gate that opens to a name the player has learned (`e017-F5`), and a captain who forgets a face (`e018-F16`).

What to mend, or to say in the guide:

1. **Reading a thing does not count as examining it** (`e030-F21`, `e044-F25`). There is no `has read` (`e009-F45`).
2. **Showing a thing to a person does not count as their examining it** (`e011-F11`), and carrying it past them counts as their having seen it. So a puzzle that waits for the player to show something is solved without showing it (`e007-F46`). This is fault 228.
3. **Nobody is ever found to have forgotten the player, once the player can speak.** The memory is made again at the end of the turn on which the player walks in, so a greeting that asks `remembers` always finds it true (`e012-F38`, `e041-F7`). The guide should say to ask on the turn of arrival. This is fault 120.
4. **A person not yet met is "any percy"**, in small letters, when `must be remembered` refuses (`e011-F37`). This is fault 36.
5. **`must be remembered` cannot have its own answer.** With a phrase after it, the compiler says that `remembered` is not a state (`e017-F9`).
6. **`remembers the player's location` is refused**, though the conditions page lists `the player's location` among the things that can be asked about (`e031-F8`).
7. **There is no form for having been in a room by its name.** `has been in the Ewe Pasture` was refused, and the author found `has seen` something in the room (`e006-F35`).
8. **What was told does not fade** (`e003-F15`, `e018-F15`), and no form takes knowledge away (`e072-F23`). The guide should say that memory and knowledge are two things where it introduces `forget`.
9. **Where a person last saw a thing cannot be asked**, though the platform keeps it (`e007-F4`).
10. **Two clocks for one idea**: `remembers for 25 turns` and a greeting's `on return, after a while` (`e002-F11`).
11. **Authors wrote a state for what memory already keeps** (`e008-F39`, `e039-F34`, `e010-F35`). The pages on states and on goals do not mention `has seen` or `has examined`.
12. **A test that `sharpee test` makes asks before a memory has formed**, and fails (`e072-F21`). This is part of fault 6.

Issue 1062 (`must be remembered` added to a standard action) and issue 1061 (three branches with no test) are open. No story met either.
