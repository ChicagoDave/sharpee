# Census for ADR-423: what stands before the build

Made 2027-01-01, session d79eb4, on branch `reduced-chord-syntax` at `88a226f10`, with the bundle built by `./repokit build dungeo`. Nothing under `packages/`, `stories/`, `branch-stories/`, `test-stories/` or `tools/` has changed.

## 1. The old forms

Counted by a line pattern over tracked files. The compiler cannot count them, because it reports none of these forms as old yet. Left out: everything Rd3 of the plan names, and the Secret Letter. So these numbers are lower than the plan's own table, which was made before David took the Secret Letter out.

355 Chord files, 1,583 test and fixture files in TypeScript, JavaScript and C#, and 165 pages of the guide were read.

| Form (change) | Chord files | Lines | Test files | Lines | Guide pages | Lines |
|---|---|---|---|---|---|---|
| `end` lines (38) | 351 | 4,752 | 300 | 1,588 | 107 | 284 |
| `proper` (1) | 193 | 223 | 40 | 81 | 14 | 24 |
| `create the` (1) | 333 | 3,986 | 292 | 1,511 | 80 | 325 |
| `singular` or `plural` on a kind line (2) | 299 | 2,707 | 242 | 918 | 72 | 177 |
| a bracketed list (4) | 15 | 15 | 8 | 14 | 3 | 4 |
| an act with an underscore (6) | 77 | 218 | 1 | 1 | 3 | 5 |
| `must` with a phrase (8) | 109 | 142 | 10 | 12 | 4 | 11 |
| `must be any` (D11) | 4 | 5 | 5 | 8 | 2 | 3 |
| `refuse when` (8) | 76 | 149 | 17 | 32 | 6 | 8 |
| `refuse without` (9) | 15 | 23 | 8 | 9 | 3 | 3 |
| `otherwise refuse` (9) | 24 | 38 | 17 | 22 | 4 | 4 |
| `anything as the <role>` (10) | 1 | 1 | 3 | 6 | 1 | 1 |
| `otherwise` in a `position` (19) | 2 | 2 | 3 | 4 | 1 | 1 |
| `then asks`, `then invites` (23) | 3 | 7 | 5 | 13 | 1 | 1 |
| a bare clause on asking or telling (29) | 3 | 4 | 1 | 1 | 2 | 2 |
| `change mood to`, nobody named (30) | 5 | 7 | 1 | 1 | 1 | 1 |
| `feels` (31) | 2 | 26 | 0 | 0 | 2 | 3 |
| `change feeling` (31) | 0 | 0 | 0 | 0 | 0 | 0 |
| `define profile`, `cognitive-profile`, `protects`, `honor` (36) | 2 | 11 | 4 | 16 | 1 | 1 |

What the pattern does not see: Chord inside strings joined with `\n` in tests (the plan counted 721 `end` lines there), which is why `change feeling` shows none in tests where the plan found four lines. Two unnamed `states` lines on one thing are not counted, because a pattern cannot tell one block from the next. The tool of Phase 2 counts both.

Lines in Chord files, by area:

| Area | `end` lines | `create the` | `proper` | `must` with a phrase | `refuse when` | underscore |
|---|---|---|---|---|---|---|
| `branch-stories/` | 3,497 | 2,948 | 148 | 88 | 100 | 212 |
| `test-stories/` | 426 | 429 | 34 | 25 | 2 | 1 |
| `packages/chord` | 333 | 269 | 6 | 19 | 23 | 0 |
| `tools/`, `scripts/` | 27 | 12 | 0 | 0 | 0 | 0 |
| `packages/branch-tester` | 221 | 137 | 21 | 6 | 21 | 3 |
| `stories/` | 220 | 167 | 12 | 4 | 3 | 1 |
| other packages | 28 | 24 | 2 | 0 | 0 | 1 |

## 2. The baselines

Each was run once. The logs are in `logs/reduced-chord-syntax/`, which is not committed.

