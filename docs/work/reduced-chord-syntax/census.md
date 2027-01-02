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

## 9. What Phase 3 changed

Made 2027-01-01, session d79eb4, on top of `8fff3acfa`.

**The compiled stories.** 395 files were compiled before and after. The 300 that compiled before give the same IR. Six files with errors differ, and each had a planted mistake in its `end` lines:

- `TEST-001-J` and `TEST-002-E` of the seeded UPPS stories, `missing-end-after` and `end-mismatch` lacked an `end` line or had the wrong one. That is no longer a mistake. The first two now compile, and the other two were rewritten to hold an `end` line that is refused;
- `missing-end-when` was rewritten in the same way;
- `trait-unterminated` keeps its other mistake, a `flag` field.

The two seeded UPPS stories no longer hold the mistake their README names. They are left as they are, because UPPS's seeds are a record of a finished study.

**Lines taken out**: 8,584 in 471 Chord files, 318 in 114 pages of the website, and 2,485 in 377 test files and the playground. The website pages are the guide and the Fernhill tutorial. The plan named only the guide.

**Places the plan missed**: the code that writes and checks a claims file (`packages/chord/src/claims.ts`, `packages/branch-tester/src/claims/`), Chord Ava's two writers of new blocks (`PhraseSourceEdit.cs`, `OverrideSourceEdit.cs`), the Fernhill tutorial and the playground.

**A faulty rule in the script.** Its rule for a string in a list also changed the arguments of a call, such as `.replace('end after', 'end on')`. Four lines were damaged, and were mended by hand. The script also did not see `${BLOCK}end claims` inside a template, and took one blank line out with an `end` line that was written in the same string. All were mended by hand.

**Chord Ava's guard was narrowed and not removed.** The plan said it goes. It still has one thing to do: the compiler refuses a line that is only `end phrase`, so the editor does not write one.

**The Secret Letter** is out of its four suites. `adr-368-gerund-list` now reads three capability stories in its place, because nothing else in its list had two clauses to fold. `outline` reads the trees of a capability story and of Fernhill. Its test that a fork of ten lines has ten names is now a test that the lines of every fork have names that differ.

**Snapshots recorded again**: ten in `packages/chord/tests/__snapshots__`, where nothing but line and column numbers changed, and the lexer's recording, where nothing but `end` lines left. Both were checked by a comparison that ignores positions.

**A clause with nothing under it** is no longer a clause. `on the player taking` followed by `end on` was read as an empty clause, which did nothing in play. Nothing now tells it from a place, as in `on the table`, so it is refused.

**Tests corrected by hand**, by what was wrong with them:

| What | Where |
|---|---|
| Said that a missing `end` is an error; now says that the block ends where its indent does, or that the line is refused | `adr-320-threads`, `adr-327-phase1`, `adr-327-phase3`, `adr-378-passages-front-end`, `browser-classes`, `channel-record`, `character-declarations`, `claims`, `comments`, `define-sound-heard`, `opening-block`, `parser`, `parser-phase-b`, `person-identity`, `phrasebooks`, `state-machine`, `topics` in chord; `claim-fragment-gate` and `claim-lock` in branch-tester; `claim-command` in devkit |
| Pinned a line number | `ac3-cloak-sweep`, `action-block-guards`, `adr-359-d1-thing`, `adr-360-room-groups`, `analyzer-each-package`, `analyzer-phase-c`, `formatting`, `message-contract`, `noun-dispatch-acceptance`, `phrase-uses`, `trait-classification` in chord; `overrides` in devkit; `incomplete` in world-index; `narrative-coverage-numbers`, `narrative-endings` in scripts |
| Held Chord the script could not rewrite | `adr-366-vehicle-front-end`, `adr-368-gerund-list`, `adr-374-scope-senses`, `adr-375-sailing-front-end`, `adr-400-hearing-a-line-and-make-know`, `adr-421-who-speaks`, `counter`, `dynamic-channels`, `lexer-golden`, `media-sugar` in chord; `adr-320-phase8`, `adr-421-who-speaks`, `gh-1039-deflect-in-a-row`, `phrasebooks-runtime`, `topic-dispatch` in story-loader; `statements` and `synthetic-corpus` in world-index; `ImportTests`, `LanguageTabEditRealPathTests`, `PhraseListFileRealPathTests`, `PhraseSourceEditTests`, `PhraseWriteInPlaceRouteTests`, `WorldPhraseLocatorTests`, `WorldSourceEditTests` in Chord Ava |

The line numbers that come from a file were worked out from the old file and the new one, and not copied from what the failing test received.

**One test keeps the old syntax.** Chord Ava's test of an older Sharpee (5.8.3, from npm) opens a story, and that version needs its `end` lines. The story is written in the test, `LanguageTabRealPathTests.cs`.

**The fixture outside the repository.** PaneHost.Tests reads a story in David's Documents folder, `Sharpee Capability Fixture/capability-fixture.story`, which has one `end before` line. It was left as it is, and the suite ran on a converted copy. The line has to come out before the suite is run on the folder itself.

**The results**, beside Phase 1's:

| Floor | Phase 1 | Phase 3 |
|---|---|---|
| `test:ci` | 74 of 74 tasks | 74 of 74 |
| `test:scripts` | 201 tests | 234: 33 are the two suites of Phase 2 |
| The testing surface | 386 | 391: `outline` now reads two trees |
| PaneHost.Tests | 1,439 | 1,440. In the whole run 1,436 passed and four failed on old expectations; the four classes they are in were then corrected and run again, 94 of 94 |
| The Dungeo chain | 949 | 949 |
| The Dungeo units at seed 42 | 1,715 passed, 10 failed, 2 in error | the same |
| The eight test stories with a tree | pass | pass, and `tollhouse` with them |
| The finish line | 199 rows | 200: C38 is added |
| Derived rule tests that fail in the capability stories | 89 | 89 |

## 10. What Phase 4 changed

Made 2027-01-01, session 1946e9, on top of `586406015`.

**The compiled stories.** 396 files were compiled before and after, and 303 have no error both times. The IR differs in the article, in `proper`, which has left the lists of traits, and in the place of the traits that stood after it. `tollhouse` differs also by what was added to it. One seeded UPPS file with an error points at the same line, which now says `create a`.

**What the script changed**: 6,151 places in 416 Chord files, 224 in 86 pages of the website, and about 1,160 in 277 test files. `create the` became `create a`, `create an` or `create some`, `proper` came off with its article, and each bracketed list became a section.

**Plural things print "some" in a list.** `create the spectacles`, plural, printed "spectacles" and became `create some spectacles`, which prints "some spectacles". This is so in every story that has plural things. David was told of it before the cards below were recorded again (2027-01-01: "yes, fix them all").

**Cards recorded again**, with his word:

| Card | It said | It says |
|---|---|---|
| `47669kbt` of `e004-auction-lot-forty` | In the Gladstone bag you see spectacles. | In the Gladstone bag you see some spectacles. |
| `8jr309qn` of `e026-whale-road` | You can see limpets here | You can see some limpets here |
| `4qgi8psm` of `e026-whale-road` | You can see Ketil and crew here | You can see Ketil and the crew here |

**Work outside chord, story-loader and Chord Ava**, each with David's word on the day: an author's own `a` or `an` is carried to print (`if-domain`, `stdlib`, `lang-en-us`, and one field on `IdentityTrait` in `world-model`); EXAMINE's line for a thing with no description prints the thing's own article (`lang-en-us`); and `world-index` and `branch-tester` name a thing with "the" in their sentences, where they had copied the article of the `create` line.

**A fault in Chord Ava, made and mended in this phase.** The World tab finds a thing by its `create` line and skipped only `the`, so it could not add a word to a thing created with `a`.

**Faults in the script.** Its first version ran from one block into the next where a test joins strings with `+`, and damaged lines in test files. It was corrected, and the tests it had changed were made again from their committed versions. Files edited by hand were compared with a fresh conversion.

**Found and left.** INVENTORY gives an article to the first thing only: "a coin, brass key, lamp". `stdlib` does this on purpose (`packages/stdlib/src/actions/standard/inventory/inventory.ts:160`), and it did so before this phase.

**The results**, beside Phase 3's:

