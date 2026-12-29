# Session Summary: 2026-12-29 - every-actor-remembers (started 06:38 CST)

## Goals
- Record David's ruling on the pilot of the Chord elegance test.
- Run Batch A, 19 invented stories, with ten writers at once, then stop so David can see how many findings are new.

## Phase Context
- **Plan**: `docs/work/chord-elegance/plan.md`: write 100 complete Chord stories, play each to a win, and log where the language got in the way
- **Phases executed**: Phase 3, "The pilot", and Phase 4, "Batch A — nineteen stories" (Large). Both are DONE.
- **Tool calls used**: 1653 / 400. The count includes the writer and reader agents.
- **Phase outcome**: Phase 4 completed; the counter ran over budget
- **Out-of-scope changes**: `out of scope: x` (an empty stray file, since deleted; see Completed)

## Completed

### Phase 3: the pilot
- David: "yes, accepted, run Batch A with ten writers". Recorded as D16 in the plan.
- `check-story.mjs --batch pilot`: 5 passing, 0 failures, exit 0 (rerun for this summary, 2026-12-29 07:35).

### Phase 4: Batch A
- 19 stories, e001 to e021 without the two pilot stories. Each was written by one agent and read by another [reported by session, unverified]. None is BLOCKED.
- `check-story.mjs --batch a`: 19 passing, 0 failures, exit 0 (rerun for this summary, 2026-12-29 07:36).
- 757 problems logged; 83 repeat a confirmed failure and 674 do not (`tallies/batch-a.md`).
- The main session grouped the 276 new silent failures and platform defects by hand into 119 distinct faults, 53 of them met in two stories or more. New faults for each story fell from 14.3 (first three stories) to 4.0 (last nine). The other 398 entries are not grouped.
- The main session reproduced 21 of the faults [reported by session, unverified]. They are K19 to K39 in `confirmed-failures.md`, with their stories in `synthesis/checks/`.
- `batch-a-review.md` gives the results, the cost (about 9.8 million tokens) and a proposal.

### Tools and briefs
- A friction entry can carry a `Known` field naming a confirmed failure. The checker accepts a short entry for it, and the tally counts repeats apart from the rest. Both briefs explain it.

### Cleanup
- Deleted `x`, an empty file a story writer had left at the repository root. David: "delete the stray x file". It is gone from the working tree.

## Key Decisions

### 1. Batch B waits for David (D16)
Work stops after Batch A. Batches stay at 19 stories with up to ten writers at once.

### 2. Writers see the confirmed failures late (D16)
They open the list only after the intent file and a failed first attempt, so it does not shape what they try first.

## Next Phase
- **Phase 5**: "Batch B — nineteen stories". The plan script marked it CURRENT, but it has not started and must not start without David's word.
- **Tier**: Large (400 tool-call budget)
- **Entry state**: Phase 5 can start only once David answers the question below. He ended this session without answering it.
- **Question to put to David first**: hold Batch B and discuss a proposed fix for each of the four worst faults, or run Batch B now?
  - Holding was recommended. The next 76 stories would cost about 39 million tokens at Batch A's rate, and many would meet the same faults again.
  - K19: after one UNDO, a `settable` thing can never be set again.
  - K20: WEAR, READ, EAT and SHOW skip a thing's refusal to be taken. The main session reproduced this for WEAR; the other three come from the writers' stories.
  - K21: a second TALK TO says the person does not respond.
  - K22: a conversation opens when asked by topic, although its `opens when` is false.
  - The fixes would be in `packages/`, so each one has to be discussed with David before any code changes.

## Open Items

### Short Term
- None filed. The findings go to David before any becomes a GitHub issue (plan, Phase 10). The question that waits on him is under Next Phase.

### Long Term
- None filed.

## Files Modified

**Under `docs/work/chord-elegance/`**:
- `plan.md` - D16, and the results of Phases 3 and 4
- `ledger.md`, `confirmed-failures.md` - Batch A rows; K19 to K39
- `writer-brief.md`, `reader-brief.md` - the `Known` field
- `tools/check-story.mjs`, `tools/lib.mjs`, `tools/tally.mjs`, `tools/compile.test.mjs` - the `Known` field and its tests
- `corpus/` - 19 new story folders
- `batch-a-review.md`, `tallies/batch-a.md`, `synthesis/checks/` - new

## Notes

**From the previous session**: `docs/context/session-20261229-0503-every-actor-remembers.md` has 436 added lines, its automatic activity log. They were there, uncommitted, before this session started.

**Limits on the count of new faults**: the grouping is one reader's judgement, and nothing has been matched to the open GitHub issues yet. That is Phase 9.

**Session duration**: about 1 hour

---

## Session Metadata

- **Session**: e71aad
- **Status**: COMPLETE (unverified: that each story was written by one agent and read by another; that the main session reproduced K19 to K39)
- **Blocker**: N/A
- **Blocker Category**: N/A
- **Estimated Remaining**: N/A
- **Rollback Safety**: safe to revert
- **Commits**: none before this write — this write is staged by the next commit (rule 18); its hash is in `git log -- docs/context/session-20261229-0638-every-actor-remembers.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: David's ruling on the pilot
- **Prerequisites discovered**: David's answer on Batch B, still open

## Architectural Decisions

- None this session. D16 is a decision within the plan.

## Mutation Audit

- Files with state-changing logic modified: none. The tool changes read and count friction entries.
- Tests verify actual state mutations (not just events): N/A

## Test Coverage Delta

- Tests added: 2, for the `Known` field
- Tool tests passing before: 39 → after: 41 (evidence: `node --test docs/work/chord-elegance/tools/*.test.mjs`, 41 pass, 0 fail, 2026-12-29 07:35; the tools were last edited at 06:41)
- Known untested areas: nothing in `packages/` changed, so the platform suites were not run for this summary

---

**Progressive update**: checkpoint 2026-12-29 07:27 — Phases 3 and 4 done, Batch A reviewed, Batch B waiting for David
**Progressive update**: session completed 2026-12-29 07:36 — `x` deleted, checks rerun, and the Batch B question left open for the next session
