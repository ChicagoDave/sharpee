# Session Summary: 2026-12-29 - every-actor-remembers (started 04:28 CST)

## Goals
- Build Phase 8 of the ADR-418 plan: the Chord forms for what a person remembers.
- Check the whole landing against the Phase 1 baselines (Phase 9), and bring the documentation and decision records up to date (Phase 10).

## Phase Context
- **Plan**: Build ADR-418, every actor remembers what it perceives (`docs/work/every-actor-remembers/plan.md`, 11 phases)
- **Phase executed**: Phase 8, "Chord says what a person remembers" (Large); Phase 9, "The regression floor and the Dungeo census" (Medium); Phase 10, "The documentation and the records move with the landing" (Medium)
- **Tool calls used**: Phase 8 about 95 of 400; Phases 9 and 10 took the count to 113 (the state file keeps one running count, and Phases 9 and 10 have a budget of 250 each)
- **Phase outcome**: all three completed under budget. The session flipped and advanced them; Phase 11 is CURRENT.

## Completed

### Phase 8: Chord's memory forms (ADR-418 Amendment 1, A2)
- Lines in a person's block: `remembers for <n> turns` and `remembers <subject>`.
- Five `make` statements: `remember`, `forget`, `stop remembering`, `remember for <n> turns` and `start remembering`. The first two also take `everything`.
- Three conditions: `remembers <subject>`, `has seen <subject>` and `has examined <subject>`.
- One requirement word, `remembered`, for a slot in a `define action`.
- Two errors the plan did not list: words left over after a memory statement, and `has not seen` (the author writes `not Ann has seen ...`).
- `chord.ebnf`, the pin on its hash, the grammar change log, the version notes and the release note entries were updated. No version number moved; that happens at the publish.
- `mutation-verification` found two defects. Both are fixed, and each has a test:
  - A start block could not take away a memory of the player. `wireMemoryOfPlayer` in `packages/story-loader/src/build/memory.ts` now gives that memory at the point where the start block has said who the player is.
  - The claims walk treated two worlds as the same when only a set-aside memory told them apart. The fix is in `packages/branch-tester/src/claims/claim-identity.ts`.

### Phase 9: the regression floor
- Every floor matches Phase 1. The table and the list of moved lines are in section 9 of `docs/work/every-actor-remembers/census.md`.
- Dungeo's walkthrough takes 7.1 ms a command, against 9.1 ms in Phase 1.
- No recorded line was changed.

### Phase 10: documentation and records
- New guide page, Memory, under Characters & Conversation. Changed pages: Defining actions, The statements, Conditions, Looking and examining, The first-visit description.
- `docs/core-concepts/README.md` describes memory and lists six scope levels, `REMEMBERED` among them.
- ADR-418 reads IMPLEMENTED. ADR-418, ADR-419 and ADR-379 have dated notes, and `INDEX.md` is rebuilt.
- On GitHub, issues 1003 and 1012 are closed with comments. Issue 996 has a comment that its second part is answered, and stays open.

## Key Decisions

### 1. `must` takes no memory condition
David was asked whether to add `the actor must remember <subject>` and chose to leave it out ("b"). An author puts the condition on a clause or a phrase line. Recorded in `docs/architecture/adrs/adr-418-every-actor-remembers-what-it-perceives.md`, A2.

### 2. The census is accepted
David: "yes, accept the census and go on to Phase 10".

### 3. Two fixes approved after test failures
The session stopped at each failure and waited. David approved both: "yes, fix that line and carry on with Phase 8" and "yes, re-record the snapshots and carry on with Phase 8". The second covers six syntax-tree snapshots in `packages/chord/tests/__snapshots__/`, where every `create` block gains two empty lists.

## Next Phase
- **Phase 11**: "Language phase for the memory documentation, the REMEMBER texts, the Chord diagnostics and the release note entries". It runs `language-verification` on the 13 files in its Files line, rewrites what is reported in the plan's own lines, runs the agent again, and asks David about anything still reported.
- **Tier**: Medium (250 tool-call budget)
- **Entry state**: every other phase is DONE, which holds. It has not been started. It needs David's go first, because it may change message text in four source files: `packages/chord/src/parser.ts`, `packages/chord/src/memory-words.ts`, `packages/chord/src/analyzer/entity/memory-lines.ts` and `packages/lang-en-us/src/actions/remembering.ts`. David was asked and replied with `/devarch:finalize`, so the question is still unanswered.
- **Also due with it**: rebuild the copy of the guide in Chord Ava's Docs tab with `tools/ide/build-docs-tab.sh`. That copy is out of date now, and it was left until the wording is final. If Phase 11 changes source text, the build and the tests that read those messages have to be run again.

## Open Items