| Floor | Phase 3 | Phase 4 |
|---|---|---|
| `test:ci` | 74 of 74 tasks | 74 of 74 |
| `test:scripts` | 234 tests | 240 |
| PaneHost.Tests | 1,440 | 1,440, in six parts. 1,438 passed in the whole run, and the classes of the other two, corrected, 59 of 59 |
| The Dungeo chain | 949 | no failure |
| The Dungeo units at seed 42 | 1,715 passed, 10 failed, 2 in error | the same |
| The test stories with a tree | 9 pass | 9 pass |
| The finish line | 200 rows | 205 |
| Derived rule tests that fail in the capability stories | 89 | 89 |

### The persons whose printed article moves

**Created with `the`: "a" becomes "the", with the warning** (253 in 199 files)

| File | People |
|---|---|
| `branch-stories/familyzoo-v11/familyzoo-v11.story` | zookeeper |
| `branch-stories/familyzoo-v12/familyzoo-v12.story` | zookeeper |
| `branch-stories/familyzoo-v13/familyzoo-v13.story` | zookeeper |
| `branch-stories/familyzoo-v14/familyzoo-v14.story` | zookeeper |
| `branch-stories/familyzoo-v15/familyzoo-v15.story` | zookeeper |
| `branch-stories/familyzoo-v16/familyzoo-v16.story` | zookeeper, parrot |
| `branch-stories/familyzoo/familyzoo.story` | zookeeper, parrot |
| `branch-stories/ides-of-march/ides-of-march.story` | first hired man, boy player |
| `branch-stories/upps/seeded/room-03/TEST-003-B.story` | loader robot |
| `branch-stories/upps/seeded/room-03/TEST-003-C.story` | loader robot |
| `branch-stories/upps/seeded/room-03/TEST-003-D.story` | loader robot |
| `branch-stories/upps/seeded/room-03/TEST-003-E.story` | loader robot |
| `branch-stories/upps/seeded/room-03/TEST-003-F.story` | loader robot |
| `branch-stories/upps/seeded/room-03/TEST-003-G.story` | loader robot |
| `branch-stories/upps/seeded/room-03/TEST-003-H.story` | loader robot |
| `branch-stories/upps/seeded/room-03/TEST-003-I.story` | loader robot |
| `branch-stories/upps/seeded/room-03/TEST-003-J.story` | loader robot |
| `branch-stories/upps/seeded/room-03/TEST-003-K.story` | loader robot |
| `branch-stories/upps/seeded/room-03/TEST-003-L.story` | loader robot |
| `branch-stories/upps/seeded/room-03/TEST-003-M.story` | loader robot |
| `branch-stories/upps/seeded/room-03/TEST-003-N.story` | loader robot |
| `branch-stories/upps/seeded/room-03/TEST-003-O.story` | loader robot |
| `branch-stories/upps/seeded/room-03/TEST-003-P.story` | loader robot |
| `branch-stories/upps/seeded/room-03/TEST-003-Q.story` | loader robot |
| `branch-stories/upps/seeded/room-03/TEST-003-R.story` | loader robot |
| `branch-stories/upps/seeded/room-03/TEST-003-S.story` | loader robot |
| `branch-stories/upps/seeded/room-03/TEST-003-T.story` | loader robot |
| `branch-stories/upps/seeded/room-03/TEST-003-U.story` | loader robot |
| `branch-stories/upps/seeded/room-03/TEST-003-V.story` | loader robot |
| `branch-stories/upps/seeded/room-03/TEST-003-Z.story` | loader robot |
| `branch-stories/upps/seeded/room-04/TEST-004-A.story` | loader robot |
| `branch-stories/upps/seeded/room-04/TEST-004-B.story` | loader robot |
| `branch-stories/upps/seeded/room-04/TEST-004-C.story` | loader robot |
| `branch-stories/upps/seeded/room-04/TEST-004-D.story` | loader robot |
| `branch-stories/upps/seeded/room-04/TEST-004-E.story` | loader robot |
| `branch-stories/upps/seeded/room-04/TEST-004-F.story` | loader robot |
| `branch-stories/upps/seeded/room-04/TEST-004-G.story` | loader robot |
| `branch-stories/upps/seeded/room-04/TEST-004-H.story` | loader robot |
| `branch-stories/upps/seeded/room-04/TEST-004-I.story` | loader robot |
| `branch-stories/upps/seeded/room-04/TEST-004-J.story` | loader robot |
| `branch-stories/upps/seeded/room-04/TEST-004-K.story` | loader robot |
| `branch-stories/upps/seeded/room-04/TEST-004-L.story` | loader robot |
| `branch-stories/upps/seeded/room-04/TEST-004-M.story` | loader robot |
| `branch-stories/upps/seeded/room-04/TEST-004-N.story` | loader robot |
| `branch-stories/upps/seeded/room-04/TEST-004-O.story` | loader robot |
| `branch-stories/upps/seeded/room-04/TEST-004-P.story` | loader robot |
| `branch-stories/upps/seeded/room-04/TEST-004-Q.story` | loader robot |
| `branch-stories/upps/seeded/room-04/TEST-004-R.story` | loader robot |
| `branch-stories/upps/seeded/room-04/TEST-004-S.story` | loader robot |
| `branch-stories/upps/seeded/room-04/TEST-004-T.story` | loader robot |
| `branch-stories/upps/seeded/room-04/TEST-004-U.story` | loader robot |
| `branch-stories/upps/seeded/room-04/TEST-004-V.story` | loader robot |
| `branch-stories/upps/seeded/room-04/TEST-004-Z.story` | loader robot |
| `branch-stories/upps/seeded/room-05/TEST-005-A.story` | loader robot |
| `branch-stories/upps/seeded/room-05/TEST-005-B.story` | loader robot |
| `branch-stories/upps/seeded/room-05/TEST-005-C.story` | loader robot |
| `branch-stories/upps/seeded/room-05/TEST-005-D.story` | loader robot |
| `branch-stories/upps/seeded/room-05/TEST-005-E.story` | loader robot |
| `branch-stories/upps/seeded/room-05/TEST-005-F.story` | loader robot |
| `branch-stories/upps/seeded/room-05/TEST-005-G.story` | loader robot |
| `branch-stories/upps/seeded/room-05/TEST-005-H.story` | loader robot |
| `branch-stories/upps/seeded/room-05/TEST-005-I.story` | loader robot |
| `branch-stories/upps/seeded/room-05/TEST-005-J.story` | loader robot |
| `branch-stories/upps/seeded/room-05/TEST-005-K.story` | loader robot |
| `branch-stories/upps/seeded/room-05/TEST-005-L.story` | loader robot |
| `branch-stories/upps/seeded/room-05/TEST-005-M.story` | loader robot |
| `branch-stories/upps/seeded/room-05/TEST-005-N.story` | loader robot |
| `branch-stories/upps/seeded/room-05/TEST-005-O.story` | loader robot |
| `branch-stories/upps/seeded/room-05/TEST-005-P.story` | loader robot |
| `branch-stories/upps/seeded/room-05/TEST-005-Q.story` | loader robot |
| `branch-stories/upps/seeded/room-05/TEST-005-R.story` | loader robot |
| `branch-stories/upps/seeded/room-05/TEST-005-S.story` | loader robot |
| `branch-stories/upps/seeded/room-05/TEST-005-T.story` | loader robot |
| `branch-stories/upps/seeded/room-05/TEST-005-U.story` | loader robot |
| `branch-stories/upps/seeded/room-05/TEST-005-V.story` | loader robot |
| `branch-stories/upps/seeded/room-05/TEST-005-Z.story` | loader robot |
| `branch-stories/upps/seeded/room-06/TEST-006-A.story` | loader robot, pad master |
| `branch-stories/upps/seeded/room-06/TEST-006-B.story` | loader robot, pad master |
| `branch-stories/upps/seeded/room-06/TEST-006-C.story` | loader robot, pad master |
| `branch-stories/upps/seeded/room-06/TEST-006-D.story` | loader robot, pad master |
| `branch-stories/upps/seeded/room-06/TEST-006-E.story` | loader robot, pad master |
| `branch-stories/upps/seeded/room-06/TEST-006-F.story` | loader robot, pad master |
| `branch-stories/upps/seeded/room-06/TEST-006-G.story` | loader robot, pad master |
| `branch-stories/upps/seeded/room-06/TEST-006-H.story` | loader robot, pad master |
| `branch-stories/upps/seeded/room-06/TEST-006-I.story` | loader robot, pad master |
| `branch-stories/upps/seeded/room-06/TEST-006-J.story` | loader robot, pad master |
| `branch-stories/upps/seeded/room-06/TEST-006-K.story` | loader robot, pad master |
| `branch-stories/upps/seeded/room-06/TEST-006-L.story` | loader robot, pad master |
| `branch-stories/upps/seeded/room-06/TEST-006-M.story` | loader robot, pad master |
| `branch-stories/upps/seeded/room-06/TEST-006-N.story` | loader robot, pad master |
| `branch-stories/upps/seeded/room-06/TEST-006-O.story` | loader robot, pad master |
| `branch-stories/upps/seeded/room-06/TEST-006-P.story` | loader robot, pad master |
| `branch-stories/upps/seeded/room-06/TEST-006-Q.story` | loader robot, pad master |
| `branch-stories/upps/seeded/room-06/TEST-006-R.story` | loader robot, pad master |
| `branch-stories/upps/seeded/room-06/TEST-006-S.story` | loader robot, pad master |
| `branch-stories/upps/seeded/room-06/TEST-006-T.story` | loader robot, pad master |
| `branch-stories/upps/seeded/room-06/TEST-006-U.story` | loader robot, pad master |
| `branch-stories/upps/seeded/room-06/TEST-006-V.story` | loader robot, pad master |
| `branch-stories/upps/seeded/room-06/TEST-006-Z.story` | loader robot, pad master |
| `branch-stories/upps/upps.story` | loader robot, pad master |
| `branch-stories/wumpus/wumpus.story` | Hunter |
| `capability-stories/e001-surveyors-chest/e001-surveyors-chest.story` | museum clerk |
| `capability-stories/e003-desert-caravan-cache/e003-desert-caravan-cache.story` | factor |
| `capability-stories/e006-metal-detector-club/e006-metal-detector-club.story` | newcomer |
| `capability-stories/e007-dinner-at-harrow-lock/e007-dinner-at-harrow-lock.story` | pilot |
| `capability-stories/e008-the-understudy/e008-the-understudy.story` | prompter |
| `capability-stories/e010-snowbound-chess-club/e010-snowbound-chess-club.story` | arbiter |
| `capability-stories/e012-death-on-the-night-shift/e012-death-on-the-night-shift.story` | driver |
| `capability-stories/e014-the-false-door/e014-the-false-door.story` | stranger |
| `capability-stories/e016-archaeologists-cipher/e016-archaeologists-cipher.story` | draughtsman |
| `capability-stories/e017-feather-and-scale/regions/court.chord` | Devourer, recorder |
| `capability-stories/e017-feather-and-scale/regions/reeds.chord` | heron |
| `capability-stories/e017-feather-and-scale/regions/river.chord` | ferryman |
| `capability-stories/e017-feather-and-scale/regions/wrongs.chord` | clay servant |
| `capability-stories/e018-airless/e018-airless.story` | ship's voice |
| `capability-stories/e019-the-long-sleepers/e019-the-long-sleepers.story` | caretaker |
| `capability-stories/e019-the-long-sleepers/people/gardener.chord` | gardener machine |
| `capability-stories/e022-first-contact-kitchen/e022-first-contact-kitchen.story` | cook |
| `capability-stories/e023-doldrums/e023-doldrums.story` | men |
| `capability-stories/e024-chronometer/e024-chronometer.story` | assistant |
| `capability-stories/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.story` | Cape operator |
| `capability-stories/e026-whale-road/e026-whale-road.story` | rower, crew |
| `capability-stories/e027-cable-layer/e027-cable-layer.story` | junior electrician |
| `capability-stories/e027-cable-layer/wire.chord` | shore operator |
| `capability-stories/e028-last-tram-to-elm-street/e028-last-tram-to-elm-street.story` | crowd |
| `capability-stories/e029-bus-driver-strike/e029-bus-driver-strike.story` | radio |
| `capability-stories/e031-taxi-in-the-rain/e031-taxi-in-the-rain.story` | woman in green |
| `capability-stories/e032-metro-ghost-station/people/railway.chord` | controller |
| `capability-stories/e033-parade-day-gridlock/e033-parade-day-gridlock.story` | mayor, courier |
| `capability-stories/e034-the-borrowed-spell/e034-the-borrowed-spell.story` | tabby cat |
| `capability-stories/e035-hedge-witch-exam/e035-hedge-witch-exam.story` | beggar, magpie, nine stones, badger, gentleman |
| `capability-stories/e036-mirror-court/e036-mirror-court.story` | queen, echo keeper, ambassador |
| `capability-stories/e037-alchemists-tenement/e037-alchemists-tenement.story` | caretaker |
| `capability-stories/e038-the-weather-guild/e038-the-weather-guild.story` | journeyman, storm |
| `capability-stories/e039-clockmakers-bridge/e039-clockmakers-bridge.story` | boy, fitter |
| `capability-stories/e040-automaton-orchestra/e040-automaton-orchestra.story` | harpist |
| `capability-stories/e042-elevator-inspector/e042-elevator-inspector.story` | lift voice |
| `capability-stories/e053-snow-school/e053-snow-school.story` | older scholars, small ones |
| `capability-stories/e056-hospital-in-the-church/e056-hospital-in-the-church.story` | two diggers, nurse |
| `capability-stories/e059-ice-road-sled/e059-ice-road-sled.story` | dogs' keeper, driver |
| `capability-stories/e068-breadfruit-and-radio/e068-breadfruit-and-radio.story` | announcer |
| `capability-stories/e072-ghost-of-the-galleon/e072-ghost-of-the-galleon.story` | diver |
| `packages/branch-tester/tests/fixtures/derived/counterpart.story` | grocer |
| `packages/branch-tester/tests/fixtures/derived/phrase-ladder.story` | clerk |
| `packages/branch-tester/tests/fixtures/derived/physical-state.story` | porter |
| `packages/branch-tester/tests/fixtures/derived/reach-nouns.story` | clerk, guard, ghost |
| `packages/branch-tester/tests/fixtures/derived/reach.story` | cook |
| `packages/branch-tester/tests/fixtures/state-pins/state-pins.story` | first partner |
| `packages/chord/tests/fixtures/drawing-room.story` | detective |
| `packages/chord/tests/fixtures/gatehouse.story` | ogre, keeper |
| `packages/chord/tests/fixtures/gates/unknown-classifier.story` | guard |
| `packages/chord/tests/fixtures/lexer-golden/alterations-counters.story` | orc, keeper |
| `packages/chord/tests/fixtures/lexer-golden/browser-classes-surface.story` | gilder |
| `packages/chord/tests/fixtures/lexer-golden/chord-4-2-0-surface.story` | guards |
| `packages/chord/tests/fixtures/lexer-golden/presence-and-chapters-surface.story` | wandering mercenaries, wizard |
| `packages/chord/tests/fixtures/npc-behaviors.story` | ogre, keeper, moth, slug, rat |
| `packages/chord/tests/fixtures/owner-dispatch.story` | pawnbroker |
| `packages/chord/tests/fixtures/topic-basic.story` | porter |
| `packages/chord/tests/fixtures/topic-vignette.story` | gamekeeper |
| `packages/chord/tests/fixtures/use-combat.story` | troll |
| `packages/chord/tests/fixtures/zoo-phase-c.story` | zookeeper, parrot |
| `packages/chord/tests/fixtures/zoo-timeline.story` | parrot |
| `packages/devkit/tests/fixtures/adr-276-composite.story` | orc |
| `stories/character-acceptance/chord/b1-no-principle.story` | Witness |
| `stories/character-acceptance/chord/b1-no-temperament.story` | Witness |
| `stories/character-acceptance/chord/b3-conscience.story` | Steward |
| `stories/character-acceptance/chord/character-acceptance.story` | Witness |
| `stories/friendly-zoo/zoo.story` | zookeeper, parrot |
| `test-stories/drawing-room/drawing-room.story` | detective |
| `test-stories/guardroom/guardroom.story` | skeleton, sentry, page |
| `test-stories/lodge/lodge.story` | warden |
| `test-stories/orchard/orchard.story` | keeper |
| `test-stories/orchard/seeded/orchard-T.story` | keeper |
| `test-stories/orchard/seeded/orchard-U.story` | keeper |
| `test-stories/orchard/seeded/orchard-Z.story` | keeper |
| `test-stories/quay/quay.story` | keeper |
| `test-stories/quay/seeded/quay-clock.story` | keeper |
| `test-stories/quay/seeded/quay-empty.story` | keeper |
| `test-stories/quay/seeded/quay-no-banner.story` | keeper |
| `test-stories/quay/seeded/quay-no-look.story` | keeper |
| `test-stories/quay/seeded/quay-no-prologue.story` | keeper |
| `test-stories/quay/seeded/quay-prologue-cycling.story` | keeper |
| `test-stories/quay/seeded/quay-prologue-literal.story` | keeper |
| `test-stories/quay/seeded/quay-prologue-paragraphs.story` | keeper |
| `test-stories/quay/seeded/quay-prologue-verse.story` | keeper |
| `test-stories/quay/seeded/quay-reordered.story` | keeper |
| `test-stories/quay/seeded/quay-verse-turn.story` | keeper |
| `test-stories/signwriter/seeded/signwriter-block-platform.story` | signwriter |
| `test-stories/signwriter/seeded/signwriter-block-prefix.story` | signwriter |
| `test-stories/signwriter/seeded/signwriter-block-repeat.story` | signwriter |
| `test-stories/signwriter/seeded/signwriter-block-spelling.story` | signwriter |
| `test-stories/signwriter/seeded/signwriter-description-marker.story` | signwriter |
| `test-stories/signwriter/seeded/signwriter-full-class.story` | signwriter |
| `test-stories/signwriter/seeded/signwriter-present-marker.story` | signwriter |
| `test-stories/signwriter/seeded/signwriter-prose-bracket.story` | signwriter |
| `test-stories/signwriter/seeded/signwriter-second-block.story` | signwriter |
| `test-stories/signwriter/seeded/signwriter-unregistered.story` | signwriter |
| `test-stories/signwriter/signwriter.story` | signwriter |
| `test-stories/tollhouse/tollhouse.story` | carter |

