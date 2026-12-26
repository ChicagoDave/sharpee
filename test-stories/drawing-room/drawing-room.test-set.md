# Test set: drawing-room

**Carries**: OB-107 to OB-111
**Read by**: `./sharpee test test-stories/drawing-room/drawing-room.story` (the tree `drawing-room.tests` and the claims); `packages/branch-tester/tests/character-words.test.ts` (the first claim, by a walk with no tree)
**Seed**: 42

## Obligations

- OB-107: when two people have a line on one turn and one interrupts the other, the interrupter's words to her print, then his line, and hers does not.
- OB-108: asked for her line, she gives the phrase written for being asked, once; asked again, she gives her usual reply.
- OB-109: not asked, she says the phrase written for going on by herself on the next turn he is silent; her cue shows when she is looked at on that turn, before she speaks.
- OB-110: a card can state that a person is interrupted, and that they are not, and is right about both people on the turn one interrupts the other.
- OB-111: a claim about a character's word is proven: that Alice is interrupted, and a mood of hers.

## What the story's parts are for

- William: a person who interrupts another and has one line, so he is silent on the second turn.
- Alice: a line with a phrase for each way it comes to be said, and a cue that shows only while she is interrupted.
- The Hall: somewhere to arrive from, so both people become ready to speak on one turn.
- The story is the listing in `packages/chord/tests/fixtures/drawing-room.story` with a header of its own; change both together.
