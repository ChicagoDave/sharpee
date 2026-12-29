# Test set: typesetter

**Carries**: OB-112 to OB-126
**Read by**: `packages/story-loader/tests/override-reach.test.ts`; `packages/devkit/tests/overrides.test.ts`; `tools/ide/PaneHost.Tests/LanguageTabEditRealPathTests.cs` and `PhraseListFileRealPathTests.cs` (with the copies under `seeded/`)
**Seed**: 7

## Obligations

Each line below is the platform's own, and the story can replace it with an `override message`. The test plays the story as it is, reads the platform's words, then plays it with the override and reads the story's.

- OB-112: `frotz`, `go frotz`, `take` and `take widget` print the replies to an unknown verb, a line that is not understood, a missing noun and an unknown noun.
- OB-113: `examine case` asks which of two things is meant, and names both.
- OB-114: `touch lever` runs a rule that fails, so the line for a failed rule prints with the reason after it.
- OB-115: on `wait`, Cara passes something on to Dora in the player's room.
- OB-116: on `wait`, Vey says a line in the Paper Store, and the player hears it in the Press Room.
- OB-117: `open drawer` tells what the drawer holds.
- OB-118: `wear cap` picks the cap up first and says so.
- OB-119: an undo, an undo with nothing to undo, and a save each print their reply.
- OB-120: the banner prints the story's version and its author.
- OB-121: the prompt waits after each command, and `touch bell` ends the story, which gives the ended prompt.

Each folder under `seeded/` holds the same story with overrides added, for the Language tab's tests. The story as it stands has none.

- OB-122: the story overrides nothing, so the first edit creates the overrides file and imports it.
- OB-123: `not-imported` has an overrides file with one override in it, and no line imports it.
- OB-124: `typed-in-story` has overrides typed in the story file: a block, a block with two texts, two lines of an `override messages` block, and one line for a language the story does not use.
- OB-125: `two-broken` has two overrides that break their contracts, and no other error.
- OB-126: `broken-and-error` has the same two, and a phrase with a bracket name the story has not registered.

## What the story's parts are for

- The red case and the blue case, both called case: the choice (OB-113).
- The lever, with the roller and the brush: both are idle, and only the roller can be wet, so the lever's rule fails on the brush (OB-114).
- Cara, who spreads what she knows, and Dora, who spreads nothing: one line passed on (OB-115).
- Vey and Orrin in the Paper Store, and the exit that carries sound: the line heard next door (OB-116).
- The drawer with the letter in it (OB-117), and the cap (OB-118).
- The bell: the ending (OB-121).
