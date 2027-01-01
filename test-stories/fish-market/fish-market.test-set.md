# Test set: the Fish Market

What `fish-market.story` must let the tests prove. Obligations are numbered on from the last test set.

**Rooms**: 1. **Read by**: `./sharpee test test-stories/fish-market/fish-market.story`, and row C8 of `docs/work/reduced-chord-syntax/capabilities.md`.

## Each reason is a clause of its own

- **OB-140.** POUR JAR INTO BEACON is refused for three reasons, each a clause of its own with its own text. They are read from the top: with no jar in hand and the jar dry, only the first is given. With the jar in hand and dry, the second. With rain in the jar and the beacon full, the third.
- **OB-141.** With the jar in hand, rain in it and the beacon low, none of the three holds, and the clause below them does the pouring.
- **OB-142.** Two clauses for one act both hold while the gull is hungry and the tray is full. TOUCH GULL prints the text of the first only, and raises only the first one's counter. The ledger prints both counters.
- **OB-143.** Once the gull is fed, only the second holds. Its text is printed, and its counter is raised.
- **OB-144.** With the gull fed and the tray empty, neither holds. TOUCH GULL prints the platform's own line, and neither counter changes.
- **OB-145.** While the crate is tied, a trait's clause refuses PUSH CRATE. The crate's own clause for the same act would raise a counter, and does not. Once it is untied, the crate's clause raises it.
- **OB-146.** A condition written out in a clause's `while`, with `not` and `or`: the scales refuse the medal while it is neither silver nor gold, and take it once it is silver.
