# Census for ADR-418: what stands before the change

Made 2026-12-28, session f2fa54, on branch `every-actor-remembers` at `b0104bbd4`. Nothing under `packages/`, `stories/`, `test-stories/` or `tools/` had changed, and the only change since is three expected lines in one Dungeo transcript (section 3).

## 1. Scope levels (D3), before

`REMEMBERED` goes in at 1, so `AWARE`, `VISIBLE`, `REACHABLE` and `CARRIED` become 2, 3, 4 and 5. Counted: 190 lines of source that name a level (180 in stdlib, 10 in engine), 80 lines in 8 test files, and the numbers below.

### Places that have to change

| Place | Today | Why it changes |
|---|---|---|
| `stdlib/src/scope/scope-resolver.ts:90-92` | answers `UNAWARE` for anything not perceived | it answers `REMEMBERED` for a held memory |
| `stdlib/src/validation/command-validator.ts:438` | searches the whole world only when the slot asks for `AWARE` | a `REMEMBERED` slot needs the same search, or a thing in another room is never a candidate |
| the same, `:813-830` (first switch) | no case for the new level; the default compares numbers | the default gives the right answer; a case is added so that it is written down |
| the same, `:1152-1153` (second switch) | an `AWARE` slot refuses only `UNAWARE` | **a remembered thing would pass.** It becomes "`AWARE` or higher" |
| the same, second switch | no default, so an unknown level passes | needs a `REMEMBERED` case, or anything passes |
| `engine/src/command/action-context-factory.ts:46` and `stdlib/src/actions/enhanced-context.ts:296` (two copies of `getScopeError`) | `actual === UNAWARE` gives "You can't see any such thing." | **a remembered thing would get "You can't see the brass key." instead.** D3 says a refusal does not differ for a remembered thing. It becomes "below `AWARE`". The plan and ADR-418 had missed this one |
| `world-model/src/world/wall-creation.ts:88` | `setMinimumScope(2, …)` | would mean `AWARE`; writes the named level |
| `stories/dungeo/src/regions/volcano.ts:521`, `:553` | `setMinimumScope(3, …)` | would mean `VISIBLE`; writes the named level |
| `devkit/fixtures/basic-story/src/index.ts:120` | `setMinimumScope(2)` | would mean `AWARE`; writes the named level |
| `stdlib/tests/unit/actions/listening-golden.test.ts:596` | `setMinimumScope(1)` | would mean `REMEMBERED`; writes the named level |
| `world-model/tests/unit/world/wall.test.ts:393-409` | expects 2 and 0 from `getMinimumScope` | writes the named levels. **This census had missed it**, and the first full run failed on it |
| `scripts/debug-scope.js`, `scripts/debug-scope-13a.js` | keep their own list of names by number | the lists gain the new level. Missed here too, and found by the review |
| comments with numbers: `world-model/src/entities/if-entity.ts:83-85`, `:259-268`; `scope-resolver.ts:38`; `scope/types.ts:35`; the fixture's transcript 39 | show the old numbers | say the names |

### Places read and left as they are

- `>= AWARE` in `action-context-factory.ts:183`, `:195`, `enhanced-context.ts:85` and `scope-resolver.ts:218`, `:249`: a remembered thing stays out of scope for them, as D3 says.
- Every comparison with `VISIBLE`, `REACHABLE` or `CARRIED`, in both `getScopeError` copies, `requireCarriedOrImplicitTake` and the resolver's lists: they compare with a named level, so the numbers may move under them.
- `|| ScopeLevel.VISIBLE` in `command-validator.ts:204`, `:219`, `:233`: `REMEMBERED` is not zero, so it is not swallowed.
- The seven actions that ask for `AWARE`: asking, asking for, listening, saying goodbye, smelling, talking, telling.
- `requireScope(…, required)` and `requireSlotScope`: they compare whatever they are given.
- The string-valued `ScopeLevel` in `if-domain/src/contracts.ts:328`: another type with the same name (R8).
- Saved games hold the number an author set (`if-entity.ts:489`, `:554`). Old saves are not read (ADR-418, Consequences).

## 2. "Visited" (D16), before

### Writers and readers in source

