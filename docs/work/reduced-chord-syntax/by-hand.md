# Left for David

Choices of content in Fernhill, the Family Zoo mirrors and Wumpus, which the ADR-423 build does not make (Ruling 2). Each phase adds its own.

## Phase 4: names

**A person created with `the`.** Each now prints with "the" in a list, where it printed "a", and the compiler warns. To print "a" again, write `create a`.

| Story | Person |
|---|---|
| Family Zoo, v11 to v15 | the zookeeper |
| Family Zoo, v16 and the full story; `stories/friendly-zoo` | the zookeeper, the parrot |
| Wumpus | the Hunter |

**A plural thing** was created with `the` and printed with no article. It is now created with `some`, and prints "some garden shears". Fernhill has seven (garden shears, lime trees, staging benches, iron pipes, long curtains, copper pans, preserve shelves), and the full Family Zoo has twelve.

## Phase 6: default responses

**A verb typed alone now gets the story's line.** The stories had a line for it (`refuse without`) that was never reached, because the parser asked its own question first. It is reached now, and in the Family Zoo it does not read as a question. To have the platform's question back, take out the `nothing named` heading.

| Story | Command | It printed | It prints |
|---|---|---|---|
| Family Zoo, v13 to v16 and the full story; `stories/friendly-zoo` | PET | What do you want to pet? | You can't pet that. |
| the same | FEED | What do you want to feed? | That's not something you can feed. |
| Wumpus | SHOOT | What do you want to shoot? | Shoot what? The dark does not count. |

# Rewritten by hand

What the script could not turn into clauses by rule. Nothing here waits for David.

## Phase 5: each reason is a clause of its own

Found by running the script on the committed files and comparing the result with the tree.

**Two clauses that one command can fit, where one had no `while`.** Each now has one.

| File | What was written |
|---|---|
| `capability-stories/e001-surveyors-chest/e001-surveyors-chest.story` | `while Orrin Tull is not smoking` on two clauses, `while not dressed-as-the-board` on two. Once Orrin is smoking, SHOW gives the platform's line |
| `capability-stories/e009-glasshouse-nine/e009-glasshouse-nine.story` | `while the pressed sheet is timed` on the six hours of the dial |
| `capability-stories/e012-death-on-the-night-shift/benny.chord` | `while Old Benny is not sorted` on three. Once he is sorted, SHOW gives the platform's line |
| `capability-stories/e016-archaeologists-cipher/e016-archaeologists-cipher.story` | `while holding the print` on two and `while holding the purse` on two |
| `capability-stories/e053-snow-school/e053-snow-school.story` | the `when` of three pairs of `after` clauses, moved to their heads |
| `branch-stories/familyzoo/familyzoo.story`, `branch-stories/familyzoo-v16/familyzoo-v16.story`, `stories/friendly-zoo/zoo.story` | a clause that only awarded `visit`, beside two with a `while`, went, and its line is in both of them |

**`must be any`.** `e016` writes out the condition `taught-sign` in the clause that used it, and the condition is gone. So do `each-iteration.story` and `trait-classification.story` among the compiler's fixtures.

**A planted mistake kept as it was meant.** `branch-stories/upps/seeded/room-04/TEST-004-L.story` has the refusal with no condition on it, which is its mistake.

**Fixtures**: `ac5-random`, `each-compile`, `gates/action-refusal-misplaced`, `gates/slot-identity-test` and `zoo-phase-c` in `packages/chord/tests/fixtures/`; `action-guards` and `must-order` in `packages/branch-tester/tests/fixtures/derived/`.

## Phase 6: default responses

**Tests whose source stands in one-line strings**: 41 places in `packages/chord/tests`, `packages/story-loader/tests` and `tools/ide/PaneHost.Tests`. Three are more than a change of words.

| File | What changed |
|---|---|
| `packages/story-loader/tests/dispatch-slot-names.test.ts` | `refuse without hook`, about the second thing, has no new form. HANG COAT now gets the platform's "Hang it where?" |
| `packages/chord/tests/fixtures/gates/slot-identity-test.story`, `packages/story-loader/tests/entityless-dispatch.test.ts` | bare lines beside clauses, moved into a clause |
| `packages/chord/tests/fixtures/malformed/action-bad-default-response.story` | was `action-bad-refusal.story`; its mistake is now a wrong heading |

## Phase 7: whatever the player names may answer

**A clause on `asking_for` in a thing's block** did not say who is asked. Each now names the person the story is about. Asking anybody else for the thing gets the platform's line.

| File | What is written now |
|---|---|
| `capability-stories/e009-glasshouse-nine/e009-glasshouse-nine.story` | `asking Tamsin for the flask` |
| `capability-stories/e014-the-false-door/e014-the-false-door.story` | `asking Tia for the woven band` |
| `capability-stories/e022-first-contact-kitchen/e022-first-contact-kitchen.story` | `asking Lund for the boarding pass`, three times, and `asking Rust for the lume jar` |
| `capability-stories/e033-parade-day-gridlock/e033-parade-day-gridlock.story` | `asking Odile for the crushed ice` |
| `capability-stories/e036-mirror-court/e036-mirror-court.story` | `asking the echo keeper for the handbell` |

