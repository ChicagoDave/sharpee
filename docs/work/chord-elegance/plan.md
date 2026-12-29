# Session Plan: The Chord elegance test — 100 invented stories, each played to a win, with a log of where the language got in the way

**Created**: 2026-12-29
**Plan Status**: ACTIVE
**Approved**: 2026-12-29, session f393d2: David, "yes, approved, start on Phases 1 to 3", to the plan with the fourteen genres of D14. Work stops at the Phase 3 pilot review.
**Reviewed**: 2026-12-29, session f393d2, against the references below: no contradiction.
**Overall scope**: Write 100 complete Chord stories, each with at least 20 rooms, 10 objects, 5 puzzles and 4 people besides the player, each played to a winning ending by a committed test tree. While writing, log every place where Chord or the platform could not say plainly what the author meant. The product is a ranked findings report with real Chord code. The stories are the instrument.
**Bounded contexts touched**: N/A — evaluation work. Nothing in `packages/` changes; everything this plan writes is under `docs/work/chord-elegance/`.
**Key domain language**: corpus story, friction entry, natural first attempt, puzzle manifest, reader check, ledger, finding.
**Branch**: `every-actor-remembers`. The memory work under test exists only there.
**Paused for this plan**: `docs/work/every-actor-remembers/plan.md`, at its Phase 11 (David, 2026-12-29: "pause that"). It is stamped `**Superseded by**` this plan and stays resumable. Phase 10 here hands the pointer back to it.
**Language phase**: none. This plan writes no user-facing material: the corpus is never published, and the logs, ledger, report and issues are records of the work.

## The goal, in David's words

"I want to run a massive elegance test: You will invent 100 stories, each with at least 4 actors; 20 locations; 10 objects, 5 puzzles. You can run any number of these in parallel to be efficient and if we need to run it over multiple sessions."

## How the goal is read (told to David; he may correct it)

- **Purpose.** Find where Chord and the platform cannot say plainly what an author means. The product is a ranked findings report. Each finding carries real Chord code: what the author would naturally write, what actually compiled, and what it cost.
- **Each story is complete.** At least 20 rooms, 10 objects, 5 puzzles, and 4 people not counting the player. It compiles clean. A committed test tree plays it to a winning ending with each puzzle solved, and makes at least one wrong attempt at each puzzle.
- **Each story has a friction log, written as the work happens.** The natural first attempt is written down before compiling. Then comes what the compiler said or what play showed, then the final form. Kinds: cannot be said; said awkwardly; compiles and does the wrong thing; diagnostic misled; two ways to say one thing; platform defect. What read well is recorded too, so the report is not only complaints.
- **Diversity is fixed up front.** A catalogue of 100 premises, each assigned puzzle mechanisms, character features and world features. Every guide topic is used by several stories, and no story is a near copy of another.
- **A mechanical checker** counts rooms, objects and people from the compiled story, and puzzles from a per-story manifest tied to tree cards. It has committed fixtures it is known to fail on.
- **A second reader** checks each story's friction log against its source, looking for workarounds the writer did not log.
- **A pilot of five comes first,** reviewed with David, to settle the method and measure the cost per story. Then the rest go in parallel batches. Per-story status lives in a committed ledger, so any session can resume.
- **No changes to `packages/`.** Findings go to David before any GitHub issue is filed. A story-level compile error is part of the writing loop and is fixed freely. A platform build or test failure stops for David.

## Decisions made in this plan

**D1 — The stories live at `docs/work/chord-elegance/corpus/<id>/`, one story to a directory.**
- `test-stories/` does not fit. It allows five rooms at most, and its stories are platform test targets (`test-stories/README.md`).
- `stories/` and `branch-stories/` do not fit either. They hold real stories. Repokit resolves story names in them (`tools/repokit/src/repo.ts:143`: `stories`, then `tutorials`, then `branch-stories`). Every Chord change compiles them, and `test-stories/`, in its census.
- Nothing in the workspace, turbo, repokit or any package test reads `docs/work/`.
- The test-tree gate reads every live tree directory and skips `docs/work/archive/` (`scripts/check-test-trees.mjs:61`). So the trees are checked while this work runs and stop being checked once the plan is archived.
- `./sharpee` finds the one `.story` file in a directory, which is the layout used here.
- The corpus is not a regression floor. A later Chord change does not migrate it and a census does not count it. It records Chord 4.5.0 at the commit named in the ledger. David may rule otherwise.

**D2 — What a writer reads, and what it writes first.** Before opening any Chord document or story, the writer writes `<id>.intent.md`: every puzzle, every person's behavior and every unusual thing in the world, in plain English sentences, the way an author would say it. A writer who has read the grammar shapes its first attempt to fit the grammar, so the intent file is what the final Chord is measured against. It is never edited afterwards. The writer then reads:
1. `docs/work/chord-primer/CHORD-PRIMER.md`, for the way of working, the file shape, the tree format and the common forms. It is pinned to Chord 4.4.0.
2. The rows of `docs/architecture/chord-grammar-changes.md` dated after the 4.4.0 cut of 2026-12-18. They hold everything since, the memory lines among them. `docs/work/every-actor-remembers/release-note-entries.md` says the same for memory in plain terms.
3. The pages under `website/src/app/chord/guide/` for the topics its catalogue entry assigns.
4. `packages/chord/chord.ebnf`, when a form is in doubt.

