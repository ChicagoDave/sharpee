# Session Plan: Build ADR-423, the reduced Chord syntax

**Created**: 2026-12-31
**Plan Status**: ACTIVE
**Approval**: not yet given. The plan was put to David on 2026-12-31 (session de36e8) with a recommendation for each of Rulings 1 to 9. The purpose, the rule and the finish line are his words of that day. Phase 1 does not start before he says so.
**Purpose**: All of this work, the examination of Chord and the build that follows it, is meant to close all the normal IF gaps, fill in the missing pieces, and clean up the syntax, so that Chord is normalized into a cohesive whole (David, 2026-12-31).
**Rule**: Reduction is acceptable as long as it does not reduce capability or features (David, 2026-12-31). What an author writes may get smaller. What an author can do may not. A phase that finds something 4.5.0 does in play and the new form cannot do stops and brings it to David. The capability stories are played in every phase to show that none was lost. The losses already ruled on are under "What leaves Chord".
**Overall scope**: Build the 39 changes of ADR-423 and the three forms of its D12 in the compiler, the Story IR interpreter, the character model and the places that read or write Chord, remove every old form with no period in which both are read, rewrite every Chord source in the repository that this plan converts, and show each acceptance item of the ADR and each fault it covers on the real engine. It is built on the branch `reduced-chord-syntax` and merged to main once, after the last phase, when David says so.
**Bounded contexts touched**: the Chord language (`packages/chord`); the Story IR interpreter (`packages/story-loader`); the character model (`packages/world-model`, `packages/character`); standard and story actions and their clauses (`packages/stdlib`, `packages/story-loader`); the parser's refusals and their words (`packages/parser-en-us`, `packages/lang-en-us`, `packages/engine`); perception (`packages/engine`, `packages/stdlib`); testing (`packages/branch-tester`, `packages/world-index`, `test-stories`); Chord Ava (`tools/ide`); the guide (`website/src/app/chord`).
**Key domain language**: clause, `while`, default responses, a named `states` line (a state group), a feeling with a strength, a block that ends where its indent does.

## The finish line

"the line should be a test - a set of stories (as many as needed) that implement all the delineated capabilities" (David, 2026-12-31).

**The list.** `docs/work/reduced-chord-syntax/capabilities.md` (new, Phase 1) has one row for each thing an author can do: the examination's 201 features, the 39 changes and the three forms of D12, its 78 gaps, the three features of ADR-424, and the three unfinished features of change 36. Each row names the part of the work that delivers it, and the story and card that show it.

**The stories.** They live in `capability-stories/` (new, Phase 2). The 48 stories of the examination are the start: `docs/work/archive/chord-elegance/examination/coverage.md` already gives a story and a turn for each feature in Chord 4.5.0, and each story has its tests. They are copied, and the archive is left alone. The test stories this plan adds count too, and a capability that none of them shows gets a story.

**The test.** `scripts/check-capabilities.mjs` (new, Phase 2) plays the stories and fails when a row has no card, when a card it names fails, or when a card claims nothing about what the capability did. A feature that prints nothing, such as publishing the source, names a package test in place of a card.

**The three parts.** The purpose at the head of this plan is met when every row passes.

1. **The reduced syntax**: this plan. Its rows are the features that work in 4.5.0, the 39 changes, D12, and the 17 gaps the changes settle.
2. **The gaps**: a plan of its own, after David has ruled on each: the other 61 gaps, ADR-424's clock, requests and voices, and the unfinished features (how a person's mind works, whom a person protects, honor). Its rows are in the list from the start, marked as not delivered yet.
3. **The faults**: the issues of the examination still open by then. A fault that stops a row passing is mended in the part that row belongs to.

