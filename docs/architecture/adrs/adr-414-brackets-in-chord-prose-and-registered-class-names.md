# ADR-414: Chord prose reads brackets, and a story registers its own class names

**Planning**: IMPLEMENTED

**Summary**: A bracket decoration (`[em:word]`, `[center:line]`, `[br]`, every name the platform styles) is read wherever an author writes prose in a Chord story, chapter cards included, and not in a `verbatim` phrase or a name. Bracket names are registered: the platform's vocabulary is the default list, a story adds its own in a `define browser classes … end classes` block (or, for a TypeScript story, when it is set up), a bracket with an unregistered name is a compile error in Chord and is printed as typed at run time, and no story may register a name beginning `sharpee-`. One bracket reader, in `@sharpee/text-blocks`, serves every path. The command line prints words only, starting a new line for `[br]`, `center`, `right` and `indent` and leaving a blank line for `[p]`. A plan that changes how prose is parsed for styling, which names a bracket may carry, what the text surfaces print for a styled run, or what the chapter channel carries bears on this record.

**Status**: **ACCEPTED** (2026-12-16, session cf425d, at David's "yes, mark ADR-414 accepted", after he was shown the review's findings and a list of the fixes made for them; he did not say he had read the whole record). Drafted the same night from David's rulings of that night in `docs/work/chord-brackets/plan-20261216-chord-brackets.md` (Rulings: Q1 to Q7 and their follow-ups), after he was shown the full example (`docs/work/chord-brackets/example/signwriter-draft.story`, and a page of it beside what the player would read). The rulings are his; the wording of this record is Claude's. Its four open questions were put to David one at a time the same night and each answer is folded into D1 or D3 in his words; none remains. `adr-review` was then run once (8 of 20, NEEDS WORK: gaps in the record's wording, three citations, no tests or acceptance criteria, and one reading of his words, D4's run-time rules, which he then ruled: "same rules at run time"); every finding was fixed in the record afterwards, and the review was not run a second time. The four dated lines its Parent calls for were added to ADR-174, ADR-183, ADR-200 and ADR-330 in the same change as this flip. **Built 2026-12-16 (session 22cf2e)** by Phases 2 and 3 of the plan (`docs/work/chord-brackets/`, archived when Phase 3 closed): D1 to D9 are in force, D10's minor waits for the next publish, and D11's docs are held under issue 944. Three things the build turned up that this record does not decide: a value marker in a variant of a phrase with a strategy was unread (issue 943; decided and built 2026-12-16, session 182a3d: a variant is a template, see the line added to D1); the header's `authors:` and `testers:` lines were read for brackets by the banner and not checked by the compiler (issue 945; ruled 2026-12-16, session 182a3d: a credit line is plain text and is not read, see D1); and a block layout wrapped around a phrase set into a description is drawn as separate spans, because a world-chosen run closes the span it sits in.

**Date**: 2026-12-16

**Kind**: technical

**Scope**: packages/text-blocks, packages/if-domain/src, packages/engine/src/prose-pipeline, packages/engine/src/install, packages/lang-en-us/src/parser, packages/story-loader/src, packages/chord, packages/bootstrap/src, packages/channel-service/src/utils, packages/transcript-tester/src/channel-assert.ts, packages/extensions/chapters/src, packages/platform-browser/src/channels, packages/platform-browser/styles/decorations.css, docs/architecture/chord-grammar-changes.md

## Parent

- **Who adds the dated lines.** Whoever flips this record from DRAFT to ACCEPTED adds, in the same change, each dated line named below to ADR-174, ADR-183, ADR-200 and ADR-330. None of the four is replaced whole, so none of their `**Planning**` lines changes.
- **ADR-174** (one decoration mechanism, a span with one class). It stands, with three changes, each a dated line there:
  - Its rule that a name outside the platform's list is an author class (its resolver: "Otherwise → returns '{name}' verbatim (author class)") is replaced by D2 and D4: a name is a class only if it is registered.
  - "The closed enumeration lives in `@sharpee/engine/src/prose-pipeline/`" is replaced by D8: the reader and the list move to `@sharpee/text-blocks`.
  - Its one exception to the reserved prefix (a story extending a platform family with its own `.sharpee-` rule) is closed by D5.
