# Session Summary: 2026-12-25 - who-speaks-first (started 04:13 CST)

## Goals
- Build Phase 4 of ADR-421: the Chord forms for who speaks first and who is interrupted.

## Phase Context
- **Plan**: `docs/work/who-speaks-first/plan.md`, "Build ADR-421, who speaks first, and who is interrupted"
- **Phase executed**: Phase 4, "Chord says `interrupts`, a priority on reactions and threads, a list of phrases under `say`, `is interrupted` and `is asked`" (Large)
- **Tool calls used**: 148 / 400 for the whole session
- **Phase outcome**: Completed under budget; the plan reads DONE
- **Out-of-scope changes** (reported by the flip):
  - `docs/work/who-speaks-first/messages-phase4.md`
  - `packages/character/tests/conversation/initiative.test.ts`, `packages/character/tests/roundtrip/id-translation.test.ts`
  - `packages/devkit/`: `compose.test.ts`, `browser-core-build.test.ts`, `chord-build.test.ts`
  - `packages/story-loader/src/runtime/dialogue.ts`, and the tests `adr-320-phase8`, `adr-421-who-speaks`, `gh-275-subject-change-occasion`, `loader`, `select-ids`
  - `packages/world-index/src/branches.ts`
  - `stories/dungeo/src/version.ts` (written by the build)

## Completed

### The new Chord forms
These compile and are carried in the compiled story. **They have no effect in play yet**; Phases 5 and 6 do that.
- `interrupts <person>`, with an optional `while` and an optional cut-in phrase under a colon.
- A list under a goal's `say`: `phrase <key>` and `hold their tongue`, each with an optional `when`. A list of one runs as today's `say`. A story with more than one entry is refused at load until Phase 5.
- A priority word (`critical`, `high`, `medium`, `low`) on an `initiative` row and on `define conversation`.
- The conditions `<person> is interrupted` and `<person> is asked`. Both read false for now.

### Changes that can affect an existing story
- The `phrase` lines of one `initiative` row, and of a conversation's `conclusion:`, must now be ones where only one can apply. A story that left two open stops compiling. None of the 217 stories in the census does.
- Each `initiative` row has an id made from its occasion and `when`, not its position. The row's occurrence count is saved under that id, so a game saved earlier loses those counts. David accepted this with the plan (Q4). ADR-388 has a dated note.

### Records and tools
- `IR_FORMAT` is `story language 9`. `CHORD_LANGUAGE_VERSION` stays `4.4.0`; `version.ts` has a pending entry, and David sets the number at the next publish.
- The grammar file and `docs/architecture/chord-grammar-changes.md` (five new rows) are updated.
- The IDE's rename and type-ahead reach phrase names in a `say` list and in a cut-in, with three new PaneHost tests.
- `packages/world-index/src/branches.ts` skips `say` lists, which it had counted as rule paths.

## Key Decisions

All by David, 2026-12-25.

1. **The 27 messages and four extra checks in `messages-phase4.md` are approved** ("a").
2. **Update the 11 shape records and continue.**
3. **Fix the grammar file, and stage a second IDE toolchain** at `~/Library/Caches/net.sharpee.panehost/stage-adr421`, beside his own.
4. **Update three stale key lookups in two story-loader tests, and make world-index skip `say` lists** ("a").
5. **Message 24 covers every row with no `phrase` line**, not only `hold their tongue` rows ("a").

## Challenges

Each was reported to David before it was fixed, except the last.
- 11 chord tests failed on their stored records, 10 of them recorded output and one a list of entity-line builders.
- A comment in `chord.ebnf` swallowed the `say-entry` rule, and the build failed.
- Two story-loader test files looked up rows by the old position key.
- World-index counted `say` lists as rule paths. No test caught it; it was found by comparing outputs, and now has a test.
- mutation-verification found one bug: a cut-in phrase after a blank line became description text. It also found misleading or repeated errors and gaps in the tests. All were fixed. [reported by session, unverified]
- Two new test strings ended a block with the wrong `end first time`. They were corrected without stopping to ask.

## Next Phase
- **Phase 5**: "The story runs it: lowering, a reaction or beat that waits for its line, and the phrase chosen when it is said". CURRENT, not started.
- **Tier**: Large (400 tool-call budget)
- **Entry state**: Phase 4 is DONE. Nothing else is required.
- **Waiting on David**: four messages added while building, at the end of `docs/work/who-speaks-first/messages-phase4.md` under "Added while building". They were not in the list he approved. The first was named to him before he said to continue [reported by session, unverified].
- **Do not merge before Phase 5.** Until then a story can use the new words and nothing happens.

