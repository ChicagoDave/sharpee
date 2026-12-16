# Session Plan: A value marker in a variant of a phrase with a strategy is filled in (issue 943)

**Created**: 2026-12-16
**Plan Status**: DONE
**Overall scope**: Every variant of a phrase with a strategy (`cycling`, `randomly`, `stopping`, `sticky`, `first-time`) is parsed as a template, by the same parser, with the same bindings and bracket names a one-text phrase gets, so `{the thing}` in a variant prints "the jar" instead of its braces. David approved the direction ("proceed"); this plan is what he reviews before any `packages/` change is made.
**Revised**: 2026-12-16, session 182a3d, after David asked for "a deeper alignment/elegance dive into the en-us-lang impact" and chose (a), the provider step, over the parser head this plan first proposed. The language provider builds the choice before the parser runs; the template parser, the registered `{variants}` template and ADR-196 §5 stand as they are. The first design (a `{choice:variants}` head in the template parser, with the pre-pass handed in as a callback) was never committed; this revision replaces it in place.
**Bounded contexts touched**: N/A, platform plumbing (technical framing): the language provider's render step (`packages/lang-en-us`; the template parser gains one refusal and no route), the phrase param contracts (`packages/if-domain`), the story loader's three variant bind sites (`packages/story-loader`), and, only under Q1 (a), the Chord analyzer (`packages/chord`)
**Key domain language**: variant (one text of a phrase with `or`), strategy phrase, value marker (`{the thing}`, `{verb:is thing}`, any `{…}` that binds a param), template (text the template parser reads for markers and brackets), bound value (prose handed to a template as a finished phrase, read for brackets only), template choice (provisional name for the new param shape: a phrase's variant texts plus its selector and counter identity)
**Issues**: 943 (this goal). Held, not touched: 944 (docs for brackets in Chord prose).

## References consulted
- `docs/architecture/adrs/INDEX.md` — the ADR index, rebuilt for this plan (418 records: 33 OPEN, 153 IMPLEMENTED, 52 ABANDONED, 7 IGNORE, 173 unclassified). Almost every record is Kind `unclassified`, so all are candidates; the 173 unclassified rows carry no Summary and were screened, not each opened, by a text search of every record for the code the phases change (`{variants}`, `phraseTemplateParams`, `derivePhraseTemplate`, `templateFor`, `KIND_PREFIXES`, `proseVariant`, `registerPresentEntries`, `renderTemplate`) and for "no other marker". That search named ADR-089, ADR-250, ADR-289, ADR-349 and ADR-389; the five ADRs opened below are the ones that bear. ABANDONED and IGNORE records were not opened.
- `docs/architecture/adrs/adr-414-brackets-in-chord-prose-and-registered-class-names.md` — D1 reads brackets in "each variant of a phrase with a strategy" and lets a bracket hold a value marker; it says nothing about markers in a variant. Its Status line lists issue 943 as one of "three things the build turned up that this record does not decide". The sentence "no other marker in it is" is in code comments only (`packages/story-loader/src/runtime/phrases.ts:68-69`, `packages/story-loader/src/text.ts:56`), not in the record. D4: at run time the engine gives the story's registered names to every bracket read, and an unregistered one prints as typed with a warning.
- `docs/architecture/adrs/adr-196-phrase-algebra-optional-choice-text-state.md` — §2 `Choice` is keyed `(entityId, messageKey)` and is the only realize-time write. §5: "No parser route is added. A producer builds the phrase and binds it to a template param" (lines 171-184), pinned by `packages/lang-en-us/tests/parser/parse-phrase-template.test.ts:286-300` (`{choice:…}` refused; a code-built `Choice` bound by name passes through untouched). The revised design keeps §5 whole: the language provider is the producer that builds the `Choice`, and it reaches the parser bound by name, as now. The plan's first design added a `{choice:…}` parser route and conflicted with §5; that route is gone.
- `docs/architecture/adrs/adr-192-phrase-algebra-phrase-model-assembler-core.md` — §5: templates are strings parsed by `parsePhraseTemplate`; a `kind:` head selects a non-noun kind; "branching and variation are named producers (`Optional`/`Choice`) the template references, never in-string control flow". Unchanged by this plan: `{variants}` stays a reference to a producer-built `Choice`.
- `docs/architecture/adrs/adr-413-the-prologue-is-a-phrase-carried-as-prose.md` (OPEN; added at plan review) — D1: a prologue that names a phrase "is rendered with the params that phrase needs, staged by the same loader code a `phrase` statement uses", and one that fails to render "writes nothing and warns". Phase 1 keeps the prologue on the one derivation, so both hold.
- `docs/architecture/adrs/adr-089-pronoun-identity-system.md` (added at plan review; the amendment at its line 855) — `resolvePerspectivePlaceholders` is a string pre-pass that runs before the phrase parser sees a template. Phase 1 runs the same pre-pass over each variant, from the provider, and does not move it.
- `docs/architecture/adrs/adr-200-phrase-algebra-verbatim-atom.md` (added at plan review) — a bound value is opaque, and an unbound param fails at parse time. A variant stops being a bound value and becomes a template, so its markers are read; every other bound value stays opaque.
- `docs/architecture/adrs/adr-328-actors-are-a-platform-concept.md` (added at plan review) — D4: "Grammatical person is resolved per actor at render time, never authored into template text". This is why a variant cannot be parsed in the loader: the acting character is bound by the engine at render (`packages/engine/src/prose-pipeline/phrase-render.ts:145-147`).
- `docs/architecture/adrs/adr-250-chord-phrasebook-design.md` — D4.3: the phrasebook evaluator returns `{ book, key, template, params? }` "ALREADY DERIVED loader-side (verbatim text / single text / `{variants}` + Choice)" and the engine renders it with `renderTemplate`; D5: book counters keyed `phrasebook.<book>` / key; D6: book text speaks of the player through the `{You}` family. The shape of the evaluator's return stands; the words "`{variants}` + Choice" go stale.
- `docs/architecture/adrs/adr-212-slot-contributions-as-data.md` — a `present` phrase is a slot entry whose content is a finished phrase, data in and prose out, re-registered at load. No render-time params exist on that path (see Q1).
- `docs/architecture/adrs/adr-361-chord-syntax-is-closed-hatches-are-removed.md` — D5 and its Scope line: a strategy phrase's `nothing` variant is the explicit empty variant (GH #572), never the word "nothing". Applied today on the statement and `present` paths only.
- `docs/context/project-profile.md` — TypeScript packages tested with vitest per package; build with `./repokit`; test through `dist/cli/sharpee.js`.
- `docs/context/session-20261216-0556-main.md` — open items: 945 (fixed, closing), 943 (this plan), 944 (held docs).
- Product ADRs not consulted (no Scope intersection): none

## The worked example

The issue's probe, made a whole story so it compiles. Before is what the bundle built 2026-12-16 06:04 printed at 06:2x (`node dist/cli/sharpee.js --story probe.story --exec "examine jar/examine jar/examine box/examine box"`, the story in the session scratchpad; the copy that was run also had the box speak the no-strategy phrase of finding 5, which is left out here); after is what Phase 1's exit state requires.

```chord
story
  title: Probe
  authors:
    T
  id: probe
  story-version: 0.0.1

define phrase turned, cycling
  You turn [strong:{the thing}] over.
or
  You turn {the thing} back.
end phrase

define phrase plain
  You hold {the thing}.
end phrase

define phrase voiced, cycling
  {You} {tap} the lid.
or
  {You} {shake} it.
end phrase

create the Hall
  a room

  A hall.

create the jar
  a thing, singular
  in the Hall

  A jar.

  after the player examining
    phrase plain with thing = the jar
    phrase turned with thing = the jar
  end after

create the box
  a thing, singular
  in the Hall

  A box.

  after the player examining
    phrase voiced
  end after

create the hero
  a person
  playable
  starts in the Hall

  You.

before the game starts
  change the player to the hero
end before
```

| Command | Before (06:2x) | After |
|---|---|---|
| examine jar | You hold the jar. / You turn {the thing} over. | You hold the jar. / You turn the jar over. ("the jar" in a `sharpee-strong` span) |
| examine jar | You hold the jar. / You turn {the thing} back. | You hold the jar. / You turn the jar back. |
| examine box | {You} {tap} the lid. | You tap the lid. |
| examine box | {You} {shake} it. | You shake it. |

The same probe with a one-text `{You} {tap} the lid.` printed "You tap the lid." before, so the one-text path already does what the variants will.

## What the reading found

Confirmed, by reading the code on 2026-12-16:

- A one-text phrase registers its text as the template (`packages/story-loader/src/loader.ts:601-605`, `templateFor`), and `renderTemplate` (`packages/lang-en-us/src/language-provider.ts:352-373`) runs the perspective pre-pass on it (`:360-362`), then `parsePhraseTemplate` binds its markers and reads its brackets with the engine's registered names (`:368`).
- A strategy phrase registers `{variants}`, and the loader binds `variants` to a `Choice` whose alternatives come from `proseVariant` (`packages/story-loader/src/text.ts:64-66`), which calls `prosePhrase` (`packages/if-domain/src/prose-phrase.ts:94-100`): brackets read, each run a `Literal`, no marker read. The three bind sites are as the diagnosis says: `packages/story-loader/src/runtime/phrases.ts:48-80` (statement and refusal through `stagePhraseParams`, `:168-194`; the prologue through `packages/story-loader/src/loader.ts:121-129`; channel narration through `channelEvent`, `:106-115`), `packages/story-loader/src/runtime/bind.ts:122-150` (phrasebook entry and changed message), and `packages/story-loader/src/build/engine-ready/present-entries.ts:37-95`.
- `KIND_PREFIXES` is empty with the comment that `optional` / `choice` "populate this when their parse rules land" (`packages/lang-en-us/src/parser/parse-phrase-template.ts:68-73`). That comment is older than ADR-196 §5, which ruled there would be no parser route.
- The analyzer counts a marker in a spoken phrase's variant as a use of a `define action` slot (`packages/chord/src/analyzer.ts:3602-3611`).
- The IR already carries each variant's text and its markers (`packages/chord/src/ir.ts:1451-1458`). No IR, wire or Chord compiler change is needed for the fix itself; the compiler changes only if Q1 or Q2 is ruled (a) or (b) respectively.
- A failing one-text template is warned and dropped: `renderViaPhrase` catches the parse error, logs `[phrase] renderMessage(...) failed`, and returns null (`packages/engine/src/prose-pipeline/phrase-render.ts:169-180`). Probe, 06:2x: a one-text `You lift {the thing}.` named with no binding printed nothing and logged that warning (twice, for one command, on the bundle).

Found, beyond the diagnosis:

1. **ADR-196 §5 rules out a parser route for `Choice`** (above), and a lang-en-us test pins it. The plan's first design added one; the revised design does not, so §5 and its test stand.
2. **`{br}` cannot go through the template parser.** In a template the perspective pre-pass reads any unbound bare `{word}` as a verb (`packages/lang-en-us/src/perspective/placeholder-resolver.ts:298-305`), so `{br}` would become "br"; past the pre-pass the parser would refuse it as an unbound noun. A one-text phrase gets `{br}` mapped to a newline by the loader before registration (`withLineBreaks`, `packages/story-loader/src/text.ts:73-75`). Each variant gets the same mapping, loader-side. That is the one-text treatment, which is the goal; the direction's "and `{br}` … go through the one parser" is corrected to that.
3. **The perspective pre-pass never reaches a variant today.** Probe: `{You} {tap} the lid.` in a cycling phrase printed as typed. Phase 1 gives each variant the pre-pass the outer template gets.
4. **A changed message's or phrasebook entry's `nothing` variant prints the word "nothing".** `derivePhraseTemplate` maps every variant through `proseVariant` with no `nothing` check (`packages/story-loader/src/runtime/bind.ts:141`). Probe, 06:2x: `override message waiting-time-passes, cycling` with `You wait.` or `nothing` printed "You wait." then "nothing". Phase 1's one derivation applies ADR-361 D5's ruling there too.
5. **A phrase with `or` and no strategy compiles, and prints the word "variants" when a `phrase` statement names it.** The compiler gives it `strategy: null` and two variants (checked with the compiler, 06:2x); `phraseTemplateParams` binds nothing for that shape, so the registered `{variants}` is unbound and the pre-pass reads it as a verb. Probe: "variants". On the `present` path and in a description the same shape cycles (`packages/story-loader/src/build/engine-ready/present-entries.ts:56`, `packages/story-loader/src/build/snippets.ts:109-122`). Q2.
6. **A `present` phrase has no bindings at all.** Its content is a finished phrase registered once at load (`packages/story-loader/src/build/engine-ready/present-entries.ts:63-93`) and contributed as it is each turn (`packages/engine/src/prose-pipeline/pipeline.ts:186-225`); there is no `with`, no event and no slot to bind a marker from. The same holds for a phrase set into a description (the stdlib snippet resolver binds snippet texts with `prosePhrase`, `packages/stdlib/src/actions/standard/looking/snippet-resolver.ts:206-226`). Q1.
7. **Census, 2026-12-16 06:2x**, with the built compiler over every tracked `.story` outside `docs/book` and `tutorials` (444 files; 236 compile; the 208 that do not are seeded-invalid fixtures, archived work, or copies pinned to an older grammar): 49 strategy or multi-variant phrases, phrasebook entries and changed messages and 24 `present` phrases, and none holds a marker other than `{br}` in a variant, and none has `or` without a strategy. No in-repo story's text moves under any answer below.

## The design (settled; Q1 to Q3 below are David's)

- **A template choice** (`packages/if-domain/src/template-choice.ts`, new; name provisional): the param shape the loader binds for a phrase's variants. It holds the variant texts as templates, the selector, and the counter identity (`entityId`, `messageKey`). It lives in if-domain because the loader may not import lang-en-us at run time (lang-en-us is a devDependency of story-loader, `packages/story-loader/package.json`) and lang-en-us already depends on if-domain. It is a param value, not a member of the `Phrase` union.
- **The language provider builds the choice, before the parser runs.** `renderTemplate` (`packages/lang-en-us/src/language-provider.ts:352-373`) gains one private step ahead of its pre-pass: each bound value that is a template choice is replaced by a `Choice` phrase, made by running every one of its templates through the provider's own two steps (the perspective pre-pass, then `parsePhraseTemplate`) with the same params (the choice's own key removed, so a variant cannot name itself) and the same bracket names as the outer template. The outer template is then parsed as it is today: `{variants}` finds a ready `Choice` bound by name and passes it through (`parse-phrase-template.ts:111-120`). The result is the `Choice` the assembler already realizes, with the same selector and counter keys, so counters, `sticky`, `first-time` and save and restore are unchanged. Every variant is parsed when the line renders, so a marker nobody bound in any variant fails the whole line the way a one-text phrase fails today (no line, one `[phrase]` warning), and the counter does not advance.
- **The template parser gains no route and no callback.** ADR-196 §5 stands: a producer (now the provider) builds the phrase and binds it to a param. The registered template stays `{variants}`. The parser gains one refusal: a template choice that reaches it unconverted (a caller that skipped the provider) is a `PhraseParseError`, not a noun made from an object.
- **Each variant gets the pre-pass the outer template gets**, `{You}`, bare verbs and the non-player actor's rewrite (ADR-328 D4), because the provider runs it; nothing is handed into the parser.
- **One loader derivation** builds the template choice from an IR phrase (`withLineBreaks` on each text, `nothing` as an empty template) and serves the statement, refusal, prologue and channel paths and the phrasebook and changed-message paths. The loader's own bracket read for variants goes, because the engine's read at render (ADR-414 D4) replaces it.
- **Why the conversion is at render and not in the loader**: the acting character is bound by the engine at render (`packages/engine/src/prose-pipeline/phrase-render.ts:145-147`), and the pre-pass needs it.
- **Ruled out**: moving the perspective pre-pass into the parser (it would remove the need for a provider step, and rewrites how every message in the platform is read); registering variants in the provider's message table at load (covers a `phrase` statement, not a phrasebook, which picks its text at render).