**Created with no article: the article goes** (143 in 141 files)

| File | People |
|---|---|
| `branch-stories/familyzoo-v01/familyzoo-v01.story` | Alex |
| `branch-stories/familyzoo-v02/familyzoo-v02.story` | Alex |
| `branch-stories/familyzoo-v03/familyzoo-v03.story` | Alex |
| `branch-stories/familyzoo-v04/familyzoo-v04.story` | Alex |
| `branch-stories/familyzoo-v05/familyzoo-v05.story` | Alex |
| `branch-stories/familyzoo-v06/familyzoo-v06.story` | Alex |
| `branch-stories/familyzoo-v07/familyzoo-v07.story` | Alex |
| `branch-stories/familyzoo-v08/familyzoo-v08.story` | Alex |
| `branch-stories/familyzoo-v09/familyzoo-v09.story` | Alex |
| `branch-stories/familyzoo-v10/familyzoo-v10.story` | Alex |
| `branch-stories/familyzoo-v11/familyzoo-v11.story` | Alex |
| `branch-stories/familyzoo-v12/familyzoo-v12.story` | Alex |
| `branch-stories/familyzoo-v13/familyzoo-v13.story` | Alex |
| `branch-stories/familyzoo-v14/familyzoo-v14.story` | Alex |
| `branch-stories/familyzoo-v15/familyzoo-v15.story` | Alex |
| `branch-stories/familyzoo-v16/familyzoo-v16.story` | Alex |
| `branch-stories/familyzoo/familyzoo.story` | Alex |
| `branch-stories/fernhill/fernhill.story` | Wren |
| `branch-stories/ides-of-march/ides-of-march.story` | Nick Bray |
| `packages/branch-tester/tests/fixtures/claims/claim-bits-fixture.story` | Nobody |
| `packages/branch-tester/tests/fixtures/claims/counter-fixture.story` | Nobody |
| `packages/branch-tester/tests/fixtures/claims/inert-line-fixture.story` | Nobody |
| `packages/branch-tester/tests/fixtures/claims/outside-set-fixture.story` | Nobody |
| `packages/branch-tester/tests/fixtures/derived/counterpart.story` | Courier |
| `packages/branch-tester/tests/fixtures/derived/physical-state.story` | Courier |
| `packages/branch-tester/tests/fixtures/derived/platform-words.story` | Keeper |
| `packages/branch-tester/tests/fixtures/lens-fixture/lens-fixture.story` | Nobody |
| `packages/chord/tests/fixtures/ac5-random.story` | Alex |
| `packages/chord/tests/fixtures/cloak.story` | Alex |
| `packages/chord/tests/fixtures/comments-golden.story` | Alex |
| `packages/chord/tests/fixtures/compass.story` | Alex |
| `packages/chord/tests/fixtures/death.story` | Alex |
| `packages/chord/tests/fixtures/door-basic.story` | Alex |
| `packages/chord/tests/fixtures/door-redundant.story` | Alex |
| `packages/chord/tests/fixtures/door-vignette.story` | Alex |
| `packages/chord/tests/fixtures/drawbridge.story` | Alex |
| `packages/chord/tests/fixtures/each-compile.story` | Alex |
| `packages/chord/tests/fixtures/each-iteration.story` | Alex |
| `packages/chord/tests/fixtures/each-package.story` | Alex |
| `packages/chord/tests/fixtures/emit-payload.story` | Alex |
| `packages/chord/tests/fixtures/gatehouse.story` | Alex |
| `packages/chord/tests/fixtures/gates/action-refusal-misplaced.story` | Alex |
| `packages/chord/tests/fixtures/gates/ambiguous-ref.story` | Alex |
| `packages/chord/tests/fixtures/gates/boolean-state.story` | Alex |
| `packages/chord/tests/fixtures/gates/duplicate-clause.story` | Alex |
| `packages/chord/tests/fixtures/gates/flag-entity.story` | Alex |
| `packages/chord/tests/fixtures/gates/irreversible-state.story` | Alex |
| `packages/chord/tests/fixtures/gates/is-word-readers.story` | Alex |
| `packages/chord/tests/fixtures/gates/match-outside-each.story` | Alex |
| `packages/chord/tests/fixtures/gates/missing-phrase.story` | Alex |
| `packages/chord/tests/fixtures/gates/negated-requirement.story` | Alex |
| `packages/chord/tests/fixtures/gates/negated-state.story` | Alex |
| `packages/chord/tests/fixtures/gates/noun-dispatch.story` | Alex |
| `packages/chord/tests/fixtures/gates/phrase-in-phrase.story` | Alex |
| `packages/chord/tests/fixtures/gates/quantifier-closed.story` | Alex |
| `packages/chord/tests/fixtures/gates/refusal-after-mutation.story` | Alex |
| `packages/chord/tests/fixtures/gates/repeats-standard-grammar.story` | Alex |
| `packages/chord/tests/fixtures/gates/shadow-state.story` | Alex |
| `packages/chord/tests/fixtures/gates/slot-identity-test.story` | Alex |
| `packages/chord/tests/fixtures/gates/state-collision.story` | Alex |
| `packages/chord/tests/fixtures/gates/trait-name-taken.story` | Alex |
| `packages/chord/tests/fixtures/gates/unbound-marker.story` | Alex |
| `packages/chord/tests/fixtures/gates/undeclared-state.story` | Alex |
| `packages/chord/tests/fixtures/gates/unknown-classifier.story` | Alex |
| `packages/chord/tests/fixtures/gates/unknown-value.story` | Alex |
| `packages/chord/tests/fixtures/lexer-golden/alterations-counters.story` | Alex |
| `packages/chord/tests/fixtures/lexer-golden/chord-4-0-3-surface.story` | Alex |
| `packages/chord/tests/fixtures/lexer-golden/chord-4-surface.story` | Alex |
| `packages/chord/tests/fixtures/lexer-golden/conversation-surface.story` | Alex |
| `packages/chord/tests/fixtures/lexer-golden/folds-surface.story` | Alex |
| `packages/chord/tests/fixtures/lexer-golden/presence-and-chapters-surface.story` | Alex |
| `packages/chord/tests/fixtures/lexer-golden/regions-surface.story` | Alex |
| `packages/chord/tests/fixtures/lexer-golden/story-core.story` | Alex |
| `packages/chord/tests/fixtures/malformed/action-bad-refusal.story` | Alex |
| `packages/chord/tests/fixtures/malformed/end-mismatch.story` | Alex |
| `packages/chord/tests/fixtures/malformed/every-bad-header.story` | Alex |
| `packages/chord/tests/fixtures/malformed/missing-end-after.story` | Alex |
| `packages/chord/tests/fixtures/malformed/missing-end-when.story` | Alex |
| `packages/chord/tests/fixtures/malformed/sequence-bad-step.story` | Alex |
| `packages/chord/tests/fixtures/malformed/trait-unterminated.story` | Alex |
| `packages/chord/tests/fixtures/malformed/unknown-statement.story` | Alex |
| `packages/chord/tests/fixtures/malformed/unterminated-string.story` | Alex |
| `packages/chord/tests/fixtures/maze-sixteen.story` | Alex |
| `packages/chord/tests/fixtures/media-sugar.story` | Alex |
| `packages/chord/tests/fixtures/npc-behaviors.story` | Alex |
| `packages/chord/tests/fixtures/owner-dispatch.story` | Alex |
| `packages/chord/tests/fixtures/region-forest.story` | Alex |
| `packages/chord/tests/fixtures/region-nesting.story` | Alex |
| `packages/chord/tests/fixtures/topic-basic.story` | Alex |
| `packages/chord/tests/fixtures/topic-vignette.story` | Alex |
| `packages/chord/tests/fixtures/trait-classification.story` | Alex |
| `packages/chord/tests/fixtures/traits-basic.story` | Alex |
| `packages/chord/tests/fixtures/use-combat.story` | Alex |
| `packages/chord/tests/fixtures/zoo-actions.story` | Alex |
| `packages/chord/tests/fixtures/zoo-phase-c.story` | Alex |
| `packages/chord/tests/fixtures/zoo-timeline.story` | Alex, Sam the zookeeper |
| `packages/devkit/tests/fixtures/adr-276-composite.story` | Alex |
| `packages/devkit/tests/fixtures/claims-tier/claims-tier.story` | Nobody |
| `packages/devkit/tests/fixtures/import-basic/harbor.story` | Alex |
| `packages/platform-browser/tests/fixtures/capture-parity.story` | Alex |
| `packages/platform-browser/tests/visual/fixtures/slot-visibility.story` | Alex |
| `packages/story-loader/tests/fixtures/snippet-gate.story` | Alex |
| `scripts/__tests__/fixtures/check-chord-snippets/edition/snippet-harness/world.story` | Mab |
| `scripts/__tests__/fixtures/check-chord-snippets/snapshots/chapter-01/fixture.story` | Mab |
| `stories/character-acceptance/chord/b1-no-principle.story` | Alex |
| `stories/character-acceptance/chord/b1-no-temperament.story` | Alex |
| `stories/character-acceptance/chord/b3-conscience.story` | Alex |
| `stories/character-acceptance/chord/character-acceptance.story` | Alex |
| `stories/character-acceptance/chord/p10-threads.story` | Alex |
| `stories/character-acceptance/chord/phase8-scenes.story` | Alex |
| `stories/cloak-of-darkness/cloak.story` | Alex |
| `stories/counter-demo/counter-demo.story` | Alex |
| `stories/eating-removal-test/eating-removal-test.story` | Alex |
| `stories/expanses/expanses.story` | Alex |
| `stories/friendly-zoo/zoo.story` | Alex |
| `stories/grammar-alterations/grammar-alterations.story` | Alex |
| `stories/hunger-demo/hunger-demo.story` | Alex |
| `stories/nautical/nautical.story` | Alex |
| `stories/presence-test/presence-test.story` | Alex |
| `stories/sailing/sailing.story` | Alex |
| `stories/thealderman/chord/thealderman.story` | Alex |
| `stories/trait-classification-test/trait-classification-test.story` | Alex |
| `stories/trait-field-test/trait-field-test.story` | Alex |
| `stories/vehicles/vehicles.story` | Alex |
| `test-stories/bazaar/bazaar.story` | Pell |
| `test-stories/ferry/ferry.story` | Marsh |
| `test-stories/guardroom/guardroom.story` | Alex |
| `test-stories/lodge/lodge.story` | Wren |
| `test-stories/orchard/orchard.story` | Ash |
| `test-stories/orchard/seeded/orchard-T.story` | Ash |
| `test-stories/orchard/seeded/orchard-U.story` | Ash |
| `test-stories/orchard/seeded/orchard-Z.story` | Ash |
| `test-stories/refectory/refectory.story` | Wren |
| `test-stories/scullery/scullery.story` | Wren |
| `test-stories/stationer/stationer.story` | Alex |
| `test-stories/typesetter/seeded/broken-and-error/typesetter.story` | Alex |
| `test-stories/typesetter/seeded/not-imported/typesetter.story` | Alex |
| `test-stories/typesetter/seeded/two-broken/typesetter.story` | Alex |
| `test-stories/typesetter/seeded/typed-in-story/typesetter.story` | Alex |
| `test-stories/typesetter/typesetter.story` | Alex |
| `tools/explorer-probe/fixtures/declared-state-fixture/declared-state-fixture.story` | Old Tom, Nobody |