## Open Items

### Short Term
Changed on this branch by Phases 1 and 3; each stays open until the branch merges.
- 1026: character: a goal's say is lost, and the goal still advances, when something else seats either person earlier in the turn
- 1028: character: a goal's say has its speaker param only when it is said outside a conversation
- 1031: character: a goal's say prints "variantses" when its phrase has variants
- 275: Subject-change initiative occasions never fire for player-dialogue scenes (clock-mirror off-by-one)

### Long Term
- 1034: character: a goal gated on its owner's own breaking band does not drain the pressure when the condition names the owner

## Files Modified

53 files in the session's record, before this summary.

- **Chord** (`packages/chord/`): `chord.ebnf`, `src/parser.ts`, `src/analyzer.ts`, `src/analyzer/entity/`, `src/analyzer/room-groups.ts`, `src/ast.ts`, `src/ir.ts`, `src/clause-ids.ts`, `src/condition-disjoint.ts`, `src/validate-ir.ts`, `src/version.ts`. New: `src/analyzer/entity/interrupts.ts`, `src/who-speaks-words.ts`, `tests/adr-421-who-speaks.test.ts`, `tests/fixtures/drawing-room.story`. Seven snapshot files and seven existing tests changed.
- **Readers of the compiled story**: `packages/character/src/apply-compiled.ts`, `packages/story-loader/src/runtime/dialogue.ts`, `packages/world-index/src/branches.ts`, with tests in those packages and in `packages/devkit`.
- **IDE tests** (`tools/ide/PaneHost.Tests/`): `ChordCompletionServiceRealPathTests.cs`, `PhraseRenameTests.cs`.
- **Records**: ADR-388, `chord-grammar-changes.md`, `messages-phase4.md`, `plan.md`.

## Test Results

The last source or test edit was at 13:57:23 CST. Counts were read from the saved outputs in `logs/who-speaks-first/p4/` (git-ignored).

| Run | Result | Finished (CST) |
|---|---|---|
| Chord suite | 2,257 of 2,257, with 67 in `adr-421-who-speaks` | 13:57 |
| Bundle build | complete | 13:57 |
| Compile census | 217 stories, 27 imported files; 57 stories have errors, and the 2026-12-18 compiler reports every one of those errors too | 13:57 |
| `pnpm exec turbo run test:ci --continue` | 74 of 74 tasks (43 from cache) | 13:59 |
| `./repokit` grammar, manifest, protocol and aliases `--check` | all match | 13:59 |
| `pnpm test:scripts`; testing surface | 195 passed; 386 passed | 13:59 |
| Dungeo's four runs, The Alderman, Character Acceptance, six test stories | no line moved since Phase 3 | 13:59 |
| Ides of March | only an elapsed time differs from Phase 3 | 13:59 |
| PaneHost.Tests | 1,352 of 1,352 | 14:00 |

Known failures, unchanged: ten in Dungeo's unit transcripts (eleven when every actor is shown), and `b3-seek-out-recycle` in Character Acceptance (issue 1034).

## Notes

- No issue was opened or closed this session.
- `issues.sh list-open` returns 200 issues and leaves out 275, which GitHub shows as open.
- `docs/context/session-20261225-0323-who-speaks-first.md` shows as changed because the hook added an activity log to it after the last commit. It belongs to session b5461b.

---

## Session Metadata

