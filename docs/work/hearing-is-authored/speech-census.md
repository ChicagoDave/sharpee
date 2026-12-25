# Phase 5 census: what changes when every spoken line has a sound side

**Run**: 2026-12-24, 19:31 to 19:45 CST, session 2b103f, branch `hearing-is-authored` at `52cc224ba` with Phase 5's change in the working tree.

**State**: David accepted all eleven entries as proposed on 2026-12-24 (session bf09ff: "accept all eleven census entries"). The tests in entries 2 to 7 follow the new rule, and entries 8 and 10 are built. The "Now" columns describe the code as it was when the census was taken. No transcript was re-recorded.

## The change

- Every line a character says raises the wire event and the prose event, and makes one speech sound at the speaker's loudness (Q16 A). A parting line makes one too.
- An answer to a command makes its sound as well. Answers are raised in stdlib and in the topic table, not in the scenes sub-step that the plan names, and D6 says every line.
- A goal's line to someone with no character model is raised the same way (Q18 A).
- `after hearing <phrase-key>` runs for an owner who sees the line said, or hears it at `full` or `muffled`, whoever it is said to.

## What a player reads

| # | What moves | Before | Now | Proposed | Ruling |
|---|---|---|---|---|---|
| 1 | `stories/thealderman/tests/transcripts/propagation-witnessed.transcript`: four lines in one turn, with the player in the room | `You hear: "Catherine Shelby mentions something to Chelsea Sumner."` | `Catherine Shelby mentions something to Chelsea Sumner.` | Accept. The transcript passes as it is, so nothing is re-recorded. | Accepted, 2026-12-24 |

## Tests that expect the old rule

| # | Test | It expects | Now | Proposed | Ruling |
|---|---|---|---|---|---|
| 2 | `packages/character/tests/tick-phases/scene-sub-step.test.ts:417`, a witnessed act | a line said to the player makes no sound | it makes one | Expect one speech sound that names the line's wire event. | Accepted, 2026-12-24 |
| 3 | `packages/character/tests/tick-phases/thread-interruption.test.ts:162`, a passive scene yields | no sounds | two: the parting line and the new speaker's line | Expect those two. | Accepted, 2026-12-24 |
| 4 | `packages/story-loader/tests/adr-320-phase8.test.ts:270`, `:333` and `:422` | a line said to the player makes no sound | it makes one | Expect it, as in entry 2. | Accepted, 2026-12-24 |
| 5 | `packages/story-loader/tests/adr-320-phase10-threads.test.ts:374`, one beat per turn | no sounds | two: the second beat and the conclusion | Expect those two. | Accepted, 2026-12-24 |
| 6 | `packages/character/tests/tick-phases/scene-sub-step.test.ts:247`, a say to someone with no character model | a `character.goal.step` event and no sound | the wire event, the prose event and one sound | Rewrite the test to Q18 A. | Accepted, 2026-12-24 |
| 7 | `packages/story-loader/tests/adr-400-perception-for-every-actor.test.ts:451`, "leaves a line between two other characters alone" | Orrin does not learn from a line Vey says to Brannoc | he does, because he sees her say it | Turn the test round. ADR-400 kept this limit until ADR-401. | Accepted, 2026-12-24 |

## Questions the census raises

| # | Question | Now | Proposed | Ruling |
|---|---|---|---|---|
| 8 | A goal's `say <phrase>` with no `to` was not in Q18. | It still raises only `character.goal.step`. It makes no sound, and `after hearing` never runs for it. | Raise it as a line too, said to nobody in particular. | Accepted, 2026-12-24 |
| 9 | A whispered line between two characters, with the player in the room and able to see the speaker. | It prints in full, as D6 says. It used to print "You hear voices nearby." Only a TypeScript story can make a character whisper, and no story here does. | Accept, as D6 says. | Accepted, 2026-12-24 |
| 10 | A goal's `say … to` someone who has a character model and is in another conversation, or in another room. Found by the mutation check, by reading the code. | As in entry 8: only `character.goal.step`. | Raise it as a line, as entry 8 would. | Accepted, 2026-12-24 |
| 11 | A TypeScript story's `witnessed` text on a `say` step to someone with no character model. | The line itself prints, and the `witnessed` text is ignored, as it already was for someone with a model. No story here sets it. | Accept. | Accepted, 2026-12-24 |

## Lines that still have no sound, and were silent before this phase

Found by the mutation check, by reading the code, and not played.

- An answer from someone while the player is still in a conversation with someone else, and an answer from someone with no character model. These are the two cases Q18 leaves to issue 1015.
- The line said after `leave` in a topic row. It is a plain phrase, not a line in a scene.
- A goal's `say` is lost if something else seats either person in a conversation earlier in the same turn. Nothing prints, and the goal still moves on.
- Someone who is told a parting line, or an answer, in the dark does not run their own `after hearing` for it: they do not see it said, and the sound passes them over because they were already told the words.

## Read, and nothing moves

- Dungeo: the walkthrough chain passes 949 of 949 and prints the same. The unit transcripts print the same 22,083 lines, apart from a session id and the clock, with the same 10 failures.
- The transcripts of the other stories under `stories/` print the same text and pass or fail as before, apart from entry 1. In `character-acceptance` and The Alderman the event lists gain `character.line.spoken` for lines between characters. No client shows it to a player who is not there.
- The story trees: 13 of 16 pass. Those of upps (17 cards), wumpus (6) and The Alderman (1) fail as many cards as before. The Secret Letter does not compile, as before (issue 847). Its prototype `w10-dance` does not either: it uses the removed `aka` line.

## After the rulings (session bf09ff, 19:54 to 19:58 CST)

- A goal's `say` is now always a line. It opens or continues a conversation when the two can share one in the same room. Otherwise it is raised outside any conversation, with the same two events and the same sound. `character.goal.step` is left to the other steps.
- Two stories have a goal that says a line. The Stationer's `say pell-hum`, which has no `to`, prints the same text as before. The Alderman's transcripts pass, 46 and 29.
- Dungeo prints the same as before entries 8 and 10 were built, apart from a session id, the clock and build dates.
- The second mutation check found no line made twice and no doubled sound. It found that a speaker who is in no room gives a line with no sound (issue 1027), and that a goal's line has its `speaker` param only when it is said outside a conversation (issue 1028).

## Failures that are not about speech

| Failure | Cause | State |
|---|---|---|
| `packages/devkit`, 17 tests that build a browser page | They read `packages/character/dist-esm`, which `test:ci` does not rebuild, so the new export was missing. | After `./repokit build dungeo`, devkit passes: 281 passed, 1 skipped. |

## Not covered

- Only what the tests, transcripts and trees play is measured.
- Chord has no word for how loudly a character speaks. Every Chord character speaks at `normal`, so Q17's raised voice is tested with a loudness set from TypeScript.
