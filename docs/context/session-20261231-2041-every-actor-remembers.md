# Session Summary: 2026-12-31 - every-actor-remembers (started 20:41 CST)

## Goals
- Phase 11, the last phase of the `every-actor-remembers` plan: check the wording of the memory documentation, the REMEMBER texts, the Chord diagnostics and the release note entries.
- Add to the guide what findings 3, 8 and 11 of `docs/work/archive/chord-elegance/for-every-actor-remembers.md` ask for.

## Phase Context
- **Plan**: build ADR-418, every actor remembers what it perceives. Plan Status is DONE. The main session archives the plan right after this write, so its path will be `docs/work/archive/every-actor-remembers/plan.md`, and `.current-plan` is released.
- **Phase executed**: Phase 11, "Language phase for the memory documentation, the REMEMBER texts, the Chord diagnostics and the release note entries" (Medium). DONE.
- **Tool calls used**: 90 of 250, as the state file had it when this write began.
- **Phase outcome**: Completed under budget
- **Out-of-scope changes** (as the main session summarised the script's output):
  - the files under `tools/ide/PaneHost/Resources/docs-tab/`
  - `website/public/search-index.json`
  - the `chord-elegance` and ADR files, committed by earlier sessions

## Completed

### Guide text for the three findings
- **Finding 3**, Memory page, new section "When someone has forgotten the player": ask whether a person remembers the player in the room's `after the player entering` clause, and not in a greeting. The person remembers the player again at the end of the turn on which the player walks in.
- **Finding 8**, Memory page: forgetting does not touch knowledge, and no statement takes knowledge away.
- **Finding 11**, States page: a state is not needed to record that someone has seen or examined a thing. Goals page: a goal's condition can ask what someone remembers, as in `active when the wizard has seen the key`.
- The forms were checked by playing scratch stories with `dist/cli/sharpee.js` [reported by session, unverified].

### The language phase
- `language-verification` read the 15 files twice. It reported 47 findings the first time and 53 the second.
- One finding of the first reading was in the plan's own lines: the `remember` entry of `website/src/app/chord/stdlib/reference/content.mdx`. It was rewritten as "The clause's text is printed instead of the `remembered` message."
- No finding of the second reading is in the plan's own lines, so no ruling from David was needed. The summary writer compared both readings with the plan's diff by script and got the same result.
- The two readings together name 57 sentences in text the plan did not write. They are unchanged, and the session listed them for David in the conversation.

### Builds and tests
- Website build: passed, 20:49:55 CST, after the last edit to the website pages at 20:49:47 (`logs/website-build-memory-p11.log`). It refreshed `website/public/search-index.json`.
- Chord Ava's Docs tab pages were rebuilt with `tools/ide/build-docs-tab.sh`. Phase 10 had left this until the wording was final.
- Docs-tab tests: 58 of 58 passed, 20:52:06 CST, after the rebuild.

## Key Decisions

### 1. Two pages added to Phase 11's Files line
The session added the States and Goals pages on its own judgement, because finding 11 names them. The plan's Files line says so.

## Next Phase
Plan complete: all 11 phases are done.

## Open Items

### Waiting on David
- Merging `every-actor-remembers` into main, once, when he says so (the plan's "How the work lands").
- Whether to take the Claude co-author line off b0da2b65a and 8c840f757. Carried over.

### Short Term
- The plan that builds ADR-423, the reduced Chord syntax, is not written, and it needs David's approval.
- 1063: map-editor: tsconfig.json fails under TypeScript 7 with TS5102 (baseUrl removed) and TS5090 (non-relative path). Carried over, and outside this plan.

### Long Term
- ADR-424 is a DRAFT with five open questions, Q-1 to Q-5. David chose to leave its interview for later.

## Files Modified

**Guide and reference pages** (4 files):
- `website/src/app/chord/guide/characters-and-conversation/memory/content.mdx` - findings 3 and 8
- `website/src/app/chord/guide/characters-and-conversation/goals/content.mdx` - finding 11
- `website/src/app/chord/guide/world/states/content.mdx` - finding 11
- `website/src/app/chord/stdlib/reference/content.mdx` - the rewritten sentence in the `remember` entry

**Generated** (11 files):
- `website/public/search-index.json`
- `tools/ide/PaneHost/Resources/docs-tab/docs-index.json` and nine pages beside it, one of them new: `pages/chord__guide__characters-and-conversation__memory.html`

**Plan** (1 file):
- `docs/work/every-actor-remembers/plan.md` - Phase 11's Files, Demonstrated and Status lines, and Plan Status

## Notes

**Session duration**: about 15 minutes at this write.

**Approach**: the guide text went in before the first reading, so both readings covered it.

- The previous session's file, `docs/context/session-20261231-0728-every-actor-remembers.md`, also has changes waiting for a commit: the activity log that the hook added when that session ended. This session did not write in it.
- The open items without a number are not in the issue store. David decides what is filed, and nothing was filed or closed this session.

---

## After the checkpoint was written

- The plan was archived to `docs/work/archive/every-actor-remembers/`, and five references to its old path were corrected (ADR-418, the Chord grammar changes list, the plan for issue 1053, and a comment in `packages/story-loader/tests/adr-418-every-actor-remembers.test.ts`). That comment is the only change under `packages/`.
- The first commit attempt stopped: `docs-adr-327-spelling.test.ts` rejected the Memory page's new code block, which showed a clause without its room. With David's yes, the block now shows the whole room, and the sentence before it reads "Put the clause on the room where Hobb is". That sentence was changed after the second language reading.
- The website and Chord Ava's Docs tab were rebuilt after the change. `pnpm exec turbo run test:ci` then passed, 74 of 74 tasks (`logs/test-ci-memory-p11.log`, 21:15 CST).

## Session Metadata

- **Session**: de36e8
- **Status**: IN-FLIGHT
- **Blocker** (if any): N/A
- **Blocker Category**: N/A
- **Estimated Remaining** (if incomplete): N/A
- **Rollback Safety**: safe to revert
- **Commits**: none before this write — this write is staged by the next commit (rule 18); its hash is in `git log -- docs/context/session-20261231-2041-every-actor-remembers.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: Phases 1 to 10 are DONE, and the note from `chord-elegance` was ready to read.
- **Prerequisites discovered**: None

## Architectural Decisions

- None this session

## Mutation Audit

- Files with state-changing logic modified: none. No file in `packages/` changed.
- Tests verify actual state mutations (not just events): N/A

## Test Coverage Delta

- No tests were added or changed. The docs-tab tests were run (58 of 58, above).
- Known untested areas: 1061, three branches in story-loader's memory code have no test.

---

**Progressive update**: checkpoint 2026-12-31 20:53 — Phase 11 and the plan closed: guide text for three findings, two language readings, the website and the Docs tab rebuilt
