# Session Summary: 2026-12-24 - hearing-is-authored, then main (CST)

## Goals
- Record David's ruling on issue 1025 and get the hearing work (ADR-401) merged. Done.
- Investigate issue 1026 (a goal's `say` is lost) and decide what the platform should do. In progress as ADR-421, a draft.

## Phase Context
- **Plan**: No active plan. The hearing plan is archived in `docs/work/archive/hearing-is-authored/`.
- **Tool calls used**: 97, no budget set

## Completed

### Hearing is authored (ADR-401) is on `main`
- David accepted all four points of issue 1025 as built ("accept all four"). The ruling is under D3 of ADR-401, and 1025 is closed:
  - The sound of a walk names both the departure and the arrival. A hearer who perceives either one gets no footsteps.
  - Speech that arrives without its words prints "You hear voices nearby.", at any loudness.
  - An act that comes to nothing, such as an attack that does nothing, is silent, as a refused act is.
  - An NPC that overhears a TELL learns from it one turn later than an NPC that sees it.
- PR #1029 was opened from `1ac255f8b`. The build and SonarCloud checks both passed. It was merged on 2026-12-24 at 22:27 as `e026353aa` (evidence: `gh pr view 1029`, state MERGED, both checks SUCCESS).
- Issues 751, 753 and 1009 closed with the merge.
- The checkout is on `main`. The branch `hearing-is-authored` still exists locally and on GitHub.

### SonarCloud review of the PR
- 13 new issues, all code smells and none a defect. The ones worth fixing are filed as issue 1030, including a misleading `@deprecated` tag on `sharedData`. Its changes are under `packages/`, so they need David's approval.
- The whole project has about 10,700 open Sonar issues [reported by session, unverified]. They were not reviewed.

### Issue 1026 investigated
- The problem is wider than filed. In `packages/character/src/conversation/scene-sub-step.ts`, `ensureScene` returns nothing when either person is already in another conversation, and the line is dropped. That happens to a goal's line, the line that tells of a passed fact, and a reaction's line (confirmed by reading the source).
- Four cases were reproduced on the real character tick with a temporary test, since removed [reported by session, unverified: the event log has the run at 22:28 but not its result]. The table of cases is in ADR-421's Context.
- A direct fix was proposed and withdrawn, after David said the author must be able to decide who speaks first. No code changed.
- Issue 1026 on GitHub does not yet say any of this.

### ADR-421 drafted
- `docs/architecture/adrs/adr-421-who-speaks-and-who-is-interrupted.md` is new, and `INDEX.md` is rebuilt with it.
- David answered Q-1 to Q-7 in an interview. The ADR quotes the answers and marks which parts are Claude's drafting.
- The ADR's listing, without the new words, was compiled and played with `dist/cli/sharpee.js` [reported by session, unverified].

## Key Decisions

All of these are in ADR-421, which is still DRAFT.

### 1. Everyone who is not interrupted speaks that turn, by priority
A goal's priority word is now compared between characters, with file order between equals. Reactions and conversation threads can take the same word, and count as `medium` without one.

### 2. `interrupts <person>` holds the other person's line
The line is kept, not lost. It is said when the player asks for it, or on the first later turn when the listener is there and nobody interrupts, whichever comes first. Only the speech stops: the person's other goals and a reaction's other statements still run. An interrupted telling of a fact passes no fact.

### 3. The author chooses the phrase with conditions
A `say` step can hold a list of phrases, each with a `when`, and a last one with none. The new conditions are `is interrupted` and `is asked`. A line meant for another character can become a reply to the player, said in that character's hearing. "Ask Alice about nothing" was David's description of asking someone directly, not a command to support; the commands that exist now are enough.

## Next Phase
No plan yet. The order from here: David's answer on the five review findings below, the fixes to ADR-421, the offer to accept it, then a plan.

## Open Items

### Short Term

**ADR-421's review findings.** `adr-review` gave it 14 of 22, NEEDS WORK. These are not yet in the ADR. David has been asked and has not answered. Each proposal is Claude's.

- (a) One person has two lines ready on one turn. Proposed: say only the higher-priority one. If that person is interrupted, both are held and come out one at a time.
- (b) Today a conversation suppresses a character's goals for up to four turns, which conflicts with speaking on the next free turn. Proposed: a held line ignores that pause.
- (c) What `talk to` gives when several things apply. Proposed: an open question, then the held line, then a thread, then the usual reply.
- (d) `go on` when two people hold lines. Proposed: the one with the higher priority answers.
- (e) Mistakes that should be compile errors. Proposed: interrupting yourself, the player or something that is not a person, and a `say` list with no final phrase without a condition.

Drafting fixes that need no ruling: say what changes in each package, say how stdlib's talking action reaches the held line, put the overlap-rule test result in the text, and add dated notes to ADR-310 D8 and ADR-320 D14 when it is accepted. The Acceptance section also still says that some criteria wait on a question, and none do.

**Issues**

- 1026: character: a goal's say is lost, and the goal still advances, when something else seats either person earlier in the turn
- 1030: SonarCloud on PR #1029: readability fixes, and a misleading deprecation tag on sharedData

### Long Term
- 1015: after hearing <phrase-key> stays silent for lines said outside a modeled conversation
- 1021: engine: two weak assertions in the sound propagation tests
- 1022: chord: an exit through a door cannot take `while`: the condition is read as part of the door's name
- 1023: `play sound` is always normal, so a loud thing in a closed container is not heard when it plays a sound, though `can hear` says it is
- 1024: Attacking with a weapon picked up on the way loses the "first taking" line
- 1027: character: a line said by someone who is in no room makes no sound, and probably prints to the player
- 1028: character: a goal's say has its speaker param only when it is said outside a conversation

## Files Modified

**ADRs** (3 files):
- `docs/architecture/adrs/adr-401-hearing-is-authored.md` - the ruling on issue 1025, in `1ac255f8b`
- `docs/architecture/adrs/adr-421-who-speaks-and-who-is-interrupted.md` - new draft
- `docs/architecture/adrs/INDEX.md` - rebuilt with ADR-421

## Notes

**Session duration**: about 1 hour 20 minutes so far

**Test stories**: the stories used for ADR-421 are in `/private/tmp/claude-501/s/592472229710/scratchpad/interrupt`, which a reboot can clear.

**Observed, not filed**: `website/src/app/chord/guide/world/expanses/content.mdx` line 162 teaches `phrase description while <condition>:`. On an ordinary person that form is refused with `analysis.override-gate` [reported by session, unverified]. Whether it works on an expanse was not checked.

---

## Session Metadata

- **Session**: 69ba9d
- **Status**: IN-FLIGHT
- **Blocker**: N/A
- **Blocker Category**: N/A
- **Estimated Remaining**: N/A
- **Rollback Safety**: merged to main
- **Commits**: `1ac255f8b`, and the merge `e026353aa` — this write is staged by the next commit (rule 18); its hash is in `git log -- docs/context/session-20261224-2201-hearing-is-authored.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: None
- **Prerequisites discovered**: None

## Architectural Decisions

- ADR-401: the four build points of issue 1025 stand as built
- ADR-421 (DRAFT): who speaks first, and who is interrupted

## Mutation Audit

- Files with state-changing logic modified: none
- Tests verify actual state mutations (not just events): N/A

## Test Coverage Delta

- No test changes this session, and no suite was run locally, because no code changed. The last local results are session 7e5e73's, in `docs/work/archive/hearing-is-authored/census-floor.md`.

---

**Progressive update**: checkpoint 2026-12-24 22:15 — The ruling on issue 1025 is recorded in ADR-401; the pull request is next.
**Progressive update**: checkpoint 2026-12-24 23:22 — PR #1029 is merged, issue 1026 is investigated, and ADR-421 is drafted and reviewed, with five findings waiting for David.
