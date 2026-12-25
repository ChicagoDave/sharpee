# Session Summary: 2026-12-24 - hearing-is-authored (started 20:19 CST)

## Goals
- Finish the ADR-401 plan: Phase 6 (the regression floor), Phase 7 (the documentation and the records) and Phase 8 (the language phase).

## Phase Context
- **Plan**: Build ADR-401, hearing is authored (`docs/work/archive/hearing-is-authored/plan.md`). Plan Status is DONE. The plan and its censuses are archived, and `docs/context/.current-plan` is released; its deletion is part of the coming commit.
- **Phases executed**: Phase 6, "The regression floor and the Dungeo census"; Phase 7, "The documentation and the records move with the landing"; Phase 8, "Language phase for the hearing documentation, the heard lines and the new Chord diagnostics" (all Medium)
- **Tool calls used**: 146 when the state file was read for this write, for the whole session. Each phase's budget is 250.
- **Phase outcome**: All three completed under budget
- **Proposal items**: none. Nothing in the plan's directory cites a `P-n` id, and no proposal names this plan or ADR-401.

## Completed

### Phase 6: the regression floor
- Every suite matches its baseline, and no Dungeo line moved. The figures are under Test Coverage Delta.
- The results are in `census-floor.md` in the plan's directory. David accepted it ("yes, accept the census"), and nothing was re-recorded.

### Phase 7: the documentation and the records
- `docs/core-concepts/README.md` has a new section, "Hearing", and its Perception and Systems sections are brought up to date.
- The Chord guide and reference pages for sound, exits, conditions, `use`, listening and smelling, the senses traits and the traits table now teach authored hearing: `audible`, `acute-hearing`, `can hear`, `use action-sounds`, and hearing a spoken line.
- ADR-401 is IMPLEMENTED, and the index is rebuilt. ADR-172, 374, 379, 400, 401 and 402 have dated changes.
- The IDE's Docs tab is rebuilt. The rebuild also brought in four pages that ADR-400's landing had changed.
- Issues 751, 753 and 1009 have comments saying how each was answered.

### Phase 8: the language phase
- `language-verification` read the eleven files twice. It reported three sentences in the plan's own lines. Two were rewritten after the first reading.
- David ruled on the third, on the sound page, by supplying its replacement: "Sounds are only described by events the author defines." It is in the page word for word.
- The other 64 findings of the second reading are in text this plan did not write. They were listed for David and left unchanged.

### After the last phase
- The plan was archived with `plan-archive.sh`, and the plan's path in ADR-172, 374, 400 and 401 was changed to the archived one.
- The Demonstrated lines of Phases 2, 6, 7 and 8 were marked with the evidence for them. Phase 2's tests were run again for this, at 21:20 CST: 26 and 14 passed.

## Key Decisions

### 1. The Dungeo census is accepted
No line moved, so nothing was re-recorded.

### 2. David's sentence opens "Hearing what someone does" on the sound page
It replaces "Taking a thing, opening a door and walking away make no sound unless the story asks for it."

## Next Phase
Plan complete: all eight phases are DONE. Two things wait for David: his ruling on issue 1025, which Claude recommended he give before the merge and he has not answered, and then the merge to main. The plan's Q1 A says the branch is merged once, after the last phase, when he says so.

## Open Items

