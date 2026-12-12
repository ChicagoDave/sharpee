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

## Activity Log (auto-captured)
```
[04:55:09] EDIT: File written — docs/context/session-20261205-2254-chord-ava-right-side-layout.md
[05:03:19] EDIT: File changed via Bash — docs/context/session-20261205-2254-chord-ava-right-side-layout.md
[05:03:19] EDIT: File changed via Bash — docs/work/chord-ava-right-side-layout/plan-20261205-build-adr-411.md
[05:03:19] EDIT: File changed via Bash — tools/ide/PaneHost.Tests/ProjectPaneLayoutTests.cs
[05:03:19] EDIT: File changed via Bash — tools/ide/PaneHost/Shell/GroupFold.cs
[05:03:19] EDIT: File changed via Bash — tools/ide/PaneHost/Shell/ProjectPaneLayout.cs
[05:05:30] EDIT: File written — /Users/david/.claude/projects/-Users-david-repos-sharpee/memory/project_ipad_elementary_school_ide_idea.md
[05:05:32] EDIT: File edited — /Users/david/.claude/projects/-Users-david-repos-sharpee/memory/MEMORY.md
[05:05:37] EDIT: File edited — docs/context/session-20261205-2254-chord-ava-right-side-layout.md
[05:15:26] EDIT: File edited — /Users/david/repos/sharpee-ipad/docs/work/ipad-concept/README.md
[05:15:26] EDIT: File edited — /Users/david/repos/sharpee-ipad/docs/work/ipad-concept/README.md
[05:15:26] EDIT: File edited — /Users/david/repos/sharpee-ipad/docs/work/ipad-concept/README.md
[05:15:26] EDIT: File edited — /Users/david/repos/sharpee-ipad/docs/work/ipad-concept/README.md
[05:15:27] EDIT: File edited — /Users/david/repos/sharpee-ipad/docs/work/ipad-concept/01-concept.md
[05:15:27] EDIT: File edited — /Users/david/repos/sharpee-ipad/docs/work/ipad-concept/02-architecture.md
[05:15:27] EDIT: File edited — /Users/david/repos/sharpee-ipad/docs/work/ipad-concept/07-open-questions.md
[05:15:27] EDIT: File written — /Users/david/repos/sharpee-ipad/docs/work/ipad-concept/09-walkthrough.md
[05:15:37] EDIT: File edited — docs/context/session-20261205-2254-chord-ava-right-side-layout.md
[05:23:18] EDIT: File written — /private/tmp/claude-501/s/278918096837/scratchpad/ipad-canvas/project/canvas.json
[05:23:33] EDIT: File written — /private/tmp/claude-501/s/278918096837/scratchpad/ipad-canvas/project/Main.dc.html
[05:24:13] EDIT: File written — /private/tmp/claude-501/s/278918096837/scratchpad/ipad-canvas/project/FirstOpenBlank.dc.html
[05:24:51] EDIT: File written — /private/tmp/claude-501/s/278918096837/scratchpad/ipad-canvas/project/FirstOpenGuided.dc.html
[05:25:23] EDIT: File written — /private/tmp/claude-501/s/278918096837/scratchpad/ipad-canvas/project/WalkthroughKeep.dc.html
[05:26:11] EDIT: File written — /private/tmp/claude-501/s/278918096837/scratchpad/ipad-canvas/project/WalkthroughStopped.dc.html
[05:26:37] EDIT: File written — /private/tmp/claude-501/s/278918096837/scratchpad/ipad-canvas/project/WalkthroughWatch.dc.html
[05:26:57] EDIT: File edited — /private/tmp/claude-501/s/278918096837/scratchpad/ipad-canvas/project/WalkthroughStopped.dc.html
[05:27:08] EDIT: File edited — /Users/david/repos/sharpee-ipad/docs/work/ipad-concept/README.md
[05:27:08] EDIT: File edited — docs/context/session-20261205-2254-chord-ava-right-side-layout.md
[05:42:37] EDIT: File changed via Bash — .sonarcloud.properties
[05:42:37] EDIT: File changed via Bash — docs/architecture/adrs/INDEX.md
[05:42:37] EDIT: File changed via Bash — docs/architecture/adrs/adr-361-chord-syntax-is-closed-hatches-are-removed.md
[05:42:37] EDIT: File changed via Bash — docs/architecture/adrs/adr-397-never-is-removed-from-the-claims-language.md
[05:42:37] EDIT: File changed via Bash — docs/architecture/adrs/adr-411-chord-ava-right-side-layout.md
[05:42:37] EDIT: File changed via Bash — sonar-project.properties
[05:42:37] EDIT: File changed via Bash — tools/ide/PaneHost/Hosting/RepoPaths.cs
[05:42:37] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/app-icon/icon_128x128.png
[05:42:37] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/app-icon/icon_128x128@2x.png
[05:42:37] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/app-icon/icon_16x16.png
[05:42:37] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/app-icon/icon_16x16@2x.png
[05:42:37] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/app-icon/icon_256x256.png
[05:42:37] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/app-icon/icon_256x256@2x.png
[05:42:37] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/app-icon/icon_32x32.png
[05:42:37] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/app-icon/icon_32x32@2x.png
[05:42:37] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/app-icon/icon_512x512.png
[05:42:37] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/app-icon/icon_512x512@2x.png
[05:42:37] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/docs-index.json
[05:42:37] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/docs.css
[05:42:37] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/docs.js
[05:42:37] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/images/chord-writer/app-icon.png
[05:42:37] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/images/chord-writer/documentation.png
[05:42:37] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/images/chord-writer/play-themes.png
[05:42:37] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/images/chord-writer/play.png
[05:42:37] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/images/chord-writer/publish.png
[05:42:37] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/images/chord-writer/testing.png
[05:42:37] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/index.html
[05:42:37] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord-writer.html
[05:42:37] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord-writer__building-playing-and-testing.html
[05:42:37] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord-writer__publishing.html
[05:42:37] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord-writer__your-first-story.html
[05:42:37] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__cookbook.html
[05:42:37] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__cookbook__containers-and-locks.html
[05:42:37] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__cookbook__containers-and-locks__locking-and-unlocking-with-a-key.html
[05:42:37] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__cookbook__containers-and-locks__opening-with-a-tool-in-the-command.html
[05:42:37] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__cookbook__devices-and-tools.html
[05:42:37] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__cookbook__devices-and-tools__cutting.html
[05:42:37] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__cookbook__devices-and-tools__digging.html
[05:42:37] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__cookbook__devices-and-tools__switching-on-and-off.html
[05:42:37] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__cookbook__devices-and-tools__turning.html
[05:42:37] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__cookbook__manipulation.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__cookbook__manipulation__putting-and-inserting.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__cookbook__manipulation__taking-and-dropping.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__cookbook__meta.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__cookbook__movement.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__cookbook__senses.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__cookbook__senses__examining-and-searching.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__cookbook__senses__listening-and-smelling.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__cookbook__social.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__cookbook__social__asking-and-telling.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__cookbook__social__attacking.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__cookbook__social__giving-and-showing.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__cookbook__social__throwing.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__cookbook__wearing.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__behavior.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__behavior__conditions.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__behavior__on-and-after.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__behavior__refusals.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__behavior__requirements.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__behavior__the-statements.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__behavior__the-when-suffix.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__behavior__topic-tables.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__behavior__what-a-clause-can-bind.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__behavior__while-once-before-after.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__characters-and-conversation.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__characters-and-conversation__conscience.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__characters-and-conversation__continuation-prompts.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__characters-and-conversation__conversation-threads.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__characters-and-conversation__exchanges.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__characters-and-conversation__feelings-and-knowledge.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__characters-and-conversation__goals.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__characters-and-conversation__greetings.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__characters-and-conversation__influence-and-face-acts.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__characters-and-conversation__initiative.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__characters-and-conversation__manner.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__characters-and-conversation__mood.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__characters-and-conversation__personality-and-temperament.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__characters-and-conversation__principles.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__characters-and-conversation__topic-recency.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__flow.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__flow__chapters.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__flow__death.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__flow__each-blocks.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__flow__endings.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__flow__hunger.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__flow__ordinal-blocks.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__flow__scoring.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__flow__select-on-a-value.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__flow__select-with-a-strategy.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__flow__sequences.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__flow__state-machines.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__flow__timers.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__project__multi-file-stories.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__reading.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__tooling.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__tooling__claims.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__tooling__migrating-from-removed-constructs.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__tooling__reading-diagnostics.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__tooling__sharpee-compose.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__tooling__sharpee-test.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__vocabulary.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__vocabulary__comments.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__vocabulary__define-action.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__vocabulary__define-condition.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__vocabulary__define-phrase.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__vocabulary__define-phrasebook.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__vocabulary__define-phrases.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__vocabulary__define-pronouns.html
[05:42:38] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__vocabulary__define-trait.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__vocabulary__extend-action.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__vocabulary__remove-from-action.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__vocabulary__use.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__world.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__world__creating-things.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__world__doors.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__world__exits-and-blocked-exits.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__world__expanses.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__world__kinds-traits-and-settings.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__world__people.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__world__per-entity-phrase-overrides.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__world__placing-and-wearing.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__world__prose-paragraphs-and-markers.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__world__regions.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__world__sailing.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__world__scores-live-on-owners.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__world__sound-music-and-images.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__world__starting-state.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__world__states.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__world__the-first-visit-description.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__world__the-player-role.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__world__the-story-header.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__guide__world__vehicles.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__reference__grammar.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__stdlib.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__stdlib__containers.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__stdlib__containers__locking-and-unlocking.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__stdlib__containers__openable-lockable-door.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__stdlib__containers__opening-and-closing.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__stdlib__death.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__stdlib__death__deadly-exits-and-rooms.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__stdlib__death__kill-the-player.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__stdlib__death__traits.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__stdlib__devices.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__stdlib__devices__switching-on-and-off.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__stdlib__devices__traits.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__stdlib__manipulation.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__stdlib__manipulation__cutting-and-digging.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__stdlib__manipulation__giving-and-showing.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__stdlib__manipulation__lowering-and-raising.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__stdlib__manipulation__pushing-pulling-touching.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__stdlib__manipulation__putting-and-inserting.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__stdlib__manipulation__removing.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__stdlib__manipulation__taking-and-dropping.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__stdlib__manipulation__throwing.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__stdlib__manipulation__traits.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__stdlib__meta.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__stdlib__meta__information.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__stdlib__meta__saving-state.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__stdlib__meta__turns-and-undo.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__stdlib__movement.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__stdlib__movement__climbing.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__stdlib__movement__entering-and-exiting.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__stdlib__movement__going.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__stdlib__movement__traits.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__stdlib__npcs.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__stdlib__npcs__attacking-and-combat.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__stdlib__npcs__eating-and-drinking.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__stdlib__npcs__hiding.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__stdlib__npcs__talking-asking-telling.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__stdlib__npcs__traits.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__stdlib__plugins.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__stdlib__plugins__extensions.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__stdlib__plugins__npc-and-state-machine-plugins.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__stdlib__plugins__scheduler.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__stdlib__plugins__turn-plugins-and-priority.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__stdlib__reference.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__stdlib__senses.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__stdlib__senses__listening-and-smelling.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__stdlib__senses__looking-and-examining.html
[05:42:39] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__stdlib__senses__searching-and-reading.html
[05:42:40] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__stdlib__senses__traits.html
[05:42:40] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__stdlib__traits.html
[05:42:40] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__stdlib__traits__structural-traits.html
[05:42:40] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__stdlib__wearing.html
[05:42:40] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__stdlib__wearing__traits.html
[05:42:40] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/chord__stdlib__wearing__wearing-and-taking-off.html
[05:42:40] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/learn__fernhill.html
[05:42:40] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/learn__fernhill__browser.html
[05:42:40] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/learn__fernhill__endings.html
[05:42:40] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/learn__fernhill__people.html
[05:42:40] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/learn__fernhill__state.html
[05:42:40] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/learn__fernhill__things.html
[05:42:40] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/learn__fernhill__time.html
[05:42:40] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/docs-tab/pages/learn__fernhill__world.html
[05:42:40] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/play-themes/manifest.json
[05:42:40] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/play-themes/modern-dark.css
[05:42:40] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/play-themes/paper.css
[05:42:40] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/play-themes/retro-terminal.css
[05:42:40] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/play-themes/system-6.css
[05:42:40] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/play-themes/system-6/fonts/ChicagoFLF.woff2
[05:42:40] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/play-themes/system-6/fonts/FindersKeepers.woff2
[05:42:40] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/testing-surface/surface.css
[05:42:40] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/testing-surface/surface.js
[05:42:40] EDIT: File changed via Bash — tools/ide/README.md
[05:42:40] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/Assets.xcassets/AppIcon.appiconset/icon_128x128.png
[05:42:40] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/Assets.xcassets/AppIcon.appiconset/icon_128x128@2x.png
[05:42:40] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/Assets.xcassets/AppIcon.appiconset/icon_16x16.png
[05:42:40] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/Assets.xcassets/AppIcon.appiconset/icon_16x16@2x.png
[05:42:40] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/Assets.xcassets/AppIcon.appiconset/icon_256x256.png
[05:42:40] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/Assets.xcassets/AppIcon.appiconset/icon_256x256@2x.png
[05:42:40] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/Assets.xcassets/AppIcon.appiconset/icon_32x32.png
[05:42:40] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/Assets.xcassets/AppIcon.appiconset/icon_32x32@2x.png
[05:42:40] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/Assets.xcassets/AppIcon.appiconset/icon_512x512.png
[05:42:40] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/Assets.xcassets/AppIcon.appiconset/icon_512x512@2x.png
[05:42:40] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/docs-index.json
[05:42:40] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/docs.css
[05:42:40] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/docs.js
[05:42:40] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/images/chord-writer/app-icon.png
[05:42:40] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/images/chord-writer/documentation.png
[05:42:40] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/images/chord-writer/play-themes.png
[05:42:40] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/images/chord-writer/play.png
[05:42:40] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/images/chord-writer/publish.png
[05:42:40] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/images/chord-writer/testing.png
[05:42:40] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/index.html
[05:42:40] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord-writer.html
[05:42:40] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord-writer__building-playing-and-testing.html
[05:42:40] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord-writer__publishing.html
[05:42:40] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord-writer__your-first-story.html
[05:42:40] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__cookbook.html
[05:42:40] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__cookbook__containers-and-locks.html
[05:42:40] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__cookbook__containers-and-locks__locking-and-unlocking-with-a-key.html
[05:42:40] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__cookbook__containers-and-locks__opening-with-a-tool-in-the-command.html
[05:42:40] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__cookbook__devices-and-tools.html
[05:42:40] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__cookbook__devices-and-tools__cutting.html
[05:42:40] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__cookbook__devices-and-tools__digging.html
[05:42:40] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__cookbook__devices-and-tools__switching-on-and-off.html
[05:42:40] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__cookbook__devices-and-tools__turning.html
[05:42:40] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__cookbook__manipulation.html
[05:42:40] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__cookbook__manipulation__putting-and-inserting.html
[05:42:40] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__cookbook__manipulation__taking-and-dropping.html
[05:42:40] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__cookbook__meta.html
[05:42:40] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__cookbook__movement.html
[05:42:40] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__cookbook__senses.html
[05:42:40] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__cookbook__senses__examining-and-searching.html
[05:42:40] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__cookbook__senses__listening-and-smelling.html
[05:42:40] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__cookbook__social.html
[05:42:40] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__cookbook__social__asking-and-telling.html
[05:42:40] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__cookbook__social__attacking.html
[05:42:40] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__cookbook__social__giving-and-showing.html
[05:42:40] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__cookbook__social__throwing.html
[05:42:40] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__cookbook__wearing.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__behavior.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__behavior__conditions.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__behavior__on-and-after.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__behavior__refusals.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__behavior__requirements.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__behavior__the-statements.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__behavior__the-when-suffix.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__behavior__topic-tables.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__behavior__what-a-clause-can-bind.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__behavior__while-once-before-after.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__characters-and-conversation.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__characters-and-conversation__conscience.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__characters-and-conversation__continuation-prompts.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__characters-and-conversation__conversation-threads.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__characters-and-conversation__exchanges.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__characters-and-conversation__feelings-and-knowledge.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__characters-and-conversation__goals.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__characters-and-conversation__greetings.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__characters-and-conversation__influence-and-face-acts.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__characters-and-conversation__initiative.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__characters-and-conversation__manner.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__characters-and-conversation__mood.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__characters-and-conversation__personality-and-temperament.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__characters-and-conversation__principles.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__characters-and-conversation__topic-recency.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__flow.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__flow__chapters.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__flow__death.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__flow__each-blocks.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__flow__endings.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__flow__hunger.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__flow__ordinal-blocks.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__flow__scoring.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__flow__select-on-a-value.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__flow__select-with-a-strategy.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__flow__sequences.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__flow__state-machines.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__flow__timers.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__project__multi-file-stories.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__reading.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__tooling.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__tooling__claims.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__tooling__migrating-from-removed-constructs.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__tooling__reading-diagnostics.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__tooling__sharpee-compose.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__tooling__sharpee-test.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__vocabulary.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__vocabulary__comments.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__vocabulary__define-action.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__vocabulary__define-condition.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__vocabulary__define-phrase.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__vocabulary__define-phrasebook.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__vocabulary__define-phrases.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__vocabulary__define-pronouns.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__vocabulary__define-trait.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__vocabulary__extend-action.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__vocabulary__remove-from-action.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__vocabulary__use.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__world.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__world__creating-things.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__world__doors.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__world__exits-and-blocked-exits.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__world__expanses.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__world__kinds-traits-and-settings.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__world__people.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__world__per-entity-phrase-overrides.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__world__placing-and-wearing.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__world__prose-paragraphs-and-markers.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__world__regions.html
[05:42:41] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__world__sailing.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__world__scores-live-on-owners.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__world__sound-music-and-images.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__world__starting-state.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__world__states.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__world__the-first-visit-description.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__world__the-player-role.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__world__the-story-header.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__guide__world__vehicles.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__reference__grammar.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__stdlib.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__stdlib__containers.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__stdlib__containers__locking-and-unlocking.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__stdlib__containers__openable-lockable-door.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__stdlib__containers__opening-and-closing.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__stdlib__death.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__stdlib__death__deadly-exits-and-rooms.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__stdlib__death__kill-the-player.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__stdlib__death__traits.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__stdlib__devices.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__stdlib__devices__switching-on-and-off.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__stdlib__devices__traits.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__stdlib__manipulation.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__stdlib__manipulation__cutting-and-digging.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__stdlib__manipulation__giving-and-showing.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__stdlib__manipulation__lowering-and-raising.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__stdlib__manipulation__pushing-pulling-touching.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__stdlib__manipulation__putting-and-inserting.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__stdlib__manipulation__removing.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__stdlib__manipulation__taking-and-dropping.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__stdlib__manipulation__throwing.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__stdlib__manipulation__traits.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__stdlib__meta.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__stdlib__meta__information.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__stdlib__meta__saving-state.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__stdlib__meta__turns-and-undo.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__stdlib__movement.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__stdlib__movement__climbing.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__stdlib__movement__entering-and-exiting.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__stdlib__movement__going.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__stdlib__movement__traits.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__stdlib__npcs.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__stdlib__npcs__attacking-and-combat.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__stdlib__npcs__eating-and-drinking.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__stdlib__npcs__hiding.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__stdlib__npcs__talking-asking-telling.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__stdlib__npcs__traits.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__stdlib__plugins.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__stdlib__plugins__extensions.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__stdlib__plugins__npc-and-state-machine-plugins.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__stdlib__plugins__scheduler.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__stdlib__plugins__turn-plugins-and-priority.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__stdlib__reference.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__stdlib__senses.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__stdlib__senses__listening-and-smelling.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__stdlib__senses__looking-and-examining.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__stdlib__senses__searching-and-reading.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__stdlib__senses__traits.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__stdlib__traits.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__stdlib__traits__structural-traits.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__stdlib__wearing.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__stdlib__wearing__traits.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/chord__stdlib__wearing__wearing-and-taking-off.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/learn__fernhill.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/learn__fernhill__browser.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/learn__fernhill__endings.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/learn__fernhill__people.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/learn__fernhill__state.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/learn__fernhill__things.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/learn__fernhill__time.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/docs-tab/pages/learn__fernhill__world.html
[05:42:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/play-themes/manifest.json
[05:42:43] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/play-themes/modern-dark.css
[05:42:43] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/play-themes/paper.css
[05:42:43] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/play-themes/retro-terminal.css
[05:42:43] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/play-themes/system-6.css
[05:42:43] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/play-themes/system-6/fonts/ChicagoFLF.woff2
[05:42:43] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/play-themes/system-6/fonts/FindersKeepers.woff2
[05:42:43] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/testing-surface/surface.css
[05:42:43] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Resources/testing-surface/surface.js
[05:42:43] EDIT: File changed via Bash — tools/ide/art/make-app-icon.sh
[05:42:43] EDIT: File changed via Bash — tools/ide/build-docs-tab.sh
[05:42:43] EDIT: File changed via Bash — tools/ide/build-testing-surface.sh
[05:42:43] EDIT: File changed via Bash — tools/ide/linux/run-in-container.sh
[05:42:43] EDIT: File changed via Bash — tools/ide/package-avalonia-linux-test.sh
[05:42:43] EDIT: File changed via Bash — tools/ide/package-avalonia-linux.sh
[05:42:43] EDIT: File changed via Bash — tools/ide/package-avalonia.sh
[05:42:43] EDIT: File changed via Bash — tools/ide/vendor-play-themes.sh
[05:42:43] EDIT: File changed via Bash — tools/ide/web/docs-tab/build.mjs
[05:42:43] EDIT: File changed via Bash — tools/ide/web/testing-surface/build.mjs
[05:44:01] EDIT: File written — /private/tmp/claude-501/s/278918096837/scratchpad/ipad-canvas/project/canvas.json
[05:44:16] EDIT: File written — /private/tmp/claude-501/s/278918096837/scratchpad/ipad-canvas/project/EditorNew.dc.html
[05:44:40] EDIT: File written — /private/tmp/claude-501/s/278918096837/scratchpad/ipad-canvas/project/EditorRoom.dc.html
[05:45:06] EDIT: File written — /private/tmp/claude-501/s/278918096837/scratchpad/ipad-canvas/project/EditorTyping.dc.html
[05:45:37] EDIT: File written — /private/tmp/claude-501/s/278918096837/scratchpad/ipad-canvas/project/EditorActor.dc.html
[05:46:04] EDIT: File written — /private/tmp/claude-501/s/278918096837/scratchpad/ipad-canvas/project/EditorObject.dc.html
[05:46:32] EDIT: File edited — /private/tmp/claude-501/s/278918096837/scratchpad/ipad-canvas/project/EditorNew.dc.html
[05:46:34] EDIT: File edited — /private/tmp/claude-501/s/278918096837/scratchpad/ipad-canvas/project/EditorNew.dc.html
[05:46:35] EDIT: File edited — /private/tmp/claude-501/s/278918096837/scratchpad/ipad-canvas/project/EditorRoom.dc.html
[05:46:36] EDIT: File edited — /private/tmp/claude-501/s/278918096837/scratchpad/ipad-canvas/project/EditorActor.dc.html
[05:46:37] EDIT: File edited — /private/tmp/claude-501/s/278918096837/scratchpad/ipad-canvas/project/EditorActor.dc.html
[05:46:39] EDIT: File edited — /private/tmp/claude-501/s/278918096837/scratchpad/ipad-canvas/project/EditorObject.dc.html
[05:46:53] EDIT: File edited — /Users/david/.claude/projects/-Users-david-repos-sharpee/memory/project_ipad_elementary_school_ide_idea.md
[05:46:57] EDIT: File edited — /Users/david/.claude/projects/-Users-david-repos-sharpee/memory/project_ipad_elementary_school_ide_idea.md
[05:47:04] EDIT: File edited — /Users/david/repos/sharpee-ipad/docs/work/ipad-concept/README.md
[05:47:05] EDIT: File edited — docs/context/session-20261205-2254-chord-ava-right-side-layout.md
[05:59:52] EDIT: File edited — /private/tmp/claude-501/s/278918096837/scratchpad/ipad-canvas/project/EditorNew.dc.html
[05:59:58] EDIT: File edited — /private/tmp/claude-501/s/278918096837/scratchpad/ipad-canvas/project/EditorRoom.dc.html
[06:00:03] EDIT: File edited — /private/tmp/claude-501/s/278918096837/scratchpad/ipad-canvas/project/EditorTyping.dc.html
[06:00:09] EDIT: File edited — /private/tmp/claude-501/s/278918096837/scratchpad/ipad-canvas/project/EditorActor.dc.html
[06:00:15] EDIT: File edited — /private/tmp/claude-501/s/278918096837/scratchpad/ipad-canvas/project/EditorObject.dc.html
[06:00:23] EDIT: File changed via Bash — docs/context/session-20261205-2354-chord-ava-right-side-layout.md
[06:00:59] EDIT: File written — /private/tmp/claude-501/s/278918096837/scratchpad/ipad-canvas/project/MapView.dc.html
[06:01:22] EDIT: File written — /private/tmp/claude-501/s/278918096837/scratchpad/ipad-canvas/project/MapRoom.dc.html
[06:01:35] EDIT: File written — /private/tmp/claude-501/s/278918096837/scratchpad/ipad-canvas/project/HelpView.dc.html
[06:02:00] EDIT: File edited — /Users/david/.claude/projects/-Users-david-repos-sharpee/memory/project_ipad_elementary_school_ide_idea.md
[06:02:05] EDIT: File edited — /Users/david/repos/sharpee-ipad/docs/work/ipad-concept/README.md
[06:02:05] EDIT: File edited — docs/context/session-20261205-2254-chord-ava-right-side-layout.md
[06:06:41] EDIT: File changed via Bash — tools/ide/web/testing-surface/src/cards.ts
[06:06:41] EDIT: File changed via Bash — tools/ide/web/testing-surface/src/run-log.ts
[06:06:41] EDIT: File changed via Bash — tools/ide/web/testing-surface/src/run-snapshot.ts
[06:06:41] EDIT: File changed via Bash — tools/ide/web/testing-surface/src/run.ts
[06:06:51] EDIT: File edited — /Users/david/repos/sharpee-ipad/docs/work/ipad-concept/README.md
[06:06:51] EDIT: File edited — /Users/david/.claude/projects/-Users-david-repos-sharpee/memory/project_ipad_elementary_school_ide_idea.md
[06:06:51] EDIT: File edited — docs/context/session-20261205-2254-chord-ava-right-side-layout.md
[06:12:18] EDIT: File written — /private/tmp/claude-501/s/278918096837/scratchpad/ipad-canvas/project/PlayDraft.dc.html
[06:12:24] EDIT: File changed via Bash — tools/ide/PaneHost/Hosting/PaneServer.cs
[06:12:24] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/testing-surface/surface.css
[06:12:24] EDIT: File changed via Bash — tools/ide/PaneHost/Resources/testing-surface/surface.js
[06:12:24] EDIT: File changed via Bash — tools/ide/web/testing-surface/build.mjs
[06:12:24] EDIT: File changed via Bash — tools/ide/web/testing-surface/src/boot-mode.ts
[06:12:24] EDIT: File changed via Bash — tools/ide/web/testing-surface/src/entry.ts
[06:12:24] EDIT: File changed via Bash — tools/ide/web/testing-surface/src/log-main.ts
[06:12:24] EDIT: File changed via Bash — tools/ide/web/testing-surface/src/main.ts
[06:12:24] EDIT: File changed via Bash — tools/ide/web/testing-surface/src/surface.css
[06:12:24] EDIT: File changed via Bash — tools/ide/web/testing-surface/src/tabs.ts
[06:12:24] EDIT: File changed via Bash — tools/ide/web/testing-surface/tests/boot-mode.test.ts
[06:12:24] EDIT: File changed via Bash — tools/ide/web/testing-surface/tests/run-snapshot.test.ts
[06:12:24] EDIT: File changed via Bash — tools/ide/web/testing-surface/tests/tabs.test.ts
[06:12:38] EDIT: File edited — /Users/david/repos/sharpee-ipad/docs/work/ipad-concept/README.md
[06:12:39] EDIT: File edited — /Users/david/.claude/projects/-Users-david-repos-sharpee/memory/project_ipad_elementary_school_ide_idea.md
[06:12:39] EDIT: File edited — docs/context/session-20261205-2254-chord-ava-right-side-layout.md
[06:14:35] EDIT: File edited — /Users/david/repos/sharpee-ipad/docs/work/ipad-concept/README.md
[06:25:18] EDIT: File written — /private/tmp/claude-501/s/278918096837/scratchpad/ipad-canvas/project/EditorChange.dc.html
[06:25:27] EDIT: File changed via Bash — tools/ide/PaneHost.Tests/PaneServerTests.cs
[06:25:27] EDIT: File changed via Bash — tools/ide/PaneHost.Tests/PlayErrorsRouteTests.cs
[06:25:27] EDIT: File changed via Bash — tools/ide/PaneHost.Tests/ReportGroupRouteTests.cs
[06:25:27] EDIT: File changed via Bash — tools/ide/PaneHost.Tests/RightColumnRouteTests.cs
[06:25:27] EDIT: File changed via Bash — tools/ide/PaneHost.Tests/ShellWindowRouteTests.cs
[06:25:27] EDIT: File changed via Bash — tools/ide/PaneHost.Tests/TestRunRouteTests.cs
[06:25:27] EDIT: File changed via Bash — tools/ide/PaneHost/Shell/ShellWindow.ReportGroup.cs
[06:25:27] EDIT: File changed via Bash — tools/ide/PaneHost/Shell/ShellWindow.TestRun.cs
[06:25:27] EDIT: File changed via Bash — tools/ide/PaneHost/Shell/ShellWindow.axaml
[06:25:27] EDIT: File changed via Bash — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[06:25:27] EDIT: File changed via Bash — tools/ide/PaneHost/Shell/TabStripView.cs
[06:25:27] EDIT: File changed via Bash — tools/ide/PaneHost/Shell/TestingSurfacePosts.cs
[06:25:27] EDIT: File changed via Bash — tools/ide/check-real-pages.sh
[06:25:27] EDIT: File changed via Bash — tools/ide/web/testing-surface/src/outline-view.ts
[06:25:42] EDIT: File edited — /Users/david/repos/sharpee-ipad/docs/work/ipad-concept/README.md
[06:25:43] EDIT: File edited — /Users/david/.claude/projects/-Users-david-repos-sharpee/memory/project_ipad_elementary_school_ide_idea.md
[06:25:43] EDIT: File edited — docs/context/session-20261205-2254-chord-ava-right-side-layout.md
[06:31:11] EDIT: File changed via Bash — docs/architecture/adrs/adr-277-ide-integrated-testing.md
[06:31:11] EDIT: File changed via Bash — docs/architecture/adrs/adr-357-finding-your-way-in-a-large-test-tree.md
[06:31:12] EDIT: File changed via Bash — docs/architecture/adrs/adr-367-a-reached-state-can-be-locked-as-a-claim.md
[06:31:12] EDIT: File changed via Bash — docs/architecture/adrs/adr-408-lens-findings-in-chord-writer.md
[06:31:12] EDIT: File changed via Bash — tools/ide/PaneHost/README.md
[06:31:12] EDIT: File changed via Bash — tools/ide/README.md
[06:31:12] EDIT: File changed via Bash — tools/ide/check-real-pages-test.sh
[06:32:43] EDIT: File changed via Bash — tools/ide/web/testing-surface/src/failures.ts
[06:33:00] EDIT: File edited — /Users/david/repos/sharpee-ipad/docs/work/ipad-concept/README.md
[06:33:00] EDIT: File edited — /Users/david/.claude/projects/-Users-david-repos-sharpee/memory/project_ipad_elementary_school_ide_idea.md
[06:33:00] EDIT: File edited — docs/context/session-20261205-2254-chord-ava-right-side-layout.md
[06:36:37] EDIT: File edited — docs/context/session-20261205-2254-chord-ava-right-side-layout.md
[06:38:59] EDIT: File written — /private/tmp/claude-501/s/278918096837/scratchpad/pill-probe/control.story
[06:39:02] EDIT: File written — /private/tmp/claude-501/s/278918096837/scratchpad/pill-probe/pills.story
[06:39:06] EDIT: File written — /private/tmp/claude-501/s/278918096837/scratchpad/pill-probe/guids.story
[06:39:43] EDIT: File written — /private/tmp/claude-501/s/278918096837/scratchpad/pill-probe/pills-with-articles.story
[06:40:13] EDIT: File written — /Users/david/repos/sharpee-ipad/docs/work/ipad-concept/10-pill-ids-probe.md
[06:40:13] EDIT: File edited — /Users/david/repos/sharpee-ipad/docs/work/ipad-concept/README.md
[06:40:14] EDIT: File edited — /Users/david/repos/sharpee-ipad/docs/work/ipad-concept/README.md
[06:40:14] EDIT: File edited — docs/context/session-20261205-2254-chord-ava-right-side-layout.md
[06:47:25] EDIT: File written — /private/tmp/claude-501/s/278918096837/scratchpad/pill-probe/text-pills.story
[06:47:31] EDIT: File changed via Bash — tools/ide/linux/run-in-container.sh
[06:48:15] EDIT: File written — /private/tmp/claude-501/s/278918096837/scratchpad/ipad-canvas/project/PlayDraft.dc.html
[06:48:36] EDIT: File edited — /Users/david/repos/sharpee-ipad/docs/work/ipad-concept/10-pill-ids-probe.md
[06:48:36] EDIT: File edited — docs/context/session-20261205-2254-chord-ava-right-side-layout.md
[06:48:41] EDIT: File edited — /Users/david/.claude/projects/-Users-david-repos-sharpee/memory/project_ipad_elementary_school_ide_idea.md
[06:58:42] EDIT: File edited — /Users/david/repos/sharpee-ipad/docs/work/ipad-concept/10-pill-ids-probe.md
[06:58:42] EDIT: File edited — /Users/david/repos/sharpee-ipad/docs/work/ipad-concept/10-pill-ids-probe.md
[06:58:43] EDIT: File edited — /Users/david/.claude/projects/-Users-david-repos-sharpee/memory/project_ipad_elementary_school_ide_idea.md
[06:58:43] EDIT: File edited — docs/context/session-20261205-2254-chord-ava-right-side-layout.md
[07:00:22] EDIT: File written — /Users/david/repos/sharpee-ipad/docs/work/ipad-concept/11-what-play-builds.md
[07:00:22] EDIT: File edited — /Users/david/repos/sharpee-ipad/docs/work/ipad-concept/README.md
[07:00:23] EDIT: File edited — docs/context/session-20261205-2254-chord-ava-right-side-layout.md
[07:05:33] EDIT: File edited — /Users/david/repos/sharpee-ipad/docs/work/ipad-concept/11-what-play-builds.md
[07:05:33] EDIT: File edited — /Users/david/repos/sharpee-ipad/docs/work/ipad-concept/10-pill-ids-probe.md
[07:05:33] EDIT: File edited — docs/context/session-20261205-2254-chord-ava-right-side-layout.md
[07:18:41] EDIT: File changed via Bash — docs/work/chord-ava-right-side-layout/plan-20261205-build-adr-411.md
[07:18:41] EDIT: File changed via Bash — tools/ide/web/testing-surface/src/turn-pacer.ts
[07:18:41] EDIT: File changed via Bash — tools/ide/web/testing-surface/tests/turn-pacer.test.ts
[07:20:50] EDIT: File written — docs/context/session-20261205-2254-chord-ava-right-side-layout.md
[07:21:38] EDIT: File written — /Users/david/repos/sharpee-ipad/.commit-files
[07:21:38] EDIT: File written — /Users/david/repos/sharpee-ipad/.commit-msg
[07:21:40] GIT: Git operation — cd /Users/david/repos/sharpee-ipad && bash /Users/david/.claude/scripts/git-comm
```
