# Session Summary: 2026-12-31 - every-actor-remembers, then reduced-chord-syntax (started 20:41 CST)

The session began on `every-actor-remembers` and ended on `reduced-chord-syntax`. The file keeps the name it was given at the start.

## Goals
- Phase 11, the last phase of the `every-actor-remembers` plan: check the wording of the memory documentation, the REMEMBER texts, the Chord diagnostics and the release note entries. Done.
- Merge that branch into main, and write the plan that builds ADR-423, the reduced Chord syntax. David: "yes, merge it, then write the ADR-423 plan". Done. The plan waits for his approval.

## Phase Context
- **Plan finished**: build ADR-418, every actor remembers what it perceives. Plan Status is DONE, and the plan is in `docs/work/archive/every-actor-remembers/`.
- **Phase executed**: Phase 11, "Language phase for the memory documentation, the REMEMBER texts, the Chord diagnostics and the release note entries" (Medium). DONE.
- **Plan written**: `docs/work/reduced-chord-syntax/plan.md`, 16 phases. It is not approved. `.current-plan` names it.
- **Tool calls used**: 351 when this write began. Phase 11 was done at about 90 of its 250. The state file now shows a budget of 400, which belongs to Phase 1 of the new plan.
- **Phase outcome**: Completed under budget
- **Out-of-scope changes** (as the main session summarised the script's output for Phase 11):
  - the files under `tools/ide/PaneHost/Resources/docs-tab/`
  - `website/public/search-index.json`
  - the `chord-elegance` and ADR files, committed by earlier sessions

## Completed

### Guide text for three findings of the Chord examination
The findings are in `docs/work/archive/chord-elegance/for-every-actor-remembers.md`.
- **Finding 3**, Memory page, new section "When someone has forgotten the player": ask whether a person remembers the player in the room's `after the player entering` clause, and not in a greeting. The person remembers the player again at the end of the turn on which the player walks in.
- **Finding 8**, Memory page: forgetting does not touch knowledge, and no statement takes knowledge away.
- **Finding 11**, States page: a state is not needed to record that someone has seen or examined a thing. Goals page: a goal's condition can ask what someone remembers, as in `active when the wizard has seen the key`.
- The summary writer played the session's two scratch stories once with `dist/cli/sharpee.js` at this write. The room clause, the knowledge that stays after `forget everything`, and a goal that asks `Hobb has seen the bell` all did what the pages say.

### The language phase
- `language-verification` read the 15 files twice. It reported 47 findings the first time and 53 the second.
- One finding of the first reading was in the plan's own lines, in the `remember` entry of `website/src/app/chord/stdlib/reference/content.mdx`. It was rewritten as "The clause's text is printed instead of the `remembered` message."
- No finding of the second reading was in the plan's own lines, so no ruling was needed.
- The two readings name 57 sentences in text the plan did not write. They are unchanged, and the session listed them for David in the conversation.

### The commit and the merge
- The plan was archived, and the references to its old path were corrected in ADR-418, the Chord grammar changes list, `docs/work/stdlib-reference-messages/plan.md` and one comment in `packages/story-loader/tests/adr-418-every-actor-remembers.test.ts`.
- The first commit attempt stopped at 21:12 CST on one failing test, `docs-adr-327-spelling`. The Memory page's new code block showed a clause without its room. With David's yes, the block now shows the whole room, and the sentence before it reads "Put the clause on the room where Hobb is". That sentence was changed after the second language reading, so the agent has not read it.
- The website and Chord Ava's Docs tab were rebuilt after the change, and the work was committed as 71277310d.
- PR #1103 was merged into main at 21:19:48 CST as 10059b2c4. David agreed to leave the 19 Claude co-author lines in place, which settles the carried-over question about b0da2b65a and 8c840f757.
- The merge was made while the PR's "Build Platforms" check was still running. That check then passed, and so did the run on main.
- The PR's SonarCloud check failed: its quality gate gives new code a reliability rating of D, where A is required. The result came in after the merge. It has one finding, rule S2871 at `packages/branch-tester/src/claims/claim-identity.ts:157`: `[...answers].sort()` has no compare function. The sort only puts the answers in a fixed order so that two lists can be compared, and the default order does that the same way on every machine, which `localeCompare` would not. Nothing is wrong in use.

### The plan for ADR-423
- `session-planner` wrote it on the new branch `reduced-chord-syntax`, made from main. The main session then ran the plan-review checks and corrected it:
  - seven decisions added to its references: ADR-220, 289, 356, 371, 388, 403 and 421;
  - the number `IR_FORMAT` moves once (ADR-257 D3);
  - Dungeo is run in Phase 5;
  - the conditions in test trees are part of the conversion;
  - a section on open issues 999, 1016, 1022, 1041, 1077 and 1078.
- It has a Purpose, a Rule, a table "What leaves Chord", and a section "The finish line". `plan-check.sh` exits 0 on it.
- The finish line is a test. `capabilities.md` lists everything an author can do, `capability-stories/` holds the stories that show it, starting from the examination's 48, and `scripts/check-capabilities.mjs` plays them. Phases 1 and 2 make all three. None exists yet.
- The plan names three parts of the whole work: this plan; the gaps (61 of them, ADR-424, and three unfinished features), which get a plan of their own; and the faults filed as issues.

## Key Decisions

### 1. What the ADR-423 work is for
David: "all of this work was meant to close all normal IF gaps and fill in missing pieces and clean up the syntax to normalize Chord into a cohesive whole". It is the plan's Purpose.

### 2. What may be reduced
David: "reduction is acceptable as long as we don't reduce capability or features". It is the plan's Rule: a phase that finds something 4.5.0 can do and the new form cannot stops and brings it to him.

### 3. How to tell that it is finished
David: "the line should be a test - a set of stories (as many as needed) that implement all the delineated capabilities". It is the plan's finish line.

### 4. Two pages added to Phase 11's Files line
The session added the States and Goals pages on its own judgement, because finding 11 names them.

## Next Phase
- **Phase 1**: "Census, the check of each change against the code, and the target grammar"
- **Tier**: Large (400 tool-call budget)
- **Entry state**: David has approved the plan and answered Ruling 1. The plan marks the phase CURRENT, but it has not started, and nothing of ADR-423 is built.

## Open Items

### Waiting on David
- Approve `docs/work/reduced-chord-syntax/plan.md`, and answer its Rulings 1 to 9. The plan recommends an answer for each. He was shown them on 2026-12-31 and has not answered. Only Ruling 1 is needed before Phase 1; each of the others names the phase it must come before.

### Short Term
- 1063: map-editor: tsconfig.json fails under TypeScript 7 with TS5102 (baseUrl removed) and TS5090 (non-relative path). Carried over.
- SonarCloud's one finding on PR #1103 (`claim-identity.ts:157`, a sort with no compare function) is harmless. David decides whether to mark it accepted on SonarCloud or write the comparison out.

### Long Term
- ADR-424, clocks, requests and voices, is a DRAFT with five open questions, Q-1 to Q-5.
- `docs/work/stdlib-reference-messages/plan.md` is paused and not approved. Ruling 9 of the new plan touches it, because both change the stdlib reference page.

## Files Modified

**Guide and reference pages** (4 files, in 71277310d):
- `website/src/app/chord/guide/characters-and-conversation/memory/content.mdx` - findings 3 and 8
- `website/src/app/chord/guide/characters-and-conversation/goals/content.mdx` - finding 11
- `website/src/app/chord/guide/world/states/content.mdx` - finding 11
- `website/src/app/chord/stdlib/reference/content.mdx` - one sentence in the `remember` entry

**Generated** (11 files, in 71277310d):
- `website/public/search-index.json`
- `tools/ide/PaneHost/Resources/docs-tab/docs-index.json` and nine pages beside it, one of them new: `pages/chord__guide__characters-and-conversation__memory.html`

**The archived plan and the references to it** (in 71277310d):
- `docs/work/archive/every-actor-remembers/` - moved from `docs/work/every-actor-remembers/`
- `docs/architecture/adrs/adr-418-every-actor-remembers-what-it-perceives.md`, `docs/architecture/chord-grammar-changes.md`, `docs/work/stdlib-reference-messages/plan.md` - path only
- `packages/story-loader/tests/adr-418-every-actor-remembers.test.ts` - a path in a comment, the only change under `packages/`

**The new plan** (in the commit that carries this summary):
- `docs/work/reduced-chord-syntax/plan.md` - new
- `docs/context/.current-plan` - names it

## Notes

**Session duration**: about 1 hour 45 minutes at this write.

**Approach**: the guide text went in before the first language reading, so both readings covered it, except for the one sentence noted above.

- The open items without a number are not in the issue store. David decides what is filed, and nothing was filed or closed this session.

---

## Session Metadata

- **Session**: de36e8
- **Status**: COMPLETE
- **Blocker** (if any): N/A
- **Blocker Category**: N/A
- **Estimated Remaining** (if incomplete): N/A
- **Rollback Safety**: merged to main (the ADR-418 work); the new plan is documents only and safe to revert
- **Commits**: 71277310d, and the merge 10059b2c4 — this write is staged by the next commit (rule 18); its hash is in `git log -- docs/context/session-20261231-2041-every-actor-remembers.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: Phases 1 to 10 of ADR-418 were DONE, and ADR-423 was accepted on 2026-12-31 by an earlier session.
- **Prerequisites discovered**: None

## Architectural Decisions

- No ADR was created. ADR-418 had one path corrected.

## Mutation Audit

- Files with state-changing logic modified: none. The one change under `packages/` is a comment in a test file.
- Tests verify actual state mutations (not just events): N/A

## Test Coverage Delta

- No tests were added.
- `pnpm exec turbo run test:ci`: 74 of 74 tasks, finished 21:15 CST, after the Memory page's last edit (`logs/test-ci-memory-p11.log`). story-loader ran fresh and passed 2057 tests.
- Docs-tab tests: 58 of 58, run again by the summary writer at 22:25 CST.
- "Build Platforms" on main for 10059b2c4: success (`gh run list`, run 53081392716).
- Known untested areas: 1061, three branches in story-loader's memory code have no test.

---

**Progressive update**: checkpoint 2026-12-31 20:53 — Phase 11 and the plan closed: guide text for three findings, two language readings, the website and the Docs tab rebuilt
**Progressive update**: session completed 2026-12-31 22:25 — the commit and merge of ADR-418, and the plan for ADR-423, written and waiting for David