## 11. What Phase 5 changed

Made 2027-01-01, sessions 708678 and de647a, on top of `7288614ca`.

**What the script changed**: 1,395 lines in 196 Chord files, 36 in 18 test files and 16 in 10 pages of the website. It left 33 places for a person. The files finished by hand are in `by-hand.md`, found by running the script on the committed files and comparing.

**A refusal written below a change.** The script moves such a line up into a clause of its own, where it is asked first. A count of the committed files found none in a story that is not a planted mistake.

**What two people now say.** David was told of both. Orrin in `e001-surveyors-chest`, once he is smoking, and Old Benny in `e012-death-on-the-night-shift`, once he is sorted, give the platform's line for SHOW.

**Changes in play**, each told to David on the day:

- A refusal uses up a clause marked `, once`.
- An action's reasons are asked in the order they are written.
- A `while` in an action that reads a slot the command left empty does not hold, where `must` refused.
- An action's clause headed `the player` does not answer for another character.
- A topic row that refuses is counted, as a clause is ("yes to both").

**Moved forward**: a topic row's `while` (change 26, Phase 11), because 117 old lines stood in topic rows; and a thing's own `after` clause as its answer to a story verb (Phase 7).

**The IR** loses the condition kind `satisfies`, which only `must be any` wrote.

