# ADR-415: The compiler reports where each phrase is written and used, and Chord Ava edits phrases from that

**Planning**: OPEN

**Summary**: The Story IR's phrase table says, for every phrase the author named, where its name and each of its texts are written and in which of Chord's three written forms, and lists every place the name is used with the span of the name itself. The missing-phrase error is sited on the name, not the line. Chord Ava reads these through the generated protocol types and nothing else: it draws phrase names as pills, counts uses, and changes the source for the author (add, edit, rename everywhere, refuse a taken name) from a Phrases grid that is a seventh work tab and also a modal. Because the IR comes only from a clean check, what the IDE knows about phrases is as old as the last clean check. A plan that changes the phrase table in the IR, the span of a phrase error, the work tabs, or how the IDE writes Chord source for the author bears on this record.

**Status**: **DRAFT** (2026-12-16, session 69b6de). Written at David's "a" to: "Approve the `packages/chord` change with the uses in the Story IR, and I write the ADR before any code." The rulings quoted below are his, from issue 932; the wording of this record and the field names in D1 are Claude's. Four open questions remain. Not reviewed.

**Date**: 2026-12-16

**Kind**: technical

**Scope**: packages/chord, tools/repokit/src/commands, tools/ide/PaneHost, tools/ide/PaneHost.Tests, tools/ide/SharpeeIDE/Generated, test-stories

## Parent