## Questions for David (answered at approval; nothing under them is built before he rules)

**Ruled 2026-12-16 (session 182a3d), after David was shown one story with what it prints today and under each option: "a a a".** Q1 (a): the compiler refuses a marker in a `present` phrase and in a phrase set into a description. Q2 (a): a phrase with `or` and no strategy cycles everywhere. Q3 (a): dated lines only. The same reply approved this revised plan and the start of Phase 1. He was told before ruling that Q1 (a) as written refuses `{You}` and a bare verb there too, and that a room description written directly prints `{You}` as typed today; that wider gap is filed as its own issue and is not part of this plan.

**Q1. A `present` phrase, and a phrase set into a description, have nothing to bind a marker from.** Today a marker there prints its braces.
- (a) The compiler refuses a value marker (anything but `{br}`) in a `present` phrase and in a phrase set into a description, with one error on its line, and both stay prose bound as a value (brackets read, `{br}` mapped). A Chord analyzer change and a new compile error; no engine change. The cost: a phrase that is both set into a description and named by a `phrase` statement could not hold a marker even for the statement, where one would bind. Recommended: it says at compile time what nothing at run time can do, and the paths keep their shape.
- (b) The engine's slot staging parses a `present` phrase's variants through the language provider, so `present` takes the template route too and an unbindable marker drops the entry with a warning at run time. An engine change (the slot entry's content gains a template form, and the language provider a parse method the staging step can call); descriptions stay as they are.
- (c) Neither: braces still print there, and an issue is filed.

**Q2. A phrase with `or` and no strategy prints "variants" when a statement names it, and cycles in `present` and in a description.**
- (a) It cycles everywhere: the loader binds `cycling` for it on every path, the default `present` and descriptions already use. Recommended: one meaning for one form, and none of the corpus moves. It is a default being chosen, so it is named here rather than carried in the code.
- (b) The compiler refuses `or` without a strategy, on every path.
- (c) Out of this plan; filed as its own issue.

**Q3. The record.** Under the revised design nothing is superseded: ADR-196 §5 and ADR-192 §5 stand. What is new is that a variant is a template, not a bound value, and that the provider is the producer of the `Choice`.
- (a) Dated lines only: ADR-414 (D1 and the Status line: 943 decided, a variant's markers are read), ADR-250 D4.3 (the derived shape binds the variants' texts, not a ready `Choice`), and ADR-196 §5 (the provider named as a producer). Recommended now that no decision is reversed.
- (b) A short new record for "a variant is a template", with the same dated lines pointing at it.

## Phases

### Phase 1: Every variant of a strategy phrase is parsed as a template
- **Tier**: Medium
- **Budget**: 250
- **Domain focus**: the language provider's render step and the loader's variant derivation
- **Entry state**: David has approved this revised plan and ruled Q1, Q2 and Q3 (Q2 (a) puts the `cycling` default into this phase's derivation; (b) and (c) leave it out; Q1 and Q3 are carried out in Phase 2). Branch `main`, the tree clean except this plan.
- **Deliverable**:
  1. `packages/if-domain/src/template-choice.ts` (new): the template choice shape with named fields (no `unknown`, no `any`) and a guard for it, exported from `packages/if-domain/src/index.ts`.
  2. `packages/lang-en-us/src/language-provider.ts#renderTemplate`: one private step ahead of the pre-pass that replaces each bound template choice with the `Choice` built from its templates (pre-pass, then `parsePhraseTemplate`, per template; the choice's own key removed from the params those parses see). A template choice with an empty template list is a `PhraseParseError`.
  3. `packages/lang-en-us/src/parser/parse-phrase-template.ts`: no route and no new parameter. One refusal: a template choice met as a bound value (unconverted) is a `PhraseParseError`. The `KIND_PREFIXES` comment, which still promises a `choice` parse rule, says what ADR-196 §5 decided.
  4. `packages/story-loader/src/loader.ts#templateFor` keeps registering `{variants}` for a strategy phrase; one derivation builds the template choice and is used by `packages/story-loader/src/runtime/phrases.ts#phraseTemplateParams` and `packages/story-loader/src/runtime/bind.ts#derivePhraseTemplate`. `storyBrackets` leaves `stagePhraseParams` and `prologueSource`; `packages/story-loader/src/text.ts#proseVariant` stays only for the paths Q1 keeps as prose bound as a value. A changed message's and phrasebook entry's `nothing` variant becomes empty.
  5. The comments that describe the old shape say what is now true: `packages/story-loader/src/runtime/phrases.ts:65-69`, `packages/story-loader/src/runtime/bind.ts:139-140`, the header and `proseVariant` doc of `packages/story-loader/src/text.ts`, `packages/if-domain/src/prose-phrase.ts:85-88`, and the `PhrasebookResolution` doc in `packages/engine/src/prose-pipeline/phrase-render.ts:51-68` (doc only; no engine code changes).
  6. Tests. Behavior Statement before the tests (rule 12); one grading pass (rule 13).
     - lang-en-us provider (a new file beside the provider's render tests, found when written): through `renderTemplate`, a marker filled in each variant; a bracket around a marker in a variant; `{You}` and a bare verb read in a variant, in the player's voice and in a bound non-player actor's; selector and counter keys carried, so two renders give the first and then the second variant; a variant that names its own choice key fails; an empty template list fails. lang-en-us parser: the one new refusal, and the ADR-196 §5 cases at `packages/lang-en-us/tests/parser/parse-phrase-template.test.ts:286-300` left exactly as they are.
     - story-loader shape tests that pin `{variants}` and a ready `Choice` move to the new shape: `packages/story-loader/tests/loader.test.ts:205`, `packages/story-loader/tests/phrasebooks-runtime.test.ts:145-151`, `packages/story-loader/tests/message-override.test.ts:43-51`, `packages/story-loader/tests/entity-scoped-refusal.test.ts:211-224`.
     - `packages/story-loader/tests/variant-markers.test.ts` (new), real path (real compiler, loader, `GameEngine`, the `playSource` shape of `packages/story-loader/tests/brackets-real-path.test.ts`), one inline story: the worked example on the statement path; a `define action` that speaks a strategy phrase reading its slot (`{the <slot>}`); a phrasebook entry with a strategy spoken `with thing = …`; a changed standard message with a strategy whose variants name a param that message's event binds (the param read from the event when the test is written, not assumed); a prologue naming a strategy phrase whose variant holds a marker (no prologue, one warning); `{You}` and a bare verb in a variant; a marker nobody bound in the variant not picked (no line, one warning, and the next turn picks the same variant); `nothing` beside a variant with a marker; `{br}` in a variant.
     - `packages/story-loader/tests/bracket-variants.test.ts`: the unregistered-bracket case is re-read, because the warning now comes from the engine's read at render; its count is taken from a run, not assumed.
     - The signwriter story (`test-stories/signwriter/signwriter.story`): the worked example's `turned, cycling` phrase, spoken `with thing =` on a new thing in the Back Room (the gilt jar is left alone: `scripts/__tests__/brackets-heads.test.ts:78-80` pins its output whole). OB-94 added to `test-stories/signwriter/signwriter.test-set.md`; `node test-stories/signwriter/make-seeded.cjs .` re-run; a case each in `packages/story-loader/tests/brackets-real-path.test.ts` (the span and the words on each look) and `scripts/__tests__/brackets-heads.test.ts` (its own `--exec`, reading the two turns in order, since its `printed` map keys by command).
  7. `./repokit build dungeo`, which rebuilds the bundle and regenerates `packages/sharpee/docs/genai-api/`.
- **Files**: `packages/if-domain/src/template-choice.ts` (new), `packages/if-domain/src/index.ts`, `packages/if-domain/src/prose-phrase.ts`, `packages/lang-en-us/src/parser/parse-phrase-template.ts`, `packages/lang-en-us/src/language-provider.ts`, `packages/lang-en-us/tests/`, `packages/story-loader/src/loader.ts`, `packages/story-loader/src/runtime/phrases.ts`, `packages/story-loader/src/runtime/bind.ts`, `packages/story-loader/src/text.ts`, `packages/story-loader/tests/`, `packages/engine/src/prose-pipeline/phrase-render.ts`, `test-stories/signwriter/`, `scripts/__tests__/brackets-heads.test.ts`, `packages/sharpee/docs/genai-api/`, `docs/work/variant-markers/`
- **Exit state**: The worked example prints the After column on the engine and on the bundle. A strategy phrase's variants are bound as a template choice under `{variants}` on the statement, refusal, prologue, channel, phrasebook and changed-message paths, and the provider builds the `Choice` from them at render; the template parser has no `choice` route; and nowhere is a variant bound with `proseVariant` except the paths Q1 keeps as bound values. A marker nobody bound fails the line with a warning instead of printing its braces. The new and moved tests pass. Integration Reality Statement (rule 13a) produced: OWNED are the compiler, the loader, the template parser and language provider, the engine's prose pipeline and the CLI bundle, each driven with no stub by `packages/story-loader/tests/variant-markers.test.ts` (new), `packages/story-loader/tests/brackets-real-path.test.ts` and `scripts/__tests__/brackets-heads.test.ts`.
- **Demonstration**: `pnpm --filter '@sharpee/lang-en-us' test:ci` passes with the provider's variant cases and with `parse-phrase-template.test.ts`'s ADR-196 §5 cases unchanged; `pnpm --filter '@sharpee/story-loader' test variant-markers`, `pnpm --filter '@sharpee/story-loader' test bracket-variants` and `pnpm --filter '@sharpee/story-loader' test brackets-real-path` pass; after `./repokit build dungeo`, `pnpm test:scripts brackets-heads` passes; and `node dist/cli/sharpee.js --story test-stories/signwriter/signwriter.story --exec "north/examine size pot/examine size pot"` prints "You turn the size pot over." and then "You turn the size pot back." (the thing's name settled when it is written), with no `{` in the output.
- **Demonstrated**: 2026-12-16, session 182a3d, after the last edit (about 06:54 CST) and on the bundle built 06:53. `pnpm --filter '@sharpee/lang-en-us' test:ci` → "Test Files 38 passed (38)", "Tests 590 passed (590)" (12 new in `tests/template-choice.test.ts`; `parse-phrase-template.test.ts`'s ADR-196 §5 cases unchanged, 40 passed). `pnpm --filter '@sharpee/story-loader' test:ci brackets-real-path variant-markers bracket-variants` → "Test Files 3 passed (3)", "Tests 42 passed (42)" (`variant-markers.test.ts` new, 10). `pnpm test:scripts brackets-heads` → "Tests 18 passed (18)". `node dist/cli/sharpee.js --story test-stories/signwriter/signwriter.story --seed 42 --exec "north/examine size pot/examine size pot"` printed "You turn the size pot over." and then "You turn the size pot back.", no `{`; the same story on the 06:04 bundle had printed "You turn {the thing} over." Also green: chord 2056, if-domain 136, engine 897 (7 skipped); story-loader whole was 1712 passed with only its 70 accepted-red failures before the new tests were added, and is run whole again in Phase 2's gate. Departures from the Deliverable: `templateChoiceOf` lives in `packages/story-loader/src/runtime/core.ts`, not in a section, because `runtime-sections.test.ts` lets a section import only the core; the story-action case reaches the slot through a trait's `on` clause, which is the form the compiler requires; `loader.test.ts` needed no change; and seven more story-loader tests that pinned a ready `Choice` were moved to the new shape (`runtime.test.ts`, `opening-block.test.ts`, the three `zoo-surfaces` files) beside the four the plan named. Not run in this phase: the Chromium spec, the Dungeo chain and the turbo gate (Phase 2). [verified: the summary writer's own runs, 2026-12-16 06:56 CST, of every command named here; story-loader whole then 1723 passed, 70 accepted-red]
- **Status**: DONE

### Phase 2: Prose bound as a value, the record, and the floor
- **Tier**: Small (Medium if Q1 is (b))
- **Budget**: 100
- **Domain focus**: the paths with nothing to bind (Q1), the no-strategy form if Q2 is (b), the decision record (Q3), the Chord meaning-change notes, and the regression floor
- **Entry state**: Phase 1 is DONE; Q1 and Q3 are ruled.
- **Deliverable**:
  1. Q1 as ruled. Under (a): `packages/chord/src/analyzer.ts` refuses a marker other than `{br}` in a `present` phrase and in a phrase set into a description, one error on its line, with a fix-it that says nothing binds a marker there; a seeded signwriter copy for it, `test-stories/signwriter/seeded/signwriter-present-marker.story` (new), written by `test-stories/signwriter/make-seeded.cjs`, with OB-93's list extended; a chord test asserting its code and line beside a clean compile (`packages/chord/tests/browser-classes.test.ts` already reads the seeded copies). Under (b): the engine slot-staging change and its real-path test, which this plan's Files line then gains. Under (c): an issue filed, and nothing else.
  2. Q2, if ruled (b): the analyzer refusal of `or` without a strategy, and its test.
  3. The record, as Q3 is ruled: the dated lines on ADR-414, ADR-250 D4.3 and ADR-196 §5, and under (b) a new record under `docs/architecture/adrs/` (DRAFT for David to accept) that they point at; in both cases a dated line on ADR-414's Status line saying 943 is decided and how. `bash ~/.claude/scripts/adr-index.sh` re-run. If the record has open questions, the rule 11a ask follows.
  4. A row in `docs/architecture/chord-grammar-changes.md` (no grammar change; a value marker in a variant is filled in, `{You}` and bare verbs are read in a variant, a `nothing` variant is empty on every path, and the compile errors Q1 and Q2 add, if any) and an unnumbered history paragraph in `packages/chord/src/version.ts` (the number moves only at publish).
  5. The floor: `./repokit build dungeo`; the worked example run on the bundle again for the After column; Dungeo's walkthrough chain, one run; the turbo gate with `--continue`.
- **Files**: `packages/chord/src/analyzer.ts`, `packages/chord/tests/`, `test-stories/signwriter/`, `docs/architecture/adrs/`, `docs/architecture/chord-grammar-changes.md`, `packages/chord/src/version.ts`, `docs/work/variant-markers/`
- **Exit state**: Q1, Q2 and Q3 are carried out as ruled. Every in-repo story still compiles as before (the census found nothing Q1 or Q2 refuses). The record says what Phase 1 built. Dungeo's chain passes at the pinned seed; the gate's only failure is story-loader's accepted-red pair (70 failures in `packages/story-loader/tests/docs-adr-327-spelling.test.ts` and `packages/story-loader/tests/docs-adr-362-folds-load.test.ts`).
- **Demonstration**: under Q1 (a), `pnpm --filter '@sharpee/chord' test browser-classes` passes with the new seeded copy failing on its one line; `node dist/cli/sharpee.js --test --chain stories/dungeo/walkthroughs/wt-*.transcript` passes in one run; `pnpm exec turbo run test:ci --continue --output-logs=none` closes with story-loader as its only failed task, and `pnpm --filter '@sharpee/story-loader' test:ci` shows its failures only in the two accepted-red files.
- **Demonstrated**: 2026-12-16, session 182a3d, after the last source edit (about 07:09 CST) and on the bundle built about 07:10 [reported by session, unverified]. Q1 (a): `pnpm --filter '@sharpee/chord' test:ci browser-classes` → "Tests 50 passed (50)", with `seeded/signwriter-present-marker.story` and `seeded/signwriter-description-marker.story` each failing on their one changed line with `analysis.marker-unbindable` (two copies, one for each place, where the plan named one); the bundle refuses the first with "209:49 [analysis.marker-unbindable] `{the price list}` cannot be filled in: nothing binds a marker in a `present` phrase. Write the words out." Q2 (a) was built in Phase 1. Q3 (a): dated lines on ADR-414 (D1 and the Status line), ADR-250 D4.3 and ADR-196 §5; `adr-index.sh` re-run, `INDEX.md` unchanged. The floor: `node dist/cli/sharpee.js --test --chain --story stories/dungeo stories/dungeo/walkthroughs/wt-*.transcript` → "Total: 949 tests in 17 transcripts", "949 passed", one run; `pnpm exec turbo run test:ci --continue --output-logs=errors-only` → "Tasks: 73 successful, 74 total", "Failed: @sharpee/story-loader#test:ci", story-loader "Tests 70 failed | 1723 passed | 1 skipped (1794)" with no failure outside `docs-adr-327-spelling` and `docs-adr-362-folds-load`; chord whole 2056 passed before the new tests (it is in the gate after them); `pnpm --filter '@sharpee/platform-browser' test:visual` → "26 passed"; `pnpm test:scripts` → "2 failed | 192 passed (194)", the two failures being issue 851's wall-clock line ("0.3s" against "0.2s") in `narrative-holds` and `narrative-playing-through`; the signwriter story on the bundle printed "You turn the size pot over." and "You turn the size pot back." One error is reported per text, at its first marker, naming every marker in it, so a line with three markers gives one error. A bare lowercase marker in those places keeps the `analysis.unbound-marker` error it already had.
- **Status**: DONE

## Out of scope, with the reason
- **The stdlib description-snippet path** (`packages/stdlib/src/actions/standard/looking/snippet-resolver.ts`): a description renders with no bindings, so a marker in a phrase set into a description has nothing to bind from; Q1 (a) is how that is said, at compile time. Its variants, `{br}` and `nothing` are already handled loader-side (`packages/story-loader/src/build/snippets.ts:95`).
- **`detail` phrases**: one gated text, held on a trait as plain text and staged as prose (`packages/engine/src/prose-pipeline/phrase-render.ts:156-167`); no variants, so not 943. A marker there prints its braces today; Q1 (a) could be widened to it if David wants.
- **Checking at compile time that each marker in a phrase is bound by every `phrase` statement that names it**: a larger question than 943, and not what the direction asked for.
- **Docs**: the manual and the website wait (issue 944).
- **Open issues in the same loader functions, left as they are** (named at plan review): 769 (a `while` gate on `define phrase` is ignored by a `phrase` statement) and 941 (a phrasebook entry in a story's own book cannot be `verbatim`). The one derivation Phase 1 writes keeps the `verbatim` branch `derivePhraseTemplate` has today and adds no gate handling.
