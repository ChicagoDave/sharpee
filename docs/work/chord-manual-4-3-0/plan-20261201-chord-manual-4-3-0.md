# Session Plan: The Chord Manual at Chord 4.3.0 / Sharpee 5.8.0, built from the 4.1.0 edition, proven on the published toolchain, accepted by naive readers, and published on sharpee.net

**Created**: 2026-12-01
**Plan Status**: ACTIVE
**Overall scope**: A new edition of *The Chord Manual*, `docs/book/chord-v4.3.0/` with its companion folders at `tutorials/relighting/chord-v4.3.0/`, copied from the 4.1.0 edition and carried across the two breaking language changes since it (ADR-409, ADR-410) and the one new piece of author-visible output (the examinable lens's report in `sharpee test`). Then it is snippet-checked against the published 5.8.0 toolchain, accepted by a perfect naive-reader run, and published beside the 4.1.0 edition on sharpee.net. Goal, David, 2026-12-01: "we need to rebuild the Chord manual and naive test it again".
**Bounded contexts touched**: N/A (documentation, book tooling, website content; no `packages/` change)
**Key domain language**: N/A. Working vocabulary from the archived manual plan: edition, edition pin, companion folder, snippet check, tree run, naive-reader run, accepted list.

## Approach

- **Built from 4.1.0, which stays pinned.** The new edition and its companion folders start as copies of `docs/book/chord-v4.1.0/` and `tutorials/relighting/chord-v4.1.0/`. Nothing under either 4.1.0 path is edited, moved or deleted. ADR-409's Consequences say "The `chord-v4.1.0` tutorial folders stay the published 4.1.0 edition", and ADR-410's say "The pinned 4.1.0 manual is David's to update through naive testing". This plan is that update.
- **What changes between the editions** (the last three rows of `docs/architecture/chord-grammar-changes.md`; the comment at `packages/chord/src/version.ts:406` to `packages/chord/src/version.ts:431`):
  - **ADR-409 (4.2.0, never published).** Every thing and door declares `singular` or `plural`, and a person may. A bare declaration takes the locale's suffix rule for the other form, and `plural of <singular>` or `singular of <plural>` writes it where the analyzer refuses a bare one. Rendering reads the forms, and the noun matcher reads both numbers, so quoted replies can move.
  - **ADR-410 (4.3.0).** The `create` line holds the name and its aka words (`create the jars aka crocks, pots`, and `rooms Cell 1 to 3 aka cell`). The kind goes on line 2. The `aka` body line (`parse.removed-aka-line`) and the folded kind (`parse.removed-folded-kind`) are removed forms.
  - **The examinable lens rides `sharpee test` (ADR-408 D7, D8).** After the claims tier every tree run prints an "Examinable lens:" report (`packages/devkit/src/commands/test-lens.ts#runLensTier`), and `sharpee lens examinable` is a new command (`packages/devkit/src/cli.ts:57`). Every `sharpee test` report the book quotes will move.
  - **Nothing else the book must teach landed.** ADR-405 (an `emit` prints nothing) was published in 5.7.1, and the 4.1.0 edition already agrees with it. ADR-400 and ADR-401 are accepted and unbuilt. ADR-406 is a draft. The remaining commits since 5.7.1 are lens, World Index and IDE work, plus #840's diagnostic span fix.
- **Size, measured at plan time on the 4.1.0 copies.** The companion folders hold 1,740 `create` heads and 938 `aka` lines. The edition holds 306 `chord` fences, with `aka` body lines in 22 chapter files and folded heads in eight or more. Chapter 5 teaches the folded room head (`docs/book/chord-v4.1.0/parts/part-2/05-rooms-and-exits.md:28`). Chapter 6 teaches `plural` as a trait word (`docs/book/chord-v4.1.0/parts/part-2/06-things.md:84`), and so does chapter 9's list (`docs/book/chord-v4.1.0/parts/part-2/09-what-things-can-do-the-trait-words.md:3`).
- **Migration by hand.** Every edit to a `.story` file, a `.chord` file or a fence is an exact string. It is made with the Edit tool, or by an all-or-nothing applier that asserts each string matches exactly once in each file it is applied to. No regex and no pattern replacement is used (David, 2026-11-24: "No Regex - you have to do the migration the hard way"; standing feedback of 2026-09-29). Sites are found read-only, from the compiler's diagnostics and the snippet checker's failures. The migration changes declarations only. Story content, prose and puzzles change only where a chapter must teach the new form.
- **Which CLI the writing phases use.** Phases 1 to 4 run on the in-repo CLI, `packages/devkit/dist/cli.js`. At commit `45227ac0b` it prints "Sharpee 5.8.0 · Chord 4.3.0" (checked at plan time; npm still serves 5.7.1). That is the code PR #870 publishes. Phase 5 re-proves everything on the npm-installed 5.8.0. The precedent is the archived plan's ruling (a) of 2026-11-15, under which Phases 2 to 7 closed on in-repo runs and the published re-check followed. Approving this plan accepts the same split. If PR #870 gains platform commits before it merges, Phase 5's re-check is where any difference shows, and a moved reply there stops for David.
- **Failures and findings.** A failed build or test is reported, and the work waits. Nothing is retried in a loop. The book's text, the companion stories and their trees are this plan's own fixture: a failure caused by them is corrected, and a failure that points at the platform stops for David. A language gap or platform defect found while writing is filed as a GitHub issue. The passage waits, and the prose never works round it unless David rules so. No `packages/` file is touched without discussion first.
- **Commits.** A phase completion never commits. PR #870 is open from this branch, and a commit here would ride it. So where the first commit of this work lands (this branch, or `main` after David merges) is asked when David first asks for a commit.

## Decisions for David

**D-1. How the book treats the examinable lens.** Needed before Phase 4. Phase 2 records each companion folder's lens counts, so the ruling can rest on numbers.
  - **Ruled 2026-12-01 (David, session c0f22e: "a"), on the lens counts in `census.md` section 7:** option (a). Chapter 38 gains the lens section, taught on the Relighting as it stands, and every quoted `sharpee test` report carries the lens report as printed. Still open, and asked before Phase 4 quotes a report: what the book does with the false `"hobbs" -> Hobb` line that every folder from chapter 6 on prints (#852). The choices put to David were to wait for a #852 fix or to let the section call it a known false finding; Claude's recommendation was to wait for the fix. His "a" chose the option and did not rule on that line.
- (a) Chapter 38 gains a section that teaches the lens tier and `sharpee lens examinable` on the Relighting as it stands. Every `sharpee test` report in the book quotes the lens report exactly as printed. The Relighting's findings serve as the worked example, with no story change beyond what the section demonstrates.
- (b) As (a), but the Relighting is made lens-clean first, from the chapter where each flagged noun first appears. This changes stories, trees and quoted replies across many chapters.
- (c) One paragraph in chapter 38 names the report and says it never gates, with no section.
- Recommendation: (a). The report appears in every tree run a reader makes, so the book has to say what it is. Option (b) multiplies the re-recording before anyone has seen the findings.
- **Caveat on false findings.** Open issue #852 reports false Singular/plural findings on the other number of an aka word the prose never uses. A Relighting finding of that kind is a platform defect. The book does not teach it as a real finding, and how the quoted report handles it goes to David with the counts.

**D-2. The site: 4.3.0 beside 4.1.0, or in its place.** Needed before Phase 7.
- (a) Beside it. The 4.1.0 PDF, EPUB, web book, play build and companion folders stay served at their addresses. `/chord/manual` and `/play` move to 4.3.0, and the manual page names 4.1.0 as the earlier edition. `website/scripts/sync-chord-manual-companion.mjs` produces both editions' folders, which are gitignored and regenerated on every site build (`.gitignore:180`). Without that, the address the 4.1.0 book prints would 404 after the next deploy.
- (b) In its place. The 4.1.0 files are removed from `website/public/` (a delete list goes to David first), and the address the 4.1.0 book prints stops working.
- Recommendation: (a). It is what the listing page's own invariant expects ("A new edition gets a new directory and a new copy of this route beside it; the 4.1.0 address stays as printed", `website/src/app/chord-manual/4.1.0/relighting/page.tsx:15`). ADR-232 also says existing page URLs keep working.

**D-3. The cover.** Needed before Phase 5's PDF build, since the naive reader's PDF opens with it. The 4.1.0 cover is David's, in `book/chord-v4.1.0/` (front, back and wrap as PNG and PDF, with HTML sources), and its front reads "First Edition (for Chord 4.1.0)". `scripts/build-book.sh:93` looks for `book/<edition>/<edition>-cover.png` and builds without a cover when there is none.
- (a) The cover is copied to `book/chord-v4.3.0/` (new), with only the edition line changed (for example "Second Edition (for Chord 4.3.0)"). It is rendered from its HTML source the way the 4.1.0 files were and shown to David before any build uses it.
- (b) David supplies the new cover.
- (c) The 4.3.0 edition ships with no cover.
- Recommendation: (a), with the wording of the edition line David's.

**D-4. What the book calls the editor.** Needed before Phase 4 closes. The 4.1.0 edition says "Chord Writer" in 11 places, in seven files (`docs/book/chord-v4.1.0/frontmatter/01-how-to-read.md:101`, chapters 4, 37, 38, 39 and 40). The site is part-way through renaming the product to Chord Ava for its 2.0.0 release (#867, #869).
- (a) The book follows the name David settles for the 2.0.0 release, in every mention.
- (b) "Chord Writer" stays until a later edition.
- The edition still teaches the CLI only. Chapter 4's PENDING comment on the editor's steps (`docs/book/chord-v4.1.0/parts/part-1/04-build-play-read-an-error.md:16`) stays, and adding editor steps is out of scope.
- Recommendation: (a), once #867 settles the name.

**D-5. The six superseded part folders (#776).** Needed before Phase 1's copy. `part-2` to `part-7` hold no tree and are superseded by the chapter folders. They wait on a disposition (#776). "How to read this book" names all eight part folders.
  - **Ruled 2026-12-01 (David, session 755939: "I pick A", approving this plan with the six left out):** the 4.3.0 edition does not carry `part-2` to `part-7`. Its companion set is 37 folders, and wherever this plan says 43 copied folders it means those 37. Nothing under `tutorials/relighting/chord-v4.1.0/` changes, and #776 stays open for the 4.1.0 folders. "How to read this book" in the new edition is corrected to name the folders that exist.
- (a) All eight part folders are carried into `tutorials/relighting/chord-v4.3.0/` and migrated, as 4.1.0 has them. That makes 43 folders, 37 with a tree.
- (b) Only `part-1` and `part-8` (the two with trees) are carried. The text stops naming the other six. That makes 37 folders, all with a tree. Nothing under 4.1.0 is removed.
- Recommendation: (b). The six would be migrated by hand only to stay superseded. The demonstrations below give the counts for (a), and under (b) they read 37 folders and 37 exit 0.

## Dependencies and out of scope

- **The release chain (blocking Phases 5 to 7).** David merges PR #870 (`description-noun-lens` to `main`), then dispatches the `Publish to npm` workflow from `main` (`docs/core-concepts/README.md`, "Publishing to npm"). Claude never dispatches the real publish. The site deploys from `main` by David's step (`website/deploy.sh`). Phases 1 to 4 are not blocked.
- **If npm's `latest` moves past 5.8.0** before Phase 6's clean run, the reader's `npm install -g @sharpee/devkit` gets a different version. The run is not made, and the pin goes to David.
- **If ADR-400 or ADR-401 is built and published** before the clean run, chapter 36's hearing passages and the bell lines move. The plan stops for David.
- **#815 is still open.** A role hand-over on a turn that moves the player prints the wrong room heading and "can sees". Run 14 of the 4.1.0 edition met it. The run that closed that phase read a book carrying a caution, which David then ruled out of the published text ("it's really a small bug"). If a 4.3.0 run meets it, a perfect run is blocked, and the remedy (a platform fix, or the caution back in) is David's ruling again.
- **Related open work, not part of this plan:** #869 (rebuild the Chord Ava 2.0.0 disk images on the published 5.8.0 toolchain, then tag and upload); #867 (website download tiles); #868 (the remote deploy scripts are unproven against plover, so Phase 7's deploy is David's `website/deploy.sh` on the server); the Avalonia plan's Phase 7 (`docs/work/avalonia-feature-complete/plan-20261129-avalonia-feature-complete.md`, still live and superseded by this plan); #829 (sharpee.net still serves the 4.1.0 edition without the second-read fixes, which Phase 7's deploy also carries).
- **Out of scope:**
  - Any change under `docs/book/chord-v4.1.0/` or `tutorials/relighting/chord-v4.1.0/`.
  - The website's Chord guide pages, which stay unmigrated by David's deferral of 2026-11-28. The two story-loader suites that read them, `docs-adr-327-spelling` and `docs-adr-362-folds-load`, stay accepted red.
  - The print-on-demand interior (`build-book.sh … print`, #817).
  - Editor steps in chapter 4.
  - A 5.8.0 release note. `docs/releases/` has none at plan time, and it belongs to the release, not to this plan. If it is still missing when Phase 7 starts, whether Phase 7 writes it (as the 5.7.1 plan did) is asked of David.
  - CI gates, Dungeo, and `docs/unofficial/`.

## References consulted
- `docs/architecture/adrs/INDEX.md`. The ADR index, rebuilt for this plan by `adr-index.sh`: 414 records (31 OPEN, 151 IMPLEMENTED, 52 ABANDONED, 7 IGNORE, 173 unclassified), none of kind `product`. Opened: ADR-409 and ADR-410 to their Consequences (OPEN); ADR-400, ADR-401 and ADR-406 to their Status lines, each unbuilt (OPEN); ADR-404, ADR-405, ADR-407 and ADR-408 to their Consequences (IMPLEMENTED); ADR-074 and ADR-187 to their Consequences (IMPLEMENTED); ADR-232, ADR-244, ADR-257, ADR-395 to their Consequences and ADR-362 and ADR-385 to their ADR-410 and ADR-409 notes (unclassified). **Declared deviation:** the rule to open every OPEN and unclassified record (204 here) was not followed in full. The others are engine, parser, world-model, IDE and older Chord-language decisions, chosen out by title and Summary. This plan changes no code, and it teaches the language as the in-repo compiler at `45227ac0b` accepts it, which already carries them. ABANDONED and IGNORE records were not opened.
- `docs/architecture/adrs/adr-409-singular-and-plural-forms.md`. Every thing, person and door declares its number, with written forms where the suffix rules refuse. Rendering reads the forms. The 4.1.0 tutorial folders stay the published 4.1.0 edition.
- `docs/architecture/adrs/adr-410-create-line-holds-name-and-aka.md`. The aka words ride the create line and the kind goes on line 2. The aka line and the folded kind are removed forms. "The pinned 4.1.0 manual is David's to update through naive testing."
- `docs/architecture/adrs/adr-408-lens-findings-in-chord-writer.md`. "devkit's test command gains a tier, and every Run pays the lens's own budget". The lens never gates.
- `docs/architecture/adrs/adr-407-a-lens-reads-prose-through-the-story-language.md`. The lens reads prose through the story language's extractor and refuses a language with none. That is the vocabulary chapter 38's lens section (D-1) uses.
- `docs/architecture/adrs/adr-405-a-story-event-is-not-prose.md`. An `emit` prints nothing, published in 5.7.1. The 4.1.0 edition's chapter 37 already says so, so Phase 4 expects no move there. If one appears, it is a finding.
- `docs/architecture/adrs/adr-404-the-opening-is-a-routine-not-a-turn.md`. The opening is not a turn, and the 4.1.0 edition was rewritten for it. Turn numbers the book quotes ("at turn 82", the hunger rungs) are carried as they stand and move only if a run moves them.
- `docs/architecture/adrs/adr-074-ifid-requirements.md`. An IFID names the work across versions, so the new `chapter-40` keeps the Relighting's IFID (Phase 1).
- `docs/architecture/adrs/adr-187-devkit-author-only-split-inrepo-build.md`. The book documents the author workflow against `@sharpee/devkit`, so Phases 5 and 6 run the npm-installed devkit and never `./repokit`.
- `docs/architecture/adrs/adr-257-chord-language-version.md`. The language number is separate from the platform release train, and the docs carry a version header. So the edition is named by Chord's number, 4.3.0.
- `docs/architecture/adrs/adr-232-chord-first-web-presence.md`. Existing page URLs keep working, which bears on D-2.
- `docs/architecture/adrs/adr-244-website-minimal-scroll-ia.md`. New site material lands as section-sized pages. This plan adds one listing page and edits the manual page.
- `docs/architecture/adrs/adr-395-exploring-tests-run-on-test-stories.md`. Real stories do not gate platform work. The companion trees prove the manual's own quoted output only.
- `docs/architecture/adrs/adr-362-room-blocks-fold-for-density.md`. D1, the folded kind chapter 5 teaches, is superseded by ADR-410 D3. D2 to D5 stand.
- `docs/architecture/adrs/adr-385-one-noun-matcher.md`. Plurals come from the forms on the surface (ADR-409 note), so the player's words for a thing can move between editions.
- `docs/architecture/chord-grammar-changes.md`. The last three rows: ADR-409, ADR-410, and the 4.3.0 cut, with "4.2.0 … was never published".
- `docs/book/CLAUDE.md`. Binding under `docs/book/`: no em-dash in prose except in verbatim platform output; complete sentences; quoted output must match the published platform; `chord` and `shell` fences re-extracted after edits; appendices generated by `node scripts/generate-chord-appendices.cjs`, never hand-edited; the two aside kinds, with Inform 10 and TADS 3 claims checked against their documentation; a content edit is not done until the build is clean.
- `docs/work/archive/chord-manual/plan.md`. The method and the machinery, reused here: the per-phase demonstrations; ruling (a) of 2026-11-15 (in-repo CLI while writing); `scripts/check-chord-snippets.cjs`, `scripts/generate-chord-appendices.cjs` and `scripts/chord-manual-browser-check.cjs`; the naive brief, setup and reset scripts; "one clean run is the floor" (David, 2026-11-19); the publication steps.
- `docs/work/archive/chord-manual/game.md`. Content authority: Claude authors the Relighting within David's premise ("a story that lines up after Spellbreaker when magic and spells work again") and his gnusto ruling.
- `docs/work/archive/chord-manual/naive-prompt.txt`, `docs/work/archive/chord-manual/accepted-limitations.md`, `docs/work/archive/chord-manual/naive-setup.sh` and `docs/work/archive/chord-manual/naive-reset.sh`. Reused by Phase 6. Their pins are listed there: edition and companion paths at `docs/work/archive/chord-manual/naive-setup.sh:45` and `docs/work/archive/chord-manual/naive-setup.sh:48`, the brief path at `docs/work/archive/chord-manual/naive-setup.sh:49`, and the same three at `docs/work/archive/chord-manual/naive-reset.sh:68` to `docs/work/archive/chord-manual/naive-reset.sh:72`; the title-page check at `docs/work/archive/chord-manual/naive-prompt.txt:2`; the expected version line at `docs/work/archive/chord-manual/naive-prompt.txt:148` and in the accepted list's "Versions this run expects"; and "43 companion folders" in both scripts' headers.
- `docs/work/archive/chord-manual-prose-pass/plan.md`. The prose pass. Its fence comparator (`docs/work/archive/chord-manual-prose-pass/check-fences-unchanged.cjs`) proves that fences did not move, which this edition must do the opposite of, so it is not reused.
- `docs/work/archive/chord-manual-site-5-7-1/plan.md`. The re-pin precedent: npm install into a scratch prefix, the snippet check with `--sharpee-cli`, the 43 tree runs in scratch copies with `NODE_PATH` unset, the appendices regenerated on the installed CLI, `website/scripts/publish-chord-manual.mjs`, the local `curl` check, and the live check after David's deploy.
- `docs/work/thing-answers-both-numbers/plan-20261124-thing-answers-both-numbers.md`. How the in-repo stories were migrated (by hand, exact strings, an all-or-nothing checker, sites from diagnostics). Also David's deferral of the book and guide "until the IDE is working with my approval", lifted for the book by his goal of 2026-12-01. The guide pages stay deferred.
- `docs/core-concepts/README.md`. npm publishes only through the `Publish to npm` workflow dispatched from `main`.
- `docs/context/project-profile.md`. Versions move at publish. Publishing is the only CI exception. `docs/unofficial/` is never a source. Its manual lines name the 4.1.0 edition at 5.7.1.
- `docs/context/session-20261130-2349-description-noun-lens.md`. Key Decision 4 is the release chain this plan waits on. Its open items are #869, #867, #868, #865 and #829. Supersession was ruled "still live".
- `website/AGENTS.md`. Read the bundled Next.js docs before writing site code. Phase 7 adds one route.
- `docs/proposals/code-documentation-sweep.md`. The header convention for every script this plan edits. `docs/proposals/docs-consolidation.md`: P-9 (ACCEPTED) wants one active plan per work directory, so this plan has its own. This plan implements no proposal item.
- Product ADRs not consulted (no Scope intersection): none

## Phases

### Phase 1: The 4.3.0 edition and its companion folders copied from 4.1.0, the tooling pointed at them, the appendices generated, and a census of what the language change breaks
- **Tier**: Medium
- **Budget**: 250
- **Domain focus**: The edition pin, the book tooling, and measuring the migration.
- **Entry state**: This plan is approved, and D-5 is ruled. `node packages/devkit/dist/cli.js --version` prints "Sharpee 5.8.0 · Chord 4.3.0" (checked at plan time). Neither `docs/book/chord-v4.3.0/` (new) nor `tutorials/relighting/chord-v4.3.0/` (new) exists.
- **Deliverable**:
  - **The copies.**
    - The tracked files of `docs/book/chord-v4.1.0/` go to `docs/book/chord-v4.3.0/` (new), without `build/` or `web/`.
    - The tracked files of `tutorials/relighting/chord-v4.1.0/` go to `tutorials/relighting/chord-v4.3.0/` (new), without any `dist/`, and without `part-2` to `part-7` under D-5 (b).
    - `chapter-40`'s `relighting.config.json` keeps its IFID, since an IFID names the work across versions (ADR-074).
    - Nothing under the 4.1.0 paths changes.
  - **The pin lines in the new edition.**
    - `output-name` becomes `the-chord-manual-4.3.0`.
    - These copied lines move to "Chord 4.3.0, Sharpee 5.8.0": `book.yaml`'s header comment and subtitle (copied from `docs/book/chord-v4.1.0/book.yaml:33`); the title page (from `docs/book/chord-v4.1.0/frontmatter/00-title-page.md:6`), whose revision line (from `docs/book/chord-v4.1.0/frontmatter/00-title-page.md:8`) gets the day the phase runs; the copyright page (from `docs/book/chord-v4.1.0/frontmatter/00b-copyright.md:3`); and the preface (from `docs/book/chord-v4.1.0/frontmatter/00-preface.md:37`).
    - The companion addresses in "How to read this book" (from `docs/book/chord-v4.1.0/frontmatter/01-how-to-read.md:112` and `docs/book/chord-v4.1.0/frontmatter/01-how-to-read.md:119`) move to `chord-manual/4.3.0/`.
    - Chapter 4's quoted version and compose lines are quoted output. They are rewritten from a run in Phase 4, not by hand here.
  - **The tooling.**
    - `scripts/generate-chord-appendices.cjs:47` defaults to the new edition's `backmatter/`, so a run without `--out` can never overwrite the pinned 4.1.0 appendices.
    - `scripts/check-bare-story-install.cjs:47` defaults to the new `chapter-40`.
    - The header comments at `scripts/build-book.sh:17`, `scripts/extract-book-snippets.cjs:6` and `scripts/book-web-nav.cjs:22` name the new edition. #821's stale comment above `build_front_fragment` in `scripts/build-book.sh` is corrected in the same edit.
    - `scripts/check-chord-snippets.cjs` (which takes its snapshots from the edition's name, `scripts/check-chord-snippets.cjs:693`) and `scripts/chord-manual-browser-check.cjs` (which takes a folder argument) need no change.
    - The website scripts and the naive scripts are changed in the phases that run them (Phases 6 and 7).
  - **`docs/book/CLAUDE.md`.** Its Chord section names `chord-v4.3.0` as the edition being written, with its em-dash check and build commands, and says that `chord-v4.1.0` is a pinned edition and is not edited. Its line "no existing Chord material is a source" gains the one exception David's goal makes: the 4.3.0 edition is built from the 4.1.0 edition (2026-12-01).
  - **The appendices.** `node scripts/generate-chord-appendices.cjs` regenerates the seven appendices into the new edition from the in-repo sources. Expected moves: Appendix A (the create head's aka words, `plural of`, `singular of`), Appendix B (`singular` and `plural`), and Appendix G (gains `parse.removed-aka-line` and `parse.removed-folded-kind`). Any other moved line is reported before going on.
  - **The census**, written to `docs/work/chord-manual-4-3-0/census.md` (new). It is made with read-only commands and a scratch script, so the Bash tool carries no shell expansion. It records:
    - for each of the 43 copied folders, the in-repo `compose relighting.story --check` result and its error codes and counts;
    - the in-repo snippet check of the new edition, with its failures by chapter and code;
    - every prose passage that teaches the `aka` body line, the folded head or `plural` as a trait word;
    - every quoted `sharpee test`, `compose`, `sharpee --version` and `sharpee publish` block (each will move);
    - every "Chord Writer" mention (D-4).
  - D-2, D-3 and D-4 are put to David with the census. D-1 waits for Phase 2's lens counts.
- **Files**: `docs/book/chord-v4.3.0/` (new), `tutorials/relighting/chord-v4.3.0/` (new), `scripts/generate-chord-appendices.cjs`, `scripts/check-bare-story-install.cjs`, `scripts/build-book.sh`, `scripts/extract-book-snippets.cjs`, `scripts/book-web-nav.cjs`, `docs/book/CLAUDE.md`, `docs/work/chord-manual-4-3-0/`
- **Exit state**: The new edition renders to HTML under its own name, with the 4.3.0 pin on its title page. The 4.1.0 edition and folders are byte-for-byte unchanged and still build. The seven appendices are generated for 4.3.0, with each count matching its source. The census lists every site Phases 2 to 4 must touch.
- **Demonstration**: `scripts/build-book.sh chord-v4.3.0 html` exits 0 and writes the-chord-manual-4.3.0.html into the new edition's build folder, whose title page reads "Chord 4.3.0, Sharpee 5.8.0". `scripts/build-book.sh chord-v4.1.0 html` exits 0. `git status --porcelain docs/book/chord-v4.1.0 tutorials/relighting/chord-v4.1.0` prints nothing. `node scripts/generate-chord-appendices.cjs` prints "Sources at Sharpee 5.8.0 · Chord 4.3.0" and each appendix's count beside its source count, and a second run changes no file under the new edition's backmatter folder (shasum before and after).
- **Demonstrated**: 2026-12-01 (session 755939), on `main` at `90388e8fc` plus this phase's uncommitted files. `./scripts/build-book.sh chord-v4.3.0 html` → exit 0, wrote `docs/book/chord-v4.3.0/build/the-chord-manual-4.3.0.html`, which holds "Chord 4.3.0, Sharpee 5.8.0". `./scripts/build-book.sh chord-v4.1.0 html` → exit 0. `git status --porcelain docs/book/chord-v4.1.0 tutorials/relighting/chord-v4.1.0` → no output. `node scripts/generate-chord-appendices.cjs` → "Sources at Sharpee 5.8.0 · Chord 4.3.0", then A 216 rules/216, B 88 rows/88, C 77 actions/77, D 73 lines (no second count), E 31 rows/31, F 885 aliases/885, G 30 forms/30; a second run changed no file under the new backmatter folder (shasum before and after). Moved against 4.1.0: A, B (`singular` is the 44th trait word) and G (`parse.removed-aka-line`, `parse.removed-folded-kind`); C to F moved only their version line. Copies: 435 edition files; 292 of 298 companion files, 37 folders under D-5. The em-dash check prints the same 66 lines in both editions. Census: `docs/work/chord-manual-4-3-0/census.md` (all 37 folders fail `compose --check`; 305 of 306 fences fail the in-repo snippet check, 342 failures with snapshots; 57 quoted command blocks; 10 "Chord Writer" prose lines). [reported by session, unverified]
- **Status**: DONE

### Phase 2: The Relighting's 43 companion folders migrated to Chord 4.3.0, with singular and plural on every thing and door, aka words on the create line, no folded heads, and every tree passing
- **Tier**: Large
- **Budget**: 400 per session. At 1,740 heads and 938 aka lines this may span sessions.
- **Domain focus**: The running example's companion stories and their test trees.
- **Entry state**: Phase 1's exit state holds, and the census lists every failing site per folder.
- **Deliverable**:
  - **The stories.** Every `relighting.story`, `synonyms.chord` and `relighting.claims.chord` under `tutorials/relighting/chord-v4.3.0/` is migrated by hand, as the Approach describes:
    - each thing and door declares `singular` or `plural` on its kind line, with `plural of` or `singular of` where the analyzer refuses a bare declaration;
    - a person is declared only where the story needs its number;
    - each `aka` line folds into its create line;
    - each folded head is unfolded, with the kind on line 2.
  - **Order.** Folders go in chapter order, since each chapter's story is the one before it plus that chapter's additions, so a block's edit is written once and applied to each folder holding it, matching once per file.
  - **Trees.** `node packages/devkit/dist/cli.js test .` runs in every folder with a tree. When a card fails because a reply moved:
    - the move is recorded in `docs/work/chord-manual-4-3-0/moved-replies.md` (new), with the folder, the card, the reply before and after, and the cause read in source (rendering from the forms, the matcher's two-number reading, or something else);
    - the tree takes the new reply only when the cause is intended 4.3.0 behavior;
    - a move that looks like a defect is filed as a GitHub issue and stops for David, and no tree is re-recorded around it.
  - **The lens.** Every tree run now ends with "Examinable lens:". Each folder's finding counts go into the census for D-1, which is put to David at the end of this phase.
  - **The page.** After `node packages/devkit/dist/cli.js build relighting.story` in `chapter-37`, the browser check runs on the built page.
- **Files**: `tutorials/relighting/chord-v4.3.0/`, `docs/work/chord-manual-4-3-0/`
- **Exit state**: Every folder is gate-clean on the in-repo CLI. Every folder with a tree passes, and the claims hold. Every moved reply is recorded with its cause, and none was re-recorded around a suspected defect. D-1 has been put to David. The 4.1.0 folders are unchanged.
- **Demonstration**: A scratch loop over the 43 folders prints "gate-clean" for each from the in-repo CLI's compose with --check on that folder's story file, and totals the in-repo tree runs as "TOTAL 43 directories, 37 exit 0" (the six exit-2 folders being the tree-less part-2 to part-7). The chapter-38 run prints its "cards passing" line, and chapter-39 and chapter-40 print "claims: 3 of 3 held (seed 42)". The browser check, `scripts/chord-manual-browser-check.cjs` run on the new chapter-37 folder, ends with "0 failures". `git grep -n "^  aka " -- tutorials/relighting/chord-v4.3.0` prints nothing. `git status --porcelain tutorials/relighting/chord-v4.1.0` prints nothing.
- **Demonstrated**: 2026-12-01 (session c0f22e), on `main` at `be6c6fd73` plus this phase's uncommitted edits, in-repo CLI `Sharpee 5.8.0 · Chord 4.3.0`, 37 folders under D-5. A scratch loop running `node packages/devkit/dist/cli.js compose relighting.story --check` in each folder → "gate-clean" for each, "TOTAL 37 directories, 37 gate-clean". A scratch loop running `node packages/devkit/dist/cli.js test .` in each folder → "TOTAL 37 directories, 37 exit 0", no failing card. chapter-38 → "182 cards passing, 275 assertions passing"; chapter-39 and chapter-40 → "claims: 3 of 3 held (seed 42)". `node packages/devkit/dist/cli.js build relighting.story` in chapter-37 → exit 0, then `node scripts/chord-manual-browser-check.cjs tutorials/relighting/chord-v4.3.0/chapter-37` → "21 passing, 0 failures". `git grep -n "^  aka " -- tutorials/relighting/chord-v4.3.0` → no output. `git status --porcelain tutorials/relighting/chord-v4.1.0` → no output. The migration is 1,456 exact-string edits across the 37 `relighting.story` files (two lists applied by an all-or-nothing applier that asserts one match per file, plus one Edit), and the diff holds only `create`, `aka` and kind lines; `shelves` is `plural of shelf` and `skiff` is `singular of skiffs`. No reply moved (`moved-replies.md`); lens counts are in `census.md` section 7; the two Singular/plural findings are false and are on #852. D-1 put to David at the end of the phase. [reported by session, unverified — no event-log row; partly re-run by work-summary-writer 2026-12-02T00:05Z: compose --check loop → "TOTAL 37 directories, 37 gate-clean"; chapter-38 → "182 cards passing, 275 assertions passing"; chapter-40 → "claims: 3 of 3 held (seed 42)"]
- **Status**: DONE

### Phase 3: Every chord fence in the 4.3.0 edition migrated and proven, and the chapters that taught the removed forms rewritten to teach the aka head and singular and plural
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: The book's Chord examples and the passages that teach declaration and naming.
- **Entry state**: Phase 2's exit state holds.
- **Deliverable**:
  - **The fences.** Every `chord` fence under `docs/book/chord-v4.3.0/frontmatter/` and `docs/book/chord-v4.3.0/parts/` is migrated to match its companion block, with the same exact-string discipline. Fragments are migrated the same way. So are the snippet harness files (`world.story`, `books.chord`, `fences/` under the edition's `snippet-harness/`). A fence that shows a refusal is re-run, and its quoted diagnostic is replaced from the run.
  - **The teaching.** The census confirms the list, which at plan time is:
    - chapter 5: a room's kind goes on the line under its create head, and the folded head is gone;
    - chapter 6: every thing declares `singular` or `plural`; what a bare declaration works out, which endings it refuses, and `plural of` / `singular of`; aka words on the create line;
    - chapter 3: the player's aka words;
    - chapter 8: doors declare their number;
    - chapter 9: the trait-word list no longer counts `plural` as a trait word;
    - chapter 11: a room group's aka words;
    - chapter 21: a thing's words on its head line; the forms a player can type for it; a written form outranks a worked-out one;
    - chapters 24 and 26: kinds and people.
    - Each new construct gets its Under the Hood line from published outputs only.
  - **Re-extraction.** `node scripts/extract-book-snippets.cjs` runs from the edition directory.
  - **Findings.** Every language gap the chapters expose is filed as a GitHub issue and listed in the phase's work summary.
- **Files**: `docs/book/chord-v4.3.0/frontmatter/`, `docs/book/chord-v4.3.0/parts/`, `docs/book/chord-v4.3.0/snippet-harness/`, `docs/book/chord-v4.3.0/code-snippets/`
- **Exit state**: Every fence in the edition compiles and loads on the in-repo 4.3.0 toolchain. No fence and no passage teaches a removed form, except as a removed form. The chapters that introduce declaration and naming teach the 4.3.0 forms.
- **Demonstration**: `node scripts/check-chord-snippets.cjs docs/book/chord-v4.3.0/` exits 0 and prints "snapshots: 43 of 43 load" and "every fence is proven". `git grep -n "^  aka " -- docs/book/chord-v4.3.0/parts docs/book/chord-v4.3.0/snippet-harness` prints nothing. `grep -rn "—" docs/book/chord-v4.3.0/frontmatter docs/book/chord-v4.3.0/parts` hits only verbatim platform output. `scripts/build-book.sh chord-v4.3.0 html` exits 0.
- **Demonstrated**: 2026-12-01 (session c0f22e), on `main` at `d46eb7a8a` plus this phase's uncommitted edits, in-repo CLI `Sharpee 5.8.0 · Chord 4.3.0`. `node scripts/check-chord-snippets.cjs docs/book/chord-v4.3.0` → exit 0, "total 306 … 2 complete, 231 snapshot, 73 fragment, 0 waiting, 0 failed", "snapshots: 37 of 37 load" (37 under D-5), "every fence is proven". `git grep -n "^  aka " -- docs/book/chord-v4.3.0/parts docs/book/chord-v4.3.0/snippet-harness docs/book/chord-v4.3.0/frontmatter` → no output. `grep -rn "—" docs/book/chord-v4.3.0/frontmatter docs/book/chord-v4.3.0/parts` → 68 lines: the 66 the 4.1.0 edition has, plus two verbatim compiler messages new in chapter 6. `./scripts/build-book.sh chord-v4.3.0 html` → exit 0. `node scripts/extract-book-snippets.cjs` from the edition → "Wrote 362 snippets". `pnpm exec vitest run --config scripts/vitest.config.ts scripts/__tests__/check-chord-snippets.test.ts` → "Tests 22 passed (22)". After the aka change below: 37 of 37 folders gate-clean, 37 of 37 tree runs exit 0, lens counts unchanged. **Departures from the plan as written:** (1) `scripts/check-chord-snippets.cjs` did need a change, since its block-name reader and its wrapping contexts used the folded head; `blockKey` now ends the name at the aka words, and the contexts put the kind on line 2 with `singular`. (2) The fence count is still 306, but not the same 306: chapter 5's fence teaching the folded head is removed with its paragraph (8 fences to 7), and chapter 6 gains the `singular of shelves` example (9 to 10). (3) Chapter 6 teaches that the number supplies the name's other form, so the aka words that only repeated it were dropped from the book and the companion folders: `gates` on the gate, `shutters` on the shutter, `shelf` on the shelves (73 exact-string edits). (4) Chapters 3, 21, 24 and 26 needed no teaching change: the census found no passage in them that teaches a removed form, and chapter 6 now carries what the plan placed in chapter 21. Rewritten: chapter 5 (the kind on line 2), chapter 6 (number, the other form, `singular of` and `plural of`, aka words on the create line, an Under the Hood line on `forms`), and one passage each in chapters 1, 8, 9, 10 and 11 (the group line's aka words). Filed: #871 (an aka word in the other number gets a nonsense form). Quoted line numbers in existing `text` blocks are not re-recorded here; that is Phase 4. [verified: event row "Tests passed — 1 passed 22 passed" at 2026-12-02T00:19:59Z, after the last edit to `scripts/` at 00:13:18Z; re-run by work-summary-writer: `node scripts/check-chord-snippets.cjs docs/book/chord-v4.3.0` → exit 0, "total 306 … 2 complete, 231 snapshot, 73 fragment, 0 waiting, 0 failed", "snapshots: 37 of 37 load", "every fence is proven" (2026-12-02T00:27Z) — the count is 306, not 305 as written above and in departure (2): chapter 5 lost its folded-head fence (8 → 7) and chapter 6 gained one (9 → 10), and the session's own scratch output reads 306 too; aka grep over the edition and `tutorials/relighting/chord-v4.3.0` → no output; em-dash grep → 68 lines; compose --check loop → "TOTAL 37 directories, 37 gate-clean" (00:27:48Z); chapter-40 `test .` → "182 cards passing, 277 assertions passing", "claims: 3 of 3 held (seed 42)", "by class Not answered 147, Described 26, Singular/plural 1" (00:27:53Z). The build-book run, the snippet extraction and the other 36 tree runs have no event row: reported by session, unverified]
- **Status**: DONE

### Phase 4: Every quoted reply and report re-recorded on 4.3.0, the lens taught, the asides checked, and the whole edition rendered
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: The book's accuracy rule (quoted output exactly as the toolchain prints it) and the one new author-facing report.
- **Entry state**: Phase 3's exit state holds. D-1 is ruled, and D-4 is ruled or is settled before this phase closes.
- **Deliverable**:
  - **Re-recording.** Every quoted block in the census is replayed on the in-repo CLI against the 4.3.0 companion folders and replaced from the run:
    - chapter 4's version, compose and load lines (copied from `docs/book/chord-v4.1.0/parts/part-1/04-build-play-read-an-error.md:41`, `docs/book/chord-v4.1.0/parts/part-1/04-build-play-read-an-error.md:65` and `docs/book/chord-v4.1.0/parts/part-1/04-build-play-read-an-error.md:253`);
    - every play transcript that `docs/work/chord-manual-4-3-0/moved-replies.md` names;
    - every `sharpee test` report, which now ends with the lens report;
    - chapter 22's `sharpee messages` count line;
    - chapter 40's `sharpee publish` sizes and file counts.
  - **The lens**, taught as D-1 rules.
  - **The editor's name**, as D-4 rules.
  - **The asides.** Every `from-another-system` aside that is new or changed (Inform 10 and TADS 3 on plural names and synonyms, at least) is checked against that system's own documentation before the phase closes. The web fetch this needs is asked of David first, as it was on 2026-11-15.
  - **Open issues against the 4.1.0 text.** Each is given a disposition in the new edition. #789 (the PDF hides what chapters 29, 30 and 33 to 35 leave out) and #831 (the CC0 address prints as plain text and breaks) are book defects and are fixed. #830 asks whether chapters 11 and 21 should keep two promises by teaching the forms, which is put to David. Each disposition is recorded in the phase's Progress entry, and the 4.1.0 issues stay open for the 4.1.0 edition.
  - **Reading list.** The new and rewritten sections are listed in the phase's Progress entry for David's reading.
  - **The render.** `scripts/build-book.sh chord-v4.3.0 all` writes the HTML, EPUB and PDF.
- **Files**: `docs/book/chord-v4.3.0/frontmatter/`, `docs/book/chord-v4.3.0/parts/`, `docs/book/chord-v4.3.0/code-snippets/`, `tutorials/relighting/chord-v4.3.0/`, `docs/work/chord-manual-4-3-0/`
- **Exit state**: Every quoted line in the edition was produced by a run on the 4.3.0 toolchain, and each new aside claim is checked. No stub remains. The whole edition renders in three formats, the em-dash check is clean, and no hand-written line names Chord 4.1.0 or Sharpee 5.7 as this edition's pin. Everything the published re-check needs is in place.
- **Demonstration**: `scripts/build-book.sh chord-v4.3.0 all` exits 0 and writes the HTML, EPUB and PDF. `pdftotext` on the PDF finds "Chord 4.3.0" and no "Sharpee 5.7". `git grep -n "Sharpee 5.7" -- docs/book/chord-v4.3.0/frontmatter docs/book/chord-v4.3.0/parts` prints nothing. `grep -rn "not yet written" docs/book/chord-v4.3.0/frontmatter docs/book/chord-v4.3.0/parts` prints nothing. The em-dash check hits only verbatim platform output. `node scripts/check-chord-snippets.cjs docs/book/chord-v4.3.0/` still prints "every fence is proven".
- **Demonstrated**: 
- **Status**: CURRENT (since 2026-12-01)

### Phase 5: The edition proven on the published Sharpee 5.8.0 (BLOCKED until npm serves 5.8.0)
- **Tier**: Medium
- **Budget**: 250
- **Domain focus**: The snippet check and the tree runs against the toolchain a reader installs.
- **Entry state**: Phase 4's exit state holds, and D-3 is ruled. **Blocked until** David has merged PR #870 and dispatched the real `Publish to npm` run from `main`, so that `npm view @sharpee/devkit dist-tags.latest --prefer-online` prints `5.8.0` and an install of `@sharpee/devkit@5.8.0` completes. The 5.7.0 publish took about five minutes for the registry to serve every package.
- **Deliverable**:
  - **Install.** `@sharpee/devkit@5.8.0` is installed from npm into a scratch prefix under the session scratchpad. Its `--version` prints "Sharpee 5.8.0 · Chord 4.3.0".
  - **Snippet check.** `node scripts/check-chord-snippets.cjs docs/book/chord-v4.3.0/ --sharpee-cli <installed cli.js>` runs.
  - **Tree runs.** The installed `sharpee test .` runs, with `NODE_PATH` unset, in a scratch copy of each of the 43 folders (a scratch script).
  - **Appendices.** `node scripts/generate-chord-appendices.cjs --sharpee-cli <installed cli.js>` should move nothing, since the in-repo build was already 5.8.0. Any moved line is reported.
  - **Bare install.** The precedent check runs: `npm install -g --prefix <scratch> @sharpee/devkit@5.8.0`, then, from a copy of `chapter-40` with no `package.json`, `sharpee build`, `sharpee publish` and a piped `play`.
  - **Browser check** on a `chapter-37` page built by the installed command.
  - **If replies moved.** A quoted reply that differs between the in-repo and the published CLI stops the phase for David.
  - **Cover and PDF.** The cover is placed as D-3 rules, and the PDF is rebuilt for Phase 6.
- **Files**: `docs/book/chord-v4.3.0/backmatter/`, `docs/book/chord-v4.3.0/parts/`, `book/chord-v4.3.0/` (new), `docs/work/chord-manual-4-3-0/`
- **Exit state**: The npm-installed 5.8.0 loads all 43 companion snapshots, proves every fence, passes every tree with its claims, and builds, publishes and plays the finished story from a bare folder. The PDF a naive reader gets is built from this state.
- **Demonstration**: The installed CLI's `--version` prints "Sharpee 5.8.0 · Chord 4.3.0". The snippet check with `--sharpee-cli` set to it exits 0 and prints "snapshots: 43 of 43 load" and "every fence is proven". The 43 tree runs total "TOTAL 43 directories, 37 exit 0". `git status --porcelain docs/book/chord-v4.3.0/backmatter` prints nothing after the regeneration. The bare-folder build, publish and piped play each exit 0. The browser check ends with "0 failures". `scripts/build-book.sh chord-v4.3.0 all` exits 0.
- **Demonstrated**: 
- **Status**: PENDING

### Phase 6: Naive-reader acceptance runs (BLOCKED on Phase 5, and on David at the keyboard for each run)
- **Tier**: Large
- **Budget**: 400 per session. Runs repeat until one is perfect, so this phase may span sessions.
- **Domain focus**: The acceptance gate. A reader with no repository context follows the book literally, on the published toolchain.
- **Entry state**: Phase 5's exit state holds, and the PDF in the edition's `build/` is the one Phase 5 built. David is available to log in to the container and start each run.
- **Deliverable**:
  - **The brief and scripts**, copied from the archive into `docs/work/chord-manual-4-3-0/` and changed only where they pin the edition:
    - `naive-prompt.txt` (new): the title-page check reads "Chord 4.3.0, Sharpee 5.8.0", and the expected version line reads `Sharpee 5.8.0 · Chord 4.3.0`;
    - `accepted-limitations.md` (new): the header and "Versions this run expects" carry the same pin. The accepted list is otherwise carried over, and any change to it is David's ruling, made before a run, never after one;
    - `naive-setup.sh` (new) and `naive-reset.sh` (new): EDITION and COMPANION point at the 4.3.0 paths, BRIEF at the new brief, and the PDF-missing message names the new edition. The folder count in their headers is corrected if D-5 changed it.
  - **Each run.** David logs in and starts each run in a container that `naive-setup.sh` made or `naive-reset.sh` returned to its starting state. Its log lands in `docs/work/chord-manual-4-3-0/naive-runs/` (new).
  - **After each run.** The log is read whole. Each finding is fixed in the book or the companion, or filed as a platform issue for David. The PDF is rebuilt, the snippet check is re-run with the installed 5.8.0, and the next run is prepared.
  - **Closing.** The phase closes only on a completed perfect run: every chapter PASS, zero BLOCKED, zero deviations, and nothing reported outside the accepted list as it stood before the run. It is never closed by accepting a finding after the fact (David, 2026-11-17; "one clean run is the floor", 2026-11-19).
- **Files**: `docs/work/chord-manual-4-3-0/`, `docs/book/chord-v4.3.0/`, `tutorials/relighting/chord-v4.3.0/`
- **Exit state**: The newest run is perfect by the brief's definition. The PDF it read is the PDF in the edition's build folder, or every change since is listed for David.
- **Demonstration**: The newest log under `docs/work/chord-manual-4-3-0/naive-runs/` (new) has a summary table showing every chapter at PASS, 0 PASS-WITH-ISSUES, 0 BLOCKED and 0 deviation entries. `grep -c "^STATUS: PASS$"` on that log prints 41 (the 40 chapters and the front matter), and no STATUS line reads anything else. The Demonstrated line names the log and the PDF's SHA-1.
- **Demonstrated**: 
- **Status**: PENDING

### Phase 7: Publication on sharpee.net beside the 4.1.0 edition (BLOCKED on Phase 6, on the work reaching `main`, and on David's deploy)
- **Tier**: Medium
- **Budget**: 250
- **Domain focus**: The site's copy of the manual, its companion folders and its playable Relighting.
- **Entry state**: Phase 6's exit state holds, and D-2 is ruled. The work is committed at David's word. For the live half, it is on `main`, which `website/deploy.sh` pulls.
- **Deliverable** (written for D-2 (a); D-2 (b) replaces the "beside" items with a delete list for David):
  - **Render.** `scripts/build-book.sh chord-v4.3.0 all` and `scripts/build-book.sh chord-v4.3.0 web`.
  - **The site scripts.**
    - `website/scripts/publish-chord-manual.mjs` (VERSION at `website/scripts/publish-chord-manual.mjs:40`) and `website/scripts/publish-relighting.mjs` (at `website/scripts/publish-relighting.mjs:36`) move to 4.3.0. Each is run.
    - `website/scripts/sync-chord-manual-companion.mjs` (at `website/scripts/sync-chord-manual-companion.mjs:40`) produces both editions' folders. A Behavior Statement comes before that edit.
    - The printable interior is never copied.
  - **Pages.**
    - `website/src/app/chord-manual/4.3.0/relighting/page.tsx` (new) is a copy of the 4.1.0 listing route, written after reading the bundled Next.js docs (`website/AGENTS.md`).
    - `website/src/app/chord/manual/content.mdx` (from `website/src/app/chord/manual/content.mdx:4` onward) names Chord 4.3.0 and Sharpee 5.8.0, links the 4.3.0 downloads and web book, and keeps a link to the 4.1.0 edition. Its revision line matches the title page, which `website/scripts/publish-chord-manual.mjs` guards.
    - `website/src/app/play/page.tsx:47` moves to the 4.3.0 play build.
  - **Local check.** `npm --prefix website run build`, then a local serve answering `curl`.
  - **Deploy and live check.** The deploy is David's (`website/deploy.sh` on the server). Once he says it is done, the live pages are requested and the results recorded inline, dated.
- **Files**: `website/scripts/publish-chord-manual.mjs`, `website/scripts/publish-relighting.mjs`, `website/scripts/sync-chord-manual-companion.mjs`, `website/src/app/chord-manual/`, `website/src/app/chord/manual/content.mdx`, `website/src/app/play/page.tsx`, `website/public/downloads/`, `website/public/chord-manual/`
- **Exit state**: sharpee.net serves the 4.3.0 manual page, downloads, web book, companion folders and playable Relighting. Every 4.1.0 address still answers.
- **Demonstration**: `npm --prefix website run build` exits 0 and lists "/chord/manual" and "/chord-manual/4.3.0/relighting" among its routes. The local serve answers `curl` with 200 for "/chord/manual" (its body naming "Sharpee 5.8.0"), "/downloads/the-chord-manual-4.3.0.pdf", the EPUB, "/chord-manual/4.3.0/book/index.html", "/chord-manual/4.3.0/relighting", "/chord-manual/4.3.0/play/index.html", and still "/chord-manual/4.1.0/relighting" and "/downloads/the-chord-manual-4.1.0.pdf". After David's deploy, `curl -sL https://sharpee.net/chord/manual` returns 200 naming Sharpee 5.8.0, and the live 4.3.0 PDF's SHA-1 equals the repository copy's.
- **Demonstrated**: 
- **Status**: PENDING

When the last phase is DONE, the plan is archived by hand (`git mv` to `docs/work/archive/`, then remove `docs/context/.current-plan`), because `plan-archive.sh` expects a file named `plan.md` (#539).