| Floor | Result |
|---|---|
| `pnpm exec turbo run test:ci` | 74 of 74 tasks. 71 came from turbo's cache, which means those packages had not changed since they last passed |
| `pnpm test:scripts` | 201 tests in 27 files, all passed |
| `npx vitest run --root tools/ide/web/testing-surface` | 386 tests in 34 files, all passed |
| PaneHost.Tests | 1,439 tests, all passed, in 10 minutes 56 seconds |
| The Dungeo chain | 949 tests in 17 transcripts, all passed, in 7.8 seconds of wall time |
| The Dungeo unit transcripts, `--seed 42` | 1,737 tests in 116 transcripts: 1,715 passed, 10 failed, 10 expected failures, 2 skipped, 2 transcripts in error |
| `./repokit aliases`, `grammar`, `protocol` and `manifest`, each with `--check` | all four pass |

**The Dungeo unit transcripts fail before the build.** Ten tests fail (issue 818). The two in error, `endgame-mirror` and `mirror-room-toggle`, are pinned to seed 4242 and refuse to run at 42. A phase compares with these numbers and not with a clean run.

**Eight test stories have a test tree, and four have none.** `./sharpee test` exits 2 on the four, and the package tests named in `test-stories/README.md` are what covers them.

| Test story | Cards | Assertions |
|---|---|---|
| `drawing-room` | 6 | 12 |
| `ferry` | 10 | 12 |
| `guardroom` | 20 | 24 |
| `lodge` | 10 | 13 |
| `orchard` | 21 | 28 |
| `quay` | 1 | 4 |
| `scullery` | 2 | 3 |
| `stationer` | 4 | 5 |
| `bazaar`, `refectory`, `signwriter`, `typesetter` | no tree | |

## 3. Each change against the code

The changes the plan had not read to the line, and the questions it left for this phase.

| Change | What the code does now | What it needs |
|---|---|---|
| 1, `some` and no article | Played: `create some salt`, singular, is listed as "a some salt", because "some" is taken as a word of the name. `create Excalibur` is listed as "an Excalibur". Both print properly in INVENTORY | The compiler reads `some` as an article, and the loader and the lister honor it, and the lack of one |
| 9, nothing named and out of reach | Played: MEND asks "Mend what, exactly?", which is the story's own `refuse without`. MEND FAR NET, with the net in another room, prints "You can't see any far net here.", which is the parser's. MEND CRATE prints the `otherwise refuse` text | `refuse without` already reaches the player, so only `out of reach` needs the parser's refusal replaced |
| 11 | `is` is the word of every condition. `are` is read only after `'s sails` (`packages/chord/src/parser.ts:11356`) | The compiler only |
| 12 | `has not seen` is refused with a fix-it (`packages/chord/src/parser.ts:11386`), and `has not started` is read (`:11368`). `cannot`, `does not` and `do not` are not read at all | The compiler only. A negated condition is already in the IR |
| 14 | Three checks: `analysis.boolean-state`, `analysis.shadow-state` and `analysis.negated-state` (`packages/chord/src/analyzer.ts:4420`, `:4430`, `:4441`). The last one goes | The compiler only |
| 15 | A timer's record holds the name of its stage and no count (`packages/story-loader/src/runtime/timers.ts:167`), and each stage is one turn (`nextNamedTurn`, near the end of the file) | The loader: the record gains the turns left in a stage, which is saved |
| 16 | The state of a machine is kept in the plugin (`packages/plugin-state-machine/src/state-machine-runtime.ts:64`), and no condition of the loader reads it | The loader, and the compiler. The plugin has the question already |
| 17 | Values are passed with a `with` for each (`packages/chord/src/parser.ts:10561`). A marker that names a value is refused as unbound (`packages/chord/src/analyzer.ts:9512`) | The compiler and the loader. A trait's own field is the hard part; see issue 1069 below |
| 18 | `analysis.override-gate` refuses a `while` on any phrase but `detail` and `present` (`packages/chord/src/analyzer.ts:4202`) | The compiler and the loader, which has to choose the first that holds |
| 23 | `then asks` is read only in a talking row (`packages/chord/src/parser.ts:10234`), and the loader opens the question after the row has been said (`packages/story-loader/src/runtime/conversation-threads.ts:723`) | The compiler and the loader |
| 24 | A beat has a condition or none, and is served on the person's own turns and when the player goes on, by one function (`advanceThreadBeat` in `packages/character/src/conversation/thread-runtime.ts`) | The character package: that function has to know which of the two called it |
| 25, 26 | A topic row has a filter and a body, and no condition and no word for asking or telling (`packages/chord/src/ir.ts:1167`). One function finds the row by its filter (`packages/story-loader/src/runtime/dialogue.ts:71`) | The compiler, and the loader at that function and its callers |
| 28 | Greeting rows and answers have a head and a body (`packages/chord/src/ir.ts:736`) | The compiler and the loader |
| 30 | `change mood` works on the owner of the block (`packages/story-loader/src/runtime/phrases.ts:264`), and throws when that is not a person with a mood | The compiler and the loader: the statement carries whose mood it is |
| 39 | `is in` is one test for everything, and a thing on a supporter answers yes (`packages/story-loader/src/evaluator.ts:450`). There is no `is on` | The compiler, which has to know what sort of place a name is. The test in play can stay |

