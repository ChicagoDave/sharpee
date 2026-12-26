# Session Summary: 2026-12-25 - who-speaks-first (started 19:36 CST)

## Goals
- Phase 8 of ADR-421's plan: run every regression floor once at `d3ebd0444` and compare it line by line with Phase 1's baseline.
- Phase 9: update the guide, the core concepts, the ADR records and the IDE's Docs tab, and answer the issues.

## Phase Context
- **Plan**: `docs/work/who-speaks-first/plan.md`, "Build ADR-421, who speaks first, and who is interrupted"
- **Phases executed**: Phase 8, "The regression floor, compared line by line with the baseline" (Medium), and Phase 9, "The documentation and the records move with the landing" (Medium)
- **Tool calls used**: 50 / 250 at this write
- **Phase outcome**: Both completed under budget, and both are DONE in the plan.

## Completed

### Phase 8: the regression floor
- Every floor ran once at `d3ebd0444`, and every one is at or above its baseline. The package suites passed 74 of 74 tasks with the cache off, Dungeo's walkthrough chain passed 949, and its unit transcripts gave 1,715 passed and 10 failed, the same as the baseline.
- No Dungeo line moved. The moves in the other stories are six event records that now carry the speaker (issue 1028) and Ides of March's counts, 38 cards to 40. David had already ruled on each in an earlier phase, and no recording had to be made again.
- 10 of Dungeo's 32 random points fire in no transcript, so lines that depend on them were not compared. The record names them.
- The record is `docs/work/who-speaks-first/census-floor.md`. David: "accepted".

### Phase 9: the documentation and records
- A new guide page, Interruptions, with its entry in the site navigation.
- Changed pages: Goals, Initiative, Conversation threads, Continuation prompts, Conditions, the grammar reference, and the Characters and conversation overview. The overview was not in the plan's Files line; it links the new page.
- `docs/core-concepts/README.md` now describes the one step that decides who speaks on a character's turn.
- ADR-421 is IMPLEMENTED and has dated lines for Q2, Q3 and Q7. ADR-339 has Amendment A2, which lists the twelve sub-steps. The ADR index and the IDE's Docs tab (171 pages) are rebuilt.
- Comments were posted on issues 1026, 1028, 1015, 275 and 778. Issue 1031 already had one from Phase 1. No issue was closed.

## Key Decisions

### 1. David's rulings, 2026-12-25
- "accepted": the floor census.
- "yes, start Phase 9 and post the comments".
- "yes": fix the temporary example test and the page, and run it again.
- "yes, make the three changes and rerun": the late-reaction example uses `on harm`, the Initiative page says that other act words never run, and the cause goes in a comment on issue 778.

### 2. No new ADR
The session recorded ADR-421 as built and made no new design decision.

## Problems Found
- The guide's examples were played on the real engine in a temporary test, `packages/story-loader/tests/tmp-docs-interruptions.test.ts`. The first run failed 5 of 8, the second failed 1 of 8, and the third passed 8 of 8. Each failure was reported to David before the fix. The test is removed.
- The second run showed that an `initiative` row for `on taking` compiles and never runs. The same is true of `on dropping`. `detectActs` (`packages/character/src/act-detection/act-detection.ts`) detects only `harm` and `steal`, and nothing warns the author. This is older than the plan.
- `on steal:` was not reached in play, because the player cannot reach a thing another character holds.
- Issue 778 also lists `on an open floor:` as never firing. The Initiative page still teaches it, in its text and in its example. It was not checked this session.

## Next Phase
- **Phase 10**: "Language phase for the guide pages, the core concepts and the new Chord messages". The `language-verification` agent reads the files on the phase's Files line, the session rewrites what it reports in the plan's own lines, and the agent reads them again. David rules on each sentence it still reports.
- **Tier**: Medium (250 tool-call budget)
- **Entry state**: Met. Phases 1 to 9 are DONE. Phase 10 is CURRENT and has not been started.
- The branch must not merge until Phase 10 is done.

## Open Items

