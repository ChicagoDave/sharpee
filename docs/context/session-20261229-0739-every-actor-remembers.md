# Session Summary: 2026-12-29 - every-actor-remembers (started 07:39 CST)

## Goals
- Get David's ruling on whether to hold Batch B of the Chord elegance test or run it.
- Run Batch B, 19 invented stories, and report how many of its faults are new.
- After Batch B, David changed the goal: examine Chord's syntax and reduce it, keeping every feature built since June. Plan that examination.

## Phase Context
- **Plan**: `docs/work/chord-elegance/plan.md`: examine Chord's syntax form by form, using the 43 stories written so far as evidence, and end in a proposed reduced syntax that keeps every feature. Revised this session; the revision is not approved.
- **Phase executed**: Phase 5, "Batch B — nineteen stories" (Large). It is DONE.
- **Tool calls used**: about 1,785 / 400. The count includes the writer, reader and planner agents.
- **Phase outcome**: Completed; the counter ran over budget
- **Out-of-scope changes** (all under `docs/work/chord-elegance/`, all intended):
  - out of scope: `docs/work/chord-elegance/confirmed-failures.md`
  - out of scope: `docs/work/chord-elegance/synthesis/batch-b-grouping.md`
  - out of scope: `docs/work/chord-elegance/synthesis/checks/batch-b-one.play`
  - out of scope: `docs/work/chord-elegance/synthesis/checks/batch-b-one.story`
  - out of scope: `docs/work/chord-elegance/synthesis/checks/batch-b-two.play`
  - out of scope: `docs/work/chord-elegance/synthesis/checks/batch-b-two.story`

## Completed

### Batch B
- 19 stories: e022, e024 to e027, and e029 to e042. None is BLOCKED. Each had a writer agent and a separate reader agent.
- `check-story.mjs --batch b`: 19 passing, 0 failures (rerun for this summary, 2026-12-29 09:18).
- 703 problems logged; 93 repeat a confirmed failure and 610 do not (`tallies/batch-b.md`).
- The cost was about 9.8 million tokens, the same as Batch A.
- The 222 new silent failures and platform defects were grouped by hand into 135 distinct faults. Batch A had also met 58 of them; 77 were not met there. The other 388 entries are not grouped.
- Faults met for the first time fell from 6.0 a story (first four stories) to 3.0 (last nine).
- 20 faults were reproduced, now K40 to K59 in `confirmed-failures.md`. K14, K18 and K22 were corrected.
- `batch-b-review.md` has the results, the three stories a player can make unwinnable, and what was wrong with the method.

### The two check scripts mended
- `batch-b-one.play` now ends by leaving Moll's conversation and asking Rook again. Rook answers, which shows that the open conversation was what silenced him (K45).
- `batch-b-two` now prints the crank's final state. It is "going", the value the trait set, not the "stuck" the thing's own `after` set (K51).
- Both were played from copies for this summary (2026-12-29 09:19). Their command tests pass. Each run still exits 1, because the rule tests the compiler derives from these stories fail; the stories are written to show faults.

### Causes of eight confirmed failures, set aside
- `fix-proposals.md` gives the cause and a possible fix for K19 to K22, K40, K42, K45 and K49. `packages/` was read and not changed. David does not want these fixes (D19); the file is kept for the causes.
- K19 is wider than `settable`. A trait defined by a story loses its capability claims after `loadJSON(toJSON())`, which UNDO and RESTORE both use. The test on `WorldModel` was rerun for this summary: before, the axe has the trait and claims `lowering`; after, it has the trait and the claim is gone. It has not been tried in a real story.

### A first survey of the syntax
- `syntax-examination.md` covers what works, what is awkward, what does not work and what is missing, with nine proposed reductions and one scene written before and after.
- The proposals are one reader's judgement. Nothing is built, and no compiler reads the proposed form.
- Several proposals would reverse decisions David already approved: the removal of block conditionals on 2026-07-11, ADR-409, ADR-242, ADR-325, ADR-377, ADR-330 and others. The survey does not say so. The revised plan does.

### The plan revised for a full examination
- `session-planner` revised `plan.md` in place: decisions D20 to D28, new Phases 6 to 19 and 23 to 28. Batches C, D and E moved to Phases 20 to 22 and are held.
- The planner compared the plan with its references itself and reported the result [reported by session, unverified]. No independent plan-review was run. The plan's `**Reviewed**` line is from session f393d2 and covers the original plan only.

## Key Decisions

### 1. Batch B ran before any fixes (D17)
David was asked whether to hold Batch B and discuss fixes for K19 to K22 first, or to run it. He answered "run Batch B".

