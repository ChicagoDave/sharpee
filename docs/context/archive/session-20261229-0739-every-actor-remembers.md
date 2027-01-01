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

## Activity Log (auto-captured)
```
[13:39:25] BUILD: Build passed — npx tsc --noEmit 2>&1 | tail -20; npx tsc --noEmit 2>&1 | grep -c "error TS"; he
[13:40:50] EDIT: File changed via Bash — docs/work/chord-elegance/ledger.md
[13:40:50] EDIT: File changed via Bash — docs/work/chord-elegance/plan.md
[13:42:18] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e027-cable-layer/e027-cable-layer.intent.md
[13:42:25] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.intent.md
[13:42:29] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e022-first-contact-kitchen/e022-first-contact-kitchen.intent.md
[13:42:31] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e033-parade-day-gridlock/e033-parade-day-gridlock.intent.md
[13:42:33] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e032-metro-ghost-station/e032-metro-ghost-station.intent.md
[13:42:44] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e029-bus-driver-strike/e029-bus-driver-strike.intent.md
[13:42:44] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e026-whale-road/e026-whale-road.intent.md
[13:42:45] EDIT: File changed via Bash — docs/context/.session-state-185942.json.XyH8TC
[13:42:53] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e024-chronometer/e024-chronometer.intent.md
[13:42:56] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e031-taxi-in-the-rain/e031-taxi-in-the-rain.intent.md
[13:42:56] EDIT: File changed via Bash — docs/context/.session-state-185942.json.wpV1CG
[13:43:29] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e030-signal-box-at-crewhurst/e030-signal-box-at-crewhurst.intent.md
[13:43:54] TEST: Tests failed — 1 passing 8 failing
[13:43:57] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e024-chronometer/e024-chronometer.friction.md
[13:44:03] TEST: Tests passed — 1 passing 0 failing
[13:44:08] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e032-metro-ghost-station/e032-metro-ghost-station.friction.md
[13:44:14] TEST: Tests passed — 1 passing 0 failing
[13:44:16] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e030-signal-box-at-crewhurst/e030-signal-box-at-crewhurst.friction.md
[13:44:21] BUILD: Build failed — D=docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan
cat > $D/e025-mail-s
[13:44:24] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.friction.md
[13:44:24] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e033-parade-day-gridlock/e033-parade-day-gridlock.friction.md
[13:44:32] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e026-whale-road/.last-compiled.txt.next
[13:44:32] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e026-whale-road/e026-whale-road.friction.md
[13:44:32] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e026-whale-road/e026-whale-road.story
[13:44:32] BUILD: Build passed — D=docs/work/chord-elegance/corpus/e026-whale-road; uuidgen
cat > $D/e026-whale-r
[13:44:34] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e022-first-contact-kitchen/e022-first-contact-kitchen.friction.md
[13:44:34] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e022-first-contact-kitchen/e022-first-contact-kitchen.story
[13:44:40] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e026-whale-road/e026-whale-road.play
[13:44:40] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e026-whale-road/e026-whale-road.tests/3ri129n3.json
[13:44:40] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e026-whale-road/e026-whale-road.tests/manifest.json
[13:44:42] TEST: Tests passed — 1 passing 0 failing
[13:44:42] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e032-metro-ghost-station/e032-metro-ghost-station.story
[13:44:42] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e032-metro-ghost-station/people/railway.chord
[13:44:42] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e032-metro-ghost-station/places/cordwain.chord
[13:44:42] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e032-metro-ghost-station/places/tunnels.chord
[13:44:42] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e032-metro-ghost-station/words/phrases.chord
[13:44:43] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e031-taxi-in-the-rain/e031-taxi-in-the-rain.friction.md
[13:44:43] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e031-taxi-in-the-rain/e031-taxi-in-the-rain.play
[13:44:43] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e031-taxi-in-the-rain/e031-taxi-in-the-rain.story
[13:44:49] TEST: Tests passed — 1 passing 0 failing
[13:44:51] TEST: Tests passed — 1 passing 0 failing
[13:44:51] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e031-taxi-in-the-rain/e031-taxi-in-the-rain.tests/3ri129n3.json
[13:44:51] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e031-taxi-in-the-rain/e031-taxi-in-the-rain.tests/manifest.json
[13:45:00] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e032-metro-ghost-station/e032-metro-ghost-station.play
[13:45:00] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e032-metro-ghost-station/e032-metro-ghost-station.tests/3ri129n3.json
[13:45:00] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e032-metro-ghost-station/e032-metro-ghost-station.tests/manifest.json
[13:45:02] TEST: Tests passed — 1 passing 0 failing
[13:45:04] TEST: Tests failed — 1 passing 0 failing
[13:45:08] TEST: Tests passed — 1 passing 0 failing
[13:45:08] TEST: Tests passed — 1 passing 0 failing
[13:45:09] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e029-bus-driver-strike/e029-bus-driver-strike.friction.md
[13:45:09] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e029-bus-driver-strike/e029-bus-driver-strike.story
[13:45:18] TEST: Tests passed — 1 passing 0 failing 1 passing 0 failing
[13:45:20] TEST: Tests passed — 1 passing 0 failing 1 passing 0 failing
[13:45:27] TEST: Tests passed — 1 passing 0 failing
[13:45:28] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e029-bus-driver-strike/e029-bus-driver-strike.play
[13:45:28] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e029-bus-driver-strike/e029-bus-driver-strike.tests/3ri129n3.json
[13:45:28] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e029-bus-driver-strike/e029-bus-driver-strike.tests/manifest.json
[13:45:32] TEST: Tests passed — 1 passing 0 failing 1 passing 0 failing
[13:45:32] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e027-cable-layer/below.chord
[13:45:32] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e027-cable-layer/deck.chord
[13:45:32] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e027-cable-layer/drum.chord
[13:45:32] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e027-cable-layer/e027-cable-layer.friction.md
[13:45:32] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e027-cable-layer/e027-cable-layer.story
[13:45:32] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e027-cable-layer/people.chord
[13:45:32] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e027-cable-layer/proof.chord
[13:45:32] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e027-cable-layer/splice.chord
[13:45:32] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e027-cable-layer/water.chord
[13:45:32] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e027-cable-layer/wire.chord
[13:45:34] TEST: Tests passed — 1 passing 0 failing
[13:45:43] TEST: Tests failed — 1 passing 11 failing
[13:45:44] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e033-parade-day-gridlock/e033-parade-day-gridlock.story
[13:45:49] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e027-cable-layer/e027-cable-layer.play
[13:45:50] TEST: Tests passed — 1 passing 0 failing
[13:45:54] TEST: Tests passed — 1 passing 0 failing
[13:45:54] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e027-cable-layer/e027-cable-layer.tests/3ri129n3.json
[13:45:54] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e027-cable-layer/e027-cable-layer.tests/manifest.json
[13:45:54] TEST: Tests passed — 1 passing 0 failing
[13:45:55] TEST: Tests passed — 1 passing 0 failing
[13:46:00] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.story
[13:46:14] TEST: Tests passed — 1 passing 0 failing
[13:46:19] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.play
[13:46:19] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/3ri129n3.json
[13:46:19] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/manifest.json
[13:46:21] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e033-parade-day-gridlock/e033-parade-day-gridlock.play
[13:46:24] TEST: Tests passed — 1 passing 0 failing
[13:46:28] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e033-parade-day-gridlock/e033-parade-day-gridlock.tests/12wkn7re.json
[13:46:28] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e033-parade-day-gridlock/e033-parade-day-gridlock.tests/2meru87t.json
[13:46:28] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e033-parade-day-gridlock/e033-parade-day-gridlock.tests/3ri129n3.json
[13:46:28] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e033-parade-day-gridlock/e033-parade-day-gridlock.tests/manifest.json
[13:46:47] TEST: Tests failed — 1 passing 0 failing
[13:47:01] TEST: Tests failed — 1 passing 0 failing
[13:47:02] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e032-metro-ghost-station/people/colette.chord
[13:47:02] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e032-metro-ghost-station/places/archive.chord
[13:47:02] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e032-metro-ghost-station/places/vesper.chord
[13:47:02] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e032-metro-ghost-station/words/colette-voices.chord
[13:47:12] TEST: Tests failed — 1 passing 0 failing
[13:47:14] TEST: Tests failed — 1 passing 0 failing 1 passing 0 failing
[13:47:26] TEST: Tests passed — 1 passing 0 failing
[13:47:28] TEST: Tests failed — 1 passing 0 failing
[13:47:49] TEST: Tests passed — 1 passing 0 failing
[13:48:04] TEST: Tests passed — 1 passing 0 failing
[13:48:30] TEST: Tests failed — cd /Users/david/repos/sharpee/docs/work/chord-elegance/corpus/e027-cable-layer
c
[13:48:31] BUILD: Build failed — D=/Users/david/repos/sharpee/docs/work/chord-elegance/corpus/e026-whale-road
cat
[13:48:35] TEST: Tests passed — 1 passing 0 failing
[13:48:46] TEST: Tests passed — 1 passing 0 failing
[13:48:46] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e026-whale-road/e026-whale-road.tests/1s4tu2kp.json
[13:48:46] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e026-whale-road/e026-whale-road.tests/4y35h01n.json
[13:48:53] TEST: Tests passed — 1 passing 0 failing
[13:49:01] TEST: Tests passed — 1 passing 0 failing
[13:49:04] TEST: Tests passed — 1 passing 0 failing
[13:49:11] TEST: Tests ran (status unverified) — cat > /tmp/elegance/e025-mail-ship-to-tristan/probe.sh <<'E'
#!/bin/zsh
# probe.
[13:49:12] TEST: Tests passed — 1 passing 0 failing
[13:49:15] TEST: Tests passed — 1 passing 0 failing
[13:49:16] TEST: Tests passed — 1 passing 0 failing
[13:49:22] TEST: Tests passed — 1 passing 0 failing
[13:49:30] TEST: Tests passed — 1 passing 0 failing
[13:49:32] TEST: Tests passed — 1 passing 0 failing
[13:49:37] TEST: Tests ran (status unverified) — D=docs/work/chord-elegance/corpus/e030-signal-box-at-crewhurst
cat > $D/e030-sig
[13:49:38] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e030-signal-box-at-crewhurst/e030-signal-box-at-crewhurst.story
[13:49:55] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e024-chronometer/e024-chronometer.story
[13:50:16] BUILD: Build failed — cat > /tmp/elegance/e025-mail-ship-to-tristan/people.txt <<'E'
## Agnes Rook. As (exit 1)
[13:50:19] TEST: Tests passed — 1 passing 0 failing
[13:50:27] TEST: Tests failed — 1 passing 158 failing
[13:50:33] TEST: Tests failed — 1 passing 158 failing
[13:50:36] TEST: Tests passed — 1 passing 0 failing
[13:50:39] TEST: Tests failed — 1 passing 0 failing
[13:50:39] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e026-whale-road/e026-whale-road.tests/12ci9vwq.json
[13:50:40] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e026-whale-road/e026-whale-road.tests/64jii4vd.json
[13:50:40] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e026-whale-road/e026-whale-road.tests/bhmn6z4f.json
[13:50:46] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e032-metro-ghost-station/e032-metro-ghost-station.tests/1epo29rv.json
[13:50:46] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e032-metro-ghost-station/e032-metro-ghost-station.tests/1j53hx6x.json
[13:50:46] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e032-metro-ghost-station/e032-metro-ghost-station.tests/26po4v2n.json
[13:50:46] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e032-metro-ghost-station/e032-metro-ghost-station.tests/3c529sbf.json
[13:50:46] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e032-metro-ghost-station/e032-metro-ghost-station.tests/3x5bgh0i.json
[13:50:46] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e032-metro-ghost-station/e032-metro-ghost-station.tests/7nipf1fb.json
[13:50:46] TEST: Tests passed — 19 passing 0 failing
[13:50:52] TEST: Tests passed — 1 passing 0 failing
[13:51:00] TEST: Tests failed — 1 passing 0 failing
[13:51:01] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e032-metro-ghost-station/e032-metro-ghost-station.tests/365idl1w.json
[13:51:01] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e032-metro-ghost-station/e032-metro-ghost-station.tests/3789xbtv.json
[13:51:01] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e032-metro-ghost-station/e032-metro-ghost-station.tests/3owj9ab8.json
[13:51:01] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e032-metro-ghost-station/e032-metro-ghost-station.tests/66o1if6h.json
[13:51:01] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e032-metro-ghost-station/e032-metro-ghost-station.tests/i424jria.json
[13:51:01] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e032-metro-ghost-station/e032-metro-ghost-station.tests/uaij8krs.json
[13:51:02] TEST: Tests failed — 32 passing 14 failing
[13:51:07] TEST: Tests failed — 1 passing 0 failing
[13:51:07] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e026-whale-road/e026-whale-road.tests/5jk1sr63.json
[13:51:07] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e026-whale-road/e026-whale-road.tests/6rm819dc.json
[13:51:10] TEST: Tests passed — 1 passing 0 failing
[13:51:11] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e032-metro-ghost-station/e032-metro-ghost-station.tests/4qzydy9c.json
[13:51:11] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e032-metro-ghost-station/e032-metro-ghost-station.tests/t3l17gm2.json
[13:51:12] TEST: Tests failed — 44 passing 1 failing
[13:51:20] TEST: Tests passed — 1 passing 0 failing
[13:51:23] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e022-first-contact-kitchen/e022-first-contact-kitchen.play
[13:51:23] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e022-first-contact-kitchen/e022-first-contact-kitchen.tests/3ri129n3.json
[13:51:23] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e022-first-contact-kitchen/e022-first-contact-kitchen.tests/manifest.json
[13:51:26] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e030-signal-box-at-crewhurst/e030-signal-box-at-crewhurst.play
[13:51:26] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e030-signal-box-at-crewhurst/e030-signal-box-at-crewhurst.tests/2say9wj5.json
[13:51:26] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e030-signal-box-at-crewhurst/e030-signal-box-at-crewhurst.tests/3e0ylbpk.json
[13:51:26] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e030-signal-box-at-crewhurst/e030-signal-box-at-crewhurst.tests/3ri129n3.json
[13:51:26] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e030-signal-box-at-crewhurst/e030-signal-box-at-crewhurst.tests/4bgvll62.json
[13:51:26] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e030-signal-box-at-crewhurst/e030-signal-box-at-crewhurst.tests/5e15xqni.json
[13:51:26] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e030-signal-box-at-crewhurst/e030-signal-box-at-crewhurst.tests/677uweh3.json
[13:51:26] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e030-signal-box-at-crewhurst/e030-signal-box-at-crewhurst.tests/manifest.json
[13:51:27] TEST: Tests passed — 53 passing 0 failing
[13:51:27] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e024-chronometer/.last-compiled.txt.next
[13:51:34] TEST: Tests failed — 2 passing 0 failing
[13:51:35] TEST: Tests passed — 1 passing 0 failing
[13:51:39] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e024-chronometer/e024-chronometer.play
[13:51:40] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e024-chronometer/e024-chronometer.tests/3ri129n3.json
[13:51:40] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e024-chronometer/e024-chronometer.tests/manifest.json
[13:51:40] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e032-metro-ghost-station/e032-metro-ghost-station.tests/3bgt75ho.json
[13:51:40] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e032-metro-ghost-station/e032-metro-ghost-station.tests/4g8d07w1.json
[13:51:40] TEST: Tests failed — 1 passing 0 failing
[13:51:50] TEST: Tests passed — 1 passing 0 failing
[13:51:50] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e029-bus-driver-strike/.last-compiled.txt.next
[13:51:53] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e031-taxi-in-the-rain/.last-compiled.txt.next
[13:51:53] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e032-metro-ghost-station/e032-metro-ghost-station.tests/k6w6z3g3.json
[13:51:53] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e032-metro-ghost-station/e032-metro-ghost-station.tests/lva9raoo.json
[13:51:53] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e032-metro-ghost-station/e032-metro-ghost-station.tests/ny2x83wq.json
[13:51:53] TEST: Tests passed — 63 passing 0 failing
[13:51:53] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e030-signal-box-at-crewhurst/e030-signal-box-at-crewhurst.tests/4vfz6lwq.json
[13:51:54] TEST: Tests passed — 1 passing 0 failing
[13:51:54] TEST: Tests passed — 3 passing 0 failing
[13:51:58] TEST: Tests passed — 1 passing 0 failing
[13:51:58] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e024-chronometer/e024-chronometer.tests/12z21jlo.json
[13:51:58] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e024-chronometer/e024-chronometer.tests/1sh9xli2.json
[13:52:00] TEST: Tests passed — 1 passing 0 failing
[13:52:02] BUILD: Build failed — cd /tmp/elegance/e025-mail-ship-to-tristan; python3 - <<'E'
import json
for m in
[13:52:09] TEST: Tests failed — 3 passing 0 failing
[13:52:14] TEST: Tests passed — 8 passing 0 failing
[13:52:27] TEST: Tests ran (status unverified) — cd /Users/david/repos/sharpee/docs/work/chord-elegance/corpus/e027-cable-layer
p
[13:52:27] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e024-chronometer/e024-chronometer.tests/12wkn7re.json
[13:52:27] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e024-chronometer/e024-chronometer.tests/13poufvn.json
[13:52:27] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e024-chronometer/e024-chronometer.tests/162fbo0v.json
[13:52:27] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e024-chronometer/e024-chronometer.tests/2255ouz3.json
[13:52:27] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e024-chronometer/e024-chronometer.tests/2gkssw4r.json
[13:52:27] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e024-chronometer/e024-chronometer.tests/3guzgyxk.json
[13:52:27] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e024-chronometer/e024-chronometer.tests/3lukissu.json
[13:52:27] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e024-chronometer/e024-chronometer.tests/4cpwndef.json
[13:52:27] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e024-chronometer/e024-chronometer.tests/4mqjkn9l.json
[13:52:27] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e024-chronometer/e024-chronometer.tests/4qzydy9c.json
[13:52:27] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e024-chronometer/e024-chronometer.tests/5rgowlaz.json
[13:52:27] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e024-chronometer/e024-chronometer.tests/5xpf7qen.json
[13:52:27] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e024-chronometer/e024-chronometer.tests/609ub642.json
[13:52:27] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e024-chronometer/e024-chronometer.tests/k6w6z3g3.json
[13:52:27] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e027-cable-layer/e027-cable-layer.tests/1oa98mwk.json
[13:52:27] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e027-cable-layer/e027-cable-layer.tests/247lan12.json
[13:52:27] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e027-cable-layer/e027-cable-layer.tests/29pow9fn.json
[13:52:27] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e027-cable-layer/e027-cable-layer.tests/2g0ofe9c.json
[13:52:27] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e027-cable-layer/e027-cable-layer.tests/2n8kg0c6.json
[13:52:27] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e027-cable-layer/e027-cable-layer.tests/3civbvak.json
[13:52:27] TEST: Tests failed — 64 passing 18 failing
[13:52:27] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e027-cable-layer/e027-cable-layer.tests/3l34qbbm.json
[13:52:27] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e027-cable-layer/e027-cable-layer.tests/3lsrj6om.json
[13:52:27] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e027-cable-layer/e027-cable-layer.tests/3qf6m887.json
[13:52:27] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e027-cable-layer/e027-cable-layer.tests/3qvivb1i.json
[13:52:27] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e027-cable-layer/e027-cable-layer.tests/3v8ho4ia.json
[13:52:27] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e027-cable-layer/e027-cable-layer.tests/4davucp4.json
[13:52:27] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e027-cable-layer/e027-cable-layer.tests/4kkt4ke2.json
[13:52:27] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e027-cable-layer/e027-cable-layer.tests/51q5ouod.json
[13:52:27] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e027-cable-layer/e027-cable-layer.tests/5n76wjn4.json
[13:52:27] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e027-cable-layer/e027-cable-layer.tests/5rkwn846.json
[13:52:27] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e027-cable-layer/e027-cable-layer.tests/66szsf6l.json
[13:52:27] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e027-cable-layer/e027-cable-layer.tests/6rm819dc.json
[13:52:27] BUILD: Build passed — cd /tmp/elegance/e025-mail-ship-to-tristan; cat > e7.py <<'E'
import sys; sys.pa
[13:52:27] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e027-cable-layer/e027-cable-layer.tests/d622czhq.json
[13:52:27] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e027-cable-layer/e027-cable-layer.tests/ys0tl5j1.json
[13:52:34] TEST: Tests failed — 67 passing 0 failing 0 passing
[13:52:35] TEST: Tests failed — 3 passing 0 failing
[13:52:35] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e024-chronometer/.last-compiled.txt.next
[13:52:35] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e032-metro-ghost-station/e032-metro-ghost-station.puzzles.json
[13:52:35] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e032-metro-ghost-station/e032-metro-ghost-station.tests/1uv3n0ez.json
[13:52:35] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e032-metro-ghost-station/e032-metro-ghost-station.tests/2z6yasfa.json
[13:52:35] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e032-metro-ghost-station/e032-metro-ghost-station.tests/3s8p9wkn.json
[13:52:36] TEST: Tests passed — 1 passing 0 failing
[13:52:37] TEST: Tests passed — 1 passing 0 failing
[13:52:38] TEST: Tests failed — 71 passing 11 failing
[13:52:45] TEST: Tests failed — 53 passing 4 failing
[13:52:47] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e033-parade-day-gridlock/e033-parade-day-gridlock.puzzles.json
[13:52:47] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e033-parade-day-gridlock/e033-parade-day-gridlock.tests/1x98fy10.json
[13:52:47] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e033-parade-day-gridlock/e033-parade-day-gridlock.tests/2donq9ga.json
[13:52:47] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e033-parade-day-gridlock/e033-parade-day-gridlock.tests/2hopzti2.json
[13:52:47] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e033-parade-day-gridlock/e033-parade-day-gridlock.tests/322h90om.json
[13:52:47] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e033-parade-day-gridlock/e033-parade-day-gridlock.tests/32858hoy.json
[13:52:47] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e033-parade-day-gridlock/e033-parade-day-gridlock.tests/3dm82zox.json
[13:52:47] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e033-parade-day-gridlock/e033-parade-day-gridlock.tests/3kfpa0r0.json
[13:52:47] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e033-parade-day-gridlock/e033-parade-day-gridlock.tests/3mnbhhk0.json
[13:52:47] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e033-parade-day-gridlock/e033-parade-day-gridlock.tests/432fm9iu.json
[13:52:47] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e033-parade-day-gridlock/e033-parade-day-gridlock.tests/44h71ro4.json
[13:52:47] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e033-parade-day-gridlock/e033-parade-day-gridlock.tests/46bta6cn.json
[13:52:47] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e033-parade-day-gridlock/e033-parade-day-gridlock.tests/4fiagpj9.json
[13:52:47] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e033-parade-day-gridlock/e033-parade-day-gridlock.tests/4l0xnmcy.json
[13:52:47] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e033-parade-day-gridlock/e033-parade-day-gridlock.tests/4vwtzno9.json
[13:52:47] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e033-parade-day-gridlock/e033-parade-day-gridlock.tests/543ogd8g.json
[13:52:47] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e033-parade-day-gridlock/e033-parade-day-gridlock.tests/5e15xqni.json
[13:52:47] TEST: Tests failed — 0 passing 0 failing 0 passing (exit 1)
[13:52:47] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e033-parade-day-gridlock/e033-parade-day-gridlock.tests/5sqnkpvg.json
[13:52:48] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e033-parade-day-gridlock/e033-parade-day-gridlock.tests/5tacnvr0.json
[13:52:48] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e033-parade-day-gridlock/e033-parade-day-gridlock.tests/69bckuz5.json
[13:52:48] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e033-parade-day-gridlock/e033-parade-day-gridlock.tests/6d4knix7.json
[13:52:48] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e033-parade-day-gridlock/e033-parade-day-gridlock.tests/6rm819dc.json
[13:52:48] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e033-parade-day-gridlock/e033-parade-day-gridlock.tests/o9w1sd2l.json
[13:52:50] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e024-chronometer/.last-compiled.txt.next
[13:52:50] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e030-signal-box-at-crewhurst/e030-signal-box-at-crewhurst.tests/108d2va1.json
[13:52:50] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e030-signal-box-at-crewhurst/e030-signal-box-at-crewhurst.tests/3kfpa0r0.json
[13:52:50] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e030-signal-box-at-crewhurst/e030-signal-box-at-crewhurst.tests/4g94fnkx.json
[13:52:52] TEST: Tests failed — 80 passing 4 failing 80 passing 4 failing
[13:52:52] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e024-chronometer/e024-chronometer.tests/2t02n69w.json
[13:52:52] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e029-bus-driver-strike/e029-bus-driver-strike.tests/1a08zor8.json
[13:52:52] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e029-bus-driver-strike/e029-bus-driver-strike.tests/1d4iyrf5.json
[13:52:52] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e029-bus-driver-strike/e029-bus-driver-strike.tests/1pjmmmzl.json
[13:52:52] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e029-bus-driver-strike/e029-bus-driver-strike.tests/1qb4frgc.json
[13:52:52] EDIT: File changed via Bash — docs/context/.session-state-185942.json.8tJefG
[13:52:52] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e029-bus-driver-strike/e029-bus-driver-strike.tests/243ke6oz.json
[13:52:52] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e029-bus-driver-strike/e029-bus-driver-strike.tests/2d0fygys.json
[13:52:52] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e029-bus-driver-strike/e029-bus-driver-strike.tests/2ebo8y42.json
[13:52:52] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e029-bus-driver-strike/e029-bus-driver-strike.tests/3ce8rpzn.json
[13:52:52] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e029-bus-driver-strike/e029-bus-driver-strike.tests/3e5pu9q8.json
[13:52:52] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e029-bus-driver-strike/e029-bus-driver-strike.tests/3ki7mr7p.json
[13:52:52] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e029-bus-driver-strike/e029-bus-driver-strike.tests/3s7kynps.json
[13:52:52] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e029-bus-driver-strike/e029-bus-driver-strike.tests/4a8jd2gf.json
[13:52:52] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e029-bus-driver-strike/e029-bus-driver-strike.tests/4uxq8vox.json
[13:52:52] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e029-bus-driver-strike/e029-bus-driver-strike.tests/4yknto87.json
[13:52:52] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e029-bus-driver-strike/e029-bus-driver-strike.tests/4zya4wpe.json
[13:52:52] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e029-bus-driver-strike/e029-bus-driver-strike.tests/5e15xqni.json
[13:52:52] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e029-bus-driver-strike/e029-bus-driver-strike.tests/5n683zkh.json
[13:52:52] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e029-bus-driver-strike/e029-bus-driver-strike.tests/61gaw01m.json
[13:52:52] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e029-bus-driver-strike/e029-bus-driver-strike.tests/e0wkpm2n.json
[13:52:52] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e029-bus-driver-strike/e029-bus-driver-strike.tests/pj5rajp6.json
[13:52:54] TEST: Tests ran (status unverified) — S=/tmp/elegance/e033-parade-day-gridlock; grep -o '"id":"[^"]*","alias":"asking-
[13:52:58] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e031-taxi-in-the-rain/.last-compiled.txt.next
[13:52:59] TEST: Tests passed — 1 passing 0 failing
[13:53:00] TEST: Tests passed — 2 passing 0 failing
[13:53:03] BUILD: Build passed — sed -n 2670,2705p packages/chord/chord.ebnf; cd /tmp/elegance/e025-mail-ship-to-
[13:53:04] TEST: Tests failed — 0 passing
[13:53:04] BUILD: Build failed — python3 - <<'EOF'
D='/Users/david/repos/sharpee/docs/work/chord-elegance/corpus/
[13:53:08] TEST: Tests failed — 95 passing 3 failing
[13:53:12] TEST: Tests passed — 1 passing 0 failing
[13:53:13] TEST: Tests passed — 95 passing 0 failing
[13:53:16] TEST: Tests failed — 1 passing 0 failing
[13:53:16] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e027-cable-layer/e027-cable-layer.tests/2680h6w5.json
[13:53:16] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e027-cable-layer/e027-cable-layer.tests/2f109cff.json
[13:53:16] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e027-cable-layer/e027-cable-layer.tests/51n0zoct.json
[13:53:16] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e027-cable-layer/e027-cable-layer.tests/64gxh4jx.json
[13:53:16] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e027-cable-layer/e027-cable-layer.tests/g66odegw.json
[13:53:17] BUILD: Build passed — cd /tmp/elegance/e025-mail-ship-to-tristan; cat > e8.py <<'E'
import sys; sys.pa
[13:53:18] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e032-metro-ghost-station/.last-compiled.txt.next
[13:53:19] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e032-metro-ghost-station/e032-metro-ghost-station.tests/3k4xcet9.json
[13:53:19] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e032-metro-ghost-station/e032-metro-ghost-station.tests/3s7kynps.json
[13:53:19] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e032-metro-ghost-station/e032-metro-ghost-station.tests/51n0zoct.json
[13:53:19] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e032-metro-ghost-station/e032-metro-ghost-station.tests/ajzztvko.json
[13:53:20] TEST: Tests failed — 46 passing 50 failing 46 passing 50 failing
[13:53:20] TEST: Tests passed — 1 passing 0 failing
[13:53:28] TEST: Tests passed — 1 passing 0 failing
[13:53:29] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e032-metro-ghost-station/e032-metro-ghost-station.tests/137pkmc0.json
[13:53:29] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e032-metro-ghost-station/e032-metro-ghost-station.tests/4cq9ny4f.json
[13:53:29] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e032-metro-ghost-station/e032-metro-ghost-station.tests/g66odegw.json
[13:53:29] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e032-metro-ghost-station/e032-metro-ghost-station.tests/kut080jl.json
[13:53:30] TEST: Tests passed — 68 passing 0 failing
[13:53:33] TEST: Tests passed — 2 passing 0 failing
[13:53:45] TEST: Tests failed — 1 passing 2 failing
[13:53:46] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e026-whale-road/e026-whale-road.tests/1gbsm2o8.json
[13:53:46] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e026-whale-road/e026-whale-road.tests/52trcyua.json
[13:53:46] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e029-bus-driver-strike/e029-bus-driver-strike.tests/3biug2xx.json
[13:53:46] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e029-bus-driver-strike/e029-bus-driver-strike.tests/4v37b284.json
[13:53:46] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e029-bus-driver-strike/e029-bus-driver-strike.tests/5q4dcf91.json
[13:53:46] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e029-bus-driver-strike/e029-bus-driver-strike.tests/66szsf6l.json
[13:53:46] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e030-signal-box-at-crewhurst/e030-signal-box-at-crewhurst.tests/2irqj0h5.json
[13:53:46] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e030-signal-box-at-crewhurst/e030-signal-box-at-crewhurst.tests/4cq9ny4f.json
[13:53:46] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e030-signal-box-at-crewhurst/e030-signal-box-at-crewhurst.tests/5ni7dfcv.json
[13:53:46] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e030-signal-box-at-crewhurst/e030-signal-box-at-crewhurst.tests/8t3xon2j.json
[13:53:46] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e027-cable-layer/e027-cable-layer.tests/3lukissu.json
[13:53:46] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e027-cable-layer/e027-cable-layer.tests/67hq95on.json
[13:53:47] TEST: Tests passed — 1 passing 0 failing
[13:53:59] TEST: Tests failed — 96 passing 1 failing
[13:53:59] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e022-first-contact-kitchen/e022-first-contact-kitchen.tests/14nii5jp.json
[13:53:59] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e022-first-contact-kitchen/e022-first-contact-kitchen.tests/159mg8vn.json
[13:53:59] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e022-first-contact-kitchen/e022-first-contact-kitchen.tests/1d4iyrf5.json
[13:53:59] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e022-first-contact-kitchen/e022-first-contact-kitchen.tests/1iazods2.json
[13:53:59] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e022-first-contact-kitchen/e022-first-contact-kitchen.tests/1oa98mwk.json
[13:53:59] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e022-first-contact-kitchen/e022-first-contact-kitchen.tests/1qb4frgc.json
[13:53:59] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e022-first-contact-kitchen/e022-first-contact-kitchen.tests/1uv3n0ez.json
[13:53:59] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e022-first-contact-kitchen/e022-first-contact-kitchen.tests/216phe2y.json
[13:53:59] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e022-first-contact-kitchen/e022-first-contact-kitchen.tests/27oyqu7v.json
[13:53:59] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e022-first-contact-kitchen/e022-first-contact-kitchen.tests/29re0xyw.json
[13:53:59] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e022-first-contact-kitchen/e022-first-contact-kitchen.tests/2hopzti2.json
[13:53:59] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e022-first-contact-kitchen/e022-first-contact-kitchen.tests/2ou7ayyf.json
[13:53:59] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e022-first-contact-kitchen/e022-first-contact-kitchen.tests/2xkvwioy.json
[13:53:59] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e022-first-contact-kitchen/e022-first-contact-kitchen.tests/33bypdph.json
[13:53:59] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e022-first-contact-kitchen/e022-first-contact-kitchen.tests/3emal21a.json
[13:53:59] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e022-first-contact-kitchen/e022-first-contact-kitchen.tests/3go838bw.json
[13:53:59] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e022-first-contact-kitchen/e022-first-contact-kitchen.tests/4ce7tlj4.json
[13:53:59] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e022-first-contact-kitchen/e022-first-contact-kitchen.tests/4z78towx.json
[13:53:59] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e022-first-contact-kitchen/e022-first-contact-kitchen.tests/5q7w0vor.json
[13:53:59] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e022-first-contact-kitchen/e022-first-contact-kitchen.tests/5xf8ylyr.json
[13:53:59] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e022-first-contact-kitchen/e022-first-contact-kitchen.tests/658qj40s.json
[13:54:02] TEST: Tests passed — 1 passing 0 failing
[13:54:04] TEST: Tests passed — 1 passing 0 failing
[13:54:07] TEST: Tests failed — 1 passing 0 failing
[13:54:15] TEST: Tests failed — 27 passing 3 failing
[13:54:15] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e031-taxi-in-the-rain/e031-taxi-in-the-rain.tests/1oa98mwk.json
[13:54:15] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e031-taxi-in-the-rain/e031-taxi-in-the-rain.tests/1qb4frgc.json
[13:54:15] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e031-taxi-in-the-rain/e031-taxi-in-the-rain.tests/1uh8t4u1.json
[13:54:15] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e031-taxi-in-the-rain/e031-taxi-in-the-rain.tests/247lan12.json
[13:54:15] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e031-taxi-in-the-rain/e031-taxi-in-the-rain.tests/2fbksi26.json
[13:54:15] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e031-taxi-in-the-rain/e031-taxi-in-the-rain.tests/2rho9oz7.json
[13:54:15] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e031-taxi-in-the-rain/e031-taxi-in-the-rain.tests/2tjtw9vr.json
[13:54:15] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e031-taxi-in-the-rain/e031-taxi-in-the-rain.tests/3e69fqys.json
[13:54:15] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e031-taxi-in-the-rain/e031-taxi-in-the-rain.tests/57dd8r9g.json
[13:54:15] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e031-taxi-in-the-rain/e031-taxi-in-the-rain.tests/5e3wc2lf.json
[13:54:15] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e031-taxi-in-the-rain/e031-taxi-in-the-rain.tests/bm0jg9xp.json
[13:54:15] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e031-taxi-in-the-rain/e031-taxi-in-the-rain.tests/e0wkpm2n.json
[13:54:15] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e031-taxi-in-the-rain/e031-taxi-in-the-rain.tests/kylef5yk.json
[13:54:20] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e029-bus-driver-strike/e029-bus-driver-strike.tests/4o7ao60u.json
[13:54:20] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e029-bus-driver-strike/e029-bus-driver-strike.tests/4pttcmuv.json
[13:54:22] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e033-parade-day-gridlock/e033-parade-day-gridlock.tests/1na91d9e.json
[13:54:22] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e033-parade-day-gridlock/e033-parade-day-gridlock.tests/220nn2y9.json
[13:54:22] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e033-parade-day-gridlock/e033-parade-day-gridlock.tests/26ielhjl.json
[13:54:22] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e033-parade-day-gridlock/e033-parade-day-gridlock.tests/3iwx547y.json
[13:54:22] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e033-parade-day-gridlock/e033-parade-day-gridlock.tests/3xeqkuvz.json
[13:54:22] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e033-parade-day-gridlock/e033-parade-day-gridlock.tests/4nh5uxgx.json
[13:54:22] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e033-parade-day-gridlock/e033-parade-day-gridlock.tests/5n683zkh.json
[13:54:22] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e033-parade-day-gridlock/e033-parade-day-gridlock.tests/wth73opi.json
[13:54:25] TEST: Tests failed — 102 passing 0 failing
[13:54:28] TEST: Tests failed — 31 passing 2 failing
[13:54:28] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e031-taxi-in-the-rain/e031-taxi-in-the-rain.tests/nak5zpyk.json
[13:54:29] TEST: Tests passed — 1 passing 0 failing
[13:54:30] TEST: Tests passed — 3 passing 0 failing 3 passing 0 failing
[13:54:30] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e024-chronometer/.last-compiled.txt.next
[13:54:37] TEST: Tests failed — 1 passing 5 failing
[13:54:42] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e030-signal-box-at-crewhurst/e030-signal-box-at-crewhurst.puzzles.json
[13:54:46] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e022-first-contact-kitchen/e022-first-contact-kitchen.puzzles.json
[13:54:50] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e027-cable-layer/e027-cable-layer.puzzles.json
[13:54:50] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e027-cable-layer/e027-cable-layer.tests/2ibdi79a.json
[13:54:50] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e027-cable-layer/e027-cable-layer.tests/663khxu0.json
[13:54:51] TEST: Tests passed — 84 passing 0 failing
[13:54:54] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e029-bus-driver-strike/e029-bus-driver-strike.puzzles.json
[13:54:56] TEST: Tests passed — 1 passing 0 failing 1 passing 0 failing
[13:54:59] TEST: Tests passed — 1 passing 0 failing
[13:55:07] TEST: Tests passed — 1 passing 0 failing
[13:55:07] TEST: Tests failed — 3 passing 0 failing
[13:55:09] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e030-signal-box-at-crewhurst/.last-compiled.txt.next
[13:55:11] TEST: Tests passed — 1 passing 0 failing 1 passing 0 failing
[13:55:16] TEST: Tests failed — 3 passing 0 failing
[13:55:19] TEST: Tests passed — 1 passing 0 failing
[13:55:20] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e031-taxi-in-the-rain/e031-taxi-in-the-rain.tests/18o7alrc.json
[13:55:20] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e031-taxi-in-the-rain/e031-taxi-in-the-rain.tests/1hl44egd.json
[13:55:20] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e031-taxi-in-the-rain/e031-taxi-in-the-rain.tests/1l2xst8o.json
[13:55:20] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e031-taxi-in-the-rain/e031-taxi-in-the-rain.tests/2a2dwmul.json
[13:55:20] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e031-taxi-in-the-rain/e031-taxi-in-the-rain.tests/3963ki3f.json
[13:55:20] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e031-taxi-in-the-rain/e031-taxi-in-the-rain.tests/3f2r8ik5.json
[13:55:20] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e031-taxi-in-the-rain/e031-taxi-in-the-rain.tests/3rtlptga.json
[13:55:20] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e031-taxi-in-the-rain/e031-taxi-in-the-rain.tests/3ta7m7sc.json
[13:55:20] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e031-taxi-in-the-rain/e031-taxi-in-the-rain.tests/4e3qm2fn.json
[13:55:20] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e031-taxi-in-the-rain/e031-taxi-in-the-rain.tests/4f4fxenk.json
[13:55:20] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e031-taxi-in-the-rain/e031-taxi-in-the-rain.tests/4ovlhb1h.json
[13:55:20] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e031-taxi-in-the-rain/e031-taxi-in-the-rain.tests/5rgowlaz.json
[13:55:20] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e031-taxi-in-the-rain/e031-taxi-in-the-rain.tests/5xpf7qen.json
[13:55:20] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e031-taxi-in-the-rain/e031-taxi-in-the-rain.tests/6rm819dc.json
[13:55:20] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e031-taxi-in-the-rain/e031-taxi-in-the-rain.tests/87smhj1i.json
[13:55:20] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e031-taxi-in-the-rain/e031-taxi-in-the-rain.tests/cuooacxd.json
[13:55:20] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e031-taxi-in-the-rain/e031-taxi-in-the-rain.tests/gyumk8p8.json
[13:55:20] TEST: Tests passed — 1 passing 0 failing
[13:55:23] TEST: Tests passed — 1 passing 0 failing
[13:55:26] TEST: Tests passed — 1 passing 0 failing
[13:55:32] TEST: Tests failed — 1 passing 0 failing 100 passing 0 failing (exit 2)
[13:55:32] TEST: Tests passed — 76 passing 0 failing 1 passing 0 failing 1 passing 0 failing
[13:55:38] TEST: Tests passed — 1 passing 0 failing 1 passing 0 failing
[13:55:38] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e031-taxi-in-the-rain/e031-taxi-in-the-rain.puzzles.json
[13:55:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e024-chronometer/e024-chronometer.puzzles.json
[13:55:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e024-chronometer/e024-chronometer.tests/1wvcvesg.json
[13:55:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e024-chronometer/e024-chronometer.tests/2rc3eyuy.json
[13:55:43] TEST: Tests failed — 85 passing 1 failing
[13:55:47] TEST: Tests failed — 68 passing 0 failing 68 passing 0 failing (exit 1)
[13:55:48] TEST: Tests passed — 1 passing 0 failing 1 passing 0 failing 1 passing 0 failing
[13:55:54] TEST: Tests passed — 1 passing 0 failing
[13:55:55] TEST: Tests passed — 1 passing 0 failing
[13:56:01] TEST: Tests failed — 1 passing 0 failing
[13:56:14] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e031-taxi-in-the-rain/browser/e031-taxi-in-the-rain.css
[13:56:20] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/assets/images/compass-card.png
[13:56:27] TEST: Tests passed — 61 passing 0 failing
[13:56:37] TEST: Tests failed — 1 passing 0 failing
[13:57:01] TEST: Tests passed — 102 passing 0 failing 1 passing
[13:57:02] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e026-whale-road/e026-whale-road.puzzles.json
[13:57:02] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e026-whale-road/e026-whale-road.tests/1akndted.json
[13:57:02] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e026-whale-road/e026-whale-road.tests/2ebo8y42.json
[13:57:02] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e026-whale-road/e026-whale-road.tests/4s2z29a4.json
[13:57:02] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e026-whale-road/e026-whale-road.tests/5822e9pc.json
[13:57:02] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e026-whale-road/e026-whale-road.tests/5ni7dfcv.json
[13:57:02] TEST: Tests failed — 115 passing 1 failing 115 passing 1 failing
[13:57:05] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.puzzles.json
[13:57:05] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/1m5pa5fi.json
[13:57:05] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/1n1zj0ey.json
[13:57:05] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/1oa98mwk.json
[13:57:05] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/1sl83yo3.json
[13:57:05] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/20brslis.json
[13:57:05] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/2dggasvn.json
[13:57:05] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/2koigwwb.json
[13:57:05] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/2ny5w7td.json
[13:57:05] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/2wg3022i.json
[13:57:05] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/36yoh8ap.json
[13:57:05] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/3evmzf3z.json
[13:57:05] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/3fd2rm4m.json
[13:57:05] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/4tl60bqy.json
[13:57:05] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/4u2z1wls.json
[13:57:05] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/4wyjzlqa.json
[13:57:05] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/4z0nz835.json
[13:57:05] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/51wvltkf.json
[13:57:05] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/6q76don9.json
[13:57:05] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/b0lc82yo.json
[13:57:05] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/hada1ll3.json
[13:57:05] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/t3l17gm2.json
[13:57:05] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/uaij8krs.json
[13:57:05] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/ys0tl5j1.json
[13:57:05] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/zw75d26s.json
[13:57:19] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e022-first-contact-kitchen/.last-compiled.txt.next
[13:57:25] TEST: Tests passed — 1 passing
[13:57:26] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e026-whale-road/e026-whale-road.tests/2a2dwmul.json
[13:57:26] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e026-whale-road/e026-whale-road.tests/5rwdatt8.json
[13:57:26] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e026-whale-road/e026-whale-road.tests/2a2dwmul.json
[13:57:27] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e026-whale-road/e026-whale-road.tests/5rwdatt8.json
[13:57:27] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e024-chronometer/e024-chronometer.tests/137pkmc0.json
[13:57:27] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e024-chronometer/e024-chronometer.tests/4eug8x6r.json
[13:57:28] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/1x3r5ium.json
[13:57:28] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/216phe2y.json
[13:57:28] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/26uv1y8h.json
[13:57:28] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/2hopzti2.json
[13:57:28] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/3mnbhhk0.json
[13:57:28] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/62mf81u7.json
[13:57:32] BUILD: Build failed — cd /tmp/elegance/e025-mail-ship-to-tristan; cat > e15.py <<'E'
import sys; sys.p
[13:57:34] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e027-cable-layer/.last-compiled.txt.next
[13:57:34] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e027-cable-layer/.last-compiled.txt.next
[13:57:39] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.intent.md
[13:57:39] TEST: Tests failed — 1 passing 0 failing
[13:57:41] TEST: Tests passed — 79 passing 0 failing 1 passing
[13:57:50] TEST: Tests passed — 1 passing 0 failing
[13:57:55] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/1sl83yo3.json
[13:57:55] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/2koigwwb.json
[13:57:55] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/hada1ll3.json
[13:57:55] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/t3l17gm2.json
[13:57:56] TEST: Tests failed — 1 passing 0 failing
[13:58:12] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/1x3r5ium.json
[13:58:16] EDIT: File changed via Bash — docs/context/.session-state-185942.json.8wfsGk
[13:58:18] TEST: Tests passed — 1 passing 0 failing
[13:58:19] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/.last-compiled.txt.next
[13:58:43] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/2zkiciqr.json
[13:58:43] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/54zye5e7.json
[13:58:43] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/m2w2l8uo.json
[13:58:47] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e035-hedge-witch-exam/e035-hedge-witch-exam.intent.md
[13:58:50] TEST: Tests failed — 1 passing 0 failing
[13:58:55] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e036-mirror-court/e036-mirror-court.intent.md
[13:59:12] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/e037-alchemists-tenement.intent.md
[13:59:18] TEST: Tests failed — 116 passing 2 failing 116 passing 2 failing
[13:59:20] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e035-hedge-witch-exam/e035-hedge-witch-exam.friction.md
[13:59:20] BUILD: Build passed — cat docs/work/chord-elegance/tools/compile.mjs | head -60
D=docs/work/chord-eleg
[13:59:21] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.friction.md
[13:59:21] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.story
[13:59:21] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/.last-compiled.txt.next
[13:59:21] BUILD: Build passed — cd /Users/david/repos/sharpee/docs/work/chord-elegance/corpus/e034-the-borrowed-
[13:59:32] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e026-whale-road/.last-compiled.txt.next
[13:59:34] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e026-whale-road/e026-whale-road.tests/1xhos7lf.json
[13:59:34] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e026-whale-road/e026-whale-road.tests/2ebo8y42.json
[13:59:34] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e026-whale-road/e026-whale-road.tests/2xfm8st4.json
[13:59:34] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e026-whale-road/e026-whale-road.tests/4ovlhb1h.json
[13:59:34] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e026-whale-road/e026-whale-road.tests/1xhos7lf.json
[13:59:34] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e026-whale-road/e026-whale-road.tests/5ni7dfcv.json
[13:59:34] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e026-whale-road/e026-whale-road.tests/2ebo8y42.json
[13:59:34] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e026-whale-road/e026-whale-road.tests/hxeks4va.json
[13:59:34] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e026-whale-road/e026-whale-road.tests/2xfm8st4.json
[13:59:34] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e026-whale-road/e026-whale-road.tests/1xhos7lf.json
[13:59:34] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e026-whale-road/e026-whale-road.tests/4ovlhb1h.json
[13:59:34] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e026-whale-road/e026-whale-road.tests/2ebo8y42.json
[13:59:34] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e026-whale-road/e026-whale-road.tests/5ni7dfcv.json
[13:59:34] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e026-whale-road/e026-whale-road.tests/2xfm8st4.json
[13:59:34] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e026-whale-road/e026-whale-road.tests/hxeks4va.json
[13:59:34] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e026-whale-road/e026-whale-road.tests/4ovlhb1h.json
[13:59:34] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e026-whale-road/e026-whale-road.tests/5ni7dfcv.json
[13:59:34] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e026-whale-road/e026-whale-road.tests/hxeks4va.json
[13:59:34] BUILD: Build passed — cat > /tmp/elegance/new.sh <<'E'
E
rm /tmp/elegance/new.sh
S=/tmp/elegance/e035-
[13:59:48] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e038-the-weather-guild/e038-the-weather-guild.intent.md
[13:59:50] BUILD: Build failed — mkdir -p /tmp/elegance/e034-the-borrowed-spell/s1 && cd /tmp/elegance/e034-the-b (exit 1)
[13:59:52] EDIT: File changed via Bash — docs/context/.session-state-185942.json.CnYDQz
[13:59:55] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e032-metro-ghost-station/e032-metro-ghost-station.reader.md
[14:00:25] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e036-mirror-court/e036-mirror-court.friction.md
[14:00:25] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e036-mirror-court/e036-mirror-court.story
[14:00:32] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e040-automaton-orchestra/e040-automaton-orchestra.intent.md
[14:00:40] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e041-mill-at-stonebeck/e041-mill-at-stonebeck.intent.md
[14:00:43] TEST: Tests passed — 87 passing 0 failing
[14:00:51] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e039-clockmakers-bridge/e039-clockmakers-bridge.intent.md
[14:00:59] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e030-signal-box-at-crewhurst/e030-signal-box-at-crewhurst.reader.md
[14:01:13] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e022-first-contact-kitchen/e022-first-contact-kitchen.reader.md
[14:01:20] BUILD: Build passed — cd /tmp/elegance/e026-whale-road; cat > log.py <<'EOF'
from ed import D
S=open(D
[14:01:20] BUILD: Build passed — cat > docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-t
[14:01:38] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e026-whale-road/e026-whale-road.tests/67gajejw.json
[14:01:38] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e029-bus-driver-strike/e029-bus-driver-strike.reader.md
[14:01:38] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e040-automaton-orchestra/e040-automaton-orchestra.friction.md
[14:01:41] TEST: Tests passed — 1 passing
[14:02:03] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/e037-alchemists-tenement.friction.md
[14:02:03] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/e037-alchemists-tenement.story
[14:02:03] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/floors/basement.chord
[14:02:03] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/floors/first.chord
[14:02:03] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/floors/ground.chord
[14:02:03] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/floors/second.chord
[14:02:03] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/floors/top.chord
[14:02:04] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/voices/house.chord
[14:02:13] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e038-the-weather-guild/assets/audio/bell.wav
[14:02:13] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e038-the-weather-guild/assets/audio/thunder.wav
[14:02:13] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e038-the-weather-guild/assets/images/guildhall.png
[14:02:13] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e038-the-weather-guild/e038-the-weather-guild.friction.md
[14:02:15] TEST: Tests passed — 87 passing 0 failing 87 passing 0 failing
[14:02:20] BUILD: Build failed — D=docs/work/chord-elegance/corpus/e036-mirror-court
cat >> $D/e036-mirror-court. (exit 1)
[14:02:28] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e033-parade-day-gridlock/e033-parade-day-gridlock.reader.md
[14:02:28] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e033-parade-day-gridlock/e033-parade-day-gridlock.reader.md
[14:02:29] BUILD: Build failed — D=docs/work/chord-elegance/corpus/e035-hedge-witch-exam
cat > $D/e035-hedge-witc
[14:02:30] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e035-hedge-witch-exam/e035-hedge-witch-exam.play
[14:02:30] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e035-hedge-witch-exam/e035-hedge-witch-exam.story
[14:02:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e031-taxi-in-the-rain/e031-taxi-in-the-rain.reader.md
[14:02:46] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e035-hedge-witch-exam/.last-compiled.txt.next
[14:02:46] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e035-hedge-witch-exam/e035-hedge-witch-exam.tests/3ri129n3.json
[14:02:46] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e035-hedge-witch-exam/e035-hedge-witch-exam.tests/manifest.json
[14:02:48] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e039-clockmakers-bridge/e039-clockmakers-bridge.friction.md
[14:02:57] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e041-mill-at-stonebeck/e041-mill-at-stonebeck.friction.md
[14:03:06] BUILD: Build passed — cd /Users/david/repos/sharpee/docs/work/chord-elegance/corpus/e034-the-borrowed-
[14:03:15] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e024-chronometer/e024-chronometer.reader.md
[14:03:21] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e038-the-weather-guild/e038-the-weather-guild.story
[14:03:38] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.intent.md
[14:03:42] TEST: Tests passed — 1 passing 0 failing
[14:03:42] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e035-hedge-witch-exam/e035-hedge-witch-exam.tests/1qb4frgc.json
[14:03:42] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e035-hedge-witch-exam/e035-hedge-witch-exam.tests/1uzs7c0p.json
[14:03:42] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e035-hedge-witch-exam/e035-hedge-witch-exam.tests/2k751ik3.json
[14:03:42] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e035-hedge-witch-exam/e035-hedge-witch-exam.tests/5wlj3hky.json
[14:03:42] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e035-hedge-witch-exam/e035-hedge-witch-exam.tests/qq0q8w3s.json
[14:03:54] TEST: Tests failed — 1 passing 0 failing 1 passing 0 failing 1 passing 0 failing
[14:04:06] TEST: Tests ran (status unverified) — cd /Users/david/repos/sharpee/docs/work/chord-elegance/corpus/e027-cable-layer; 
[14:04:45] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e027-cable-layer/e027-cable-layer.reader.md
[14:04:45] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.play
[14:04:45] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e027-cable-layer/e027-cable-layer.reader.md
[14:04:45] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.play
[14:04:45] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/3au8k2dy.json
[14:04:45] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/3gns6f3a.json
[14:04:45] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/3i86qv1b.json
[14:04:45] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/3au8k2dy.json
[14:04:45] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/3oqs9g4l.json
[14:04:45] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/3gns6f3a.json
[14:04:45] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/3ri129n3.json
[14:04:45] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/3i86qv1b.json
[14:04:45] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/3tdlbal5.json
[14:04:45] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/3oqs9g4l.json
[14:04:45] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/3yg5gt2p.json
[14:04:45] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/47o7jc83.json
[14:04:45] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/4zrj2bdj.json
[14:04:45] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/5fwbju9k.json
[14:04:45] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/5qzxll3v.json
[14:04:45] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/3ri129n3.json
[14:04:45] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/d1l0ee25.json
[14:04:45] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/3tdlbal5.json
[14:04:45] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/i424jria.json
[14:04:45] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/3yg5gt2p.json
[14:04:45] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/manifest.json
[14:04:45] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/47o7jc83.json
[14:04:45] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/v78ww1lz.json
[14:04:45] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/znm27ga6.json
[14:04:45] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/4zrj2bdj.json
[14:04:45] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/5fwbju9k.json
[14:04:45] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/5qzxll3v.json
[14:04:45] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/d1l0ee25.json
[14:04:45] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/i424jria.json
[14:04:45] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/manifest.json
[14:04:45] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/v78ww1lz.json
[14:04:45] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/znm27ga6.json
[14:04:53] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.friction.md
[14:04:53] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.story
[14:05:07] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.play
[14:05:07] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.tests/3ri129n3.json
[14:05:07] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.tests/manifest.json
[14:05:37] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/tenants/achterberg.chord
[14:05:37] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/tenants/dragomir.chord
[14:05:37] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/tenants/felix.chord
[14:05:37] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/tenants/hasp.chord
[14:05:37] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/tenants/ola.chord
[14:05:37] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/verbs.chord
[14:05:40] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e038-the-weather-guild/e038-the-weather-guild.play
[14:05:40] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e038-the-weather-guild/e038-the-weather-guild.tests/3ri129n3.json
[14:05:40] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e038-the-weather-guild/e038-the-weather-guild.tests/manifest.json
[14:05:40] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e040-automaton-orchestra/e040-automaton-orchestra.play
[14:05:40] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e040-automaton-orchestra/e040-automaton-orchestra.story
[14:05:46] TEST: Tests failed — 1 passing 0 failing
[14:05:50] TEST: Tests passed — 2 passing 0 failing
[14:05:50] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e040-automaton-orchestra/e040-automaton-orchestra.tests/3ri129n3.json
[14:05:50] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e040-automaton-orchestra/e040-automaton-orchestra.tests/manifest.json
[14:05:57] TEST: Tests failed — 1 passing 0 failing
[14:06:04] TEST: Tests failed — 1 passing 0 failing
[14:06:05] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e035-hedge-witch-exam/.last-compiled.txt.next
[14:06:05] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e036-mirror-court/e036-mirror-court.play
[14:06:05] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e036-mirror-court/e036-mirror-court.tests/13ev399h.json
[14:06:05] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e036-mirror-court/e036-mirror-court.tests/275ac41m.json
[14:06:05] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e036-mirror-court/e036-mirror-court.tests/2ebo8y42.json
[14:06:05] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e036-mirror-court/e036-mirror-court.tests/32nj21oe.json
[14:06:05] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e036-mirror-court/e036-mirror-court.tests/3ri129n3.json
[14:06:05] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e036-mirror-court/e036-mirror-court.tests/45q8gtrj.json
[14:06:05] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e036-mirror-court/e036-mirror-court.tests/4iq3kyv4.json
[14:06:05] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e036-mirror-court/e036-mirror-court.tests/5ealezel.json
[14:06:05] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e036-mirror-court/e036-mirror-court.tests/64hgh06c.json
[14:06:05] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e036-mirror-court/e036-mirror-court.tests/manifest.json
[14:06:09] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/e037-alchemists-tenement.play
[14:06:09] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/e037-alchemists-tenement.tests/11revgx8.json
[14:06:09] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/e037-alchemists-tenement.tests/24qt44k9.json
[14:06:09] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/e037-alchemists-tenement.tests/3ri129n3.json
[14:06:09] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/e037-alchemists-tenement.tests/3xa5pjso.json
[14:06:09] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/e037-alchemists-tenement.tests/44h71ro4.json
[14:06:09] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/e037-alchemists-tenement.tests/4jrbth1m.json
[14:06:09] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/e037-alchemists-tenement.tests/4tyis6tm.json
[14:06:09] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/e037-alchemists-tenement.tests/5axsowzl.json
[14:06:09] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/e037-alchemists-tenement.tests/manifest.json
[14:06:09] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/e037-alchemists-tenement.tests/oyqd4tgj.json
[14:06:20] TEST: Tests failed — 1 passing 0 failing
[14:06:31] TEST: Tests failed — 1 passing 0 failing
[14:06:31] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e038-the-weather-guild/.last-compiled.txt.next
[14:06:34] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.reader.md
[14:06:39] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e026-whale-road/e026-whale-road.reader.md
[14:06:43] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/1gbsm2o8.json
[14:06:43] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/2tn9102j.json
[14:06:43] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/32csdhvz.json
[14:06:43] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/33c8o6rb.json
[14:06:43] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/4hkfvetu.json
[14:06:43] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/5kx6hjru.json
[14:06:43] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/5kxwqpk4.json
[14:06:43] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/5rwdatt8.json
[14:06:43] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/5tkm3nox.json
[14:06:44] TEST: Tests passed — 2 passing 0 failing
[14:06:48] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e039-clockmakers-bridge/assets/audio/bearing-knock.wav
[14:06:48] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e039-clockmakers-bridge/assets/audio/engine-beat.wav
[14:06:48] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e039-clockmakers-bridge/assets/audio/ship-whistle.wav
[14:06:48] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e039-clockmakers-bridge/e039-clockmakers-bridge.story
[14:06:49] BUILD: Build failed — cd /Users/david/repos/sharpee; D=docs/work/chord-elegance/corpus/e039-clockmaker
[14:07:02] TEST: Tests passed — 1 passing 0 failing
[14:07:08] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e038-the-weather-guild/e038-the-weather-guild.tests/196y3u2u.json
[14:07:08] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e038-the-weather-guild/e038-the-weather-guild.tests/1bg9zo2a.json
[14:07:08] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e038-the-weather-guild/e038-the-weather-guild.tests/1d4iyrf5.json
[14:07:08] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e038-the-weather-guild/e038-the-weather-guild.tests/1fcqtye7.json
[14:07:08] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e038-the-weather-guild/e038-the-weather-guild.tests/1mauwcmt.json
[14:07:08] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e038-the-weather-guild/e038-the-weather-guild.tests/1sa4so1h.json
[14:07:08] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e038-the-weather-guild/e038-the-weather-guild.tests/216phe2y.json
[14:07:08] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e038-the-weather-guild/e038-the-weather-guild.tests/220nn2y9.json
[14:07:08] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e038-the-weather-guild/e038-the-weather-guild.tests/2680h6w5.json
[14:07:08] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e038-the-weather-guild/e038-the-weather-guild.tests/294oeltp.json
[14:07:08] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e038-the-weather-guild/e038-the-weather-guild.tests/2a2dwmul.json
[14:07:08] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e038-the-weather-guild/e038-the-weather-guild.tests/3bpncj0y.json
[14:07:08] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e038-the-weather-guild/e038-the-weather-guild.tests/3c56cnm5.json
[14:07:08] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e038-the-weather-guild/e038-the-weather-guild.tests/3mnbhhk0.json
[14:07:08] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e038-the-weather-guild/e038-the-weather-guild.tests/3xeqkuvz.json
[14:07:08] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e038-the-weather-guild/e038-the-weather-guild.tests/4ovlhb1h.json
[14:07:08] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e038-the-weather-guild/e038-the-weather-guild.tests/525481ez.json
[14:07:08] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e038-the-weather-guild/e038-the-weather-guild.tests/5485uy07.json
[14:07:08] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e038-the-weather-guild/e038-the-weather-guild.tests/54rctspp.json
[14:07:08] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e038-the-weather-guild/e038-the-weather-guild.tests/5iq6iouh.json
[14:07:08] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e038-the-weather-guild/e038-the-weather-guild.tests/5jkby0xv.json
[14:07:08] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e038-the-weather-guild/e038-the-weather-guild.tests/b7wn37fh.json
[14:07:08] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e038-the-weather-guild/e038-the-weather-guild.tests/ht006nk1.json
[14:07:09] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e036-mirror-court/.last-compiled.txt.next
[14:07:10] TEST: Tests passed — 1 passing 0 failing
[14:07:10] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e036-mirror-court/e036-mirror-court.tests/2be3d0yu.json
[14:07:10] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e036-mirror-court/e036-mirror-court.tests/44fxnchu.json
[14:07:10] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/.last-compiled.txt.next
[14:07:11] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/e037-alchemists-tenement.tests/1fawk3rp.json
[14:07:11] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/e037-alchemists-tenement.tests/26vxw6b3.json
[14:07:11] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/e037-alchemists-tenement.tests/27a4mbio.json
[14:07:11] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/e037-alchemists-tenement.tests/2d9fd9m4.json
[14:07:11] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/e037-alchemists-tenement.tests/2ew3labp.json
[14:07:11] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/e037-alchemists-tenement.tests/2uwaf1t8.json
[14:07:11] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/e037-alchemists-tenement.tests/2yy94o14.json
[14:07:11] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/e037-alchemists-tenement.tests/3bz22lvi.json
[14:07:11] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/e037-alchemists-tenement.tests/58jo6608.json
[14:07:11] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/e037-alchemists-tenement.tests/5tacnvr0.json
[14:07:11] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/e037-alchemists-tenement.tests/8e5c16me.json
[14:07:11] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/e037-alchemists-tenement.tests/d622czhq.json
[14:07:11] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/e037-alchemists-tenement.tests/wth73opi.json
[14:07:25] TEST: Tests passed — 3 passing 0 failing
[14:07:31] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e036-mirror-court/e036-mirror-court.tests/2uwaf1t8.json
[14:07:35] TEST: Tests failed — 59 passing 12 failing
[14:07:38] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e039-clockmakers-bridge/e039-clockmakers-bridge.play
[14:07:38] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/3ri129n3.json
[14:07:38] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/manifest.json
[14:07:42] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e036-mirror-court/e036-mirror-court.tests/69iixcxu.json
[14:07:44] EDIT: File changed via Bash — docs/work/chord-elegance/synthesis/checks/batch-b-one.play
[14:07:44] EDIT: File changed via Bash — docs/work/chord-elegance/synthesis/checks/batch-b-one.story
[14:07:55] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.puzzles.json
[14:07:55] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/2dtp68io.json
[14:07:55] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/2m581k0y.json
[14:07:55] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/2ot4dunu.json
[14:07:55] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/3ta7m7sc.json
[14:07:55] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/3xcf15sc.json
[14:07:55] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/50s6dqfd.json
[14:07:55] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/58e5j2de.json
[14:07:55] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/5g1qym74.json
[14:07:55] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/5ss37olc.json
[14:07:55] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/gjdqlq76.json
[14:07:55] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/gqucv2sf.json
[14:07:55] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/wvwj7ia6.json
[14:07:55] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e041-mill-at-stonebeck/e041-mill-at-stonebeck.story
[14:08:07] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e035-hedge-witch-exam/assets/images/nether-thrumble.svg
[14:08:07] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e035-hedge-witch-exam/e035-hedge-witch-exam.puzzles.json
[14:08:08] TEST: Tests failed — 70 passing 4 failing
[14:08:13] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e035-hedge-witch-exam/e035-hedge-witch-exam.tests/196y3u2u.json
[14:08:13] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e035-hedge-witch-exam/e035-hedge-witch-exam.tests/1oa98mwk.json
[14:08:13] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e035-hedge-witch-exam/e035-hedge-witch-exam.tests/1tfpv6g4.json
[14:08:13] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e035-hedge-witch-exam/e035-hedge-witch-exam.tests/1xv0asmo.json
[14:08:13] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e035-hedge-witch-exam/e035-hedge-witch-exam.tests/21luxe4i.json
[14:08:13] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e035-hedge-witch-exam/e035-hedge-witch-exam.tests/26uv1y8h.json
[14:08:13] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e035-hedge-witch-exam/e035-hedge-witch-exam.tests/28n8qxog.json
[14:08:13] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e035-hedge-witch-exam/e035-hedge-witch-exam.tests/30x6w7qj.json
[14:08:14] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e035-hedge-witch-exam/e035-hedge-witch-exam.tests/4c1w7qz6.json
[14:08:14] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e035-hedge-witch-exam/e035-hedge-witch-exam.tests/4n29dl1g.json
[14:08:14] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e035-hedge-witch-exam/e035-hedge-witch-exam.tests/4yntdjgq.json
[14:08:14] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e035-hedge-witch-exam/e035-hedge-witch-exam.tests/54rctspp.json
[14:08:14] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e035-hedge-witch-exam/e035-hedge-witch-exam.tests/5gsmeacc.json
[14:08:14] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e035-hedge-witch-exam/e035-hedge-witch-exam.tests/5ni7dfcv.json
[14:08:14] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e035-hedge-witch-exam/e035-hedge-witch-exam.tests/6do84ixf.json
[14:08:14] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e035-hedge-witch-exam/e035-hedge-witch-exam.tests/xp9rregw.json
[14:08:14] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e041-mill-at-stonebeck/e041-mill-at-stonebeck.play
[14:08:14] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e041-mill-at-stonebeck/e041-mill-at-stonebeck.puzzles.json
[14:08:14] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/3ri129n3.json
[14:08:14] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/manifest.json
[14:08:14] TEST: Tests ran (status unverified) — cat > /tmp/elegance/e037-alchemists-tenement/show.sh <<'E'
F=/tmp/elegance/e037-
[14:08:15] BUILD: Build passed — cd /Users/david/repos/sharpee; D=docs/work/chord-elegance/corpus/e039-clockmaker
[14:08:19] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e036-mirror-court/e036-mirror-court.tests/1sl83yo3.json
[14:08:19] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e036-mirror-court/e036-mirror-court.tests/2k751ik3.json
[14:08:19] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e036-mirror-court/e036-mirror-court.tests/2uwaf1t8.json
[14:08:19] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e036-mirror-court/e036-mirror-court.tests/4lmv55wk.json
[14:08:19] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e036-mirror-court/e036-mirror-court.tests/5qshjztk.json
[14:08:20] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e036-mirror-court/e036-mirror-court.tests/dsflaq0j.json
[14:08:25] TEST: Tests failed — 5 passing 1 failing
[14:08:25] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e035-hedge-witch-exam/e035-hedge-witch-exam.tests/1d4iyrf5.json
[14:08:25] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e035-hedge-witch-exam/e035-hedge-witch-exam.tests/3lukissu.json
[14:08:25] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e035-hedge-witch-exam/e035-hedge-witch-exam.tests/543ogd8g.json
[14:08:25] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e035-hedge-witch-exam/e035-hedge-witch-exam.tests/5tacnvr0.json
[14:08:25] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e035-hedge-witch-exam/e035-hedge-witch-exam.tests/gjdqlq76.json
[14:08:26] TEST: Tests failed — 31 passing 1 failing 0 passing
[14:08:31] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e036-mirror-court/e036-mirror-court.tests/2ew3labp.json
[14:08:31] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e036-mirror-court/e036-mirror-court.tests/58e5j2de.json
[14:08:47] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/1hl44egd.json
[14:08:47] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/2gkssw4r.json
[14:08:47] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/2opqv9sh.json
[14:08:47] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/3hl4nfej.json
[14:08:47] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/3xeqkuvz.json
[14:08:47] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/4nh5uxgx.json
[14:08:47] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/4v5fdynn.json
[14:08:47] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/5ni7dfcv.json
[14:08:47] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/5xpf7qen.json
[14:08:47] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e035-hedge-witch-exam/e035-hedge-witch-exam.tests/216bj1yw.json
[14:08:47] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e035-hedge-witch-exam/e035-hedge-witch-exam.tests/3hl4nfej.json
[14:08:47] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e035-hedge-witch-exam/e035-hedge-witch-exam.tests/44h71ro4.json
[14:08:48] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e035-hedge-witch-exam/e035-hedge-witch-exam.tests/4nh5uxgx.json
[14:08:48] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e035-hedge-witch-exam/e035-hedge-witch-exam.tests/4py2in05.json
[14:08:48] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e035-hedge-witch-exam/e035-hedge-witch-exam.tests/67hq95on.json
[14:08:48] TEST: Tests failed — 1 passing 0 failing 33 passing 0 failing 0 passing
[14:08:59] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e038-the-weather-guild/e038-the-weather-guild.tests/17l35hyp.json
[14:08:59] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e038-the-weather-guild/e038-the-weather-guild.tests/2nhn5uoh.json
[14:08:59] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e038-the-weather-guild/e038-the-weather-guild.tests/5vz1ymcs.json
[14:08:59] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/1fcqtye7.json
[14:08:59] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/1s8uop5t.json
[14:08:59] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/2g3sowa3.json
[14:08:59] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/39csvdtb.json
[14:08:59] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/3iwx547y.json
[14:08:59] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/46bta6cn.json
[14:08:59] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/6c7wrbyr.json
[14:08:59] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/jepju831.json
[14:09:01] TEST: Tests passed — 77 passing 0 failing
[14:09:20] TEST: Tests passed — 77 passing 0 failing
[14:09:25] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/1exqztjx.json
[14:09:25] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/2ge23czn.json
[14:09:25] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/2gkssw4r.json
[14:09:25] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/2kzpxnv9.json
[14:09:25] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/3iwthkhg.json
[14:09:25] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/3ta7m7sc.json
[14:09:25] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/42pay800.json
[14:09:25] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/4ffqx7d5.json
[14:09:25] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/4ovlhb1h.json
[14:09:25] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/4pxieav7.json
[14:09:25] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/5cie7gff.json
[14:09:25] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/5gnphtqy.json
[14:09:25] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/61uulsub.json
[14:09:25] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/bhmn6z4f.json
[14:09:25] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/cykvpcqb.json
[14:09:39] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e038-the-weather-guild/e038-the-weather-guild.puzzles.json
[14:09:45] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e035-hedge-witch-exam/e035-hedge-witch-exam.tests/69iixcxu.json
[14:09:45] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/e037-alchemists-tenement.tests/1hdd1fle.json
[14:09:45] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/e037-alchemists-tenement.tests/1nwigd2y.json
[14:09:45] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/e037-alchemists-tenement.tests/1qb4frgc.json
[14:09:45] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/e037-alchemists-tenement.tests/3g6tyf25.json
[14:09:45] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/e037-alchemists-tenement.tests/3x6r9zxu.json
[14:09:45] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/e037-alchemists-tenement.tests/4dujc1nt.json
[14:09:45] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/e037-alchemists-tenement.tests/t3l17gm2.json
[14:09:45] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/11y7bo1s.json
[14:09:45] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/20mt0jdf.json
[14:09:45] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/2ou7ayyf.json
[14:09:45] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/2r04xm85.json
[14:09:45] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/2sarqp4s.json
[14:09:45] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/3njsymzc.json
[14:09:45] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/4h6oqlf9.json
[14:09:45] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/4uuypztc.json
[14:09:45] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/uaij8krs.json
[14:09:46] TEST: Tests failed — 13 passing 0 failing
[14:09:57] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/2hopzti2.json
[14:09:57] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/3lukissu.json
[14:09:57] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/hada1ll3.json
[14:10:08] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/1z9e71y6.json
[14:10:08] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/3hl4nfej.json
[14:10:08] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/3kfpa0r0.json
[14:10:08] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/43dvjw5m.json
[14:10:08] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/t3l17gm2.json
[14:10:25] TEST: Tests failed — 38 passing 0 failing
[14:10:25] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/e037-alchemists-tenement.puzzles.json
[14:10:25] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/e037-alchemists-tenement.tests/1sds09es.json
[14:10:25] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/e037-alchemists-tenement.tests/247lan12.json
[14:10:25] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/e037-alchemists-tenement.tests/26ielhjl.json
[14:10:25] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/e037-alchemists-tenement.tests/29lwromf.json
[14:10:25] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/e037-alchemists-tenement.tests/2hopzti2.json
[14:10:25] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/e037-alchemists-tenement.tests/3963ki3f.json
[14:10:25] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/e037-alchemists-tenement.tests/3i65gl9n.json
[14:10:25] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/e037-alchemists-tenement.tests/3s8chna0.json
[14:10:25] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/e037-alchemists-tenement.tests/3zwpa6pu.json
[14:10:25] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/e037-alchemists-tenement.tests/44ehd0rx.json
[14:10:25] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/e037-alchemists-tenement.tests/4lwwakpl.json
[14:10:25] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/e037-alchemists-tenement.tests/5n683zkh.json
[14:10:25] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/e037-alchemists-tenement.tests/5nzxmoec.json
[14:10:25] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/e037-alchemists-tenement.tests/67hq95on.json
[14:10:25] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/e037-alchemists-tenement.tests/uaij8krs.json
[14:10:25] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/e037-alchemists-tenement.tests/wvwj7ia6.json
[14:10:36] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/137pkmc0.json
[14:10:36] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/2opqv9sh.json
[14:10:36] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/3iwx547y.json
[14:10:36] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/578zbwv1.json
[14:10:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/e037-alchemists-tenement.tests/1k6pq9wa.json
[14:10:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/e037-alchemists-tenement.tests/1sl83yo3.json
[14:10:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/e037-alchemists-tenement.tests/26vxw6b3.json
[14:10:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/e037-alchemists-tenement.tests/2ew3labp.json
[14:10:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/e037-alchemists-tenement.tests/2uwaf1t8.json
[14:10:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/e037-alchemists-tenement.tests/3x6r9zxu.json
[14:10:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/e037-alchemists-tenement.tests/5tacnvr0.json
[14:10:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/e037-alchemists-tenement.tests/d622czhq.json
[14:10:41] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/e037-alchemists-tenement.tests/nak5zpyk.json
[14:10:52] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e035-hedge-witch-exam/e035-hedge-witch-exam.tests/327u312c.json
[14:10:52] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e035-hedge-witch-exam/e035-hedge-witch-exam.tests/4jqfni8f.json
[14:10:52] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e035-hedge-witch-exam/e035-hedge-witch-exam.tests/4tthabfy.json
[14:11:00] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/1cdkn1od.json
[14:11:00] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/3h1xc1wh.json
[14:11:00] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/40ch7h7e.json
[14:11:00] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/4gdg91mx.json
[14:11:00] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/51uedwcr.json
[14:11:00] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/5e15xqni.json
[14:11:00] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/60rxhs4e.json
[14:11:00] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/6c7wrbyr.json
[14:11:00] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/kxkitmtc.json
[14:11:00] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/nu1uqxke.json
[14:11:00] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/r6wfd60c.json
[14:11:21] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e039-clockmakers-bridge/e039-clockmakers-bridge.puzzles.json
[14:11:21] TEST: Tests failed — 1 passing 0 failing
[14:11:29] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e042-elevator-inspector/.last-compiled.txt.next
[14:11:32] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.tests/1oa98mwk.json
[14:11:32] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.tests/2vrjydww.json
[14:11:32] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.tests/5yc040u1.json
[14:11:56] TEST: Tests failed — 1 passing 0 failing
[14:12:06] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e036-mirror-court/e036-mirror-court.tests/1sl83yo3.json
[14:12:06] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e036-mirror-court/e036-mirror-court.tests/3zwpa6pu.json
[14:12:06] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/1uv3n0ez.json
[14:12:06] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e036-mirror-court/e036-mirror-court.tests/1sl83yo3.json
[14:12:07] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/2ebo8y42.json
[14:12:07] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e036-mirror-court/e036-mirror-court.tests/3zwpa6pu.json
[14:12:07] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/2g3sowa3.json
[14:12:07] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/1uv3n0ez.json
[14:12:07] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/3s8chna0.json
[14:12:07] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/uie6ob4s.json
[14:12:07] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/2ebo8y42.json
[14:12:07] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/2g3sowa3.json
[14:12:07] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/3s8chna0.json
[14:12:07] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/uie6ob4s.json
[14:12:20] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.tests/2gtqvtqr.json
[14:12:20] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.tests/4xmz8c49.json
[14:12:20] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.tests/5xxjbq0m.json
[14:12:20] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.tests/t3l17gm2.json
[14:12:31] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e041-mill-at-stonebeck/assets/audio/mill-beat.wav
[14:12:31] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e041-mill-at-stonebeck/assets/audio/trip-clang.wav
[14:12:31] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e041-mill-at-stonebeck/browser/e041-mill-at-stonebeck.css
[14:12:33] TEST: Tests failed — 1 passing 0 failing
[14:12:42] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e036-mirror-court/browser/e036-mirror-court.css
[14:12:42] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e036-mirror-court/e036-mirror-court.puzzles.json
[14:12:42] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e036-mirror-court/e036-mirror-court.tests/5kx6hjru.json
[14:12:42] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e036-mirror-court/e036-mirror-court.tests/yjdv4661.json
[14:12:42] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/26uv1y8h.json
[14:12:42] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/275elzxx.json
[14:12:42] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/2koigwwb.json
[14:12:42] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/3294wya3.json
[14:12:42] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/5e3wc2lf.json
[14:12:42] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/5xpf7qen.json
[14:12:42] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/oyqd4tgj.json
[14:12:42] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/uaij8krs.json
[14:12:42] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.tests/1hl44egd.json
[14:12:43] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.tests/1ihv7jfk.json
[14:12:43] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.tests/1r1ayi8s.json
[14:12:43] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.tests/d4r5vyxl.json
[14:12:46] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/23qftu79.json
[14:12:46] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/fmopbfgl.json
[14:12:46] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/lp2baxb5.json
[14:12:47] EDIT: File changed via Bash — docs/context/.session-state-185942.json.Q4WpJ6
[14:12:50] BUILD: Build passed — cd /Users/david/repos/sharpee; D=docs/work/chord-elegance/corpus/e039-clockmaker
[14:12:56] TEST: Tests failed — 1 passing 0 failing
[14:13:09] TEST: Tests passed — 1 passing 0 failing
[14:13:16] TEST: Tests failed — 1 passing 0 failing
[14:13:17] BUILD: Build passed — cd /tmp/elegance/read-e034-the-borrowed-spell; T=/Users/david/repos/sharpee/docs
[14:13:22] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/2culwtv2.json
[14:13:22] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/58e5j2de.json
[14:13:22] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/awe8z9mw.json
[14:13:22] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/hada1ll3.json
[14:13:22] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/i424jria.json
[14:13:35] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e036-mirror-court/e036-mirror-court.tests/5rwdatt8.json
[14:13:35] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/2koigwwb.json
[14:13:35] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/3294wya3.json
[14:13:35] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/5e3wc2lf.json
[14:13:35] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/5xpf7qen.json
[14:13:35] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/oyqd4tgj.json
[14:13:36] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e036-mirror-court/e036-mirror-court.tests/3hl4nfej.json
[14:13:37] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e036-mirror-court/e036-mirror-court.tests/69iixcxu.json
[14:13:42] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e036-mirror-court/e036-mirror-court.tests/4v5fdynn.json
[14:13:43] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e036-mirror-court/e036-mirror-court.tests/3zwpa6pu.json
[14:13:45] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e036-mirror-court/e036-mirror-court.tests/2uwaf1t8.json
[14:13:47] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e036-mirror-court/e036-mirror-court.tests/44fxnchu.json
[14:13:48] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e036-mirror-court/e036-mirror-court.tests/1jkbhhpe.json
[14:13:49] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e040-automaton-orchestra/.last-compiled.txt.next
[14:13:54] TEST: Tests passed — 1 passing 0 failing
[14:13:54] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e036-mirror-court/e036-mirror-court.tests/4jedyvvc.json
[14:13:58] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e036-mirror-court/e036-mirror-court.tests/5zz76ejn.json
[14:13:58] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e041-mill-at-stonebeck/.last-compiled.txt.next
[14:13:58] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e036-mirror-court/e036-mirror-court.tests/5zz76ejn.json
[14:13:58] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e041-mill-at-stonebeck/.last-compiled.txt.next
[14:13:58] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e036-mirror-court/e036-mirror-court.tests/5zz76ejn.json
[14:13:58] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e041-mill-at-stonebeck/.last-compiled.txt.next
[14:14:01] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e036-mirror-court/e036-mirror-court.tests/baes95uw.json
[14:14:01] TEST: Tests passed — 1 passing 0 failing
[14:14:15] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e040-automaton-orchestra/.last-compiled.txt.next
[14:14:19] TEST: Tests failed — 1 passing 0 failing
[14:14:24] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.reader.md
[14:14:31] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.tests/1oa98mwk.json
[14:14:31] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.tests/239itjx0.json
[14:14:31] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.tests/2680h6w5.json
[14:14:31] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.tests/2fkdqksg.json
[14:14:31] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.tests/2g3sowa3.json
[14:14:31] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.tests/3i5pqqyf.json
[14:14:31] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.tests/3xeqkuvz.json
[14:14:31] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.tests/4b211tf8.json
[14:14:31] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.tests/4f3z0r1i.json
[14:14:31] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.tests/4ljj9wpt.json
[14:14:31] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.tests/5kx6hjru.json
[14:14:31] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.tests/5t3xusxp.json
[14:14:31] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.tests/61dmo9le.json
[14:14:31] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.tests/ex4oh7ef.json
[14:14:31] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.tests/geh5yfxz.json
[14:14:31] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.tests/n7xwjjdt.json
[14:14:31] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.tests/uie6ob4s.json
[14:14:31] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.tests/wvwj7ia6.json
[14:14:31] TEST: Tests failed — 32 passing 5 failing
[14:14:56] TEST: Tests failed — 35 passing 2 failing
[14:15:15] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.tests/1hcxiqrn.json
[14:15:15] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.tests/2vrjydww.json
[14:15:15] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.tests/3m1its5g.json
[14:15:15] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.tests/622gzdfq.json
[14:15:15] TEST: Tests failed — 48 passing 1 failing
[14:15:24] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e040-automaton-orchestra/e040-automaton-orchestra.puzzles.json
[14:15:24] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e040-automaton-orchestra/e040-automaton-orchestra.tests/1065l8f0.json
[14:15:24] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e040-automaton-orchestra/e040-automaton-orchestra.tests/11bvhfee.json
[14:15:24] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e040-automaton-orchestra/e040-automaton-orchestra.tests/1n1f7adl.json
[14:15:24] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e040-automaton-orchestra/e040-automaton-orchestra.tests/3fh8roe3.json
[14:15:24] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e040-automaton-orchestra/e040-automaton-orchestra.tests/5r7v3xof.json
[14:15:24] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e040-automaton-orchestra/e040-automaton-orchestra.tests/64gxh4jx.json
[14:15:24] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e040-automaton-orchestra/e040-automaton-orchestra.tests/kn8p6102.json
[14:15:26] TEST: Tests failed — 59 passing 24 failing
[14:15:35] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.puzzles.json
[14:15:38] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.tests/3iwx547y.json
[14:15:38] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.tests/3kfpa0r0.json
[14:15:38] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.tests/58e5j2de.json
[14:15:38] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.tests/69bckuz5.json
[14:15:41] TEST: Tests failed — 0 passing
[14:15:42] TEST: Tests failed — 81 passing 2 failing
[14:15:42] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e040-automaton-orchestra/e040-automaton-orchestra.tests/4f7awrhr.json
[14:16:09] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e042-elevator-inspector/.last-compiled.txt.next
[14:16:11] TEST: Tests failed — 51 passing 1 failing
[14:16:12] EDIT: File changed via Bash — docs/context/.session-state-185942.json.jBe6AF
[14:16:12] EDIT: File changed via Bash — docs/context/.session-state-185942.json.jBe6AF
[14:16:12] EDIT: File changed via Bash — docs/context/.session-state-185942.json.jBe6AF
[14:16:17] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e040-automaton-orchestra/e040-automaton-orchestra.tests/4cq9ny4f.json
[14:16:21] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e042-elevator-inspector/.last-compiled.txt.next
[14:16:24] TEST: Tests passed — 52 passing 0 failing 52 passing 0 failing
[14:16:37] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e035-hedge-witch-exam/e035-hedge-witch-exam.reader.md
[14:16:37] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e035-hedge-witch-exam/e035-hedge-witch-exam.reader.md
[14:16:40] TEST: Tests passed — 1 passing 0 failing
[14:16:42] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/47zpaezw.json
[14:16:42] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/4f7awrhr.json
[14:16:57] TEST: Tests passed — 1 passing 0 failing
[14:17:10] TEST: Tests passed — 1 passing 0 failing
[14:17:13] TEST: Tests passed — 45 passing 0 failing
[14:17:27] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e037-alchemists-tenement/e037-alchemists-tenement.reader.md
[14:17:43] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e040-automaton-orchestra/e040-automaton-orchestra.tests/2jedx4ek.json
[14:18:02] TEST: Tests ran (status unverified) — D=docs/work/chord-elegance/corpus/e042-elevator-inspector; S=/tmp/elegance/e042-
[14:18:02] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.tests/3xeqkuvz.json
[14:18:03] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.tests/9j9pzjmi.json
[14:18:17] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e038-the-weather-guild/e038-the-weather-guild.reader.md
[14:18:19] TEST: Tests ran (status unverified) — D=docs/work/chord-elegance/corpus/e042-elevator-inspector; S=/tmp/elegance/e042-
[14:18:30] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.tests/58e5j2de.json
[14:18:50] EDIT: File changed via Bash — docs/context/.session-state-185942.json.qarhLR
[14:19:23] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e036-mirror-court/e036-mirror-court.reader.md
[14:19:29] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e041-mill-at-stonebeck/e041-mill-at-stonebeck.reader.md
[14:21:35] EDIT: File changed via Bash — docs/work/chord-elegance/synthesis/checks/batch-b-two.play
[14:21:35] EDIT: File changed via Bash — docs/work/chord-elegance/synthesis/checks/batch-b-two.story
[14:23:00] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.reader.md
[14:24:28] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e039-clockmakers-bridge/e039-clockmakers-bridge.reader.md
[14:25:50] EDIT: File changed via Bash — docs/work/chord-elegance/corpus/e040-automaton-orchestra/e040-automaton-orchestra.reader.md
[14:26:56] EDIT: File changed via Bash — docs/work/chord-elegance/tallies/batch-b.md
[14:28:44] EDIT: File changed via Bash — docs/work/chord-elegance/confirmed-failures.md
[14:28:44] EDIT: File changed via Bash — docs/work/chord-elegance/synthesis/batch-b-grouping.md
[14:29:16] EDIT: File changed via Bash — docs/work/chord-elegance/batch-b-review.md
[14:31:59] EDIT: File written — docs/context/session-20261229-0739-every-actor-remembers.md
[14:32:01] EDIT: File changed via Bash — docs/context/session-20261229-0739-every-actor-remembers.md
[14:35:38] EDIT: File changed via Bash — docs/work/chord-elegance/fix-proposals.md
[14:39:58] BUILD: Build passed — cd /Users/david/repos/sharpee; cat > /private/tmp/claude-501/s/720825648414/scra
[14:42:18] EDIT: File changed via Bash — docs/work/chord-elegance/syntax-examination.md
[14:57:53] EDIT: File edited — docs/work/chord-elegance/plan.md
[14:57:54] EDIT: File edited — docs/work/chord-elegance/plan.md
[14:58:28] EDIT: File edited — docs/work/chord-elegance/plan.md
[14:58:32] EDIT: File edited — docs/work/chord-elegance/plan.md
[14:59:01] EDIT: File edited — docs/work/chord-elegance/plan.md
[14:59:02] EDIT: File edited — docs/work/chord-elegance/plan.md
[14:59:12] EDIT: File edited — docs/work/chord-elegance/plan.md
[15:01:59] EDIT: File edited — docs/work/chord-elegance/plan.md
[15:02:00] EDIT: File edited — docs/work/chord-elegance/plan.md
[15:04:47] EDIT: File written — /private/tmp/claude-501/s/720825648414/scratchpad/new-phases.md
[15:10:48] EDIT: File edited — docs/work/chord-elegance/plan.md
```
