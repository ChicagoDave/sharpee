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

## Activity Log (auto-captured)
```
[12:41:01] BUILD: Build passed — npx tsc --noEmit -p /Users/david/repos/sharpee/tsconfig.json 2>&1 | tail -20; ec
[12:41:54] EDIT: File changed via Bash — docs/work/chord-elegance/plan.md
[12:41:54] EDIT: File changed via Bash — docs/work/chord-elegance/reader-brief.md
[12:41:54] EDIT: File changed via Bash — docs/work/chord-elegance/tools/check-story.mjs
[12:41:54] EDIT: File changed via Bash — docs/work/chord-elegance/tools/compile.test.mjs
[12:41:54] EDIT: File changed via Bash — docs/work/chord-elegance/tools/lib.mjs
[12:41:54] EDIT: File changed via Bash — docs/work/chord-elegance/tools/tally.mjs
[12:41:54] EDIT: File changed via Bash — docs/work/chord-elegance/writer-brief.md
[12:42:04] EDIT: File changed via Bash — docs/context/session-20261229-0638-every-actor-remembers.md
[12:42:04] EDIT: File changed via Bash — docs/work/chord-elegance/ledger.md
[12:43:48] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e003-desert-caravan-cache/e003-desert-caravan-cache.intent.md
[12:43:50] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.intent.md
[12:43:55] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e005-cartographers-children/e005-cartographers-children.intent.md
[12:43:55] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e005-cartographers-children/e005-cartographers-children.intent.md
[12:43:55] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e005-cartographers-children/e005-cartographers-children.intent.md
[12:43:57] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e011-the-fifth-bellringer/e011-the-fifth-bellringer.intent.md
[12:44:00] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e006-metal-detector-club/e006-metal-detector-club.intent.md
[12:44:04] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e010-snowbound-chess-club/e010-snowbound-chess-club.intent.md
[12:44:06] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.intent.md
[12:44:08] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e004-auction-lot-forty/e004-auction-lot-forty.intent.md
[12:44:09] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e008-the-understudy/e008-the-understudy.intent.md
[12:44:14] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.intent.md
[12:44:46] BUILD: Build passed — cd /Users/david/repos/sharpee/docs/work/chord-elegance/corpus/e010-snowbound-che
[12:44:46] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e010-snowbound-chess-club/e010-snowbound-chess-club.friction.md
[12:44:56] BUILD: Build passed — cd /Users/david/repos/sharpee; D=docs/work/chord-elegance/corpus/e003-desert-car
[12:44:56] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e003-desert-caravan-cache/e003-desert-caravan-cache.friction.md
[12:45:01] TEST: Tests failed — 0 passing 0 failing
[12:45:02] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e006-metal-detector-club/e006-metal-detector-club.friction.md
[12:45:06] TEST: Tests passed — 1 passing 0 failing
[12:45:19] TEST: Tests failed — 0 passing 0 failing (exit 3)
[12:45:27] TEST: Tests passed — 1 passing 0 failing 1 passing 0 failing
[12:45:36] TEST: Tests passed — 1 passing 0 failing
[12:45:42] BUILD: Build passed — cd /tmp/elegance/e006-metal-detector-club; mkdir -p s2; python3 - <<'E'
s=open('
[12:45:42] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e004-auction-lot-forty/e004-auction-lot-forty.friction.md
[12:45:44] TEST: Tests failed — 0 passing 0 failing
[12:45:48] TEST: Tests passed — 1 passing 0 failing
[12:45:58] TEST: Tests failed — 1 passing 1 failing
[12:45:59] TEST: Tests failed — 0 passing 0 failing (exit 3)
[12:46:00] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e010-snowbound-chess-club/e010-snowbound-chess-club.story
[12:46:04] TEST: Tests passed — 1 passing 0 failing
[12:46:05] TEST: Tests passed — 1 passing 0 failing
[12:46:10] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e011-the-fifth-bellringer/e011-the-fifth-bellringer.friction.md
[12:46:10] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e011-the-fifth-bellringer/e011-the-fifth-bellringer.story
[12:46:11] TEST: Tests passed — 1 passing 0 failing
[12:46:11] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e008-the-understudy/e008-the-understudy.friction.md
[12:46:11] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e008-the-understudy/e008-the-understudy.story
[12:46:15] TEST: Tests passed — 1 passing 0 failing
[12:46:20] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e005-cartographers-children/e005-cartographers-children.friction.md
[12:46:20] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e005-cartographers-children/e005-cartographers-children.play
[12:46:20] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e005-cartographers-children/e005-cartographers-children.story
[12:46:20] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e008-the-understudy/e008-the-understudy.play
[12:46:20] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e008-the-understudy/e008-the-understudy.tests/3ri129n3.json
[12:46:20] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e008-the-understudy/e008-the-understudy.tests/manifest.json
[12:46:22] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e011-the-fifth-bellringer/e011-the-fifth-bellringer.play
[12:46:22] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e011-the-fifth-bellringer/e011-the-fifth-bellringer.tests/3ri129n3.json
[12:46:22] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e011-the-fifth-bellringer/e011-the-fifth-bellringer.tests/4mhngkj1.json
[12:46:22] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e011-the-fifth-bellringer/e011-the-fifth-bellringer.tests/manifest.json
[12:46:29] TEST: Tests passed — 1 passing 0 failing
[12:46:29] TEST: Tests passed — 1 passing 0 failing
[12:46:37] TEST: Tests passed — 1 passing 0 failing
[12:46:37] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.friction.md
[12:46:37] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.story
[12:46:37] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e008-the-understudy/.last-compiled.txt.next
[12:46:38] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.friction.md
[12:46:38] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.story
[12:46:38] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/house.chord
[12:46:38] EDIT: File changed via Bash — docs/context/.session-state-e71aad.json.u11PKc
[12:46:38] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/.last-compiled.txt.next
[12:46:43] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.friction.md
[12:46:43] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.play
[12:46:43] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.story
[12:46:46] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e005-cartographers-children/e005-cartographers-children.tests/3ri129n3.json
[12:46:46] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e005-cartographers-children/e005-cartographers-children.tests/manifest.json
[12:46:48] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.tests/3ri129n3.json
[12:46:48] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.tests/manifest.json
[12:46:56] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.play
[12:46:56] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.tests/3ri129n3.json
[12:46:56] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.tests/manifest.json
[12:47:56] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.tests/63rjdsdu.json
[12:47:56] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.tests/isejck49.json
[12:48:02] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.tests/69bckuz5.json
[12:48:16] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/hunt.chord
[12:48:50] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e003-desert-caravan-cache/e003-desert-caravan-cache.story
[12:49:07] BUILD: Build failed — D=/Users/david/repos/sharpee/docs/work/chord-elegance/corpus/e005-cartographers- (exit 1)
[12:49:19] BUILD: Build failed — cd /Users/david/repos/sharpee; ./sharpee ifid; D=docs/work/chord-elegance/corpus
[12:49:23] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e006-metal-detector-club/e006-metal-detector-club.story
[12:49:23] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e010-snowbound-chess-club/e010-snowbound-chess-club.play
[12:49:23] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e010-snowbound-chess-club/e010-snowbound-chess-club.tests/3ri129n3.json
[12:49:23] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e010-snowbound-chess-club/e010-snowbound-chess-club.tests/manifest.json
[12:49:32] TEST: Tests failed — 3 passing 0 failing 3 passing 0 failing
[12:49:32] TEST: Tests failed — 1 passing 0 failing
[12:49:49] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e006-metal-detector-club/e006-metal-detector-club.play
[12:49:49] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e006-metal-detector-club/e006-metal-detector-club.puzzles.json
[12:49:49] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e006-metal-detector-club/e006-metal-detector-club.tests/3ri129n3.json
[12:49:49] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e006-metal-detector-club/e006-metal-detector-club.tests/manifest.json
[12:49:49] TEST: Tests failed — 1 passing 0 failing
[12:49:57] TEST: Tests ran (status unverified) — cd /Users/david/repos/sharpee; cat > /tmp/elegance/e010-snowbound-chess-club/e3 
[12:49:58] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/people.chord
[12:49:58] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/words.chord
[12:49:58] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e003-desert-caravan-cache/e003-desert-caravan-cache.play
[12:49:58] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e004-auction-lot-forty/e004-auction-lot-forty.play
[12:49:58] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e004-auction-lot-forty/e004-auction-lot-forty.story
[12:49:58] TEST: Tests failed — 0 passing 0 failing
[12:50:04] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e003-desert-caravan-cache/e003-desert-caravan-cache.tests/3ri129n3.json
[12:50:04] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e003-desert-caravan-cache/e003-desert-caravan-cache.tests/manifest.json
[12:50:07] TEST: Tests failed — 3 passing 0 failing 3 passing 0 failing
[12:50:12] BUILD: Build failed — cd /Users/david/repos/sharpee; D=docs/work/chord-elegance/corpus/e006-metal-dete (exit 1)
[12:50:13] TEST: Tests failed — 1 passing 0 failing
[12:50:18] TEST: Tests passed — 1 passing 0 failing
[12:50:27] TEST: Tests failed — 1 passing 0 failing
[12:50:27] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e004-auction-lot-forty/e004-auction-lot-forty.tests/3ri129n3.json
[12:50:27] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e004-auction-lot-forty/e004-auction-lot-forty.tests/manifest.json
[12:50:32] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e003-desert-caravan-cache/.last-compiled.txt.next
[12:50:33] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e003-desert-caravan-cache/e003-desert-caravan-cache.tests/2g3sowa3.json
[12:50:33] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e003-desert-caravan-cache/e003-desert-caravan-cache.tests/wjbmdypw.json
[12:50:33] TEST: Tests passed — 1 passing 0 failing
[12:50:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.play
[12:50:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/3ri129n3.json
[12:50:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/manifest.json
[12:50:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e005-cartographers-children/.last-compiled.txt.next
[12:50:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e006-metal-detector-club/e006-metal-detector-club.tests/12fr4cw9.json
[12:50:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e006-metal-detector-club/e006-metal-detector-club.tests/12wkn7re.json
[12:50:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e006-metal-detector-club/e006-metal-detector-club.tests/2ebo8y42.json
[12:50:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e006-metal-detector-club/e006-metal-detector-club.tests/2g3sowa3.json
[12:50:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e006-metal-detector-club/e006-metal-detector-club.tests/3r6t1j37.json
[12:50:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e006-metal-detector-club/e006-metal-detector-club.tests/4c7kztf2.json
[12:50:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e006-metal-detector-club/e006-metal-detector-club.tests/4tyis6tm.json
[12:50:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e006-metal-detector-club/e006-metal-detector-club.tests/4xmelnnu.json
[12:50:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e006-metal-detector-club/e006-metal-detector-club.tests/4zm1sc0r.json
[12:50:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e006-metal-detector-club/e006-metal-detector-club.tests/5iq6iouh.json
[12:50:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e006-metal-detector-club/e006-metal-detector-club.tests/5pruvu0i.json
[12:50:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e006-metal-detector-club/e006-metal-detector-club.tests/5tacnvr0.json
[12:50:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e006-metal-detector-club/e006-metal-detector-club.tests/5yrnsc3h.json
[12:50:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e006-metal-detector-club/e006-metal-detector-club.tests/67qhvcc0.json
[12:50:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e006-metal-detector-club/e006-metal-detector-club.tests/8nqed4vk.json
[12:50:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e006-metal-detector-club/e006-metal-detector-club.tests/jp3sbna6.json
[12:50:41] TEST: Tests failed — 73 passing 2 failing 73 passing 2 failing
[12:50:47] TEST: Tests failed — 5 passing 0 failing 5 passing 0 failing
[12:50:52] TEST: Tests passed — 1 passing 0 failing
[12:50:52] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e004-auction-lot-forty/e004-auction-lot-forty.tests/1c8tjhyy.json
[12:50:52] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e004-auction-lot-forty/e004-auction-lot-forty.tests/1sh9xli2.json
[12:50:52] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e004-auction-lot-forty/e004-auction-lot-forty.tests/247lan12.json
[12:50:52] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e004-auction-lot-forty/e004-auction-lot-forty.tests/75hbaj85.json
[12:50:54] TEST: Tests passed — 1 passing 0 failing 1 passing 0 failing 1 passing 0 failing
[12:50:54] TEST: Tests failed — 30 passing 0 failing
[12:51:05] TEST: Tests passed — 1 passing 0 failing
[12:51:06] TEST: Tests failed — 0 passing 0 failing (exit 1)
[12:51:10] TEST: Tests passed — 1 passing 0 failing
[12:51:13] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e010-snowbound-chess-club/e010-snowbound-chess-club.tests/1hfa9qyr.json
[12:51:13] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e010-snowbound-chess-club/e010-snowbound-chess-club.tests/1oa98mwk.json
[12:51:13] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e010-snowbound-chess-club/e010-snowbound-chess-club.tests/1s4tu2kp.json
[12:51:13] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e010-snowbound-chess-club/e010-snowbound-chess-club.tests/1uu5xlvd.json
[12:51:13] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e010-snowbound-chess-club/e010-snowbound-chess-club.tests/1xaf6qvg.json
[12:51:13] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e010-snowbound-chess-club/e010-snowbound-chess-club.tests/2amviiwx.json
[12:51:13] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e010-snowbound-chess-club/e010-snowbound-chess-club.tests/3a12p9ea.json
[12:51:13] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e010-snowbound-chess-club/e010-snowbound-chess-club.tests/3d8leiya.json
[12:51:13] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e010-snowbound-chess-club/e010-snowbound-chess-club.tests/3i0qdx19.json
[12:51:13] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e010-snowbound-chess-club/e010-snowbound-chess-club.tests/3iws8b3c.json
[12:51:14] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e010-snowbound-chess-club/e010-snowbound-chess-club.tests/3m1vxx0s.json
[12:51:14] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e010-snowbound-chess-club/e010-snowbound-chess-club.tests/4cxgayer.json
[12:51:14] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e010-snowbound-chess-club/e010-snowbound-chess-club.tests/4qzydy9c.json
[12:51:14] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e010-snowbound-chess-club/e010-snowbound-chess-club.tests/51unj2bq.json
[12:51:14] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e010-snowbound-chess-club/e010-snowbound-chess-club.tests/53oxx7o0.json
[12:51:14] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e010-snowbound-chess-club/e010-snowbound-chess-club.tests/5s1x8y1j.json
[12:51:14] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e010-snowbound-chess-club/e010-snowbound-chess-club.tests/5wbecp7a.json
[12:51:14] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e010-snowbound-chess-club/e010-snowbound-chess-club.tests/5wlj3hky.json
[12:51:14] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e010-snowbound-chess-club/e010-snowbound-chess-club.tests/5y5s077c.json
[12:51:14] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e010-snowbound-chess-club/e010-snowbound-chess-club.tests/60war39o.json
[12:51:14] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e010-snowbound-chess-club/e010-snowbound-chess-club.tests/bhmn6z4f.json
[12:51:14] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e010-snowbound-chess-club/e010-snowbound-chess-club.tests/wth73opi.json
[12:51:14] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e010-snowbound-chess-club/e010-snowbound-chess-club.tests/xkbozuhb.json
[12:51:16] TEST: Tests ran (status unverified) — cd /Users/david/repos/sharpee; cat > /tmp/elegance/e003-desert-caravan-cache/e5.
[12:51:16] TEST: Tests passed — 1 passing 0 failing 1 passing 0 failing
[12:51:22] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e003-desert-caravan-cache/.last-compiled.txt.next
[12:51:23] TEST: Tests failed — 36 passing 5 failing
[12:51:23] TEST: Tests passed — 1 passing 0 failing
[12:51:32] TEST: Tests passed — 1 passing 0 failing
[12:51:32] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e006-metal-detector-club/e006-metal-detector-club.tests/2gf5s1if.json
[12:51:32] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e006-metal-detector-club/e006-metal-detector-club.tests/3963ki3f.json
[12:51:32] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e006-metal-detector-club/e006-metal-detector-club.tests/bhmn6z4f.json
[12:51:32] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e006-metal-detector-club/e006-metal-detector-club.tests/ofyamyfl.json
[12:51:32] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e006-metal-detector-club/e006-metal-detector-club.tests/oyqd4tgj.json
[12:51:32] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e006-metal-detector-club/e006-metal-detector-club.tests/uiu8iau3.json
[12:51:34] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e005-cartographers-children/e005-cartographers-children.puzzles.json
[12:51:34] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e005-cartographers-children/e005-cartographers-children.tests/12wkn7re.json
[12:51:34] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e005-cartographers-children/e005-cartographers-children.tests/1d4iyrf5.json
[12:51:34] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e005-cartographers-children/e005-cartographers-children.tests/1hcib608.json
[12:51:34] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e005-cartographers-children/e005-cartographers-children.tests/1i1d3okc.json
[12:51:34] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e005-cartographers-children/e005-cartographers-children.tests/1ml01pwu.json
[12:51:34] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e005-cartographers-children/e005-cartographers-children.tests/1oa98mwk.json
[12:51:34] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e005-cartographers-children/e005-cartographers-children.tests/1sds09es.json
[12:51:34] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e005-cartographers-children/e005-cartographers-children.tests/1xx6j28l.json
[12:51:34] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e005-cartographers-children/e005-cartographers-children.tests/2680h6w5.json
[12:51:34] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e005-cartographers-children/e005-cartographers-children.tests/337wfikj.json
[12:51:34] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e005-cartographers-children/e005-cartographers-children.tests/3l7cvc7l.json
[12:51:34] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e005-cartographers-children/e005-cartographers-children.tests/3vu9685n.json
[12:51:34] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e005-cartographers-children/e005-cartographers-children.tests/4wh35ku6.json
[12:51:34] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e005-cartographers-children/e005-cartographers-children.tests/52u3upyo.json
[12:51:34] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e005-cartographers-children/e005-cartographers-children.tests/5g8ao9ih.json
[12:51:34] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e005-cartographers-children/e005-cartographers-children.tests/5pktle5c.json
[12:51:34] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e005-cartographers-children/e005-cartographers-children.tests/60gc0hgh.json
[12:51:34] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e005-cartographers-children/e005-cartographers-children.tests/60tkbme5.json
[12:51:34] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e005-cartographers-children/e005-cartographers-children.tests/62f7z874.json
[12:51:34] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e005-cartographers-children/e005-cartographers-children.tests/d4r5vyxl.json
[12:51:34] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e005-cartographers-children/e005-cartographers-children.tests/d622czhq.json
[12:51:34] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e005-cartographers-children/e005-cartographers-children.tests/wvwj7ia6.json
[12:51:37] TEST: Tests passed — 30 passing 0 failing
[12:51:44] TEST: Tests failed — 1 passing 6 failing 1 passing 6 failing 1 passing 6 failing
[12:51:53] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/.last-compiled.txt.next
[12:51:53] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e004-auction-lot-forty/.last-compiled.txt.next
[12:51:53] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e006-metal-detector-club/.last-compiled.txt.next
[12:51:56] TEST: Tests failed — 49 passing 3 failing
[12:51:56] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e004-auction-lot-forty/e004-auction-lot-forty.tests/32jdslxc.json
[12:51:56] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e004-auction-lot-forty/e004-auction-lot-forty.tests/3k0youmz.json
[12:51:56] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e004-auction-lot-forty/e004-auction-lot-forty.tests/62p828fq.json
[12:51:56] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e004-auction-lot-forty/e004-auction-lot-forty.tests/6do84ixf.json
[12:51:56] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e004-auction-lot-forty/e004-auction-lot-forty.tests/hada1ll3.json
[12:52:03] TEST: Tests ran (status unverified) — cd /Users/david/repos/sharpee; D=docs/work/chord-elegance/corpus/e010-snowbound-
[12:52:03] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e010-snowbound-chess-club/e010-snowbound-chess-club.puzzles.json
[12:52:12] TEST: Tests failed — 74 passing 1 failing 74 passing 1 failing
[12:52:12] TEST: Tests failed — 68 passing 5 failing 68 passing 5 failing
[12:52:12] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e011-the-fifth-bellringer/e011-the-fifth-bellringer.tests/1h0668sj.json
[12:52:12] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e011-the-fifth-bellringer/e011-the-fifth-bellringer.tests/1oa98mwk.json
[12:52:12] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e011-the-fifth-bellringer/e011-the-fifth-bellringer.tests/1qb4frgc.json
[12:52:12] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e011-the-fifth-bellringer/e011-the-fifth-bellringer.tests/1s4tu2kp.json
[12:52:12] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e011-the-fifth-bellringer/e011-the-fifth-bellringer.tests/1sds09es.json
[12:52:12] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e011-the-fifth-bellringer/e011-the-fifth-bellringer.tests/1u20wvva.json
[12:52:12] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e011-the-fifth-bellringer/e011-the-fifth-bellringer.tests/1z9e71y6.json
[12:52:12] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e011-the-fifth-bellringer/e011-the-fifth-bellringer.tests/233k9hre.json
[12:52:12] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e011-the-fifth-bellringer/e011-the-fifth-bellringer.tests/2gkssw4r.json
[12:52:12] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e011-the-fifth-bellringer/e011-the-fifth-bellringer.tests/2ik3m3bn.json
[12:52:12] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e011-the-fifth-bellringer/e011-the-fifth-bellringer.tests/2m581k0y.json
[12:52:12] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e011-the-fifth-bellringer/e011-the-fifth-bellringer.tests/33mcgvyn.json
[12:52:12] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e011-the-fifth-bellringer/e011-the-fifth-bellringer.tests/4edl698z.json
[12:52:12] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e011-the-fifth-bellringer/e011-the-fifth-bellringer.tests/4eyjtvnf.json
[12:52:12] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e011-the-fifth-bellringer/e011-the-fifth-bellringer.tests/4qzydy9c.json
[12:52:12] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e011-the-fifth-bellringer/e011-the-fifth-bellringer.tests/52u3upyo.json
[12:52:12] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e011-the-fifth-bellringer/e011-the-fifth-bellringer.tests/5cvpsydp.json
[12:52:12] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e011-the-fifth-bellringer/e011-the-fifth-bellringer.tests/5d7ecz0y.json
[12:52:12] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e011-the-fifth-bellringer/e011-the-fifth-bellringer.tests/eg3gnqqm.json
[12:52:12] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e011-the-fifth-bellringer/e011-the-fifth-bellringer.tests/ys0tl5j1.json
[12:52:12] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e010-snowbound-chess-club/.last-compiled.txt.next
[12:52:15] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e003-desert-caravan-cache/e003-desert-caravan-cache.tests/1m1dkbwd.json
[12:52:15] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e003-desert-caravan-cache/e003-desert-caravan-cache.tests/1oa98mwk.json
[12:52:15] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e003-desert-caravan-cache/e003-desert-caravan-cache.tests/1skspg6e.json
[12:52:15] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e003-desert-caravan-cache/e003-desert-caravan-cache.tests/2ndlb0ei.json
[12:52:15] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e003-desert-caravan-cache/e003-desert-caravan-cache.tests/2xkn0ibd.json
[12:52:15] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e003-desert-caravan-cache/e003-desert-caravan-cache.tests/34xn4z9n.json
[12:52:15] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e003-desert-caravan-cache/e003-desert-caravan-cache.tests/35kl8ali.json
[12:52:15] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e003-desert-caravan-cache/e003-desert-caravan-cache.tests/3mtdwsal.json
[12:52:15] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e003-desert-caravan-cache/e003-desert-caravan-cache.tests/3s7kynps.json
[12:52:15] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e003-desert-caravan-cache/e003-desert-caravan-cache.tests/3zrh44hk.json
[12:52:15] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e003-desert-caravan-cache/e003-desert-caravan-cache.tests/4t0fde4f.json
[12:52:15] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e003-desert-caravan-cache/e003-desert-caravan-cache.tests/4x4z2mbk.json
[12:52:15] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e003-desert-caravan-cache/e003-desert-caravan-cache.tests/5oqq05ks.json
[12:52:15] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e003-desert-caravan-cache/e003-desert-caravan-cache.tests/uaij8krs.json
[12:52:15] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e003-desert-caravan-cache/e003-desert-caravan-cache.tests/ys0tl5j1.json
[12:52:15] TEST: Tests failed — 39 passing 0 failing
[12:52:15] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e005-cartographers-children/.last-compiled.txt.next
[12:52:28] TEST: Tests failed — 80 passing 6 failing
[12:52:28] TEST: Tests passed — 1 passing 0 failing
[12:52:28] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e001-surveyors-chest/.last-compiled.txt.next
[12:52:31] TEST: Tests passed — 1 passing 0 failing
[12:52:31] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.tests/1oa98mwk.json
[12:52:31] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.tests/2680h6w5.json
[12:52:31] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.tests/2eqlij3b.json
[12:52:31] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.tests/2tjtw9vr.json
[12:52:31] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.tests/3mnbhhk0.json
[12:52:32] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.tests/3qdybgg3.json
[12:52:32] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.tests/3w7a0aaw.json
[12:52:32] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.tests/49p0mviz.json
[12:52:32] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.tests/49xk5iwm.json
[12:52:32] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.tests/4d2r23x6.json
[12:52:32] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.tests/4kqx2ozx.json
[12:52:32] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.tests/52u3upyo.json
[12:52:32] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.tests/53oxx7o0.json
[12:52:32] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.tests/5485uy07.json
[12:52:32] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.tests/557ac4jg.json
[12:52:32] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.tests/5t8ijbgl.json
[12:52:32] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.tests/5xpf7qen.json
[12:52:32] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.tests/64gxh4jx.json
[12:52:32] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.tests/90d0aajh.json
[12:52:32] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.tests/kut080jl.json
[12:52:32] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.tests/oj4q5zao.json
[12:52:32] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.tests/pylrcusj.json
[12:52:32] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.tests/qe7uno9s.json
[12:52:32] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.tests/t06clhrw.json
[12:52:32] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.tests/vjrf1dku.json
[12:52:32] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.tests/xi5uh9zu.json
[12:52:32] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e004-auction-lot-forty/e004-auction-lot-forty.tests/1qb4frgc.json
[12:52:32] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e004-auction-lot-forty/e004-auction-lot-forty.tests/2h62epsl.json
[12:52:32] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e004-auction-lot-forty/e004-auction-lot-forty.tests/3su4er5x.json
[12:52:32] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e004-auction-lot-forty/e004-auction-lot-forty.tests/5akk8zz7.json
[12:52:32] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e004-auction-lot-forty/e004-auction-lot-forty.tests/5f5kqfxv.json
[12:52:33] TEST: Tests failed — 58 passing 5 failing 58 passing 5 failing
[12:52:36] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e003-desert-caravan-cache/e003-desert-caravan-cache.tests/1sh9xli2.json
[12:52:36] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e003-desert-caravan-cache/e003-desert-caravan-cache.tests/216phe2y.json
[12:52:36] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e003-desert-caravan-cache/e003-desert-caravan-cache.tests/26uv1y8h.json
[12:52:36] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e003-desert-caravan-cache/e003-desert-caravan-cache.tests/3iwx547y.json
[12:52:36] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e003-desert-caravan-cache/e003-desert-caravan-cache.tests/4ed4n2np.json
[12:52:36] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e003-desert-caravan-cache/e003-desert-caravan-cache.tests/58e5j2de.json
[12:52:36] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e003-desert-caravan-cache/e003-desert-caravan-cache.tests/6aueqze9.json
[12:52:36] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e003-desert-caravan-cache/e003-desert-caravan-cache.tests/bhmn6z4f.json
[12:52:36] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e003-desert-caravan-cache/e003-desert-caravan-cache.tests/fys74z3x.json
[12:52:42] TEST: Tests failed — 1 passing 0 failing 1 passing 0 failing 1 passing 0 failing
[12:52:46] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e011-the-fifth-bellringer/e011-the-fifth-bellringer.tests/196y3u2u.json
[12:52:46] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e011-the-fifth-bellringer/e011-the-fifth-bellringer.tests/3lukissu.json
[12:52:46] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e011-the-fifth-bellringer/e011-the-fifth-bellringer.tests/49p0mviz.json
[12:52:46] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e011-the-fifth-bellringer/e011-the-fifth-bellringer.tests/53oxx7o0.json
[12:52:46] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e011-the-fifth-bellringer/e011-the-fifth-bellringer.tests/6rm819dc.json
[12:52:48] TEST: Tests failed — 74 passing 1 failing 74 passing 1 failing
[12:52:48] TEST: Tests failed — 76 passing 1 failing
[12:52:52] TEST: Tests passed — 1 passing 0 failing 1 passing 0 failing
[12:52:52] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e004-auction-lot-forty/e004-auction-lot-forty.tests/215mz8nk.json
[12:52:52] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e004-auction-lot-forty/e004-auction-lot-forty.tests/5g1qym74.json
[12:52:52] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.tests/151tv042.json
[12:52:52] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.tests/1oa98mwk.json
[12:52:52] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.tests/1tb60410.json
[12:52:52] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.tests/2k9ol0tp.json
[12:52:52] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.tests/2zwtuk72.json
[12:52:52] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.tests/3rtv3g7g.json
[12:52:52] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.tests/4trl3b9v.json
[12:52:52] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.tests/53z1snqh.json
[12:52:52] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.tests/58e5j2de.json
[12:52:52] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.tests/5n13wt2h.json
[12:52:52] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.tests/6aif8t89.json
[12:52:52] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.tests/d4r5vyxl.json
[12:52:52] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.tests/oef2vupt.json
[12:52:53] TEST: Tests passed — 65 passing 0 failing
[12:52:53] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e005-cartographers-children/e005-cartographers-children.tests/7k55s52k.json
[12:52:53] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e003-desert-caravan-cache/.last-compiled.txt.next
[12:52:55] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e001-surveyors-chest/.last-compiled.txt.next
[12:52:58] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.tests/1mts5q7a.json
[12:53:02] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e011-the-fifth-bellringer/.last-compiled.txt.next
[12:53:02] TEST: Tests passed — 1 passing 0 failing
[12:53:04] TEST: Tests passed — 1 passing 0 failing 1 passing 0 failing
[12:53:04] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e011-the-fifth-bellringer/e011-the-fifth-bellringer.tests/5wdlu6dt.json
[12:53:05] TEST: Tests failed — 77 passing 1 failing
[12:53:09] TEST: Tests failed — 74 passing 1 failing
[12:53:13] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e004-auction-lot-forty/e004-auction-lot-forty.puzzles.json
[12:53:21] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e011-the-fifth-bellringer/e011-the-fifth-bellringer.puzzles.json
[12:53:21] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e011-the-fifth-bellringer/e011-the-fifth-bellringer.tests/b0vrkgui.json
[12:53:27] BUILD: Build failed — cd /Users/david/repos/sharpee; D=docs/work/chord-elegance/corpus/e003-desert-car
[12:53:33] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e005-cartographers-children/e005-cartographers-children.tests/1c7vdi6q.json
[12:53:33] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e005-cartographers-children/e005-cartographers-children.tests/4rzdndz1.json
[12:53:33] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e005-cartographers-children/e005-cartographers-children.tests/66e1twtw.json
[12:53:33] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e005-cartographers-children/e005-cartographers-children.tests/g7bvzt2s.json
[12:53:33] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e005-cartographers-children/e005-cartographers-children.tests/oef2vupt.json
[12:53:33] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e008-the-understudy/e008-the-understudy.puzzles.json
[12:53:33] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e008-the-understudy/e008-the-understudy.tests/1gtzr6hw.json
[12:53:33] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e008-the-understudy/e008-the-understudy.tests/1j7wp2z9.json
[12:53:33] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e008-the-understudy/e008-the-understudy.tests/1odnpeli.json
[12:53:33] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e008-the-understudy/e008-the-understudy.tests/1sds09es.json
[12:53:33] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e008-the-understudy/e008-the-understudy.tests/2ix5emta.json
[12:53:33] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e008-the-understudy/e008-the-understudy.tests/2klwvs44.json
[12:53:33] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e008-the-understudy/e008-the-understudy.tests/2mm50gei.json
[12:53:33] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e008-the-understudy/e008-the-understudy.tests/2qy54l06.json
[12:53:33] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e008-the-understudy/e008-the-understudy.tests/3cejhpw7.json
[12:53:33] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e008-the-understudy/e008-the-understudy.tests/4wyi7qdl.json
[12:53:33] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e008-the-understudy/e008-the-understudy.tests/5ovvqs72.json
[12:53:33] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e008-the-understudy/e008-the-understudy.tests/60i5h4sb.json
[12:53:33] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e008-the-understudy/e008-the-understudy.tests/6k66d7ys.json
[12:53:33] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e008-the-understudy/e008-the-understudy.tests/brpr9zuy.json
[12:53:33] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e008-the-understudy/e008-the-understudy.tests/g1wawtgi.json
[12:53:34] TEST: Tests ran (status unverified) — S=/tmp/elegance/e008-the-understudy; cd $S; sed -i '' 's/certain, certain/certai
[12:53:36] TEST: Tests passed — 1 passing 0 failing
[12:53:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/12wkn7re.json
[12:53:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/13ickibx.json
[12:53:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/1maxa5u2.json
[12:53:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/1oa98mwk.json
[12:53:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/25wfaizj.json
[12:53:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/2nsy98r2.json
[12:53:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/2tcbrxzw.json
[12:53:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/3jescwx7.json
[12:53:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/3wyetvgk.json
[12:53:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/3yee04a4.json
[12:53:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/5485uy07.json
[12:53:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/5e15xqni.json
[12:53:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/5jawgp66.json
[12:53:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/5kx6hjru.json
[12:53:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/c0y9dbbi.json
[12:53:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/hv3d8su7.json
[12:53:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e006-metal-detector-club/e006-metal-detector-club.tests/1gp39tbo.json
[12:53:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e006-metal-detector-club/e006-metal-detector-club.tests/62t2qy9j.json
[12:53:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e008-the-understudy/.last-compiled.txt.next
[12:53:42] TEST: Tests passed — 1 passing 0 failing
[12:53:44] TEST: Tests passed — 76 passing 0 failing
[12:53:54] TEST: Tests failed — 1 passing 0 failing
[12:54:01] TEST: Tests passed — 1 passing 0 failing
[12:54:06] TEST: Tests failed — 66 passing 1 failing
[12:54:06] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/1dqnn83f.json
[12:54:06] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/1ljwqsmj.json
[12:54:06] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/1sl83yo3.json
[12:54:06] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/3g1ccg24.json
[12:54:06] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/3nkcyard.json
[12:54:06] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/3soi3m0b.json
[12:54:07] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/4c8eqb2s.json
[12:54:07] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/4f3k4so3.json
[12:54:07] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/50k43n4h.json
[12:54:07] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/51n0zoct.json
[12:54:07] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/5yse6oj7.json
[12:54:07] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e005-cartographers-children/e005-cartographers-children.tests/1ebuavaj.json
[12:54:07] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e005-cartographers-children/e005-cartographers-children.tests/3em92f42.json
[12:54:07] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e005-cartographers-children/e005-cartographers-children.tests/3f74w261.json
[12:54:08] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.tests/4qzydy9c.json
[12:54:08] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.tests/644gc7ns.json
[12:54:12] TEST: Tests failed — 70 passing 1 failing
[12:54:12] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e003-desert-caravan-cache/e003-desert-caravan-cache.puzzles.json
[12:54:12] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e006-metal-detector-club/e006-metal-detector-club.tests/1hl44egd.json
[12:54:12] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e006-metal-detector-club/e006-metal-detector-club.tests/26ielhjl.json
[12:54:12] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e006-metal-detector-club/e006-metal-detector-club.tests/3kfpa0r0.json
[12:54:12] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e006-metal-detector-club/e006-metal-detector-club.tests/6c7wrbyr.json
[12:54:17] TEST: Tests failed — 1 passing 0 failing
[12:54:27] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e008-the-understudy/e008-the-understudy.tests/2kmazn6v.json
[12:54:27] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e008-the-understudy/e008-the-understudy.tests/3cejhpw7.json
[12:54:42] TEST: Tests passed — 80 passing 0 failing
[12:54:42] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e011-the-fifth-bellringer/e011-the-fifth-bellringer.tests/1s4tu2kp.json
[12:54:42] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e011-the-fifth-bellringer/e011-the-fifth-bellringer.tests/42950w6m.json
[12:54:43] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.tests/2koigwwb.json
[12:54:43] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.tests/3qf6m887.json
[12:54:43] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.tests/5igsfvoa.json
[12:54:43] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.tests/5p4vh7tp.json
[12:54:43] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.tests/6c4pv212.json
[12:54:43] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.tests/evc5wwoa.json
[12:54:43] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e010-snowbound-chess-club/e010-snowbound-chess-club.tests/4fz9dz1m.json
[12:54:43] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e010-snowbound-chess-club/e010-snowbound-chess-club.tests/4wwvgfzt.json
[12:54:47] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.puzzles.json
[12:54:47] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.tests/26ucsc8r.json
[12:54:48] TEST: Tests failed — 41 passing 0 failing 41 passing 0 failing 1 passing
[12:54:51] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e004-auction-lot-forty/e004-auction-lot-forty.tests/3lukissu.json
[12:54:51] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e004-auction-lot-forty/e004-auction-lot-forty.tests/3qf6m887.json
[12:54:51] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e004-auction-lot-forty/e004-auction-lot-forty.tests/3xeqkuvz.json
[12:54:51] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e004-auction-lot-forty/e004-auction-lot-forty.tests/62mf81u7.json
[12:54:51] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e005-cartographers-children/e005-cartographers-children.claims.chord
[12:54:53] TEST: Tests passed — 67 passing 0 failing
[12:54:55] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.tests/5g1qym74.json
[12:54:55] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.tests/hada1ll3.json
[12:54:56] TEST: Tests passed — 75 passing 0 failing
[12:55:01] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e006-metal-detector-club/e006-metal-detector-club.tests/1ljwqsmj.json
[12:55:01] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e006-metal-detector-club/e006-metal-detector-club.tests/2ebo8y42.json
[12:55:01] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e006-metal-detector-club/e006-metal-detector-club.tests/5tacnvr0.json
[12:55:03] TEST: Tests failed — 77 passing 0 failing
[12:55:13] TEST: Tests failed — 1 passing 0 failing 95 passing 0 failing
[12:55:22] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.tests/3qf6m887.json
[12:55:22] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.tests/62mf81u7.json
[12:55:27] TEST: Tests passed — 67 passing 0 failing
[12:55:27] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/137pkmc0.json
[12:55:27] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/27vlfs8y.json
[12:55:27] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/eufw85k0.json
[12:55:27] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/i424jria.json
[12:55:27] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/mxyoome1.json
[12:55:38] TEST: Tests failed — 91 passing 2 failing
[12:55:38] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e004-auction-lot-forty/.last-compiled.txt.next
[12:55:39] TEST: Tests ran (status unverified) — cd /Users/david/repos/sharpee; python3 - <<'E'
d='docs/work/chord-elegance/corpu
[12:55:50] TEST: Tests failed — 104 passing 3 failing 104 passing 3 failing
[12:55:50] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e010-snowbound-chess-club/.last-compiled.txt.next
[12:55:55] BUILD: Build passed — cat > /tmp/elegance/e011-the-fifth-bellringer/log.py <<'PY'
import re
D='/Users/
[12:55:55] TEST: Tests failed — 41 passing 0 failing 1 passing
[12:55:57] BUILD: Build failed — cd /Users/david/repos/sharpee; D=docs/work/chord-elegance/corpus/e003-desert-car
[12:56:05] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.puzzles.json
[12:56:07] TEST: Tests failed — 108 passing 0 failing 108 passing 0 failing (exit 2)
[12:56:19] TEST: Tests passed — 1 passing 0 failing 71 passing 0 failing 1 passing
[12:56:23] BUILD: Build passed — cd /Users/david/repos/sharpee; D=docs/work/chord-elegance/corpus/e006-metal-dete
[12:56:32] TEST: Tests passed — 1 passing 0 failing 1 passing 0 failing
[12:56:45] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e006-metal-detector-club/.last-compiled.txt.next
[12:56:49] EDIT: File changed via Bash — docs/context/.session-state-e71aad.json.lDq7rS
[12:56:56] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/.last-compiled.txt.next
[12:56:56] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.puzzles.json
[12:56:58] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/196y3u2u.json
[12:56:58] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/1hl44egd.json
[12:56:58] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/196y3u2u.json
[12:56:58] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/1s4tu2kp.json
[12:56:58] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/1hl44egd.json
[12:56:58] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/1uv3n0ez.json
[12:56:58] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/196y3u2u.json
[12:56:58] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/2culwtv2.json
[12:56:58] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/1hl44egd.json
[12:56:58] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/3r6t1j37.json
[12:56:58] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/1s4tu2kp.json
[12:56:58] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/49p0mviz.json
[12:56:58] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/1uv3n0ez.json
[12:56:58] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/543ogd8g.json
[12:56:58] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/1s4tu2kp.json
[12:56:58] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/2culwtv2.json
[12:56:58] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/58e5j2de.json
[12:56:58] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/1uv3n0ez.json
[12:56:58] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/3r6t1j37.json
[12:56:58] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/gjdqlq76.json
[12:56:58] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/2culwtv2.json
[12:56:58] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/49p0mviz.json
[12:56:58] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/kut080jl.json
[12:56:58] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/3r6t1j37.json
[12:56:58] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/543ogd8g.json
[12:56:58] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/49p0mviz.json
[12:56:58] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/543ogd8g.json
[12:56:58] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/58e5j2de.json
[12:56:58] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/gjdqlq76.json
[12:56:58] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/58e5j2de.json
[12:56:58] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/gjdqlq76.json
[12:56:58] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/kut080jl.json
[12:56:58] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/kut080jl.json
[12:57:05] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e008-the-understudy/.last-compiled.txt.next
[12:57:07] TEST: Tests failed — 77 passing 0 failing 77 passing 0 failing
[12:57:25] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/29u1zib4.json
[12:57:31] TEST: Tests failed — 111 passing 0 failing 111 passing 0 failing
[12:57:36] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e012-death-on-the-night-shift/e012-death-on-the-night-shift.intent.md
[12:57:36] TEST: Tests failed — 1 passing 0 failing 1 passing 0 failing
[12:57:54] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e014-the-false-door/e014-the-false-door.intent.md
[12:58:12] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e015-nile-in-flood/e015-nile-in-flood.intent.md
[12:58:12] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e015-nile-in-flood/e015-nile-in-flood.intent.md
[12:58:12] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e015-nile-in-flood/e015-nile-in-flood.intent.md
[12:58:12] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e015-nile-in-flood/e015-nile-in-flood.intent.md
[12:58:12] EDIT: File changed via Bash — docs/context/.session-state-e71aad.json.3f2szp
[12:58:12] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e015-nile-in-flood/e015-nile-in-flood.intent.md
[12:58:37] EDIT: File changed via Bash — docs/context/.session-state-e71aad.json.Xu2gPN
[12:58:45] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e016-archaeologists-cipher/e016-archaeologists-cipher.intent.md
[12:58:46] EDIT: File changed via Bash — docs/context/.session-state-e71aad.json.6Tpuy4
[12:58:51] EDIT: File changed via Bash — docs/context/.session-state-e71aad.json.FEMAlE
[12:58:51] EDIT: File changed via Bash — docs/context/.session-state-e71aad.json.FEMAlE
[12:58:53] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e017-feather-and-scale/e017-feather-and-scale.intent.md
[12:59:01] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e018-airless/e018-airless.intent.md
[12:59:06] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e019-the-long-sleepers/e019-the-long-sleepers.intent.md
[12:59:06] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e019-the-long-sleepers/e019-the-long-sleepers.intent.md
[12:59:20] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.intent.md
[12:59:24] TEST: Tests failed — 69 passing 2 failing 71 passing 0 failing 69 passing 2 failing 71 passing 0 failing
[12:59:31] BUILD: Build passed — cd /Users/david/repos/sharpee; D=docs/work/chord-elegance/corpus/e012-death-on-t
[12:59:31] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e012-death-on-the-night-shift/e012-death-on-the-night-shift.friction.md
[12:59:31] EDIT: File changed via Bash — docs/context/.session-state-e71aad.json.lPE7mJ
[12:59:57] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e021-low-gravity-olympics/e021-low-gravity-olympics.intent.md
[13:00:01] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e015-nile-in-flood/e015-nile-in-flood.story
[13:00:10] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e014-the-false-door/.last-compiled.txt.next
[13:00:10] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e014-the-false-door/e014-the-false-door.friction.md
[13:00:10] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e014-the-false-door/e014-the-false-door.story
[13:00:13] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e016-archaeologists-cipher/.last-compiled.txt.next
[13:00:14] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e016-archaeologists-cipher/e016-archaeologists-cipher.friction.md
[13:00:14] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e016-archaeologists-cipher/e016-archaeologists-cipher.story
[13:00:20] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e014-the-false-door/.last-compiled.txt.next
[13:00:20] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e014-the-false-door/e014-the-false-door.play
[13:00:21] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e014-the-false-door/e014-the-false-door.tests/3ri129n3.json
[13:00:21] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e014-the-false-door/e014-the-false-door.tests/manifest.json
[13:00:28] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e018-airless/e018-airless.friction.md
[13:00:44] TEST: Tests passed — 1 passing 0 failing
[13:00:44] TEST: Tests passed — 1 passing 0 failing
[13:00:52] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e010-snowbound-chess-club/e010-snowbound-chess-club.reader.md
[13:00:56] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.friction.md
[13:00:56] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.story
[13:01:05] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e017-feather-and-scale/e017-feather-and-scale.friction.md
[13:01:05] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e017-feather-and-scale/e017-feather-and-scale.play
[13:01:05] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e017-feather-and-scale/e017-feather-and-scale.story
[13:01:05] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e017-feather-and-scale/regions/river.chord
[13:01:05] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e017-feather-and-scale/regions/tomb.chord
[13:01:05] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e017-feather-and-scale/regions/words.chord
[13:01:05] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.play
[13:01:05] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.tests/11waxu2j.json
[13:01:05] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.tests/3ri129n3.json
[13:01:05] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.tests/4llrdx3i.json
[13:01:05] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.tests/manifest.json
[13:01:21] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e019-the-long-sleepers/.last-compiled.txt.next
[13:01:21] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e019-the-long-sleepers/decks/aft.chord
[13:01:21] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e019-the-long-sleepers/decks/empty.chord
[13:01:21] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e019-the-long-sleepers/decks/garden.chord
[13:01:21] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e019-the-long-sleepers/decks/sleepers.chord
[13:01:21] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e019-the-long-sleepers/decks/watch.chord
[13:01:21] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e019-the-long-sleepers/e019-the-long-sleepers.friction.md
[13:01:21] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e019-the-long-sleepers/e019-the-long-sleepers.story
[13:01:21] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e019-the-long-sleepers/people/osei.chord
[13:01:21] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e019-the-long-sleepers/traits.chord
[13:01:21] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e019-the-long-sleepers/words.chord
[13:01:24] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e017-feather-and-scale/e017-feather-and-scale.tests/3ri129n3.json
[13:01:24] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e017-feather-and-scale/e017-feather-and-scale.tests/manifest.json
[13:01:26] TEST: Tests passed — 71 passing 0 failing
[13:01:32] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e021-low-gravity-olympics/e021-low-gravity-olympics.friction.md
[13:01:32] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e021-low-gravity-olympics/e021-low-gravity-olympics.story
[13:01:34] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e017-feather-and-scale/.last-compiled.txt.next
[13:01:46] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e019-the-long-sleepers/e019-the-long-sleepers.play
[13:01:46] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e019-the-long-sleepers/e019-the-long-sleepers.tests/3ri129n3.json
[13:01:46] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e019-the-long-sleepers/e019-the-long-sleepers.tests/manifest.json
[13:01:54] TEST: Tests passed — 1 passing 0 failing
[13:01:57] TEST: Tests passed — 1 passing 0 failing
[13:02:05] TEST: Tests passed — 1 passing 0 failing
[13:02:06] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e006-metal-detector-club/e006-metal-detector-club.reader.md
[13:02:10] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e004-auction-lot-forty/e004-auction-lot-forty.reader.md
[13:02:15] BUILD: Build passed — cd /Users/david/repos/sharpee; timeout 30 ./sharpee ifid; cat > docs/work/chord-
[13:02:15] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e011-the-fifth-bellringer/e011-the-fifth-bellringer.reader.md
[13:02:15] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e018-airless/e018-airless.play
[13:02:15] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e018-airless/e018-airless.story
[13:02:18] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e018-airless/.last-compiled.txt.next
[13:02:28] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e003-desert-caravan-cache/e003-desert-caravan-cache.reader.md
[13:02:33] BUILD: Build passed — cd /Users/david/repos/sharpee/docs/work/chord-elegance/corpus/e012-death-on-the-
[13:02:33] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e012-death-on-the-night-shift/aprons.chord
[13:02:33] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e012-death-on-the-night-shift/e012-death-on-the-night-shift.story
[13:02:33] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e012-death-on-the-night-shift/ground-floor.chord
[13:02:33] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e012-death-on-the-night-shift/oven-and-mixer.chord
[13:02:33] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e012-death-on-the-night-shift/upstairs.chord
[13:02:33] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e012-death-on-the-night-shift/verbs.chord
[13:02:33] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e021-low-gravity-olympics/e021-low-gravity-olympics.play
[13:02:33] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e021-low-gravity-olympics/e021-low-gravity-olympics.tests/3ri129n3.json
[13:02:33] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e021-low-gravity-olympics/e021-low-gravity-olympics.tests/manifest.json
[13:02:38] EDIT: File changed via Bash — docs/context/.session-state-e71aad.json.bCuFM9
[13:02:54] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e008-the-understudy/e008-the-understudy.reader.md
[13:02:55] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.reader.md
[13:02:59] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e015-nile-in-flood/.last-compiled.txt.next
[13:02:59] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e015-nile-in-flood/e015-nile-in-flood.friction.md
[13:02:59] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e015-nile-in-flood/e015-nile-in-flood.play
[13:03:00] TEST: Tests failed — 1 passing 0 failing
[13:03:18] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e015-nile-in-flood/e015-nile-in-flood.tests/3ri129n3.json
[13:03:18] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e015-nile-in-flood/e015-nile-in-flood.tests/manifest.json
[13:03:25] BUILD: Build failed — cd /Users/david/repos/sharpee; D=docs/work/chord-elegance/corpus/e017-feather-an
[13:03:34] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e017-feather-and-scale/regions/gates.chord
[13:03:44] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.reader.md
[13:03:49] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e005-cartographers-children/e005-cartographers-children.reader.md
[13:03:52] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e016-archaeologists-cipher/e016-archaeologists-cipher.play
[13:03:52] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e016-archaeologists-cipher/e016-archaeologists-cipher.tests/3ri129n3.json
[13:03:52] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e016-archaeologists-cipher/e016-archaeologists-cipher.tests/manifest.json
[13:04:00] BUILD: Build failed — cd /Users/david/repos/sharpee/docs/work/chord-elegance/corpus/e012-death-on-the-
[13:04:02] TEST: Tests passed — 1 passing 0 failing
[13:04:02] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e012-death-on-the-night-shift/benny.chord
[13:04:02] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e012-death-on-the-night-shift/curtis.chord
[13:04:02] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e012-death-on-the-night-shift/magda.chord
[13:04:02] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e012-death-on-the-night-shift/shireen.chord
[13:04:02] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e012-death-on-the-night-shift/words.chord
[13:04:02] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e019-the-long-sleepers/people/gardener.chord
[13:04:18] BUILD: Build failed — cd /Users/david/repos/sharpee; D=docs/work/chord-elegance/corpus/e012-death-on-t (exit 1)
[13:04:19] BUILD: Build failed — cd /Users/david/repos/sharpee; D=docs/work/chord-elegance/corpus/e014-the-false-
[13:04:30] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e012-death-on-the-night-shift/e012-death-on-the-night-shift.play
[13:04:30] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/1fjhwgid.json
[13:04:30] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/3iwx547y.json
[13:04:30] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/3ri129n3.json
[13:04:30] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/44h71ro4.json
[13:04:30] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/5rujydc9.json
[13:04:30] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/f0gkltza.json
[13:04:30] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/manifest.json
[13:04:31] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/oef2vupt.json
[13:04:31] TEST: Tests passed — 1 passing 0 failing
[13:04:46] TEST: Tests passed — 1 passing 0 failing
[13:04:46] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e014-the-false-door/e014-the-false-door.tests/1xgwy6f5.json
[13:04:46] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e014-the-false-door/e014-the-false-door.tests/20l9kw74.json
[13:04:46] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e014-the-false-door/e014-the-false-door.tests/2xjdx88u.json
[13:04:46] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e014-the-false-door/e014-the-false-door.tests/48klthrx.json
[13:04:46] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e014-the-false-door/e014-the-false-door.tests/4ugk6fk2.json
[13:04:46] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e014-the-false-door/e014-the-false-door.tests/4zhg2cqp.json
[13:04:46] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e014-the-false-door/e014-the-false-door.tests/54rctspp.json
[13:04:46] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e014-the-false-door/e014-the-false-door.tests/6c0slnvp.json
[13:04:46] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e017-feather-and-scale/regions/wrongs.chord
[13:04:47] TEST: Tests failed — 8 passing 11 failing
[13:04:57] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.reader.md
[13:05:01] TEST: Tests passed — 1 passing 0 failing 1 passing 0 failing
[13:05:01] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e014-the-false-door/e014-the-false-door.tests/35iuvp95.json
[13:05:03] TEST: Tests failed — 17 passing 9 failing
[13:05:11] TEST: Tests passed — 1 passing 0 failing
[13:05:11] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/13jw4ead.json
[13:05:11] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/1m5pa5fi.json
[13:05:11] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/uaij8krs.json
[13:05:11] EDIT: File changed via Bash — docs/context/.session-state-e71aad.json.oROHcx
[13:05:18] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e020-salvage-rights/.last-compiled.txt.next
[13:05:32] BUILD: Build failed — cd /Users/david/repos/sharpee; D=docs/work/chord-elegance/corpus/e018-airless; p
[13:05:33] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/13poufvn.json
[13:05:33] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/1d4iyrf5.json
[13:05:33] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/1fjhwgid.json
[13:05:33] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/26uv1y8h.json
[13:05:33] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/3mnbhhk0.json
[13:05:43] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e016-archaeologists-cipher/e016-archaeologists-cipher.tests/26uv1y8h.json
[13:05:43] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e016-archaeologists-cipher/e016-archaeologists-cipher.tests/42wsz1s4.json
[13:05:43] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e016-archaeologists-cipher/e016-archaeologists-cipher.tests/53oxx7o0.json
[13:05:43] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e016-archaeologists-cipher/e016-archaeologists-cipher.tests/6cquril8.json
[13:05:43] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e019-the-long-sleepers/people/marguerite.chord
[13:05:43] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e019-the-long-sleepers/people/wen.chord
[13:05:44] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e018-airless/.last-compiled.txt.next
[13:05:47] TEST: Tests failed — 50 passing 7 failing
[13:05:52] TEST: Tests failed — 18 passing 5 failing
[13:05:52] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e019-the-long-sleepers/.last-compiled.txt.next
[13:05:57] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e018-airless/e018-airless.tests/10doyq8a.json
[13:05:57] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e018-airless/e018-airless.tests/1n8b9k2l.json
[13:05:57] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e018-airless/e018-airless.tests/2rjqt7bo.json
[13:05:57] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e018-airless/e018-airless.tests/3ri129n3.json
[13:05:57] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e018-airless/e018-airless.tests/4bn4e3zz.json
[13:05:57] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e018-airless/e018-airless.tests/5485uy07.json
[13:05:57] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e018-airless/e018-airless.tests/5e15xqni.json
[13:05:57] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e018-airless/e018-airless.tests/5qk6crc0.json
[13:05:57] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e018-airless/e018-airless.tests/manifest.json
[13:05:57] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e018-airless/e018-airless.tests/nak5zpyk.json
[13:05:57] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e018-airless/e018-airless.tests/zw692ki6.json
[13:06:02] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/1ljwqsmj.json
[13:06:02] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/2dl3vseh.json
[13:06:03] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e021-low-gravity-olympics/.last-compiled.txt.next
[13:06:04] TEST: Tests failed — 1 passing 0 failing
[13:06:04] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e021-low-gravity-olympics/e021-low-gravity-olympics.tests/3jcaw7d5.json
[13:06:04] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e021-low-gravity-olympics/e021-low-gravity-olympics.tests/3k0pb487.json
[13:06:16] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/3963ki3f.json
[13:06:16] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/3ikrlorh.json
[13:06:16] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/5tacnvr0.json
[13:06:21] TEST: Tests failed — 1 passing 0 failing
[13:06:24] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e014-the-false-door/e014-the-false-door.tests/40zojepn.json
[13:06:24] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e014-the-false-door/e014-the-false-door.tests/517i7mxp.json
[13:06:24] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e014-the-false-door/e014-the-false-door.tests/6c0slnvp.json
[13:06:26] TEST: Tests failed — 23 passing 0 failing
[13:06:30] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e018-airless/e018-airless.tests/1p2etyto.json
[13:06:30] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e018-airless/e018-airless.tests/1sl83yo3.json
[13:06:30] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e018-airless/e018-airless.tests/220nn2y9.json
[13:06:30] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e018-airless/e018-airless.tests/2k1vxhzu.json
[13:06:30] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e018-airless/e018-airless.tests/2msupg48.json
[13:06:30] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e018-airless/e018-airless.tests/ys0tl5j1.json
[13:06:31] BUILD: Build failed — cd /Users/david/repos/sharpee; D=docs/work/chord-elegance/corpus/e017-feather-an (exit 1)
[13:06:33] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e017-feather-and-scale/regions/baker.chord
[13:06:33] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e017-feather-and-scale/regions/court.chord
[13:06:33] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e017-feather-and-scale/regions/reeds.chord
[13:06:40] TEST: Tests passed — 24 passing 0 failing
[13:06:40] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/26ielhjl.json
[13:06:40] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/2kt1rgzp.json
[13:06:40] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/4af13lva.json
[13:06:40] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/58s705kz.json
[13:06:40] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/5jt18uja.json
[13:06:40] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/5oxmc5so.json
[13:06:40] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/6rm819dc.json
[13:06:40] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/k92hzds1.json
[13:06:40] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/znm27ga6.json
[13:06:46] BUILD: Build failed — cd /Users/david/repos/sharpee; D=docs/work/chord-elegance/corpus/e015-nile-in-fl
[13:06:55] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e016-archaeologists-cipher/e016-archaeologists-cipher.tests/2sy1970m.json
[13:06:55] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e016-archaeologists-cipher/e016-archaeologists-cipher.tests/36ufj7tt.json
[13:06:55] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e016-archaeologists-cipher/e016-archaeologists-cipher.tests/3s8chna0.json
[13:06:55] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e016-archaeologists-cipher/e016-archaeologists-cipher.tests/4c9o9c2i.json
[13:06:55] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e016-archaeologists-cipher/e016-archaeologists-cipher.tests/5vld150v.json
[13:06:55] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e016-archaeologists-cipher/e016-archaeologists-cipher.tests/5zz76ejn.json
[13:06:55] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e016-archaeologists-cipher/e016-archaeologists-cipher.tests/k6w6z3g3.json
[13:06:55] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e016-archaeologists-cipher/e016-archaeologists-cipher.tests/oibuxak1.json
[13:06:56] TEST: Tests failed — 23 passing 1 failing
[13:06:57] TEST: Tests failed — 88 passing 2 failing
[13:07:12] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.puzzles.json
[13:07:12] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.tests/17lkfhtm.json
[13:07:12] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.tests/1oa98mwk.json
[13:07:12] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.tests/1oqv7cor.json
[13:07:12] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.tests/22c2nn1c.json
[13:07:12] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.tests/2lf7l94s.json
[13:07:12] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.tests/2ou7ayyf.json
[13:07:12] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.tests/304ju19d.json
[13:07:12] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.tests/394iuboz.json
[13:07:12] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.tests/3q8s7gul.json
[13:07:12] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.tests/3xeqkuvz.json
[13:07:12] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.tests/44o0tefn.json
[13:07:12] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.tests/4e7vfi7v.json
[13:07:12] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.tests/4jedyvvc.json
[13:07:12] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.tests/4okbzdey.json
[13:07:12] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.tests/4spnvuj6.json
[13:07:12] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.tests/5c8fb102.json
[13:07:12] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.tests/5hqswxyk.json
[13:07:12] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.tests/awe8z9mw.json
[13:07:12] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.tests/fbwfn775.json
[13:07:12] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.tests/m64iltbk.json
[13:07:17] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e012-death-on-the-night-shift/.last-compiled.txt.next
[13:07:17] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e012-death-on-the-night-shift/e012-death-on-the-night-shift.puzzles.json
[13:07:17] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e014-the-false-door/e014-the-false-door.puzzles.json
[13:07:17] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e014-the-false-door/e014-the-false-door.tests/5abwpyd1.json
[13:07:17] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e014-the-false-door/e014-the-false-door.tests/5ni7dfcv.json
[13:07:17] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e014-the-false-door/e014-the-false-door.tests/5rgowlaz.json
[13:07:17] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e014-the-false-door/e014-the-false-door.tests/ajzztvko.json
[13:07:17] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e014-the-false-door/e014-the-false-door.tests/kn8p6102.json
[13:07:17] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e016-archaeologists-cipher/e016-archaeologists-cipher.puzzles.json
[13:07:17] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e016-archaeologists-cipher/e016-archaeologists-cipher.tests/2wbgh0pt.json
[13:07:17] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e016-archaeologists-cipher/e016-archaeologists-cipher.tests/4p0no7x3.json
[13:07:17] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e016-archaeologists-cipher/e016-archaeologists-cipher.tests/5n6uzm4j.json
[13:07:17] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e016-archaeologists-cipher/e016-archaeologists-cipher.tests/67ea1jhb.json
[13:07:17] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e016-archaeologists-cipher/e016-archaeologists-cipher.tests/8wz6fw38.json
[13:07:18] TEST: Tests passed — 1 passing 0 failing
[13:07:18] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/683z5v0c.json
[13:07:18] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/6r1ik5ql.json
[13:07:18] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/vtx9p81b.json
[13:07:19] TEST: Tests failed — 31 passing 0 failing 31 passing 0 failing
[13:07:25] TEST: Tests passed — 1 passing 0 failing
[13:07:26] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e021-low-gravity-olympics/e021-low-gravity-olympics.tests/2y77al4q.json
[13:07:26] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e021-low-gravity-olympics/e021-low-gravity-olympics.tests/31z4q8g9.json
[13:07:26] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e021-low-gravity-olympics/e021-low-gravity-olympics.tests/353l1vsw.json
[13:07:26] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e021-low-gravity-olympics/e021-low-gravity-olympics.tests/40203oce.json
[13:07:26] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e021-low-gravity-olympics/e021-low-gravity-olympics.tests/5o74h3kk.json
[13:07:26] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e021-low-gravity-olympics/e021-low-gravity-olympics.tests/65loyjla.json
[13:07:26] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e021-low-gravity-olympics/e021-low-gravity-olympics.tests/65vutxvg.json
[13:07:26] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e021-low-gravity-olympics/e021-low-gravity-olympics.tests/662c276i.json
[13:07:26] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e021-low-gravity-olympics/e021-low-gravity-olympics.tests/77iur5t4.json
[13:07:35] TEST: Tests failed — 1 passing 0 failing
[13:07:38] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e021-low-gravity-olympics/.last-compiled.txt.next
[13:07:39] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/1s4tu2kp.json
[13:07:39] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/1wvk2df6.json
[13:07:39] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/337m97kw.json
[13:07:39] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/3e0llhg5.json
[13:07:39] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e021-low-gravity-olympics/e021-low-gravity-olympics.tests/2tjtw9vr.json
[13:07:41] TEST: Tests failed — 40 passing 1 failing
[13:07:46] TEST: Tests passed — 1 passing 0 failing
[13:07:49] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e015-nile-in-flood/e015-nile-in-flood.tests/1g895048.json
[13:07:49] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e015-nile-in-flood/e015-nile-in-flood.tests/23hm1fjj.json
[13:07:49] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e015-nile-in-flood/e015-nile-in-flood.tests/5485uy07.json
[13:07:49] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e015-nile-in-flood/e015-nile-in-flood.tests/5he3fbx1.json
[13:07:49] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e015-nile-in-flood/e015-nile-in-flood.tests/n3b4dmyn.json
[13:07:51] BUILD: Build passed — cd /tmp/elegance/e019-the-long-sleepers/rec
python3 - <<'E'
s=open('rec.story').
[13:07:53] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e016-archaeologists-cipher/.last-compiled.txt.next
[13:07:53] TEST: Tests ran (status unverified) — cd /Users/david/repos/sharpee; T=/tmp/elegance/e020-salvage-rights; D=docs/work/
[13:08:04] TEST: Tests ran (status unverified) — cd /Users/david/repos/sharpee; D=docs/work/chord-elegance/corpus/e021-low-gravit
[13:08:13] TEST: Tests failed — 1 passing 0 failing
[13:08:16] TEST: Tests passed — 1 passing 0 failing
[13:08:17] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e014-the-false-door/.last-compiled.txt.next
[13:08:17] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e015-nile-in-flood/e015-nile-in-flood.tests/1s4tu2kp.json
[13:08:17] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e015-nile-in-flood/e015-nile-in-flood.tests/3r6t1j37.json
[13:08:17] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e015-nile-in-flood/e015-nile-in-flood.tests/5tmojt9b.json
[13:08:17] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e015-nile-in-flood/e015-nile-in-flood.tests/6ojf6u71.json
[13:08:17] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e014-the-false-door/e014-the-false-door.tests/3iwx547y.json
[13:08:17] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e014-the-false-door/e014-the-false-door.tests/4bm44w35.json
[13:08:17] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e014-the-false-door/e014-the-false-door.tests/4dvyr49q.json
[13:08:17] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e014-the-false-door/e014-the-false-door.tests/4mvrl8mb.json
[13:08:19] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.tests/2q1wx7k2.json
[13:08:20] TEST: Tests failed — 33 passing 0 failing 1 passing 0 failing
[13:08:29] TEST: Tests passed — 1 passing 0 failing
[13:08:29] TEST: Tests passed — 1 passing 0 failing
[13:08:29] BUILD: Build failed — cd /Users/david/repos/sharpee; ./sharpee messages | grep -n -i -B3 -A3 grue | he
[13:08:35] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e016-archaeologists-cipher/.last-compiled.txt.next
[13:08:36] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e021-low-gravity-olympics/.last-compiled.txt.next
[13:08:36] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e021-low-gravity-olympics/e021-low-gravity-olympics.tests/23qevbym.json
[13:08:36] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e021-low-gravity-olympics/e021-low-gravity-olympics.tests/4bx452cp.json
[13:08:36] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e021-low-gravity-olympics/e021-low-gravity-olympics.tests/50yzqaup.json
[13:08:36] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e021-low-gravity-olympics/e021-low-gravity-olympics.tests/538xenkh.json
[13:08:36] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e021-low-gravity-olympics/e021-low-gravity-olympics.tests/kut080jl.json
[13:08:38] TEST: Tests failed — 44 passing 4 failing
[13:08:41] TEST: Tests passed — 1 passing 0 failing 1 passing 0 failing
[13:08:54] TEST: Tests passed — 1 passing 0 failing
[13:09:00] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e021-low-gravity-olympics/e021-low-gravity-olympics.tests/294d13hi.json
[13:09:00] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e021-low-gravity-olympics/e021-low-gravity-olympics.tests/53bkqxmh.json
[13:09:00] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e021-low-gravity-olympics/e021-low-gravity-olympics.tests/smg9gt2k.json
[13:09:03] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e015-nile-in-flood/e015-nile-in-flood.tests/1duiqcl1.json
[13:09:03] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e015-nile-in-flood/e015-nile-in-flood.tests/2qoozzjf.json
[13:09:03] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e015-nile-in-flood/e015-nile-in-flood.tests/3k4xcet9.json
[13:09:03] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e015-nile-in-flood/e015-nile-in-flood.tests/42t6qc9l.json
[13:09:03] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e019-the-long-sleepers/e019-the-long-sleepers.tests/11i91m8x.json
[13:09:03] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e019-the-long-sleepers/e019-the-long-sleepers.tests/1f3b7pkr.json
[13:09:03] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e019-the-long-sleepers/e019-the-long-sleepers.tests/23c4vg0i.json
[13:09:03] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e019-the-long-sleepers/e019-the-long-sleepers.tests/2ozuqs5k.json
[13:09:03] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e019-the-long-sleepers/e019-the-long-sleepers.tests/44h71ro4.json
[13:09:03] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e019-the-long-sleepers/e019-the-long-sleepers.tests/56rn2tv0.json
[13:09:03] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e019-the-long-sleepers/e019-the-long-sleepers.tests/kn8p6102.json
[13:09:05] TEST: Tests failed — 1 passing 0 failing
[13:09:14] TEST: Tests failed — 1 passing 0 failing
[13:09:23] TEST: Tests failed — 1 passing 0 failing
[13:09:33] BUILD: Build passed — cd /Users/david/repos/sharpee/docs/work/chord-elegance/corpus/e019-the-long-slee
[13:09:33] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e021-low-gravity-olympics/.last-compiled.txt.next
[13:09:36] TEST: Tests failed — 1 passing 0 failing
[13:09:36] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e015-nile-in-flood/e015-nile-in-flood.tests/13poufvn.json
[13:09:36] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e015-nile-in-flood/e015-nile-in-flood.tests/26ielhjl.json
[13:09:37] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e015-nile-in-flood/e015-nile-in-flood.tests/2yo8yy0s.json
[13:09:37] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e015-nile-in-flood/e015-nile-in-flood.tests/4e7vfi7v.json
[13:09:37] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e015-nile-in-flood/e015-nile-in-flood.tests/5tf4n7an.json
[13:09:37] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e015-nile-in-flood/e015-nile-in-flood.tests/vjdnxbbr.json
[13:09:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e018-airless/e018-airless.puzzles.json
[13:09:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e018-airless/e018-airless.tests/1oa98mwk.json
[13:09:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e018-airless/e018-airless.tests/1sh9xli2.json
[13:09:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e018-airless/e018-airless.tests/1z9e71y6.json
[13:09:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e018-airless/e018-airless.tests/216phe2y.json
[13:09:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e018-airless/e018-airless.tests/2a2dwmul.json
[13:09:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e018-airless/e018-airless.tests/2m2vm39b.json
[13:09:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e018-airless/e018-airless.tests/3jmo06ck.json
[13:09:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e018-airless/e018-airless.tests/3k0pb487.json
[13:09:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e018-airless/e018-airless.tests/44h71ro4.json
[13:09:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e018-airless/e018-airless.tests/50rvenko.json
[13:09:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e018-airless/e018-airless.tests/52u3upyo.json
[13:09:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e018-airless/e018-airless.tests/57txvlir.json
[13:09:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e018-airless/e018-airless.tests/6dgfnh4v.json
[13:09:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e018-airless/e018-airless.tests/beci72a9.json
[13:09:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e018-airless/e018-airless.tests/i1gv2oke.json
[13:09:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e018-airless/e018-airless.tests/v4l3v44l.json
[13:09:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e018-airless/e018-airless.tests/zw692ki6.json
[13:09:49] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e019-the-long-sleepers/e019-the-long-sleepers.tests/3rweyrnq.json
[13:09:49] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e019-the-long-sleepers/e019-the-long-sleepers.tests/47icpuqp.json
[13:09:49] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e019-the-long-sleepers/e019-the-long-sleepers.tests/4uz9rhbl.json
[13:09:49] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e019-the-long-sleepers/e019-the-long-sleepers.tests/57nw5dr6.json
[13:09:49] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e019-the-long-sleepers/e019-the-long-sleepers.tests/5nsir3i3.json
[13:09:57] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/1hl44egd.json
[13:09:57] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/5ehykn43.json
[13:10:00] EDIT: File changed via Bash — x
[13:10:04] BUILD: Build failed — 34 passing 0 failing 1 passing (exit 1)
[13:10:09] TEST: Tests ran (status unverified) — cd /tmp/elegance/e017-feather-and-scale; ./t.sh < main4.txt | head -20
[13:10:13] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e015-nile-in-flood/e015-nile-in-flood.puzzles.json
[13:10:13] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e015-nile-in-flood/e015-nile-in-flood.tests/3963ki3f.json
[13:10:13] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e015-nile-in-flood/e015-nile-in-flood.tests/3x18biu6.json
[13:10:13] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e015-nile-in-flood/e015-nile-in-flood.tests/4my6xlc6.json
[13:10:15] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e019-the-long-sleepers/e019-the-long-sleepers.tests/1f5vojv9.json
[13:10:15] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e019-the-long-sleepers/e019-the-long-sleepers.tests/32juvzkg.json
[13:10:15] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e019-the-long-sleepers/e019-the-long-sleepers.tests/3p4di1fm.json
[13:10:15] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e019-the-long-sleepers/e019-the-long-sleepers.tests/5e3wc2lf.json
[13:10:17] TEST: Tests failed — 1 passing 0 failing
[13:10:35] TEST: Tests failed — 1 passing 0 failing 1 passing 0 failing
[13:10:36] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e015-nile-in-flood/.last-compiled.txt.next
[13:10:36] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e019-the-long-sleepers/e019-the-long-sleepers.tests/4zsq442t.json
[13:10:36] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e019-the-long-sleepers/e019-the-long-sleepers.tests/kut080jl.json
[13:10:38] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e015-nile-in-flood/e015-nile-in-flood.tests/5cie7gff.json
[13:10:38] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e015-nile-in-flood/e015-nile-in-flood.tests/5cie7gff.json
[13:10:39] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e018-airless/e018-airless.tests/250dl7j6.json
[13:10:40] TEST: Tests failed — 92 passing 0 failing
[13:10:48] TEST: Tests failed — 1 passing 0 failing
[13:10:49] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e019-the-long-sleepers/e019-the-long-sleepers.puzzles.json
[13:10:49] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e019-the-long-sleepers/e019-the-long-sleepers.tests/z3v484ky.json
[13:10:59] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e015-nile-in-flood/e015-nile-in-flood.tests/156rjkzy.json
[13:10:59] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e015-nile-in-flood/e015-nile-in-flood.tests/2z55vahc.json
[13:10:59] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e015-nile-in-flood/e015-nile-in-flood.tests/156rjkzy.json
[13:10:59] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e015-nile-in-flood/e015-nile-in-flood.tests/2z55vahc.json
[13:11:00] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e018-airless/.last-compiled.txt.next
[13:11:02] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e018-airless/e018-airless.tests/25fcdvb5.json
[13:11:02] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e018-airless/e018-airless.tests/25fcdvb5.json
[13:11:12] TEST: Tests passed — 1 passing 0 failing
[13:11:25] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e017-feather-and-scale/e017-feather-and-scale.puzzles.json
[13:11:25] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e017-feather-and-scale/e017-feather-and-scale.tests/1zcwh8a8.json
[13:11:25] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e017-feather-and-scale/e017-feather-and-scale.tests/216phe2y.json
[13:11:25] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e017-feather-and-scale/e017-feather-and-scale.tests/220nn2y9.json
[13:11:25] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e017-feather-and-scale/e017-feather-and-scale.tests/24mbpwma.json
[13:11:25] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e017-feather-and-scale/e017-feather-and-scale.tests/298l66pk.json
[13:11:25] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e017-feather-and-scale/e017-feather-and-scale.tests/38nsib9l.json
[13:11:25] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e017-feather-and-scale/e017-feather-and-scale.tests/39klqzzq.json
[13:11:25] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e017-feather-and-scale/e017-feather-and-scale.tests/3a470ve3.json
[13:11:25] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e017-feather-and-scale/e017-feather-and-scale.tests/3ku62f0x.json
[13:11:25] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e017-feather-and-scale/e017-feather-and-scale.tests/4xoaqvvn.json
[13:11:25] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e017-feather-and-scale/e017-feather-and-scale.tests/695gkj0n.json
[13:11:25] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e017-feather-and-scale/e017-feather-and-scale.tests/opaoawn4.json
[13:11:25] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e017-feather-and-scale/e017-feather-and-scale.tests/xctvhj41.json
[13:11:38] TEST: Tests failed — 1 passing 0 failing 1 passing
[13:11:51] TEST: Tests passed — 1 passing
[13:12:00] TEST: Tests failed — 1 passing 0 failing
[13:12:21] TEST: Tests failed — 1 passing 0 failing
[13:12:30] BUILD: Build passed — cd /Users/david/repos/sharpee/docs/work/chord-elegance/corpus/e019-the-long-slee
[13:12:33] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e021-low-gravity-olympics/e021-low-gravity-olympics.puzzles.json
[13:12:33] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e021-low-gravity-olympics/e021-low-gravity-olympics.tests/3k4xcet9.json
[13:12:34] TEST: Tests failed — 1 passing 0 failing
[13:12:48] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e019-the-long-sleepers/.last-compiled.txt.next
[13:12:51] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e019-the-long-sleepers/e019-the-long-sleepers.tests/19u7ue1n.json
[13:12:51] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e019-the-long-sleepers/e019-the-long-sleepers.tests/1kqtko55.json
[13:12:51] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e019-the-long-sleepers/e019-the-long-sleepers.tests/3uz6v35k.json
[13:12:51] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e019-the-long-sleepers/e019-the-long-sleepers.tests/hj05owf2.json
[13:12:56] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e021-low-gravity-olympics/.last-compiled.txt.next
[13:12:58] TEST: Tests failed — 1 passing 0 failing 51 passing 0 failing
[13:13:08] BUILD: Build passed — cd /Users/david/repos/sharpee; cat > /tmp/elegance/e012-death-on-the-night-shift
[13:13:45] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e017-feather-and-scale/.last-compiled.txt.next
[13:13:49] TEST: Tests failed — 90 passing 29 failing
[13:14:02] TEST: Tests failed — 1 passing 0 failing 119 passing 0 failing
[13:14:37] TEST: Tests passed — 1 passing 0 failing
[13:14:41] BUILD: Build passed — cd /Users/david/repos/sharpee; T=docs/work/chord-elegance/tools; node $T/compile
[13:14:45] EDIT: File changed via Bash — docs/context/.session-state-e71aad.json.n90fWv
[13:15:27] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e014-the-false-door/e014-the-false-door.reader.md
[13:15:44] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e016-archaeologists-cipher/e016-archaeologists-cipher.reader.md
[13:15:47] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.reader.md
[13:15:58] TEST: Tests passed — 115 passing 0 failing 115 passing 0 failing
[13:16:56] TEST: Tests passed — 1 passing 0 failing
[13:17:07] TEST: Tests failed — 114 passing 1 failing
[13:17:30] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e015-nile-in-flood/e015-nile-in-flood.reader.md
[13:17:48] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e018-airless/e018-airless.reader.md
[13:18:31] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e019-the-long-sleepers/e019-the-long-sleepers.reader.md
[13:18:35] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e021-low-gravity-olympics/e021-low-gravity-olympics.reader.md
[13:18:44] BUILD: Build passed — cd /Users/david/repos/sharpee/docs/work/chord-elegance/corpus/e012-death-on-the-
[13:18:44] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e012-death-on-the-night-shift/e012-death-on-the-night-shift.reader.md
[13:18:45] TEST: Tests failed — 1 passing 0 failing
[13:18:57] TEST: Tests failed — 1 passing 0 failing
[13:19:08] TEST: Tests failed — 1 passing 0 failing
[13:20:36] BUILD: Build failed — cd /Users/david/repos/sharpee; sed -n 50,66p docs/work/chord-primer/CHORD-PRIMER
[13:20:48] TEST: Tests ran (status unverified) — cd /tmp/elegance/read-e017-feather-and-scale; g(){ echo "=== $1"; grep -A9 -- "$
[13:21:22] TEST: Tests failed — 118 passing 1 failing
[13:22:16] BUILD: Build passed — cd /tmp/elegance/read-e017-feather-and-scale; mkdir -p P; cp -R e017-feather-and
[13:22:32] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e017-feather-and-scale/e017-feather-and-scale.reader.md
[13:23:34] EDIT: File changed via Bash — docs/work/chord-elegance/tallies/batch-a.md
[13:24:31] EDIT: File changed via Bash — docs/work/chord-elegance/confirmed-failures.md
[13:24:31] EDIT: File changed via Bash — docs/work/chord-elegance/synthesis/checks/arms.play
[13:24:31] EDIT: File changed via Bash — docs/work/chord-elegance/synthesis/checks/arms.story
[13:24:31] EDIT: File changed via Bash — docs/work/chord-elegance/synthesis/checks/dropped.play
[13:24:31] EDIT: File changed via Bash — docs/work/chord-elegance/synthesis/checks/dropped.story
[13:24:31] EDIT: File changed via Bash — docs/work/chord-elegance/synthesis/checks/silences.play
[13:24:31] EDIT: File changed via Bash — docs/work/chord-elegance/synthesis/checks/silences.story
[13:24:59] EDIT: File changed via Bash — docs/work/chord-elegance/batch-a-review.md
[13:37:43] GIT: Git operation — cat > /Users/david/repos/sharpee/.commit-files <<'EOF'
docs/context/session-2026
```