### Short Term
- 1026: character: a goal's say is lost, and the goal still advances, when something else seats either person earlier in the turn (fixed on this branch; close it when the branch merges)
- 1028: character: a goal's say has its speaker param only when it is said outside a conversation (fixed on this branch; close it when the branch merges)
- 1031: character: a goal's say prints "variantses" when its phrase has variants (fixed on this branch; close it when the branch merges)
- 275: Subject-change initiative occasions never fire for player-dialogue scenes (clock-mirror off-by-one) (fixed on this branch; close it when the branch merges)

### Long Term
- 1015: after hearing <phrase-key> stays silent for lines said outside a modeled conversation (stays open after the merge: case 1, and topic answers in case 2)
- 778: Chord conversations: eleven forms that compile and do not do what they say (manual chapters 27 and 28) (includes the act words that never run, and `on an open floor:`)

## Files Modified

**Plan and records** (6 files):
- `docs/work/who-speaks-first/census-floor.md` - new, the floor results against the baseline
- `docs/work/who-speaks-first/plan.md` - Phases 8 and 9 DONE, Phase 10 CURRENT
- `docs/architecture/adrs/adr-421-who-speaks-and-who-is-interrupted.md`, `docs/architecture/adrs/adr-339-character-tick-sub-steps.md`, `docs/architecture/adrs/INDEX.md`
- `docs/core-concepts/README.md`

**Website sources** (10 files):
- `website/src/app/chord/guide/characters-and-conversation/interruptions/` - new, `content.mdx` and `page.tsx`
- `content.mdx` under `website/src/app/chord/guide/characters-and-conversation/` (the overview), and in its `goals/`, `initiative/`, `conversation-threads/` and `continuation-prompts/`
- `website/src/app/chord/guide/behavior/conditions/content.mdx`, `website/src/app/chord/reference/grammar/content.mdx`
- `website/src/lib/nav.ts`

**Generated**:
- `website/public/chord.ebnf`, `website/public/search-index.json` - written by the website build
- `tools/ide/PaneHost/Resources/docs-tab/` - `docs-index.json` and eight pages, one of them new
- `stories/dungeo/src/version.ts` - only the build date

**Session records**:
- `docs/context/session-20261225-1608-who-speaks-first.md` - the previous session's activity log, added automatically after its commit; it goes in this session's commit

## Notes

**Session duration**: about 35 minutes

**Approach**: Each floor ran once and was compared by script with the saved baseline. The documentation examples were taken from the page files and played before the pages were accepted.

---

## Session Metadata

