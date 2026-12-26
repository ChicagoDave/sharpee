# Rulings before the Language tab is built (ADR-422, Gate A)

The proposals and their evidence are on `review/gate-a.html`. A ruling is recorded here in David's words, with its date. Phase 2 starts when every line has one.

David, 2026-12-26, session e29bed, to the revised page: "all as proposed, plus the engine English". The page as he ruled on it is `review/gate-a.html`, built from `census/census.json`.

- **R-1. Which variables an override must use.** Ruling: as proposed (2026-12-26).
- **R-2. Names for the messages that print and have none (176 of the 210).** Ruling: as proposed (2026-12-26).
- **R-3. Messages that never print.** Ruling: as proposed (2026-12-26).
- **R-4. Values the engine gives that no text uses.** Ruling: as proposed (2026-12-26).
- **R-5. Package designs the ADR leaves open.**
  - a. Where Chord Ava reads the overrides and their places. Ruling: as proposed (2026-12-26).
  - b. What `sharpee overrides --json` prints. Ruling: as proposed (2026-12-26).
  - c. Where the contract lives. Ruling: as proposed (2026-12-26).
  - d. The permanent recording test. Ruling: as proposed (2026-12-26).
  - e. Every place that has to look for the override first. Ruling: as proposed (2026-12-26).
  - f. A capital letter in a variable (corrects D11). Ruling: as proposed (2026-12-26).
  - g. `{quote:…}`. Ruling: as proposed (2026-12-26).
  - h. Slots in the recording test. Ruling: as proposed (2026-12-26).
  - i. The test language package in Chord Ava's tests. Ruling: as proposed (2026-12-26).
  - j. How a plain text variable is written (corrects D11; found by the census). Ruling: as proposed (2026-12-26).
  - k. A `list` kind (corrects D11; found by the census). Ruling: as proposed (2026-12-26).
- **R-6. Issue 1045.** Ruling: as proposed (2026-12-26).
- **R-7. The book.** Ruling: as proposed (2026-12-26).
- **R-8. The English in the engine** (raised by David: "the engine doesn't have english in it, does it?"). Ruling: "plus the engine English" (2026-12-26). Phase 3 takes it out: the engine gives the choices in "Which do you mean" as a list and the package words them; the fallback sentences in `command-failed.ts`, `client-query.ts` and `revealed.ts` go; the banner's "Story v" line becomes a message of the package with a name. The room heading's import of `@sharpee/lang-en-us` stays with issue 622.
