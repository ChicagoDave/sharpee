# Test set: the Tollhouse

What `tollhouse.story` must let the tests prove. Obligations are numbered on from the last test set.

**Rooms**: 2. **Read by**: `./sharpee test test-stories/tollhouse/tollhouse.story`, and rows C1, C3, C4 and C38 of `docs/work/reduced-chord-syntax/capabilities.md`.

## No block has an `end` line

- **OB-133.** A `select cycling` is carried on by lines that say only `or`, at the indent of its first line. Touched three times, the bell gives three texts, in order.
- **OB-134.** A description has a line that begins with the word "end". LOOK prints the paragraph whole, and the rest of the story is read.
- **OB-135.** A clause with a `select` in it is followed by another clause of the same thing, so that one indent ends two blocks at once. Both clauses answer.

## Names

- **OB-136.** A thing is listed with the article its `create` line has: `a coin`, `some salt`, `a ukulele`. A person created with `the` is listed "the queen", and one created with no article is listed "Slate".
- **OB-137.** EXAMINE on a person or thing with no description prints the same article.
- **OB-138.** `in Mill Road` and `north to Mill Road` name a room with no article, and `south to Tollhouse` names one that was created with an article.
- **OB-139.** A tollkeeper walks the rooms of his `route` section, one room to a line, there and back.