- **Session**: fe4fb5
- **Status**: COMPLETE
- **Blocker**: N/A
- **Blocker Category**: N/A
- **Estimated Remaining**: N/A for this session; the plan has one phase left, Phase 10
- **Rollback Safety**: safe to revert
- **Commits**: none before this write (`d3ebd0444` is the previous session's Phase 7) — this write is staged by the next commit (rule 18); its hash is in `git log -- docs/context/session-20261225-1936-who-speaks-first.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: Phases 1 to 7 DONE, Phase 1's baseline outputs in `logs/who-speaks-first/baseline/`, and the IDE test toolchain staged in Phase 7
- **Prerequisites discovered**: None

## Architectural Decisions

- ADR-421: marked IMPLEMENTED, with dated lines for Q2, Q3 and Q7
- ADR-339: Amendment A2 records the twelve sub-steps of the character tick

## Mutation Audit

- Files with state-changing logic modified: none. No package source changed.
- Tests verify actual state mutations (not just events): N/A

## Test Coverage Delta

- Tests added: 0 kept. The temporary example test ran 8 of 8 at 20:05:06 CST and was removed.
- Phase 8 results at `d3ebd0444` (evidence: event log, "Tests passed: 1352 passed 195 passed 386 passed", 19:42:22 CST, for PaneHost.Tests, the repository scripts and the testing surface; `turbo run test:ci`, "74 successful, 74 total", 0 cached, 19:40 CST)
- Phase 9 results (evidence: story-loader's `docs-` files "363 passed (363)" and the Docs tab's "58 passed (58)", in a command the event log records at 20:05:30 CST; `turbo run test:ci`, "74 successful, 74 total", 73 cached, 20:06 CST; PaneHost.Tests "1352 passed of 1352 run", 20:07 CST). The last page edit was at 20:05:02 CST.
- Known untested areas: the 10 random points no Dungeo transcript fires, `on steal:` in play, and `on an open floor:`

---

**Progressive update**: session completed 2026-12-25 20:10 — Phases 8 and 9 are recorded with their evidence, and Phase 10 is left for the next session.

## Activity Log (auto-captured)
```
[01:38:05] BUILD: Build passed — npx tsc --noEmit 2>&1 | tail -20; sed -n 293,304p docs/work/who-speaks-first/pla
[01:38:13] EDIT: File changed via Bash — stories/dungeo/src/version.ts
[01:38:24] EDIT: File changed via Bash — docs/context/session-20261225-1937-who-speaks-first.md
[01:42:22] TEST: Tests passed — 1352 passed 195 passed 386 passed
[01:43:13] EDIT: File changed via Bash — docs/work/who-speaks-first/census-floor.md
[01:52:55] EDIT: File changed via Bash — docs/work/who-speaks-first/plan.md
[01:58:14] EDIT: File changed via Bash — website/src/app/chord/guide/characters-and-conversation/interruptions/content.mdx
[01:58:14] EDIT: File changed via Bash — website/src/app/chord/guide/characters-and-conversation/interruptions/page.tsx
[01:59:04] EDIT: File changed via Bash — docs/core-concepts/README.md
[01:59:04] EDIT: File changed via Bash — packages/story-loader/tests/tmp-docs-interruptions.test.ts
[01:59:04] EDIT: File changed via Bash — website/src/app/chord/guide/behavior/conditions/content.mdx
[01:59:04] EDIT: File changed via Bash — website/src/app/chord/guide/characters-and-conversation/content.mdx
[01:59:04] EDIT: File changed via Bash — website/src/app/chord/guide/characters-and-conversation/continuation-prompts/content.mdx
[01:59:04] EDIT: File changed via Bash — website/src/app/chord/guide/characters-and-conversation/conversation-threads/content.mdx
[01:59:04] EDIT: File changed via Bash — website/src/app/chord/guide/characters-and-conversation/goals/content.mdx
[01:59:04] EDIT: File changed via Bash — website/src/app/chord/guide/characters-and-conversation/initiative/content.mdx
[01:59:04] EDIT: File changed via Bash — website/src/app/chord/reference/grammar/content.mdx
[01:59:04] EDIT: File changed via Bash — website/src/lib/nav.ts
[02:05:30] BUILD: Build passed — mv packages/story-loader/tests/tmp-docs-interruptions.test.ts /private/tmp/claud
[02:05:30] EDIT: File changed via Bash — docs/architecture/adrs/INDEX.md
[02:05:30] EDIT: File changed via Bash — docs/architecture/adrs/adr-339-character-tick-sub-steps.md
[02:05:30] EDIT: File changed via Bash — docs/architecture/adrs/adr-421-who-speaks-and-who-is-interrupted.md
[02:05:30] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/docs-index.json
[02:05:30] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__behavior__conditions.html
[02:05:30] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__characters-and-conversation.html
[02:05:30] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__characters-and-conversation__continuation-prompts.html
[02:05:30] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__characters-and-conversation__conversation-threads.html
[02:05:30] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__characters-and-conversation__goals.html
[02:05:30] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__characters-and-conversation__initiative.html
[02:05:30] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__characters-and-conversation__interruptions.html
[02:05:30] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__reference__grammar.html
[02:05:30] EDIT: File changed via Bash — website/public/chord.ebnf
[02:05:30] EDIT: File changed via Bash — website/public/search-index.json
[02:09:37] EDIT: File changed via Bash — docs/context/session-20261225-1936-who-speaks-first.md
[02:11:36] TEST: Tests passed — 14 passed 156 passed
[02:11:48] EDIT: File written — .commit-files
[02:11:48] EDIT: File written — .commit-msg
[02:11:53] GIT: Git operation — bash /Users/david/.claude/scripts/git-commit.sh --push
```