- **Session**: 8bec5d
- **Status**: COMPLETE (unverified: the mutation-verification result, and that the first added message was named to David)
- **Blocker**: N/A
- **Blocker Category**: N/A
- **Estimated Remaining**: N/A
- **Rollback Safety**: safe to revert
- **Commits**: none before this write — this write is staged by the next commit (rule 18); its hash is in `git log -- docs/context/session-20261225-0413-who-speaks-first.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: Phase 3 DONE; David's answers to Q4 and Q5; his approval of the messages before the grammar was built
- **Prerequisites discovered**: PaneHost.Tests needed a toolchain with the new compiler, so a second one was staged

## Architectural Decisions

- ADR-421: Phase 4 built.
- ADR-388: dated note added, naming how an `initiative` row's id is made. No new ADR was written.

## Mutation Audit

- Files with state-changing logic modified: `packages/story-loader/src/runtime/dialogue.ts` (the key a row's occurrence is counted under), `packages/character/src/apply-compiled.ts`
- Tests verify actual state mutations: YES. `adr-421-who-speaks`, `adr-320-phase8` and `gh-275-subject-change-occasion` (story-loader) read the saved occurrence count under the new id, and `id-translation` (character) checks the lowered step and the refusal of a list. All pass (turbo, 74 of 74, 13:59 CST).

## Test Coverage Delta

- Tests added: 67 in `packages/chord/tests/adr-421-who-speaks.test.ts`, 3 in PaneHost.Tests (1,349 to 1,352), one in world-index, plus additions in character and story-loader
- Tests passing: chord 2,257 (13:57 CST); PaneHost.Tests 1,352 (14:00 CST)
- Known untested areas: the new forms in play (Phase 5); asking for a held line (Phase 6)

---

**Progressive update**: checkpoint 2026-12-25 14:02 — first write: Phase 4 of ADR-421, the Chord forms
**Progressive update**: session completed 2026-12-25 14:19 — final status; the test results and the mutation audit were checked again against the saved outputs and the tests

## Activity Log (auto-captured)
```
[10:14:07] BUILD: Build passed — npx tsc --noEmit 2>&1 | tail -20
[10:16:12] EDIT: File changed via Bash — docs/work/who-speaks-first/messages-phase4.md
[10:22:43] EDIT: File changed via Bash — packages/chord/src/ast.ts
[10:22:43] EDIT: File changed via Bash — packages/chord/src/ir.ts
[10:24:26] EDIT: File changed via Bash — packages/chord/src/parser.ts
[10:24:26] EDIT: File changed via Bash — packages/chord/src/who-speaks-words.ts
[10:25:40] EDIT: File changed via Bash — packages/chord/src/analyzer.ts
[10:25:40] EDIT: File changed via Bash — packages/chord/src/analyzer/entity/assemble.ts
[10:25:40] EDIT: File changed via Bash — packages/chord/src/analyzer/entity/character-lines.ts
[10:25:40] EDIT: File changed via Bash — packages/chord/src/analyzer/entity/context.ts
[10:25:40] EDIT: File changed via Bash — packages/chord/src/analyzer/entity/index.ts
[10:25:40] EDIT: File changed via Bash — packages/chord/src/analyzer/entity/interrupts.ts
[10:25:40] EDIT: File changed via Bash — packages/chord/src/analyzer/room-groups.ts
[10:25:40] EDIT: File changed via Bash — packages/chord/src/clause-ids.ts
[10:25:40] EDIT: File changed via Bash — packages/chord/src/condition-disjoint.ts
[10:25:53] BUILD: Build passed — cat > /private/tmp/claude-501/s/392048649097/scratchpad/p4/rest.py <<'E'
import 
[10:25:54] EDIT: File changed via Bash — packages/character/src/apply-compiled.ts
[10:25:54] EDIT: File changed via Bash — packages/chord/src/version.ts
[10:25:54] EDIT: File changed via Bash — packages/story-loader/src/runtime/dialogue.ts
[10:26:10] EDIT: File changed via Bash — packages/chord/chord.ebnf
[10:26:33] EDIT: File changed via Bash — packages/chord/src/validate-ir.ts
[10:26:34] EDIT: File changed via Bash — packages/chord/tests/adr-327-phase1.test.ts
[10:26:34] EDIT: File changed via Bash — packages/chord/tests/adr-327-phase3.test.ts
[10:26:34] EDIT: File changed via Bash — packages/chord/tests/analyzer.test.ts
[10:26:34] EDIT: File changed via Bash — packages/devkit/src/commands/compose.test.ts
[10:26:34] EDIT: File changed via Bash — packages/devkit/src/standalone/browser-core-build.test.ts
[10:26:34] EDIT: File changed via Bash — packages/devkit/src/standalone/chord-build.test.ts
[10:26:34] EDIT: File changed via Bash — packages/story-loader/tests/loader.test.ts
[10:26:34] EDIT: File changed via Bash — packages/story-loader/tests/select-ids.test.ts
[10:27:49] EDIT: File changed via Bash — packages/chord/tests/adr-320-phase4.test.ts
[10:27:49] EDIT: File changed via Bash — packages/chord/tests/adr-329-d10-perform-step.test.ts
[10:27:49] EDIT: File changed via Bash — packages/chord/tests/adr-421-who-speaks.test.ts
[10:27:49] EDIT: File changed via Bash — packages/chord/tests/fixtures/drawing-room.story
[10:27:49] EDIT: File changed via Bash — packages/chord/tests/language-version.test.ts
[10:28:00] TEST: Tests failed — 10 failed 11 failed 2233 passed
[17:57:41] TEST: Tests passed — 134 passed 2244 passed
[17:57:41] EDIT: File changed via Bash — packages/chord/tests/__snapshots__/analyzer-each-package.test.ts.snap
[17:57:41] EDIT: File changed via Bash — packages/chord/tests/__snapshots__/analyzer-phase-b.test.ts.snap
[17:57:41] EDIT: File changed via Bash — packages/chord/tests/__snapshots__/analyzer.test.ts.snap
[17:57:41] EDIT: File changed via Bash — packages/chord/tests/__snapshots__/parser-each-package.test.ts.snap
[17:57:41] EDIT: File changed via Bash — packages/chord/tests/__snapshots__/parser-phase-b.test.ts.snap
[17:57:41] EDIT: File changed via Bash — packages/chord/tests/__snapshots__/parser.test.ts.snap
[17:57:41] EDIT: File changed via Bash — packages/chord/tests/__snapshots__/zoo-phase-c-parse.test.ts.snap
[17:57:41] EDIT: File changed via Bash — packages/chord/tests/entity-line-builders.test.ts
[17:57:49] EDIT: File changed via Bash — stories/dungeo/src/version.ts
[17:57:49] EDIT: File changed via Bash — stories/dungeo/src/version.ts
[18:21:16] EDIT: File changed via Bash — tools/ide/PaneHost.Tests/ChordCompletionServiceRealPathTests.cs
[18:21:16] EDIT: File changed via Bash — tools/ide/PaneHost.Tests/PhraseRenameTests.cs
[18:22:54] EDIT: File changed via Bash — docs/architecture/adrs/adr-388-persisted-identity-for-chord-saves.md
[18:22:54] EDIT: File changed via Bash — docs/architecture/chord-grammar-changes.md
[18:22:54] EDIT: File changed via Bash — packages/story-loader/tests/adr-421-who-speaks.test.ts
[18:24:49] TEST: Tests passed — 386 passed
[18:51:27] EDIT: File changed via Bash — packages/story-loader/tests/adr-320-phase8.test.ts
[18:51:27] EDIT: File changed via Bash — packages/story-loader/tests/gh-275-subject-change-occasion.test.ts
[18:51:27] EDIT: File changed via Bash — packages/world-index/src/branches.ts
[18:51:27] EDIT: File changed via Bash — packages/world-index/tests/branches.test.ts
[18:51:48] EDIT: File changed via Bash — packages/character/tests/roundtrip/id-translation.test.ts
[18:51:58] EDIT: File edited — packages/character/tests/conversation/initiative.test.ts
[18:52:03] EDIT: File changed via Bash — packages/character/tests/conversation/initiative.test.ts
[18:52:37] BUILD: Build passed — cd /Users/david/repos/sharpee; S=/private/tmp/claude-501/s/392048649097/scratchp
[18:53:27] TEST: Tests passed — 1 passed 54 passed 3 passed 17 passed 1 passed 29 passed
[18:55:49] TEST: Tests failed — 1 failed 2235 passed 1 failed 2235 passed 1 failed 2235 passed 1 failed 2235 passed 1 failed 2235 passed
[18:57:29] BUILD: Build passed — cat > /private/tmp/claude-501/s/392048649097/scratchpad/p4/mut.py <<'E'
import s
[19:57:09] BUILD: Build failed — cd /Users/david/repos/sharpee; python3 - <<'E'
import sys; sys.path.insert(0,'/p
[19:59:07] TEST: Tests passed — 134 passed 2257 passed
[20:00:53] TEST: Tests passed — 1352 passed 195 passed 386 passed
[20:01:08] EDIT: File changed via Bash — docs/work/who-speaks-first/plan.md
[20:02:40] EDIT: File changed via Bash — docs/context/session-20261225-0413-who-speaks-first.md
[20:21:32] EDIT: File written — .commit-files
[20:21:32] EDIT: File written — .commit-msg
[20:21:36] GIT: Git operation — bash /Users/david/.claude/scripts/git-commit.sh --push
```
