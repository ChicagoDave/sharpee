# Session Plan: Every author-facing document brought up to Sharpee 5.8.2, Chord 4.4.0 and Chord Ava 3.1.1

**Created**: 2026-12-18
**Plan Status**: ACTIVE
**Overall scope**: David lifted the documentation hold today ("now we can update all the docs"). Every author-facing document is brought up to what was released on 2026-12-18: the sharpee.net pages (the Chord guide, reference, stdlib pages, cookbook, getting started, the Fernhill tutorial, the Chord Ava pages, the platform pages, the home page, roadmap and releases), release notes for 5.8.0, 5.8.1 and 5.8.2, *The Chord Manual*, the Chord primer, the repository's README files, and (by David's ruling on Q5) the Sharpee book v2.0.0 and the familyzoo tutorial. The plan ends in the language phase. Publication (the site deploy, any Chord Ava rebuild, the manual's naive-reader runs) follows it, as Q7 asks.
**Bounded contexts touched**: N/A (documentation, site content and book tooling; no `packages/` source change, and the two `packages/` file edits the docs need are put to David as Q6)
**Key domain language**: N/A. Working vocabulary: doc set, fence (a `chord` code block in a page), removed form, edition, edition pin, companion folder, snippet check, tree run, naive-reader run, accepted red.

## References consulted
- `docs/architecture/adrs/INDEX.md`: the ADR index, rebuilt for this plan by `adr-index.sh`. 420 records: 54 OPEN, 288 IMPLEMENTED, 69 ABANDONED, 9 IGNORE, 0 unclassified; 0 of kind `product`. Opened: all 54 OPEN records to their Consequences (extracted by a scratch script and read), and 16 IMPLEMENTED records whose Summary bears on documentation. ABANDONED and IGNORE records were not opened.
- `docs/architecture/adrs/adr-409-singular-and-plural-forms.md`: every thing and door declares `singular` or `plural` (4.2.0, shipped in 5.8.0); the `chord-v4.1.0` tutorial folders stay the published 4.1.0 edition.
- `docs/architecture/adrs/adr-410-create-line-holds-name-and-aka.md`: aka words go on the `create` line and the kind on line 2; the aka body line and the folded kind are removed forms. "The language docs move with it", including "the Chord guide pages that teach the fold". "The pinned 4.1.0 manual is David's to update through naive testing."
- `docs/architecture/adrs/adr-413-the-prologue-is-a-phrase-carried-as-prose.md`: "The manual's chapter 2 and the guide's story-header page describe the prologue", held under issue 940 until now.
- `docs/architecture/adrs/adr-415-the-compiler-reports-phrase-uses-and-chord-ava-edits-phrases.md`: Chord Ava's work tabs are seven (Phrases added); a phrase name at a rank's `says`, a hunger band's `says` and a channel's `return phrase` is now checked.
- `docs/architecture/adrs/adr-411-chord-ava-right-side-layout.md`: Chord Ava's window as documented on the Chord Ava pages; its Scope names `website/src/app/chord-writer` and `tools/ide/web/docs-tab/build.mjs`.
- `docs/architecture/adrs/adr-281-chord-writer-embedded-help.md`: the app carries its documentation offline, so "Book/reference edits reach writers only via app releases" (Q3).
- `docs/architecture/adrs/adr-359-every-entity-names-its-kind.md`: the kind list the guide teaches is the whole `KIND_NOUNS` set, with nothing special-cased.
- `docs/architecture/adrs/adr-246-chord-perception-predicates.md` and `docs/architecture/adrs/adr-406-a-room-group-gives-each-room-its-own-things.md`: each names a doc change for when it ships. Neither is built, so no page describes them.
- OPEN records read to their Consequences with no bearing on this plan, because each is an unbuilt engine, client, language or IDE proposal and the docs describe only what shipped: ADR-016, 034, 040, 043, 049, 057, 061, 083, 098, 100, 102, 103, 111, 112, 116, 122, 127, 136, 139, 147, 154, 171, 217, 219, 220, 223, 225, 243, 263, 285, 311, 316, 317, 319, 323, 324, 331, 333, 354, 358, 363, 364, 381, 400, 401.
- `docs/architecture/adrs/adr-414-brackets-in-chord-prose-and-registered-class-names.md`: brackets in prose and `define browser classes` (4.4.0); `docs/core-concepts/README.md`'s line for `@sharpee/text-blocks` already corrected.
- `docs/architecture/adrs/adr-327-explicit-references.md`: the site's Chord and tutorial trees and the Docs tab bundle built from them carry the spelling; `docs-adr-327-spelling` is the standing drift gate.
- `docs/architecture/adrs/adr-362-room-blocks-fold-for-density.md`: D1 (the folded kind) is superseded by ADR-410; D2 to D5 stand, so the `exits:` fold is still taught.
- `docs/architecture/adrs/adr-272-grammar-documentation-surfaces.md`: derived grammar blocks are repokit-owned and freshness-gated; a new vocabulary page joins `docs-examples-load` automatically and is load-tested by default.
- `docs/architecture/adrs/adr-244-website-minimal-scroll-ia.md`: new site material lands as section-sized pages under a landing.
- `docs/architecture/adrs/adr-232-chord-first-web-presence.md`: existing page URLs keep working.
- `docs/architecture/adrs/adr-257-chord-language-version.md`: the docs carry a version header; the language number is separate from the platform release, so a manual edition is named by Chord's number.
- `docs/architecture/adrs/adr-279-chord-writer-packaging.md`: the app versions independently of the platform and the language, and one clear sentence names the triangle wherever the app is introduced.
- `docs/architecture/adrs/adr-187-devkit-author-only-split-inrepo-build.md`: author docs document `@sharpee/devkit`; published-toolchain proofs use the npm install, never `./repokit`.
- `docs/architecture/adrs/adr-191-play-it-now-browser-playground.md`: the hosted playground bundle is version-pinned to each release.
- `docs/architecture/adrs/adr-233-chord-go-live-gate.md`: an umbrella; nothing in it constrains this plan beyond its children.
- `docs/architecture/adrs/adr-380-a-passage-is-a-block-with-a-grammar.md`: the guide's exits and vehicle pages and the Docs tab follow the passage block (already landed; checked again by the census).
- `docs/architecture/adrs/adr-395-exploring-tests-run-on-test-stories.md`: examples that need running use `test-stories/`; real stories other than Dungeo do not gate.
- `docs/architecture/adrs/adr-397-never-is-removed-from-the-claims-language.md`: the manual's claims chapter teaches positive claims and locks only.
- `docs/architecture/adrs/adr-404-the-opening-is-a-routine-not-a-turn.md`: the manual quotes turn numbers and its trees record them; "A release is needed before a naive run can see any of this", which 5.8.2 now is.
- `docs/architecture/adrs/adr-412-chord-ava-windows-release-by-hand.md`: a Windows Chord Ava release needs David at his PC (Q3).
- `docs/context/project-profile.md`: versions move at publish; publishing is the only CI exception; `docs/unofficial/` is never a source; profile dated 2026-12-14, inside seven days.
- `docs/context/session-20261218-1931-main.md`: open items 929, 967, 966, 965, 932; "do not deploy sharpee.net from main until the 3.1.1 files are uploaded".
- `docs/proposals/code-documentation-sweep.md`: the header convention (logic first, then a `References:` block) for the one script this plan writes. `docs/proposals/docs-consolidation.md`: P-9 is ACCEPTED and held by David ("hold 9"). This plan implements no proposal item.
- `docs/book/CLAUDE.md`: binding under `docs/book/` (no em dash in prose except verbatim platform output; complete sentences; quoted output matches the published platform; fences re-extracted; appendices generated; a content edit is not done until the build is clean; `chord-v4.1.0` is pinned and not edited).
- `docs/work/archive/chord-manual-4-3-0/plan-20261201-chord-manual-4-3-0.md`: the method and machinery this plan reuses for the manual (snippet check, tree runs in scratch copies, published-toolchain proof, cover, publication beside the earlier edition).
- `packages/chord/src/version.ts`, `docs/architecture/chord-grammar-changes.md` and `tools/ide/project.yml`: the lists of language changes since 4.2.0 and of Chord Ava releases 2.0.0 to 3.1.1.
- `website/AGENTS.md`: read the bundled Next.js docs before writing site code (Phases 6 and 9 add or change routes).
- Product ADRs not consulted (no Scope intersection): none

## Survey (measured 2026-12-18 at `a59909c5a`)

The working tree also holds one uncommitted edit, `website/src/components/download-card.tsx`, which is the main session's 3.1.1 download work. This plan does not touch it.

### The site (`website/src/app/`): 178 pages, 261 Chord fences

| What | Count | Where |
|---|---|---|
| Pages | 178 (`chord` 160, `learn` 8, `chord-writer` 5, `sharpee` 3, `privacy` 1, `style-guide` 1) | `website/src/app/` |
| Indented `aka` body lines, removed in 4.3.0 (`parse.removed-aka-line`) | 130 lines in 67 pages | e.g. `website/src/app/chord/content.mdx:12`; 12 pages under `website/src/app/chord/guide/world/` |
| Folded kinds, removed in 4.3.0 (`parse.removed-folded-kind`) | 6 in 2 pages | `website/src/app/chord/guide/world/creating-things/content.mdx:22` still teaches it as a current form; `website/src/app/chord/guide/world/exits-and-blocked-exits/content.mdx` |
| Fences that stop at a parse error | 117 of 261 | 83 of them are blocked by the two removed forms alone and are not pinned by the spelling suite; the other 34 are the suite's 33 pinned partial fences and the style guide's one |
| `analysis.singular-plural-missing` among fences that get past parsing | 184 in 73 pages (and 1 `-unsafe-ending`) | more will surface once the 83 parse-blocked fences parse |
| `analysis.missing-phrase` | 92 in 28 pages | mostly partial-fence noise; Phase 1 sorts out which are the new 4.4.0 checks |
| Brackets in prose, `define browser classes`, the Phrases tab, phrase pills | 0 pages | the one "square brackets" hit is optional words in `define action` |
| The prologue as phrase prose (issue 940) | not described | `website/src/app/chord/guide/world/the-story-header/content.mdx` says "Literal prose, or a bare phrase name" |
| Removed forms of 4.2.0 and 4.3.0 on the migration page | 0 rows | `website/src/app/chord/guide/tooling/migrating-from-removed-constructs/content.mdx` |
| "Chord Writer", Testing tab, a tests JSON file (issue 919) | 8 mentions in 4 guide and getting-started pages, 6 Testing-tab or JSON lines | `website/src/app/chord/guide/tooling/sharpee-test/content.mdx`, `website/src/app/chord/guide/tooling/claims/content.mdx`, `website/src/app/chord/guide/world/the-story-header/content.mdx`, `website/src/app/chord/getting-started/compose-and-run/content.mdx` |
| A New Story landing sentence the template no longer prints (issue 838) | 2 pages | `website/src/app/chord/getting-started/first-story/content.mdx`, `website/src/app/chord/getting-started/compose-and-run/content.mdx` |
| A false claim that the API reference is in the npm package (issue 654) | 1 | `website/src/app/chord/stdlib/content.mdx:104` |
| ADR references in page text | 233 in 44 pages | 151 of them in `website/src/app/chord/stdlib/reference/content.mdx` |
| Lines holding an em dash | 480 | across the site's pages (Q8) |

- **The Chord Ava pages** (`website/src/app/chord-writer/`, 5 pages, 611 lines) describe 3.0.0's window. The work tabs table lists six tabs and has no Phrases tab. Nothing covers phrase pills, the phrase card, the Phrases window or type-ahead (3.1.0), 3.0.2's Create Story folder rule, or its Settings row "New stories folder". No page shows a screenshot. `website/src/components/screenshot.tsx` still registers five images of the retired Swift Chord Writer from `website/src/images/chord-writer/`, and no page uses them.
- **The home page** (`website/src/app/page.tsx`) says "Play — in the browser … Fernhill, playable now", while `website/src/app/play/page.tsx:47` serves The Relighting from the 4.3.0 manual's play build. Chord Ava is not mentioned.
- **The roadmap**: `docs/roadmap/roadmap-006.md` ("Native Windows IDE") reads ACCEPTED with "the spike is the first phase", but Chord Ava has shipped for Windows since 3.0.1 (2026-12-14). Issue 790: `website/src/lib/roadmap-data.json` and the cookbook page cite archived `docs/work` folders.
- **Releases**: `docs/releases/` stops at `docs/releases/release-5.7.1.md`. npm published 5.8.0 at 2026-12-02T07:19Z, 5.8.1 at 2026-12-12T19:32Z and 5.8.2 at 2026-12-19T02:08Z (UTC). Five commits touched `packages/` between the 5.8.0 and 5.8.1 cuts (`45227ac0b` to `d2124f8a4`), and 13 between 5.8.1 and 5.8.2 (`d2124f8a4` to `bb3c37be1`).
- **The platform pages** (`website/src/app/sharpee/`, 3 pages, last changed 2026-10-26): their four TypeScript fences name no removed API (searched for `getPlayer()`, `.playerId` and `narrate`). They get a full read against 5.8.2 in Phase 2.
- **The playground**: `node scripts/playground-examples-check.mjs` read "all 4 example(s) compile clean" at 4.4.0.
- **Derived content**: `./repokit grammar --check`, `./repokit ebnf --check`, `./repokit aliases --check` and `./repokit manifest --check` all passed. The tracked copy `website/public/chord.ebnf` has no `define-browser-classes` rule (0 matches, against 2 in `packages/chord/chord.ebnf`). `npm run sync` rewrites it at every site build.
- **The doc-reading suites** (run once, 23:2x CST): 358 tests, 288 passed, 70 failed. `docs-adr-327-spelling`: 68 failed, each a page with a fence that now stops at parsing and is not pinned. `docs-adr-362-folds-load`: 2 failed (`parse.removed-folded-kind` in fold fence 1 on both pages). `docs-examples-load`: 16 of 16 passed. The pre-commit gate reads 73 of 74 because of these two suites (issue 881).
- **`docs-adr-362-folds-load` cannot pass against corrected pages as written.** Its fold detector (`packages/story-loader/tests/docs-adr-362-folds-load.test.ts:24`) and its room finder (`packages/story-loader/tests/docs-adr-362-folds-load.test.ts:39`) both look for the folded kind that ADR-410 removed. Its page list (`packages/story-loader/tests/docs-adr-362-folds-load.test.ts:20`) names `creating-things`, which has no fold left once it stops teaching the removed form. That is Q6.
- **The Docs tab**: `npx vitest run --root tools/ide/web/docs-tab` passed 45 of 45. `tools/ide/web/docs-tab/build.mjs` reads `chord-writer`, `chord` and `learn`, plus `website/src/lib/nav.ts`. The bundle ships inside the app, so the app carries today's pages, removed forms included, until a new Chord Ava build (Q3).

### *The Chord Manual*
- `docs/book/chord-v4.3.0/` (Second Edition, 40 chapters, 306 fences, 8 appendices) with 37 companion folders under `tutorials/relighting/chord-v4.3.0/`. `node scripts/check-chord-snippets.cjs docs/book/chord-v4.3.0` on the in-repo CLI ("Sharpee 5.8.2 · Chord 4.4.0") read: total 306, 0 waiting, 0 failed, "snapshots: 37 of 37 load", "every fence is proven". The tree runs were not repeated at 4.4.0.
- It names Chord 4.3.0 and Sharpee 5.8.0 on the title page, at `docs/book/chord-v4.3.0/frontmatter/00-preface.md:37` and in the copyright page; the site's manual page names them at lines 4, 64 and 67.
- It has nothing on brackets or `define browser classes`. `docs/book/chord-v4.3.0/parts/part-4/20-phrases.md:201` names `{br}` as the simplest marker. Issue 944 lists what is owed and issue 940 the chapter 2 sentence. Issue 950: the extracted chapter 37 snippet 6 errors when compiled alone (`bell-caption`), while the harness proves the fence with a phrase stub. The appendices were not regenerated for the `define-browser-classes` rule.
- `website/scripts/publish-chord-manual.mjs:40` holds `VERSION = '4.3.0'`, and `/play` serves the 4.3.0 play build compiled at 5.8.0. `docs/book/chord-v4.1.0/` is pinned and not edited.

### The Chord primer (issues 680 and 767)
- `docs/work/chord-primer/CHORD-PRIMER.md:3` is pinned to "Sharpee 5.6.1 · Chord 4.0.2", and the primer has 3 `aka` body lines. Its example fails at 4.4.0: `compose --check` on `docs/work/chord-primer/example/cellar-bell.story` reports 12 errors (2 folded kinds, 3 aka lines, 7 missing `singular`/`plural`).

### The repository's own docs
- `README.md`: "Chord Writer" at lines 8, 55 to 57 ("With Chord Writer (macOS)"), 124, 189 and 199. Its Chord example has 3 `aka` body lines (20, 35, 43).
- `packages/extensions/basic-combat/README.md:51` calls `getPlayer()`, which ADR-390 removed (Q6).
- `docs/core-concepts/`: "macOS IDE" at `docs/core-concepts/README.md:10` and `docs/core-concepts/channel-io.md:61` (and line 398); "Testing tab" at `docs/core-concepts/README.md:99` and `docs/core-concepts/transcript-testing.md:36`.
- `docs/reference/` does not exist.
- `packages/sharpee/docs/genai-api/` was regenerated by today's build (`bb3c37be1`), and `git status` shows no drift.

### The Sharpee book and the familyzoo tutorial (Q5)
- `docs/book/v2.0.0/` was last edited 2026-10-21 (`bdeafda08`); its subtitle reads "v2.2 — Phrase Algebra". 13 lines in 7 chapters match removed APIs (`getPlayer()`, `.playerId`, `narrate:`). It is not on sharpee.net: `scripts/build-book.sh` skips publishing because the `site/` target is gone. No committed check compiles its 164 snippets.
- `tutorials/familyzoo/`: v1.5.0 and v2.0.0 both fail `npx tsc` (issue 224). `docs/book/v1.5.0/` is never touched.

## Decisions for David (open; none is answered here)

**Q1. The Chord Manual for Chord 4.4.0.** Needed before Phase 8.
- (a) A third edition: `docs/book/chord-v4.4.0/` (new) and `tutorials/relighting/chord-v4.4.0/` (new), copied from 4.3.0 and published beside it, with 4.3.0 then pinned and unedited, as 4.1.0 is. It needs a cover edition line in David's words (`book/chord-v4.3.0/` holds the 4.3.0 cover and its HTML source), a new site route, and a new play build. `docs/book/CLAUDE.md` allows building an edition from an earlier one only for 4.3.0 from 4.1.0 (David's exception of 2026-12-01), so choosing (a) asks David to extend that exception to 4.4.0 built from 4.3.0, with every carried-over example proved again at the 4.4.0 pin. Phase 8 records the extension in `docs/book/CLAUDE.md`.
- (b) The 4.3.0 edition revised in place. The directory keeps the name 4.3.0 while its pin, title page and site page say Chord 4.4.0 and Sharpee 5.8.2, and the PDF at the 4.3.0 address changes. The 5.7.1 re-pin of the 4.1.0 edition revised a published edition in place, but that time the language number did not move.
- Either way: does this edition go through naive-reader runs? If it does, they close only on a perfect run, and Q7 decides where they sit.
- Recommendation: (a). It is the version-pinned-directory rule as stated.
- The question was put again on 2026-12-19 as four options: A a third edition with naive-reader runs, B a third edition without them, C the 4.3.0 edition revised in place with the runs, D revised in place without them. Option A's text said that it extends David's 2026-12-01 exception in `docs/book/CLAUDE.md` to 4.4.0 built from 4.3.0.
- **Ruled, 2026-12-19 (David, session 380d24): "a".** A third edition under `docs/book/chord-v4.4.0/`, built from the 4.3.0 edition with every carried-over example proved again at the 4.4.0 pin, and 4.3.0 then pinned. The edition goes through naive-reader runs, which close only on a perfect run; Q7 decides where they sit.
- **The cover's edition line, 2026-12-19 (David, session 380d24): "Third Edition (for Chord 4.4.0)".**

