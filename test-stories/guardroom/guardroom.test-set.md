# Test set: guardroom

**Carries**: OB-127 to OB-132
**Read by**: `./sharpee test test-stories/guardroom/guardroom.story` (the tree `guardroom.tests`); `packages/story-loader/tests/lines-by-manner-real-path.test.ts` and `contract-recording.test.ts`
**Seed**: 42

## Obligations

- OB-127: getting off the bench says "off", and getting out of the crate says "out of".
- OB-128: INSERT says a coin is inserted, and PUT says a coin is put.
- OB-129: NIBBLE, DEVOUR and MUNCH each print a line of their own, with or without "on"; food with servings left prints the line about the servings.
- OB-130: a blow with a blessed weapon that hits an undead person says so after the blow, and one that hits anyone else does not.
- OB-131: when a killed person was carrying something, a line says it fell; when they carried nothing, no line does.
- OB-132: an unknown verb is named in the reply, in small letters; a known verb with words that do not fit it is not called unknown.

## What the story's parts are for

- The bench and the crate: a thing to be on and a thing to be in (OB-127).
- The coin box and the two coins: one coin for each verb (OB-128).
- The apple, the pear, the plum and the fig: one for each way of eating; the loaf has three servings (OB-129).
- The mace: a blessed weapon that almost never misses (OB-130).
- The skeleton, who is undead, takes two blows to kill and carries a key; the sentry, who carries a whistle; the page, who carries nothing (OB-130, OB-131).