### Short Term
- 751: No played turn covers a sound heard from another room: heard from afar: is pinned only by a registration test (answered on the branch; close when it merges)
- 753: Decide in ADR-401's plan whether a sound's heard: and heard from afar: lines stay keyed by clarity tier (answered on the branch; close when it merges)
- 1009: stdlib: ScopeResolver's canSmell and canHear, and the smelling and listening actions, keep their own room rules (done on the branch; commit `1b1483f7e` says "closes #1009")
- 1025: ADR-401 Phase 4: rule on four calls Claude made (waits for David; recommended before the merge)
- 1015: after hearing <phrase-key> stays silent for lines said outside a modeled conversation (cases 1 and 2 remain)
- 1022: chord: an exit through a door cannot take `while`: the condition is read as part of the door's name
- 1023: `play sound` is always normal, so a loud thing in a closed container is not heard when it plays a sound, though `can hear` says it is
- 1024: Attacking with a weapon picked up on the way loses the "first taking" line
- 1026: character: a goal's say is lost, and the goal still advances, when something else seats either person earlier in the turn
- 1027: character: a line said by someone who is in no room makes no sound, and probably prints to the player
- 1028: character: a goal's say has its speaker param only when it is said outside a conversation
- No issue filed, as instructed: a comment in `packages/lang-en-us/src/action-sound-messages.ts` (line 9), and the generated `packages/sharpee/docs/genai-api/lang.md` (line 3021), still give the old path `docs/work/hearing-is-authored/heard-lines-draft.md`. They were left because they are under `packages/`, where a change is discussed with David first.

### Long Term
- 1008: character: the tick decides who is together by comparing locations, not by asking the perception service
- 1013: engine: the prose handler for heard sounds decides for itself whether the player was the listener

## Files Modified

**Platform documentation** (1 file):
- `docs/core-concepts/README.md` - the "Hearing" section

**Website pages** (7 files), under `website/src/app/chord/`:
- `guide/world/sound-music-and-images/content.mdx` - hearing from another room, `can hear`, action sounds, hearing speech
- `guide/world/exits-and-blocked-exits/content.mdx` - `, audible`
- `guide/behavior/conditions/content.mdx` - `can hear`
- `guide/vocabulary/use/content.mdx` - `use action-sounds`
- `stdlib/senses/listening-and-smelling/content.mdx` - what LISTEN hears
- `stdlib/senses/traits/content.mdx` - `acute-hearing`
- `stdlib/traits/content.mdx` - the table said `listener` has no Chord word

**Decision records** (7 files), in `docs/architecture/adrs/`:
- `adr-172-…`, `adr-374-…`, `adr-379-…`, `adr-400-…`, `adr-401-…`, `adr-402-…` and `INDEX.md`

**Plan** (5 files moved to `docs/work/archive/hearing-is-authored/`): `plan.md`, `census-floor.md` (new), `census-hearing.md`, `heard-lines-draft.md` and `speech-census.md`; and `docs/context/.current-plan`, deleted

**Generated** (14 files):
- `website/public/chord.ebnf` and `website/public/search-index.json`, written by the website build
- `tools/ide/PaneHost/Resources/docs-tab/`: `docs-index.json` and 11 pages

`docs/context/session-20261224-1952-hearing-is-authored.md` also differs from the last commit. It belongs to session bf09ff, and its change was already there when this session's first check of the tree ran.

## Notes

**Session duration**: about 1 hour

**Approach**: Both Dungeo bundles, one built at the branch point `46676d316` and one at `cca7710bf`, played the same transcripts, and the outputs were compared with times and generated ids masked.

- The branch's first set of Dungeo runs was thrown out. Turbo rewrote `stories/dungeo/dist` while they were reading it, and one more unit test failed. The repeat, made after turbo finished, is the set that counts.
- PaneHost.Tests ran on a toolchain staged on 2026-12-18, before this branch began. It shows that the app still passes, and says little about this branch's platform code. It also ran before the Docs tab was rebuilt.
- All 74 turbo tasks came from cache, so no package test ran again in Phase 6.
- The sound page's new examples were played on the real engine in a temporary test, `packages/story-loader/tests/tmp-phase7-docs.test.ts`, since removed. The session's file list still names it. No file under `packages/` differs from the last commit.
- On the sound page, David's sentence says sounds are described only by events the author defines. The same section ends by saying the platform supplies the action-sound lines.
- The run output is in a temporary folder, `/private/tmp/claude-501/s/702511471597/scratchpad`, which a reboot can clear.