- **ADR-183** (layout brackets, the two voids, a value). It stands, "no `[pre]`" included. Two dated lines: its forgiving rule "Unknown name → literal (unchanged)" was never true of the code (the resolver made any unknown name a class) and is true again under D4; and its example of a client with no stylesheet centring a run is not built (D7).
- **ADR-200** (`{verbatim:x}` is opaque). It stands for every bound value but one kind: a description is prose, and is read for brackets before it is bound (D1). A dated line.
- **ADR-330 D4** (a chapter's title and description travel as data on their own channel). The channel's value changes from strings to styled text (D9). A dated line; this record is where that change to what the page receives is decided.
- **ADR-413**. It stands. `sharpee-verbatim` stays a class only the loader puts on; D5 is what now keeps it out of brackets.
- **ADR-210 and ADR-361** (Chord's grammar grows only by owner-approved entries). D3 is such an entry, approved by David's words quoted there.
- **ADR-257** (the language version). D10.

## Context

Issue 927: Chord prose had no italic, bold or centred text. The platform has had a bracket form for all of these since ADR-174 and ADR-183, but the engine reads brackets only in text an event carries inline (`createBlock`, `packages/engine/src/prose-pipeline/assemble.ts`). Every Chord phrase and description goes through the phrase template parser (`packages/lang-en-us/src/parser/parse-phrase-template.ts`) or is bound to a template as a value, and neither reads brackets.

Seen on 2026-12-16 at 03:05 CST, on the bundle built at 01:00 that day: `node dist/cli/sharpee.js --story docs/work/chord-brackets/example/signwriter-draft.story --exec "read sign"`. The header's description, written `A shop of [em:painted] words.`, printed as "A shop of painted words." The prologue printed `The shop has been shut a week.[br]The paint has not dried.` and `[center:[strong:OPEN TODAY]]`; the `first time` text printed `[strong:Tuesday]`; a `present` phrase printed `[npc:Mrs Aldous]` and `[em:twice]`; and the phrase the command reads printed `[center:THE SIGNWRITER][right:est. 1887]…` in full. So a bracket is converted in the title block and printed as typed everywhere else.

David, 2026-12-16, shown a phrase whose `[em:emphasis]` and `[center:a centred line]` came out with their brackets: "the player reads should display converted brackets, no?" Asked whether brackets should be Chord's form for emphasis and layout: "all the bracketed options should work".

## Decision

### D1 — Brackets are read wherever an author writes prose

David, on where: "everywhere, with chapter cards in this plan".

- Read: a phrase in either declaration form, each variant of a phrase with a strategy, a phrasebook entry, a changed standard message, a refusal, a thing's `present`, `detail` and other own phrases, a sound's `heard:` lines, the header's prologue in both forms, a room's and a thing's description, `first time` text, a phrase set into a description, and a chapter's title and description.
- Already read before this record, and unchanged: the header's title and description, and a room's heading.
- Not read: the text of a phrase declared `verbatim`, and the names of rooms, things and people. David, 2026-12-16, asked "Do brackets stay unread in a `verbatim` phrase's text and in the names of rooms, things and people?": "a" (yes, both). A `verbatim` phrase prints exactly what was written, so it is the one place a bracket with a colon is printed with no backslash, and the compiler checks no bracket inside one. A name is not prose: a bracket in a `create` line styles nothing.
- Not read either, added 2026-12-16 (session 182a3d, issue 945): the header's `authors:` and `testers:` lines. David, asked whether a credit line is a name or prose: "plain text - no brackets in authors: and testers:" (a credit line is free-form text, and "might be something like 'the mighty three'"). So the title block prints its credit lines as typed, the compiler checks no bracket in them, and with a `verbatim` phrase they are the places a bracket with a colon is printed with no backslash. This changes what the title block did: it read a bracket in the byline before (`packages/engine/src/prose-pipeline/handlers/banner.ts`). The same holds for a TypeScript story's `credits` lines, which the title block prints in the same place.
- A bracket may hold a value marker (`[strong:{the thing}]`), and brackets nest.
- Added 2026-12-16 (session 182a3d, issue 943): a variant of a phrase with a strategy is a template, not a bound value. Its markers are filled in as a one-text phrase's are, and its brackets are read at the same moment, by the language provider, which builds the choice from the variants' texts before the template parser runs (ADR-196 §5 stands: a producer builds the choice). David, shown one story with what each option prints, ruled "a a a": a marker other than `{br}` in a `present` phrase or in a phrase set into a description is a compile error, since nothing binds one there; a phrase with `or` and no strategy cycles everywhere; and this is recorded by dated lines, not a new record. A `present` phrase's text and a phrase set into a description stay prose bound as a value, read for brackets only.
- `\[`, `\]` and `\\` print the character. A bracket with no colon that is not `[br]` or `[p]` was never a decoration and stays as typed.

### D2 — A bracket's name must be registered

David: "can we register class names instead? We set the default list of class names, then the author can add others. If a bracket has an unverified name, it errors."

- The platform's vocabulary is the default list.
- A story adds names of its own (D3, D4) and styles them in its own stylesheet.
- In Chord, a bracket whose name is in neither list is a compile error with its line. So is prose such as "[Aside: closed Mondays]"; an author who wants it printed writes `\[Aside: closed Mondays\]`.

### D3 — A Chord story registers names in a `define browser classes` block

David: "define browser classes/end define with class names indented in between", and then, asked about the closing line: "end classes to match the others".

```chord
define browser classes
  gilt
  chalk-hand
end classes
```

A top-level block, one name to a line.

- **A name is lowercase letters, digits and hyphens, starting with a letter** (`gilt`, `chalk-hand`, `note-2`), the shape every platform name has. David, 2026-12-16: "a", against the option that also allowed capitals and underscores. Any other spelling in the block is a compile error.
- **A name the platform already has, and a name written twice, are compile errors.** David, 2026-12-16: "both are compile errors". Listing `em` is refused as already a platform name (a story restyles a platform name in its stylesheet, with no listing), and a repeat is refused with the line of the first.
- **A story has one block.** David, 2026-12-16: "one block only". A second `define browser classes` is a compile error naming the first, so the whole list sits in one place, as `define chapters` does.

### D4 — The same registry at run time

David: "the same registry at run time".

- **The list's route for a Chord story.** The compiler checks the block (D3) and writes its names into the compiled story. The story loader reads them from there and puts them on the story's config. The engine gives the config's list to the bracket reader on every call. Nothing else holds a copy.
- **A TypeScript story** lists its names on the same field of its config.
- **The same rules at run time.** David, 2026-12-16, asked whether a TypeScript story's registration follows the Chord block's rules: "same rules at run time". A name that is not lowercase letters, digits and hyphens starting with a letter, a name the platform already has, a name listed twice, and a name beginning `sharpee-` (D5) each stop the story from loading, with an error naming the name. The check is one function, the one the compiler uses.
- At run time a bracket with an unregistered name is printed as typed, with a warning in the log. A turn in play cannot be failed the way a compile can.
- The list is not saved state. A restored game gets it from the story, as a new game does. The compiled story gains one field; a compiled story without it registers no names.

### D5 — The `sharpee-` prefix belongs to the platform

David: "no, the prefix belongs to the platform".

- No story may register a name beginning `sharpee-`: a compile error in `define browser classes`, and a refusal at run-time registration.
- Nobody registers such a name, so `[sharpee-verbatim:…]` and its like are unregistered brackets under D2 and D4. Issue 942 closes on this.

### D6 — `[br]` and `[p]` work beside `{br}` and the blank line

From David's "all the bracketed options should work"; he was told it was being read that way and did not object. `{br}` and the blank line keep their meaning.

### D7 — The command line prints words only

David, on what the command line prints for styled text: "a" (words only), and on block layout there: "a" (a new line for each).

- Every class reads as its words. No padding, centring, colour or marks such as `*word*`.
- `[br]`, `center`, `right` and `indent` each start a new line. `[p]` leaves a blank line.
- The transcript tester's and the test trees' claims read the same text.

### D8 — One bracket reader, in `@sharpee/text-blocks`

David: "a", to the option that put the reader and the default list in `@sharpee/text-blocks`, beside `IDecoration`.

- The engine's inline path, the template parser, the places prose is bound as a value, and the Chord compiler all call it. The reader is given the story's registered names.
- The text surfaces take the names that start a line or leave a gap (D7) from the same list.

### D9 — A chapter card carries styled text

On the chapter channel, `title` and `description` each change from a string to a list of text content: plain strings and decorations, the `TextContent[]` a prose entry's `content` holds. The chapter's `name` and `ordinal` do not change. The browser's chapter renderer draws both with the function prose uses for its content.

**Corrected 2026-12-16, after acceptance.** This decision first ended "and the text surfaces print them by D7", and AC-6 said the card is "printed as words on the command line". Both were Claude's error: the command line prints no chapter card today (the signwriter story's run and quay's command-line recording show none; the card is drawn by the browser, and a test reaches it as a claim on the chapter channel). David, asked how to correct the record: "the command line keeps printing no chapter card". So nothing about the command line changes here. A claim on the channel's `title` or `description` reads the words, by D7's rule for a styled run.

### D10 — The next publish carries a minor

David: "yes, the next publish carries a minor". Nothing moves when this lands. `define browser classes` changes the grammar (`packages/chord/chord.ebnf`), whose pin is recorded again, and takes its own row in `docs/architecture/chord-grammar-changes.md` beside the row for prose reading brackets.

*Given 2026-12-18 (David, session 249ce0: "chord 4.4.0 with 5.8.2").* The next publish was Sharpee 5.8.2, and Chord moved to 4.4.0 with it. The EBNF pin hash did not move; `packages/chord/src/version.ts` and `docs/architecture/chord-grammar-changes.md` carry the entry. Chord Ava 3.1.0 was built before the cut, so it carries the block under the number 4.3.0.

### D11 — Docs wait

David: "the hold stands, file the docs issue". No manual, guide or website file changes with this work.

## Acceptance criteria

Each is shown on the signwriter test story (`test-stories/signwriter/`, written for this work), never on a real story.

- **AC-1.** In every place D1 lists as read, a bracket with a platform name reaches the prose channels as a decoration with the class `sharpee-<name>`, and the words inside it are printed without the brackets. In a `verbatim` phrase the same bracket is printed as typed.
- **AC-2.** A name listed in `define browser classes` reaches the page as a span with that bare class. A value (`[center=50:…]`) reaches it as `data-value`.
- **AC-3.** Each of these fails the compile with its line: a bracket with an unregistered name; a name in the block that is not lowercase letters, digits and hyphens starting with a letter; a platform name in the block; a name listed twice; a name beginning `sharpee-`; a second block.
- **AC-4.** A TypeScript story's config listing a name that breaks a rule of D3 or D5 stops the load with an error naming it. A bracket with an unregistered name in a running game prints as typed and logs one warning.
- **AC-5.** On the command line, `[br]`, `center`, `right` and `indent` each start a new line, `[p]` leaves a blank line, and every other class prints as its words. A transcript claim and a test tree's claim read the same text.
- **AC-6.** A chapter's title and description written with brackets are drawn styled in a browser, and a test's claim on the chapter channel reads their words without the brackets. The command line prints no chapter card, as before (corrected 2026-12-16; see D9).
- **AC-7.** The header's title and description and a room's heading, which were read before, give the same decorations as before for every platform name.
- **AC-8.** Dungeo's walkthrough chain passes at the pinned seed, and the census shows no platform or Dungeo line whose text moved except those shown to David first.

## Test requirements

- **Real path, engine.** The signwriter story compiled by the real compiler, loaded by the real loader and run on a real engine; assertions on the prose channels' entries (AC-1, AC-2, AC-6).
- **Real path, heads.** The command-line bundle spawned on the story; assertions on what it prints (AC-5), and that it prints no chapter card (AC-6).
- **Real path, browser.** A page built by the author tool and loaded in Chromium; computed style read for an emphasis, a centred block, a value, a void and a story's own class, with one case that removes the stylesheet's rules and must fail.
- **Rejection.** One compiler test for each refusal in AC-3, asserting the diagnostic's code and line, and a clean story beside them. One loader test for each refusal in AC-4, and one for the run-time warning.
- **The reader.** Its existing tests move with it; added cases for an unregistered name, a registered one, and a `sharpee-` name.
- **The floor.** AC-7 by the inline path's existing tests passing unchanged; AC-8 by one chain run and the census script.

## Consequences

- A story whose prose holds a bracket with a colon stops compiling until the name is registered or the bracket is escaped. No story in this repository has one (first census, 2026-12-16); the exact census is in the plan.
- A TypeScript story that used an unregistered name as a class must register it. Dungeo has one line with a bracket and a colon, a debug listing built in `stories/dungeo/src/actions/gdt/commands/dx.ts:75` (`[via: <name>]`). `via` is registered by nobody, so under D4 it prints as typed. **Checked 2026-12-16 03:43 CST, after acceptance:** the line is handed to the template `{verbatim:output}` as a param, so it is a bound value that D1 leaves unread, and `node dist/cli/sharpee.js --story stories/dungeo --exec "north/east/gdt/dx"` prints `[via: window]` today. Its text does not move. The exact census the same hour found no platform message (967), no Dungeo message (486), no string in Dungeo's world (9,133) and, among 1,220 tracked Chord files, none but this work's own example story, holding a bracket this record would change.
- `@sharpee/text-blocks` is no longer interfaces only: it holds the reader and the default list. Its header and the line for it in `docs/core-concepts/README.md` are corrected.
- The Chord compiler gains `@sharpee/text-blocks` as a dependency.
- A claim in a test reads a void and a block layout as a line break, where before it read nothing.
- A reader of the chapter channel may no longer take its title and description as strings.
- Nothing checks that a story's stylesheet has a rule for each name it registers. An unstyled registered name is drawn as plain text.
- Whatever a later record adds to the platform's vocabulary reaches Chord with no Chord work.

## Session

Written 2026-12-16, session cf425d, in Phase 1 of `docs/work/chord-brackets/plan-20261216-chord-brackets.md`, the night issue 927's direction was ruled.
