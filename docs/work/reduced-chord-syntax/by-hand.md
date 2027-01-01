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
