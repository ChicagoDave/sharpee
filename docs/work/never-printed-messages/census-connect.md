# Lines that moved when the eight messages were connected (issue 1049, Phase 3)

Played 2026-12-28, session b6721f. David reviewed it the same day: "accept the moved lines and match the table". The tests below now state the new lines.

## Dungeo

No line moved. The walkthrough chain passed 949 of 949, and its output is the same as before this phase except for timings (`logs/dungeo-chain-after-1049-p2.log` against `logs/dungeo-chain-after-1049-p3.log`).

## Test-story trees

No recorded line moved. No tree under `test-stories/` has a command that inserts, gets off something, nibbles, devours, munches, kills someone, or uses an unknown verb. The branch-tester, platform-browser, transcript-tester, bootstrap, character, engine, parser, chord and basic-combat suites pass. `test:ci` passes, all 74 tasks (`logs/test-ci-1049-p3.log`).

## Tests that state the old line

| Test | Command | Old line | New line | Connection |
|---|---|---|---|---|
| `packages/story-loader/tests/override-reach.test.ts`, "an unknown verb" (story `typesetter`) | `frotz` | I don't understand that. | I don't know the verb "frotz". | unknown verb |
| `packages/story-loader/tests/direction-table-from-language.test.ts` | `upward` | I don't understand that. | I don't know the verb "upward". | unknown verb |
| `packages/story-loader/tests/parser-words-and-sentences-from-language.test.ts` | `frobnicate the sword` | I don't understand that. | I don't know the verb "frobnicate". | unknown verb |
| `packages/story-loader/tests/two-engines-one-process.test.ts` | `frob sword` | I don't understand that. | I don't know the verb "frob". | unknown verb |
| `packages/stdlib/tests/unit/actions/exiting-golden.test.ts`, "should exit from supporter" | `exit`, on a platform | You get out of the raised platform. | You get off the raised platform. | getting off a supporter |

Three more tests fail because the list of messages that never print is now empty, and each expects something on it: `packages/lang-en-us/tests/message-preview.test.ts`, `packages/story-loader/tests/message-alias-map.test.ts` and `packages/devkit/src/commands/messages.test.ts`. No printed line is involved.

## The new lines, played

Played in the new test story `test-stories/guardroom/guardroom.story` at seed 42. Its tree and `packages/story-loader/tests/lines-by-manner-real-path.test.ts` hold these lines.

| Command | Line |
|---|---|
| `insert copper coin in coin box` | You insert the copper coin into the coin box. |
| `put silver coin in coin box` | You put the silver coin in the coin box. (unchanged: PUT runs the same action, so the line follows the word typed) |
| `exit` or `get off bench`, on the bench | You get off the bench. |
| `exit`, in the crate | You get out of the crate. (unchanged) |
| `nibble apple`, `nibble on fig` | You nibble on the apple. / You nibble on the fig. |
| `devour pear` | You devour the pear hungrily. |
| `munch on plum` | You munch on the plum. |
| `munch baguette`, which has three servings | You eat some of the baguette. (unchanged) |
| `attack skeleton with mace`, a hit | You land a solid blow on the skeleton, dealing 46 damage! / Your blessed weapon burns the undead! |
| `attack skeleton with mace`, the killing blow | You have slain the skeleton! / Your blessed weapon burns the undead! / The skeleton's possessions spill onto the ground. |
| `attack sentry with mace`, the killing blow | You have slain the sentry! / The sentry's possessions spill onto the ground. |
| `attack page with mace`, carrying nothing | You have slain the page! (unchanged) |

The possessions line is not printed when the player is the one killed, because it is worded for someone else.

## The unknown verb in the reply

The word is given in small letters, without the punctuation around it, as in the table David approved.

| Typed | Printed |
|---|---|
| `XYZZY` | I don't know the verb "xyzzy". |
| `frotz!` | I don't know the verb "frotz". |
| `bench` | I don't know the verb "bench". |
| `the bench` | I don't know the verb "the". |
| `?!` | I don't understand that. (there is no word to name) |
| `frotz the open crate` | I don't understand that. (the parser sees the verb OPEN in the line, so it does not report an unknown verb) |
| `switch bench`, `stand frotz`, or a story's own verb with words that do not fit it | I don't understand that. (a rule knows the verb, so it is not called unknown) |