---

## Session Metadata

- **Session**: 7e5e73
- **Status**: COMPLETE
- **Blocker**: N/A
- **Blocker Category**: N/A
- **Estimated Remaining**: N/A
- **Rollback Safety**: safe to revert
- **Commits**: none before this write — this write is staged by the next commit (rule 18); its hash is in `git log -- docs/context/session-20261224-2019-hearing-is-authored.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: Phases 1 to 5 DONE, the bundle built at 19:56 CST, and David's rulings on the census and on the reported sentence
- **Prerequisites discovered**: None

## Architectural Decisions

- ADR-401: marked IMPLEMENTED. No new ADR was written.
- ADR-172, 374, 379, 400 and 402: dated changes say where ADR-401 replaces or extends them.

## Mutation Audit

- Files with state-changing logic modified: none
- Tests verify actual state mutations (not just events): N/A

## Test Coverage Delta

- Tests added: 0. This session changed no test that remains in the repository.
- Floors, from saved output, 20:26 to 20:34 CST, each the same as its baseline: `turbo run test:ci` 74 of 74 tasks (all cached); `pnpm test:scripts` 195 passed; testing-surface 386 passed; PaneHost.Tests 1349 of 1349; the six test stories with trees and the four `./repokit` checks, exit 0 each.
- Dungeo, from saved output, 20:27 CST: the walkthrough chain has 949 passed. The unit transcripts at seed 42 have 1715 passed, 10 failed, 10 expected failures, 2 skipped and 2 transcript errors, the same on both bundles. The summary writer ran the comparison script again, at the checkpoint and for this write: all five outputs have 0 differing lines after masking.
- Docs spelling, fold and example tests on the final text: 361 passed (saved output, 21:14:29 CST).
- Website build on the final text: exit 0 (saved output, 21:14:33 CST).
- Docs tab tests: 58 passed, run by the summary writer at 21:15:29 CST, after the last rebuild at 21:14:29.
- Known untested areas: Dungeo lines on paths that neither the walkthroughs nor the unit transcripts play, and issues 1026, 1027 and 1028

---

**Progressive update**: checkpoint 2026-12-24 21:16 — Phases 6, 7 and 8 are done and the plan is complete; the merge to main is David's decision.
**Progressive update**: session completed 2026-12-24 21:20 — The plan is archived, the ADRs point to its new place, and issue 1025 and the merge wait for David.

## Activity Log (auto-captured)
```
[02:25:28] TEST: Tests failed — 35 passed 949 passed 5 passed 1715 passed 10 failed 5 passed 1714 passed 11 failed 35 passed 949 passed
[02:27:34] TEST: Tests failed — 1715 passed 10 failed 1714 passed 11 failed
[02:34:37] EDIT: File changed via Bash — docs/work/hearing-is-authored/census-floor.md
[02:36:08] EDIT: File changed via Bash — docs/work/hearing-is-authored/plan.md
[02:38:15] EDIT: File changed via Bash — docs/core-concepts/README.md
[02:38:15] EDIT: File changed via Bash — website/src/app/chord/guide/behavior/conditions/content.mdx
[02:38:15] EDIT: File changed via Bash — website/src/app/chord/guide/vocabulary/use/content.mdx
[02:38:15] EDIT: File changed via Bash — website/src/app/chord/guide/world/exits-and-blocked-exits/content.mdx
[02:38:15] EDIT: File changed via Bash — website/src/app/chord/guide/world/sound-music-and-images/content.mdx
[02:38:15] EDIT: File changed via Bash — website/src/app/chord/stdlib/senses/listening-and-smelling/content.mdx
[02:38:15] EDIT: File changed via Bash — website/src/app/chord/stdlib/senses/traits/content.mdx
[02:38:15] EDIT: File changed via Bash — website/src/app/chord/stdlib/traits/content.mdx
[02:39:00] TEST: Tests passed — 4 passed 370 passed
[02:39:00] EDIT: File changed via Bash — docs/architecture/adrs/INDEX.md
[02:39:00] EDIT: File changed via Bash — docs/architecture/adrs/adr-172-spatial-sound-propagation.md
[02:39:00] EDIT: File changed via Bash — docs/architecture/adrs/adr-374-backdrop-night-vision-listener.md
[02:39:00] EDIT: File changed via Bash — docs/architecture/adrs/adr-379-systems-are-domain-services.md
[02:39:00] EDIT: File changed via Bash — docs/architecture/adrs/adr-400-perception-runs-for-every-actor.md
[02:39:00] EDIT: File changed via Bash — docs/architecture/adrs/adr-401-hearing-is-authored.md
[02:39:00] EDIT: File changed via Bash — docs/architecture/adrs/adr-402-a-sound-says-only-what-its-author-wrote.md
[02:39:00] EDIT: File changed via Bash — packages/story-loader/tests/tmp-phase7-docs.test.ts
[02:39:00] EDIT: File changed via Bash — website/public/chord.ebnf
[02:39:00] EDIT: File changed via Bash — website/public/search-index.json
[02:39:09] TEST: Tests ran (status unverified) — cd /Users/david/repos/sharpee; rm packages/story-loader/tests/tmp-phase7-docs.te
[02:39:09] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/docs-index.json
[02:39:09] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__behavior__conditions.html
[02:39:09] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__behavior__the-statements.html
[02:39:09] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__characters-and-conversation__feelings-and-knowledge.html
[02:39:09] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__characters-and-conversation__goals.html
[02:39:09] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__characters-and-conversation__influence-and-face-acts.html
[02:39:09] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__vocabulary__use.html
[02:39:09] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__world__exits-and-blocked-exits.html
[02:39:09] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__world__sound-music-and-images.html
[02:39:09] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__stdlib__senses__listening-and-smelling.html
[02:39:09] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__stdlib__senses__traits.html
[02:39:09] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__stdlib__traits.html
[03:01:58] TEST: Tests passed — 3 passed 361 passed
[03:14:53] TEST: Tests failed — 10 failing
[03:15:29] TEST: Tests passed — 3 passed 58 passed
[03:15:59] EDIT: File written — docs/context/session-20261224-2019-hearing-is-authored.md
[03:15:59] EDIT: File changed via Bash — docs/context/session-20261224-2019-hearing-is-authored.md
[03:18:13] EDIT: File changed via Bash — docs/context/.current-plan
[03:18:13] EDIT: File changed via Bash — docs/work/archive/hearing-is-authored/census-floor.md
[03:18:13] EDIT: File changed via Bash — docs/work/archive/hearing-is-authored/census-hearing.md
[03:18:13] EDIT: File changed via Bash — docs/work/archive/hearing-is-authored/heard-lines-draft.md
[03:18:13] EDIT: File changed via Bash — docs/work/archive/hearing-is-authored/plan.md
[03:18:13] EDIT: File changed via Bash — docs/work/archive/hearing-is-authored/speech-census.md
[03:18:13] EDIT: File changed via Bash — docs/work/hearing-is-authored/census-hearing.md
[03:18:13] EDIT: File changed via Bash — docs/work/hearing-is-authored/heard-lines-draft.md
[03:18:13] EDIT: File changed via Bash — docs/work/hearing-is-authored/speech-census.md
[03:19:02] TEST: Tests failed — 35 passed 949 passed 5 passed 1715 passed 10 failed 5 passed 1714 passed 11 failed 35 passed 949 passed 1715 passed 10 failed 1714 passed 11 failed 4 passed 370 passed 3 passed 361 passed 10 failing 3 passed 58 passed
[03:21:14] TEST: Tests passed — 14 passed 156 passed
[03:21:27] GIT: Git operation — bash /Users/david/.claude/scripts/git-commit.sh --push
```