### Change 20: several exits in one direction

An exit's `while` is an evaluator kept for one room and one direction (`packages/story-loader/src/runtime/derived.ts:45`), and it answers "hidden now?". ADR-295's computed exit holds candidate rooms, one door for all of them (`via`), and a resolver, and no `while` (`packages/world-model/src/traits/room/computedExitContract.ts:26`). So neither does it alone.

The path: two or more lines in one direction become one computed exit whose candidates are the rooms they name. Its resolver reads the lines from the top and gives the first whose `while` holds. The evaluator answers "hidden" when none holds. It needs the loader and the compiler. **It needs world-model too, but only for doors**: the computed exit has one door for the whole direction, and two lines may go through two doors. The inferred way back is registered for each far room with that line's own condition, as it is today.

### Change 22: a vehicle's arrival

Played, with a tram that carries the player:

| How the vehicle moves | What is recorded today | Does `when the tram moves` run |
|---|---|---|
| The vehicle's own machine, after `start` or `send` | `if.event.vehicle_arrived` (`packages/plugin-state-machine/src/vehicle-machine.ts:205`) | no |
| The player drives it | only the player's own move, with the vehicle's id on it (`packages/stdlib/src/actions/standard/going/going.ts:501`) | no |
| `move the tram to` | the tram's move, and no arrival | yes |

So one of the three records an arrival. Change 22 has to make the other two record it, which reaches stdlib and the loader, and then listen for it in one place. `when <vehicle> moves` (issue 1079) can hear the same record.

### D12: who can see

Only an entity with the NPC trait has a perception queue (`getActiveNpcs`, `packages/stdlib/src/npc/npc-service.ts:363`). The loader gives the trait to every person with a line about character (`packages/story-loader/src/build/characters.ts:89`). So a person with nothing but an `after seeing` clause would have no queue. The smallest answer is that the clause counts as such a line. Phase 14 puts that to David.

### Losing face

The six acts have names and a record, and nothing makes one happen (issue 1016). That is as the plan says.

## 4. Files that do not compile, and tests that pin lines

`compose --check` was run on 339 tracked `.story` files. 98 do not compile.

| Group | Files | Why |
|---|---|---|
| The Secret Letter | 2 | Written for an older Chord. Out of the plan |
| `branch-stories/upps/seeded/` and `test-stories/*/seeded/` | 57 | Each has one mistake planted for a test |
| The fixtures of `packages/chord`, `packages/devkit` and `scripts/` | 38 | Broken on purpose, or read by the lexer or the parser only |
| `tools/ide/test-fixtures/editor-measure/measure-1755.story` | 1 | Read as bytes by `EditorStylePassMeasureTests.cs`, and never compiled. It is left as it is |

None is broken by accident.

**Some planted mistakes stop being mistakes.** In the seeded stories of UPPS alone, `TEST-001-J` and `TEST-002-E` lack an `end` line, `TEST-005-B` has two clauses for one act, and `TEST-005-A` has a `refuse` out of order. In `packages/chord/tests/fixtures`, the same is true of `end-mismatch`, `missing-end-after`, `missing-end-when`, `duplicate-clause` and `negated-state`. Each phase lists the ones its change touches, and David says whether each is rewritten or goes.

**Tests that pin a line number**: 70 files hold an expectation on a line, by a pattern that may miss some: 40 in chord, 13 in devkit, 6 each in branch-tester and world-index, and 5 in story-loader. Seven snapshot files are in `packages/chord/tests/__snapshots__`. The plan said about 50 files, and did not name devkit or branch-tester.

## 5. The open issues the plan meets, as they are today

