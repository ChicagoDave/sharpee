# Phase 3 census: what changes when a sound is heard only where the story says

**Run**: 2026-12-24, 05:09 to 05:30 CST, session 7b6656, branch `hearing-is-authored` at `2f093ba01`.

**State**: David ruled on every entry on 2026-12-24 (session 7b6656: "accept all five, leave The Alderman unmarked"). The same answer places smell in its own file beside the hearing rule in `packages/world-model` with its answers unchanged, and allows the Phase 2 test's fix and one rerun of the two unexplained failures.

## The trial change

- The delivery asks who hears by the authored rule (`packages/engine/src/sound/propagation.ts`), and a sound in the hearer's own room arrives at its own loudness, not always `full`.
- `canHear` in `packages/stdlib/src/scope/scope-resolver.ts` asks the same rule. LISTEN and the names a command may use follow it.
- `canPerceive(…, 'hearing')` in `packages/stdlib/src/services/PerceptionService.ts` asks the same rule.

Smell, the bare `listen` and the choice of `heard:` line are not in the trial.

## Entries

| # | What moves | Today | With the rule | Moved by | Proposed fix | Ruling |
|---|---|---|---|---|---|---|
| 1 | `stories/trait-field-test`: `listen to chime` from the Hall, before and after the cellar door is unlocked (2 cards) | the chime is heard through the door | "You can't see any such thing." | D1, D5 | Mark the way to the Cellar `audible`. The story's own description says the chime is heard through the door. | accepted as proposed |
| 2 | `stories/character-acceptance/chord/phase8-scenes.story`: transcripts `p8-earshot`, `p8-earshot-adjacent`, `p8-effects-land`, `p8-intrusion` and `p9-wire` fail; `p8-save` passes and loses a line | Nell and Piers are heard one room away in full and two rooms away as fragments | silence | D1 | Mark both ways `audible` (Stage to Corridor, Corridor to Green Room). The transcripts exist to test this. | accepted as proposed |
| 3 | `stories/thealderman/chord/thealderman.story`: seven transcripts pass and lose lines; the test tree loses four lines | "You catch fragments of speech." or "You hear: "Catherine Shelby mentions something to Chelsea Sumner."", up to four in one turn, from the Restaurant | silence outside the Restaurant | D1 | A choice about the story. Leave the ways unmarked, so the lines go, or mark the ways around the Foyer `audible`, so they stay. | accepted: leave the ways unmarked, so the lines go |
| 4 | `packages/story-loader/tests/adr-374-lamps-sound-runtime.test.ts` (2 tests): the robot next door and the sensor two rooms away hear the klaxon | both hear it | neither does | D1 | Mark the test story's two ways `audible`. | accepted as proposed |
| 5 | `packages/engine/tests/sound/`: five tests of a sound crossing an unmarked exit (open door, closed door, two doors in a row, the bell next door, the tapestry) | heard | not heard, or fainter | D1 | Mark the exits in the tests. | accepted as proposed |
| 6 | `packages/engine/tests/sound/propagation.test.ts`: two tests of a wall with no acoustic trait (the default wall, the peephole) | heard at the default cost | not heard | D1 | The default wall's test expects silence. The peephole's wall gets an acoustic trait. | accepted as proposed |
| 7 | `packages/engine/tests/sound/propagation.test.ts`: two tests that every loudness is `full` in its own room | a whisper is `full` | a whisper is `presence-only` | Q3 | Change what they expect to the table in D3. | accepted as proposed |
| 8 | `packages/stdlib/tests`: four tests that a thing in the next room is heard through a door (`sensory-extensions` 3, `scope-integration` 1) | heard | not heard | D5 | Mark the ways in the tests. | accepted as proposed |
| 9 | `packages/stdlib/tests/scope-integration.test.ts`: `smell cheese`, with the cheese behind a closed door | the cheese is found because it can be *heard*, then refused as too far to smell | not found | D5 | Change what it expects. A cheese that makes no sound should not be found by ear. | accepted as proposed |
| 10 | `packages/stdlib/tests/unit/services/perceive.test.ts`: Orrin, in the dark, hears a falling bell | any person hears | Orrin does not: they are not a `listener` | D5, ADR-400 D6 | Make Orrin a listener in the test. | accepted as proposed |
| 11 | `packages/stdlib/tests/unit/services/perception-service.test.ts`: the player hears "in any room" | true for every room | true only for a room the player can hear | D5 | Rewrite the test to the rule. | accepted as proposed |
| 12 | `stories/trait-field-test`: a bare `listen` in the Hall (1 card), found after the ruling, once `listen` asked the hearing rule | names the bell only; the card says the chime must not be named | names the bell and the chime, over the way entry 1 marked | D5, Acceptance 8, Q9 | Re-record the card: it should name both. | accepted as proposed (David, 2026-12-24: "a") |

`perception-readers.test.ts` also fails, as the plan expects: a file on its list no longer decides who hears. Its list is updated with the change.

## Read, and nothing moves

- `test-stories/signwriter`: its bell rings in the player's own room.
- Dungeo: 949 passed in the walkthrough chain and 1715 passed, 10 failed in the unit transcripts, as before. All 5,626 and 22,083 lines of output are the same once times, ids and build dates are masked.
- The trees of ferry, lodge, orchard, quay, scullery, stationer, trait-classification-test, expanses, sailing, vehicles, fernhill and ides-of-march pass.
- The Wumpus tree fails with the same output on the unchanged code. Two failures in the Alderman tree are the same on both. The Secret Letter does not compile on this branch, for 729 errors about `singular` and `plural`.
- Friendly Zoo's differences are its parrot's random lines. The story has no sound event, and the unchanged code also differs from run to run.
- Since Phase 1 a way hidden by `while` carries nothing. None of the stories and tests with a sound in the entries above has such a way.

## Not covered

- Only what the transcripts, trees and tests play is measured. A story that nothing here plays through a cross-room sound is not in the list.
- The plan's list of suites did not include `stories/character-acceptance` or `stories/thealderman`. Entries 2 and 3 come from running every other transcript under `stories/` on both versions (62 runs).

## Failures that are not about sound

| Failure | Cause | State |
|---|---|---|
| `scripts/__tests__/generate-chord-appendices.test.ts` | It expects the grammar line `"can" ( "see" \| "reach" ) name`. Phase 2 added `"hear"` to that line, and `pnpm test:scripts` was not run then. | fixed: `pnpm test:scripts` passes 195 of 195 |
| `packages/channel-service/tests/ac-16-cleanup-grep-gate.test.ts` | Timed out after 5 seconds while every suite was running at once. | run once more by itself: 143 of 143 passed |
| `tools/ide/web/testing-surface/tests/ac-signoff-cli.test.ts`, one of 7 | The command-line run it starts ended with exit code 1 while every suite was running at once. | run once more: 7 of 7 passed; the whole suite then passed, 386 of 386 |
| `branch-stories/upps` tree, 17 cards | Fails the same way on the unchanged code: 226 cards pass and 17 fail on both. | not ours |
