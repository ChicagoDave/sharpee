# Test set: the Tollhouse

What `tollhouse.story` must let the tests prove. Obligations are numbered on from the last test set.

**Rooms**: 1. **Read by**: `./sharpee test test-stories/tollhouse/tollhouse.story`, and row C38 of `docs/work/reduced-chord-syntax/capabilities.md`.

## No block has an `end` line

- **OB-133.** A `select cycling` is carried on by lines that say only `or`, at the indent of its first line. Touched three times, the bell gives three texts, in order.
- **OB-134.** A description has a line that begins with the word "end". LOOK prints the paragraph whole, and the rest of the story is read.
- **OB-135.** A clause with a `select` in it is followed by another clause of the same thing, so that one indent ends two blocks at once. Both clauses answer.
