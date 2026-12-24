# ADR-413: The prologue is rendered as a phrase and carried as prose entries

**Planning**: IMPLEMENTED

**Summary**: A story's prologue is rendered through the same path as a `phrase` statement, whether it is written in the header or names a phrase, and the `prologue` channel carries prose entries (the shape turn prose uses) instead of one string, so paragraphs, `{br}` lines, strategy variants, `verbatim` shape and decorations reach every surface as they do for any other phrase. A phrase marked `verbatim` keeps its spaces in the browser through one platform class, for every phrase. This replaces ADR-298 D3's reading of the prologue as one piece of text ("names the text emitted before the banner") and ADR-300 D16's "The prologue stays a scalar", and nothing else in either record. A plan that changes how the prologue is rendered, what its channel carries, how a surface draws it, or how `verbatim` text is drawn in the browser bears on this record.

**Status**: **ACCEPTED** (2026-12-15, session 536c9c, at David's "accept ADR-413 as written", after he was shown D1 to D4 in four lines and the header-prologue consequence in one paragraph; he did not say he had read the whole record). Written the same day on his rulings in the prologue plan (`docs/work/archive/prologue-fidelity/plan-20261215-prologue-fidelity.md`, Rulings Q1, Q3, Q4 and Q5) and his "yes, write ADR-413 as a draft". The rulings are his; the wording of this record is Claude's. It carries no open questions, and no `adr-review` was run on it. One correction was made after his acceptance and before the flip: the Parent and Summary first quoted ADR-298 D3 as saying "resolved to text", words that are the channel's code comment and not the record's; they now quote the record. No decision moved. The two dated lines its Parent calls for were added to ADR-298 and ADR-300 in the same change as this flip. When it was accepted, nothing it decides was built; all of it is now (see Implemented, below).

**Date**: 2026-12-15

**Implemented**: 2026-12-16. D1 to D3 are cd2e7c1f0 and D4 is e735efb29. The plan is `docs/work/archive/prologue-fidelity/plan-20261215-prologue-fidelity.md`.

**Kind**: technical

**Scope**: packages/engine/src/game-engine.ts, packages/engine/src/prose-pipeline, packages/engine/src/install, packages/story-loader/src, packages/stdlib/src/channels, packages/channel-service/src/utils, packages/bootstrap/src, packages/transcript-tester/src, packages/devkit/src/commands/play.ts, scripts/bundle-entry.js, packages/branch-tester/src, packages/platform-browser/src/channels, packages/platform-browser/styles, tools/ide/web/testing-surface

## Parent

- **Replaces two clauses, and no more.**
  - In ADR-298 D3: "`prologue:` names the text emitted **before the banner**", with the channel "fed from the `storyInfo` capability" as that one text value (the channel's own header in `packages/stdlib/src/channels/standard.ts` says "resolved to text by the engine"). D1 and D2 below replace the prologue's being one text value; that it is emitted, on its own channel, stands.
  - ADR-300 D16: "The prologue stays a scalar; its authored form is text or phrase. It is one piece of prose, and a record would be structure for its own sake." D2 below replaces its first clause. Its second clause, that the authored form is text or a phrase, stands.
- **What stands in ADR-298.** D3's dedicated `prologue` channel, fed from the `storyInfo` capability and held back when the field is absent. D3's two amendments of 2026-11-18: the opening routine decides the prologue's place, and the browser prints it into the log where its packet arrives. D4 whole: a header value that is a single kebab-case word is always a phrase name, and anything else is literal prose. AC-4: "phrase variants (cycling, randomly, first-time) behave per their normal semantics at prologue emission".
- **What stands elsewhere.** ADR-404 decision 6: `show-prologue` may stand anywhere in the opening block, and its packet carries only the `prologue` channel. ADR-364 D1: the prologue is a session fact, in replace mode.
- **Neither parent is replaced whole**, so neither `**Planning**` line changes. Whoever flips this record from DRAFT to ACCEPTED adds, in the same change, a dated line at each of the two replaced clauses saying ADR-413 replaces it.

## Context

David reported on 2026-12-15 that a story's opening narration lost the gaps between its paragraphs in Chord Ava 3.0.2 (issue 928). The cause was read in source the same day. A phrase-reference prologue is rendered to blocks and then flattened to one string: `flattenBlocks` (`packages/engine/src/prose-pipeline/phrase-render.ts:199`) joins the blocks with a single newline and keeps no decoration. The string travels on a string channel (`packages/stdlib/src/channels/standard.ts:494`), and the browser prints one paragraph per blank-line-separated chunk with `textContent` (`packages/platform-browser/src/channels/info.ts:216`). Turn prose is never flattened this way (ADR-133): it travels as text blocks and is drawn by the prose renderer.

A first proposal was to join the prologue's paragraphs with a blank line. David ruled it out: "the prologue needs every text design fidelity we offer in other phrases like centered poetry, eratically formatted text, etc".

Four seeded copies of the `quay` test story, run through the command-line bundle on 2026-12-15 at 18:53 CST (`node dist/cli/sharpee.js --story test-stories/quay/seeded/<copy> --exec look`), show how far the prologue is from that today:

- A prologue written in the header prints `{br}` as text.
- A prologue naming a plain phrase prints its paragraph break and its `{br}` line as the same single newline.
- A prologue naming a `verbatim` phrase prints nothing, and logs `Cannot parse template "{verbatim:text}": verbatim param 'text' is not bound`. The prologue path renders the phrase with no params.
- A prologue naming a cycling phrase prints the one word `variants`, the unbound placeholder, for the same reason. ADR-298 AC-4 promises the opposite.

A fifth fact is about every phrase and not only the prologue. In Chromium, on the platform's own shell page with its real stylesheets (2026-12-15, 18:52 CST), a prose paragraph's computed `white-space` is `normal`, and the first letter of each of four hand-indented `verbatim` lines starts 0px from its paragraph's left edge. With `white-space: pre-wrap` on the same paragraphs the lines start at 0, 38.41, 76.81 and 38.41px. The command line prints the same lines with 0, 4, 8 and 4 leading spaces. A prologue that matched every other phrase exactly would inherit this collapse.

Chord prose has no form for italic, bold or centred text (issue 927). David ruled that out of this work on 2026-12-15: "keep 927 out of this plan". Nothing here adds Chord syntax.

## Decision

### D1 — The prologue is rendered as a phrase

The engine renders the prologue through the same path that renders a `phrase` statement, and keeps the blocks that path produces.

- A prologue that names a phrase is rendered with the params that phrase needs, staged by the same loader code a `phrase` statement uses. The engine does not read Chord's IR to do it (ADR-210).
- A prologue written in the header is rendered as a phrase body is: a blank line is a paragraph break, `{br}` is a line break, and a marker is read.
- A prologue that fails to render writes nothing and warns, as it does today.

### D2 — The `prologue` channel carries prose entries

David, 2026-12-15, on the plan's Q1: "a". The channel keeps its id, its replace mode and its place as a session fact, and its value becomes a list of prose entries, the shape the prose channels carry: each entry's content with its decorations, whether it sits tight under the entry before it, and its class. The `storyInfo` capability holds the same entries. The cutover is one change, with no string fallback.

The option he did not take was to make the prologue ordinary prose in the log with no channel of its own.

### D3 — Every surface draws the prologue by the rule it uses for turn prose

- The browser builds each prologue entry with the paragraph builder the prose renderer uses, so the two cannot diverge. Each paragraph keeps its `sharpee-prologue` class and gains the class every prose paragraph has.
- The text surfaces (the command-line player, the bundle, the transcript tester, the bootstrap) turn the entries into text with one shared function: a blank line between paragraphs, one newline before a tight line, spaces kept.
- The test harness and the IDE's Testing surface read the prologue through the same text rule.

David, 2026-12-15, on the plan's Q4: "yes, re-record it for the added class". The `quay` browser recording may be made again for that one class; the command-line recording does not move.

### D4 — A `verbatim` phrase keeps its spaces in the browser

David, 2026-12-15, on the plan's Q3: "fix verbatim shape in this plan, keep the story's font".

- A phrase marked `verbatim`, in `define phrase` or in a phrasebook entry, crosses the wire marked with one platform decoration class, and the platform stylesheet gives that class `white-space: pre-wrap`.
- No font is set. Hand-indented lines keep their spaces in the story's own font, so they line up as that font allows.
- This is for every `verbatim` phrase wherever it is printed, the prologue included.
- The `{verbatim:…}` atom of message templates, which carries every room description, is not marked and does not change. ADR-183's deferred whitespace collapse stays deferred.

## Consequences

- No reader of the prologue may take it as a string. A new surface draws it from entries, by the prose rule.
- A header prologue's `{br}` and markers become live. A story whose header prologue prints those characters today prints a line break or the marker's text instead. The grammar does not change; the change in what the field's prose means takes a row in `docs/architecture/chord-grammar-changes.md` when it lands, and David's acceptance of this record is the approval that row cites.
- The prologue can now differ between games, since a strategy phrase chooses a variant. A test that pins the prologue pins only text no strategy chose (ADR-364 D4).
- Whatever a phrase gains later reaches the prologue with no prologue work. Issue 927's emphasis and centring are the first case.
- `sharpee-prologue` is kept, so a theme that styles the prologue still does (ADR-170: adding a class is safe, removing one is not).
- One new platform class, `sharpee-verbatim`, with its CSS rule. **Corrected 2026-12-16 (David's ruling on issue 935: "A").** This line first said the class "joins the platform's closed decoration vocabulary". A name in that vocabulary is also a bracket name, and ADR-183 decided "no `[pre]` / whitespace-significant escape hatch". David ruled that ADR-183 stands: the story loader puts the class on a `verbatim` phrase's lines, and the name is not added to the vocabulary, so no template can ask for it with `[verbatim:…]`. ADR-183 carries a dated note saying the same.
- The manual's chapter 2 and the guide's story-header page describe the prologue. David, 2026-12-15, on the plan's Q5: "wait, file an issue for the docs follow-up". Neither changes with this work.

## Session

Written 2026-12-15, session 536c9c, in Phase 1 of `docs/work/prologue-fidelity/plan-20261215-prologue-fidelity.md`. The defect was found the same day while David played a story in Chord Ava 3.0.2.