| Place | What it does | Becomes |
|---|---|---|
| `world-model/src/traits/room/roomTrait.ts:58`, `:160`, `:192` | the field, and the option to set it | removed |
| `world-model/src/traits/room/roomBehavior.ts:164-192` | `markVisited`, `hasBeenVisited` | removed |
| `stdlib/…/going/going.ts:491`, `:512` | decides a first visit, then marks it | the arriving actor's `been-in` |
| `stdlib/…/looking/looking.ts:145`, `:152` | the same for a look | the looking actor's `been-in` |
| `stdlib/src/actions/base/snapshot-utils.ts:203-204` | `isVisited` in a room snapshot | the player's `been-in` |
| `transcript-tester/src/trait-formatter.ts:123` | prints `unvisited` | the player's `been-in` |
| `story-loader/src/state-keys.ts:94` | the `chord.visited.` prefix | removed |
| `story-loader/src/runtime/event-clauses.ts:55`, `:59` | sets the key on arrival | `arrived`, for whoever moved |
| `story-loader/src/runtime/statements.ts:649` | sets the key on an authored move | the same |
| `story-loader/src/extensions/chapters.ts:58` | names the key for the trigger | names the room |
| `extensions/chapters/src/chapters-plugin.ts:73`, `:106` | reads the key each turn | reads the player's `arrived`. **The plan had missed this package** |
| `stories/dungeo/src/actions/gdt/commands/do.ts:150`, `dr.ts:54`, `room-info/room-action.ts:53` | debug commands that print it | the player's `been-in` (R12) |

The word also names local lists in graph searches (`WorldModel.ts`, `SpatialIndex.ts`, `pathfinding.ts`, `evaluator.ts`). Those are not this.

### Tests that name it

`stdlib`: `going-first-visit-description`, `going-golden` (sets `visited: true` or `false` on rooms), `going-region-crossings`, `looking-golden`, `visited-guard`. `world-model`: `room.test.ts`. `engine`: `opening-routine`. `story-loader`: `opening-block`, `authored-move-order`, `reconcile`. `extensions/chapters`: `chapters.test.ts`. `branch-tester`: `claim-identity` (a hand-written snapshot). An NPC's visit does not spend the player's first visit today (`visited-guard`), and that stays true.

## 3. The baselines

| Floor | Result | When, and on what |
|---|---|---|
| `pnpm exec turbo run test:ci` | 74 of 74 tasks | 22:05, `logs/test-ci-1049-p4.log`; passed again from the cache at the commit |
| `pnpm test:scripts` | 201 of 201 | 22:06, `logs/test-scripts-1049-p4.log` |
| PaneHost.Tests, with the three toolchain variables | 1,439 of 1,439 | 22:06 to 22:09, `logs/panehost-1049-p4-part*.log` |
| Testing surface (`vitest run`) | 386 of 386 | 23:22 |
| Dungeo walkthrough chain, `--chain -v` | 949 passed, 5,626 lines | 23:22 |
| Dungeo unit transcripts, `--seed 42 -v` | 1,715 passed, 10 failed, 10 expected failures, 2 skipped, 2 transcript errors | after the three lines below were updated |
| Test stories: drawing-room, ferry, guardroom, lodge, orchard, quay, scullery, stationer | exit 0 each | 23:22 |
| `aliases`, `protocol`, `grammar` checks | pass | 22:04 |
| `manifest` check | pass | this write |

The first three were run before the branch was made, on the same source: `git diff ecfb6413a b0104bbd4 -- packages stories test-stories tools scripts website` prints nothing, and only documents changed between those runs and `ecfb6413a`. They were not run again. The rest are in `logs/every-actor-remembers/baseline/`, made by `logs/every-actor-remembers/run-floors.sh`. Neither is committed.

**The 10 failures** are the ones the baseline of 2026-12-25 had (issue 818). The first run had 13. The other three were in `rank-survives-ceiling-change.transcript`, which expected "the rank of an Adventurer". SCORE has said "the rank of Adventurer" since 012238083 (2026-12-26), which fixed that on purpose (issue 1048). The three lines were updated with David's "yes" (2026-12-28), and the run was made again.

## 4. Time per turn

Dungeo's chain, run alone three times: 9.05 s, 8.58 s and 8.66 s, for 949 checked commands. The middle run is 9.1 ms a command, with starting up included. This is the figure Phase 3 is compared with.

## 5. After Phase 3

Measured 2026-12-29, session f2fa54, the walkthrough run alone three times: 15.00 s, 14.76 s and 14.58 s, against 8.66 s in Phase 1. That is 15.6 ms a command against 9.1 ms.

- Forming memories is 0.12 s of it, over the whole walkthrough.
- Most of the rest is the test runner, which saves and compresses the world after each command (10.3 s of 14.2 s in a profile). A player's turn does not do that. It writes the world once, for undo (1.8 s over the walkthrough, 1.9 ms a turn).
- The world at the end is 394 KB as data, and 119 KB of it is memory. It is written as indented text (`JSON.stringify(data, null, 2)`, `packages/world-model/src/world/WorldSerializer.ts:71`), which makes it 1,292 KB, because each pair of numbers takes several deeply indented lines.
- Written without the indentation, the walkthrough takes 8.16 s and 7.89 s, and passes 949 of 949. That was tried with a patch from outside. It was then built, with David's "yes, make the change and run the full suite" (2026-12-29): 8.13 s, 8.24 s and 8.12 s, or 8.6 ms a command, against 9.1 ms in Phase 1. Every check passes and no line moved. This is the figure Phase 9 is compared with.
- An earlier trial, which pointed to 10 s for the compact record alone, was wrong: it also emptied everyone's memory whenever the runner loaded a save.

