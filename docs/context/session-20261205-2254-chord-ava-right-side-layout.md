# Session Summary: 2026-12-05 - chord-ava-right-side-layout (2026-12-05 22:54 CST)

This was a research session that ran beside David's main session. The main session owns branch `chord-ava-right-side-layout` and its plan; this session's work is on branch `chord-ipad-ide`, in the worktree `/Users/david/repos/sharpee-ipad`. The file is named for the branch the session started on, as the naming rule requires.

## Goals
- Research an iPad Chord IDE for elementary-school kids, starting from the September concept.
- Settle what the app looks like through mock screens, and test the proposals against the real compiler and player.

## Phase Context
- **Plan**: No active plan for this session. The `.current-plan` pointer and `docs/work/chord-ava-right-side-layout/` belong to the main session; the phase fields in this session's state file came from the hook and are not this session's work.
- **Tool calls used**: 223 (state file); no budget applies.

## Completed

### Setup
- Session start: audit skipped at David's request; project profile 4 days old, not regenerated; gate cleared; `docs/core-concepts/README.md` read.
- Created branch `chord-ipad-ide` from local main (28f6f2f3f) as a git worktree at `/Users/david/repos/sharpee-ipad`. A worktree and not a clone, because local main was two commits ahead of origin and a clone from GitHub would lack them.

### Research
- Read `docs/work/archive/ipad-concept/` (2026-09-11, eight decisions, nothing on testing), ADR-411 D3 to D7, both IDE READMEs and `IHostServices.cs`.
- Findings: every toolchain call in Chord Ava is a Node subprocess, which an iPad cannot run; `packages/chord`, `story-loader` and `branch-tester` import no Node built-in (grep over `src`, 2026-12-05, no matches); the website playground already compiles and plays a story inside an iframe with no Node (`website/src/app/playground/playground-client.tsx`).
- Recommended to David: grades 3 to 5; no Tests tab, one kept walkthrough replayed after each change; start from the September concept.