### 2. Batch C is held (D18)
David chose to hold it. Nothing in `packages/` changes until he agrees to it.

### 3. The work turns to the language itself (D19)
David: "I don't want fixes - I want to examine the chord syntax, what is working, what is not working, what is awkward, what might be missing for authors to build variant stories - keyword - I want to reduce Chord to the optimal syntax that still provides the features we've developed since June".

### 4. A full examination, not a survey (D20)
Shown the first survey, David said: "we're not in a hurry - I want a full examination". D20 to D28 are the plan's reading of that. They are not approved.

## Next Phase
- **Phase 6**: "The feature ledger — every feature built since the first design, and the form that carries it today". The plan script marked it CURRENT. It has not started and must not start before David approves the revised plan.
- **Tier**: Large (400 tool-call budget)
- **Entry state**: David has approved the revision. `./sharpee --version` prints "Sharpee 5.8.4 · Chord 4.5.0".

**Put these to David first next session, one at a time:**
1. What did he mean by "variant stories"? His answer also approves starting Phase 6 on the plan's terms.
   - A: stories of many different kinds. The plan assumes this.
   - B: one story that plays in different versions.
   - C: text and events that vary each time the story is played.
2. Should about 12 more stories be written before the reduced syntax is drafted? They would cover the five genres that have none yet (Amish life, the Civil War, the northern ice, tropical islands, pirates), with one more science story and about six other premises (D27). The cost is about 6 million tokens. Recommended.
3. Should the paused memory plan's Phase 11 be finished first? This branch cannot land before it. Recommended. The plan is `docs/work/every-actor-remembers/plan.md`.

## Open Items

### Short Term
- None filed. The plan says findings go to David before any becomes a GitHub issue (Phase 28). The three questions above wait on him.

### Long Term
- None filed.

## Files Modified

**Under `docs/work/chord-elegance/`**:
- `plan.md` - D17 to D28, the result of Phase 5, and Phases 6 to 28
- `ledger.md` - the 19 Batch B rows
- `confirmed-failures.md` - K40 to K59 added; K14, K18 and K22 corrected
- `corpus/` - 19 new story folders
- `batch-b-review.md`, `tallies/batch-b.md`, `synthesis/batch-b-grouping.md` - new
- `synthesis/checks/batch-b-one` and `batch-b-two` (`.story` and `.play`) - new
- `fix-proposals.md` - new, set aside
- `syntax-examination.md` - new, the first survey

## Notes

**From the previous session**: `docs/context/session-20261229-0638-every-actor-remembers.md` has 980 added lines, its automatic activity log. They were there before this session started.

**Limits on the count of new faults**: the grouping is one reader's judgement. "New" means not on the confirmed list and not in a Batch A log. The pilot's logs were not compared, and nothing has been matched to the open GitHub issues.

**Limits on the survey's figures**: they come from text searches. The plan checks each one again in its area phase.

**Session duration**: about 1 hour 40 minutes

**Approach**: agents wrote and read the stories; the main session grouped and reproduced the faults, read the causes and wrote the survey; the planner revised the plan.

---

## Session Metadata

- **Session**: 185942
- **Status**: COMPLETE (unverified: the planner's own check of the revised plan against its references)
- **Blocker**: N/A
- **Blocker Category**: N/A
- **Estimated Remaining**: N/A
- **Rollback Safety**: safe to revert
- **Commits**: none before this write — this write is staged by the next commit (rule 18); its hash is in `git log -- docs/context/session-20261229-0739-every-actor-remembers.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: David's rulings on Batch B, on Batch C and on the new direction
- **Prerequisites discovered**: David's approval of the revised plan, and his answers to the three questions under Next Phase

## Architectural Decisions

- None this session. D17 to D28 are decisions within the plan. No ADR was written or changed.

## Mutation Audit

- Files with state-changing logic modified: none. Nothing in `packages/`, `website/` or the plan's tools changed.
- Tests verify actual state mutations (not just events): N/A

## Test Coverage Delta

- Tests added: none
- Tool tests: 41 pass, 0 fail (evidence: `node --test docs/work/chord-elegance/tools/*.test.mjs`, rerun 2026-12-29 09:19)
- Known untested areas: `packages/` and `website/` are unchanged, so the platform suites were not run

---

**Progressive update**: checkpoint 2026-12-29 08:32 — first write: Batch B done, twenty faults reproduced, Batch C waiting for David
**Progressive update**: session completed 2026-12-29 09:20 — Batch C held, the fixes set aside, the first syntax survey written, the plan revised and waiting for David's approval
