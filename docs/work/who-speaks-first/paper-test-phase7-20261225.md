# Paper test: how a card and a claim read a character's word (Phase 7)

**Date**: 2026-12-25, session 9daf73. David asked for it: "reassess the solution - run parallel on-paper tests". Three readers each traced one design through the same 13 situations by reading the code. Nothing was built or run. **Status**: the outcome was approved by David the same day ("proceed").

## The designs

- **A**: a shared reader in world-model, and the story's moods and declared states passed to the card as data.
- **B**: the same reader, and a function the test runner builds from it and the compiled story.
- **C**: the card or claim asks the loaded story, which already answers for itself.

## What they found

| Situation | A | B | C |
|---|---|---|---|
| She declares `interrupted` and is in another state | pass | pass | pass |
| She declares a mood word and is in another state | fail | fail | fail |
| The story's own moods | needs work | pass | pass |
| Asleep, dead, or the player | pass | pass | pass |
| Fork, restore, undo | pass | pass | pass |
| The Testing pane's bundle | needs work | pass | pass |
| No Chord story | pass | pass | pass |
| A lamp, a typo, a person with no character, `is asked` | needs work | fail | needs work |
| Messages 7, 9 and 10 as approved | needs work | fail | fail |
| Copies of a rule the story already has | 2 | 2 | none |

Found by all three:

1. The return type `string | undefined` cannot tell a typo, a lamp and `asked` apart, so messages 9 and 10 cannot be printed.
2. When a person with a character declares a mood, threat or band word as a state, the story reads the mood when the state is another one. The claims compiler and the analyzer's own comment say the declared state wins. Phase 5 guarded only `interrupted` and `asked`. Checked in `packages/story-loader/src/evaluator.ts`. None of the 218 stories in `stories/`, `branch-stories/` and `test-stories/` has such a person; the things that declare these words have no character.
3. The keys are one constant, used in five places. They have to be made for each game.

Found by one or two:

4. `the lamp is not angry` is true in the story and fails on a card.
5. The claims' cone knows a write for moods only. Nothing records a write to a threat or a band, so a needed thing could be reported as unneeded. All character words should read everything, not `interrupted` alone.
6. A derived rule guarded by `not angry` runs today even when she is angry, because the runner cannot read the word. It will be skipped correctly.
7. A story mood may be named like another kind of word (`open`). The story's own order of readers settles it; a second reader would have to copy that order.
8. A claim's walk tells two moods apart only when the person is in `needs things`, as it does for flags today.

## Outcome

Design C with a fuller result. `spelledCharacterWord` and `customMoods` are withdrawn.

```ts
// story-loader: the evaluator's own reading, which its `is` test then uses too
type CharacterWordRead =
  | { kind: 'holds' }
  | { kind: 'other'; word: string }        // she is `calm`, asked about `angry`
  | { kind: 'not-interrupted' }
  | { kind: 'no-character' }               // a lamp, or a person with no character lines
  | { kind: 'only-while-choosing' };       // `asked`
ChordStory.readCharacterWord(world, entityId, word): CharacterWordRead | undefined
  // undefined: not a character word, or a state this entity declares

// transcript-tester
StoryStateKeys.characterWord?: (world, entityId, word) => CharacterWordRead | undefined

// chord, unchanged from the approval
IRClaim.character?: { person: string; word: string }
```

One change to what a story does: a declared state wins its word for moods, threats and bands, as it already does for `interrupted`.