### The concept folder, on `chord-ipad-ide` (not committed yet)
- Moved `docs/work/archive/ipad-concept/` to `docs/work/ipad-concept/` (five files moved unchanged).
- Amended `README.md` (David's rulings as they came, the open choices, links to the canvas), `01-concept.md` (D2 amended), `02-architecture.md` (the 2026-12-05 checks) and `07-open-questions.md` (questions 10 to 12).
- Wrote three new files: `09-walkthrough.md` (what replaces testing, proposed), `10-pill-ids-probe.md` (pill ids tested against the compiler and player), `11-what-play-builds.md` (what Play does with each pill it cannot show, proposed).

### Mock screens (design canvas, not in the repository)
- https://claude.ai/artifact/Y2AWR2cseapkSWVsiVevGv. Page "Editor" holds twelve screens; six earlier canvas-route screens are kept on a second page, not deleted.
- First drew six canvas-route boards at David's "I want to do mocks first" (three first-open options: A example story, B blank canvas as ruled in September, C guided first story; and three walkthrough screens: keep, stopped, watch). David rejected the canvas route on seeing it.
- Then drew the editor: a new story, CREATE A ROOM tapped, typing into a pill with the keyboard up, CREATE AN ACTOR with a room picker, CREATE AN OBJECT. Template text follows `tools/ide/SharpeeIDE/Resources/story-templates/story.story.template` and `test-stories/scullery/scullery.story`.
- Added the STORY / MAP / HELP switch (CREATE buttons on their own row under it), a MAP view, CREATE A ROOM on the map, and a HELP shell with no manual text.
- Screen 9, Play with a draft still open, redrawn twice: pills shown in the played text, then read-only.
- Screens 10 to 12: changing what is written, CREATE AN ENDING, CREATE A DOOR. The ending and door are written from `test-stories/orchard/orchard.story` and `packages/chord/tests/fixtures/door-vignette.story`.
- At David's "proceed": every CREATE row shows five buttons (ROOM, ACTOR, OBJECT, DOOR, ENDING); screen 6 (MAP) redrawn as a finished small story with the door on its exit, a third room holding the key, and the ending in the Pantry. Screen 5 redrawn with no "one or many?" pill (`singular` is written and can be changed; the active pill is "where is it?"); screen 12 redrawn with the door's name on both rooms' exit lines and on its own block.

### Probes (scratchpad stories, `./sharpee compose --json` and `./sharpee play`, Sharpee 5.8.0, Chord 4.3.0, 2026-12-06)
- A letter-led pill id parses everywhere tried (0 `parse.*` once `the` precedes ids in `lockable with …` and `in …`); a bare GUID starting with a digit breaks `a thing, …`; the door and ending templates compile with 0 diagnostics; a door must be named on both rooms' exit lines. [reported by session, unverified: probe runs are not hook-logged; the outputs are written up in `10-pill-ids-probe.md`]
- A story whose open pills are names and descriptions compiles with 0 diagnostics and `./sharpee play` prints each id verbatim ("You can see a pill-2001 here."), so a player only has to draw printed ids as pills; pills standing for a thing, a place or `singular` still stop the build. [reported by session, unverified; evidence in `10-pill-ids-probe.md`]
- A story built by holding out each line with a non-text pill compiles with 0 diagnostics and plays; a player with no `starts in` compiles and then fails to load ("is not placed in the world"); the fully written five-button story plays to its ending, and a `lockable` door starts locked. [reported by session, unverified; evidence in `11-what-play-builds.md`]

## Key Decisions

Decided by David, each recorded in the concept README on `chord-ipad-ide`:

### 1. Audience: D2 amended (2026-12-05)
"this would be something a teacher might find and try in the classroom or for parents to show their kids". An adult brings it to the child; a classroom is one of the places it is used. Also in `01-concept.md`.

### 2. A text editor, not a drag canvas (2026-12-05)
"yeah we're not going that route at all. I want the editor and a top bar with CREATE A ROOM, CREATE AN ACTOR, CREATE AN OBJECT which drops the template into the editor with pill prompts for the missing pieces. We can even add a horizontal bar with instructions whichever command they clicked."

### 3. Three views, STORY / MAP / HELP (2026-12-06)
"I like it...I think we also need a 'MAP VIEW' that has the same capabilites so there are three views STORY/MAP/HELP where HELP shows a simplified manual which we'll work on once we nail down the UX". The manual text waits until the screens are settled.

### 4. An ordinary .story file with a metadata file beside it (2026-12-06)
"we can save the source as the usual .story file, but this IDE will have metadata. I would add a new file called {title}.story-metadata.json or something like that - that maps the source .story file". And: "things in .story must be syntax complete or they're held in the meta file". The file's name and contents are not settled.

### 5. Kids never type freely (2026-12-06, "yes" to "Is show-only the way you want to go?")
As first raised: "does the UX ever allow the kids to edit text or we just show it and if they want to edit it, we tell them to 'graduate' to Chord Ava." The text is shown, a child's own parts reopen as pills, Chord's words are written only by buttons; free editing means graduating to Chord Ava.

### 6. Pills in Play are read-only (2026-12-06)
Asked first: "could we have a modified player that shows the pills in the played version?" Then: "I'd force them back to STORY or MAP to edit".

Proposed by Claude, tested, not ruled:
- Pill ids in the `.story` text, letter-led, with `the` before ids that name a thing or place (David's own alternative: "the alternative is we place guids into open pills and those guids are noted in the meta file"); `10-pill-ids-probe.md`.
- Five CREATE buttons: ROOM, ACTOR, OBJECT, DOOR, ENDING.
- Play holds out each line holding a non-text pill (the whole block for an ending) and writes `singular` unasked; `11-what-play-builds.md`.
- The walkthrough in place of testing; `09-walkthrough.md`.

## Next Phase
No plan for this session. The next step is David's rulings on the proposals and open questions below.

## Open Items

### Short Term
- Sharing: held back for now ("for now the stories stay in the IDE and not sharable"), or gated by a check ("or we have a routine to measure sharability and that has to pass before the story can be shared").
- What an adult sees on first opening the app (`07-open-questions.md`).
- The age band: grades 3 to 5 is Claude's working assumption.
- The four Claude proposals above, each awaiting a ruling.

### Long Term
- The HELP manual, once the screens are settled.

## Files Modified

**Concept folder, on `chord-ipad-ide` in `/Users/david/repos/sharpee-ipad`** (12 files, uncommitted):
- `docs/work/ipad-concept/` — moved from `docs/work/archive/ipad-concept/`; five files moved unchanged (03, 04, 05, 06, 08).
- `docs/work/ipad-concept/README.md` — rulings, open choices, canvas links.
- `docs/work/ipad-concept/01-concept.md` — D2 amended.
- `docs/work/ipad-concept/02-architecture.md` — the 2026-12-05 checks.
- `docs/work/ipad-concept/07-open-questions.md` — questions 10 to 12.
- `docs/work/ipad-concept/09-walkthrough.md`, `10-pill-ids-probe.md`, `11-what-play-builds.md` — new (91, 145 and 111 lines).

**In `/Users/david/repos/sharpee`**: this summary file only.

## Notes

**Session duration**: about 2.5 hours (22:54 to 01:19 CST).

**Approach**: research the existing concept, draw mock screens for David to react to, record each ruling verbatim as it came, and probe each proposal against the real compiler and player before putting it to him.

- No repository code was changed, no tests were written and no test suite was run: documentation only.
- The hook's file list also carries the main session's files in `/Users/david/repos/sharpee` (credited by difference) and two machine-local memory files (`MEMORY.md`, `project_ipad_elementary_school_ide_idea.md`); none of them is this session's committed work.
- Open items: not filed in the issue store, at the invoker's direction; they are recorded in `docs/work/ipad-concept/README.md` and `07-open-questions.md` on `chord-ipad-ide`.

---

## Session Metadata

- **Session**: 8c9837
- **Status**: IN-FLIGHT
- **Blocker**: N/A
- **Blocker Category**: N/A
- **Estimated Remaining**: N/A
- **Rollback Safety**: safe to revert
- **Commits**: none before this write. The commit after this write holds only the `docs/work/ipad-concept/` changes, on `chord-ipad-ide` in `/Users/david/repos/sharpee-ipad`, local and not pushed. This summary file is not part of that commit; it stays uncommitted in `/Users/david/repos/sharpee` and goes in with that checkout's next commit.

## Dependency/Prerequisite Check

- **Prerequisites met**: local main at 28f6f2f3f for the worktree; Sharpee 5.8.0 and Chord 4.3.0 for the probes.
- **Prerequisites discovered**: none.

## Architectural Decisions

- None this session. The rulings above are concept decisions recorded in the concept README, not ADRs.

## Mutation Audit

- N/A: documentation and research only.

## Test Coverage Delta

- No test changes this session.

---

**Progressive update**: checkpoint 2026-12-06 01:19 — brought the hand-kept summary to checkpoint form: Status IN-FLIGHT, rulings separated from proposals and open questions, commit state stated plainly.