**What `test:scripts` showed.** The generator of the book's appendices named two grammar rules that are gone. Three tests pinned line numbers of `orchard.story`, which moved by six.

**Found and filed**: the compiler ignores the rest of a line after a phrase's first `with` value (issue 1104), and walking at a closed door counts its opening clauses (issue 1105).

**The results**, beside Phase 4's:

| Floor | Phase 4 | Phase 5 |
|---|---|---|
| `test:ci` | 74 of 74 tasks | 73 of 74 in the whole run. In the other, channel-service, one test ran past its time limit while six packages were tested at once. Run alone, 143 of 143 |
| `test:scripts` | 240 tests | 248 |
| PaneHost.Tests | 1,440 | all pass, in five parts |
| The Dungeo chain | no failure | no failure |
| The Dungeo units at seed 42 | 1,715 passed, 10 failed, 2 in error | the same, and the same tests |
| The test stories with a tree | 9 pass | 10 pass |
| The finish line | 205 rows | 206 |
| Derived rule tests that fail in the capability stories | 89 | 89 |

## 12. What Phase 6 changed

Made 2027-01-01, session 609358, on top of `fa9d81468`.

**What the script changed**: 280 lines in 80 Chord files, 27 in 16 test files and 8 in 5 pages of the website. It left 41 places for a person, all of them in tests.

**Section 3 was wrong on change 9.** It says `refuse without` already reached the player. It did only where the grammar also accepts the bare verb. For any other action the parser asked first, and the story's line was never printed.