### Short Term
- 1061: ADR-418 memory: three branches in story-loader have no test
- 1062: Chord: `must be remembered` added to a standard action by extend action compiles, and the action still refuses a thing out of sight

### Long Term
- 996: An actor cannot be given sight of another place, or name a thing that is out of sight (the second half is answered by this work)

## Files Modified

**Chord language** (`packages/chord`):
- `src/memory-words.ts`, `src/memory-questions.ts`, `src/analyzer/entity/memory-lines.ts` - new: the memory words, the questions a story asks of memory, and the person lines
- `src/parser.ts`, `src/analyzer.ts`, `src/ast.ts`, `src/ir.ts`, `src/catalog.ts`, `src/claims-cone.ts`, `src/claims-cone-rules.ts`, `src/version.ts`, `src/index.ts`, `src/analyzer/room-groups.ts`, `src/analyzer/entity/` - the forms parsed, checked and compiled
- `chord.ebnf` - the grammar
- `tests/adr-418-memory-lines.test.ts` - new, 44 tests; three other test files and three snapshot files updated

**Story loader** (`packages/story-loader`):
- `src/build/memory.ts` - new: applies a person's `remembers` lines
- `src/runtime/statements.ts`, `src/runtime/dispatch-verbs.ts`, `src/runtime/timers.ts`, `src/evaluator.ts`, `src/select-ids.ts`, `src/build/grammar.ts`, `src/build/wiring.ts` - statements, conditions and the slot level at run time
- `tests/adr-418-every-actor-remembers.test.ts` - now 17 tests

**Branch tester and character**:
- `packages/branch-tester/src/claims/claim-identity.ts`, `packages/branch-tester/src/walk/story-walk.ts` - memory in the claims walk
- `packages/branch-tester/tests/adr-418-memory-in-walks.test.ts` - new, 6 tests
- `packages/character/tests/tick-phases/observe-substep.test.ts` - one test renamed

**Documentation and records**:
- `website/src/app/chord/guide/characters-and-conversation/memory/` - new page
- five other pages under `website/src/app/chord/`, `website/src/lib/nav.ts`, and the derived `website/public/chord.ebnf` and `website/public/search-index.json`
- `docs/core-concepts/README.md`, `docs/architecture/chord-grammar-changes.md`, ADR-379, ADR-418, ADR-419 and `INDEX.md`
- `docs/work/every-actor-remembers/` - `plan.md`, `census.md`, `release-note-entries.md`

**Build stamp**: `stories/dungeo/src/version.ts`

## Notes

**Session duration**: about half an hour (04:28 to 05:00 CST)

**Approach**: the planned phases in order, with each floor run once on the final build and compared with Phase 1.

- The event log holds a failing run at 04:49:11, with 734 tests failed. The session reports it as one stray `vitest` run from the repository root, without the packages' own configs, and discarded it [reported by session, unverified]. `test:ci` passed at 04:47:12, and no hand-written package source was edited between then and this summary.
- The previous session's file, `session-20261229-0156-every-actor-remembers.md`, has an activity log added at its end. It goes in the same commit.
- Not checked again for this summary [reported by session, unverified]: the approved listing played by hand on the bundle, the Memory page's code blocks joined and played as one story, and that each defect had a failing test before its fix.

---

## Session Metadata