The compiler wins over every document. Two primer rules are replaced for this corpus. Its rule 6, "stop and tell the user" when Chord cannot say something, becomes "log it, then go on" (Phase 1's writer brief). Its rule 7 does not apply, because the writer is the author here. Writers do not read `known-gaps.md` or other stories' logs, so nothing steers their first attempt.

**D3 — Which program writers run.** Writers run the in-repo `./sharpee`, which runs devkit's built output. At this branch's HEAD it prints "Sharpee 5.8.4 · Chord 4.5.0" (run 2026-12-29). The primer's `npx sharpee` and its 5.8.2 version line do not apply. Writers use these commands:
- `compose --check` after every change, through the compile wrapper (Phase 1).
- `compose -o` for the compiled story.
- `play` for quick, unseeded exploration only.
- `test --json --capture-output` over skip cards, to get seeded output that can be quoted as evidence.
- `test` as the pass/fail gate.

Writers do not run `build` or `register`. They run `claim` only on stories assigned the claims topic, always with a time limit, because issue 782 records `claim` and `test` hanging when a claim's verbs list `put`.

**D4 — Many copies can run at once, under four rules.** Measured 2026-12-29: eight runs at once, over three test stories, all exited 0. Four were `test`, two `compose`, two `play`. The two compose outputs were byte-identical, and `git status` showed nothing changed. `compose` writes only where `-o` points (`packages/devkit/src/commands/compose.ts`), and `play` and `test` write nothing. The rules:
- Each agent writes only inside its own story directory.
- Nobody rebuilds the platform while writers run: no `./repokit build`, no `pnpm build`, nothing that writes a package's `dist/`.
- Agents never write to git.
- Only the main session writes the ledger.

**D5 — Seeds.** Every tree's manifest uses seed 42. Output quoted in a friction log comes from the seeded probe, never from `play`.

**D6 — Size and cost.** No existing story is this size. The largest, counted 2026-12-29:
- Fernhill: 13 rooms, 4 people, 1,136 lines, with a tree of 19 segments and 85 cards.
- Relighting, the book's story: 10 rooms, 4 people, 1,581 lines.
- `stories/vehicles/vehicles.story`: 19 rooms in 308 lines, but it is a fixture with little prose.

Expect 1,000 to 1,800 lines per story, so 100,000 to 180,000 lines in all. The tools are fast: `compose --check` on Fernhill took 0.21 s, and `test` on a two-room test story took 0.35 s. The cost of writing a story is not known. The pilot measures it from the harness's own report for each agent: tool uses, tokens and time. `scripts/perf/survey-test-run.mjs` measures a test run if one turns out slow.

**D7 — What the checker counts.**
- A room is an entity whose kind is `room`. Each numbered room of a region counts once.
- A person is a `person` that is not `playable`.
- An object is a `thing`, `container` or `supporter` that is not `scenery`. Doors and scenery do not count.
- A puzzle is an entry in the story's puzzle manifest.

**D8 — Known gaps are matched when the findings are put together, not given to writers.**
- There are 32 open issues labelled "Other: Chord language" (for example #997, #998, #999, #675, #677, #1062), plus those labelled "Other: Chord tests".
- The OPEN ADRs that describe an unbuilt form are listed in the references below.

A finding that matches one of these is reported as known, with its number, not as new.

**D9 — Who may write this content.** David's instruction of 2026-12-29 is the grant to invent these 100 stories, puzzles and prose included, in the same way the test stories were granted on 2026-11-11. It covers this corpus only. The rules:
- No decision-record references in a story.
- Comments say something about the story's logic, or they are not there.
- Prose is plain English, not Claude shorthand.
- No real people.
- Nothing drawn from David's own works (Reflections, Secret Letter), the repository's stories, or Zork.

**D14 — The genres David named (2026-12-29).** Each has at least five stories in the catalogue, 70 in all. The other 30 are free to be anything else. A story counts toward one genre only.

| Genre | What it is likely to ask of Chord |
|---|---|
| Treasure hunt | clues found in order, maps, digging, hidden things |
| Murder mystery | alibis, who saw what and when, accusing someone, evidence |
| Ancient Egypt and hieroglyphics | signs that read differently once the player has learned them |
| Space | airlocks, air running out, places without gravity, ship systems |
| Sailing across oceans | open water, wind and heading, a crew at work, long passages |
| City with buses, cars and trains | timetables, routes, fares, vehicles that move without the player |
| Magic users | spells learned and cast, one thing turned into another |
| Mechanical engineering | machines with linked parts, settings, power passed along |
| Science and chemistry | mixing, measuring, heating, reactions, liquids |
| Religious (Amish) | community, custom, conscience, work shared by several people |
| American Civil War | divided loyalties, messages, passes and sentries, disguise |
| Northern ice-packed civilization | cold and warmth, thin ice, sleds, dark seasons |
| Tropical islands | tides, travel between islands, foraging, weather |
| Pirates | crews and mutiny, bargaining, ship to ship, buried goods |

Amish life and the Civil War, slavery included, are written with respect and accuracy, with invented people and never as a joke.

**D15 — First, second and third person (David, 2026-12-29).** He asked for every perspective, then narrowed it: "we just need a few of the non-standard perspectives and if Chord hasn't raised all three, we table the missing pieces for now". So 94 stories are in the second person, three in the first and three in the third. The engine has a perspective setting (`packages/engine/src/install/narrative/narrative-settings.ts`), and Chord has no way to set it: ADR-243 (`narration: first person`) is OPEN and not built. That gap is tabled. The six writers write their own prose in their person, log the gap once, and do not replace the platform's lines. The report lists it as known and tabled. The pilot has one of each (e013, e028).

**D16 — David's ruling on the pilot (2026-12-29, session e71aad).** He was asked whether he accepts the pilot's method and catalogue, and whether to run Batch A with ten writers at once, giving the writers the confirmed failures and then stopping to see how many findings are new. He answered: "yes, accepted, run Batch A with ten writers".
- The batches stay at 19 stories, with up to ten writers at once.
- Writers get `confirmed-failures.md`, to be opened only after the intent file and a failed first attempt. A repeat is a short entry with a `Known` field, and the tally counts repeats apart from the rest.
- Work stops after Batch A for David to look at how many findings are new. Batch B does not start without his word.

**D10 — The agents.**
- Writers and readers are general-purpose agents, run in parallel under David's authorization of 2026-12-29: "You can run any number of these in parallel".
- Each story gets one writer and one reader, never the same agent.
- An agent's final report is 15 lines at most: status, paths, counts, cost.

**D11 — How findings are ranked.** Kinds come first, in this order:
1. Compiles and does the wrong thing, and platform defects. Both do harm silently.
2. Cannot be said.
3. Diagnostic misled.
4. Said awkwardly.
5. Two ways to say one thing.

Within a kind, findings are ordered by the number of stories they occur in, then by cost. David may reorder.

**D12 — When to stop.**
- A story-level compile error is the writing loop and is fixed freely.
- A failure of `./repokit build`, a package test suite or the CLI bundle stops for David.
- A crash at play time is a platform-defect finding. It is logged with its reproduction and worked around.
- A story that cannot be finished is marked BLOCKED in the ledger, with the reason, and its batch goes on.

**D13 — Memory findings go back to the paused plan.** Phase 11 of `docs/work/every-actor-remembers/plan.md` may still change the memory texts and diagnostics. So any finding about them is copied there when it resumes (Phase 10).

## References consulted
- `docs/architecture/adrs/INDEX.md` — the ADR index, rebuilt for this plan on 2026-12-29: 426 records (48 OPEN, 299 IMPLEMENTED, 70 ABANDONED, 9 IGNORE, 0 without a Planning line). 55 were opened: all 48 OPEN records, whose Consequences sections were extracted and read, and the 7 IMPLEMENTED records below. ABANDONED and IGNORE records were not opened. 31 OPEN records govern platform or IDE work this plan does not do and put no constraint on it: 016, 034, 043, 049, 061, 083, 098, 100, 102, 103, 111, 112, 116, 122, 136, 139, 154, 171, 223, 281, 285, 311, 317, 319, 323, 324, 333, 354, 358, 363, 364.
- `docs/architecture/adrs/adr-395-exploring-tests-run-on-test-stories.md` (IMPLEMENTED) — exploring tests run on test stories of five rooms or fewer, and real stories other than Dungeo do not gate. This corpus is neither kind. Running `./sharpee test` on a corpus story shows that the story is finished, never that the platform is healthy, and no platform test reads the corpus.
- `docs/architecture/adrs/adr-355-the-test-tree-is-segmented.md` (IMPLEMENTED) — a tree is a `<id>.tests/` directory holding a manifest and one segment file per run of cards, in canonical bytes. So trees are written through branch-tester's own writer (Phase 1), never by hand.
- `docs/architecture/adrs/adr-307-testing-tree-model-v2.md` (IMPLEMENTED) — the stored tree is the source of truth, and it is replayed at the document's seed. The puzzle manifest cites card ids in it.
- `docs/architecture/adrs/adr-293-choice-points-per-point-streams.md` (IMPLEMENTED) — one master seed makes a run repeatable, and tests can force an outcome. This is why evidence comes from the seeded probe (D5).
- `docs/architecture/adrs/adr-361-chord-syntax-is-closed-hatches-are-removed.md` (IMPLEMENTED) — Chord's syntax is closed, so every "Chord can't do this" becomes a platform request, "the intent". This test exists to find those requests. A writer may not invent a form; it logs the gap.
- `docs/architecture/adrs/adr-187-devkit-author-only-split-inrepo-build.md` (IMPLEMENTED) — `./sharpee` is the author tool and `./repokit` builds the platform. Writers use only the first (D3), and the platform build happens once, before writers start (Phase 1's entry state).
- `docs/architecture/adrs/adr-418-every-actor-remembers-what-it-perceives.md` (IMPLEMENTED) — the memory work under test. Its guidance holds for every story that uses memory: tell the player when a character's memory is short, and never let a fading memory block the ending.
- `docs/architecture/adrs/adr-359-every-entity-names-its-kind.md` (OPEN) — if built, it migrates "every Chord story and fixture in the repository" in one commit. D1 keeps the corpus out of such sweeps, as a frozen record. If David rules the corpus a floor instead, this ADR's migration reaches it.
- `docs/architecture/adrs/adr-419-portals-are-a-bundled-extension.md` (OPEN) — `use portals` is not built. A premise that wants a mirror or a gate is matched to this ADR at synthesis. Its test story stays under `test-stories/`, and nothing here touches it.
- `docs/architecture/adrs/adr-040-turn-based-time-progression.md` (OPEN) — no game clock is built. A premise that keeps clock time is matched here.
- `docs/architecture/adrs/adr-057-before-after-rules.md` (OPEN) — there are no story-wide before and after rules. An author who reaches for one is matched here.
- `docs/architecture/adrs/adr-127-location-scoped-interceptors.md` (OPEN) — a room cannot intercept every action done in it. Matched here.
- `docs/architecture/adrs/adr-147-equivalent-objects-and-groups.md` (OPEN) — identical objects and counting them (`take 3 coins`) are not built. Matched here.
- `docs/architecture/adrs/adr-217-chord-timer-controls.md` (OPEN) — fuses, cancel, pause and reschedule are not built. A timed puzzle that wants them is matched here.
- `docs/architecture/adrs/adr-219-liquids-and-pouring.md` (OPEN) — pouring, filling and mixing are not built. Matched here.
- `docs/architecture/adrs/adr-220-doors-and-portals.md` (OPEN) — richer doors (conditional, concealed, with a computed destination) are only partly built. Matched here.
- `docs/architecture/adrs/adr-225-parser-meta-verb-layer.md` (OPEN) — OOPS, FIND, asking for a missing object, and BRIEF and VERBOSE are not all built. A player command a tree needs and cannot type is matched here.
- `docs/architecture/adrs/adr-243-chord-story-person.md` (OPEN) — first-person and third-person narration are not built. Matched here.
- `docs/architecture/adrs/adr-246-chord-perception-predicates.md` (OPEN) — `can see` and `can reach` do not yet ask the real visibility service. A story that relies on them in the dark or while hiding is matched here.
- `docs/architecture/adrs/adr-263-standard-meters-hunger-sanity.md` (OPEN) — a sanity meter is not built. Matched here.
- `docs/architecture/adrs/adr-316-multi-turn-actions.md` (OPEN) — an action that takes several turns is not built. Matched here.
- `docs/architecture/adrs/adr-331-chord-rotation.md` (OPEN) — the rotation construct is not built. A state passed from one member of a group to the next is matched here.
- `docs/architecture/adrs/adr-381-connectors-replace-attachment.md` (OPEN) — attachment is due to be removed, and ropes and connectors are not built. A writer told to use `attached to` should know it may go. Matched here.
- `docs/architecture/adrs/adr-406-a-room-group-gives-each-room-its-own-things.md` (OPEN) — `each has the <stem>` is not built. A repeated room's furniture is matched here.
- `docs/context/project-profile.md` — Chord 4.5.0 and Sharpee 5.8.4 in the working tree; trees are segmented directories; tests are Vitest per package. The tools here are plain Node scripts tested with `node --test` beside them, so no package or workspace configuration changes.
- `docs/context/session-20261229-0428-every-actor-remembers.md` — the paused plan's next step is Phase 11. It may change the memory texts and diagnostics in `packages/chord`, so D13 sends memory findings there. Its open items are #1061 and #1062 (memory) and #996.
- `docs/proposals/code-documentation-sweep.md` — holds ACCEPTED items about code headers; none bears on this plan.
- `docs/proposals/publish-readiness-defects.md` — holds ACCEPTED items about publishing defects; none bears on this plan.
- Product ADRs not consulted (no Scope intersection): none

## Phases

Phases 1 and 2 do not depend on each other and may run in either order. Phase 3 needs both. Phases 4 to 8 each need Phase 3's ruling and do not depend on one another. Phase 9 needs all five batches, and Phase 10 needs Phase 9.

### Phase 1: The instruments, the briefs and the corpus home
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: The tools and written instructions every story is made and checked with
- **Entry state**: The plan is approved and `docs/context/.current-plan` names it. `./repokit build` has been run once at this branch's HEAD and finished clean; a failure stops for David. `./sharpee --version` prints "Sharpee 5.8.4 · Chord 4.5.0".
- **Deliverable**:
  - `docs/work/chord-elegance/README.md` (new). The method, decisions D1 to D15 written as the rules of the corpus, and the layout of one story's directory under `docs/work/chord-elegance/corpus/` (new). The layout is: `<id>.intent.md` (what the author meant, written before any Chord document is read); `<id>.story`; `<id>.tests/`; `<id>.puzzles.json` (the puzzle manifest); `<id>.friction.md` (the friction log); `<id>.compiles.log` (every version the compiler saw); and `<id>.reader.md` (the reader's report).
  - `docs/work/chord-elegance/writer-brief.md` (new). It covers:
    - the intent file first, then what to read (D2) and which commands to run (D3), and the rules for running in parallel (D4);
    - the loop: write one region or one puzzle at a time. Before compiling, write the natural first attempt at anything new or uncertain into the friction log. Compile through the compile wrapper. Copy what the compiler said, or what the seeded probe printed, word for word. Then write the final form, with its line in the story, and what it cost: lines, states, clauses or phrases added, and whether the puzzle had to change;
    - what to do when Chord cannot say something. Log it as "cannot be said", with what the author wanted. Then use the best form that works, or change the puzzle and say so. Never stop the story for it;
    - the six kinds plus "read well", and the fields every entry carries;
    - the text rules of D9, and ADR-418's guidance for stories that use memory.
  - `docs/work/chord-elegance/reader-brief.md` (new). The reader is given the story's intent file, its source, its friction log, its compile log and this brief, and nothing else. It compares each sentence of the intent file with the Chord that carries it out, and it looks for workarounds the log does not name: a state used only as a flag, a clause repeated across owners, a copied phrase, a construct the compile log shows rewritten with no entry, a puzzle whose shape changed between compiles. It checks that each entry's final form is in the source at the line given, and it checks the text rules. It writes `<id>.reader.md`.
  - `docs/work/chord-elegance/tools/compile.mjs` (new). It refuses to run when the story has no intent file, and records that file's hash at the first compile. It runs `./sharpee compose --check` on a story and appends two things to the compile log: the diff from the previous compile and the compiler's output. So the log shows every version of the story, in order, and the first attempt can be seen to come before its compile.
  - `docs/work/chord-elegance/tools/write-tree.mjs` (new). It writes a story's tree from a plain list of cards and branches through branch-tester's own writer (`packages/branch-tester/src/tree-document.ts#segmentTree`), so every tree is in canonical bytes.
  - `docs/work/chord-elegance/tools/check-story.mjs` (new). The mechanical checker, run on one story or on a batch (`--batch <name>`). It checks that:
    - `compose --check` is clean;
    - the counts of D7, taken from the compiled story, meet the thresholds. The defaults are 20 rooms, 4 people, 10 objects and 5 puzzles, and each threshold is an option;
    - the puzzle manifest names at least five puzzles. Each puzzle has a solving card that asserts a state, and at least one wrong-attempt card that asserts text;
    - every card id in the manifest is in the tree;
    - the main line reaches the manifest's winning ending, and the compiled story declares that ending as a win;
    - `./sharpee test` exits 0;
    - the friction log has at least one entry, and every entry has the required fields, the first attempt among them;
    - the intent file is there, and the compile log records its hash at the first compile, unchanged since;
    - the story holds no ADR reference.
  - `docs/work/chord-elegance/tools/check-story.test.mjs` (new), with fixtures in `docs/work/chord-elegance/tools/fixtures/` (new):
    - a small passing fixture, run at lowered thresholds through the real `./sharpee`;
    - failing fixtures, each built to break one rule: too few rooms, too few people, a manifest card id missing from the tree, a puzzle with no wrong attempt, an ending never reached, an ADR reference in the story, a friction entry with no first attempt, an intent file changed after the first compile. Each is asserted to be reported by the rule it breaks.

    Nothing stubs `./sharpee`. The Integration Reality Statement names this suite as the real-path test of the CLI.
  - `docs/work/chord-elegance/tools/tally.mjs` (new). It reads friction logs and counts their entries by kind, by guide topic and by construct, for one batch or for all.
  - `docs/work/chord-elegance/synthesis/known-gaps.md` (new), dated. One line for each open GitHub issue about Chord: the labels "Other: Chord language" and "Other: Chord tests", and a title search for "Chord", "sharpee test", "sharpee play", "sharpee claim" and "story-loader". One line for each OPEN ADR in the references above that describes an unbuilt form. It is used only in Phase 9.
  - `docs/work/chord-elegance/ledger.md` (new). One row per story, with these columns:
    - id, title and batch;
    - status: PENDING, WRITING, WRITTEN, CHECKED, READ, DONE or BLOCKED;
    - the checker's result;
    - entries by kind, and entries the reader found;
    - the writer's and the reader's cost: tool uses, tokens and minutes;
    - story lines and tree cards.

    A resuming session reads the ledger first. A story an ended session left at WRITING is carried on by a new writer from what is on disk.
  - Every tool begins with a header comment and documents its public functions, as `documentationStandard: always` asks.
- **Files**: `docs/work/chord-elegance/README.md` (new), `docs/work/chord-elegance/writer-brief.md` (new), `docs/work/chord-elegance/reader-brief.md` (new), `docs/work/chord-elegance/synthesis/known-gaps.md` (new), `docs/work/chord-elegance/ledger.md` (new), `docs/work/chord-elegance/corpus/` (new), `docs/work/chord-elegance/tools/` (new), `docs/work/chord-elegance/tools/compile.mjs` (new), `docs/work/chord-elegance/tools/write-tree.mjs` (new), `docs/work/chord-elegance/tools/check-story.mjs` (new), `docs/work/chord-elegance/tools/check-story.test.mjs` (new), `docs/work/chord-elegance/tools/tally.mjs` (new), `docs/work/chord-elegance/tools/fixtures/` (new), `docs/work/chord-elegance/plan.md`
- **Exit state**: The checker's suite passes. Each failing fixture is reported by the rule it was built to break, and the passing fixture passes through the real CLI. The README and both briefs are written. The ledger exists, with no rows yet.
- **Demonstration**: `node --test docs/work/chord-elegance/tools/check-story.test.mjs` passes, and its output names each failing fixture with the rule that reported it.
- **Demonstrated**: 2026-12-29, session f393d2: `node --test docs/work/chord-elegance/tools/check-story.test.mjs` gave 22 passing, 0 failures. Each planted defect was reported by its own rule: puzzle-card, puzzle-wrong, puzzle-solve, ending, adr-reference, friction, intent, compile, test, files, rooms, people, objects, puzzles. The passing story ran through the real `./sharpee`. The failing cases are made from the one committed fixture by a planted edit, not kept as seven separate directories. `./repokit build` exited 0 before it. [verified: `node --test docs/work/chord-elegance/tools/*.test.mjs`, 39 pass, 0 fail, rerun 2026-12-29 06:35; the build's exit code is reported by session, unverified, though `dist/cli/sharpee.js` is dated 05:31 that day]
- **Status**: DONE

### Phase 2: The catalogue of 100 premises
- **Tier**: Medium
- **Budget**: 250
- **Domain focus**: Spreading the 100 stories across the guide so that no two are near copies
- **Entry state**: The plan is approved. Phase 1 is not needed first.
- **Deliverable**:
  - `docs/work/chord-elegance/catalogue.json` (new), and `docs/work/chord-elegance/catalogue.md` (new) generated from it, so the two cannot disagree. There are 100 entries, with ids e001 to e100, each followed by a short slug. Each entry gives:
    - a premise in two or three plain sentences, the genre (one of D14's fourteen, or `other` with a name for it), the setting, the era, the tone and the player character;
    - at least four people, each with the character feature it uses, from the pages under `website/src/app/chord/guide/characters-and-conversation/`;
    - the world features it uses (regions, doors, vehicles, darkness, sound, open country, and the rest);
    - five puzzles, each with its mechanism from a fixed list and one line saying what the player does. The list includes key and lock, combination, hidden thing, trade, persuasion, timed, light and dark, ordering, something learned and then used, a person's memory, sound, disguise, vehicle, machine with states, and counting;
    - the guide topics it is meant to use.
  - Some premises deliberately want things Chord may not have, such as counting, relations between things, liquids and actions over several turns. That is where findings come from, and every story must still be finishable.
  - Five entries are marked as the pilot. They are chosen together to cover the widest spread of topics and mechanisms, one of them leans on memory, and they come from five different genres of D14.
  - `docs/work/chord-elegance/tools/catalogue-check.mjs` (new), with `docs/work/chord-elegance/tools/catalogue-check.test.mjs` (new) and a failing fixture. The check requires:
    - 100 unique ids;
    - in every entry, at least four people and at least five puzzles, with every mechanism taken from the list;
    - each of the guide's 76 topic pages assigned to at least three stories. The pages about running the CLI count as used by every story;
    - each mechanism used by at least five stories;
    - each of D14's fourteen genres given to at least five stories;
    - no two stories sharing both setting and first mechanism, and no two sharing more than half of their assigned topics and mechanisms.
  - Every premise follows D9.
- **Files**: `docs/work/chord-elegance/catalogue.json` (new), `docs/work/chord-elegance/catalogue.md` (new), `docs/work/chord-elegance/tools/catalogue-check.mjs` (new), `docs/work/chord-elegance/tools/catalogue-check.test.mjs` (new), `docs/work/chord-elegance/tools/fixtures/`, `docs/work/chord-elegance/plan.md`
- **Exit state**: The catalogue passes its check, and the failing fixture is reported for each rule it breaks.
- **Demonstration**: `node docs/work/chord-elegance/tools/catalogue-check.mjs` prints that the catalogue passes, with the number of stories for each topic, each mechanism and each genre. `node --test docs/work/chord-elegance/tools/catalogue-check.test.mjs` passes, with every broken rule in the fixture reported.
- **Demonstrated**: 2026-12-29, session f393d2: `catalogue-check.mjs` printed "the catalogue passes: 100 stories, 83 guide pages" (the guide has 83 pages counting section fronts, not 76), with the spread by genre, mechanism and topic. `node --test docs/work/chord-elegance/tools/*.test.mjs` gave 36 passing, 0 failures, with every planted defect reported by its own rule. [verified: `catalogue-check.mjs` passes and the tool tests give 39 pass, 0 fail (three more than when the phase closed), rerun 2026-12-29 06:35]
- **Status**: DONE

### Phase 3: The pilot — five stories, their cost measured, and the method reviewed with David
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: Settling the method and the real cost of one story before the batches
- **Entry state**: Phases 1 and 2 are DONE.
- **Deliverable**:
  - One pilot story is written first, by one writer agent, then checked and read. The briefs and tools are mended from what it shows. Then the other four are written in parallel, and each is read by its own reader agent.
  - What each reader finds is added to that story's friction log, marked as found by the reader.
  - The ledger holds a row for each of the five, with its measured cost.
  - `docs/work/chord-elegance/pilot-review.md` (new). It holds:
    - the measured cost per story: the writer's and the reader's tool uses, tokens and minutes from the harness's reports; story lines; tree cards; the number of compiles, and the size of the compile log;
    - what the method got wrong, and what was changed;
    - the friction entries so far, by kind;
    - a proposed batch size, and how many writers to run at once;
    - the catalogue, for David to look over.
  - David's ruling on the method, the batch size and the catalogue is recorded in this plan. If he changes the batch size, Phases 4 to 8 are re-cut to match.
- **Files**: `docs/work/chord-elegance/`, `docs/work/chord-elegance/pilot-review.md` (new)
- **Exit state**: All five pilot stories pass the checker. Every reader report has been added to its log. David has ruled on the method.
- **Demonstration**: `node docs/work/chord-elegance/tools/check-story.mjs --batch pilot` reports all five passing. The Demonstrated line names David's ruling and its date.
- **Demonstrated**: 2026-12-29, session e71aad: `node docs/work/chord-elegance/tools/check-story.mjs --batch pilot` gave "5 passing, 0 failures". David ruled on the method the same day: "yes, accepted, run Batch A with ten writers" (D16). [verified: `check-story.mjs --batch pilot` rerun by the summary writer, "5 passing, 0 failures", 2026-12-29 07:26; the ruling is reported by session]
- **Status**: DONE

### Phase 4: Batch A — nineteen stories
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: The first nineteen stories after the pilot, in catalogue order
- **Entry state**: Phase 3 is DONE and David's ruling is recorded. No other batch has to come first.
- **Deliverable**:
  - The batch's stories are written by writer agents running in parallel, as many at once as the pilot ruling allows. Each story is checked, then read by its own reader.
  - What the readers find is added to the friction logs, and each story's ledger row is filled in.
  - `docs/work/chord-elegance/tallies/batch-a.md` (new) is written from the tally tool.
  - Any platform defect the batch found is listed for David at its end, not filed.
- **Files**: `docs/work/chord-elegance/corpus/`, `docs/work/chord-elegance/ledger.md`, `docs/work/chord-elegance/tallies/` (new)
- **Exit state**: Every story in the batch is DONE, or BLOCKED with its reason. Every DONE story passes the checker.
- **Demonstration**: `node docs/work/chord-elegance/tools/check-story.mjs --batch a` reports every DONE story in the batch passing, and the batch's tally is written.
- **Demonstrated**: 2026-12-29, session e71aad: `node docs/work/chord-elegance/tools/check-story.mjs --batch a` gave "19 passing, 0 failures", with no story BLOCKED. The tally is in `tallies/batch-a.md`: 757 problems, 83 of them repeats of a confirmed failure. The platform defects are listed in `batch-a-review.md`. [verified: `check-story.mjs --batch a` rerun by the summary writer, "19 passing, 0 failures", exit 0, 2026-12-29 07:26; the counts match `tallies/batch-a.md`]
- **Status**: DONE

### Phase 5: Batch B — nineteen stories
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: The next nineteen stories in catalogue order
- **Entry state**: Phase 3 is DONE. Batch A does not have to come first.
- **Deliverable**: As in Batch A, for this batch's stories, with the tally in `docs/work/chord-elegance/tallies/batch-b.md` (new).
- **Files**: `docs/work/chord-elegance/corpus/`, `docs/work/chord-elegance/ledger.md`, `docs/work/chord-elegance/tallies/`
- **Exit state**: Every story in the batch is DONE, or BLOCKED with its reason. Every DONE story passes the checker.
- **Demonstration**: `node docs/work/chord-elegance/tools/check-story.mjs --batch b` reports every DONE story in the batch passing, and the batch's tally is written.
- **Demonstrated**: 
- **Status**: CURRENT (since 2026-12-29)

### Phase 6: Batch C — nineteen stories
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: The next nineteen stories in catalogue order
- **Entry state**: Phase 3 is DONE. No other batch has to come first.
- **Deliverable**: As in Batch A, for this batch's stories, with the tally in `docs/work/chord-elegance/tallies/batch-c.md` (new).
- **Files**: `docs/work/chord-elegance/corpus/`, `docs/work/chord-elegance/ledger.md`, `docs/work/chord-elegance/tallies/`
- **Exit state**: Every story in the batch is DONE, or BLOCKED with its reason. Every DONE story passes the checker.
- **Demonstration**: `node docs/work/chord-elegance/tools/check-story.mjs --batch c` reports every DONE story in the batch passing, and the batch's tally is written.
- **Demonstrated**: 
- **Status**: PENDING

### Phase 7: Batch D — nineteen stories
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: The next nineteen stories in catalogue order
- **Entry state**: Phase 3 is DONE. No other batch has to come first.
- **Deliverable**: As in Batch A, for this batch's stories, with the tally in `docs/work/chord-elegance/tallies/batch-d.md` (new).
- **Files**: `docs/work/chord-elegance/corpus/`, `docs/work/chord-elegance/ledger.md`, `docs/work/chord-elegance/tallies/`
- **Exit state**: Every story in the batch is DONE, or BLOCKED with its reason. Every DONE story passes the checker.
- **Demonstration**: `node docs/work/chord-elegance/tools/check-story.mjs --batch d` reports every DONE story in the batch passing, and the batch's tally is written.
- **Demonstrated**: 
- **Status**: PENDING

### Phase 8: Batch E — the last nineteen stories
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: The last nineteen stories, ending at e100
- **Entry state**: Phase 3 is DONE. No other batch has to come first.
- **Deliverable**: As in Batch A, for this batch's stories, with the tally in `docs/work/chord-elegance/tallies/batch-e.md` (new).
- **Files**: `docs/work/chord-elegance/corpus/`, `docs/work/chord-elegance/ledger.md`, `docs/work/chord-elegance/tallies/`
- **Exit state**: Every story in the batch is DONE, or BLOCKED with its reason. Every DONE story passes the checker. The ledger holds 100 rows, none PENDING or WRITING.
- **Demonstration**: `node docs/work/chord-elegance/tools/check-story.mjs --batch e` reports every DONE story in the batch passing, and the batch's tally is written.
- **Demonstrated**: 
- **Status**: PENDING

### Phase 9: The findings report
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: Turning 100 friction logs into a ranked list of findings, each with real Chord code
- **Entry state**: Phases 4 to 8 are DONE.
- **Deliverable**:
  - `docs/work/chord-elegance/findings.md` (new), built from a tally over every log. Entries that describe the same problem in different stories are joined into one finding. Each finding gives:
    - its kind, and the stories it occurs in;
    - the natural first attempt, word for word from a log;
    - what compiled, word for word from a story, with its path and line;
    - what it cost;
    - a plainer form, if one suggests itself, put as a question for David and not as a design;
    - its match in `docs/work/chord-elegance/synthesis/known-gaps.md` (an issue number or an OPEN ADR), or "new".
  - The findings are ranked by D11.
  - Separate sections cover what read well, the platform defects, the memory findings meant for the paused plan (D13), and what this kind of test cannot see.
  - A separate agent checks that every path and line in the report exists, and that every quoted line matches its source.
- **Files**: `docs/work/chord-elegance/findings.md` (new), `docs/work/chord-elegance/synthesis/known-gaps.md`, `docs/work/chord-elegance/tools/`
- **Exit state**: The report is written, every citation in it has been checked, and it has been put in front of David.
- **Demonstration**: The totals printed by `node docs/work/chord-elegance/tools/tally.mjs --all` match the counts in the report, and the checking agent reports no citation that fails to resolve.
- **Demonstrated**: 
- **Status**: PENDING

### Phase 10: David's rulings on the findings, issues filed, and the pointer handed back
- **Tier**: Medium
- **Budget**: 250
- **Domain focus**: Turning the findings David accepts into tracked work, and returning to the paused plan
- **Entry state**: Phase 9 is DONE.
- **Deliverable**:
  - David's ruling on each finding is recorded in `docs/work/chord-elegance/findings.md`: file it, add it to an existing issue, drop it, or hold it.
  - Issues are filed with `gh issue create` for the findings he says to file. Each issue carries its Chord code inline. Comments go on the existing issues he names.
  - `docs/work/chord-elegance/for-every-actor-remembers.md` (new) holds the memory findings for that plan's Phase 11, and a line pointing to it goes under that plan's header.
  - After this phase is flipped DONE, three closing steps run, in this order:
    1. `bash ~/.claude/scripts/plan-archive.sh chord-elegance` moves this directory to `docs/work/archive/chord-elegance/`.
    2. `docs/context/.current-plan` is set to `docs/work/every-actor-remembers/plan.md`.
    3. The `**Superseded by**` line is removed from that plan. Its Phase 11 is CURRENT, as it was when it was paused.
- **Files**: `docs/work/chord-elegance/findings.md`, `docs/work/chord-elegance/for-every-actor-remembers.md` (new), `docs/work/every-actor-remembers/plan.md`, `docs/context/.current-plan`
- **Exit state**: Every finding has David's ruling, and every filed issue is listed in the report with its number. The note for the paused plan is written. After the flip, the closing steps have run, and the next session starts on the memory plan's Phase 11.
- **Demonstration**: The report shows a ruling beside every finding. Each filed issue number opens with `gh issue view`.
- **Demonstrated**: 
- **Status**: PENDING