## References consulted
- `docs/architecture/adrs/INDEX.md` — the ADR index, rebuilt for this plan by `adr-index.sh`: 428 records (50 OPEN, 299 IMPLEMENTED, 70 ABANDONED, 9 IGNORE, 0 unclassified). No record's Kind is `product`. Opened: ADR-423 in full; the OPEN ADR-424, 419, 359, 243, 246 and 217; the IMPLEMENTED ADR-118, 257, 295, 394, 395 and 415 by their Consequences. The Summaries of the other OPEN records were read in the index; the plan review then added ADR-220 (OPEN) and the IMPLEMENTED ADR-289, 356, 371, 388, 403 and 421, and no other bears on this plan. The seventeen ADRs that ADR-423 replaces in part already carry their notes and were not opened. ABANDONED and IGNORE records were not opened.
- `docs/architecture/adrs/adr-423-the-reduced-chord-syntax.md` (OPEN, ACCEPTED) — the decision this plan builds: D1 to D12, the 39 changes, What this supersedes, Consequences and Acceptance 1 to 10. Its list of changes that need the platform is checked against the code below, and the check does not match it.
- `docs/architecture/adrs/adr-424-clocks-requests-and-voices.md` (OPEN, DRAFT) — the clock, requests and voices. The draft grammar holds them; this plan builds none of them, and takes their productions out of the target grammar.
- `docs/architecture/adrs/adr-419-portals-are-a-bundled-extension.md` (OPEN, ACCEPTED, not built) — touches the same packages. Its Chord forms will be written in the reduced syntax when it is built; nothing here may close off its `remembered` slot or its entering slot's rename.
- `docs/architecture/adrs/adr-359-every-entity-names-its-kind.md` (OPEN, DRAFT) — its D10 left open how blocks end, and change 38 answers it. ADR-359 carries no note saying so; Phase 15 adds a dated line. Its other proposals are not touched.
- `docs/architecture/adrs/adr-243-chord-story-person.md` (OPEN) — not built. Its text relies on `proper` on the player (its lines 66 to 69), which change 1 removes. It carries no note; Phase 15 adds a dated line.
- `docs/architecture/adrs/adr-246-chord-perception-predicates.md` (OPEN) — decided a `cannot see` spelling. Change 12 adds `cannot see`, `cannot reach` and `cannot hear`, the same words.
- `docs/architecture/adrs/adr-217-chord-timer-controls.md` (OPEN) — timer controls not built; change 15 adds a stage length and nothing of ADR-217.
- `docs/architecture/adrs/adr-118-stdlib-action-interceptors.md` (IMPLEMENTED) — the order between blocks that D2 keeps.
- `docs/architecture/adrs/adr-257-chord-language-version.md` (IMPLEMENTED) — the language version moves at publish, not with a landing.
- `docs/architecture/adrs/adr-295-computed-exits.md` (IMPLEMENTED) — a conditional exit is trait data with a registered resolver. Change 20 is built on it if Phase 1 confirms it carries a `while` per destination.
- `docs/architecture/adrs/adr-394-responses-belong-to-their-owners.md` (IMPLEMENTED) — its D9 is replaced by change 7. It left open "refusal arms are evaluated before requirements regardless of written order", which change 8 ends.
- `docs/architecture/adrs/adr-220-doors-and-portals.md` (OPEN) — the exit data model does not grow, and `when` with a worked-out destination is the one model for an exit with a condition. Change 20 is built inside it.
- `docs/architecture/adrs/adr-289-chord-routing-decided-once.md` (IMPLEMENTED) — every choice of what runs is made once and recorded (`packages/story-loader/src/decisions.ts`), and the report reads the record. Choosing the first clause that holds is such a choice.
- `docs/architecture/adrs/adr-356-the-story-is-the-test-suite.md` (IMPLEMENTED) — a test is derived for each branch of each clause. Change 8 turns the refusals of one clause into clauses of their own.
- `docs/architecture/adrs/adr-371-object-side-adjectives-lowering-raising-burning-setting.md` and `docs/architecture/adrs/adr-403-a-machine-trigger-is-its-things-answer-to-the-verb.md` (IMPLEMENTED) — a thing's clause, its topic table or a machine's trigger is its answer to a verb that does nothing by itself. Change 7 adds a thing's own clause for a story's verb.
- `docs/architecture/adrs/adr-388-persisted-identity-for-chord-saves.md` (IMPLEMENTED) — a clause is known in a save by its head without its `while`, with a number among clauses that have the same head. Change 8 makes such clauses common.
- `docs/architecture/adrs/adr-421-who-speaks-and-who-is-interrupted.md` (IMPLEMENTED) — a character's own lines go through one step that decides who speaks. Goals, questions and `after seeing` must not go round it.
- `docs/architecture/adrs/adr-395-exploring-tests-run-on-test-stories.md` (IMPLEMENTED) — demonstrations run on `test-stories/`, and "a plan that adds a Chord error compiles `test-stories/` in its census, as it does `stories/` and `branch-stories/`".
- `docs/architecture/adrs/adr-415-the-compiler-reports-phrase-uses-and-chord-ava-edits-phrases.md` (IMPLEMENTED) — a new place where a phrase name stands records a use, and a change to how phrases are written runs Chord Ava's phrase tests too.
- `docs/architecture/chord-grammar-changes.md` — every grammar change, removal and rename needs David's approval and a dated row; rows are never removed.
- `docs/work/archive/chord-elegance/examination/reduced/reduced-chord.ebnf` and `reduced-syntax.md` — the draft grammar and each change beside a real story. The draft applies R4 to R66 and R69 to R84 only.
- `docs/work/archive/chord-elegance/findings.md` — the report, and "Phase 28: the ruling on each fault", whose faults marked covered by ADR-423 are in the table below.
- `docs/work/archive/chord-elegance/examination/rulings.md` — R1 to R105, David's words. This plan reopens none of them.
- `docs/work/archive/every-actor-remembers/plan.md` — the shape David approved, and the memory forms that must survive every step.
- `docs/core-concepts/README.md` and `docs/core-concepts/prerequisites.md` — behaviors own mutations (the character model's own mutators are the recorded exception), the perception queue, the build order, and "cite a file and a line you have read".
- `packages/stdlib/CLAUDE.md`, `packages/world-model/CLAUDE.md`, `packages/lang-en-us/CLAUDE.md`, `packages/parser-en-us/CLAUDE.md` — the lifecycle engine and its one call site, the root barrel, the message contract and `./repokit aliases`, and that the parser's seat questions and scope refusals are lang-en-us templates.
- `test-stories/README.md` — five rooms at most, a test set written first, trees written through branch-tester's canonical writer.
- `docs/context/project-profile.md` — the gates beside `test:ci`, the build order, and that versions move at publish.
- `docs/context/session-20261231-2041-every-actor-remembers.md` — open items: the merge of `every-actor-remembers` (done, PR #1103), this plan, issue 1063 (outside this plan), and ADR-424's open questions, left for later.
- `docs/work/stdlib-reference-messages/plan.md` — paused and never approved. This build changes text on the same page, `website/src/app/chord/stdlib/reference/content.mdx` (Ruling 9).
- `docs/proposals/code-documentation-sweep.md` — accepted items not yet planned; none touches Chord syntax.
- Product ADRs not consulted (no Scope intersection): none

## Rulings for David

None is answered yet. Nothing here reopens ADR-423 or R1 to R105.

**Ruling 1 (before Phase 1). Where the corrected target grammar lives.** ADR-423's Consequences say the draft needs D12's three forms and must refuse the bare clause on asking before the build. The draft is in the archive of a finished plan.
- **a.** Write the corrected grammar as `docs/work/reduced-chord-syntax/reduced-chord.ebnf`, leave the archive as it is, and add a dated line to ADR-423 naming the new file. *Recommended:* the archive stays the record of what the examination produced. The consequence is two files with nearly the same text, the old one marked as the examination's.
- **b.** Correct the archived draft in place. One file, but the record of the examination changes after it closed.

**Ruling 2 (before Phase 2). Which stories outside `test-stories/` and the packages' own fixtures are rewritten.** 191 Chord files under `branch-stories/` and 20 under `stories/` hold old forms. Real stories do not gate, but eight suites compile real stories today: `packages/chord/tests/adr-362-corpus-fold.test.ts`, `packages/chord/tests/adr-368-gerund-list.test.ts`, `packages/branch-tester/tests/claim-fragment-gate.test.ts`, `packages/world-index/tests/corpus-shape.test.ts`, `packages/world-index/tests/refusal.test.ts`, `tools/ide/web/testing-surface/tests/outline.test.ts`, `tools/explorer-probe/tests/lens-declared-state.test.js` and `scripts/__tests__/narrative-holds.test.ts`. They read Fernhill, UPPS, The Ides of March and the Secret Letter.
- **a.** Every one is rewritten. What the conversion tool can do without knowing intent it does everywhere. What needs a person (change 1 where `the` was meant, splitting one `states` list into two, change 13's names, change 31 where a story relied on a gift moving a feeling, change 35's maxima) Claude does in the stories Claude has authority over (The Alderman, UPPS, The Ides of March, the fixtures under `stories/`), and lists for David, undone, in Fernhill, the Secret Letter, the Family Zoo mirrors and Wumpus. *Recommended:* every suite stays green and no content of David's is decided by Claude. The consequence is a list David works through, and a compile error in one of his stories (a bare clause on asking, two unnamed `states` lines) holds the phase that finds it until he rules on it.
- **b.** Only `test-stories/`, the fixtures and the tests are rewritten. The eight suites above are pointed at test stories instead. Real stories stop compiling until a later plan. The consequence is that eight suites change what they test, which nobody has asked for.
- **c.** Every story is rewritten by Claude in full, including David's. Fastest, and it decides content in David's stories.

**Ruling 3 (before Phase 2). What happens to the conversion tool after the build.** The plan writes `scripts/reduce-chord.mjs` (Phase 2); the reasons are under "How the old forms are rewritten".
- **a.** It stays in `scripts/` as the record of the move, as `scripts/migrate-boot-cards.mjs` did for ADR-404. *Recommended.* Nothing reads it after the merge.
- **b.** It is deleted after the merge, with its list posted first.
- **c.** It is offered to authors through `./sharpee`. That is a new author command and a platform change with its own plan.

**Ruling 4 (before Phase 4). `singular` and `plural` where the article already says the number.** D4.2 says they are written only where the article does not tell. It does not say what the compiler does with one written where it does.
- **a.** A `singular` after `create a` or `create an` is accepted. A `plural` after them is refused, because the two disagree. The tool takes the redundant `singular` out of every story it rewrites. *Recommended:* author-friendly first (R18), and a contradiction is still caught. Phase 1 counts the lines this changes.
- **b.** Both are refused with a fix-it. One way to write it, and every story changes.
- **c.** Both are accepted and the tool leaves them. No story changes for change 2.

**Ruling 5 (before Phase 10). What TELL says when a person has nothing on the topic.** Change 27 gives "I don't know anything about {the topic}." when nothing covers a topic. R80 was asked about asking. Today TELL says "{The target} doesn't seem interested." (`packages/lang-en-us/src/actions/telling.ts:21`).
- **a.** The new line is ASK's only. TELL keeps its line. A person's own `default responses` with `no answer:` answers both. *Recommended:* "I don't know anything about the forgery" does not answer being told about it.
- **b.** ASK and TELL both take the new line.

**Ruling 6 (before Phase 11). How the readers of today's one feeling number read several feelings.** The ADR settles that passing a fact asks whether the person `trusts` the listener. Three other readers use the number: the check for a shared loyalty between two people (`packages/character/src/propagation/propagation-evaluator.ts:166`), the arbiter's love force (`packages/character/src/arbiter/force-feeds.ts:169`), and the dialogue's changes from a line (`packages/character/src/conversation/dialogue-extension.ts:415`).
- **a.** Each reader asks for the feelings it means by name: a shared loyalty is both people liking, trusting or being devoted to one target at `very` or above; the love force is the strongest feeling toward the audience, for (likes, trusts, devoted to) or against (dislikes, hates, despises); a dialogue change is a `make` of one feeling. *Recommended:* each question becomes one an author can read.
- **b.** A single number per target is worked out from the feelings for these readers only. Less code moves, and the one-scale model stays inside the platform.

**Ruling 7 (before Phase 11). The strengths, and a feeling written with none.** The grammar has `slightly`, `somewhat`, `very`, `extremely` and `strongly`, and R39 says `strongly` stands before a verb where `very` cannot. "The stronger counts" (D12) needs an order.
- **a.** Five steps, weakest first: `slightly`, `somewhat`, none written, `very` or `strongly` (one step), `extremely`. *Recommended:* `likes Tansy` reads as plain liking, between a hedge and an emphasis.
- **b.** Four steps, and none written counts as `somewhat`.

**Ruling 8 (before Phase 15). What Chord Ava says about the new rules.** R86, R89 and R91 record three things said to David and not asked: Chord Ava could warn about a situation no clause covers, point out rows with the same quoted words, and draw indent guides.
- **a.** None is in this plan; each is written into this plan's Open items for a later Chord Ava plan. *Recommended:* they were not decided.
- **b.** Indent guides are added in Phase 15, since change 38 makes the indent carry meaning.

**Ruling 9 (before Phase 15). The stdlib reference page, which the paused plan also changes.** This build changes the page's row for `unknown_topic` (`website/src/app/chord/stdlib/reference/content.mdx:103`, change 27) and its prose that writes acts with an underscore (lines 126, 997 and 1415, change 6).
- **a.** Phase 15 edits the row and the prose by hand, and the paused plan counts the page again when it resumes. *Recommended.*
- **b.** Phase 15 edits the prose and leaves the message row to the paused plan, so the page shows the old line until that plan runs.

## Readings the plan takes (confirm at approval)

- **Rd1. The tree builds at the end of every phase.** A phase rewrites every source it converts, for the forms it removes, in the same phase as the compiler change. At the phase's end no old form it removes is read, every gate it names passes, and no phase leaves both forms read.
- **Rd15. The capability stories go through every phase.** From Phase 3 on, each phase rewrites them with the other sources, adds the rows it delivers, and runs `node scripts/check-capabilities.mjs` once. A row that passed before the phase and fails after it stops the phase.
- **Rd2. How an `end` line goes.** The tool deletes each `end` line the parser of the phase's start consumes as a block's end, and where deleting leaves two blank lines together, it drops one. Tests that pin a line number or a span (about 50 files in `packages/chord/tests`, `packages/story-loader/tests` and `packages/world-index/tests`) and the seven snapshot files in `packages/chord/tests/__snapshots__` are corrected by hand, each listed, with David's word.
- **Rd3. What is not converted.** The pinned editions (`docs/book/`, `tutorials/relighting/`, `website/public/chord-manual/`); the archive of finished plans (`docs/work/archive/`, the chord-elegance corpus included); the Chord primer, which is pinned to the published CLI and is re-checked at the next release (`docs/work/chord-primer/`); the parked brainstorm (`docs/brainstorm/`); the old fixtures of `docs/work/stdlib-reference/`, which no test reads; and `tools/ide/test-fixtures/fernhill-frozen/`, read only by the retired Swift tests. `tools/ide/test-fixtures/editor-measure/` is left as it is if Phase 1 confirms it is measured as bytes and never compiled.
- **Rd4. The last clause a converted list gets.** When the tool turns a list of `must` and `refuse when` lines into clauses, the clause that does the act's work takes the opposite of the last refusal's condition, as the babel fish example of R69 does after R77.
- **Rd5. A bare clause on asking keeps its 4.5.0 meaning.** For a person with topics it becomes `default responses` with `no answer:` (it answered only what no topic covered, ADR-239 D5); for a person with none, `on the player asking <person> about anything`.
- **Rd6. How change 1 converts a thing.** `create the <thing>` with `singular` becomes `create a` or `create an`; with `plural`, `create some`; `proper` is taken off. A person without `proper` created with `the` now prints "the", and each such person is listed in the census as a line that moves.
- **Rd7. Seven new test stories**, each with a test set written first (obligations from OB-133), five rooms at most, and a tree written through branch-tester's canonical writer: `test-stories/tollhouse`, `test-stories/fish-market`, `test-stories/counting-house`, `test-stories/tram-yard`, `test-stories/lift-lobby`, `test-stories/kitchen` and `test-stories/guild-hall`.
- **Rd8. The guide's Chord examples move with each phase.** `packages/story-loader/tests/docs-examples-load.test.ts` compiles the vocabulary pages' examples, so the tool rewrites every ```chord block of `website/src/app/chord` in the phase that removes a form. The prose that explains a form moves in Phase 15.
- **Rd9. The code behind `define profile`, `protects` and `honor` stays** (R96): Phase 12 removes the Chord forms and their compiler code only.
- **Rd10. Nothing of ADR-424 is built.** Its productions leave the target grammar for a list beside it, and `duration` takes turns only.
- **Rd11. Saves.** No reader for a save from before the change. Each phase that adds saved data shows it surviving a save, a restore and an undo.
- **Rd12. Dungeo** is a floor only to its own requirements. A Dungeo line moved by a decision here (change 27's text, change 31's observer) is re-recorded after the census review. Any other move stops for a ruling.
- **Rd13. The IR's format stamp moves once.** ADR-257 D3 moves `IR_FORMAT` (`packages/chord/src/ir.ts:44`, now `story language 9`) when a field the loader reads is removed, renamed or given another type. Phase 5 is the first to do so and moves it to `story language 10`; the later phases of this build stay on it, because nothing is published between them. It is not the language version, which moves at publish.
- **Rd14. Clauses that differ only in their `while` are numbered in a save**, as ADR-388 says and David ruled there (Q-3). When an author adds such a clause between two others in a story already published, the ones after it start their `, once` and their counts again in an old game. This plan keeps that rule, and the guide says so.

## What the code does now, change by change

ADR-423 says changes 5, 7, 10, 22, 29, 31, 32, 33, 34, 35 and 37 need the platform, and that the list came from the rulings. Checked against the code on 2026-12-31 at `10059b2c4`:

| Change | What it needs beyond the compiler | What the code does now |
|---|---|---|
| 1 | story-loader; lang-en-us to be checked for `some` and no article | The IR keeps the article of the `create` line (`packages/chord/src/ir.ts:508`); the loader builds a thing's identity without it (`packages/story-loader/src/build/entity.ts:103`, and six more lines of the same file), and a person's from `proper` (`packages/story-loader/src/build/entity.ts:140`). |
| 5 | story-loader, for a story's own verb | A story action asks only the traits of the first thing named (`packages/story-loader/src/runtime/dispatch-verbs.ts:484`, `:569`). |
| 7 | story-loader and the compiler | The compiler refuses a thing's own `on` clause for a story verb (`packages/chord/src/validate-ir.ts:908`); the loader asks only traits (`packages/story-loader/src/runtime/dispatch-verbs.ts:569`) and, with nothing named, refuses (`packages/story-loader/src/runtime/dispatch-verbs.ts:513`). |
| 8 and D2 | story-loader and the compiler | Two clauses for one act in one block are refused (`packages/chord/src/analyzer.ts:3327`); a trait holds one behavior per story action (`packages/story-loader/src/runtime/dispatch-verbs.ts:70`); a thing's clauses for one platform act are merged and all of them run (`packages/story-loader/src/runtime/on-clauses.ts:336`). |
| 9 | parser-en-us, engine, lang-en-us, story-loader | `nothing named` and `out of reach` are the parser's question and refusal, one text for every action (`packages/lang-en-us/src/language-provider.ts:104`, `:112`); `no answer` is the loader's miss (`packages/story-loader/src/runtime/dispatch-verbs.ts:583`). |
| 10 | story-loader only | stdlib already asks the one acting (`packages/stdlib/src/actions/lifecycle/lifecycle-engine.ts:69`); the loader throws on the role words (`packages/story-loader/src/runtime/dispatch-verbs.ts:59`) and registers a trait's clause on the thing acted on, not the actor. |
| 13 | story-loader, branch-tester, world-index, the claims walk | One state per entity (`packages/story-loader/src/state-keys.ts:25`); the claims lock reads one state per entity (`packages/branch-tester/src/claims/claim-lock.ts:171`). |
| 19 | story-loader only | The loader requires the `otherwise` row (`packages/story-loader/src/build/vehicles.ts:104`); world-model already leaves the vehicle where it is with no answer (`packages/world-model/src/traits/vehicle/vehicleBehavior.ts:738`). |
| 20 | story-loader, perhaps world-model | A room has one exit per direction (`packages/world-model/src/traits/room/roomTrait.ts:157`); ADR-295's computed exit carries several candidate rooms (`packages/world-model/src/traits/room/computedExitContract.ts:26`). Phase 1 settles whether it carries a `while` for each. |
| 21 | story-loader and the compiler | The compiler refuses a region in a scenery list (`packages/chord/src/analyzer.ts:1879`); the loader builds the scenery's rooms from the list (`packages/story-loader/src/build/wiring.ts:106`). |
| 22 | story-loader; perhaps more, by Phase 1's check | The vehicle machine records an arrival (`packages/plugin-state-machine/src/vehicle-machine.ts:205`); the loader's move clauses do not listen for it (`packages/story-loader/src/event-contract.ts:35`). Whether a vehicle moved by `move`, `send` or the player records one is for Phase 1. |
| 27 | lang-en-us, story-loader | The line is "I don't know anything about that." (`packages/lang-en-us/src/actions/asking.ts:25`). |
| 29 | story-loader only | A person's topic table answers first and their clauses answer only what it misses (`packages/story-loader/src/runtime/on-clauses.ts:338`). |
| 31 | world-model, character, story-loader | One number per target (`packages/world-model/src/traits/character-model/characterModelTrait.ts:286`); the observer adds 10 for a gift and takes 5 for a theft (`packages/character/src/act-detection/character-observer.ts:65`, `:68`, `:241`). Readers in Ruling 6. |
| 32 | character, story-loader | A goal starts on its condition becoming true (`packages/character/src/goals/goal-activation.ts:84`); there is no `change` step (`packages/character/src/goals/goal-types.ts:151`). |
| 33 | character, story-loader | An influence ends by turns or by leaving (`packages/character/src/influence/influence-duration.ts:114`, `:159`), never by a condition. |
| 34 | character, story-loader | The six acts have words (`packages/character/src/act-detection/act-detection.ts:63`), and nothing makes one happen: acts are found in taking and combat only (`packages/character/src/act-detection/act-detection.ts:104`). |
| 35 | story-loader only | The maximum is the sum of the story's scores, each once (`packages/story-loader/src/build/story-state.ts:43`). |
| 37 | character or world-model | The burden is kept (`packages/world-model/src/traits/character-model/characterModelTrait.ts:327`) and nothing reads it; the band comes from pressure alone (`packages/character/src/arbiter/pressure.ts:38`). |
| 38 | the compiler; Chord Ava | Each block consumes its `end` line (`packages/chord/src/parser.ts:10702`, 19 calls, and 23 more checks in the same file). Chord Ava writes or reads `end` in three places (`packages/chord/src/completion.ts:144`, `tools/ide/PaneHost/Shell/ImportRefactor.cs:162`, `tools/ide/PaneHost/Shell/PhraseText.cs:113`). It colours through the real lexer, so no keyword list changes. |
| D12 | engine, character, story-loader | Only the actors the NPC service runs get a perception queue (`packages/engine/src/game-engine.ts:1118`), read on the actor phase (`packages/engine/src/plugins/actor-turn-plugin.ts:74`). `after seeing` needs every person who can see to have one. |

So the ADR's list is not the list. Changes 5, 10, 19, 29 and 35 need only `packages/story-loader`, and 7 and 21 only it and the compiler; that is still `packages/`, so each still needs David's go. Changes 1, 8, 9, 13, 20, 21, 27 and D12 need work the ADR's list leaves out, and change 9 reaches the parser and the engine. Changes 11, 12, 14, 15, 16, 17, 18, 23, 24, 25, 26, 28, 30 and 39 were not read to the line for this plan; Phase 1 reads them. Feelings are the largest piece of platform work. Change 38 touches the most files, and change 13 is nearly as wide as 31, because claims and tree pins read a state per entity.

## What contradicts ADR-423 or the notes it was written from

1. The list of changes that need the platform (above).
2. ADR-418, merged today, refuses `has not seen` with a fix-it (`packages/chord/src/parser.ts:11386`). Change 12 makes it a form. The memory page of the guide teaches the other order.
3. "Real stories other than Dungeo do not gate": eight suites compile real stories today (Ruling 2).
4. The Consequences name Chord in the tests of six packages, devkit, bootstrap and the guide. Lines that are only `end <word>` stand in the tests of story-loader (176 files), chord (93), world-index (12), devkit (4), branch-tester (4), platform-browser (2) and bootstrap (1), in `tools/ide` (2) and `scripts/__tests__` (2), and in 14 C# test files of Chord Ava (53 lines). Another 721 `end` lines sit inside strings joined with `\n`.
5. The draft grammar applies R4 to R66 and R69 to R84. It lacks D12, reads the bare clause on asking, and cannot read `makes them dislike Hale` (its `influence-line` takes two words after `makes`); its `actor` has no `anyone`. R85 to R97 are not in it.
6. ADR-243 (OPEN) writes `proper` on the player, and ADR-359 (OPEN) still holds D10 as open. Neither carries a note.
7. The stdlib reference page, which the paused plan is about, holds text this build changes (Ruling 9).
8. The Chord primer holds old forms and is pinned to the published CLI, so this plan does not convert it (Rd3).

## The old forms in the repository

Counted on 2026-12-31 at `10059b2c4` by a line pattern over tracked files, leaving out what Rd3 leaves out. Phase 1 replaces these with the compiler's own count.

| Form (change) | Chord files | Lines in them | Lines in TypeScript tests | Lines in the guide |
|---|---|---|---|---|
| `end` lines (38) | 411 of 424 | 7,125 | 1,564, and 721 in joined strings | 284 in 107 pages |
| `proper` (1) | 216 | 280 | 85 | 24 |
| `create the` (1, prints "the" after) | 400 | 4,776 | not counted | 322 |
| `must` with a phrase (8) | 121 | 174 | at least 11 | 11 |
| `must be any` (D11) | 4 | 5 | 8 | 1 |
| `refuse when` (8) | 98 | 420 | 32 | 8 |
| `refuse without` (9) | 17 | 25 | 9 | 3 |
| `otherwise refuse` (9) | 36 | 55 | 20 | 4 |
| an act with an underscore (6) | 84 | 230 | 1 | 5 |
| `feels` (31) | 3 | 31 | 0 | 3 |
| `change mood to`, nobody named (30) | 6 | 8 | 7 | 1 |
| `change feeling` (31) | 0 | 0 | 4 | 0 |
| `then asks`, `then invites` (23) | 5 | 29 | 34 | 1 |
| `cognitive-profile`, `protects`, `honor` (36) | 2 | 10 | 3 | 1 |
| `anything as the` (10) | 1 | 1 | 6 | 1 |
| a bare clause on asking or telling (29) | 5 | 6 | 1 | 2 |
| a bracketed list (4) | 7 | 8 | 9 | 1 |
| `otherwise` in a `position` (19) | 2 | 2 | 4 | 1 |

By area, in lines of Chord files: `branch-stories/` 5,536 `end` lines and 361 `refuse when`; `test-stories/` 426 and 2; `packages/chord` 333 and 23; `packages/branch-tester` 221 and 21; `stories/` 220 and 3; `tools/ide` 224 and 6. The standard grammar (`packages/parser-en-us/grammar/standard-en-us.story`) has none.

## How the old forms are rewritten

A one-off tool is warranted. About 9,700 `end` lines in some 830 files cannot be taken out by hand without mistakes, and most of the other forms follow a rule a script can apply without knowing what the author meant (reduced-syntax.md says which). A text rewrite alone proves nothing, so the tool also compiles every Chord file before and after and compares the IR with spans taken out: where a change means the same thing, the IR must be the same, and where it does not, every difference is listed. The tool is `scripts/reduce-chord.mjs` (Phase 2), with one rewrite for each change that a rule can make, each run in the phase that removes its form. Inline Chord in TypeScript and C# tests is rewritten by the same rules, and the package suites are its check. What needs a person is done by hand and listed in `docs/work/reduced-chord-syntax/by-hand.md` (new), under Ruling 2.

`end` lines go first (Phase 3), for four reasons. It is the one change with no change in meaning, so the IR check is exact. Every later phase then writes its new blocks, test-story cards, fixtures and examples once, in the new form. The new blocks (default responses, the `route` section) end by indent already, and adding them to a parser that still closes blocks with `end` would mean writing that and removing it. And every later diff is smaller.

## What leaves Chord

The examination's ledger has 201 features in force. Its walk (`docs/work/archive/chord-elegance/examination/reduced/ledger-walk.md`) found a form in the new syntax for 200 of them, on paper. These are the losses, each ruled on by David:

| What goes | Did it do anything in play | Where it stands |
|---|---|---|
| `define profile` and `cognitive-profile`, how a person's mind works (R58) | No | Unfinished. The code stays, and a later set of work finishes it (R96) |
| `protects` and `except to protect` (R59) | No | The same |
| `honor before` and `define honor` (R60) | No | The same. The six acts of losing face stay, and change 34 makes them work |
| `must be any <condition>` (R82) | Yes | The author writes the condition out |
| The platform changing a feeling when something is given or taken (R94) | Yes | The author writes it, with the forms of D12 |

## The target grammar

Before the build, Phase 1 writes `docs/work/reduced-chord-syntax/reduced-chord.ebnf` (new) from the draft (Ruling 1): the three forms of D12 (a feeling line with a `while`, `after seeing <person> <act>` with `anyone` and `the one who acts`, and `makes them <feeling> <target>`); the bare `on the player asking` and `on the player telling` refused; the readings of R85 to R97; and the clock, requests and voices of ADR-424 moved out (`define-clock`, `clock-line`, `clock-time`, `TIME`, the time units of `duration`, `carries-voices-line`, the two request lines of a goal, `at <clock-time>` in a sequence, and the clock's conditions). Each build phase moves its productions into `packages/chord/chord.ebnf`.

## Faults covered by ADR-423, and where each is shown gone

From "Phase 28: the ruling on each fault" of `findings.md`. Each is shown by a card in a test story or by a package test that fails on the old behavior.

| Fault | What it was | Change | Phase |
|---|---|---|---|
| 147 | A paragraph starting with `end` stops the compiler | 38 | 3 |
| 65, 273 | A name with no article fails in a trait's field and in a machine's trigger | 3 | 4 |
| 69, 75, 90 | "the" cannot be printed before a title; `proper` on a room is ignored; an article before a proper name | 1 | 4 |
| 34, 40, 192 | A general refusal wins over the named clause; `refuse when` before `must`; `must … or …` drops the rest | 8, 9 | 5 |
| 13, 32, 89, 183, 207, 209 | The other noun of a story verb; the room for a verb with no noun; a person in the second place | 5, 6, 7 | 6 |
| 149, 240 | The role words in a trait; a thing's clause runs when it is only the tool | 10 | 6 |
| 57, 95 | A trait's score paid once; another thing's score | 35 | 6 |
| 22 | Two `states` lines become one list | 13 | 7 |
| 219 | A supporter that conditions call `in` | 39 | 7 |
| 80, 167, 168 | A timer's turn; a restarted timer; the last line a turn early | 15 | 8 |
| 25, 275, 278 | Two values with `and`; `refuse … with`; `{number:…}` of a word | 17 | 8 |
| 21 (`then asks` only), 265 | `then asks` in `select` or `first time`; talk in a greeting's `on leaving` | 23 | 10 |
| 157 | A beat cannot wait for GO ON | 24 | 10 |
| 184 | No clause catches every way of speaking to a person | 25, 29 | 10 |
| 27 | A matching topic passes over a refusal on asking | 29 | 10 |
| 119, 123, 141 | TELL with no row; a greeting answers a topic; an animal's "I don't know" | 27 | 10 |
| 37, 262 | `change mood` or `change feeling` in another block, or on the story's clock | 30, 31 | 11 |
| 35, 62, 83, 267 | How often a goal runs; a goal goes on when its reason has gone; `seek the player`; a goal's `move … to` | 32 | 12 |
| 151 | `protects`, `honor` and `define profile` read by nothing | 36 | 12 |
| 1 | `burdened by` does nothing | 37 | 12 |

Fault 21's `deflect to` and `leave` stay with issue 1041.

## Coverage: acceptance items, changes and forms

| Item | Phase |
|---|---|
| Acceptance 1, each change plays | every build phase for its changes, gathered in 14 |
| Acceptance 2, each removed form refused | 3 (`end`), 4 (`proper`, a bracketed list), 5 (`must`, `refuse when`, `refuse without`, `otherwise refuse`, `must be any`), 6 (the role words, an underscore), 9 (`otherwise` in a `position`), 10 (`then asks`, `then invites`, the bare clause on asking or telling), 11 (`feels`, `change feeling`, `change mood` with nobody named), 12 (`define profile`, `cognitive-profile`, `protects`, `except to protect`, `honor before`, `define honor`) |
| Acceptance 3, the cold box | 6 |
| Acceptance 4, the first clause that holds | 5, and again for a story verb in 6 |
| Acceptance 5, two feelings stand together | 11 |
| Acceptance 6, asking in the right order | 10 |
| Acceptance 7, the world changes a feeling | 13 |
| Acceptance 8, a trait's score by each thing | 6 |
| Acceptance 9, an unclear case is an error | 5 (two clauses), 7 (`is in` and `is on`, `true` and `open`, two unnamed `states` lines), 9 (two exits) |
| Acceptance 10, grammar file, log rows, suites | each phase for its own rows, checked in 14 |
| Changes 1 to 4 | 4 |
| Changes 5, 6, 7, 10, 35 | 6 |
| Changes 8, 9 and D11 | 5 |
| Changes 11, 12, 13, 14, 16, 39 | 7 |
| Changes 15, 17, 18 | 8 |
| Changes 19, 20, 21, 22 | 9 |
| Changes 23 to 29 | 10 |
| Changes 30, 31 | 11 |
| Changes 32, 33, 34, 36, 37 | 12 |
| Change 38 | 3 |
| D12: a feeling with a `while`, `after seeing`, `makes them` | 13 |

## How the work lands

All phases are built on the branch `reduced-chord-syntax`, made from main at `10059b2c4`, and merged to main once, after the last phase, when David says so. Every phase that changes files under `packages/` starts only after David has seen what it will change and said to go. A build or test that fails is reported and the session waits; nothing is retried or fixed without David's word. Nothing is deleted before its list is posted to David and he confirms it. No package version and no Chord language version moves: they move at publish (ADR-257). Each grammar change gets its row in `docs/architecture/chord-grammar-changes.md` in the phase that builds it. No reader for an older save is written. `IR_FORMAT` moves once, in Phase 5 (Rd13).

Order: Phases 1, 2, 3, 4, 5 and 6 in that order. Phases 7, 8 and 9 each need Phase 5 and not each other. Phase 10 needs Phase 6. Phase 11 needs Phase 5, Phase 12 needs Phase 11, and Phase 13 needs Phases 11 and 12. Phases 14, 15 and 16 come last, in that order.

## Phases

### Phase 1: Census, the check of each change against the code, and the target grammar
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: The baseline the build is measured against, and the grammar it builds to.
- **Entry state**: The plan is approved and Ruling 1 is answered. The branch `reduced-chord-syntax` is checked out, and the bundle is built with `./repokit build dungeo`.
- **Deliverable**: `docs/work/reduced-chord-syntax/census.md` (new), in four parts. (1) Every old form, counted by the compiler where it can report it and by a pattern where it cannot, per file and per area, with the files Rd3 leaves out named. (2) The baselines, each run once and dated with its commit: `test:ci`, `pnpm test:scripts`, the testing-surface suite, PaneHost.Tests, the Dungeo walkthrough chain, the Dungeo unit transcripts at seed 42, the twelve test stories with trees, and the four repository checks (`aliases`, `grammar`, `protocol`, `manifest`). (3) The check of every change against the code, finishing the table of this plan: changes 11, 12, 14, 15, 16, 17, 18, 23, 24, 25, 26, 28, 30 and 39 to the line; whether `move`, `send` and the player's own driving record an arrival (change 22); whether ADR-295's computed exit carries a `while` for each destination (change 20); whether every person is in the NPC service's list (D12); what lang-en-us prints for an article of `some` or none (change 1); and what a story action prints today with nothing named and with its thing out of reach (change 9), each probed on the bundle. (4) Which tests pin line numbers or spans, and whether `tools/ide/test-fixtures/editor-measure/measure-1755.story` is ever compiled. `docs/work/reduced-chord-syntax/reduced-chord.ebnf` (new), as "The target grammar" says. `docs/work/reduced-chord-syntax/capabilities.md` (new), the list under "The finish line", with every row and the part it belongs to. Every example of ADR-423 and of `docs/work/archive/chord-elegance/examination/reduced/reduced-syntax.md` is read by it.
- **Files**: `docs/work/reduced-chord-syntax/census.md` (new), `docs/work/reduced-chord-syntax/capabilities.md` (new), `docs/work/reduced-chord-syntax/reduced-chord.ebnf` (new), `docs/architecture/adrs/adr-423-the-reduced-chord-syntax.md`
- **Exit state**: The list of capabilities leaves out no feature of the ledger, no change, no form of D12 and no gap. The census holds the counts and every baseline with its date and commit. The target grammar has no defect the grammar reader reports, reads every example of the ADR and of the examination's account of the changes, holds D12, refuses the bare clause on asking, and holds nothing of ADR-424. No file under `packages`, `stories`, `branch-stories`, `test-stories` or `tools` has changed.
- **Demonstration**: `node docs/work/archive/chord-elegance/tools/ebnf.mjs docs/work/reduced-chord-syntax/reduced-chord.ebnf` reports no defect, and `node docs/work/archive/chord-elegance/tools/draft-parse.mjs --walk docs/work/archive/chord-elegance/examination/reduced/ledger-walk.md --grammar docs/work/reduced-chord-syntax/reduced-chord.ebnf` reports problems only for the walk's examples of the clock, requests and voices, which the target grammar no longer holds, and the census lists each. A story made of ADR-423's own examples, D12's and the Ozzie of change 29 among them, is read with no problem, and the bare clause on asking is not. `git status --short packages stories branch-stories test-stories tools` prints nothing. The Demonstrated line gives the number of rows in the list for each part, and names each baseline with its count and the production count of the target grammar.
- **Demonstrated**: 
- **Status**: CURRENT (since 2026-12-31)

### Phase 2: The conversion tool and the IR comparison
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: Moving every Chord source from one syntax to the next, and proving what moved.
- **Entry state**: Phase 1 is DONE, and David has answered Rulings 2 and 3.
- **Deliverable**: `scripts/reduce-chord.mjs` (new), with four commands: `ir` compiles every Chord file in the set Ruling 2 names and writes its IR with spans taken out; `compare` compares two such sets and lists each file whose IR differs and how; `rewrite` applies a named rewrite to every Chord file, to every ```chord block of the guide, to inline Chord in the TypeScript and C# tests (lines of a template string and strings joined with `\n`), and to the conditions pinned in the test trees (`<story>.tests/*.json`), which are Chord too and whose prose is left alone; `census` counts each old form per file under a folder it is given. The first rewrite, for `end` lines, is written now and finds each line the current parser consumes as a block's end, in a dry run that changes nothing. At the end of the phase `ir` writes the baseline Phase 3 compares against, under `logs/reduced-chord-syntax/ir-before-phase-3/`. The 48 stories of the examination are copied with their tests to `capability-stories/` (new), and `scripts/check-capabilities.mjs` (new) is written and run on them as they stand, in Chord 4.5.0: that run is the baseline that every later phase keeps. `scripts/__tests__/check-capabilities.test.ts` (new) gives it a row with no card, a card that fails and a card that claims nothing, and it must report each. `scripts/__tests__/reduce-chord.test.ts` (new) holds fixture pairs it must pass, and a pair whose IR differs, which the comparison must report.
- **Files**: `scripts/reduce-chord.mjs` (new), `scripts/__tests__/reduce-chord.test.ts` (new), `scripts/check-capabilities.mjs` (new), `scripts/__tests__/check-capabilities.test.ts` (new), `capability-stories/` (new), `docs/work/reduced-chord-syntax/capabilities.md`, `docs/work/reduced-chord-syntax/census.md`
- **Exit state**: Every feature that works in 4.5.0 passes in the capability stories before anything is changed, or is listed with the fault that stops it. The comparison reports the planted difference and passes the pairs that agree. The dry run of the `end` rewrite finds every `end` line the census counted, and a prose line that begins with the word "end" is left alone. Nothing under `packages/`, `stories/`, `branch-stories/` or `test-stories/` has changed.
- **Demonstration**: `pnpm test:scripts` passes with the new suite in it, and the suite fails on its planted pair when the comparison is switched off for a moment. The dry run's count is set beside the census's. `node scripts/check-capabilities.mjs` is run once. The Demonstrated line gives its rows passed, both counts and the planted fixture's failure message.
- **Demonstrated**: 
- **Status**: PENDING

### Phase 3: No block has an `end` line
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: Change 38: a block ends where its indent does, and a line with only `or` carries it on.
- **Entry state**: Phase 2 is DONE. David has seen the parser change and said to go on `packages/chord`, the tests of every package that hold Chord, devkit's template, and Chord Ava's three readers.
- **Deliverable**: The parser closes every block by its indent, and `or` at the indent of the line that opened a block carries it on. Every `end` line is refused with a fix-it, through `packages/chord/src/removed-forms.ts`, and the line's examples there are rewritten. The tool takes every `end` line out of the set Ruling 2 names, the guide's examples and the inline Chord of the tests. The tests of Rd2 and the snapshots are corrected by hand and listed. Chord Ava: the completion probe stops writing `end phrase` (`packages/chord/src/completion.ts`), the import refactor stops reading `end` (`tools/ide/PaneHost/Shell/ImportRefactor.cs`), and the phrase writer's guard against a line starting with "end" goes with its test, after the list is posted (`tools/ide/PaneHost/Shell/PhraseText.cs`). `packages/chord/chord.ebnf` and its hash move. The row for change 38 goes into `docs/architecture/chord-grammar-changes.md`. `test-stories/tollhouse/tollhouse.test-set.md` (new) and `test-stories/tollhouse/tollhouse.story` (new) have a `select cycling` carried on by `or` and a description paragraph whose line starts with the word "end" (fault 147).
- **Files**: `packages/chord/src/parser.ts`, `packages/chord/src/removed-forms.ts`, `packages/chord/src/completion.ts`, `packages/chord/chord.ebnf`, `packages/chord/tests/`, `packages/story-loader/tests/`, `packages/world-index/tests/`, `packages/branch-tester/`, `packages/devkit/`, `packages/platform-browser/tests/`, `packages/bootstrap/src/`, `tools/ide/PaneHost/Shell/ImportRefactor.cs`, `tools/ide/PaneHost/Shell/PhraseText.cs`, `tools/ide/PaneHost.Tests/`, `tools/explorer-probe/`, `scripts/__tests__/`, `stories/`, `branch-stories/`, `test-stories/`, `website/src/app/chord/`, `docs/architecture/chord-grammar-changes.md`, `docs/work/reduced-chord-syntax/census.md`, `docs/work/reduced-chord-syntax/release-note-entries.md` (new)
- **Exit state**: No Chord file, guide example or test in the set holds an `end` line, and the compiler refuses one with its fix-it. The IR of every converted Chord file equals the baseline Phase 2 wrote, with spans taken out. `test:ci`, `pnpm test:scripts`, PaneHost.Tests (its phrase tests among them, ADR-415) and the twelve test stories give their Phase 1 counts. The memory forms of ADR-418 compile and play as before.
- **Demonstration**: The tool's compare command, run on the baseline Phase 2 wrote and on the IR after this phase, reports no difference. `./sharpee test test-stories/tollhouse/tollhouse.story` passes, with the cards for TOUCH BELL three times (the three wordings of the carried-on select) and LOOK (the paragraph that starts with the word end, printed whole). "pnpm --filter '@sharpee/chord' test removed-forms" passes with the entry for an end line, and "pnpm --filter '@sharpee/chord' test adr-418" and "pnpm --filter '@sharpee/story-loader' test adr-418" pass. `pnpm exec turbo run test:ci` and the test stories are each run once. The Demonstrated line names the IR result, the cards, each count against Phase 1, and the tests corrected by hand.
- **Demonstrated**: 
- **Status**: PENDING

### Phase 4: Names
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: Changes 1 to 4: the article on the `create` line is printed as written, `singular` and `plural` only where it does not tell, a name with or without its article on any line, and a section for a long list of rooms.
- **Entry state**: Phase 3 is DONE. David has answered Ruling 4, has seen the loader's change to identity, and has said to go on chord and story-loader.
- **Deliverable**: The loader builds every identity from the `create` line's article (`packages/story-loader/src/build/entity.ts`); `proper` is refused with a fix-it; the compiler asks for `singular` or `plural` after `the`, `some` or no article, and applies Ruling 4; a name is read with or without its article wherever a name stands, in a placement, a clause head, a trait's field and a machine's trigger; `route`, `allowed-rooms` and `forbidden-rooms` take an indented section, and the bracketed list is refused. The tool converts by Rd6 and Ruling 4 and lists each person whose printed article moves. Rows for changes 1 to 4 go into the log. `test-stories/tollhouse/tollhouse.story` gains rooms named with no article (`in Mill Road`), a person created `the`, a person with no article, a thing created `some`, and a tollkeeper with a `route` section.
- **Files**: `packages/chord/src/`, `packages/chord/chord.ebnf`, `packages/chord/tests/`, `packages/story-loader/src/build/entity.ts`, `packages/story-loader/src/`, `packages/story-loader/tests/`, `stories/`, `branch-stories/`, `test-stories/`, `website/src/app/chord/`, `docs/architecture/chord-grammar-changes.md`, `docs/work/reduced-chord-syntax/census.md`, `docs/work/reduced-chord-syntax/by-hand.md` (new), `docs/work/reduced-chord-syntax/release-note-entries.md`
- **Exit state**: Faults 65, 69, 75, 90 and 273 each have a test that fails on the old behavior and passes now. `proper` and a bracketed list are refused with their fix-its. The IR of every converted file differs from Phase 3's only in the article and number fields the conversion sets, each listed. The twelve test stories print what they printed after Phase 3, or each moved line is in the census with David's ruling.
- **Demonstration**: `./sharpee test test-stories/tollhouse/tollhouse.story` passes, with the cards for LOOK in Mill Road (a room named with no article), INVENTORY (the coin listed "a coin", some salt listed "some salt"), EXAMINE THE QUEEN and EXAMINE SLATE (the one and the other printed as written), and three WAIT cards following the tollkeeper's route. "pnpm --filter '@sharpee/chord' test removed-forms" passes with the entries for proper and the bracketed list. `pnpm exec turbo run test:ci` and the test stories are each run once. The Demonstrated line names each card, the faults with their tests, and the persons whose article moved.
- **Demonstrated**: 
- **Status**: PENDING

### Phase 5: Each reason is a clause of its own
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: Changes 8 and 9, D11, and D2's rule inside one block: clauses for one act are read from the top, the first whose `while` holds answers, and each beside another has its `while`.
- **Entry state**: Phase 4 is DONE. David has seen how the loader holds several clauses for one act and how a story action carries its default responses, and has said to go on chord, story-loader, parser-en-us, engine and lang-en-us.
- **Deliverable**: The compiler reads several `on` or `after` clauses for one act in one block, and refuses them when one has no `while`. The loader keeps them in order and runs the first that holds, for a thing's own block, a trait's clauses and a story action's (`packages/story-loader/src/runtime/on-clauses.ts`, `packages/story-loader/src/runtime/dispatch-verbs.ts`). `must`, `refuse when`, `refuse without`, `otherwise refuse` and `must be any` are refused with fix-its; `the <slot> must be <level>` stays. A story action holds clauses and `default responses` with `nothing named`, `out of reach` and `no answer`; the first two replace the parser's question and refusal for that action only, which reaches `packages/parser-en-us`, `packages/engine/src/prose-pipeline/handlers/command-failed.ts` and the message contract. An action with clauses holds no bare lines. The tool converts each list by Rd4. Which clause answers is decided once and recorded with the other choices in `packages/story-loader/src/decisions.ts` (ADR-289), so that the report tells of the clause that ran; the exact moment it is asked is settled with David at the phase's go. The IR drops `musts` and `refusals`, `IR_FORMAT` moves (Rd13), and world-index and branch-tester, which read them, move with it: the derived tests (ADR-356) arrange each clause with the ones above it not holding. Rows for 8, 9 and D11. `test-stories/fish-market/fish-market.test-set.md` (new) and `test-stories/fish-market/fish-market.story` (new) hold a rain jar that refuses pouring for three reasons in order, two clauses whose `while` both hold, and a story action `mending` with its three default responses.
- **Files**: `packages/chord/src/`, `packages/chord/chord.ebnf`, `packages/chord/tests/`, `packages/story-loader/src/`, `packages/story-loader/tests/`, `packages/parser-en-us/src/`, `packages/parser-en-us/tests/`, `packages/engine/src/prose-pipeline/handlers/command-failed.ts`, `packages/engine/tests/`, `packages/lang-en-us/src/`, `packages/lang-en-us/tests/`, `packages/world-index/src/branches.ts`, `packages/world-index/tests/`, `packages/branch-tester/src/`, `packages/branch-tester/tests/`, `packages/ide-protocol/src/`, `tools/ide/PaneHost/Generated/SharpeeProtocol.cs`, `stories/`, `branch-stories/`, `test-stories/`, `website/src/app/chord/`, `docs/architecture/chord-grammar-changes.md`, `docs/work/reduced-chord-syntax/census.md`, `docs/work/reduced-chord-syntax/by-hand.md`, `docs/work/reduced-chord-syntax/release-note-entries.md`
- **Exit state**: Acceptance 4 passes for a platform verb, and Acceptance 9's two clauses without a `while` are refused. Faults 34, 40 and 192 each have a test. Two clauses with one head and a `, once` each keep their own count through a save and a restore (ADR-388). Every removed form of the phase is refused with its fix-it. Because this phase changes the parser, the engine and the language package, Dungeo's chain and unit transcripts give their Phase 1 results, or the phase stops for a ruling. The twelve test stories print what they printed after Phase 4, or each moved line is in the census with David's ruling. The `aliases` and `protocol` checks pass.
- **Demonstration**: `./sharpee test test-stories/fish-market/fish-market.story` passes, with the cards for POUR JAR empty-handed, with the jar dry and into a full beacon (three refusals, each its own text), the card where both clauses hold (only the first clause's text, and only its counter moves), the card where none holds (the platform's own line), and MEND, MEND THE FAR NET and MEND THE CRATE (the three default responses). "pnpm --filter '@sharpee/chord' test removed-forms" passes. `pnpm exec turbo run test:ci`, `pnpm test:scripts`, the test stories with their derived rule tests, the Dungeo chain and the Dungeo unit transcripts at seed 42 are each run once. The Demonstrated line names each card and its outcome, the faults with their tests, and Dungeo's counts.
- **Demonstrated**: 
- **Status**: PENDING

### Phase 6: Whatever the player names may answer
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: Changes 5, 6, 7, 10 and 35: a clause written as the player types it, acts with no underscore, a thing answering the story's own verb in its own block and the room a verb that names nothing, a trait answering for whoever carries it, and the plain name of a score.
- **Entry state**: Phase 5 is DONE. David has seen the story action's new order of asking (its own clauses, its topic rows, the thing's own block, then its traits, D2) and has said to go on chord and story-loader.
- **Deliverable**: The compiler reads acts joined by commas and `or`, the other thing named in its place, and acts of two words with no underscore, and refuses an underscore and the role words with fix-its; `analysis.story-action-on-clause` and the bare-head refusal go. A story action asks, in D2's order, its own clauses, its rows, the thing's own block, each of the thing's traits, either thing named, and the room when nothing is named, consulting the one acting for a clause with no actor (`packages/story-loader/src/runtime/dispatch-verbs.ts`, `packages/story-loader/src/runtime/on-clauses.ts`). A thing's own clause for a story's verb counts as its answer to the verb, beside a topic table and a machine's trigger (ADR-371, ADR-403), and a machine's trigger on a thing with such a clause still fires. A trait's clause with no actor is registered on its carrier as the one acting. `award <score>` finds a score by its plain name when one thing alone has it, and a trait's score is one for each carrier, counted in the maximum. Rows for 5, 6, 7, 10 and 35. `test-stories/fish-market/fish-market.story` gains the cold box of D5 with `icing`, Corvin and the waiting slip, Ozzie's jumper lead, a short-armed driver, a whistle that answers a verb with no noun in its room, and two menders that carry a trait with a score worth 5.
- **Files**: `packages/chord/src/`, `packages/chord/chord.ebnf`, `packages/chord/tests/`, `packages/story-loader/src/`, `packages/story-loader/tests/`, `packages/world-index/src/`, `packages/branch-tester/src/`, `stories/`, `branch-stories/`, `test-stories/`, `website/src/app/chord/`, `docs/architecture/chord-grammar-changes.md`, `docs/work/reduced-chord-syntax/census.md`, `docs/work/reduced-chord-syntax/by-hand.md`, `docs/work/reduced-chord-syntax/release-note-entries.md`
- **Exit state**: Acceptance 3 and 8 pass, and Acceptance 4's trait refusal stops the thing's own clause for a story verb. Faults 13, 32, 57, 89, 95, 149, 183, 207, 209 and 240 each have a test. The underscore and the role words are refused with their fix-its. The twelve test stories print what they printed after Phase 5, or each moved line is in the census with David's ruling.
- **Demonstration**: `./sharpee test test-stories/fish-market/fish-market.story` passes, with the cards for ICE BOX away from the ice (the text of the phrase no-ice-here, and a state pin that the box's ice counter is unchanged) and beside it (the counter is 60), SHOW SLIP TO CORVIN and GIVE SLIP TO CORVIN (one clause, both acts), ASK OZZIE FOR THE LEAD (his clause) and ASK OZZIE ABOUT THE LEAD (his topics), TAKE THE ROPE as the driver with the cask (the trait's refusal), WHISTLE (the room's clause), and the score cards (the maximum counts 10, and each mender pays 5 once). `pnpm exec turbo run test:ci` and the test stories are each run once. The Demonstrated line names each card, the maximum, and the faults with their tests.
- **Demonstrated**: 
- **Status**: PENDING

### Phase 7: Conditions and states
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: Changes 11, 12, 13, 14, 16 and 39: `are` for a plural thing, `not` where English puts it, each `states` line a fact of its own, state names of the author's choice, a machine asked its state, and a thing asked about with the word it was placed with.
- **Entry state**: Phase 5 is DONE. David has seen how a thing keeps several state groups in the world, in the claims walk and in tree pins, and has said to go on chord, story-loader, branch-tester and world-index.
- **Deliverable**: The compiler reads `are`, `has not`, `does not`, `do not`, `cannot` and `is not <attitude>`, and ends ADR-418's `parse.has-not-seen` (`packages/chord/src/parser.ts`); two or more `states` lines need names, a trait's always has one, and a group is asked, changed and selected on by its name or by a bare word that only one group has; the negated-state refusal goes, and `true`, `false`, `yes`, `no` and the platform's pairs stay refused; a machine is asked its state by name; `is on` is for a surface and a vehicle that carries on it, `is in` for a room, a region, a container and a vehicle that carries in it, and each is refused for the other. The loader keeps one state per group (`packages/story-loader/src/state-keys.ts`), and the evaluator, the claims walk (`packages/chord/src/claims-cone.ts`, `packages/branch-tester/src/claims/claim-lock.ts`), the derived tier (`packages/branch-tester/src/derived-runner.ts`) and world-index (`packages/world-index/src/conditions.ts`) read groups; a tree pin reads `<name>'s <group> is <state>` beside the bare form. The guide's memory page stops teaching `not … has seen`. Rows for 11, 12, 13, 14, 16 and 39. `test-stories/counting-house/counting-house.test-set.md` (new) and `test-stories/counting-house/counting-house.story` (new) hold a clerk with two named groups, plural ledgers, a start sequence machine, a lantern on a shelf and a lamp in a drawer.
- **Files**: `packages/chord/src/`, `packages/chord/chord.ebnf`, `packages/chord/tests/`, `packages/story-loader/src/`, `packages/story-loader/tests/`, `packages/branch-tester/src/`, `packages/branch-tester/tests/`, `packages/world-index/src/`, `packages/world-index/tests/`, `packages/ide-protocol/src/`, `tools/ide/PaneHost/Generated/SharpeeProtocol.cs`, `tools/ide/web/testing-surface/`, `stories/`, `branch-stories/`, `test-stories/`, `website/src/app/chord/`, `docs/architecture/chord-grammar-changes.md`, `docs/work/reduced-chord-syntax/census.md`, `docs/work/reduced-chord-syntax/by-hand.md`, `docs/work/reduced-chord-syntax/release-note-entries.md`
- **Exit state**: Acceptance 9's `is in` and `is on`, `true` and `open`, and two unnamed `states` lines are refused. Faults 22 and 219 each have a test. A save, a restore and an undo carry two groups. The memory forms of ADR-418 pass. The twelve test stories print what they printed after Phase 6, or each moved line is in the census with David's ruling.
- **Demonstration**: `./sharpee test test-stories/counting-house/counting-house.story` passes, with the cards where the clerk is fed and then confesses (pins that his comfort is fed and his honesty is confessed, both at once), COUNT THE LEDGERS (a condition with are), EXAMINE THE SHELF when the clerk has not examined it, PUSH THE STARTER and LOOK (a detail shown while the sequence is flowing), and TAKE LANTERN and PUT LAMP IN DRAWER (conditions with is on and is in). `pnpm exec turbo run test:ci` and the test stories are each run once, and "pnpm --filter '@sharpee/chord' test adr-418" passes. The Demonstrated line names each card, the refusals and the faults with their tests.
- **Demonstrated**: 
- **Status**: PENDING

### Phase 8: Time and words
- **Tier**: Medium
- **Budget**: 250
- **Domain focus**: Changes 15, 17 and 18: a timer's stage says how long it lasts, a text names a value where it stands, and any of a thing's own words may take a `while`.
- **Entry state**: Phase 5 is DONE. David has seen the timer's stages and the marker change and has said to go on chord and story-loader.
- **Deliverable**: A stage written `<name> for <n> turns` lasts that long, and its text is said on its first turn (`packages/story-loader/src/runtime/timers.ts`); a restarted timer starts in its first stage. A marker names a value, `{minute}`, `{the purse's pence}`, or a trait's own field by name; two passed values join with `and`, and a second `with` is refused. Any `phrase <name>` of a thing takes a `while`, one for each situation, and the override gate goes. Rows for 15, 17 and 18. `test-stories/tram-yard/tram-yard.test-set.md` (new) and `test-stories/tram-yard/tram-yard.story` (new) hold a final-call timer in three stages, a purse whose pence a text names, and a harbour with two descriptions by its lamp.
- **Files**: `packages/chord/src/`, `packages/chord/chord.ebnf`, `packages/chord/tests/`, `packages/story-loader/src/`, `packages/story-loader/tests/`, `stories/`, `branch-stories/`, `test-stories/`, `website/src/app/chord/`, `docs/architecture/chord-grammar-changes.md`, `docs/work/reduced-chord-syntax/census.md`, `docs/work/reduced-chord-syntax/release-note-entries.md`
- **Exit state**: Faults 25, 80, 167, 168, 275 and 278 each have a test. A second `with` on a phrase is refused with its fix-it. The twelve test stories print what they printed after Phase 7, or each moved line is in the census with David's ruling.
- **Demonstration**: `./sharpee test test-stories/tram-yard/tram-yard.story` passes, with the cards that wait through the final call (each stage's text on its first turn, and the timer expiring on the turn its stages add up to), COUNT PENCE (the value named in the text), and LOOK with the lamp out and lit (the two descriptions). `pnpm exec turbo run test:ci` and the test stories are each run once. The Demonstrated line names each card and the faults with their tests.
- **Demonstrated**: 
- **Status**: PENDING

### Phase 9: Places
- **Tier**: Medium
- **Budget**: 250
- **Domain focus**: Changes 19, 20, 21 and 22: a vehicle's position with no `otherwise` row, one direction to two places, scenery in several regions, and a vehicle's arrival.
- **Entry state**: Phase 5 is DONE, and Phase 1 has settled change 20's path and change 22's arrivals. David has seen both and has said to go on chord, story-loader and, if Phase 1 found it needed, world-model or plugin-state-machine.
- **Deliverable**: A `position` has only `when` rows, and the vehicle stays put when none holds (`packages/story-loader/src/build/vehicles.ts`); `otherwise` there is refused. Several exits in one direction are read when each has a `while`, built on ADR-295's computed exit and inside ADR-220's one model for an exit with a condition, and two with no `while` stay an error; the map and the inferred way back read them. A scenery list names regions, rooms or both (`packages/story-loader/src/build/wiring.ts`). `when <vehicle> arrives at <place>` runs once for each arrival, on its turn, after the platform's own line, in the vehicle's block or the place's. Rows for 19, 20, 21 and 22. `test-stories/tram-yard/tram-yard.story` gains a ferry with `out` to whichever bank it is at, a tram placed by its points, a sky in two regions, and the number nine halting at the gate.
- **Files**: `packages/chord/src/`, `packages/chord/chord.ebnf`, `packages/chord/tests/`, `packages/story-loader/src/`, `packages/story-loader/tests/`, `packages/world-index/src/`, `packages/world-model/src/`, `packages/plugin-state-machine/src/`, `stories/`, `branch-stories/`, `test-stories/`, `website/src/app/chord/`, `docs/architecture/chord-grammar-changes.md`, `docs/work/reduced-chord-syntax/census.md`, `docs/work/reduced-chord-syntax/release-note-entries.md`
- **Exit state**: Acceptance 9's two exits in one direction are refused when either has no `while`. `otherwise` in a `position` is refused with its fix-it. The twelve test stories print what they printed after Phase 8, or each moved line is in the census with David's ruling.
- **Demonstration**: `./sharpee test test-stories/tram-yard/tram-yard.story` passes, with the cards for OUT from the ferry while moored and while crossed (the two banks), PULL LEVER and LOOK (the tram at the stop its row names, and staying put when no row holds), EXAMINE SKY in both regions, and the turn the number nine reaches the gate (its arrival line once, and not on the next turn). `pnpm exec turbo run test:ci` and the test stories are each run once. The Demonstrated line names each card.
- **Demonstrated**: 
- **Status**: PENDING

### Phase 10: Talking
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: Changes 23 to 29: a question asked only when it matters, a beat that waits, being told as against being asked, a topic row with a `while`, a person's default response, answers and greetings with a `while`, and a clause on asking that says what it is about.
- **Entry state**: Phase 6 is DONE. David has answered Ruling 5, has seen the new order of asking and the change to ASK's line, and has said to go on chord, story-loader, character, stdlib and lang-en-us.
- **Deliverable**: `<person> asks <question>` and `<person> invites <question>` take a `when` and stand in a row or in the person's own clause; `then asks` and `then invites` are refused. `beat, when asked:` waits for GO ON or the subject asked again. `told about` answers TELL, `asked about` ASK, `about` both. A topic row, an answer and a greeting row take a `while`, read from the top. A person's block holds `default responses` with `no answer:`, and with none ASK says "I don't know anything about {the topic}." (`packages/lang-en-us/src/actions/asking.ts`, its contract line and `./repokit aliases`), TELL as Ruling 5 says. `on the player asking <person> about anything` is read before the person's topics, with or without a `while` (`packages/story-loader/src/runtime/on-clauses.ts`), and the bare `on the player asking` and `on the player telling` are refused for everybody. Rows for 23 to 29. `test-stories/lift-lobby/lift-lobby.test-set.md` (new) and `test-stories/lift-lobby/lift-lobby.story` (new) hold the Ozzie of change 29 with a topic on the lift, a tale in three beats, Professor Wick told and asked about the swallow, and a lift voice with answers by `while`.
- **Files**: `packages/chord/src/`, `packages/chord/chord.ebnf`, `packages/chord/tests/`, `packages/story-loader/src/`, `packages/story-loader/tests/`, `packages/character/src/conversation/`, `packages/character/tests/`, `packages/stdlib/src/actions/standard/asking/`, `packages/stdlib/src/actions/standard/telling/`, `packages/stdlib/tests/`, `packages/lang-en-us/src/actions/asking.ts`, `packages/lang-en-us/src/message-contract.ts`, `packages/story-loader/src/message-alias-map.ts`, `packages/chord/src/message-alias-catalog.ts`, `packages/chord/src/message-contract-table.ts`, `stories/`, `branch-stories/`, `test-stories/`, `website/src/app/chord/`, `docs/architecture/chord-grammar-changes.md`, `docs/work/reduced-chord-syntax/census.md`, `docs/work/reduced-chord-syntax/by-hand.md`, `docs/work/reduced-chord-syntax/release-note-entries.md`
- **Exit state**: Acceptance 6 passes. Faults 21 (its `then asks` part), 27, 119, 123, 141, 157, 184 and 265 each have a test. `then asks`, `then invites` and the bare clauses are refused with their fix-its. Dungeo's chain and unit transcripts are run once, and every moved line is in the census, matched to change 27 or stopped for a ruling. The `aliases` check passes.
- **Demonstration**: `./sharpee test test-stories/lift-lobby/lift-lobby.story` passes, with the cards for ASK OZZIE ABOUT THE LIFT while he is asleep (the phrase ozzie-grunts) and once he is awake (the topic's text), ASK OZZIE ABOUT THE WEATHER awake (the phrase ozzie-shrugs), WAIT and GO ON in the tale (the second beat only on GO ON), TELL WICK ABOUT THE SWALLOW and ASK WICK ABOUT THE SWALLOW (two answers), and GROUND to the lift voice fit to run and not. `pnpm exec turbo run test:ci`, the test stories, the Dungeo chain and the Dungeo unit transcripts at seed 42 are each run once. The Demonstrated line names each card, the faults with their tests, and the Dungeo lines that moved.
- **Demonstrated**: 
- **Status**: PENDING

### Phase 11: Feelings
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: Changes 30 and 31: whose mood it is, and a feeling with a strength, several toward one target, at a person, a thing or an event, changed only where the author writes it.
- **Entry state**: Phase 5 is DONE. David has answered Rulings 6 and 7, has seen the character model's new feeling record and every reader of the old number, and has said to go on world-model, character, chord and story-loader.
- **Deliverable**: The character model holds several feelings per target, each with its strength, in one record its own mutators change (`packages/world-model/src/traits/character-model/characterModelTrait.ts`), saved and undone with the world. The observer no longer changes a feeling for a gift or a theft (`packages/character/src/act-detection/character-observer.ts`); mood and threat are as they were. The readers of Ruling 6 move (`packages/character/src/propagation/propagation-evaluator.ts`, `packages/character/src/arbiter/force-feeds.ts`, `packages/character/src/conversation/dialogue-extension.ts`, `packages/story-loader/src/runtime/phrases.ts`, `packages/story-loader/src/evaluator.ts`). Chord: `dislikes the rower`, `is wary of Hale`, `is neutral toward Hale`, with strengths by Ruling 7; `make Bram trust Tansy`, `make Bram stop trusting Tansy`; a condition holds at any strength and takes `does not`; `change Merneb's mood to angry` in any block; `feels`, `change feeling` and `change mood` with nobody named are refused. The stronger of two like feelings counts. `docs/core-concepts/README.md` stops saying the observer changes dispositions. Rows for 30 and 31. `test-stories/kitchen/kitchen.test-set.md` (new) and `test-stories/kitchen/kitchen.story` (new) hold Bram, Tansy and Hale, and a mood changed from another thing's block.
- **Files**: `packages/world-model/src/traits/character-model/`, `packages/world-model/tests/`, `packages/character/src/`, `packages/character/tests/`, `packages/chord/src/`, `packages/chord/chord.ebnf`, `packages/chord/src/character-manifest.ts`, `packages/chord/tests/`, `packages/story-loader/src/`, `packages/story-loader/tests/`, `packages/sharpee/docs/genai-api/`, `docs/core-concepts/README.md`, `stories/`, `branch-stories/`, `test-stories/`, `website/src/app/chord/`, `docs/architecture/chord-grammar-changes.md`, `docs/work/reduced-chord-syntax/census.md`, `docs/work/reduced-chord-syntax/by-hand.md`, `docs/work/reduced-chord-syntax/release-note-entries.md`
- **Exit state**: Acceptance 5 passes, and Acceptance 7's last sentence: giving or taking in front of a person whose block says nothing about it changes none of their feelings. Faults 37 and 262 each have a test. `feels`, `change feeling` and `change mood` with nobody named are refused. `./repokit manifest --check` passes. Dungeo's chain and unit transcripts are run once, and every moved line is in the census, matched to change 31 or stopped for a ruling.
- **Demonstration**: `./sharpee test test-stories/kitchen/kitchen.story` passes, with the cards where Bram is wary of Tansy and make Bram trust Tansy runs (pins that both hold), then SAVE, RESTORE (both hold) and UNDO (only the wariness), GIVE SPOON TO TANSY in front of a cook whose block says nothing of it (her feelings unchanged), and RING BELL (Merneb's mood changed from the bell's block). "pnpm --filter '@sharpee/world-model' test character-model" and "pnpm --filter '@sharpee/character' test" pass. `pnpm exec turbo run test:ci`, the test stories, the Dungeo chain and the Dungeo unit transcripts at seed 42 are each run once. The Demonstrated line names each card, each reader moved, and the Dungeo lines that moved.
- **Demonstrated**: 
- **Status**: PENDING

### Phase 12: Goals, influences, losing face, the forms that leave, and a burden from before the story
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: Changes 32, 33, 34, 36 and 37.
- **Entry state**: Phase 11 is DONE. David has seen the goal's new run rules and the influence's condition, and has said to go on character, world-model, chord and story-loader.
- **Deliverable**: A goal says `repeating` or `once` after its priority, takes a `while` that stops it partway and starts it again from its first step, takes `change` and the feeling lines as steps and a `when` on a step, and `move <person> to <room>` puts the person there with no way between (`packages/character/src/goals/`); with neither word it runs as now, and how many times it has run is saved. A goal's lines still go through the one step that decides who speaks (ADR-421). An influence takes a `while`: it ends for everybody when that stops being true, says its `on expired` line, and comes back when it holds again (`packages/character/src/influence/`). `<person> backs down`, `shows fear`, `admits fault`, `pleads`, `accepts insult` and `is caught lying` make the act happen, print nothing, and become known to those who see it (`packages/character/src/act-detection/`). `define profile`, `cognitive-profile`, `protects`, `except to protect`, `honor before`, `define honor` and `honor` in `temperament` are refused with fix-its, and the code behind them stays (Rd9). A person `burdened by` a topic starts in the burdened band. Rows for 32, 33, 34, 36 and 37. `test-stories/guild-hall/guild-hall.test-set.md` (new) and `test-stories/guild-hall/guild-hall.story` (new) hold the factor who complains and grumbles, a repeating goal that stops when its result holds, Vivian's misery while she is not cleared, Ansgar owning up before Brite, and Dunn with a burden.
- **Files**: `packages/character/src/`, `packages/character/tests/`, `packages/world-model/src/traits/character-model/`, `packages/world-model/tests/`, `packages/chord/src/`, `packages/chord/chord.ebnf`, `packages/chord/tests/`, `packages/story-loader/src/`, `packages/story-loader/tests/`, `stories/`, `branch-stories/`, `test-stories/`, `website/src/app/chord/`, `docs/architecture/chord-grammar-changes.md`, `docs/work/reduced-chord-syntax/census.md`, `docs/work/reduced-chord-syntax/by-hand.md`, `docs/work/reduced-chord-syntax/release-note-entries.md`
- **Exit state**: Faults 1, 35, 62, 83, 151 and 267 each have a test. Every removed form of the phase is refused with its fix-it, and no file that held the code behind them is deleted. A save, a restore and an undo carry a goal's count of runs. The twelve test stories print what they printed after Phase 11, or each moved line is in the census with David's ruling.
- **Demonstration**: `./sharpee test test-stories/guild-hall/guild-hall.story` passes, with the cards where the factor reaches Zaynab (he complains, and a pin that he is grumbling on the same turn), the turns of the repeating goal until its result holds (it stops partway), the turns before and after Vivian is cleared (the influence ends and its line is said), WAIT while Ansgar owns up (nothing printed, and a pin that Brite knows he admitted fault), and three ASK DUNN ABOUT THE SECRET cards (he breaks on the third). "pnpm --filter '@sharpee/chord' test removed-forms" passes. `pnpm exec turbo run test:ci` and the test stories are each run once. The Demonstrated line names each card and the faults with their tests.
- **Demonstrated**: 
- **Status**: PENDING

### Phase 13: The world and its people change a feeling
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: D12's three forms: a feeling with a `while`, `after seeing <person> <act>` in a person's block, and `makes them <feeling> <target>` in an influence.
- **Entry state**: Phases 11 and 12 are DONE. David has seen how every person who can see gets a perception queue and how a feeling from a condition or an influence is held apart from one the author gave, and has said to go on engine, stdlib, character, chord and story-loader.
- **Deliverable**: A feeling line takes a `while`, and the person has the feeling only while it holds. `after seeing <person> <act>`, with `anyone` and `the one who acts`, runs when the person perceives the act through the one perception service, on the same turn for the player's act and on the next for another's, never for the person's own (`packages/engine/src/game-engine.ts`, `packages/engine/src/turn/enrich-events.ts`, `packages/engine/src/events/perception-queues.ts`, the loader's clauses); a line the person says from such a clause goes through the step that decides who speaks (ADR-421); `seeing` is refused as the name of an act; two such clauses that can fit one act each have a `while`. `makes them <feeling> <target>` gives the feeling to each person the influence is on, for as long as it is, and not to one who resists. `make … stop` ends only a feeling a plain line or a `make` gave, and the stronger of two like feelings counts. Rows for the three forms. `test-stories/kitchen/kitchen.story` gains D12's story whole.
- **Files**: `packages/engine/src/`, `packages/engine/tests/`, `packages/stdlib/src/services/PerceptionService.ts`, `packages/stdlib/tests/`, `packages/character/src/`, `packages/character/tests/`, `packages/world-model/src/traits/character-model/`, `packages/chord/src/`, `packages/chord/chord.ebnf`, `packages/chord/tests/`, `packages/story-loader/src/`, `packages/story-loader/tests/`, `test-stories/`, `docs/architecture/chord-grammar-changes.md`, `docs/work/reduced-chord-syntax/census.md`, `docs/work/reduced-chord-syntax/release-note-entries.md`
- **Exit state**: Acceptance 7 passes. The engine's turn-stage order test names any new stage. Dungeo's chain gives Phase 1's count with no line moved, or each moved line is in the census with David's ruling.
- **Demonstration**: `./sharpee test test-stories/kitchen/kitchen.story` passes, with the cards for LOOK with the lamp out and lit (a pin that Bram is wary of Hale, and then is not), TAKE SPOON where Bram sees it, with the line trusts the player in his block (a pin that he no longer trusts the player), and the same act in the dark (no change), the turns while Hale is armed and after he is not (Bram dislikes Hale, and then does not), and Tansy giving a thing to the player in front of Bram (he trusts her). `pnpm exec turbo run test:ci`, the test stories and the Dungeo chain are each run once. The Demonstrated line names each card and the perception change's effect on Dungeo.
- **Demonstrated**: 
- **Status**: PENDING

### Phase 14: The regression floor, the faults and the grammar file
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: The whole build against Phase 1's baselines, and Acceptance 1, 2 and 10 read across every phase.
- **Entry state**: Phases 1 to 13 are DONE on the branch, and the bundle is rebuilt with `./repokit build dungeo`.
- **Deliverable**: Each floor is run once and set beside its Phase 1 baseline: `test:ci`, `pnpm test:scripts`, the testing-surface suite, PaneHost.Tests, the Dungeo chain, the Dungeo unit transcripts at seed 42, the twelve old test stories and the seven new ones, and the four repository checks. The census gains its last section: every line that moved, matched to the change that moved it, and the time of Dungeo's chain. Every fault of the table above is listed with the test that shows it gone. Acceptance 1: each of the 39 changes with its card. Acceptance 2: every removed form with its fix-it, checked by `packages/chord/tests/removed-forms.test.ts`. Acceptance 10: every Chord file of the converted set and every new test story read both by `packages/chord/chord.ebnf` and by the compiler, the log holding one row for each change and each D12 form, and the suites of the packages in the ADR's Scope passing. The finish line for this part: every row that belongs to part 1 passes, and a row no story shows yet gets a story. David reviews the census; lines he accepts as moved are re-recorded.
- **Files**: `capability-stories/`, `docs/work/reduced-chord-syntax/capabilities.md`, `docs/work/reduced-chord-syntax/census.md`, `stories/dungeo/`
- **Exit state**: Every floor is at or above its baseline, or each difference is in the census with David's ruling. Every covered fault has its test. `node scripts/check-capabilities.mjs` passes every row of part 1, and nothing is lost beyond "What leaves Chord", or David has ruled on it. No line was re-recorded before his review.
- **Demonstration**: `pnpm exec turbo run test:ci`, `pnpm test:scripts`, `node dist/cli/sharpee.js --test --chain stories/dungeo/walkthroughs/wt-*.transcript` and `node dist/cli/sharpee.js --test --seed 42 stories/dungeo/tests/transcripts/*.transcript` are each run once, and `node scripts/check-capabilities.mjs`, with PaneHost.Tests, the testing surface and `./sharpee test` on each of the nineteen test stories. `node docs/work/archive/chord-elegance/tools/draft-parse.mjs --story test-stories/kitchen/kitchen.story --grammar packages/chord/chord.ebnf` exits 0, and so does the same command on every other file of the set. The Demonstrated line gives each result against its baseline, the coverage of Acceptance 1, 2 and 10, the rows of part 1 that pass out of all of them, and David's ruling on the census.
- **Demonstrated**: 
- **Status**: PENDING

### Phase 15: Documentation and records
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: What authors and platform developers read about the reduced syntax, and the records that move with it.
- **Entry state**: Phase 14 is DONE, and David has ruled on its census and answered Rulings 8 and 9.
- **Deliverable**: The guide's prose moves with its examples: the requirements page stops teaching `must` and `must be any` (`website/src/app/chord/guide/behavior/requirements/content.mdx`), the conscience page stops saying that asking about a burden adds weight (`website/src/app/chord/guide/characters-and-conversation/conscience/content.mdx`), and the pages on clauses, refusals, topics, feelings, goals, influences, states, names, timers, vehicles and exits say what the reduced syntax says; a page of what each removed form is written as now is generated from `packages/chord/src/removed-forms.ts` as the appendices are. The stdlib reference page changes under Ruling 9 (`website/src/app/chord/stdlib/reference/content.mdx`). `docs/core-concepts/README.md` is read through for old forms. Dated lines go on ADR-359 D10 (answered by change 38), ADR-243 (`proper` is gone), and ADR-423: where the target grammar is (Ruling 1), that the language version moves at the publish, and that its list of platform changes was checked here. ADR-423's Planning line becomes IMPLEMENTED, and `~/.claude/scripts/adr-index.sh` rebuilds the index. Chord Ava's Documentation tab is rebuilt with `tools/ide/build-docs-tab.sh`. `docs/work/reduced-chord-syntax/release-note-entries.md` lists every new form, every removed form and its replacement, and every new diagnostic. The pinned editions are not touched.
- **Files**: `website/src/app/chord/`, `website/src/lib/nav.ts`, `docs/core-concepts/README.md`, `docs/architecture/adrs/adr-359-every-entity-names-its-kind.md`, `docs/architecture/adrs/adr-243-chord-story-person.md`, `docs/architecture/adrs/adr-423-the-reduced-chord-syntax.md`, `docs/architecture/adrs/INDEX.md`, `scripts/generate-chord-appendices.cjs`, `tools/ide/PaneHost/Resources/docs-tab/`, `docs/work/reduced-chord-syntax/release-note-entries.md`
- **Exit state**: No page of the guide teaches a removed form, and every new form has a page. ADR-423 is IMPLEMENTED in the index. The website builds, and the Documentation tab's tests pass.
- **Demonstration**: `node scripts/reduce-chord.mjs census website/src/app/chord` finds no removed form in the guide. `bash ~/.claude/scripts/adr-index.sh` rebuilds the index with ADR-423 as IMPLEMENTED. The website build exits 0 and "pnpm --filter '@sharpee/story-loader' test docs-examples" passes. The Demonstrated line names each page changed and each ADR line added.
- **Demonstrated**: 
- **Status**: PENDING

### Phase 16: Language phase for the guide pages, the removed-form fix-its, the new messages and the release note entries
- **Tier**: Medium
- **Budget**: 250
- **Domain focus**: The wording of the user-facing material this plan produces (ADR-0065)
- **Entry state**: Every other phase is DONE
- **Deliverable**: (1) Run the `language-verification` agent on the files of the Files line. Give it the list of files and nothing else: no account of what the text means and no note about which lines are new. (2) Rewrite each sentence the agent reported that stands in the plan's own lines. The plan's own lines are every line of a file the plan created, and, in a file that already existed, the lines that differ from the commit that added this plan's `docs/work/reduced-chord-syntax/plan.md` (or from the last commit, if the plan is not committed yet). (3) Leave every other sentence the agent reported exactly as it is. (4) Run the agent a second time on the same files, again with only the list. (5) List for David each sentence the second reading still reports in the plan's own lines, with its file and its pattern, and ask for a ruling on each, to keep it or to have it rewritten, in a selective prompt (ADR-0058). Never keep a reported sentence on the session's own judgement. Anything David said before the second reading is not a ruling, so a sentence he asked to keep is listed with the others and held for his answer. The phase stays CURRENT until he has ruled on every one. (6) When the phase completes, list for David what the agent reported in text the plan did not write. Those findings are left unchanged and do not hold the phase open. Phase 15 corrects this Files line to every guide page it changed.
- **Files**: `website/src/app/chord/guide/behavior/requirements/content.mdx`, `website/src/app/chord/guide/characters-and-conversation/conscience/content.mdx`, `website/src/app/chord/guide/characters-and-conversation/feelings-and-knowledge/content.mdx`, `website/src/app/chord/guide/characters-and-conversation/goals/content.mdx`, `website/src/app/chord/guide/characters-and-conversation/memory/content.mdx`, `website/src/app/chord/guide/behavior/refusals/content.mdx`, `website/src/app/chord/guide/behavior/topic-tables/content.mdx`, `website/src/app/chord/guide/behavior/conditions/content.mdx`, `website/src/app/chord/stdlib/reference/content.mdx`, `docs/core-concepts/README.md`, `packages/chord/src/removed-forms.ts`, `packages/lang-en-us/src/actions/asking.ts`, `docs/work/reduced-chord-syntax/release-note-entries.md`
- **Exit state**: Nothing the reader reported in the plan's own lines is left without a rewrite or David's ruling; what it reported in other text is listed for David and unchanged
- **Demonstration**: The agent's two reports. The Demonstrated line names the files read; how many instances of each pattern the agent reported and the session rewrote; how many were listed for David and left; each ruling David gave, with its sentence; and that nothing the agent reported in the plan's own lines is left without a rewrite or a ruling. The phase is not completed until every ruling is recorded on that line.
- **Demonstrated**: 
- **Status**: PENDING

## Open issues this build meets

- 999: a trait on the second thing of a standard act is never asked. Change 5 says either thing may answer, so Phase 6 shows it for a standard act too, or says why not.
- 1016: nothing makes one of the six acts of losing face happen. Change 34 is the answer (Phase 12).
- 1022: an exit through a door cannot take a `while`. Change 20 needs it for a door (Phase 9).
- 1041: `then asks` inside a block fails in play. Change 23 removes it (Phase 10); `deflect to` and `leave` stay with the issue.
- 1077 and 1078: `refuse` where it does nothing. Change 8 makes `refuse` the one way to refuse, so authors will meet these more often. They are not in this plan.

## Open items

- Rulings 1 to 9 are not answered.
- The sample zips on the website (Fernhill and The Ides of March) are built for Chord 4.5.0 and are rebuilt at the publish, not in this plan.
- The 61 things Chord still cannot say (`reduced-syntax.md`) and the faults filed as issues are outside this plan.
