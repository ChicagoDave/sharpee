# Session Summary: 2026-12-29 (CST) - every-actor-remembers

## Goals
- Review everything built and planned for memory (ADR-418), the Chord syntax above all, and make it smaller if it is too large. David: "I'm a little concerned we've overcooked it".
- Record the smaller design in the ADR, the listing and the plan, and start Phase 5.

## Phase Context
- **Plan**: `docs/work/every-actor-remembers/plan.md`, build ADR-418 (11 phases). Phases 1 to 4 are DONE.
- **Phase executed**: none. Phase 5, "The memory record becomes the smaller one" (Large), is CURRENT and has no code yet.
- **Tool calls used**: 70 / 400
- **Phase outcome**: not started. This session reworked the plan before it.

## Completed

### The review
- The design approved on 2026-12-28 would add 27 forms to Chord, plus four forms for spans of turns. Memory quality was said twice, by a word (`fading`) and by a number of turns. Most of the record's complexity served one statement, the block over a span of turns.
- An earlier design for the old Phase 5 ("visited" becoming `been-in` and `arrived`) was shown to David before he paused the work. It is replaced.
- Small stories run on the existing bundle showed that REMEMBER needs no syntax of its own for its text (evidence: run again for this write, 2026-12-29 02:20, exit 0 each):
  - `on Ann smelling` on the key prints only the clause's text, in place of the standard line.
  - `on the player examining while not the player has the brass key` does the same when the condition holds.
  - `after the player smelling` prints the standard line and then the clause's text.
  - `make Ann know the slate-fall, witnessed` compiles and works, and a later `while the player knows the slate-fall` reads it.
- Two limits showed in the same runs. A thing cannot have two `on` clauses for one action, even with different `while` conditions (`analysis.duplicate-clause`); the listing uses one clause with `phrase … when` lines. A thing's own `on` clause for an action the story defines is refused (`analysis.story-action-on-clause`), so A6 depends on `remembering` being a standard action.

### The records
- **ADR-418, Amendment 1** (A1 to A9), ACCEPTED. A8 lists what is given up. The Summary line is rewritten and `INDEX.md` rebuilt (evidence: `adr-index.sh --check`, 02:20, exit 0).
- **`listing.md`, section 4**: the approved listing. Sections 2 and 3 stay as a record of the earlier design.
- **`plan.md`**: Phases 5 to 8 replaced, Phases 9 to 11 corrected, still 11 phases. A new section says which rulings and readings no longer apply.
- This write added evidence marks to the Demonstrated lines of Phases 1 to 4, which had none.

## Key Decisions

### 1. A smaller memory design ([ADR-418](../architecture/adrs/adr-418-every-actor-remembers-what-it-perceives.md), Amendment 1)
David: "yes, approve Amendment 1 and the listing". Chord gets ten rows of forms: the lines `remembers for <n> turns` and `remembers <subject>`, five `make` statements, the conditions `remembers`, `has seen` and `has examined`, and `must be remembered`. Memory is lasting when nothing is said.

### 2. The wording, chosen by David
- He set aside `set Ann's memory to off` and asked for the length to be part of a `make` statement. He picked `make Ann remember for 5 turns`.
- He set aside `memory: 12 turns` and `memory: lasting`. A person `remembers for 12 turns`, and there is no default for the whole story.

### 3. What is given up (A8)
The memory dimension with `fading` and `fleeting`, a story-wide length, blocking or erasing past turns, named moments, feelings on memories, memories of story events, and `has heard`, `has smelled` and `has touched`. Each can be added when a story needs it.

### 4. Go for Phase 5
David: "yes to all, commit the docs and start Phase 5". This approves the reworked plan, the commit, and deleting `packages/world-model/src/traits/memory/stretches.ts`. The file is still there.

## Next Phase
- **Phase 5**: "The memory record becomes the smaller one": the trait, `MemoryBehavior` and `RecallBehavior` change to A3 to A5, the memory dimension is taken out, and the turn's memory step stops noting story events.
- **Tier**: Large (400 tool-call budget)
- **Entry state**: met. Phases 2 to 4 are DONE and David has given the go and approved the deletion. Phases 5 to 8 are taken in order.

## Open Items

### Short Term
- 1003: ADR-418 (memory): settle three points before its build is planned. Amendment 1 changes the answer to its first point: REMEMBER has no `events` slice. Phase 10 answers and closes it.
- 1012: stdlib: StandardWitnessSystem is an unused second answer to who perceives an event. The code went in Phase 3.
- 1059: "You can't see any it here.": a story command quotes a pronoun back as a noun
- 1060: devkit: the basic-story fixture does not typecheck, and no test in the usual runs compiles or plays it

### Long Term
- 1058: A dead character who goes on acting, as a ghost or spirit, has no representation

## Files Modified

**Documents** (4 files):
- `docs/architecture/adrs/adr-418-every-actor-remembers-what-it-perceives.md` - Amendment 1, Summary and Status lines
- `docs/architecture/adrs/INDEX.md` - rebuilt
- `docs/work/every-actor-remembers/listing.md` - section 4
- `docs/work/every-actor-remembers/plan.md` - Phases 5 to 11, the section on what the amendment changes, evidence marks

## Notes

**Session duration**: about 25 minutes so far

**Approach**: review first, probe the existing language, settle the wording with David, then write the records. No code changed.

**Out of date in the documents, not corrected here**: ADR-418's Status line still says "Nothing is built", though Phases 1 to 4 are. In `plan.md`, readings R10 and R14 name phases by their old numbers: REMEMBER is now Phase 7 (R14 says 6) and the Chord word is Phase 8 (R10 says 7).

---

## Session Metadata

- **Session**: c44aec
- **Status**: IN-FLIGHT
- **Blocker** (if any): N/A
- **Blocker Category**: N/A
- **Estimated Remaining** (if incomplete): N/A
- **Rollback Safety**: safe to revert
- **Commits**: none before this write — this write is staged by the next commit (rule 18); its hash is in `git log -- docs/context/session-20261229-0156-every-actor-remembers.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: the bundle from Phase 4 (built 01:44) for the probes
- **Prerequisites discovered**: None

## Architectural Decisions

- ADR-418, Amendment 1: a smaller memory record and ten rows of Chord forms, replacing D4 to D10, D13 to D17 and parts of D20
- Pattern applied: a clause on a thing replaces a standard action's text, so REMEMBER uses it too

## Mutation Audit

- Files with state-changing logic modified: none
- Tests verify actual state mutations (not just events): N/A

## Test Coverage Delta

No test changes this session, and no suite or build was run. The approved listing, with its NEW lines taken out and `fetch` asking for `visible`, compiles and plays with no diagnostic (evidence: `take slate`, `d`, `examine key`, `u` on `dist/cli/sharpee.js`, 02:20, exit 0; the probe was compared with section 4 and differs only by the `visible` line).

---

**Progressive update**: checkpoint 2026-12-29 02:21 — the memory design made smaller at David's word, ADR-418 amended, the listing and plan reworked, and Phase 5 about to start