**Lines that moved.** None in the walkthrough or the eight test stories. In Dungeo's unit transcripts, four of the debugging tool's room screens list the player's traits, and `if.trait.memory` is now among them (David, 2026-12-29: "the debug screens are fine"). A transcript also prints its date.

## 6. Scope levels (D3), after

Phase 4, 2026-12-29. Every place in section 1 that had to change has changed, with the three it had missed, and no source or test sets a level by number. The places section 1 leaves as they are were read again and are as it says. `getRemembered` on the world is new: the parser's `remembered` base and the validator both read it, so they agree on what such a slot takes.

A save made before this has the old numbers for a minimum scope, and it loads: the numbers then mean one level less. ADR-418 says old saves are not read, by which it means that no reader converts them.

No line moved in Dungeo's walkthrough, its unit transcripts or the eight test stories.

## 7. After Phase 5, the smaller record

Dungeo's chain, run alone three times: 7.03 s, 7.05 s and 7.00 s for 949 checked commands, or 7.4 ms a command. It was 8.07 s after Phase 4 and 8.66 s before memory. Phase 9 compares its time with this figure. No line moved in the chain, the unit transcripts or the eight test stories.

## 8. "Visited" (D16), after Phase 6

Every line of section 2 that read or set `RoomTrait.visited` now asks for or sets `been-in`, for the actor who acts, or for the player in the room snapshot, the transcript tester and Dungeo's three debug commands. The rows for `chord.visited.` and the chapters extension did not change (Amendment 1, A7).

| Output | Moved | Why |
|---|---|---|
| Dungeo's chain | none | |
| Dungeo's unit transcripts, `--seed 42 -v` | 122 entries of `if.event.actor_moved` in the event log, all in `firstVisit`: 120 of the thief from true to false, one of the thief and one of the Dungeon Master from false to true | The field said whether the player had been in the room. It now says whether the one who moved has. |
| The eight test stories | none | |

No text the player reads moved, and no code reads the field from the event. David accepted the moved entries on 2026-12-29 ("yes, accept the moved entries").

## 9. The whole landing against Phase 1

Phase 9, 2026-12-29, session 85b560, on the build that closed Phase 8. Outputs are in `logs/every-actor-remembers/p9/`, made by the same script as the baseline and compared by `logs/every-actor-remembers/compare.py`.

| Floor | Phase 1 | Now |
|---|---|---|
| `pnpm exec turbo run test:ci` | 74 of 74 tasks | 74 of 74 tasks (`logs/test-ci-memory-p8b.log`) |
| `pnpm test:scripts` | 201 of 201 | 201 of 201 (`logs/test-scripts-memory-p8.log`) |
| PaneHost.Tests | 1,439 of 1,439 | 1,439 of 1,439, against a toolchain staged from this build (`logs/panehost-memory-p9-part0.log` to `part9.log`) |
| Testing surface | 386 of 386 | 386 of 386 |
| Dungeo walkthrough chain | 949 passed | 949 passed |
| Dungeo unit transcripts | 1,715 passed, 10 failed | 1,715 passed, 10 failed, the same ones (issue 818) |
| The eight test stories | exit 0 each | exit 0 each |
| The four repository checks | pass | pass |

`test:ci`, `test:scripts` and the repository checks were run at the end of Phase 8 on this build, and no source file has changed since.

**Every line that moved**, clocks and ids aside:

| Output | Moved | The decision that moved it |
|---|---|---|
| Dungeo's chain | none | |
| Dungeo's unit transcripts | 122 entries of `if.event.actor_moved` in the event log. Each is the same as before but for `firstVisit`. | D16. Accepted by David, 2026-12-29 (section 8). |
| | four of the debugging tool's room screens list `if.trait.memory` among the player's traits, on the screen and in the event that carries it | D1. Accepted by David, 2026-12-29 (section 5). |
| | the date a transcript was made, once | none; it is the clock |
| The eight test stories | none | |

No line moved because REMEMBER now answers a word that used to be refused, and none because of the new scope level (D3). Nothing moved between Phase 7 and now. No move is on an input that no decision touches. No line needs to be recorded again: the event log and the debug screens are not checked by any transcript.

**Time per turn.** Dungeo's chain, run alone three times: 6.61 s, 6.86 s and 6.71 s for 949 checked commands. The middle run is 7.1 ms a command. It was 9.1 ms in Phase 1 and 7.4 ms after Phase 5. It is faster than before memory because the saved world is written without indentation (section 5).
