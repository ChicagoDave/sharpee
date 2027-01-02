# Test stories

These stories exist only as test targets.

- Five rooms at most. A story that needs more is two stories.
- Never published, never a sample, never a design input for the language.
- Written by Claude under David's grant of 2026-11-11, which covers these stories only.
- No decision-record references in a story's content, comments included.
- Each story has a `<story-id>.test-set.md` listing what it must let the tests prove.
- A story is regenerated only when its test set changes or on a deliberate fresh-stories pass. A normal test run uses the committed story.
- Regression here is a test set's pass history: a set that passed and now fails.
- A plan that adds a Chord error compiles this directory in its census, beside `stories/` and `branch-stories/`.
- The transcript harness never reads this directory; these are tree stories.

## The stories

| Story | Rooms | What it is for | Read by |
|---|---|---|---|
| `lodge` | 5 | every kind of claim, walked through the real engine | `packages/branch-tester/tests/claims-real-path.test.ts`, `claims-fragment.test.ts` |
| `bazaar` | 3 | a claim whose set is padded with things that cannot bear on it | `packages/branch-tester/tests/claims-cone-acceptance.test.ts` |
| `ferry` | 4 | what `sharpee test` prints around a forked tree: the claims tier, a lock, and two one-line edits that break it | `packages/devkit/tests/test-claims.test.ts`, `claim-broken.test.ts`; `tools/ide/web/testing-surface/tests/claims-real-path.test.ts` |
| `orchard` | 5 | the author narrative's beats: derived rule rows, three endings, a three-way fork, seeded authoring mistakes | `scripts/__tests__/narrative-*.test.ts`; `tools/ide/web/testing-surface/tests/derived-real-path.test.ts`, `line-verdict.test.ts`; `tools/explorer-probe/tests/lens-examinable.test.js` |
| `scullery` | 2 | what a player reads but cannot name: a written plural the thing does not answer to, a noun missing from its aka words, a thing with no description, a carried thing's text in every room | `tools/explorer-probe/tests/lens-examinable.test.js` |
| `quay` | 2 | how a story opens: a prologue, a banner, an opening chapter card and a first room, recorded word for word | `packages/platform-browser/tests/opening-real-path.test.ts`; `scripts/__tests__/opening-baseline.test.ts`; `packages/story-loader/tests/opening-block.test.ts` (with the copies under `seeded/`) |
| `refectory` | 1 | naming a thing in the other number: a plural thing and its plural alias answering to their worked-out singulars, and a written irregular plural | `scripts/__tests__/forms-real-path.test.ts` |
| `signwriter` | 2 | brackets in prose: every platform name, the story's own names in a `define browser classes` block, and every place an author writes prose, a chapter card included | `packages/story-loader/tests/brackets-real-path.test.ts`; `scripts/__tests__/brackets-heads.test.ts`; `packages/platform-browser/tests/brackets-real-path.test.ts`; `packages/platform-browser/tests/visual/brackets.spec.ts`; `packages/chord/tests/browser-classes.test.ts` (with the copies under `seeded/`) |
| `stationer` | 5 | every way a phrase is written and every line that names one, across three imported files, one of them outside its folder (`stationer-outside.chord`, beside this file) | `tools/ide/PaneHost.Tests/PhraseBookRealPathTests.cs`, `PhrasePillsRouteTests.cs`, `StoryFilesTests.cs` |
| `drawing-room` | 2 | two people with something to say on one turn: one interrupts the other, whose line is given when the player asks, or comes by itself | `./sharpee test test-stories/drawing-room/drawing-room.story`; `packages/branch-tester/tests/character-words.test.ts` |
| `typesetter` | 2 | every line the platform prints that is no action's: the replies to a command that is not understood, a choice, a failed rule, a line passed on, a line heard next door, a drawer opened, a thing picked up first, an undo, a save, the banner and both prompts; and, with the copies under `seeded/`, overrides to edit, undo and mend | `packages/story-loader/tests/override-reach.test.ts`; `packages/devkit/tests/overrides.test.ts`; `tools/ide/PaneHost.Tests/LanguageTabEditRealPathTests.cs` |
| `guardroom` | 1 | the lines that depend on how a thing was done: on or in, INSERT or PUT, three ways of eating, a blessed weapon, a killed person's possessions, and an unknown verb | `./sharpee test test-stories/guardroom/guardroom.story`; `packages/story-loader/tests/lines-by-manner-real-path.test.ts` |
| `tollhouse` | 1 | blocks that end where their indent does: a `select` carried on by `or`, a clause straight after it, and a line of prose that begins with "end" | `./sharpee test test-stories/tollhouse/tollhouse.story`; `node scripts/check-capabilities.mjs` |
| `fish-market` | 1 | several clauses for one act: three reasons to refuse, read in order; two clauses that both hold, where only the first answers; none that holds, where the platform answers; and a trait's refusal that stops the thing's own clause | `./sharpee test test-stories/fish-market/fish-market.story`; `node scripts/check-capabilities.mjs` |
| `counting-house` | 1 | conditions and states: a clerk fed and confessed at once; a story and a toy with two groups each; `are`, `has not examined`, `is on` and `is in`; and a machine asked its state, before and after an UNDO | `./sharpee test test-stories/counting-house/counting-house.story`; `node scripts/check-capabilities.mjs` |
| `tram-yard` | 5 | time, words and places: a final call in three stages, chimes that restart themselves, texts that name a value, and a harbour, a purse and a bell with words for each situation; a ferry with two ways out, a tram placed by its points, a sky over two regions, and a tram whose arrival is told | `./sharpee test test-stories/tram-yard/tram-yard.story`; `node scripts/check-capabilities.mjs` |
| `lift-lobby` | 1 | talking: a lift man asleep and awake, his own line for what no topic covers, a question he asks when it matters, a tale that waits to be asked for; a professor told and asked about one thing; and a lift voice whose answers depend on the lift | `./sharpee test test-stories/lift-lobby/lift-lobby.story`; `node scripts/check-capabilities.mjs` |
| `kitchen` | 1 | feelings and moods: several feelings toward one person, one that begins and one that ends, `neutral toward`, feelings about a thing and an event, and a mood changed from another thing's block; and a pot boy who is wary in bad light, trusts nobody who takes the spoon in front of him, and dislikes an armed man | `./sharpee test test-stories/kitchen/kitchen.story`; `node scripts/check-capabilities.mjs` |
| `guild-hall` | 4 | goals that run once, come round again, stop partway, change something and put somebody in a room; an influence that holds while somebody stands accused; a person who loses face; and one burdened from the start | `./sharpee test test-stories/guild-hall/guild-hall.story`; `node scripts/check-capabilities.mjs` |

A test finds this directory through its package's test configuration, never by walking up from its own file, so a published package with no test stories skips those tests.

## Changing a story

Change the test set first. Then change the story, run the tests that read it once, and re-record the values they pin (depths, witness paths, state counts). A story's tree is written through branch-tester's canonical writer, and a lock through `sharpee claim`, so the commit gate on test trees and claim fragments passes.
