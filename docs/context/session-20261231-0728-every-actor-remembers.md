# Session Summary: 2026-12-31 - every-actor-remembers (started 07:28 CST)

## Goals
- Phase 28 of the `chord-elegance` plan: David's ruling on each change of the reduced syntax and on each fault, issues for the faults he says to file, and a note for the paused memory plan.

## Phase Context
- **Plan**: `docs/work/archive/chord-elegance/plan.md`: examine Chord's syntax form by form and end in a proposed reduced syntax that keeps nearly every feature. Plan Status is DONE, and the plan is archived.
- **Phase executed**: Phase 28, "David's rulings, issues for what he says to file, and the pointer handed back" (Medium). DONE.
- **Tool calls used**: 126 at this write. The phase's budget was 250.
- **Phase outcome**: Completed under budget
- **Out-of-scope changes** (the script's output, with the paths as they were before the archive):
  - out of scope: docs/architecture/adrs/INDEX.md
  - out of scope: docs/architecture/adrs/adr-423-the-reduced-chord-syntax.md
  - out of scope: docs/architecture/adrs/adr-424-clocks-requests-and-voices.md
  - out of scope: docs/work/chord-elegance/synthesis/known-gaps.md
  - out of scope: the ADR files 141, 145, 239, 242, 310, 318, 320, 325, 327, 360, 366, 368, 369, 372, 374, 394 and 409, one line each in the script's output

## Completed

### The reduced syntax
- David approved all 39 changes for building, in seven groups (R85 to R91). Nothing is built.
- **ADR-423, the reduced Chord syntax, is ACCEPTED** (R92, R94 to R98). It was reviewed twice and its questions were put to David. The first review reported "22 of 22", which claimed more than had been read. A second, full review found errors, and they were fixed [the account of the reviews is reported by session, unverified].
- 17 older ADRs have a note saying which part ADR-423 replaces.
- **ADR-424, clocks, requests to a person, and talking to somebody elsewhere, is a DRAFT** with five open questions, Q-1 to Q-5 (R93). David chose to leave its interview for later.

### The faults
- All 284 have a ruling (R99 to R105), listed in `findings.md` under "Phase 28: the ruling on each fault".
- 39 issues were filed, #1064 to #1102. The last 11, #1092 to #1102, hold 155 faults by subject, each with a checklist.
- Other faults were added to existing issues by comment, or marked as covered by ADR-423, already filed, or dropped. #675 was closed as not planned, with David's ruling.
- #1064 comes from David's own point: an author should be able to let a person or the player take things from somebody else, or let the holder refuse properly.
- All 534 closed issues were searched against the 213 faults marked new. Three old faults are there again or were closed without covering the case (4, 76, 122), and 14 were mended in one place and are still in another. The search and its limits are in `synthesis/known-gaps.md`, "Closed issues".
- Faults 218, 42 and 9, and how an open inventory behaves, were played again in scratch stories [reported by session, unverified]. Fault 42 is still there (R104).

### The note for the memory plan
- `for-every-actor-remembers.md` gives what the examination found about memory and what has been decided since. Its items 3, 8 and 11 touch the pages of Phase 11. A line under the memory plan's header points to its archive path.

### The plan archived, and the pointer handed back
- `plan-archive.sh chord-elegance` moved the directory to `docs/work/archive/chord-elegance/`.
- `docs/context/.current-plan` names `docs/work/every-actor-remembers/plan.md` again, and that plan's `**Superseded by**` line is removed.
- ADR-423 and ADR-424 cite the archive path.
- One path line was changed in each of four archived tools, `lib.mjs`, `forms.mjs`, `matrix.mjs` and `ledger.mjs`, so that they find their files from the archive.
- The archived documents were left as they are. They still cite `docs/work/chord-elegance/` paths, which no longer exist, so the citation checker reports problems in them (see the checks after the move).

### Checks before the move
Run by the summary writer at 20:20 to 20:21 CST, before the plan was archived:
- `faults.mjs --report` on the report: 284 faults, 653 entries placed, 0 problems.
- `evidence.mjs` on the report: 0 problems.
- `node --test` on the plan's tools: 140 pass, 0 fail.
- `adr-index.sh --check`: exit 0.
- A count of the report: 39 changes marked approved for building, 284 faults with one ruling each, and all 56 issue numbers in the table exist on GitHub.
- #1064 to #1102 are all open, and #675 is closed.

### Checks after the move
Run by the summary writer from the archive at 20:27 CST, after the four path lines were changed:
- `node --test` on the plan's tools: 136 of 140 pass and **4 fail**. All four are in `evidence.test.mjs`, the tests of the citation checker. The document they read, `tools/fixtures/examination/evidence.md`, cites a story at its old path.
- `evidence.mjs` on `findings.md`: **3 problems**, at lines 284, 295 and 301. Each cites `fd-worst.story` at its old path.
- `faults.mjs --report` on `findings.md`: 284 faults, 653 entries placed, 0 problems.
- `adr-index.sh --check`: exit 0.

## Key Decisions

### 1. ADR-423 is accepted, with additions from the interview
- Only the author changes a person's feelings. The platform stops moving them when something is given or taken (R94).
- An author has three ways to let the world and its people change a feeling: a feeling with a `while`, an `after seeing` clause, and an influence (R95, D12).
- A clause on asking or telling must say what it is about. The bare form is refused (R97).

### 2. The code behind `define profile`, `protects` and `honor` stays
The three forms leave Chord. Claude had recommended deleting the code because no story uses it. David: "just because we never used something doesn't mean it doesn't hold value. The goal is alignment and elegance, not reduction at all cost". Finishing the three features is a later set of work (R96).

### 3. Existing code is no concern in these decisions
David said so during the rulings [reported by session, unverified].

## Next Phase
- **The `chord-elegance` plan**: complete, all phases done, archived.
- **Phase 11 of `docs/work/every-actor-remembers/plan.md`**: "Language phase for the memory documentation, the REMEMBER texts, the Chord diagnostics and the release note entries". CURRENT since 2026-12-29, and the last phase of that plan.
- **Tier**: Medium (250 tool-call budget)
- **Entry state**: every other phase of that plan is DONE. Read `docs/work/archive/chord-elegance/for-every-actor-remembers.md` first. The phase starts with the `language-verification` agent, which is given the list of files and nothing else.

## Open Items

### Waiting on David
- Whether to take the Claude co-author line off b0da2b65a and 8c840f757. Carried over.
- 1063: map-editor: tsconfig.json fails under TypeScript 7 with TS5102 (baseUrl removed) and TS5090 (non-relative path). Carried over, and outside both plans.

### Short Term
- The plan that builds ADR-423 is not written, and it needs David's approval. Before the build starts, the draft grammar needs the three forms of D12 and has to refuse the bare clause on asking. The plan also has to show that the faults marked "covered by ADR-423" are gone.
- Points that the filed issues leave undecided:
  - 1072: Chord: an on clause loses its words when the platform refuses the act. Undecided: which comes first, the author's clause or the platform's refusal.
  - 1081: Chord: unlisted on a person or a loose thing does nothing. Undecided: what `unlisted` should do there.
  - 1086: The default line for walking into the dark is the grue joke. Undecided: the new wording.
  - 1090: Chord: a gesture is printed above the words, and chosen after the change. Undecided: where the gesture goes.

### Long Term
- The interview on ADR-424's five questions.
- Finishing `profile`, `protects` and `honor` (R96).

## Files Modified

**ADRs** (20 files, `docs/architecture/adrs/`):
- `adr-423-the-reduced-chord-syntax.md` (new) - accepted
- `adr-424-clocks-requests-and-voices.md` (new) - draft
- ADRs 141, 145, 239, 242, 310, 318, 320, 325, 327, 360, 366, 368, 369, 372, 374, 394 and 409 - the note on what is replaced
- `INDEX.md` - rebuilt

**The examination** (`docs/work/archive/chord-elegance/`; the whole directory was moved there, and these 9 files were also written or changed):
- `findings.md` - the rulings on the changes and the faults
- `examination/rulings.md` - R85 to R105
- `synthesis/known-gaps.md` - the search of the closed issues
- `for-every-actor-remembers.md` (new) - the note for the memory plan
- `plan.md` - Phase 28 and the plan DONE
- `tools/lib.mjs`, `tools/forms.mjs`, `tools/matrix.mjs`, `tools/ledger.mjs` - one path line each

**The memory plan** (2 files):
- `docs/work/every-actor-remembers/plan.md` - the line that points to the note, and the `**Superseded by**` line removed
- `docs/context/.current-plan` - names this plan again

## Notes

**Session duration**: 07:28 to 20:27 CST, with a gap of about ten hours between 08:28 and 18:46 in the event log.

**Approach**: the changes and the faults were put to David in groups, each with a recommendation, and each answer was recorded before the next group.

- Open items without a number have no issue. Nothing was filed for them by the summary writer, because David was deciding in this phase what gets filed.
- `docs/context/session-20261231-0600-every-actor-remembers.md` is also modified in the working tree. It belongs to session 156de7, and the change is its automatic activity log.
- A memory was saved outside the repository: unused code is not for that reason worthless.

---

## Session Metadata

- **Session**: 7a10ea
- **Status**: COMPLETE (unverified: the account of the ADR-423 reviews, the scratch-story replays of faults 218, 42 and 9 and the open inventory, and David's remark that existing code is no concern)
- **Blocker** (if any): N/A
- **Blocker Category**: N/A
- **Estimated Remaining** (if incomplete): N/A
- **Rollback Safety**: safe to revert. The issues filed on GitHub and the closing of #675 would stay.
- **Commits**: none before this write — this write is staged by the next commit (rule 18); its hash is in `git log -- docs/context/session-20261231-0728-every-actor-remembers.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: Phase 27 was DONE, and David answered every group.
- **Prerequisites discovered**: None

## Architectural Decisions

- ADR-423: Chord's syntax changes in 39 places, so that an author has less to write and remember. Accepted, not built.
- ADR-424: a clock, requests to a person, and talking at a distance. Draft.

## Mutation Audit

- Files with state-changing logic modified: none. Nothing in `packages/` was changed.
- Tests verify actual state mutations (not just events): N/A

## Test Coverage Delta

- No test changes this session. The plan's tools: 140 of 140 passed before the move (`node --test`, 20:21 CST), and 136 of 140 pass from the archive, with 4 failing (`node --test`, 20:27 CST).
- Known untested areas: the citation checker's four failing tests are not fixed.

---

**Progressive update**: checkpoint 2026-12-31 20:21 — Phase 28 and the plan closed: all changes and faults ruled on, ADR-423 accepted, ADR-424 drafted, 39 issues filed

**Progressive update**: session completed 2026-12-31 20:27 — the plan archived, the pointer back on the memory plan at Phase 11, paths repointed in the two ADRs and four tools, and the checks run again from the archive with 4 tests failing