**Q2. Screenshots on the Chord Ava pages.** Needed before Phase 6. No page shows one today. The five Swift-era Chord Writer images in `website/src/images/chord-writer/` are registered and unused.
- (a) The pages stay text only, and the five unused images stay where they are (deleting them is a delete list for David).
- (b) David takes new screenshots of 3.1.1 and Claude places them.
- (c) Claude captures them from a running Chord Ava on the Mac. This needs someone at the keyboard and screen-recording permission.
- Recommendation: (a) for this plan. The window was reshaped twice this month.
- **Ruled, 2026-12-19 (David, session 69338c): "Q2 C".** Claude captures the screenshots from a running Chord Ava 3.1.1 on the Mac and places them on the pages. David is warned before any step that needs him at the keyboard.

**Q3. A Chord Ava build so the Documentation tab carries the new pages.** Decided after this plan. Until a new build ships, app users read today's pages, removed forms included.
- (a) After the plan, cut a docs-only patch (3.1.2) for macOS, Linux and Windows, with Windows built on David's PC (ADR-412), and upload all four files together (David's ruling "a" on 929).
- (b) The pages ride the next Chord Ava release that has its own reason.
- Recommendation: (a). The shipped tab teaches forms that no longer compile.

**Q4. The order of the doc sets.** Needed before Phase 2. The phases below are in the order Claude recommends: the site first, because it is the canonical home and the gate goes green there (Phase 4); then the Chord Ava pages and the repository docs; then the manual, the longest; and the unpublished Sharpee book and familyzoo last.
- Real dependencies: Phase 1 comes first; Phase 5 follows Phase 3 (the migration page and nav); Phase 9 follows Phase 8; the language phase is last.
- Phases 2, 3, 4, 6, 7, 8, 10 and 11 are otherwise independent and can be reordered.
- **Ruled, 2026-12-19 (David, session d2e0d0): "Q4 yes".** The phases run in the order written.

**Q5. The Sharpee book v2.0.0 and `tutorials/familyzoo` (issue 224).** Needed before Phase 10.
- (a) Both stay in this plan, as Phases 10 and 11.
- (b) Both get their own plan, and Phases 10 and 11 are marked ABANDONED here with a pointer to it.
- (c) The book stays here and familyzoo's whole-edition re-sync gets its own plan.
- Facts that bear on the choice: the book is not published anywhere today; familyzoo is re-synced whole, never patched piecemeal.

**Q6. Two edits under `packages/` that the docs need.** Needed before Phase 3 closes and before Phase 7.
- (1) `docs-adr-362-folds-load` still looks for the removed folded kind (see the Survey).
  - (a) Edit the suite to the 4.3.0 form: kind on line 2, the `exits:` fold only, and a page list of the pages that still teach a fold. This is a test change, discussed before it is made.
  - (b) Remove the suite. That is a deletion David confirms.
  - (c) Leave it accepted red. The gate then stays at 73 of 74 and issue 881 stays open.
- (2) `packages/extensions/basic-combat/README.md:51` shows the removed `getPlayer()`: approve the one-line README fix, or leave it.
- Recommendation: (1)(a) and (2) approve.
- **Ruled, 2026-12-19 (David, session d2e0d0): "Q6 whatever is optimal".** He left the choice to Claude, whose recommendation stands: (1)(a), the suite is edited to the 4.3.0 form in Phase 3, and (2) the one-line README fix is approved for Phase 7.