**How it is built.** A parse error names the action that came closest and says whether the input named nothing. The engine looks for that action's own line in its metadata, beside `notFoundMessage`, before it uses the platform's. `packages/lang-en-us` and its message contract did not change.

**The IR.** An action's `refusals` and `otherwise` are replaced by `defaultResponses`. 398 files were compiled before and after. Outside those fields, three differ, all fixtures written to test the old forms.

**The lines that move in play.** Each verb of 52 stories was typed alone and with ME, in the old build and the new one, at seed 42. 17 replies differ. Each is a verb typed alone that now gets the story's own line in place of the platform's question.

| Story | Commands |
|---|---|
| Family Zoo, v13 to v16 and the full story; `stories/friendly-zoo` | PET, FEED |
| Wumpus | SHOOT |
| The Alderman | ACCUSE |
| `stories/nautical` | SAIL |
| `capability-stories/e016-archaeologists-cipher` | FILL |
| `test-stories/stationer` | STAMP |

David was told that some story lines would change because of this before he gave his go.

**Readings taken**

- `nothing named` is asked before the action's own clauses, so a verb typed alone gets the same line whether or not the grammar accepts it bare.
- `out of reach` is about the first thing. A second thing out of reach keeps the platform's line, which names it.
- A bare verb that the grammar accepts is a whole command. Its `nothing named` line is printed, and the next input is not taken as the answer. `refuse without` was the same.
- `out of reach` is said only where the action has `the <slot> must be reachable`. Without that line nothing is out of reach, and the compiler does not warn.

**The results**, beside Phase 5's:

| Floor | Phase 5 | Phase 6 |
|---|---|---|
| `test:ci` | 73 of 74 tasks, and the other alone | 74 of 74 |
| `test:scripts` | 248 tests | 253 |
| The testing surface | not run | 391 |
| PaneHost.Tests | 1,446, in five parts | 1,446, in five parts |
| The Dungeo chain | 949 passed | 949 passed |
| The Dungeo units at seed 42 | 1,715 passed, 10 failed, 2 in error | the same, and the same tests |
| The test stories with a tree | 10 pass | 10 pass |
| The finish line | 206 rows, 13,175 cards | 207 rows, 13,183 cards |
| Derived rule tests that fail in the capability stories | 89 | 89 |

## 13. What Phase 7 changed

Made 2027-01-01, session 609358, on top of `974f6e845`. The order of asking was tested on paper first, in `paper-test-phase-7.md`.

**What the script changed**: 443 lines in 113 Chord files, 6 in 5 test files and 8 in 4 pages of the website. It left 27 places for a person: 8 clauses in stories, and tests. The platform's own grammar file is one of the Chord files.

**The IR.** All 398 files were compiled before and after. In the stories, the eight clauses named in `by-hand.md` gain the person who is asked. Clauses that name both things gain `ownerPlace`. Nothing else differs. The field `role` and the binding of that name are gone.

**Who answers a story's own verb**, in order: the action's clauses, its topic rows, the things named or the room when none is, the traits of each, the one who acts, and `no answer` when none of them did.

**Readings taken**

- A clause that names one thing answers when its owner is the first thing named. A second thing, or a tool, answers by a clause that names both. This is what R25 says of a clause with one thing, and it settles fault 240. Scenario 13 of the paper test stays: a clause about the first thing alone also answers a command with two.
- A platform verb's clause that names both is for the two in their places: `putting anything on the tray` does not answer PUT TRAY ON LEDGE. A joining word the verb does not take is refused.
- `nothing named` is said only when neither the room nor the one who acts answers.
- An action's own clause answers on a topic that none of its rows lists. Before, only the refusal was printed.
- Ids, and the labels of derived tests, keep the underscore: `on asking_for`.

**Left as they are**

- `<verb> all` asks nobody (issue 1110). Its reply is blank when the `no answer` text names the thing.
- A machine's trigger on a thing does not fire when the thing is in a list (issue 1110).
- Each thing of a list has its name on a line of its own, where TAKE puts both on one line.

**Outside the four packages**, each asked first but the last: `tools/repokit` reads an act of two words, and `packages/parser-en-us/grammar/standard-en-us.story` is converted. `scripts/generate-chord-appendices.cjs` reads one too.

**The results**, beside Phase 6's:

| Floor | Phase 6 | Phase 7 |
|---|---|---|
| `test:ci` | 74 of 74 | 74 of 74 |
| `test:scripts` | 253 tests | 258 |
| The testing surface | 391 | 391 |
| PaneHost.Tests | 1,446 | 1,446, in six parts |
| The Dungeo chain | 949 passed | 949 passed |
| The Dungeo units at seed 42 | 1,715 passed, 10 failed, 2 in error | the same, and the same tests |
| The test stories with a tree | 10 pass | 10 pass |
| The finish line | 207 rows, 13,183 cards | 213 rows, 13,202 cards |
| Derived rule tests that fail in the capability stories | 89 | 89 |

## 14. What Phase 8 changed

Made 2027-01-02, session 5aa1ed. Changes 11, 12, 13, 14, 16 and 39, as `forms-phase-8.md` says.

**Rewritten by the script.** `trait-states` gave 81 traits' lines a name: 66 in 43 Chord files, 11 in 8 test files and 4 on 4 pages of the website. `surfaces`, which asks the compiler, changed 156 conditions in 21 files from `in` to `on`. By hand: the typesetter's roller, in five copies, and the traits in tests written as one-line strings.

**The same meaning.** The 398 files were compiled with the compiler of `abdb13211` and with this one, and the new groups were put back into the old list for the comparison. No story differs. Three fixtures do: two held a form that is now allowed (`negated-state`, `state-collision`), and one that never compiled reports another error.

**Found while building, and mended**

- An undo did not put a machine back, because its state was in the plugin. It is in the world now, and so are its first state and a save.
- A review by `mutation-verification` found nine faults, each now with a test. The worst compiled and then did nothing: a chapter that waits for a named group never began, and a dial's clause could name a word that is not on the dial.
- `tools/explorer-probe` read the old list and would have reported every story clean.

**Readings taken**

