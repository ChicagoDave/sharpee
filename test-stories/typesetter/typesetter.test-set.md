# Test set: typesetter

**Carries**: OB-112 to OB-121
**Read by**: `packages/story-loader/tests/override-reach.test.ts`
**Seed**: 7

## Obligations

Each line below is the platform's own, and the story can replace it with an `override message`. The test plays the story as it is, reads the platform's words, then plays it with the override and reads the story's.

- OB-112: `frotz`, `take` and `take widget` print the replies to an unknown verb, a missing noun and an unknown noun.
- OB-113: `examine case` asks which of two things is meant, and names both.
- OB-114: `touch lever` runs a rule that fails, so the line for a failed rule prints with the reason after it.
- OB-115: on `wait`, Cara passes something on to Dora in the player's room.
- OB-116: on `wait`, Vey says a line in the Paper Store, and the player hears it in the Press Room.
- OB-117: `open drawer` tells what the drawer holds.
- OB-118: `wear cap` picks the cap up first and says so.
- OB-119: an undo, an undo with nothing to undo, and a save each print their reply.
- OB-120: the banner prints the story's version and its author.
- OB-121: the prompt waits after each command, and `touch bell` ends the story, which gives the ended prompt.

## What the story's parts are for

- The red case and the blue case, both called case: the choice (OB-113).
- The lever, with the roller and the brush: both are idle, and only the roller can be wet, so the lever's rule fails on the brush (OB-114).
- Cara, who spreads what she knows, and Dora, who spreads nothing: one line passed on (OB-115).
- Vey and Orrin in the Paper Store, and the exit that carries sound: the line heard next door (OB-116).
- The drawer with the letter in it (OB-117), and the cap (OB-118).
- The bell: the ending (OB-121).