Each was played once on the bundle, in a story made for it, unless the row says it was read.

| Issue | What happens today |
|---|---|
| 999 | **Not as filed.** A trait on the second thing, with a clause that refuses, was asked for PUT COIN IN BOX, THROW COIN AT POST and ATTACK POST WITH COIN, and refused all three. Only a refusal was tried. Phase 7 checks the other kinds of clause before the issue is closed |
| 1016 | Read: nothing makes one of the six acts happen |
| 1022 | As filed. `through the oak door while …` is read as the door's name |
| 1037 | Read: as filed |
| 1041 | Not played. Change 23 removes the form |
| 1069 | Mostly as filed. `its depth must be 3` fails in play, `set its depth to 9` fails in play, and `its depth is at least 2` is refused by the compiler. A field read from another thing's clause, `the rider's stop is the Lane`, worked |
| 1070 | As filed for `select on the lamp's fading's state`. `select on the lamp's fading` compiles, and no arm ever runs |
| 1079 | As filed: see change 22 above |
| 1085 | As filed: refused as overlapping |

## 6. The target grammar

`reduced-chord.ebnf`, in this directory, is made from the draft of the examination. It has 231 productions (the draft had 236), and the grammar reader finds no defect in it. It holds the three forms of D12 and nothing of ADR-424.

- It reads all 200 examples of the examination's walk. The plan expected the examples of the clock, requests and voices to fail, and the walk has none.
- Of the 47 new-syntax examples in ADR-423 and `reduced-syntax.md`, six are not read, and each is expected:
  - three belong to ADR-424: the clock, the timer in minutes, and the person who takes requests;
  - one is the older form of change 29, `on the player asking, telling or talking while …`, written before David refused the bare clause (R97);
  - two are pieces cut from two different blocks and set together (changes 16 and 31). Each piece is read on its own.
- **The notation cannot say "any act but asking".** The refusal of the bare clause is therefore written as a rule at the head of the file, and `check-target.mjs` checks it. Its self-test gives it nine planted texts, and it judges all nine rightly.

## 7. The list of capabilities

`capabilities.md` has 327 rows: 257 in part 1, and 70 in part 2. It accounts for the 201 features in force, the 39 changes, the three forms of D12, the 78 gaps, the three features of ADR-424 and the three unfinished features.

**15 gaps are settled by this plan, and not 17.** G5 (asking a person to do something) and G17 (talking to somebody elsewhere) were settled by the rulings on requests and voices. Those are in ADR-424, which this plan does not build.

## 8. What Phase 2 added

Made 2027-01-01, session d79eb4, on top of `78aa5fe94`.

**The conversion script**, `scripts/reduce-chord.mjs`. Its dry run for `end` lines finds 4,752 in the 351 Chord files of section 1, the number counted there by another pattern. It leaves none of them for a person, so no story has a line that begins with "end" and closes nothing. With the capability stories in the set it finds 8,584 in 471 files. It also finds 283 in the guide and 2,479 in tests, where section 1 had 284 and 1,588:

- the guide's other line is `end if`, which is no Chord that 4.5.0 reads;
- the script sees the lines written inside strings, and section 1 did not.

It leaves 34 places for a person. 33 are in tests, and most of them say something about an `end` line. The other is the guide's `end if`.

Things section 1 could not see, which the script counts in tests: 2 lines of `change feeling`, and 6 blocks with two `states` lines that have no names.

**What Phase 3 compares with** is in `logs/reduced-chord-syntax/ir-before-phase-3/`, which is not committed. `node scripts/reduce-chord.mjs ir <directory>` makes it again from this commit.

**The capability stories**, `capability-stories/`: the 48 stories of the examination with their imported files, sounds, pictures and test trees. 13,133 cards are played and all pass in Chord 4.5.0. Each of the 186 features that a turn shows now has its words claimed by one card: 150 claims were added, and 33 cards that claimed nothing now claim something. The 13 features that print nothing name a package test.

**The finish line in Chord 4.5.0**: 199 rows pass, none fails, and 128 are not due yet. Every phase after this one keeps the 199.

**89 derived rule tests fail in 26 of these stories before the build.** They are the tests `./sharpee test` works out from a story's clauses. They failed in the examination's copies too, so `check-capabilities.mjs` prints their number and does not fail on it. A later phase compares with 89.