- **Issue 932** holds David's rulings of 2026-12-15 and 2026-12-16, each a dated comment. The plan is `docs/work/chord-ava-phrase-pills/plan.md`; its decisions D-1 and D-2 are answered by this record, and D-7, D-8, D-9 and D-19 are this record's open questions.
- **ADR-411 D2** (the work tabs are six). It stands with one change: Phrases is a seventh (D5 here). Whoever flips this record from DRAFT to ACCEPTED adds a dated line under ADR-411 D2 in the same change. ADR-411 is not replaced, so its `**Planning**` line does not change.
- **ADR-411 D1** (the source is always in view). It stands and binds D5 and D6 here.
- **ADR-352** (protocol types are generated from a projection that is proved to narrow the real IR). It stands; D3 here goes through it.
- **ADR-258** (the IDE reads the Story IR from `compose --json`, and only a clean compile carries one). It stands; D4 here is its cost for this feature.
- **ADR-210** (Chord's grammar grows only by owner-approved entries). Nothing here adds grammar.
- **ADR-358** (DRAFT; D4: the compiler is the only source of what may come next at the caret). Open question 4 is where this record meets it.
- **Shortcut keys.** None is chosen here. David ruled ENTER and SHIFT-ENTER for text written in place (2026-12-15) and that the modal opens "by a shortcut key combo" (2026-12-16); which keys, and every other binding, belong to the one accessibility record tracked by issue 897.

## Context

Issue 932 asks that every phrase name in Chord Ava be a pill that shows or jumps to its text, that a new phrase can be written where it is used, and (David, 2026-12-16) that a grid lists every phrase with a count of its uses and renames a phrase everywhere.

Read on 2026-12-16:

- The Story IR holds each phrase's strategy, texts and one span (`packages/chord/src/ir.ts:1423`, `IRPhrase`). A text carries no span (`ir.ts:1451`, `IRPhraseVariant`). The table holds no list of uses (`ir.ts:1404`, `IRPhrases`).
- The analyzer checks each name it meets and keeps nothing: `requirePhrase` returns as soon as the name is found (`packages/chord/src/analyzer.ts:8963`).
- That check is handed the whole statement's span, not the name's: `this.requirePhrase(stmt.phraseKey, stmt.span, scope.owner)` (`analyzer.ts:6291`), and the same for an action's refusals and musts (`analyzer.ts:3478`, `3501`). So `analysis.missing-phrase` underlines the line.
- A phrase is written in three forms: an entry in a `define phrases` block (`analyzer.ts:4651`, `collectPhrasesBlock`), its own `define phrase` block (`analyzer.ts:4661`, `collectPhraseDecl`), and a `phrase <name>` line with its text indented under it, which inside a thing's clause is registered as `<thing>.<name>` (`analyzer.ts:4194`, `collectInlineTexts`).
- The compiler also registers phrases the author never named: a description, a changed standard message, a manner text (`analyzer.ts:4001`, `4094`, `4158`).
- The IDE's projection of the IR keeps a phrase's name and span and nothing else: "Phrase bodies (strategies, variants) are deliberately not projected" (`tools/repokit/src/commands/protocol-projection.ts:163`).
- The IDE gets an IR only from a clean compile: `ComposeCheck.Result.Ir` is "null when it failed or printed none" (`tools/ide/PaneHost/Shell/ComposeCheck.cs:28`).
- A span names its file when that is not the main file (`packages/chord/src/span.ts:21`).

So the IDE cannot today find one use of a phrase, cannot tell one text of a phrase from the next, and cannot tell which written form a phrase is in. Finding uses in the IDE by reading Chord text itself would be a second reader of the language beside the compiler.

David's rulings this record rests on, all on issue 932:

- 2026-12-15: "keys are just text, but if the user changes it, the corresponding blocks also change".
- 2026-12-15: "refuse the rename if the key already exists".
- 2026-12-16: "way 3 is good - and I think offering a phrase editor right pane that's basically a two column grid would be nice OR as a modal".
- 2026-12-16: "both look good, but some authors may want to use one of them all the time and should be allowed to enter the Name and Text".
- 2026-12-16: "the modal would be a shortcut key combo and the tab is just there".
- 2026-12-16: "rename - ugh - the grid editor should show a count in a first column...renames would auto change all instances".
- 2026-12-16: "the grid editor needs to show multiple texts with the cycle/random elements when appropriate".
- 2026-12-16, on this record: "a" (the uses travel in the Story IR; this record is written before any code).

## Decision

### D1 — The phrase table says where each phrase is written and where it is used

All of it is added to the Story IR; no field is renamed or removed, and no grammar changes.

```ts
export interface IRPhrase {
  // …every field it has today, unchanged…
  /** The span of the name where the phrase is written. Present only on a phrase the author named. */
  nameSpan?: Span;
  /**
   * How the author wrote it: an entry in a `define phrases` block, its own
   * `define phrase` block, or a `phrase <name>` line with its text under it.
   * Present only on a phrase the author named.
   */
  written?: 'entry' | 'block' | 'inline';
}

export interface IRPhraseVariant {
  // …text and markers, unchanged…
  /** The span of this text where it is written. Present whenever `written` is. */
  span?: Span;
}

export interface IRPhrases {
  // …defaultLocale and locales, unchanged…
  /** Every place a phrase's name is used, in source order. */
  uses: IRPhraseUse[];
}

export interface IRPhraseUse {
  /** The name as the author wrote it. */
  name: string;
  /** The key in the default locale's table it resolved to; absent when only a phrasebook supplies the name. */
  phrase?: string;
  /** The span of the name itself, never the line's. */
  span: Span;
  /** Where the name stands: as a word on a Chord line, or as a `{name}` marker inside prose. */
  in: 'line' | 'marker';
}
```

- A phrasebook entry (`IRPhrasebook.entries`) is an `IRPhrase` and carries `nameSpan`, `written` and its texts' spans the same way.
- A phrase the compiler registered for itself (a description, a changed standard message, a manner text) carries none of the new fields. That absence is how a reader tells an author's phrase from the compiler's.
- A `phrase <name>` line with its text under it is both where that phrase is written and a use of it: its name span is the phrase's `nameSpan` and is also in `uses`.
- A use is recorded at every site where the compiler checks a phrase name today, on a line or as a marker, and at no other. `in` has two values because that is all a reader needs so far; a finer split is not carried until something reads it.

From `test-stories/signwriter/signwriter.story` as it stands:

```chord
define phrases en-US
  need-brush:                                    (line 45)
    …
define phrase window-light, cycling              (line 56)
  The window is [em:bright].
or
  The window is [strong:brighter].
end phrase
…
  wall. {window-light}                           (line 81, in a room's description)
…
    phrase door-note                             (line 152)
…
    the player must hold the brush: need-brush   (line 180)
```

the table would carry (spans as line:column to line:column, the end column just past the last character):

```
need-brush     written: entry   nameSpan 45:3–45:13
window-light   written: block   nameSpan 56:15–56:27
                 text 1 span 57:3–57:29    text 2 span 59:3–59:35
uses:
  { name: window-light, phrase: window-light, in: marker, span 81:10–81:22 }
  { name: door-note,    phrase: door-note,    in: line,   span 152:12–152:21 }
  { name: need-brush,   phrase: need-brush,   in: line,   span 180:38–180:48 }
```

### D2 — A missing phrase is underlined at its name

`analysis.missing-phrase` and `analysis.phrasebook-partial-coverage` are sited on the name's span. The parser keeps the span of each phrase name it reads, which is what D1's `uses` needs as well, so the two are one change.

Every test that pins the old span is listed in a census, and the census is reviewed before any of them is re-recorded. A line that moves for any other reason is a regression and stops for a ruling.

### D3 — The IDE reads it through the generated protocol types and has no reader of its own

The projection (`tools/repokit/src/commands/protocol-projection.ts`) gains each phrase's strategy word, verbatim mark, texts with their spans, `nameSpan`, `written`, and the table's `uses`. Its sentence "Phrase bodies … are deliberately not projected" is removed. `repokit protocol` regenerates both committed targets (ADR-352).

Chord Ava finds a phrase name in the source only from these spans. It holds no pattern, table or parser of its own that says where a phrase name may stand.

### D4 — The uses travel in the Story IR

David, 2026-12-16: "a". The alternative, carrying them on the compose output beside the errors so they are current at every check, was not chosen; it would have brought `packages/devkit` and `packages/ide-protocol` into the change.

The cost, accepted: the IR comes only from a clean check, so while the story has any error the IDE's pills, counts and grid are those of the last clean check. Two things follow that are Claude's proposals, not David's rulings: Chord Ava keeps each reported span as an anchor in the editor's document so a pill moves with its name as the author types; and it does not offer a rename while the story has an error, because it could not be sure it had every use.

### D5 — Phrases is a seventh work tab, and the same grid opens as a modal

- The grid's columns are the count of uses, Name, Text. An author may write every phrase there and types both the Name and the Text.
- The tab is always there. The modal is the same control and opens over the right column; until issue 897 gives it a key it opens from a menu item.
- Neither opens in the editor's place (ADR-411 D1).
- A phrase with several texts lists each of them under a control that names its strategy in Chord's own word.
- Writing a phrase where it is used (a card under the line) is kept beside the grid; neither replaces the other.

### D6 — Chord Ava writes phrase source for the author, as computed edits

- Every change the grid or the card makes is computed as a list of source edits from D1's spans and applied by the window as one undo step. This is the way the World tab already changes source (`tools/ide/PaneHost/Shell/WorldSourceEdit.cs`).
- A rename changes the name where it is written and at every use. A rename to a name that exists is refused and nothing changes.
- A phrase's name is ordinary text in the editor. A pill is how the name is drawn, not a locked token.
- The IDE writes Chord, so it can write Chord the compiler refuses. Every kind of edit therefore has a test that composes the edited story with the real compiler and reads the result back from the IR (see Test requirements). An edit kind with no such test is not built.

### D7 — What this record does not decide

How a pill, the card and the grid look and behave beyond D5 and D6 is ruled phase by phase in the plan and recorded on issue 932: which names are pills, what a click does, where a new `define phrases` section or a moved-out `define phrase` block is written, the rule for a name made from the text, `first-time` and a third text, what SHIFT-ENTER writes. A ruling there that turns out to constrain later work gets a dated line here.

## Acceptance criteria

1. Composing a story with phrases in all three written forms prints an IR in which each author-named phrase has `nameSpan` and `written`, each of its texts has a span, and a phrase the compiler registered has none of them.
2. For every site where the compiler checks a phrase name, `uses` holds one record whose span covers exactly the name.
3. A story that names an undefined phrase reports `analysis.missing-phrase` with a span that covers exactly that name.
4. A name used in the main file and written in an imported fragment, and the other way round, are both reported, each span naming its file.
5. `repokit protocol --check` reports both generated targets fresh, and the projection's compile-time proof still holds.
6. In Chord Ava, a rename made in the grid changes the definition and every reported use in one undo step, the story composes clean afterwards, and the count is unchanged; a rename to a taken name changes nothing.
7. The source editor is visible with the Phrases tab selected and with the modal open.

## Test requirements

- `packages/chord/tests/phrase-uses.test.ts` (new) compiles the test story `test-stories/stationer` through the real compiler and asserts criteria 1 to 4 by file, line and column.
- `tools/repokit/src/commands/protocol.test.ts` pins the new fields.
- The census for D2 lists each test whose expected span moved, with the old and new span.
- `tools/ide/PaneHost.Tests` composes the stationer story with the in-repo CLI, not a stand-in, for every assertion about rows, counts and edits. Each edit kind in D6 has a test that applies the computed edit, composes the result with the real compiler, and asserts on the IR it returns.
- No test reads a real story; the stationer story follows `test-stories/README.md` and cites no decision record.

## Consequences

- The Story IR grows for every story, by one record per use and three small fields per phrase. Nothing at run time reads them: `packages/story-loader` is not changed.
- Any new place in Chord where a phrase name may stand must record a use, or the IDE will not see it and a rename will miss it. The site that checks the name is the site that records it, so the two cannot drift.
- What the IDE knows about phrases is as old as the last clean check (D4). Moving the uses onto the compose output later would be a new decision with its own record.
- The IDE now holds code that writes Chord. It is held to the compiler by tests (D6), not by sharing the grammar. A change to how phrases are written in Chord must run the IDE's phrase tests as well as the compiler's.
- `tools/ide/SharpeeIDE/Generated/SharpeeProtocol.swift` is regenerated because the generator writes both targets. The Swift head is retired and nothing there reads the new fields.
- The work tabs are seven. The two route tests that pin six are changed with the tab.

## Open Questions

1. **What counts as a use, and so what the count shows.** A line that names the phrase and a `{name}` marker are uses. Is a thing's own text under the name (a `phrase <name>` line with its text, registered as `<thing>.<name>`) counted? Is a phrasebook entry under the name counted? (Plan D-7.)
2. **How far a rename reaches.** Does it rename a thing's own text under the name and a phrasebook entry under the name? Does it change imported `.chord` fragments, and if so is a fragment it changed saved at once, given that the check reads fragments from disk and would not see an unsaved one? (Plan D-8.)
3. **A name changed in the source itself.** David, 2026-12-15: "if the user changes it, the corresponding blocks also change". Claude's reading on 2026-12-16, not ruled: only the grid renames, and changing a name on a line that uses it points that line at another phrase. Which holds? If an edit where the phrase is written carries through, is it as typed or when the caret leaves the name? (Plan D-9.)
4. **How the editor knows a phrase name goes at the caret**, for the type-ahead. ADR-358 D4 (DRAFT) says the compiler is the only source of that. Either its completion entry point is built, a further `packages/chord` change, or the list opens from what the check already reports (a word the compiler names as a missing phrase, or a reported use), which appears only after the check's pause. (Plan D-19.)

## Session

69b6de, 2026-12-16. `docs/context/session-20261216-1232-main.md`.