**A planted mistake that stopped being one.** `branch-stories/upps/seeded/room-04/TEST-004-M.story` had `switching on` written as two words. It now has the underscore, which is the mistake today.

**Fixtures**: `traits-basic.story` in `packages/chord/tests/fixtures/` has `on taking while holding the flimsy basket` in place of a role head. `no-vocabulary.story` in branch-tester and `derived-no-vocabulary.story` in devkit write `entering room`.

## Phase 8: conditions and states

**The name of a trait's `states` line.** The script gives each trait's line the trait's own name. In David's stories that is `feedable`, in `familyzoo`, `familyzoo-v13` to `v16`, `friendly-zoo` and Fernhill (David, 2027-01-02: "a"). Their conditions use the bare word, so nothing else changed.

| File | What is written now |
|---|---|
| `typesetter.story` of `test-stories/typesetter/`, and its four seeded copies | the roller's own line is `motion states: idle, turning`, since its trait `inked` has states |

## Phase 11: talking

**What the script did.** 110 `then asks` lines in stories have the name of the person whose block they stand in. 41 clauses of one `phrase` line, on people with topics, became `default responses` with `no answer:`. One is Tobias in Fernhill, and his words are the same. TELL gets those words too, where it had the platform's line.

| File | What is written now |
|---|---|
| `e001-surveyors-chest.story`, `people.chord` of `e002`, `e010-snowbound-chess-club.story` | the clause on asking, telling and talking is two: `asking or telling <person> about anything while …`, and `talking while …` |
| `e040-automaton-orchestra.story` | the same for the harpist, with no `while` |
| `e036-mirror-court.story` | the same in the trait `courtier`, with `after` and `it` |
| `e028-last-tram-to-elm-street.story` | `asking Wilf about anything while Wilf is asleep` |
| `e035-hedge-witch-exam.story` | `telling Bram about anything while …`, twice |
| `e023-doldrums.story` | `after the player asking or telling Tolly about anything` |
| `e007` (Jory), `e011` (Percy Gant), `shireen.chord` of `e012`, `court.chord` (the Devourer) and `river.chord` (the ferryman) of `e017`, `e030` (Eames) | the lines of the clause stand under `no answer:`, unchanged |

**One test tree has another command.** In `e023-doldrums.tests/137pkmc0.json` a waiting turn is now `ask tolly about the calm`. His nerves restart after every answer now, so he whistled four turns early, before Pratt was there to hear him. What the card after it claims is the same.

**Fixtures**: `topic-basic.story` in `packages/chord/tests/fixtures/` had one clause for ASK and one for TELL. It has one `no answer:`.

## Phase 12: feelings

**What the script did.** It took `feels` off each feeling, wrote the person's name into `change mood to`, and turned each `change feeling toward` into `make`. A change of feeling used to end the old one, and `make` does not, so each was read by a person.

| File | What is written now |
|---|---|
| `curtis.chord` and `shireen.chord` of `e012` | `make Curtis stop liking the driver` beside the dislike, and `stop disliking` beside the liking; `make Shireen stop being wary of the driver` beside the trust, and `stop trusting` beside the dislike |
| `e024-chronometer.story` | `make Tama stop being wary of the player` beside the trust. `tama-said-once` is said `when Tama does not trust the player`, since being wary and trusting can both hold |
| `e026-whale-road.story` | `make Skorri stop disliking the rower` beside the trust |
| `people.chord` of `e027` | `make Miss Farrow stop being wary of the junior electrician` beside the liking |
| `e036-mirror-court.story`, `e072-ghost-of-the-galleon.story` | `make Ninian stop being wary of the player`, `make Salazar stop being wary of the diver`, beside the trust |
| `baker.chord` of `e017` | the trait names Hepu: `make Hepu neutral toward Ankhu` |
| `e023`, `e030`, `e036` and The Alderman, in a trait | `change its mood to …` |
| The Alderman | Chelsea `trusts Catherine Shelby`. She `likes` her, and `spreads … to trusted` asks for trust |

## Phase 13: the unfinished features, and a burden

**What the script did.** It took out every line and block of change 36. Nothing was left for a person.

| File | What is written now |
|---|---|
| `packages/chord/tests/fixtures/gates/unknown-classifier.story` | `never harms a ghost`, where `protects a ghost` tested a kind that does not exist |
| The Alderman, in its comments | that Catherine's protecting, Jack's honor and the clear-headed profile have no line |
| `e056-hospital-in-the-church.tests/` | Dunn breaks on the third asking, so the first asking claims his second lie and one asking is gone |