- **Session**: 85b560
- **Status**: COMPLETE (unverified: the approved listing and the Memory page's code played by hand; each defect's test failing before its fix; the cause of the 04:49:11 failing run). The plan itself is not finished: Phase 11 remains.
- **Blocker** (if any): N/A
- **Blocker Category**: N/A
- **Estimated Remaining** (if incomplete): N/A for this session's goals; the plan has one Medium phase left
- **Rollback Safety**: safe to revert
- **Commits**: none before this write — this write is staged by the next commit (rule 18); its hash is in `git log -- docs/context/session-20261229-0428-every-actor-remembers.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: Phases 1 to 7 DONE on the branch; David's approval to go on in chord and story-loader
- **Prerequisites discovered**: None

## Architectural Decisions

- ADR-418: Planning line is now IMPLEMENTED; A2 records that `must` takes no memory condition
- ADR-419 and ADR-379: dated notes only (what a portal arrival marks in memory; a Memory row in the inventory)
- Pattern applied: Chord statements change memory only through `MemoryBehavior` in world-model

## Mutation Audit

- Files with state-changing logic modified: `packages/story-loader/src/build/memory.ts`, `packages/story-loader/src/runtime/statements.ts`, `packages/story-loader/src/runtime/timers.ts`
- Tests verify actual state mutations (not just events): YES for the tested branches (evidence: `adr-418-every-actor-remembers.test.ts`, 17 of 17 in `test:ci`, 2026-12-29 04:47:12)
- Three branches have no test; they are listed in issue 1061

## Test Coverage Delta

- Tests added: 44 in chord and 6 in branch-tester, in new files; more in story-loader's ADR-418 file, now 17
- Results on the final build. The last hand edit to package source was at 04:45:04; all times are 2026-12-29, CST:

| Run | Result | When |
|---|---|---|
| `pnpm exec turbo run test:ci` | 74 of 74 tasks | 04:47:12 |
| `pnpm test:scripts` | 201 of 201 | 04:47:40 |
| `repokit` grammar, manifest, protocol and aliases checks | all match | 04:45:59 |
| Dungeo walkthrough chain | 949 passed | 04:51:33 |
| Dungeo unit transcripts, seed 42 | 1,715 passed, 10 failed (known, issue 818) | 04:51:41 |
| Testing surface | 386 of 386 | 04:51:38 |
| PaneHost.Tests, in ten parts | 1,439 of 1,439 | 04:54:52 |
| Website build | passed, Memory page included | 04:57:54 |
| Docs-tab tests, run again for this summary | 58 of 58 | 05:00:19 |
| Eight test stories, run again for this summary | exit 0 each | 05:00 |

- Known untested areas: issue 1061

---

**Progressive update**: session completed 2026-12-29 05:01 — Phases 8, 9 and 10 done; Phase 11 waits for David's go

## Activity Log (auto-captured)
```
[10:29:45] BUILD: Build passed — if [ -f tsconfig.json ]; then npx tsc --noEmit 2>&1 | tail -20; else for d in pa
[10:30:02] BUILD: Build passed — for d in packages/*/ packages/extensions/*/; do if [ -f "${d}tsconfig.json" ]; t
[10:30:56] EDIT: File changed via Bash — docs/context/.session-state-85b560.json.T7D2aW
[10:33:52] EDIT: File changed via Bash — packages/chord/src/analyzer/room-groups.ts
[10:33:52] EDIT: File changed via Bash — packages/chord/src/ast.ts
[10:33:52] EDIT: File changed via Bash — packages/chord/src/catalog.ts
[10:33:52] EDIT: File changed via Bash — packages/chord/src/ir.ts
[10:33:52] EDIT: File changed via Bash — packages/chord/src/memory-words.ts
[10:33:52] EDIT: File changed via Bash — packages/chord/src/parser.ts
[10:34:33] BUILD: Build passed — cat > /private/tmp/claude-501/s/002459738344/scratchpad/chord2.py <<'E'
import s
[10:34:33] EDIT: File changed via Bash — packages/chord/src/analyzer.ts
[10:34:33] EDIT: File changed via Bash — packages/chord/src/analyzer/entity/assemble.ts
[10:34:33] EDIT: File changed via Bash — packages/chord/src/analyzer/entity/context.ts
[10:34:33] EDIT: File changed via Bash — packages/chord/src/analyzer/entity/index.ts
[10:34:33] EDIT: File changed via Bash — packages/chord/src/analyzer/entity/memory-lines.ts
[10:34:33] EDIT: File changed via Bash — packages/chord/src/claims-cone-rules.ts
[10:34:33] EDIT: File changed via Bash — packages/chord/src/claims-cone.ts
[10:34:33] EDIT: File changed via Bash — packages/chord/src/index.ts
[10:34:33] EDIT: File changed via Bash — packages/chord/src/memory-questions.ts
[10:35:11] EDIT: File changed via Bash — packages/branch-tester/src/claims/claim-identity.ts
[10:35:11] EDIT: File changed via Bash — packages/branch-tester/src/walk/story-walk.ts
[10:35:11] EDIT: File changed via Bash — packages/character/tests/tick-phases/observe-substep.test.ts
[10:35:11] EDIT: File changed via Bash — packages/story-loader/src/build/grammar.ts
[10:35:11] EDIT: File changed via Bash — packages/story-loader/src/build/memory.ts
[10:35:11] EDIT: File changed via Bash — packages/story-loader/src/build/start.ts
[10:35:11] EDIT: File changed via Bash — packages/story-loader/src/evaluator.ts
[10:35:11] EDIT: File changed via Bash — packages/story-loader/src/runtime/dispatch-verbs.ts
[10:35:11] EDIT: File changed via Bash — packages/story-loader/src/runtime/statements.ts
[10:35:11] EDIT: File changed via Bash — packages/story-loader/src/select-ids.ts
[10:35:21] EDIT: File changed via Bash — packages/story-loader/src/build/wiring.ts
[10:35:55] EDIT: File changed via Bash — packages/story-loader/src/runtime/timers.ts
[10:35:55] EDIT: File changed via Bash — stories/dungeo/src/version.ts
[10:36:22] BUILD: Build passed — S=/private/tmp/claude-501/s/002459738344/scratchpad; cat > $S/fix1.py <<'E'
impo
[10:36:57] TEST: Tests failed — 1 failed 1 failed 42 passed
[10:36:57] EDIT: File changed via Bash — packages/chord/tests/adr-418-memory-lines.test.ts
[10:36:57] EDIT: File changed via Bash — packages/chord/tests/entity-line-builders.test.ts
[10:36:57] EDIT: File changed via Bash — packages/chord/tests/scope-requirements.test.ts
[10:40:03] BUILD: Build failed — cd /Users/david/repos/sharpee/packages; cat >> story-loader/tests/adr-418-every-
[10:40:03] EDIT: File changed via Bash — packages/branch-tester/tests/adr-418-memory-in-walks.test.ts
[10:40:03] EDIT: File changed via Bash — packages/story-loader/tests/adr-418-every-actor-remembers.test.ts
[10:40:21] TEST: Tests passed — 1 passed 1 passed
[10:41:06] TEST: Tests passed — 3 passed 70 passed 136 passed 2341 passed 1 passed 14 passed 1 passed 5 passed
[10:41:06] EDIT: File changed via Bash — packages/chord/tests/__snapshots__/parser-each-package.test.ts.snap
[10:41:06] EDIT: File changed via Bash — packages/chord/tests/__snapshots__/parser-phase-b.test.ts.snap
[10:41:06] EDIT: File changed via Bash — packages/chord/tests/__snapshots__/parser.test.ts.snap
[10:41:36] EDIT: File changed via Bash — docs/architecture/chord-grammar-changes.md
[10:41:36] EDIT: File changed via Bash — docs/work/every-actor-remembers/release-note-entries.md
[10:41:36] EDIT: File changed via Bash — packages/chord/chord.ebnf
[10:41:36] EDIT: File changed via Bash — packages/chord/src/version.ts
[10:41:36] EDIT: File changed via Bash — packages/chord/tests/language-version.test.ts
[10:42:33] EDIT: File changed via Bash — docs/work/every-actor-remembers/plan.md
[10:45:23] BUILD: Build passed — cat > /private/tmp/claude-501/s/002459738344/scratchpad/fix2.py <<'E'
import sys
[10:49:11] TEST: Tests failed — 283 failed 1035 passed 734 failed 12080 passed
[10:49:27] TEST: Tests failed — 34 passed 386 passed (exit 1)
[10:51:02] EDIT: File changed via Bash — docs/architecture/adrs/adr-418-every-actor-remembers-what-it-perceives.md
[10:52:04] BUILD: Build failed — cd /Users/david/repos/sharpee; (bash tools/ide/vendor-toolchain.sh ~/Library/Cac
[10:56:26] EDIT: File changed via Bash — docs/work/every-actor-remembers/census.md
[10:57:04] BUILD: Build passed — cd /Users/david/repos/sharpee; mkdir -p website/src/app/chord/guide/characters-a
[10:57:04] EDIT: File changed via Bash — website/src/app/chord/guide/behavior/conditions/content.mdx
[10:57:04] EDIT: File changed via Bash — website/src/app/chord/guide/behavior/the-statements/content.mdx
[10:57:04] EDIT: File changed via Bash — website/src/app/chord/guide/characters-and-conversation/memory/content.mdx
[10:57:04] EDIT: File changed via Bash — website/src/app/chord/guide/characters-and-conversation/memory/page.tsx
[10:57:04] EDIT: File changed via Bash — website/src/app/chord/guide/vocabulary/define-action/content.mdx
[10:57:04] EDIT: File changed via Bash — website/src/app/chord/guide/world/the-first-visit-description/content.mdx
[10:57:04] EDIT: File changed via Bash — website/src/app/chord/stdlib/senses/looking-and-examining/content.mdx
[10:57:04] EDIT: File changed via Bash — website/src/lib/nav.ts
[10:57:25] EDIT: File changed via Bash — docs/core-concepts/README.md
[10:57:55] BUILD: Build passed — cat > /private/tmp/claude-501/s/002459738344/scratchpad/adr.py <<'E'
import sys;
[10:57:55] EDIT: File changed via Bash — docs/architecture/adrs/INDEX.md
[10:57:55] EDIT: File changed via Bash — docs/architecture/adrs/adr-379-systems-are-domain-services.md
[10:57:55] EDIT: File changed via Bash — docs/architecture/adrs/adr-419-portals-are-a-bundled-extension.md
[10:57:55] EDIT: File changed via Bash — website/public/chord.ebnf
[10:57:55] EDIT: File changed via Bash — website/public/search-index.json
[11:00:19] TEST: Tests passed — 3 passed 58 passed
[11:01:20] EDIT: File changed via Bash — docs/context/session-20261229-0428-every-actor-remembers.md
[11:02:49] GIT: Git operation — git status --short --untracked-files=all | cut -c4- > .commit-files && cat > .co
```
