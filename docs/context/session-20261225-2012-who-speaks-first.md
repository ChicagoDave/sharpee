# Session Summary: 2026-12-25 - who-speaks-first (started 20:12 CST)

## Goals
- Phase 10 of ADR-421's plan: have the plan's user-facing text read by the `language-verification` agent, and rewrite what it reports in the plan's own lines.

## Phase Context
- **Plan**: `docs/work/archive/who-speaks-first/plan.md`, "Build ADR-421, who speaks first, and who is interrupted"
- **Phase executed**: Phase 10, "Language phase for the guide pages, the core concepts and the new Chord messages" (Medium)
- **Tool calls used**: about 100 / 250 at this write
- **Phase outcome**: Completed under budget
- **Out-of-scope changes** (the first two follow from the changed message; the last three are generated from the changed page):
  - out of scope: docs/work/archive/who-speaks-first/messages-phase4.md
  - out of scope: packages/chord/tests/adr-421-who-speaks.test.ts
  - out of scope: tools/ide/PaneHost/Resources/docs-tab/docs-index.json
  - out of scope: tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__characters-and-conversation__conversation-threads.html
  - out of scope: website/public/search-index.json

## Completed

### Phase 10: the language phase
- The agent read the phase's 16 files twice. It reported 44 findings, then 43 [counts reported by session, unverified].
- Two of the first 44 were in the plan's own lines, and both were rewritten. The second reading reported none in the plan's own lines.
- Conversation threads page, line 38: "so the rest of the story can know the matter was settled" is now "so you can test it later in the story".
- Chord message 17, for two entries of a `say` list that can both apply: "so the story cannot tell which one to say" is now "but only one of them can be said". Its test and its record in `messages-phase4.md` changed with it.
- The two readings together named 53 places in text the plan did not write. They are unchanged, as the phase requires.
- The website's search index and the IDE's Docs tab were rebuilt from the changed page.

## Key Decisions

### 1. David's rulings, 2026-12-25
- "yes, start Phase 10".
- "accepted, keep the new message wording": the new message 17.
- "yes, rerun the IDE suite with stage-adr421 and don't skip anything - full clean run".

## Problems Found
- The first PaneHost.Tests run failed 2 of 1,352, both in `PhraseRenameTests.a_rename_reaches_a_say_list_and_a_cut_in`. The session had pointed it at the toolchain of 2026-12-18, which has no `interrupts`. With David's approval the whole suite ran again on `~/Library/Caches/net.sharpee.panehost/stage-adr421/toolchain`, and all 1,352 passed.
- The `stage-adr421` toolchain was staged before message 17 was reworded, so the IDE suite did not run against the new wording. The chord test did.

## Next Phase
Plan complete: all ten phases are DONE and Plan Status is DONE. The main session moves the plan to `docs/work/archive/who-speaks-first/` after this write. The next step is to commit and then merge the branch, each on David's word.

## Open Items

### Short Term
- 1026: character: a goal's say is lost, and the goal still advances, when something else seats either person earlier in the turn (fixed on this branch; close it when the branch merges)
- 1028: character: a goal's say has its speaker param only when it is said outside a conversation (fixed on this branch; close it when the branch merges)
- 1031: character: a goal's say prints "variantses" when its phrase has variants (fixed on this branch; close it when the branch merges)
- 275: Subject-change initiative occasions never fire for player-dialogue scenes (clock-mirror off-by-one) (fixed on this branch; close it when the branch merges)

### Long Term
- 1015: after hearing <phrase-key> stays silent for lines said outside a modeled conversation (stays open after the merge)
- 778: Chord conversations: eleven forms that compile and do not do what they say (manual chapters 27 and 28) (stays open; the Initiative page still teaches `on an open floor:`, which has not been checked)

## Files Modified

**Chord** (2 files):
- `packages/chord/src/analyzer.ts` - the wording of message 17
- `packages/chord/tests/adr-421-who-speaks.test.ts` - the expected wording

**Website** (2 files):
- `website/src/app/chord/guide/characters-and-conversation/conversation-threads/content.mdx` - one sentence
- `website/public/search-index.json` - generated

**IDE Docs tab, generated** (2 files):
- `tools/ide/PaneHost/Resources/docs-tab/docs-index.json`
- `tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__characters-and-conversation__conversation-threads.html`

**Records** (3 files):
- `docs/work/archive/who-speaks-first/plan.md` - Phase 10 and the plan DONE
- `docs/work/archive/who-speaks-first/messages-phase4.md` - message 17 and a note on the change
- `docs/context/session-20261225-1936-who-speaks-first.md` - the previous session's activity log, added automatically after its commit

## Notes

**Session duration**: about 25 minutes

**Approach**: The agent was given only the list of files, and `git blame` from `c2c744701` decided which lines were the plan's own.

**Not run this session**: Dungeo's transcripts, the repository scripts suite, the testing surface suite, and a `./repokit` build. The first three last ran at `d3ebd0444` in Phase 8 and matched the baseline, which includes 10 failures in Dungeo's unit transcripts. The only package source change since then is the wording of message 17.

---

## Session Metadata

- **Session**: 75ca21
- **Status**: IN-FLIGHT
- **Blocker**: N/A
- **Blocker Category**: N/A
- **Estimated Remaining**: N/A
- **Rollback Safety**: safe to revert
- **Commits**: none before this write — this write is staged by the next commit (rule 18); its hash is in `git log -- docs/context/session-20261225-2012-who-speaks-first.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: Phases 1 to 9 DONE
- **Prerequisites discovered**: PaneHost.Tests needs a toolchain that knows ADR-421's forms; `stage-adr421` is the one that does

## Architectural Decisions

None this session.

## Mutation Audit

- Files with state-changing logic modified: none. `analyzer.ts` changed only in the text of one message.
- Tests verify actual state mutations (not just events): N/A

## Test Coverage Delta

- Tests added: 0. One expectation changed with message 17.
- Results, all after the last source and test edit at 20:18:34 CST:
  - "adr-421-who-speaks" (chord): 67 of 67 (evidence: rerun for this summary, 20:35:04 CST)
  - `pnpm exec turbo run test:ci --continue`: 74 of 74 tasks, 44 from the cache (evidence: `logs/who-speaks-first/phase10-test-ci.log`, 20:22:21 CST)
  - Docs tab tests: 58 of 58 (evidence: `logs/who-speaks-first/phase10-docs-tab.log`, 20:22:32 CST)
  - Website build: finished with its page list printed (evidence: `logs/who-speaks-first/phase10-website.log`, 20:21:09 CST)
  - PaneHost.Tests: 1,350 of 1,352 on the old toolchain, 20:30 CST, then 1,352 of 1,352 on `stage-adr421` (evidence: the eleven `logs/who-speaks-first/p10/panehost-*.txt` files, 20:34:07 CST)
- Known untested areas: `on an open floor:`, and the IDE with the new wording of message 17

---

**Progressive update**: checkpoint 2026-12-25 20:35 — Phase 10 and the plan are DONE, with their evidence; the commit and the merge wait for David's word.