**Q7. The language phase is last, and publication should read its wording.** ADR-0065 makes the language phase the plan's last phase, with nothing after it. The site deploy, a Chord Ava build (Q3) and the manual's naive-reader runs (Q1) should all read the final wording.
- (a) This plan ends at the language phase, with every doc set written and proven locally. Publication (naive-reader runs, the manual's site copy going live, the deploy, and any Chord Ava build) is a second plan, written when this one closes.
- (b) Publication goes inside this plan, before the language phase. Whatever the language phase rewrites then needs a second deploy, and the perfect naive run will have read a PDF that changed after it (listed for David, as with run 5 of the 4.3.0 edition).
- Recommendation: (a).

**Q8. How far the writing rules reach on the site.** Needed before Phase 2.
- The rule as given covers book prose: "no em dashes in book prose". Does it extend to site pages? 480 lines.
- ADR references: 233 in 44 pages. Phase 1 settles which come from `tools/repokit/src/commands/grammar.ts` and which from sources under `packages/`. A `packages/` source would be raised for discussion.
- (a) Remove ADR references from every page this plan touches (generated ones by changing their generator), and leave em dashes on site pages.
- (b) As (a), and also remove em dashes from every site page this plan touches.
- (c) Both rules on pages this plan rewrites, and nowhere else.
- Census, 2026-12-19 (`docs/work/update-all-docs/census.md`): all 233 ADR references are hand-written in `content.mdx` files and none is generated, so no generator and nothing under `packages/` changes for this question. The em dash lines are 480 in 85 pages.
- The question was put again on 2026-12-19 as two. Q8a, ADR references: A remove all 233, B remove the 62 on pages the plan edits anyway, C leave them all. Q8b, em dashes: A remove everywhere, B remove on the 48 pages the plan edits anyway, C hold only new text to the rule, D no rule for the site.
- **Q8a ruled, 2026-12-19 (David, session d2e0d0): "C - I never asked to have ADR references removed in code comments - I will ask for that in artifacts or READMEs at times".** ADR references stay where they are, on the site and everywhere else this plan reaches. This plan removes none. The Approach's writing rule that said otherwise was the plan's own and is withdrawn.
- **Q8b ruled, 2026-12-19 (David, session d2e0d0): "yes, new text only, leave existing sentences - my no em-dashes rules stands".** Option C: text this plan writes new carries no em dash, on the site as in the book, and existing sentences on the site stay as they are.

**Q9. Chord Ava 3.1.0's type-ahead.** Needed before Phase 6. Issue 965 lists nine calls Claude made that David has not ruled (the list's size and filtering, the "+  Write new text" row, the card's buttons).
- (a) Document the type-ahead and in-place phrase writing as 3.1.1 ships them now, and update the pages if the rulings change them.
- (b) Document the pills, the card and the Phrases tab now, and the type-ahead after 965 is ruled.
- **Ruled, 2026-12-19 (David, session 69338c): "Q9 A".** The pages document the type-ahead and in-place phrase writing as 3.1.1 ships them, and are updated if the rulings on issue 965 change them.

## Approach
- **Sources.** Site pages are written from the code as it stands at 5.8.2 and 4.4.0: `packages/chord`, `packages/text-blocks`, `packages/devkit`, and Chord Ava's shell under `tools/ide/PaneHost/Shell/`. ADRs are background, not the authority. The manual's chapters derive from `packages/chord` source and tests, never from `website/` or `branch-stories/`. Claude has authority over The Relighting's plot, story, puzzles and prose (the player character is Ansel). The Fernhill tutorial quotes `branch-stories/fernhill/fernhill.story`, which is gate-clean at 4.4.0. Examples that need running use the test stories (`test-stories/signwriter/` uses every bracket name in every place) or the docs' own harnesses. Dungeo is never an example source.
- **Edits.** Every edit to a fence, `.story` or `.chord` file is an exact string, made with the Edit tool, with sites found from compiler diagnostics (the census). No regex and no pattern replacement.
- **Writing rules, every page.** Plain, ordinary English; no slogan phrasing; no em dashes in book prose, and none in site text this plan writes new, while existing site sentences stay as they are (Q8b); no inline tags in prose. ADR references are left as they are (Q8a): David asks for their removal in a particular artifact or README when he wants it. Shortcuts are documented as they ship; new ones belong to the accessibility ADR (issue 897).
- **Versions.** Nothing is bumped. The docs name 5.8.2, 4.4.0 and 3.1.1 as released.
- **Platform.** No `packages/` source changes. A doc that can only be made true by a platform change is filed as an issue and raised with David. For the manual, a platform defect is worked around in the chapter and recorded in Appendix H, and no platform fix is made to clear a run.
- **Failures.** A failed build or test is reported and the work waits. Nothing is retried in a loop. Findings go to GitHub issues.
- **Deploys.** No deploy runs inside this plan (Q7). A phase completion never commits.
- **Issues this plan expects to close:** 881 (Phase 4), 919 and 838 (Phase 3), 654's site half and 790's site half (Phases 2 and 4), 940 and 944 (Phases 5 and 8), 950 (Phase 8), 767 and 680's re-pin (Phase 7), 889 (the Docs tab rebuilt), and 224 if Phase 11 stays.

## Out of scope
- Issue 967 (the download page's hand-copied sizes and checksum): it is tooling, and `website/src/components/download-card.tsx` carries the main session's uncommitted 3.1.1 edit.
- `docs/unofficial/`, `docs/book/v1.5.0/`, `docs/book/chord-v4.1.0/`, `tutorials/relighting/chord-v4.1.0/` and `tutorials/familyzoo/v1.5.0/`.
- Contributor docs that are not author-facing: `tools/ide/README.md` and `tools/ide/PaneHost/README.md` (issue 891), and the root `CLAUDE.md`'s "the macOS IDE".
- Features not built (ADR-246, 400, 401, 406 and the rest of the OPEN list), the print interior (issue 817), platform findings already filed from the manual (issues 777 to 783), and CI gates.

## Phases

### Phase 1: Census of every doc set, and David's rulings on the questions
- **Tier**: Small
- **Budget**: 100
- **Domain focus**: What is stale, file by file, and the rulings the later phases wait on.
- **Entry state**: This plan approved by David. The in-repo CLI (`packages/devkit/dist/cli.js`) prints "Sharpee 5.8.2 · Chord 4.4.0".
- **Deliverable**:
  - `docs/work/update-all-docs/fence-census.cjs` (new). It compiles every `chord` fence in the files or folders it is given (by default `website/src/app/`, `README.md` and `docs/work/chord-primer/`) with the built `packages/chord`. Per page, it reports the removed-form parse codes, the `analysis.singular-plural-*` codes and the 4.4.0 phrase-name errors, and it exits 1 while any remain. It carries a header in the convention of `docs/proposals/code-documentation-sweep.md`, and a committed fixture it must report, `docs/work/update-all-docs/fixtures/stale-fences.mdx` (new), with one fence of each kind of finding.
  - `docs/work/update-all-docs/census.md` (new), one section per doc set: every stale file with its lines, from the Survey above, re-measured.
    - The `analysis.missing-phrase` hits, sorted into partial-fence noise and the new 4.4.0 checks.
    - Every ADR reference on the site, marked hand-written or generated, with the generator's source named.
    - Which pages each doc-reading suite reads.
    - What each Chord Ava page claims, set against the 3.1.1 source under `tools/ide/PaneHost/Shell/`.
  - David's rulings on Q1 to Q9, recorded under each question in this plan in his words, as they are given. Q4, Q6 and Q8 are needed before Phase 2; the others before the phases they name.
- **Files**: `docs/work/update-all-docs/fence-census.cjs` (new), `docs/work/update-all-docs/fixtures/stale-fences.mdx` (new), `docs/work/update-all-docs/census.md` (new), `docs/work/update-all-docs/plan.md`
- **Exit state**: The census reproduces the Survey's counts, or lists each difference. The census script fails on its fixture and on today's pages. Q4, Q6 and Q8 are ruled.
- **Demonstration**: `node docs/work/update-all-docs/fence-census.cjs docs/work/update-all-docs/fixtures/stale-fences.mdx` exits 1 and names every finding in the fixture. `node docs/work/update-all-docs/fence-census.cjs` exits 1 and prints 130 aka body lines in 67 pages, 6 folded kinds in 2 pages and the singular-plural total. `docs/work/update-all-docs/census.md` has a section for every doc set in the Survey.
- **Demonstrated**: 2026-12-19 (session d2e0d0). `node docs/work/update-all-docs/fence-census.cjs docs/work/update-all-docs/fixtures/stale-fences.mdx` exited 1 and named all six findings in the fixture (lines 19, 30, 45, 64, 80 and 91) and nothing in its correct seventh fence. `node docs/work/update-all-docs/fence-census.cjs --summary website/src/app` exited 1 and printed 130 `parse.removed-aka-line` in 67 documents, 6 `parse.removed-folded-kind` in 2 and 186 number findings in 75. The default run, which adds `README.md` and the primer, exited 1 with 136 in 69, 8 in 3 and 195 in 77. `docs/work/update-all-docs/census.md` has a section for every doc set in the Survey and lists ten differences from it. David's rulings on Q4, Q6, Q8a and Q8b are recorded under their questions. Not re-measured, and named as such in the census: the manual's tree runs at 4.4.0, familyzoo's type check, and the Chord Ava claims about the Tests, World and Test run panes. [reported by session, unverified]
- **Status**: DONE

### Phase 2: Release notes for 5.8.0, 5.8.1 and 5.8.2, and the site's front pages
- **Tier**: Medium
- **Budget**: 250
- **Domain focus**: What a returning author reads first: the Releases page, the home page, the roadmap and the platform pages.
- **Entry state**: Phase 1's exit state holds, and Q4 and Q8 are ruled.
- **Deliverable**:
  - `docs/releases/release-5.8.0.md` (new), `docs/releases/release-5.8.1.md` (new) and `docs/releases/release-5.8.2.md` (new), in the form of `docs/releases/release-5.7.1.md` (Status, Published, Chord language and Traces to fields). They are written from `packages/chord/src/version.ts`, the rows of `docs/architecture/chord-grammar-changes.md` from 2026-11-24 on, and the `packages/` commits between the cuts. Each says what an author has to change.
    - 5.8.0: `singular` or `plural` on every thing and door, aka words on the `create` line, and the lens report in `sharpee test`.
    - 5.8.1: the tooling repairs.
    - 5.8.2: prologue prose, brackets, `define browser classes`, variants as templates, phrase names checked, and the compiled story format moving, so a story compiled earlier is refused until it is compiled again.
    - Each names the Chord Ava release it paired with.
  - `node website/scripts/sync-releases.mjs` regenerates `website/src/lib/releases-data.json`.
  - `docs/roadmap/roadmap-006.md` says Chord Ava has shipped for Windows since 3.0.1. Issue 790's archived paths are corrected in `docs/roadmap/`. `node website/scripts/sync-roadmap.mjs` regenerates `website/src/lib/roadmap-data.json`.
  - `website/src/app/page.tsx`: the Play card names what `/play` serves, and Chord Ava is introduced in the one sentence ADR-279 asks for. The wording follows the writing rules.
  - `website/src/app/sharpee/`: every claim on the three pages is read against 5.8.2, and their TypeScript fences against the published API reference.
- **Files**: `docs/releases/release-5.8.0.md` (new), `docs/releases/release-5.8.1.md` (new), `docs/releases/release-5.8.2.md` (new), `website/src/lib/releases-data.json`, `docs/roadmap/`, `website/src/lib/roadmap-data.json`, `website/src/app/page.tsx`, `website/src/app/sharpee/`, `website/public/chord.ebnf`, `website/public/search-index.json`
- **Exit state**: The Releases page data holds 5.8.0, 5.8.1 and 5.8.2. Roadmap 006 reads as shipped. The home page's Play card matches what the play page serves. The site builds.
- **Demonstration**: `node website/scripts/sync-releases.mjs` exits 0, and `website/src/lib/releases-data.json` holds entries for 5.8.2, 5.8.1 and 5.8.0. `npm --prefix website run build` exits 0. A local serve (`npm --prefix website run start`) answers the releases page with 200 and a body naming 5.8.2, and the home page with a body naming Chord Ava.
- **Demonstrated**: 2026-12-19 (session d2e0d0). `node website/scripts/sync-releases.mjs` printed "refreshed src/lib/releases-data.json from docs/releases/ (19 releases)", and the data's first three entries are 5.8.2 (2026-12-18), 5.8.1 (2026-12-12) and 5.8.0 (2026-12-02). `node website/scripts/sync-roadmap.mjs` printed "refreshed src/lib/roadmap-data.json from docs/roadmap/ (7 items)". `npm --prefix website run build` ran to its route table, which lists `/releases`, `/roadmap`, `/play` and the three `/sharpee` routes, and its log has no line containing "error"; the command's exit code was not captured separately. A local serve (`npx next start -p 4317` in `website/`) answered 200 for `/releases`, `/`, `/roadmap` and `/sharpee/actions-and-traits`: the releases body names 5.8.2, 5.8.1 and 5.8.0, the home body names Chord Ava and "Two stories, playable now", the roadmap body reads "SHIPPED, in Chord Ava 3.0.1 for Windows", and the actions page says the API reference is "not part of the npm package". On the three platform pages these claims were checked against the source and corrected: the action count (77 standard actions, from 78 folders under `packages/stdlib/src/actions/standard/` less the one system action, where the pages said 45 and 43), the extensions list (chapters was missing), and where the API reference lives (`packages/sharpee/package.json` ships only `dist` and `dist-esm`). The one TypeScript fence (`LockableTrait({ keyId })`) matches `packages/world-model/src/traits/lockable/lockableTrait.ts:15`. The pages' general descriptions of the layers were read and not each traced to a source line. [reported by session, unverified]
- **Status**: DONE

### Phase 3: The Chord guide, getting started and the Chord landing page at Chord 4.3.0's forms
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: The Chord guide teaching the language as it compiles today: aka words on the `create` line, the kind on line 2, a number on every thing and door, and the right names for the app.
- **Entry state**: Phase 1's exit state holds, and Q6 (1) is ruled.
- **Deliverable**:
  - Every fence under `website/src/app/chord/guide/`, `website/src/app/chord/getting-started/`, `website/src/app/chord/reference/` and in `website/src/app/chord/content.mdx` moves to the 4.3.0 forms: aka words on the `create` line, the kind on line 2, and `singular` or `plural` on every thing and door, with `plural of` or `singular of` where the suffix rule refuses. Every edit is an exact string, at sites named by the census.
  - Teaching:
    - `website/src/app/chord/guide/world/creating-things/content.mdx` stops teaching the folded kind and teaches both number forms in full.
    - `website/src/app/chord/guide/world/exits-and-blocked-exits/content.mdx` keeps the `exits:` fold, with the kind on line 2.
    - `website/src/app/chord/guide/tooling/migrating-from-removed-constructs/content.mdx` gains a row each for the aka body line, the folded kind and the required number.
  - Names (issue 919): Chord Ava, the Tests tab, and the tests folder named after the story id, on the four pages the Survey names. Issue 838: the landing sentence and the quoted scaffold output in the two getting-started pages are recaptured from `sharpee init` on the published 5.8.2.
  - `packages/story-loader/tests/docs-adr-362-folds-load.test.ts`, only as Q6 (1) rules. A test edit comes after its Behavior Statement.
  - The Docs tab bundle is rebuilt with `node tools/ide/web/docs-tab/build.mjs`.
- **Files**: `website/src/app/chord/guide/`, `website/src/app/chord/getting-started/`, `website/src/app/chord/reference/`, `website/src/app/chord/content.mdx`, `packages/story-loader/tests/docs-adr-362-folds-load.test.ts`, `tools/ide/PaneHost/Resources/docs-tab/`
- **Exit state**: The census reports no removed form and no missing number in these trees. The folds-load and examples-load suites pass. Every spelling-suite failure left is a page under `website/src/app/chord/stdlib/`, `website/src/app/chord/cookbook/` or `website/src/app/learn/`. No page in these trees says Chord Writer.
- **Demonstration**: `node docs/work/update-all-docs/fence-census.cjs website/src/app/chord/guide website/src/app/chord/getting-started website/src/app/chord/reference website/src/app/chord/content.mdx` exits 0. `pnpm --dir packages/story-loader exec vitest run docs-adr-362-folds-load docs-examples-load` passes every test. `pnpm --dir packages/story-loader exec vitest run docs-adr-327-spelling` fails only on stdlib, cookbook and learn pages. `npx vitest run --root tools/ide/web/docs-tab` passes.
- **Progress, 2026-12-19 (session d2e0d0), not yet the phase's demonstration**:
  - Done: every fence in these trees is at the 4.3.0 forms. `node docs/work/update-all-docs/fence-census.cjs website/src/app/chord/guide website/src/app/chord/getting-started website/src/app/chord/reference website/src/app/chord/content.mdx` printed "Findings: none" for 172 fences in 83 documents. A text search of the same trees found no `aka` body line, no folded kind, and no thing, door, container, supporter or vehicle kind line without `singular` or `plural`, which covers the 27 fences the compiler cannot reach.
  - Done: `creating-things` teaches the `create` line, the kind on line 2 and a new section "Singular or plural"; the migration page has rows for the missing number, the `aka` body line and the folded kind; the scoring page's rank fence declares `settled-in` (one line of example text written for it).
  - Done: `packages/story-loader/tests/docs-adr-362-folds-load.test.ts` edited as Q6 (1)(a) rules. The three doc suites read 357 tests, 307 passing, 50 failures before the edit, and the folds and examples-load suites read 18 passing, 0 failures after it. The 48 spelling failures left are 16 cookbook, 28 stdlib and 4 Fernhill pages, which are Phase 4's.
  - Done: the Docs tab bundle rebuilt ("167 pages in nav order ... (Chord 4.4.0)"), and its tests read 45 passing, 0 failures.
  - Left: issue 919's names on four pages (Chord Ava, the Tests tab, the `<story-id>.tests` folder; 11 lines in `sharpee-test`, `claims`, `the-story-header` and `compose-and-run`). Issue 838's landing sentence and quoted scaffold and `sharpee test` output, recaptured from the published 5.8.2 installed into a scratch prefix. The prose around the lantern example in `first-story`, read against its new `create` line. The Docs tab rebuilt again after those. Then the phase's Demonstration, run whole.
  - For Phase 5: the hunger page's three band `says` names (`website/src/app/chord/guide/flow/hunger/content.mdx:8` to `:10`) are behind a parse error and still name phrases the fence does not declare.
- **Progress, 2026-12-19 (session a89bd2), the rest of the phase**:
  - Issue 919's names, each sentence read against the app before it was reworded. `sharpee-test`: the page describes the `<story-id>.tests/` folder (a manifest and one file per segment) where it described one `tests.json` file. Its four example files were written by the published `@sharpee/branch-tester` 5.8.2 and run by the published `sharpee test` ("5 cards passing, 16 assertions passing"). The state claims name the lantern `lamp`, because `lantern` alone is neither its name nor an alias and the run refused it. A paragraph on the files' fixed form is new: a reformatted file made `sharpee test` print "has files not in canonical form" and stop. "Omit the field to decide claim by claim" was false (`tools/ide/web/testing-surface/src/main.ts:187` applies the default policy) and now says the default applies.
  - `claims`: the Lock… button is in Chord Ava's Tests tab (`tools/ide/web/testing-surface/src/cards.ts:556`), and a run's claims show in the Claims tab of the Test run log (`tools/ide/web/testing-surface/src/log-tabs.ts`), where the page said a claims section under the derived rules.
  - `the-story-header`: Chord Ava for the publish sentence (`tools/ide/PaneHost/Shell/PublishController.cs:46` runs `sharpee publish`). The sentence about a Feelies group in the project tree was false of Chord Ava (`tools/ide/PaneHost/Shell/ProjectPaneView.cs:65` to `:71`) and is replaced by one saying a new project starts with the folder. Filed as issue 970.
  - Issue 838 and the rest of the quoted output, recaptured from `@sharpee/devkit` 5.8.2 installed into a scratch prefix (`sharpee --version` printed "Sharpee 5.8.2 · Chord 4.4.0"): the scaffold output and the story fence in `first-story`; the build, play, test and compose output in `compose-and-run`. The author's name in the captures is written `you`, as the page's fence has it. The test output is from a tree of three turns over the unedited scaffold, and the page says a new project has no tests folder until one is recorded.
  - `first-story`: the bullets under the fence say the `aka` words are on the `create` line and the kind is an indented line.
  - `install`: the quoted command list uses the lines the tool prints. The `test` line is left out, because the tool's own line describes transcripts and `--chain`. Filed as issue 969.
  - Not done, and why: the old names in `packages/devkit/src/commands/test.ts:81` and `:122` and `packages/devkit/src/commands/test-tree-document.ts:188` are under `packages/`, so they wait for David. Issue 919 stays open for them, with a comment.
- **Demonstrated**: 2026-12-19 (session a89bd2), all run after the last page edit and the last Docs tab rebuild. `node docs/work/update-all-docs/fence-census.cjs website/src/app/chord/guide website/src/app/chord/getting-started website/src/app/chord/reference website/src/app/chord/content.mdx` exited 0 and printed "Read 83 documents holding 172 Chord fences (1 untagged)" and "Findings: none". `pnpm --dir packages/story-loader exec vitest run docs-adr-362-folds-load docs-examples-load`: 18 passing, 0 failures (started 13:11:57 CST). `pnpm --dir packages/story-loader exec vitest run docs-adr-327-spelling`: 338 tests, 290 passing, 48 failures, which are 16 cookbook pages, 28 stdlib pages and 4 `learn/fernhill` pages, and none outside those three. `node tools/ide/web/docs-tab/build.mjs` printed "167 pages in nav order ... (Chord 4.4.0)", and `npx vitest run --root tools/ide/web/docs-tab`: 45 passing, 0 failures (started 13:12:00 CST). A text search of the four paths for "Chord Writer", "Testing tab", "tests.json", "tree document" and "Doorways lead" found nothing. Beyond the Demonstration, `npm --prefix website run build` exited 0 with no line containing "error", and its route table lists the six edited pages. [reported by session, unverified: session a89bd2's event log is no longer in docs/context/, so no row was available when this line was marked by session 69338c]
- **Status**: DONE

### Phase 4: The stdlib pages, the cookbook and the Fernhill tutorial at Chord 4.3.0's forms, and the doc suites green
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: The reference and tutorial pages, and the end of the accepted red that has stood since 2026-11-28.
- **Entry state**: Phase 1's exit state holds, and Q8 is ruled.
- **Deliverable**:
  - Every fence under `website/src/app/chord/stdlib/`, `website/src/app/chord/cookbook/` and `website/src/app/learn/fernhill/` moves to the 4.3.0 forms, as in Phase 3. A Fernhill fence that quotes the story matches `branch-stories/fernhill/fernhill.story`.
  - `website/src/app/chord/stdlib/content.mdx:104` stops saying the API reference is in the npm package (issue 654). The cookbook's archived path is corrected (issue 790).
  - ADR references are left as they are (Q8a, ruled 2026-12-19). Em dashes are handled as Q8b rules.
  - The Docs tab bundle is rebuilt.
- **Files**: `website/src/app/chord/stdlib/`, `website/src/app/chord/cookbook/`, `website/src/app/learn/`, `tools/ide/PaneHost/Resources/docs-tab/`, `tools/repokit/src/commands/grammar.ts`
- **Exit state**: The census reports nothing anywhere under `website/src/app/`. All three doc-reading suites pass. The pre-commit gate reads 74 of 74, so issue 881's accepted red is over, and from here a failure in these suites is a real failure.
- **Demonstration**: `node docs/work/update-all-docs/fence-census.cjs website/src/app` exits 0. `pnpm --dir packages/story-loader exec vitest run docs-adr-327-spelling docs-adr-362-folds-load docs-examples-load` passes every test. `pnpm exec turbo run test:ci --continue --output-logs=none` reads "74 successful, 74 total". `./repokit grammar --check` passes.
- **Progress, 2026-12-19 (session a89bd2)**:
  - The census at the start of the phase read 104 removed forms (102 `aka` lines, 2 `:target` slot spellings) and 129 missing numbers in 51 pages. Every edit was an exact string at a site it named.
  - Cookbook, 16 pages, and stdlib, 28 pages: each `aka` line moved to its `create` line, and each thing, door, container and supporter given `singular` (the cookbook's shears are `plural`). Four names needed their other form written out, because the rule refuses a `knife` and a `loaf`: `singular of butter knives`, `singular of carving knives`, `singular of loaves` and `singular of warm loaves`.
  - Fernhill tutorial, 7 pages: each excerpt's `create` line and kind line are the story's own lines from `branch-stories/fernhill/fernhill.story`. Three rooms whose excerpts said `a thing` say `a room` (the Iron Gates, the Entrance Hall, the Cellar; the wrong kind came from commit `1d842b3f5`, 2026-10-05). The `pruning` grammar reads `prune the target` and `trim the target`. The header excerpt matches the story's header (version 0.3.0, its description, `authors:` on its own line).
  - Four sentences on the tutorial pages were false against the story and are corrected: Smoke is not a library `follower` (the story moves her with its own every-turn rule); the header does not turn on a state-machine extension; a plain exit is not one-directional; the softened award is Mrs Kettle's, not the boiler's.
  - `website/src/app/chord/stdlib/content.mdx:104` says the API reference is in the repository and not part of the npm package (issue 654). `website/src/app/chord/cookbook/content.mdx:50` gives the archived path (issue 790).
  - `tools/repokit/src/commands/grammar.ts` is in the Files line and was not changed: Q8a left the ADR references alone, so no generator needed editing.
  - Left as found and filed: the tutorial shows the boiler's sound cue gated on the client where the story's line is not (issue 972), and the cookbook's sentence about its verification harness, which is archived with 16 of 18 fixtures in removed forms (issue 971).
- **Demonstrated**: 2026-12-19 (session a89bd2), all run after the last page edit. `node docs/work/update-all-docs/fence-census.cjs website/src/app` exited 0 and printed "Read 178 documents holding 264 Chord fences (1 untagged)" and "Findings: none". `pnpm --dir packages/story-loader exec vitest run docs-adr-327-spelling docs-adr-362-folds-load docs-examples-load`: 356 passing, 0 failures (started 13:36:55 CST). `pnpm exec turbo run test:ci --continue --output-logs=none` printed "Tasks:    74 successful, 74 total". `./repokit grammar --check` exited 0 and printed "committed module matches the Chord source" and "committed docs blocks match the Chord source". The Docs tab bundle was rebuilt ("167 pages in nav order ... (Chord 4.4.0)") and `npx vitest run --root tools/ide/web/docs-tab` read 45 passing, 0 failures (started 13:37:04 CST). Beyond the Demonstration, `npm --prefix website run build` exited 0 with no line containing "error". [reported by session, unverified: session a89bd2's event log is no longer in docs/context/, so no row was available when this line was marked by session 69338c]
- **Status**: DONE

### Phase 5: Chord 4.4.0's additions on the site
- **Tier**: Medium
- **Budget**: 250
- **Domain focus**: Teaching what 4.4.0 added: brackets in prose, `define browser classes`, the prologue read as phrase prose, a variant read as a template, and checked phrase names.
- **Entry state**: Phase 3's exit state holds.
- **Deliverable**:
  - `website/src/app/chord/guide/world/brackets-in-prose/content.mdx` (new), with its `website/src/app/chord/guide/world/brackets-in-prose/page.tsx` (new). It covers:
    - every platform bracket name by family, read from `packages/text-blocks/src/brackets/platform-vocabulary.ts`;
    - the forms `[name:words]`, `[name=value:words]`, `[br]` and `[p]`, nesting, a marker inside a bracket, and the backslash escapes;
    - where brackets are read and where they are not;
    - what the command line prints.
  - `website/src/app/chord/guide/vocabulary/define-browser-classes/content.mdx` (new), with its `website/src/app/chord/guide/vocabulary/define-browser-classes/page.tsx` (new). It covers the block, the rules for a name, the story's own stylesheet in its browser folder, and each compile error by code. Its fences load in the `docs-examples-load` harness unchanged, since a new vocabulary page joins that suite. A fence that cannot load there is a test change for David, not a workaround.
  - The prologue (issue 940): `website/src/app/chord/guide/world/the-story-header/content.mdx` says header prose reads `{br}`, markers and brackets, and its `prologue: garden-opening` example is checked to print as written.
  - Variants (issue 943): `website/src/app/chord/guide/vocabulary/define-phrase/content.mdx` and the strategy page say that a marker in a variant is filled in, that `or` with no strategy cycles, that a `nothing` variant is empty, and when `analysis.marker-unbindable` is raised.
  - Phrase names: the scoring, hunger and channel pages say that a rank's `says`, a band's `says` and a `return phrase` must name a declared phrase.
  - `website/src/app/chord/guide/world/prose-paragraphs-and-markers/content.mdx` points to the bracket page. The migration page notes what 4.4.0 changed in meaning with no form removed. `website/src/lib/nav.ts` gains the two pages. The Docs tab bundle is rebuilt.
  - Every new example is proved against `test-stories/signwriter/signwriter.story` or loads in the doc suites.
- **Files**: `website/src/app/chord/guide/world/brackets-in-prose/content.mdx` (new), `website/src/app/chord/guide/vocabulary/define-browser-classes/content.mdx` (new), `website/src/app/chord/guide/`, `website/src/lib/nav.ts`, `tools/ide/PaneHost/Resources/docs-tab/`
- **Exit state**: Each of the five 4.4.0 entries in `packages/chord/src/version.ts` has a page that teaches it. The doc suites, the census and the Docs tab build pass with the new pages in them.
- **Demonstration**: `pnpm --dir packages/story-loader exec vitest run docs-adr-327-spelling docs-adr-362-folds-load docs-examples-load` passes every test, and the examples-load report lists the define-browser-classes page. `node docs/work/update-all-docs/fence-census.cjs website/src/app` exits 0. `node tools/ide/web/docs-tab/build.mjs` exits 0 with no nav error. `npm --prefix website run build` exits 0 and lists the two new routes.
- **Progress, 2026-12-19 (session 69338c), not yet the phase's demonstration**:
  - Written: `website/src/app/chord/guide/world/brackets-in-prose/` and `website/src/app/chord/guide/vocabulary/define-browser-classes/` (each a `content.mdx` and a `page.tsx`), their two entries in `website/src/lib/nav.ts`, and their lines on the World and Vocabulary overview pages.
  - Every example on the two pages was compiled and played before it was written down. The bracket page's examples are one scratch story of a potting shed, run with `node dist/cli/sharpee.js --exec "read chart/examine chart/examine trowel/read jar" --story <scratch>/shed.story --seed 42` (14:00 CST); the chart's nine printed lines on the page are that run's output. The define-browser-classes page uses `test-stories/signwriter/signwriter.story`'s own block, label phrase and stylesheet, and its quoted command-line sentence is from `--exec "examine jar"` on that story. Each quoted compiler message is from a scratch story compiled with `packages/chord/dist` (`analysis.bracket-unregistered` with "did you mean `em`?", `analysis.browser-class-platform`).
  - The prologue (issue 940), `the-story-header`: a new section says prose under `prologue:` is read as a phrase's text is, with an example that the command line printed as quoted. The `prologue: garden-opening` example printed as written, indentation kept, once it had an `authors:` list. A prologue holding `{the visitor}` compiled, printed no prologue and logged a warning, and the page says so. `description:` reads brackets and prints `{br}` as typed (both run), and the page says that too.
  - Three sentences on `the-story-header` were false against the compiler and are corrected: `authors:` is required (`parse.story-authors`, since `ea65f2a3a`, 2026-08-15), so "`title:` is the only required field" and the table's "The one required field" are gone; and "Both list fields accept one name inline" is gone, because an inline name is `parse.header-inline-list`. The heading "Two names per author" is now "More than one author" (no page links to its anchor).
  - Variants (issue 943): `define-phrase` has a section with a `cycling` phrase whose marker is filled in, `or` with no strategy, a `nothing` variant and `analysis.marker-unbindable`; `select-with-a-strategy` has one paragraph pointing to it. All four behaviours were run in the scratch story.
  - Phrase names: the scoring and hunger pages say a `says` must name a declared phrase (`analysis.missing-phrase`). The hunger fence is now indented as a header line and declares its three phrases, which settles the item carried in from Phase 3; it ran with thresholds lowered and spoke each phrase. Chord has no guide page for channels, so the `return phrase` sentence is on `website/src/app/chord/guide/vocabulary/use/content.mdx`, the guide page that names `define channel`.
  - `prose-paragraphs-and-markers` points to the bracket page. The migration page has a new section, "Chord 4.4.0: the same text, read differently", of seven rows.
  - Run after the last page edit: the three doc suites, 361 passing, 0 failures (started 14:02:55 CST), with "define-browser-classes: fence 1 loads" in the examples-load report; the census, "Read 180 documents holding 272 Chord fences (1 untagged)" and "Findings: none"; `node tools/ide/web/docs-tab/build.mjs`, exit 0, "169 pages in nav order ... (Chord 4.4.0)"; the Docs tab tests, 45 passing, 0 failures (started 14:03:01 CST).
  - **Failed, and waiting for David**: `npm --prefix website run build` stopped with "CssSyntaxError: website/src/app/globals.css:2:17781: Missed semicolon". Cause, shown by a probe of the site's own Tailwind 4.3.3: Tailwind reads every file under `website/` for class names, and it reads a bracket example as an arbitrary-property class. `[center:[strong:MARCH]]`, in the new prologue example, becomes `center: [strong:MARCH];`, which PostCSS refuses. Every one-word bracket example becomes a class too (`[em:creosote]` gives `.\[em\:creosote\] { em: creosote; }`); those parse, so they do not stop the build, and they add unused rules to the site's stylesheet. No `content.mdx` under `website/src/app` uses a class attribute. The build was not run again until David ruled.
  - **Ruled, 2026-12-19 (David, session 69338c): "what is the _correct_ path - not the simplest/fastest?", then "yes, make the globals.css change with the comparison".** `website/src/app/globals.css` turns Tailwind's automatic file detection off (`source(none)`) and names the `.tsx` files under `website/src` as its only source (`@source "../**/*.tsx"`), with a comment saying why. The forms are from Tailwind's own page on detecting classes in source files, read that day. Excluding the doc pages alone was not enough: `website/public/search-index.json`, `website/src/lib/releases-data.json` and `website/public/chord.ebnf` hold bracket strings too. Class names are written in 16 `.tsx` files under `website/src` and in no other file there.
  - The comparison: the site was built at `18a268e13` in a scratch worktree and again with the change, and the two stylesheets were compared rule by rule. Before, 351 rules in 28,170 bytes; after, 336 rules in 25,579 bytes. 15 utility rules are gone: `collapse`, `invisible`, `visible!`, `h-1`, `w-1`, `grow`, `capitalize`, `lowercase`, `italic`, `ordinal`, `ring`, `filter`, `filter!`, `[channel:manifest]` and `[name:words]`. None is a class on a site page. Each name was searched for as a whole word in the site's 223 code files: `italic` is a CodeMirror style value in `website/src/app/playground/chord-mode.ts`, `collapse` is a word in a comment in `website/scripts/build-search-index.mjs`, and the rest are words inside the story bundles under `website/public/`, which are pages of their own with their own stylesheets. The other 4 rules that differ are Tailwind's one block of property defaults, rewritten shorter because `ordinal` and `filter` no longer need theirs. The new stylesheet's only bracket selector is `[&_p]:m-0`, which a `.tsx` file writes. The scratch worktree was removed afterwards.
  - Not changed, though now stale: `packages/story-loader/tests/docs-adr-327-spelling.test.ts` still pins `chord/guide/flow/hunger/content.mdx#1` and `chord/guide/world/the-story-header/content.mdx#2` as fences that stop at a parse error. Both parse now. A pin is only read when a fence fails to parse, so the suite passes; removing the two lines is an edit under `packages/`.
- **Demonstrated**: 2026-12-19 (session 69338c), all run after the last page edit. `pnpm --dir packages/story-loader exec vitest run docs-adr-327-spelling docs-adr-362-folds-load docs-examples-load`: 361 passing, 0 failures (started 14:02:55 CST), and the examples-load report lists "define-browser-classes: fence 1 loads". `node docs/work/update-all-docs/fence-census.cjs --summary website/src/app` exited 0 (14:10 CST) and printed "Read 180 documents holding 272 Chord fences (1 untagged)" and "Findings: none". `node tools/ide/web/docs-tab/build.mjs` exited 0 with no nav error and printed "169 pages in nav order ... (Chord 4.4.0)", and `npx vitest run --root tools/ide/web/docs-tab` read 45 passing, 0 failures (started 14:03:01 CST). `npm --prefix website run build` exited 0 (14:10 CST, after the `globals.css` change) with no line containing "error", and its route table lists `/chord/guide/vocabulary/define-browser-classes` and `/chord/guide/world/brackets-in-prose`. The five 4.4.0 entries and their pages: the prologue on `the-story-header`; brackets on `brackets-in-prose`; the block on `define-browser-classes`; variants on `define-phrase` and `select-with-a-strategy`; checked phrase names on `scoring`, `hunger` and `use`. [verified: the Docs tab tests, hook row "Tests passed, 3 passed 45 passed" at 2026-12-19 14:03:01 CST, and again at 14:17:09 CST after the 14:14:50 fence-tag edits to three of Phase 5's pages] [reported by session, unverified: the three story-loader suites, the census and the site build, which the hooks did not log]
- **Status**: DONE

### Phase 6: The Chord Ava pages at 3.1.1
- **Tier**: Medium
- **Budget**: 250
- **Domain focus**: The desktop app's own pages, which are also the first pages of its Documentation tab.
- **Entry state**: Phase 1's exit state holds, and Q2 and Q9 are ruled.
- **Deliverable**:
  - The five pages under `website/src/app/chord-writer/` are read against Chord Ava 3.1.1's source under `tools/ide/PaneHost/Shell/` and `tools/ide/project.yml:255`:
    - the seven work tabs, with Phrases;
    - phrase pills, the phrase card, and the Phrases tab and window, with renaming a phrase everywhere and choosing how several texts are given out;
    - type-ahead, as Q9 rules;
    - 3.0.2's Create Story folder rule and the Settings row "New stories folder";
    - the status bar at 3.1.1.
  - Every claim on the five pages traces to the source. Shortcuts are named only as they ship.
  - Screenshots are handled as Q2 rules, in `website/src/components/screenshot.tsx` and `website/src/images/chord-writer/`. Deleting the old images is a delete list for David.
  - The Docs tab bundle is rebuilt.
- **Files**: `website/src/app/chord-writer/`, `website/src/components/screenshot.tsx`, `website/src/images/chord-writer/`, `website/src/lib/nav.ts`, `tools/ide/PaneHost/Resources/docs-tab/`
- **Exit state**: The pages describe the window 3.1.1 opens, Phrases tab included. The Docs tab bundle's Chord Ava page names 3.1.1. The site builds.
- **Demonstration**: `node tools/ide/web/docs-tab/build.mjs` exits 0, and `tools/ide/PaneHost/Resources/docs-tab/pages/chord-writer.html` names "Chord Ava 3.1.1" and the Phrases tab. `npx vitest run --root tools/ide/web/docs-tab` passes. `npm --prefix website run build` exits 0. The Chord Ava section of `docs/work/update-all-docs/census.md` maps each page claim to a source file and line.
- **Progress, 2026-12-19 (session 69338c), the text; the screenshots are not started**:
  - New page `website/src/app/chord-writer/phrases/` (a `content.mdx` and a `page.tsx`), with its entry in `website/src/lib/nav.ts` after "Building, playing, and testing": pills, the card under a line, the list under the caret and writing a phrase where it is used (Q9, as 3.1.1 ships it), the Phrases tab and window, a phrase with several texts, and renaming a phrase everywhere. Every sentence is from the 3.1.1 source, and the census has the file and line for each.
  - `content.mdx`: the work tabs table has seven rows, with Phrases between World and Build, and a paragraph names **View → Phrases…**. `your-first-story`: a paragraph on the Settings row "New stories folder", its two buttons, and the rule that **Choose…** in the Create Story sheet places one story only. `building-playing-and-testing`: its Next line names the Phrases page.
  - `publishing`: the `publish-source:` example showed `story:` and `author: A. Writer`, which is not a story header. It now shows `story` and an `authors:` list.
  - The four census rows marked "Not traced" were read and all four stand (the report group's tabs, the status bar, the files Create Story writes, and the Tests, Test run and World labels). `docs/work/update-all-docs/census.md` has a new section for this phase.
  - Phase 5's pages, changed after Phase 5's Demonstration: four fences with no language tag (two on `brackets-in-prose`, one on `define-browser-classes`, one on `the-story-header`) are now tagged `text`, because `website/src/components/prose.tsx:158` says a fence with no tag is drawn as inline code. The runs below are after that change.
  - Run after the last page edit: `node tools/ide/web/docs-tab/build.mjs` exited 0, "170 pages in nav order ... (Chord 4.4.0)", and `tools/ide/PaneHost/Resources/docs-tab/pages/chord-writer.html` holds "Chord Ava 3.1.1" once and "Phrases" twice; the Docs tab tests, 45 passing, 0 failures (started 14:17:09 CST); the three doc suites, 361 passing, 0 failures (started 14:17:14 CST); the census, exit 0, "Read 181 documents holding 272 Chord fences (1 untagged)", "Findings: none"; `npm --prefix website run build`, exit 0 (14:17 CST), no line containing "error", and the route table lists `/chord-writer/phrases` with the other five.
  - Left: the screenshots (Q2, ruled C). The app in `/Applications` is Chord Ava 3.0.2. A 3.1.1 build for this Mac is at `tools/ide/release-avalonia/arm64/ChordAva-3.1.1-arm64.dmg`. `website/src/components/screenshot.tsx` still registers five images of the Swift Chord Writer, and no page uses them.
- **Progress, 2026-12-19 (session 69338c), the screenshots**:
  - David, asked who would put the app into each state: "just list the shots we need and I'll grab them", and then "all are saved in Documents". He took seven from Chord Ava 3.1.1 with The Folly at Fernhill open, and they were copied from his Documents folder into `website/src/images/chord-writer/`: `play.png` and `tests.png` (the whole window, 1688 by 1071), and `world-map.png`, `phrases.png`, `phrase-card.png`, `phrase-list.png` and `publish.png` (one part of the window each, about 780 wide). `play.png` and `publish.png` replace the Swift-era files of those names.
  - `website/src/components/screenshot.tsx` registers the seven, each with alt text written from the image, and no longer registers the Swift images. A capture is a "window" or a "detail": a window is drawn as before, and a detail gets a border, stays inside the text column and is never drawn wider than it was captured.
  - Placed: `play` on the overview; `tests` and `world-map` on `building-playing-and-testing`; `phrase-card`, `phrase-list` and `phrases` on `phrases`; `publish` on `publishing`.
  - Two things the images showed that the pages did not say, both checked in the source and added: on the Phrases tab a new phrase's name left empty is made from its text (`PhraseGridView.cs:174`, `:212`), and the Publish tab has its own Publish… button and the option "Include the in-page menu (Save, Restore, Restart, Quit)" (`PublishView.cs:49`, `:42`, `:46`).
  - A defect found and fixed, outside this phase's Files line: the Documentation tab's renderer drew no images, so each screenshot was shown there as its markdown text (`![](images/chord-writer/play.png)`). `tools/ide/web/docs-tab/src/mdx.mjs:85` already said the renderer handled an image, and no page had used a screenshot before. `tools/ide/web/docs-tab/src/markdown.mjs` now draws `![alt](src)` as an image, `tools/ide/web/docs-tab/src/docs.css` keeps an image inside the text's width, and four tests were added (an image with and without alt text, an image in a code span left alone, a Screenshot reduced and drawn, a Screenshot with no name refused).
  - For David, not done here: `website/src/images/chord-writer/testing.png`, `play-themes.png` and `documentation.png` are no longer used by anything, and the Docs tab build copies the whole image folder into the app. Deleting them is his to say. `publish.png` shows `/Users/david/repos/sharpee/...` and `/Users/david/repos/ifstories/fernhill.zip` in the toolchain's output.
  - The rest of the pages' claims, read after the screenshots were placed (the census's third Phase 6 table, 14 rows). One was out of date on two pages: "A build reads the file as it was last saved, so save first". Every command has saved the unsaved files first since commit `3d526f5d6` (2026-12-17), which is before 3.1.0 (`ShellWindow.axaml.cs:917` to `:924`, `:1742`). `your-first-story` and `building-playing-and-testing` now say a build saves first. One was incomplete: a failed build leaves Play, Tests and World on the last good build (`ShellWindow.axaml.cs:1705` to `:1716`), and the overview now says so.
  - Not read against source, and said so in the census: the `download` page's install steps for each system, and the `publishing` page's paragraphs on the IFID refusal and on why the zip opens from a file. They describe installers and the published toolchain, not the app's window.
- **Demonstrated**: 2026-12-19 (session 69338c), all run after the last page edit. `node tools/ide/web/docs-tab/build.mjs` exited 0 (18:44 CST), "170 pages in nav order ... 11 images (Chord 4.4.0)". `tools/ide/PaneHost/Resources/docs-tab/pages/chord-writer.html` holds "Chord Ava 3.1.1" and the Phrases tab's row; the five Chord Ava pages in the bundle hold seven `<img>` tags between them, and no page in the bundle holds the text `![`. `npx vitest run --root tools/ide/web/docs-tab`: 49 passing, 0 failures (started 18:44:06 CST). `npm --prefix website run build` exited 0 (18:44 CST) with no line containing "error", and its route table lists the six `/chord-writer` routes. Beyond the Demonstration, the three doc suites read 361 passing, 0 failures (started 18:44:07 CST) and the census exited 0 with "Findings: none". `docs/work/update-all-docs/census.md` gives a source file and line for each claim about the app's window on the five pages and the new one; the claims it does not cover are the two groups named in the Progress block above. [verified: the Docs tab tests and the three doc suites, hook row "Tests passed, 3 passed 49 passed 3 passed 361 passed" at 2026-12-19 18:44:13 CST, after the last page edits at 18:43:53] [reported by session, unverified: the Docs tab build, the site build, the census run and the checks of the bundle's pages, which the hooks did not log]
- **Status**: DONE

### Phase 7: The repository's README files, core concepts and the Chord primer
- **Tier**: Medium
- **Budget**: 250
- **Domain focus**: The docs an author meets outside the site: the repository README, the npm package READMEs, and the primer David puts in each new story repository.
- **Entry state**: Phase 1's exit state holds, and Q6 (2) is ruled.
- **Deliverable**:
  - `README.md`: Chord Ava, for macOS, Windows and Linux, in place of "Chord Writer (macOS)". Its Chord example moves to the 4.3.0 forms and is proved by `compose --check` on a scratch copy.
  - `packages/extensions/basic-combat/README.md:51`, as Q6 (2) rules.
  - `docs/core-concepts/README.md`, `docs/core-concepts/channel-io.md` and `docs/core-concepts/transcript-testing.md`: "macOS IDE" becomes Chord Ava, and "Testing tab" becomes the Tests tab.
  - The API reference is confirmed current: a build leaves `packages/sharpee/docs/genai-api/` unchanged.
  - The Chord primer (issues 680 and 767): `docs/work/chord-primer/CHORD-PRIMER.md` is pinned to the published "Sharpee 5.8.2 · Chord 4.4.0".
    - Its 4.0.2-only traps are re-tested on the published CLI, then rewritten or removed.
    - It teaches the number declaration and the aka head.
    - Its example under `docs/work/chord-primer/example/` is migrated, then built, played to the win and tested with `@sharpee/devkit@5.8.2` installed from npm into a scratch prefix, with `NODE_PATH` unset.
- **Files**: `README.md`, `packages/extensions/basic-combat/README.md`, `docs/core-concepts/README.md`, `docs/core-concepts/channel-io.md`, `docs/core-concepts/transcript-testing.md`, `docs/work/chord-primer/`
- **Exit state**: No README or core-concepts page names Chord Writer as the shipping app or shows a removed form or API. The primer and its example hold on the published 5.8.2.
- **Demonstration**: The scratch-installed `sharpee --version` prints "Sharpee 5.8.2 · Chord 4.4.0". `node docs/work/update-all-docs/fence-census.cjs README.md docs/work/chord-primer` exits 0. That `sharpee compose --check` on the example reads "gate-clean", and its `sharpee test` in a scratch copy reports every card passing. `grep -c "Chord Writer" README.md` prints 0.
- **Progress, 2026-12-19 (session 161cc4)**:
  - `README.md`: Chord Ava, "on macOS, Windows and Linux", at the six places that said Chord Writer; the site addresses under `/chord-writer/` are unchanged. The example's three blocks are now the lines of `stories/cloak-of-darkness/cloak.story` as it stands (each block found verbatim in that file by a scratch script), and a scratch copy of that story read "gate-clean" on the published CLI. "107 lines" became 101, the file's length.
  - `packages/extensions/basic-combat/README.md:51`: `context.world.getPlayer()` became `context.world.playerCharacter` (`packages/world-model/src/world/WorldModel.ts:1565`), as Q6 (2) rules. One line.
  - Core concepts: "macOS IDE" became Chord Ava at `docs/core-concepts/README.md:10`, `channel-io.md:61` and `:398`; "Testing tab" became "Chord Ava's Tests tab" at `README.md:99`, `README.md:895` and `transcript-testing.md:36`.
  - The API reference: `./repokit build dungeo` exited 0 and rewrote every file under `packages/sharpee/docs/genai-api/` (dated 19:06 CST), and `git status --short packages/sharpee/docs/genai-api` printed nothing. The build also restamped `BUILD_DATE` in `stories/dungeo/src/version.ts`, which is outside this phase's Files line.
  - The primer, on `@sharpee/devkit@5.8.2` installed from npm into a scratch prefix with `NODE_PATH` unset:
    - The pin, the version line the reader checks, and the success line read 5.8.2 and 4.4.0. The Status paragraph says what was run on 2026-12-19.
    - The four example stories were migrated (kind on line 2, `aka` on the `create` line, a number word on every thing, container, supporter and door), and the test tree's first card moved from `boot` to `opening`, which 5.8.2 requires. `trap.story` was rewritten, because `change it to lit` in a trait whose carriers are not all light sources is now `analysis.change-state-pairing`. A fifth story, `example/forms.story` (new), holds the forms the primer newly teaches.
    - Traps played again. Gone, and removed from the primer: `change` to a platform state doing nothing, one pull only on `pullable`, a pulling or pushing clause needing its trait word, `the story is <state>` as an error, `sharpee play` printing no prologue or banner, a `states` claim on `lit` failing. Kept: greetings with no character-model line fail at load. Changed: a trait and its carrier with an `on` clause for one standard verb (the carrier's answers, and `sharpee test` reports the trait's as a failed derived test, exit 1). Not run again and taken out: the `play sound` line.
    - 79 one-construct stories were compiled for the diagnostic codes the primer names. Two claims changed: a refusal below an effect is `analysis.refusal-after-mutation` or `analysis.refusal-misplaced` in a clause as well as an action, and `analysis.slot-unused` is about a second slot.
    - New text: the `create` line and the number rule with `singular of` and `plural of` and their three errors; brackets in prose and `define browser classes`; the `when the game starts` block; `change` writing platform states; the test folder named for the `.story` file; a failed derived test failing the run; the "Examinable lens" list.
    - `docs/work/chord-primer/chord-4.0.2-gaps.md` has a table of each gap's state at 4.4.0. Its older tables are left as written.
  - Outside this phase's Files line: `docs/roadmap/README.md:9` read "Sharpee `5.0.0` · Chord language `3.0.0` · Chord Writer `1.0.0`" and now reads 5.8.2, 4.4.0 and Chord Ava 3.1.1, and line 69 names Chord Ava.
  - Three READMEs under `tools/ide/` still named Chord Writer as the app, and the question was put to David. **Ruled, 2026-12-19 (David, session 161cc4): "The name of the IDE is Chord Ava and that should be wherever is appropriate. Chord Write should be changed to Chord Ava where appropriate."** Done under that ruling, all outside this phase's Files line:
    - READMEs: `tools/ide/README.md` (titled Chord Ava; the Swift head is described as retired on 2026-12-04 and kept as reference; the Windows installer is named), `tools/ide/PaneHost/README.md`, `tools/ide/vendor/node/README.md`, `packages/ide-protocol/README.md`, `branch-stories/secret-letter/README.md:45`, `test-stories/refectory/refectory.test-set.md:4`, `docs/core-concepts/README.md:83`, and `CLAUDE.md:56` ("Chord and Chord Ava").
    - Messages a person reads: Chord Ava's own world-index error (`tools/ide/PaneHost/Shell/WorldIndexSchema.cs`, with its test), `sharpee publish`'s hint (`packages/devkit/src/standalone/publish.ts:125`), and the comment in the bundled `sharpee` launchers (`tools/ide/vendor-toolchain.sh` and its fixture). They reach people at the next devkit publish and the next Chord Ava build.
    - Comments: 20 files under `packages/` (devkit, world-index, ide-protocol, branch-tester, bootstrap, platform-browser, and two devkit templates), 4 under `website/`, 7 under `tools/ide/`, and `scripts/make-story-artifacts.mjs`. `./repokit protocol` regenerated the two protocol files from the changed comments, and the build changed one line of `packages/sharpee/docs/genai-api/presentation.md`.
    - Left as they are, because they name the Swift program or record a date: `tools/ide/README.md`'s rows and heading for the Swift head, `tools/ide/package-avalonia.sh`, `AppIdentity.cs:3`, `AppIdentityTests.cs`, `ShellWindow.axaml.cs:348`, `vendor-story-templates.sh:4`, `tools/ide/project.yml`, everything under `tools/ide/SharpeeIDE*`, `website/src/lib/releases-data.json`, `docs/releases/`, `docs/roadmap/roadmap-006.md`, ADRs, session records, plans and proposals, the pinned 4.1.0 manual, and `stories/thealderman/docs/conversation.md`. The site's `/chord-writer/` addresses and the `chord-writer` folder names are unchanged. `docs/book/chord-v4.3.0/` (one file) is Phase 8's.
    - Run after the last of these edits: devkit, 274 passing, 0 failures, 1 skipped; world-index, 282 passing, 0 failures, 1 skipped; `dotnet test tools/ide/PaneHost.Tests` filtered to WorldIndexSchema and AppIdentity, 20 passing, 0 failures; `./repokit build dungeo`, exit 0; `pnpm exec turbo run test:ci --continue --output-logs=errors-only`, "Tasks: 74 successful, 74 total".
  - Issues: comments on 767 and 680. Filed: 976 (`sharpee test` names the folder `<story-id>.tests/` and finds it by the file's name), 977 (a kind after the `aka` words compiles as an alias), 978 (`CLAUDE.md`, `tools/ide/README.md` and one line of the core concepts still use the old names, all outside this phase's Files line).
- **Demonstrated**: 2026-12-19 (session 161cc4), run at 19:16 CST after the last edit to the README, the primer and its examples, on a fresh scratch copy. The scratch-installed `sharpee --version` printed "Sharpee 5.8.2 · Chord 4.4.0". `node docs/work/update-all-docs/fence-census.cjs README.md docs/work/chord-primer` exited 0: "Read 3 documents holding 16 Chord fences (1 untagged)", "Findings: none". `sharpee compose --check` read "gate-clean" on `cellar-bell.story` and on the other four example stories. `sharpee test` on the scratch copy of the example read "12 cards passing, 15 assertions passing" and exited 0. `grep -c "Chord Writer" README.md` printed 0. Beyond the Demonstration: `sharpee build` wrote `dist/web/cellar-bell/` and the example played to "The story has ended" (both at about 19:07 CST, on the story text as it now stands), and the primer's printed story equals `example/cellar-bell.story` below its two comment lines. Not checked: the word lists in sections 4 to 6, which the primer says were not each run. [reported by session, unverified: no hook row records these runs]
- **Status**: DONE

### Phase 8: The Chord Manual's text at Chord 4.4.0
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: The manual teaching 4.4.0, with The Relighting carrying any example it needs.
- **Entry state**: Q1 is ruled (and, under (a), the cover line). The edition's sources are `packages/chord` and `packages/text-blocks` at `bb3c37be1` or later, never `website/` or `branch-stories/`.
- **Deliverable** (written for Q1 (a); under (b) the copy step is dropped and every path below is the 4.3.0 one):
  - The edition: `docs/book/chord-v4.3.0/` is copied to `docs/book/chord-v4.4.0/` (new), and `tutorials/relighting/chord-v4.3.0/` to `tutorials/relighting/chord-v4.4.0/` (new). The output name and the cover in `book/chord-v4.4.0/` (new) are set with David's edition line. Nothing under 4.1.0 is touched.
  - `docs/book/CLAUDE.md`, before the copy: its section on the Chord edition names `chord-v4.4.0` as the edition being written and `chord-v4.3.0` as pinned beside `chord-v4.1.0`, and it records David's extension of the 2026-12-01 exception (Q1 (a)) in his words, with its date. Its check commands name the 4.4.0 paths.
  - Chapters:
    - Chapter 2 gets the prologue sentence (issue 940).
    - A section on brackets in prose, from `docs/book/chord-v4.3.0/parts/part-4/20-phrases.md:201` on: the forms, nesting, markers inside, the escapes, where brackets are read and where not, and the names by family. This is issue 944's outline.
    - `define browser classes` with the story stylesheet and its errors, in the chapter on the page the player sees.
    - A variant read as a template (issue 943).
    - Checked phrase names at a rank's `says` (chapter 18), a hunger band's `says` (chapter 35) and a channel's `return phrase` (chapter 37), where snippet 6's `bell-caption` is declared (issue 950).
  - The Relighting: where a chapter shows a bracket on the running example, the companion folder and its trees change with it. Claude decides that content.
  - The pins: the title page, preface, copyright page and front matter name Chord 4.4.0 and Sharpee 5.8.2.
  - The appendices are regenerated with `node scripts/generate-chord-appendices.cjs`. Appendix H is reviewed at 5.8.2: a defect met while writing is worked around in its chapter and recorded there.
  - The book's rules hold: no em dash outside verbatim platform output, and complete sentences. Fences are re-extracted with `node scripts/extract-book-snippets.cjs`.
- **Files**: `docs/book/chord-v4.4.0/` (new), `tutorials/relighting/chord-v4.4.0/` (new), `book/chord-v4.4.0/` (new), `docs/book/chord-v4.3.0/`, `tutorials/relighting/chord-v4.3.0/`, `docs/book/CLAUDE.md`
- **Exit state**: Every 4.4.0 entry in `packages/chord/src/version.ts` is taught. Every fence is proven and every tree passes on the in-repo 5.8.2. The edition renders.
- **Demonstration**: `node scripts/check-chord-snippets.cjs docs/book/chord-v4.4.0/` exits 0, printing "snapshots: 37 of 37 load" and "every fence is proven". The in-repo `sharpee test .`, run in a scratch copy of each companion folder, totals "37 directories, 37 exit 0". `./scripts/build-book.sh chord-v4.4.0 html` exits 0. The em-dash check from `docs/book/CLAUDE.md`, run on the edition's front matter and parts, shows only verbatim platform output. Under Q1 (b), every chord-v4.4.0 path here reads chord-v4.3.0.
- **Progress, 2026-12-19 (session 380d24)**:
  - The edition. `docs/book/CLAUDE.md` was changed first: `chord-v4.4.0` is the edition being written, `chord-v4.3.0` is pinned beside `chord-v4.1.0`, and David's extension of the 2026-12-01 exception is recorded with its date and his answer. Then the tracked files of `docs/book/chord-v4.3.0/` (437) and `tutorials/relighting/chord-v4.3.0/` (292) were copied with `git archive`, so no `build/`, `web/` or `dist/` came along. `git status` shows nothing changed under either 4.3.0 path or under 4.1.0.
  - The baseline, before any chapter changed, on the in-repo "Sharpee 5.8.2 · Chord 4.4.0": the snippet check read 306 fences, 0 failed, "every fence is proven", and the trees read "37 directories, 37 gate-clean, 37 exit 0". These are the tree runs the Survey said were not repeated at 4.4.0.
  - The pins: `output-name` is `the-chord-manual-4.4.0`; `book.yaml`, the title page ("Revised 19 December 2026"), the copyright page and the preface name Chord 4.4.0 and Sharpee 5.8.2; "How to read this book" gives the `chord-manual/4.4.0/` addresses; chapter 4's four quoted lines were replaced from runs on the `part-1` folder.
  - The cover: `book/chord-v4.4.0/chord-v4.4.0-cover.html` is the 4.3.0 source with the edition line changed to David's "Third Edition (for Chord 4.4.0)" (one exact edit, one match), rendered in headless Chromium to a 1800 by 2700 PNG and a one-page 432 by 648 point PDF whose text reads that line. The same scratch script, run on the 4.3.0 source, gives a PNG byte for byte equal to the committed 4.3.0 one.
  - Chapter 2: one paragraph after the short-form trap. It says the prologue is read as a phrase's text is, that prose under `prologue:` may use the line break and brackets, that a prologue naming a phrase keeps its paragraphs, line breaks, variants and `verbatim` shape, and that a prologue holding a gap for a value is not printed. Each was run in a scratch story (issue 940).
  - Chapter 20: a new section, "Brackets", with five parts: the names by family; lines, breaks and values (a side example, `tide-board`, with what the command line prints); a marker inside a bracket; square brackets that are only square brackets (the refusal `analysis.bracket-unregistered`, quoted from a run, and the backslash); and where brackets are read. Also new: `or` with no strategy, a `nothing` variant, a marker in a variant (issue 943), and `analysis.marker-unbindable` in "A phrase inside a description". Chapter 21 has the same refusal for a `present` phrase. Every quoted reply and message is from a run on the in-repo 5.8.2 (issue 944).
  - Chapter 37: a new section, "Names of your own": the `define browser classes` block, the rules for a name, the stylesheet rule, the class a platform name gets, and a table of the six codes with one message quoted. The fence in "What a channel may return" declares `bell-caption`, so the extracted snippet no longer reports `analysis.missing-phrase` (issue 950).
  - Checked phrase names: chapter 18 teaches `says` on a rank line, which the 4.3.0 edition did not, with a reply played on a scratch copy of the `chapter-18` folder (the phrase is printed in place of the line about rising to the rank) and the refusal quoted from a run; chapter 35 and chapter 37 each say the key must be declared.
  - The Relighting, Claude's content: Hobb's word is marked `[em:Gnusto]` in his three sayings, in the 20 stories from `chapter-20` to `chapter-40`. In `chapter-37` to `chapter-40` the story registers one name of its own, `toll`, in a `define browser classes` block at the foot of the file (so no line number the later chapters quote moves), uses it in the phrase `toll-near`, and has a rule for `.toll` in `browser/relighting.css`. `part-8` is a different story file with neither phrase changed, and it was left as it is. No tree file changed: a tree reads the words, and the words did not move.
  - In a browser: the `chapter-37` page was built in a scratch copy with the in-repo CLI and typed into in headless Chromium. After the tree's winning line it holds 8 elements of class `toll`, each "tolls", in small capitals with 2.04px letter spacing; after `north`, `south` it holds one element of class `sharpee-em`, "Gnusto", in italics; and no bracket is printed as typed. `node scripts/chord-manual-browser-check.cjs` on the same folder read "21 passing, 0 failures".
  - Chapter 23: the reply to `scrawl hello there world` was `[scrawled: hello there world]`. A phrase with that text no longer compiles (`analysis.bracket-unregistered`, run), so the chapter now shows a phrase and the reply it prints.
  - Chapter 38: "Chord Ava has a Testing tab" now reads "a Tests tab". The quoted message that says "Testing tab" is the published tool's and is left.
  - The appendices: `node scripts/generate-chord-appendices.cjs` printed "Sources at Sharpee 5.8.2 · Chord 4.4.0". Appendix A has the `define-browser-classes` rule (217 rules in 25 sections, from 216 in 24); B to G differ from 4.3.0 only in the version line.
  - Appendix H at 5.8.2: the hand-over turn (issue 815, the same text), leaving the skiff, the inventory (issue 594) and the "hobbs" finding were played again on the in-repo build and still happen. The two `sharpee claim` entries were not played again; issues 716 and 782 are open. One new entry: `about` prints the brackets in the header's `description:` as typed, where the opening reads them. Chapter 20 tells the reader to keep brackets out of `description:`. Filed as issue 979.
  - Quoted transcripts against the trees: a scratch script captured every card's reply from the 37 trees and compared each quoted turn in the edition with them. Of 344 turns, 262 are equal to a captured reply and 2 are part of one. The same script on the 4.3.0 edition and its folders gives the same list of turns it cannot match, less the two this phase added. So every turn a tree covers reads at 5.8.2 as the 4.3.0 edition printed it.
  - Not re-run, and for Phase 9: the 80 quoted turns the comparison could not match (36 whose command no tree types, 44 whose reply is from a side example or a state no tree reaches), apart from the ones this phase wrote and ran; chapter 37's quoted `sharpee build` output, whose sizes differ on the in-repo build (2.0mb and 3.7mb against the quoted 2.4mb and 2.7mb); and chapters 38 to 40's quoted `sharpee test`, `claim` and `publish` output. Expected to differ between the in-repo and the published CLI in Phase 9: the `publish` hint, which says "Chord Ava" in the tree since Phase 7 and "Chord Writer" in the published 5.8.2, as chapter 40 quotes it.
  - Outside this phase's Files line, as the 4.3.0 edition's plan did for its copy: `scripts/generate-chord-appendices.cjs` and `scripts/check-bare-story-install.cjs` default to the 4.4.0 paths, so a run with no path cannot overwrite the pinned 4.3.0 appendices; the header comments of `scripts/build-book.sh`, `scripts/extract-book-snippets.cjs` and `scripts/book-web-nav.cjs` name the new edition.
- **Demonstrated**: 2026-12-19 (session 380d24), all run after the last edit to a chapter or a companion file, on the in-repo "Sharpee 5.8.2 · Chord 4.4.0" at `a9762ee52` plus this phase's uncommitted edits. `node scripts/check-chord-snippets.cjs docs/book/chord-v4.4.0/` exited 0 (20:16 CST): "total 318 … 2 complete, 233 snapshot, 83 fragment, 0 waiting, 0 failed", "snapshots: 37 of 37 load", "every fence is proven". A scratch loop running `node packages/devkit/dist/cli.js test .` in a scratch copy of each companion folder printed "TOTAL 37 directories, 37 gate-clean, 37 exit 0" (20:17 CST). `./scripts/build-book.sh chord-v4.4.0 html` exited 0 (20:18 CST) and wrote `docs/book/chord-v4.4.0/build/the-chord-manual-4.4.0.html`, which holds "Chord 4.4.0, Sharpee 5.8.2". `grep -rn "—" docs/book/chord-v4.4.0/frontmatter docs/book/chord-v4.4.0/parts` printed 73 lines: the 71 of the 4.3.0 edition, three of them with the version changed, and two new ones, both compiler messages quoted from runs. The five 4.4.0 entries and where they are taught: the prologue in chapter 2; brackets in chapter 20; `define browser classes` in chapter 37; a variant read as a template in chapter 20; checked phrase names in chapters 18, 35 and 37. Not done in this phase: the EPUB and PDF builds, and the replays listed above as Phase 9's. [reported by session, unverified: the hooks log no row for these runs]
- **Status**: DONE

### Phase 9: The manual proven on the published 5.8.2, and its site copy prepared
- **Tier**: Medium
- **Budget**: 250
- **Domain focus**: The edition on the toolchain a reader installs, and its pages on sharpee.net, built locally.
- **Entry state**: Phase 8's exit state holds. npm serves `@sharpee/devkit@5.8.2`, as it has since 2026-12-19T02:08Z.
- **Deliverable**:
  - `@sharpee/devkit@5.8.2` is installed from npm into a scratch prefix. With `NODE_PATH` unset:
    - the snippet check runs with `--sharpee-cli`;
    - the 37 tree runs run in scratch copies;
    - the appendices are regenerated with no change;
    - `chapter-40` is built, published and played from a bare folder;
    - the browser check runs on a `chapter-37` page;
    - `./scripts/build-book.sh` runs with `all`.
  - A reply that differs between the in-repo and the published CLI stops the phase for David.
  - The site copy:
    - `website/scripts/publish-chord-manual.mjs` and `website/scripts/publish-relighting.mjs` move to the edition, and `website/scripts/sync-chord-manual-companion.mjs` serves every edition's folders.
    - Under Q1 (a), `website/src/app/chord-manual/4.4.0/relighting/page.tsx` (new) is added.
    - `website/src/app/chord/manual/content.mdx` names the edition, Chord 4.4.0 and Sharpee 5.8.2, and keeps the earlier editions.
    - `website/src/app/play/page.tsx:47` points to the new play build.
    - Every 4.1.0 and 4.3.0 address still answers.
  - No deploy (Q7).
- **Files**: `docs/book/chord-v4.4.0/`, `website/scripts/publish-chord-manual.mjs`, `website/scripts/publish-relighting.mjs`, `website/scripts/sync-chord-manual-companion.mjs`, `website/src/app/chord-manual/`, `website/src/app/chord/manual/content.mdx`, `website/src/app/play/page.tsx`, `website/public/downloads/`, `website/public/chord-manual/`
- **Exit state**: The published 5.8.2 proves every fence and passes every tree. The site builds locally with the edition's routes, and every earlier edition's address still answers.
- **Demonstration**: The scratch-installed `sharpee --version` prints "Sharpee 5.8.2 · Chord 4.4.0". The snippet check with `--sharpee-cli` exits 0 with "every fence is proven". The tree runs total "37 directories, 37 exit 0". `git status --porcelain` on the edition's backmatter prints nothing after the regeneration. `node scripts/chord-manual-browser-check.cjs` ends "0 failures". `pnpm test:scripts` passes. `npm --prefix website run build` exits 0 and lists the manual's route. A local serve answers 200 for the new edition's PDF, web book, play build and companion listing, and for the 4.1.0 and 4.3.0 ones.
- **Demonstrated**: 
- **Status**: CURRENT (since 2026-12-19)

### Phase 10: The Sharpee book v2.0.0 at the 5.8.2 platform (held on Q5)
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: The TypeScript authoring book, the one book edition that follows the live platform.
- **Entry state**: Q5 is ruled to keep this phase here. `docs/book/v1.5.0/` is never touched.
- **Deliverable**:
  - Every chapter of `docs/book/v2.0.0/` is read against the published 5.8.2 API reference (`packages/sharpee/docs/genai-api/`). The 13 removed-API lines and every other surface that moved since 2026-10-21 are rewritten.
  - The author snippets are assembled in reading order and type-checked in a scratch project against `@sharpee/sharpee@5.8.2` from npm.
  - Quoted output is re-run on the published platform. Fences are re-extracted with `node scripts/extract-book-snippets.cjs`.
  - The subtitle and any revision date are set as David rules (issue 832).
- **Files**: `docs/book/v2.0.0/`
- **Exit state**: No snippet uses a removed API, the assembled author code type-checks against 5.8.2, and the book builds.
- **Demonstration**: The scratch type-check of the assembled snippets against the published @sharpee/sharpee 5.8.2 exits 0. `./scripts/build-book.sh v2.0.0 all` exits 0. `grep -rn "—" docs/book/v2.0.0/frontmatter docs/book/v2.0.0/parts` shows only the permitted cases. `grep -rnE "getPlayer\(\)|\.playerId" docs/book/v2.0.0/parts` prints nothing.
- **Demonstrated**: 
- **Status**: PENDING

### Phase 11: The familyzoo tutorial re-synced to 5.8.2 as a whole edition (issue 224; held on Q5)
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: The book's companion tutorial, re-synced whole and never patched piecemeal.
- **Entry state**: Q5 is ruled to keep this phase here, and Phase 10's exit state holds, since the tutorial follows the book's v2.0.0 chapters.
- **Deliverable**:
  - `tutorials/familyzoo/v2.0.0/` is brought to the 5.8.2 API as one edition, chapter by chapter, matching the book. `tutorials/familyzoo/v1.5.0/` is the pinned edition and is not touched, so its `test:npm` stays red, and that is recorded on issue 224.
- **Files**: `tutorials/familyzoo/v2.0.0/`
- **Exit state**: The v2.0.0 tutorial type-checks and its transcripts pass against the packages a reader installs.
- **Demonstration**: `./repokit test:npm tutorials/familyzoo/v2.0.0` exits 0.
- **Demonstrated**: 
- **Status**: PENDING

### Phase 12: Language phase for every author-facing document this plan writes or changes
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: The wording of the user-facing material this plan produces (ADR-0065)
- **Entry state**: Every other phase is DONE, or ABANDONED by David's ruling on Q5.
- **Deliverable**: Before step 1, the folder entries in this phase's Files line are replaced with every file under them that differs from the commit that added `docs/work/update-all-docs/plan.md`. Generated copies are left out (the Docs tab bundle, `website/src/lib/releases-data.json`, `website/src/lib/roadmap-data.json`, `website/public/search-index.json`), so the reader is given files, not folders. Then:
  1. Run the `language-verification` agent on the files of the `**Files**:` line. Give it the list of files and nothing else: no account of what the text means and no note about which lines are new.
  2. Rewrite each sentence the agent reported that stands in the plan's own lines. The plan's own lines are every line of a file the plan created, and in a file that already existed, the lines that differ from the commit that added the plan's `plan.md`. When the plan is not committed yet, they are the lines that differ from the last commit.
  3. Leave every other sentence the agent reported exactly as it is. No sentence the plan did not write is changed by this phase.
  4. Run the agent a second time on the same files, again with only the list.
  5. List for the person each sentence the second reading still reports in the plan's own lines, with its file and its pattern, and ask for a ruling on each one, to keep it or to have it rewritten, in a selective prompt (ADR-0058). Never keep a reported sentence on the session's own judgement, whatever the reason for it. What the person said before the second reading is not a ruling, so a sentence they asked to keep is left as it is, listed with the others, and held for their answer to the prompt. The phase stays CURRENT until the person has ruled on every one.
  6. When the phase completes, list for the person what the agent reported in text the plan did not write. Those findings are left unchanged and do not hold the phase open.
- **Files**: `website/src/app/chord/`, `website/src/app/learn/`, `website/src/app/chord-writer/`, `website/src/app/sharpee/`, `website/src/app/page.tsx`, `docs/releases/release-5.8.0.md`, `docs/releases/release-5.8.1.md`, `docs/releases/release-5.8.2.md`, `docs/roadmap/`, `docs/book/chord-v4.4.0/`, `tutorials/relighting/chord-v4.4.0/`, `README.md`, `packages/extensions/basic-combat/README.md`, `docs/work/chord-primer/CHORD-PRIMER.md`, `docs/book/v2.0.0/`, `tutorials/familyzoo/v2.0.0/`
- **Exit state**: Nothing the reader reported in the plan's own lines is left without a rewrite or the person's ruling; what it reported in other text is listed for the person and unchanged
- **Demonstration**: The language-verification agent's two reports, the first before the rewrites and the second after them. The Demonstrated line names: the files read; how many instances of each pattern the agent reported and the session rewrote; how many were listed for the person and left; each ruling the person gave, with its sentence; and that nothing the agent reported in the plan's own lines is left without a rewrite or a ruling. The phase is not completed until every ruling is recorded on that line.
- **Demonstrated**: 
- **Status**: PENDING

## After this plan (publication, as Q7 asks)

Under Q7 (a), these steps make up the second plan, written when this one closes:
- the manual's naive-reader runs, if Q1 calls for them, closing only on a perfect run;
- the site deploy;
- any Chord Ava build (Q3).

Two rules hold whichever way Q7 is ruled:
- **The deploy.** Claude runs `website/deploy-remote.sh` only once David has asked for the publication. It is never run from a commit whose `website/src/lib/versions.json` names a Chord Ava version the server does not hold: every download file that version names is requested first and must answer 200.
- **Archiving.** When the language phase is DONE, the plan is archived with `bash ~/.claude/scripts/plan-archive.sh update-all-docs`, which finds `docs/work/update-all-docs/plan.md`.