- A bare word that one named group has is compiled as that group, so `the clerk is silent` and `the clerk's honesty is silent` are one test.
- A thing known only in play (`the match`, a slot, an open condition's `it`) may not be asked or changed by a bare word that any thing has in two groups. The author names the group.
- `its <group>` in a trait needs the group on every thing that carries the trait.
- A thing that is neither a surface nor a container keeps `is in`.
- Where a thing and a machine have one name, a condition means the thing. A pin may write `machine <name> is <state>`.
- A group may not be called `location`, `state`, `states`, `mood`, `landing`, `sails`, `wind` or `visibility`.
- After a restore into an edited story, a group the save has no value for starts in its first state.

**Outside the packages first named**: `packages/transcript-tester` reads a pin, and David agreed to it on 2027-01-02. `tools/explorer-probe` was changed without asking.

**The results**, beside Phase 7's:

| Floor | Phase 7 | Phase 8 |
|---|---|---|
| `test:ci` | 74 of 74 | 74 of 74. One run beside other suites had a timeout in channel-service's search of the repository; it passes alone |
| `test:scripts` | 258 tests | 263 |
| The testing surface | 391 | 391 |
| PaneHost.Tests | 1,446 | 1,446, in five parts. 1,445 passed in the whole run. The other reads the story in David's Documents folder, and its class passes on a converted copy, as in Phase 3 |
| The Dungeo chain | 949 passed | 949 passed |
| The Dungeo units at seed 42 | 1,715 passed, 10 failed, 2 in error | the same, and the same failing lines |
| The test stories with a tree | 10 pass | 11 pass |
| The finish line | 213 rows, 13,202 cards | 221 rows, 13,232 cards |
| Derived rule tests that fail in the capability stories | 89 | 102 |

**The derived rule tests.** Three that failed now pass. Sixteen that fail were skipped before: 13 are a machine's transition, which can now be arranged, and 3 are a refusal in `e029-bus-driver-strike` that reads a state called `gone`. They were not looked into one by one.

## 15. What Phase 9 changed

Made 2027-01-02, session 8d12fd. Changes 15, 17 and 18, as `forms-phase-9.md` says, with David's 1a and 2a and his later "Yes, a".

**Rewritten by the script.** `second-with` joined 14 `phrase` lines' values with `and` in 8 files. Claude changed a fifteenth, in `fish-market`, by hand.

**The same meaning.** 395 files were compiled with the compiler of `5e4c82e0a` and with this one. The stages' lengths and the lists of values were left out of the comparison. 393 are the same. The other two are fixtures that held a marker the old compiler refused and this one reads as a value.

**Found while building, and mended**

- A review by `mutation-verification` found eleven faults in the phase's own work, each now with a test or a compile error. The worst printed the word "variants" when a thing with two `entered` texts arrived.
- The engine holds one presence line for each thing, so a thing's several `present` texts are one entry that picks its words when it is read.
- A thing's several texts of one name are said under one message, `<thing>.<name>`, so a pin and a derived rule test find them by name.

**Readings taken**

- A description is one text. `or` and a strategy are refused in one (`analysis.description-variants`).
- A number cannot be written in words in a `detail`, a `room name` or a blocked way's line (`analysis.number-words-here`). Those places take plain characters.
- An `override message` may not name a value of the story (`analysis.override-value`). It prints what the platform gives it.
- A trait's text that names its carrier's own field may be said only of a carrier (`analysis.trait-text-elsewhere`).
- The header's `prologue` and `description` may not name a phrase with a value in it.
- When no text of a name holds and the story has none, `phrase` prints nothing, and `refuse` still refuses.

**Of issue 1069**, a trait's counter can be read through `its`, and a field nobody declares is a compile error. Setting a counter through `its`, and a field read inside `define condition`, stay with the issue.

**The results**, beside Phase 8's:

| Floor | Phase 8 | Phase 9 |
|---|---|---|
| `test:ci` | 74 of 74 | 74 of 74 |
| `test:scripts` | 263 | 264 |
| The testing surface | 391 | 391 |
| PaneHost.Tests | 1,446 | 1,445 of 1,446, in four parts on a toolchain staged from this tree; the one that fails reads the story in David's Documents folder, as in Phase 8 |
| The Dungeo chain | 949 passed | 949 passed |
| The Dungeo units at seed 42 | 1,715 passed, 10 failed, 2 in error | the same, and the same failing lines |
| The test stories with a tree | 11 pass | 12 pass |
| The finish line | 221 rows, 13,232 cards | 226 rows, 13,259 cards |
| Derived rule tests that fail in the capability stories | 102 | 102 |

## 16. What Phase 10 changed

Made 2027-01-02, session 8d12fd. Changes 19 to 22, as `forms-phase-10.md` says, with David's "b": `packages/character` is not changed, and issue 1114 holds what that leaves.

**Rewritten by hand.** Two `otherwise` rows: the bucket in `stories/vehicles` and the diving bell in `e072`. The same row in four test files and one guide page.

**The same meaning.** 400 files were compiled with Phase 9's compiler and this one. The two stories above, one fixture with the same bucket, and `tram-yard` differ. The other 396 do not.

**Change 20 is not built as section 3 said.** A computed exit holds one door for a direction, and two lines may need two. The story tells `TraversalBehavior` which line is the way (`exit.line.<room>.<way>`), and its door, sound and admittance come with it. Nothing about it is saved.

**Found while building, and mended**

- The text of an arrival came before the platform's own line. It now goes after everything else the move prints.
- A review by `mutation-verification` made seven findings. Six are mended, each with a test. Two lines to one room did not load or used the wrong door on the way back. Two rooms that make one way back led to the wrong one. A save from before a second line was added had no way back. Two passages that begin with the same words took each other's. The seventh is the last reading below.
- The player's own `after the player entering` did not run when they drove in. It does now. When `move` moves the vehicle they are in, it still does not (issue 1115).

**Readings taken**

- Where several lines of other rooms make one way back, the first that holds is the way. Where none of them has a `while`, it is as it was.
- A way out of a vehicle, `to outside`, stays one line for each direction.
- A way back through a door needs the door named when the far room writes its own line, as before.
- A clause that moves the vehicle on does not stop the room's own arrival clause. It runs next, once for that arrival.

**Lines that may move in a story.** A wandering person and `a random adjacent room` no longer use an exit whose `while` does not hold. No card of the 52 stories moved.

**The results**, beside Phase 9's:

| Floor | Phase 9 | Phase 10 |
|---|---|---|
| `test:ci` | 74 of 74 | 74 of 74 |
| `test:scripts` | 264 | 264 |
| The testing surface | 391 | 391 |
| PaneHost.Tests | 1,445 of 1,446 | 1,445 of 1,446, and the same one fails |
| The Dungeo chain | 949 passed | 949 passed |
| The Dungeo units at seed 42 | 1,715 passed, 10 failed, 2 in error | the same, and the same failing lines |
| The test stories with a tree | 12 pass | 12 pass |
| The finish line | 226 rows, 13,259 cards | 233 rows, 13,287 cards |
| Derived rule tests that fail in the capability stories | 102 | 102 |

## 17. What Phase 11 changed

Made 2027-01-02, session 8d12fd. Changes 23 to 29 and issue 1085, as `forms-phase-11.md` says, with David's "a,a".

**The same meaning.** 400 files were compiled with Phase 10's compiler and this one. Apart from the clauses on asking and telling, and the list of clause names they stand in, 399 are the same. The other is a fixture that lost one phrase. 49 bodies that were a clause are now a `no answer:`, word for word.

**What the player reads that was different**

- ASK names the subject. Two transcripts of `character-acceptance` claimed the old words, and claim "about the secret" now. A card of UPPS that claims the line is not said has the new words.
- TELL gets the person's own line, for the 41 people whose clause became `no answer:`.
- A first question no topic covers gets the greeting and then an answer.
- `after the player asking …` runs after every answer. In `e023` Tolly's nerves restart when a topic answers, so one line of play moved by four turns. One waiting turn of that test tree became a question to him, and its claims are the same.

No Dungeo line moved.

**Found while building, and mended**

- A person with a greeting, an exchange or a tale and no line such as `mood` compiled and did not load (issue 768). The story David approved was one.
- A review by `mutation-verification` made six findings, and all are mended, each with a test. The answer to an open question, and a tale, were chosen again after the command had changed the world, so both could answer, or a beat could be spent unseen. An `after` clause and a `no answer:` changed things before the greeting or beat was said. `asked once` under `no answer:` failed in play. A person's own `on asking` did not run once they had topics. Of two questions in one body, a different one stayed open on a person's own turn.

**Readings taken**

- From a clause, a question ends any talk either of the two is having with somebody else.
- `no answer:` says every `phrase` line that applies, as the clauses it takes the place of did. A topic row says one.
- `no answer:` is a line of the person's like any other, so a manner beat may come before it.
- A book's own clause is asked as before, when its table has no row.

**Left for later**

- A first greeting is said again on each question while the player is talking with somebody else (issue 1116). It was so before.
- `{the topic}` in an author's own line compiles and prints the wrong words (issue 1117).

**The tests `sharpee test` derives.** They type TELL for a `told about` row, and ask about a word no row has for a `no answer:` (David, 2027-01-02: "yes, fix both packages and close the phase"; `packages/world-index` and `packages/branch-tester`). Of those for `no answer:` in the capability stories, 39 pass, 7 are skipped as other rules of their kind are, and 2 fail: Boz in `e020` and Sal in `e031` are not in the player's room when they are asked.

**The results**, beside Phase 10's:

| Floor | Phase 10 | Phase 11 |
|---|---|---|
| `test:ci` | 74 of 74 | 74 of 74 |
| `test:scripts` | 264 | 270 |
| The testing surface | 391 | 391 |
| PaneHost.Tests | 1,445 of 1,446 | 1,445 of 1,446, and the same one fails |
| The Dungeo chain | 949 passed | 949 passed |
| The Dungeo units at seed 42 | 1,715 passed, 10 failed, 2 in error | the same, and the same failing lines |
| The test stories with a tree | 12 pass | 13 pass |
| The finish line | 233 rows, 13,287 cards | 243 rows, 13,321 cards |
| Derived rule tests that fail in the capability check | 102 | 102, the two above among them |

Two of David's stories fail cards that are not about talking: UPPS 20 and Wumpus 7. Both compile to the same form as at Phase 10. They were not run on an earlier build, so when they began to fail is not known.

## 18. What Phase 12 changed

Made 2027-01-02, session 1c35f8. Changes 30 and 31, as `forms-phase-12.md` says.

**The same meaning.** 401 files were compiled with Phase 11's compiler and this one. With the old shapes written as the new ones, and the `stop` lines of `by-hand.md` set aside, 399 are the same. The others are `e024` (Tama's line) and The Alderman (Chelsea's trust).

**The proposal counted too few.** It said that `feels` stood in four places and `change feeling` on two lines in `e027`. The listing it was counted from had been cut short. 168 lines in 46 Chord files changed, and about 20 of them were `change feeling`, in some fifteen capability stories.

**Two phrases about one target.** One story stood on two feelings excluding each other: `e024`.

**What moved.** No Dungeo line, and no card of a test story or a capability story.

**Found by a review, and mended, each with a test**

- A mood or a feeling changed inside `each` was changed twice, so a line could see its own effect, and its event was lost. The mood half was so before.
- `before the game starts` runs before anybody has a character model. Changes written before the player is named wait for it, in order. The models are built as soon as the player is named, so the rest of the block can ask about a mood, a feeling or what somebody knows. `make … know` works there too, and did not.
- A topic somebody knows took the place of the player, the match, or a thing named in short.
- A trait that changes `its` mood or feeling is refused on a carrier with no inner life. It failed in play.
- A mood the story defines raised an event when the person was in it already.

**Readings taken**

- The love force: the numbers are the old ones, and the strengths multiply them by 0.5, 0.75, 1, 1.25 and 1.5. An equal pull for and against is none.
- A condition on a line above `change the player to` cannot ask about a mood or a feeling.
- With one playable person, their name and `the player` are one target.

**Left for later**

- A mood drifts back from the turn it is set (issue 777, as before), so a card reads the word in the same turn.
- A test card cannot claim a feeling. The Kitchen prints them on a slate.
- The Tests tab's built bundle, `tools/ide/PaneHost/Resources/testing-surface/surface.js`, is from 25 December and has the old line. Its source is right.

**The results**, beside Phase 11's:

| Floor | Phase 11 | Phase 12 |
|---|---|---|
| `test:ci` | 74 of 74 | 74 of 74 |
| `test:scripts` | 270 | 273 |
| The testing surface | 391 | 392 |
| The Dungeo chain | 949 passed | 949 passed |
| The Dungeo units at seed 42 | 1,715 passed, 10 failed, 2 in error | the same, and the same failing lines |
| The test stories with a tree | 13 pass | 14 pass |
| The finish line | 243 rows, 13,321 cards | 246 rows, 13,341 cards |
| Derived rule tests that fail in the capability check | 102 | 102 |

PaneHost.Tests are not among this phase's gates and were not run. UPPS fails 20 cards and Wumpus 7, as at Phase 11.

## 19. What Phase 13 changed

Made 2027-01-02, session 07febc. Changes 32, 33, 34, 36 and 37, as `forms-phase-13.md` says.

**The same meaning.** 402 files were compiled with Phase 12's compiler and this one, before and after the script took out the forms of change 36. 24 differ, by the lines taken out and the numbering of the temperaments beside them, and nothing else. The script changed 55 lines in 25 Chord files and one in the guide.

**What moved**

- No Dungeo line, and no card of a test story.
- Three cards of `e056-hospital-in-the-church`. Dunn is burdened from the start, so he tells his second lie first and breaks on the third asking. `26kw7zaa` claims that lie now, and `2d7o4c9v`, the extra asking, is gone. David agreed to both.
- The other people `burdened by` something also break sooner. No card of theirs moved.

**Found by a review, and mended, each with a test**

- Losing face in a clause or a topic row happened in the room of whoever gave the command. It happens where the person is.
- Inside `each`, and beside a `move` in a story's own action, it was worked out after the later lines had run. It is done at its own line.
- An influence whose `while` stopped holding stayed on a player with a character model, and on somebody when whoever had it became the player.
- Its `on expired` line was said for each person when what ended it also parted them.
- A story's own action was missed when its grammar had `or` in it, asked for more words, or stood in an imported file. `Ann pleads` was then losing face.
- An act of losing face inside an `each` or a `select` before the game starts compiled and did nothing. It is refused.
- A goal started again after a stop could run once too often.

**Readings taken**

- In a goal, a story's own action is written with no name: `plead`, and not `Ann pleads`. The other way is `analysis.goal-step-named-act`.
- Where a story has an action that begins with the words of an act, the line is that action, though the action asks for more: with `plead or reason with the target`, `Okoro pleads` is refused for want of somebody to plead with.
- A goal that makes its own owner the player waits while they are played. Its later steps are the author's to place.
- The IR keeps the fields of the three unfinished features, and so does the step that puts them on a person. The platform's tests give them to a compiled story by hand.

**Left for later**

- `remove` and `start` in a goal are still the person's own acts. That half of fault 267 is not in ADR-423.
- `is caught lying` frees nobody from keeping up a lie (ADR-318 D9). It waits for the work on honor.
- A player with a character model never learns of an act they see (issue 1122).
- An influence may stay on such a player after they walk away, and `on expired` is said for each person when whoever has it leaves (issue 1121).

**The results**, beside Phase 12's:

| Floor | Phase 12 | Phase 13 |
|---|---|---|
| `test:ci` | 74 of 74 | 74 of 74 |
| `test:scripts` | 273 | 276 |
| The testing surface | 392 | 392 |
| The Dungeo chain | 949 passed | no failure |
| The Dungeo units at seed 42 | 1,715 passed, 10 failed, 2 in error | the same, and the same failing lines |
| The test stories with a tree | 14 pass | 15 pass |
| The finish line | 246 rows, 13,341 cards | 254 rows, 13,380 cards |
| Derived rule tests that fail in the capability check | 102 | 102 |

PaneHost.Tests, UPPS and Wumpus are not among this phase's gates and were not run.

## 20. What Phase 14 changed

Made 2027-01-02, session eee1d1. The three forms of ADR-423 D12, as `forms-phase-14.md` says.

**What moved.** Nothing. No Dungeo line, no card and no existing test changed, beside the pinned hash of `chord.ebnf`. All three forms are additions, and an act is recorded only in a story that has an `after seeing` clause.

**Found by a review, and mended, each with a test**

- A move stopped by its exit, as in a ship under way, was seen as an act.
- EXIT, and climbing or pushing that hands the move to going, was not seen in the room it reached.
- A thing taken first, for PUT SPOON IN BOX, was not seen taken.
- Somebody who walks off on their own turn left before their clause ran. The clauses now run before anybody's turn.
- Somebody killed or put to sleep earlier in the same turn still answered.
- The played character got the feeling of an influence they resist. Their `resists` lines were never read before, for a mood either.
- The three named conditions about the player, `trusts player` and its fellows, missed a feeling from a condition or an influence. Only TypeScript stories use them.
- Two answers in one turn that both ask a question kept one line between them, and the first was lost.

**Readings taken**

- A clause that asks a question keeps the phrase before it for the step that decides who speaks. The two are said together. Other phrases print at once.
- Two answers in one turn that both ask are said on two turns.
- `world-index` was changed too, for the Tests tab. David agreed to it when the first build failed there.

**Left for later**

- A thing taken first and then refused, as in PUT SPOON ON LAMP, is kept and not told of, so nobody sees it (issue 1123). It is older than ADR-423.
- A played character still learns nothing from an act they see, unless a clause of theirs says so (issue 1122).
- The guide has nothing on the three forms yet. That is Phase 16.

**The results**, beside Phase 13's:

| Floor | Phase 13 | Phase 14 |
|---|---|---|
| `test:ci` | 74 of 74 | 74 of 74 |
| `test:scripts` | 276 | 276 |
| The testing surface | 392 | 392 |
| The Dungeo chain | 949 passed | 949 passed |
| The Dungeo units at seed 42 | 1,715 passed, 10 failed, 2 in error | the same, and the same failing lines |
| The test stories with a tree | 15 pass | 15 pass |
| The finish line | 254 rows, 13,380 cards | 257 rows, 13,407 cards |
| Derived rule tests that fail in the capability check | 102 | 102 |

PaneHost.Tests, UPPS and Wumpus are not among this phase's gates and were not run.
