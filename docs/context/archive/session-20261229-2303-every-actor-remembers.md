# Session Summary: 2026-12-29 - every-actor-remembers (started 23:03 CST)

## Goals
- Do Phase 18 of the plan: examine every form Chord has for a person's inner life, and put the open questions to David.
- Record David's answers, and close the phase.

## Phase Context
- **Plan**: `docs/work/chord-elegance/plan.md`: examine Chord's syntax form by form and end in a proposed reduced syntax that keeps every feature.
- **Phase executed**: Phase 18, "A person's inner life — what a person is like, and what moves them" (Large). DONE.
- **Tool calls used**: 92 of 400 when this was written
- **Phase outcome**: Completed under budget
- **Out-of-scope changes**:
  - out of scope: docs/work/chord-elegance/examination/areas/talking.md
  - out of scope: docs/work/chord-elegance/examination/feature-ledger.md

  This session did not edit `talking.md`; its last change was at 20:25 on 2026-12-29, before the session began, and is in 0a6355e8e. `feature-ledger.md` was edited because of R44.

## Completed

### The report on a person's inner life
`docs/work/chord-elegance/examination/areas/inner-life.md` covers 19 forms: 15 kept, and 4 reworded by David's rulings (`mood`, `feels`, `influence`, `goal`). No feature is dropped. Three probe stories were written for it: `il-secrets`, `il-minds` and `il-goals`.

What it found:
- **The character lines do work, but the guide does not say how.** Principles, temperament and conscience show in play through a topic marked `confided` on a `knows` line, and through a phrase tagged `, claims <fact> is <value>`. The guide mentions neither, and no corpus story uses either. That is why 22 stories found that these lines changed nothing.
- **`burdened by` does nothing.** It is stored on the person and nothing reads it. 30 friction entries met this.
- **Other faults in play**: a mood starts to drift off its word on the turn it is set (K2, K3); `makes mood` in an influence cannot be seen by a condition; an `active` influence runs nothing (K13); gossip reaches only people who have a `spreads` line of their own; a goal goes on after its `active when` stops being true (K15).
- **Two ADRs disagree about that last one.** ADR-310 D8 says a goal that stops being active stops running. ADR-145's amendment of 2026-08-16 says it keeps the reading that began it. The session has offered to put it to David at the start of Phase 19, and he has not answered.
- **For Phase 21**, forms no corpus story uses: `claims`, `confided`, `define topic`, `define profile`, `cognitive-profile`, `define code` and `define honor`.
- **For Phase 23**: a principle of the author's own, which 13 stories wanted and ADR-318 D4 decided against.

### The checks
Run again for this summary at 03:43 on 2026-12-30. The last edit to the files they read was at 03:39, and `plan.md` was last edited at 03:40. Each exited 0.
- `forms.mjs --coverage inner-life`: "19 forms in inner-life. 0 problems"
- `evidence.mjs` on the report: "1 documents, 18 source citations, 30 probe citations, 3 probes played. 0 problems"
- `ledger.mjs`: "227 features: 128 in force as first built, 73 in force and changed since, 26 removed. 0 problems"
- `forms.mjs --check`: 0 problems

## Key Decisions

David answered seven questions on 2026-12-30. His words, and what was read from them, are in `docs/work/chord-elegance/examination/rulings.md`. These are rulings on the draft syntax. Nothing is built, and the ADRs they touch stand until a plan builds the changes.

1. **Whose mood (R38).** `change Pim's mood to calm` works in any block. The same ruling covered `change Pim's feeling toward …`, which R39 then replaced.
2. **What a feeling can say (R39).** A feeling has a strength, a person may have several toward one target, and the target may be an event. It is written without `feels`: `somewhat dislikes the rower`. It is changed with `make Skorri trust the rower` and ended with `make Skorri stop …`. The feelings stay a fixed list. This needs a change to the platform as well as the grammar.
3. **A goal that changes something (R40).** `change` is a step of a goal, and takes no turn of its own.
4. **How often a goal runs (R41).** A goal may say `repeating` or `once` after its priority. With neither, it runs as it does now.
5. **An influence with a condition (R42).** The first line of an influence may have a `while`.
6. **Losing face (R43).** `Ansgar admits fault` is a line in a clause, and makes the act happen. Those who can see the person come to know of it.
7. **A line that states a fact (R44).** `, claims <fact> is <value>` was built but missing from the feature ledger. It is now L227.

David also said to start Phase 18 and keep the memory plan (`docs/work/every-actor-remembers/plan.md`, Phase 11 unfinished) paused: "yes, start Phase 18 and keep the memory plan paused".

## Next Phase
- **Phase 19**: "The story as a whole — its header, its files, and what frames it". CURRENT since 2026-12-30, and not started.
- **Tier**: Large (400 tool-call budget)
- **Entry state**: met. Phases 6 to 9 are DONE, and David has seen the report on inner life [reported by session, unverified].
- **Start from**: the K15 question below, with code, and then the map of forms for `whole-story` and the matters the plan lists under the phase: the header, files and comments, scoring, hunger, endings and death, media and channels, claims, and the person a story is told in.

**Waiting on David** (neither holds up Phase 19):
1. K15: does a goal stop partway when its `active when` stops being true? Today it carries on. ADR-310 D8 says it stops, and ADR-145's amendment of 2026-08-16 says it keeps the reading that began it.
2. Whether to take the Claude co-author line off b0da2b65a and 8c840f757. Both are on `origin/every-actor-remembers`, so it would need a forced push. The session recommended leaving them.

## Open Items

### Short Term
- None filed. The plan files no GitHub issue before Phase 28, and then only what David says to file. The faults above stay in the report until then.

### Long Term
- None filed.

## Files Modified

**Examination** (3 files):
- `docs/work/chord-elegance/examination/areas/inner-life.md` (new) - the report
- `docs/work/chord-elegance/examination/rulings.md` - R38 to R44, and the memory plan's pause under Waiting
- `docs/work/chord-elegance/examination/feature-ledger.md` - L227

**Probes** (12 files, 4 for each story):
- `docs/work/chord-elegance/examination/probes/il-secrets/`, `il-minds/` and `il-goals/` (new) - a story, a play script and a test tree each

**Plan** (1 file):
- `docs/work/chord-elegance/plan.md` - Phase 18 DONE, Phase 19 CURRENT

`docs/context/session-20261229-2006-every-actor-remembers.md` also has changes waiting. They are the previous session's activity log, and were there when this session began.

## Notes

**Session duration**: about four and three-quarter hours by the clock, with a long gap between the report and David's later answers

**Approach**: play each form in a small probe story, compare it with what the guide promises and what the corpus stories met, then put each question to David with code.

No code in `packages/` was changed, and no package tests were run.

---

## Session Metadata

- **Session**: 75dd95
- **Status**: COMPLETE (unverified: that David has seen the report on inner life, which rests on the session's word)
- **Blocker**: N/A
- **Blocker Category**: N/A
- **Estimated Remaining**: N/A for this session's goals. The plan goes on at Phase 19.
- **Rollback Safety**: safe to revert
- **Commits**: none before this write — this write is staged by the next commit (rule 18); its hash is in `git log -- docs/context/session-20261229-2303-every-actor-remembers.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: Phases 6 to 9, the report on talking, and David's go-ahead for Phase 18
- **Prerequisites discovered**: None

## Architectural Decisions

- No ADR was written or changed.
- When built, R38 and R39 would change ADR-310 D3, and R39 would also change ADR-141. R40 adds to the goal steps in ADR-310 D8, R41 adds to ADR-145's amendment, and R42 adds to ADR-310 D9. R43 has the author make happen the acts that ADR-318 D7 expected the platform to detect.

## Mutation Audit

- Files with state-changing logic modified: none
- Tests verify actual state mutations (not just events): N/A

## Test Coverage Delta

- No test changes this session. The three probe stories are evidence for the report, not package tests.

---

**Progressive update**: checkpoint 2026-12-30 03:40 — Phase 18 done, R38 to R44 recorded, and the checks run again
**Progressive update**: session completed 2026-12-30 03:44 — final status, the two questions waiting on David, and the checks run once more

## Activity Log (auto-captured)
```
[05:03:42] BUILD: Build passed — npx tsc --noEmit 2>&1 | tail -20; echo "---"; grep -hE "BUILD:" docs/context/ses
[05:06:06] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/il-goals/il-goals.play
[05:06:06] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/il-goals/il-goals.story
[05:06:06] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/il-goals/il-goals.tests/3ri129n3.json
[05:06:06] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/il-goals/il-goals.tests/manifest.json
[05:06:06] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/il-minds/il-minds.play
[05:06:06] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/il-minds/il-minds.story
[05:06:06] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/il-minds/il-minds.tests/3ri129n3.json
[05:06:06] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/il-minds/il-minds.tests/manifest.json
[05:06:06] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/il-secrets/il-secrets.play
[05:06:06] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/il-secrets/il-secrets.story
[05:06:06] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/il-secrets/il-secrets.tests/3ri129n3.json
[05:06:06] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/il-secrets/il-secrets.tests/manifest.json
[05:08:07] EDIT: File changed via Bash — docs/work/chord-elegance/examination/areas/inner-life.md
[05:08:36] EDIT: File changed via Bash — docs/work/chord-elegance/examination/rulings.md
[09:39:32] EDIT: File changed via Bash — docs/work/chord-elegance/examination/feature-ledger.md
[09:39:39] EDIT: File changed via Bash — docs/work/chord-elegance/plan.md
[09:40:44] EDIT: File changed via Bash — docs/context/session-20261229-2303-every-actor-remembers.md
[09:44:35] EDIT: File written — .commit-files
[09:44:35] EDIT: File written — .commit-msg
[09:44:39] GIT: Git operation — bash /Users/david/.claude/scripts/git-commit.sh --push
```
