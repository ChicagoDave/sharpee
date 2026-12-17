# ADR-415: The compiler reports where each phrase is written and used, and Chord Ava edits phrases from that

**Planning**: OPEN

**Summary**: The Story IR's phrase table says, for every phrase the author named, where its name and each of its texts are written and in which of Chord's four written forms, and lists every place the name is used with the span of the name itself. The missing-phrase error is sited on the name, not the line, a `{name}` marker's three errors are sited on the marker, and the missing-phrase error is newly raised at the places a phrase name was written unchecked (a rank's and a hunger band's `says`, a channel's `return phrase`, alone or as a record's member). Chord Ava reads these through the generated protocol types and nothing else: it draws phrase names as pills, counts uses, and changes the source for the author (add, edit, rename everywhere, refuse a taken name) from a Phrases grid that is a seventh work tab and also a modal. Each such change is a transaction under ADR-416: it saves nothing and its undo takes all of it back; a rename also rewrites the story's test claims through the Testing page. Because the IR comes only from a clean check, what the IDE knows about phrases is as old as the last clean check. `packages/world-index` drops its own walk for phrase references and reads the compiler's uses, and `packages/story-loader` stops scanning descriptions for `{name}` markers and splices the marker uses the compiler reports, so there is one reader. The compiler also gains an entry point that says whether a phrase name may stand at the caret, reached through a completion service in the editor bridge: the first part of ADR-358 D4 to be built. A plan that changes the phrase table in the IR, the span of a phrase error, the work tabs, how the IDE writes Chord source for the author, or completion at the caret bears on this record.

**Status**: **ACCEPTED** (2026-12-17, session 6d1fba, at David's "Yes" to "Mark ADR-415 ACCEPTED?"). The rulings quoted below are his; the wording of this record and the field names in D1 are Claude's. Three points are Claude's readings, told to David and not ruled by themselves: `analysis.verbatim-marker` moves onto the marker with the two errors he ruled on (D2); `IR_FORMAT` moves (Consequences); a rename carries another locale's entry under the name (D6, criterion 23). Left open by design: the shape of the compiler's answer in D8, settled in the discussion D8 names.

**Date**: 2026-12-16

**Kind**: technical

**Scope**: packages/chord, packages/story-loader, packages/world-index, packages/branch-tester, packages/devkit, tools/repokit/src/commands, tools/ide/PaneHost, tools/ide/PaneHost.Tests, tools/ide/editor-bridge, tools/ide/web/testing-surface, tools/ide/SharpeeIDE/Generated, test-stories

## Parent

- **Issue 932** holds David's rulings of 2026-12-15 and 2026-12-16, each a dated comment. The plan is `docs/work/chord-ava-phrase-pills/plan.md`; its decisions D-1 and D-2 are answered by this record, D-7 is answered by D5, D-8 and D-9 by D6, and D-19 by D8 (all 2026-12-16).
- **ADR-411 D2** (the work tabs are six). It stands with one change: Phrases is a seventh (D5 here). The dated line under ADR-411 D2 was added on 2026-12-17, in the same change as this record's acceptance. ADR-411 is not replaced, so its `**Planning**` line does not change.
- **ADR-411 D1** (the source is always in view). It stands and binds D5 and D6 here.
- **ADR-416** (Chord Ava holds a map of the story's files, and every change it makes is a transaction; ACCEPTED 2026-12-16). D6 here rests on it: what a change, a save and an undo are is decided there, and D6 says only what the grid's changes are. ADR-416's own work, the maps and the transactions, comes before the grid is built.
- **ADR-352** (protocol types are generated from a projection that is proved to narrow the real IR). It stands; D3 here goes through it.
- **ADR-258** (the IDE reads the Story IR from `compose --json`, and only a clean compile carries one). It stands; D4 here is its cost for this feature.
- **ADR-210** (Chord's grammar grows only by owner-approved entries). Nothing here adds grammar.
- **ADR-358** (DRAFT; D4: the compiler is the only source of what may come next at the caret). D8 here builds the first part of its entry point and its completion service, for phrase names only. ADR-358 is not changed by this record.
- **Shortcut keys.** None is chosen here. David ruled ENTER and SHIFT-ENTER for text written in place (2026-12-15) and that the modal opens "by a shortcut key combo" (2026-12-16); which keys, and every other binding, belong to the one accessibility record tracked by issue 897.

## Context

Issue 932 asks that every phrase name in Chord Ava be a pill that shows or jumps to its text, that a new phrase can be written where it is used, and (David, 2026-12-16) that a grid lists every phrase with a count of its uses and renames a phrase everywhere.

Read on 2026-12-16:

- The Story IR holds each phrase's strategy, texts and one span (`packages/chord/src/ir.ts:1423`, `IRPhrase`). A text carries no span (`ir.ts:1451`, `IRPhraseVariant`). The table holds no list of uses (`ir.ts:1404`, `IRPhrases`).
- The analyzer checks each name it meets and keeps nothing: `requirePhrase` returns as soon as the name is found (`packages/chord/src/analyzer.ts:8963`).
- That check is handed the whole statement's span, not the name's: `this.requirePhrase(stmt.phraseKey, stmt.span, scope.owner)` (`analyzer.ts:6291`). So `analysis.missing-phrase` underlines the line. It is called from fifteen places (searched 2026-12-16): in `analyzer.ts`, the story header's prologue and description (`1650`), an action's refusals, its `otherwise` and its musts (`3478`, `3498`, `3501`), a `phrase` or `refuse` line (`6291`), a `win`, `lose` or `kill` line (`6767`), a `must` line (`6774`) and a refuse-when line (`6785`), plus the entry it hands to the entity modules (`5621`); and through that entry, a blocked exit, a deadly exit and a deadly room (`analyzer/entity/exits.ts:109`, `131`, `142`) and a character's lines (`analyzer/entity/character-lines.ts:203`, `207`, `314`). A `{name}` marker is checked separately (`checkPhraseMarkers`, `analyzer.ts:9089`); the next point says how.
- A `{name}` marker prints a phrase in one kind of place only: a description or a first-visit text, of a room or of any other described thing. The loader splices there every marker whose name is a phrase in the default locale's table, `{br}` apart (`snippetMarkerTest`, `packages/story-loader/src/build/snippets.ts:142`; `compileDescriptionSnippets`, `snippets.ts:64`), and it reads the story-wide phrase by the bare name, never a thing's own text (`table[marker]`, `snippets.ts:85`). Anywhere else a marker that names a phrase is an error (`analysis.phrase-in-phrase`, `analyzer.ts:9111`). A marker that names nothing is `analysis.unbound-marker` (`analyzer.ts:9119`), not `analysis.missing-phrase`, and both of those errors are sited on the whole phrase today. The compiler's marker check skips any text that holds a template marker such as `{You}` (`hasChainMarker`, `analyzer.ts:9095`) and the loader's splice does not, so the compiler's check is not the list of markers that print a phrase.
- Three places where an author writes a phrase's name are not checked at all, the third in two forms. A rank's `says <name>` (`analyzer.ts:4534`) and a hunger band's `says <name>` (`4596`) are copied into the IR as written. So is a channel's `return phrase <name>` (`IRChannelReturn`, `packages/chord/src/ir.ts:1900`): `lowerChannelReturn` hands the parsed construct on unchanged (`analyzer.ts:7586`), none of the fifteen `requirePhrase` calls is in the channel code, and `checkChannelReturns` says of itself that `phrase` returns "are not cross-checked here" (`analyzer.ts:7626`). The same `phrase <name>` construct can be a member of a channel's `return record`, plain or `list of` (`ChannelRecordMember.value`, `packages/chord/src/ast.ts:887`; `IRChannelRecordMember`, `ir.ts:1908`), and is unchecked there too. A name in any of them that matches no phrase is not reported today.
- The compiler registers a phrase at nine places (every `registerPhrase(` call in `analyzer.ts`, listed 2026-12-16). Four are forms in which an author names a phrase:
  - an entry in a `define phrases` block (`analyzer.ts:4653`, in `collectPhrasesBlock`), under that block's locale, which need not be the default one;
  - its own `define phrase` block (`analyzer.ts:4668`, in `collectPhraseDecl`);
  - a `phrase <name>:` block in a thing's body, registered as `<thing>.<name>` (`analyzer.ts:4094`, over `e.decl.phraseOverrides`): the thing's own text for that name;
  - a `phrase <name>` line with its text indented under it, inside a clause (`analyzer.ts:4199`, in `collectInlineTexts`), registered as `<thing>.<name>` in a thing's clause and under the bare name elsewhere.
- The third form is also how a thing writes texts whose name is Chord's word and not the author's: `detail`, `room name`, and the channels `present`, `entered`, `exited` and `disappeared` (`analyzer.ts:282`, `4029` to `4092`).
- The other five the author never names: a description and a first-visit text (`analyzer.ts:4001`, `4010`), a manner text (`4158`), the text under a `kill` line, keyed by where it stands (`4211`), and a timer turn's text (`7905`).
- The IDE's projection of the IR keeps a phrase's name and span and nothing else: "Phrase bodies (strategies, variants) are deliberately not projected" (`tools/repokit/src/commands/protocol-projection.ts:163`).
- The IDE gets an IR only from a clean compile: `ComposeCheck.Result.Ir` is "null when it failed or printed none" (`tools/ide/PaneHost/Shell/ComposeCheck.cs:28`).
- A span names its file when that is not the main file (`packages/chord/src/span.ts:21`).
- One reader of phrase references exists already (D9 retires it). `packages/world-index/src/prose.ts:150` (`collectReferences`) walks the IR's statements for any `phraseKey` and keeps the first reference to each key, with the thing it hangs off and the clause that fires it. It feeds the World tab's Incomplete view (`incomplete.ts:353`, `document.ts:319`). It keeps no span of the name and no second reference, and its own comment says some passages "are reached through machinery this walk does not model" (`prose.ts:120`).

So the IDE cannot today find where a phrase's name stands at any use, cannot list every use, cannot tell one text of a phrase from the next, and cannot tell which written form a phrase is in. Finding uses in the IDE by reading Chord text itself would be a second reader of the language beside the compiler.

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
  /** The name as the author wrote it, without its thing. Present only on a phrase the author named. */
  name?: string;
  /** The thing whose own text this is, by its IR id. Present only on a thing's own text, in either of its two forms. */
  thing?: string;
  /**
   * How the author wrote it: an entry in a `define phrases` block, its own
   * `define phrase` block, a `phrase <name>:` block in a thing's body, or a
   * `phrase <name>` line with its text under it inside a clause.
   * Present only on a phrase the author named.
   */
  written?: 'entry' | 'block' | 'thing-block' | 'inline';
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
  /**
   * The key in the default locale's table whose text this use prints: the
   * thing's own text (`<thing>.<name>`) when the use is in a clause of a thing
   * that has one, the bare name otherwise. Absent when only a phrasebook
   * supplies the name.
   */
  phrase?: string;
  /** The span of the name itself, never the line's. */
  span: Span;
  /** Where the name stands: as a word on a Chord line, or as a `{name}` marker inside prose. */
  place: 'line' | 'marker';
  /** For a marker, the table key of the description or first-visit text it stands in (D11). Absent for a use on a line. */
  within?: string;
}
```

- A phrasebook entry (`IRPhrasebook.entries`) is an `IRPhrase` and carries `nameSpan`, `name`, `written` (`entry`) and its texts' spans the same way; a reader knows it is a phrasebook's by the table it is in. Only a phrasebook the story defines has entries in the IR. A phrasebook brought in by `use phrasebook` keeps its entries in the platform's packaged books (`analyzer.ts:4772`, `collectUsePhrasebook`), so its entries have no place in the story's source.
- An entry in a `define phrases` block for a locale that is not the default one sits in that locale's table and carries the new fields the same way. `uses` is resolved against the default locale only, as the compiler's check is.
- A phrase the author did not name carries none of the new fields: a description, a first-visit text, a manner text, a `kill` line's text, a timer turn's text, and a thing's `phrase <word>:` block whose word is Chord's (`detail`, `room name`, `present`, `entered`, `exited`, `disappeared`). That absence is how a reader tells an author's phrase from the rest, and it is the compiler that decides it: the IDE keeps no list of Chord's words.
- A thing's own text for a name is written in either of two forms, a `phrase <name>:` block in the thing's body (`thing-block`) or a `phrase <name>` line with its text under it in one of the thing's clauses (`inline`). Both are registered as `<thing>.<name>`, and wherever this record says "a thing's own text" it means both. No reader takes that key apart to learn the name and the thing: the phrase carries them as `name` and `thing`. (`packages/world-index/src/prose.ts:127` splits such a key at its first dot today, which is the reading these two fields make unnecessary.)
- A `phrase <name>` line with its text under it is both where that phrase is written and a use of it: its name span is the phrase's `nameSpan` and is also in `uses`. A `phrase <name>:` block in a thing's body is where the text is written and is not a use.
- A use is recorded for every name an author writes on a line, and for every `{name}` marker that prints a phrase, and for nothing else. On a line, that is every site where the compiler checks a phrase name; D10 adds the places an author writes a name that are not checked today, so nothing an author writes is left out. A marker is a use when it stands in a description or a first-visit text and its name is a phrase in the default locale's table, which is the loader's rule today for what it splices (Context) and becomes the compiler's alone under D11: the loader then splices exactly the marker uses recorded here. It is recorded by that rule whether or not the compiler's marker check looked at the text, its span is the name without the braces, and its `phrase` is always the bare name, because the splice never reads a thing's own text. No other marker is a use: one that names a phrase anywhere else is already an error, and one whose name only a phrasebook supplies is not spliced. `place` has two values because that is all a reader needs so far; a finer split is not carried until something reads it. (The name is `place` because `in` is a reserved word in Swift, one of the two generated targets, and `site` already names a different thing in the same generated protocol: `MentionEdge.site` is a `ProseSite`, `packages/world-index/src/roles.ts:59`.)
- `phrase` names the text the use prints, and a thing's own text wins. At run time a line in a thing's clause prints that thing's own text under the name when it has one, and the story-wide phrase otherwise: `const overrideKey = ctx.it && table[`${ctx.it}.${key}`] ? `${ctx.it}.${key}` : key` (`packages/story-loader/src/runtime/phrases.ts:115`, read 2026-12-16). The compiler's own check looks for the bare name first (`analyzer.ts:8965`), but that settles only that the name exists. So when a thing has its own text under a name and a story-wide phrase has the same name, every use of the name in that thing's clauses is reported under `<thing>.<name>`, not only the line the text is written on. Not read, and so an assumption: a use in a clause that belongs to no thing at compile time (a trait's, an action's, a sequence's) is reported under the bare name, though the thing it runs for may have its own text. The test on the stationer story is the check.
- Every other kind of use was read in the loader. A `refuse`, `must`, `refuse when`, `win`, `lose` or `kill` line in a thing's clause resolves the name exactly as a `phrase` line does (`refusalOf`, `packages/story-loader/src/runtime/statements.ts:949`; `statements.ts:124` and `143`), so the rule above holds for every line in a thing's clause. Every use that is not in a clause reads the bare name and no thing's own text: a rank (`packages/story-loader/src/extensions/scoring.ts:47`), a hunger band (`extensions/hunger.ts:74`), a channel's `return phrase` (`loader.ts:565`), a deadly exit or room (`build/wiring.ts:168`), a blocked exit (`runtime/derived.ts:124`), an action's own refusals and musts (`runtime/dispatch-verbs.ts:469`), a character's `act` and `say` (`packages/character/src/apply-compiled.ts:147`) and a marker (`build/snippets.ts:85`). Not read, and so reported under the bare name on the compiler's own evidence (each is checked with no owner, `analyzer.ts:1650` and `analyzer/entity/character-lines.ts:314`): the story header's prologue and description, and an influence's `witnessed`, `resisted` and `expired` lines. The test names one of each.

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

the table would carry, among much else (these are five of the story's lines, not all of its phrases or uses; spans as line:column to line:column, the end column just past the last character):

```
need-brush     written: entry   nameSpan 45:3–45:13
window-light   written: block   nameSpan 56:15–56:27
                 text 1 span 57:3–57:29    text 2 span 59:3–59:35
uses:
  { name: window-light, phrase: window-light, place: marker, span 81:10–81:22 }
  { name: door-note,    phrase: door-note,    place: line,   span 152:12–152:21 }
  { name: need-brush,   phrase: need-brush,   place: line,   span 180:37–180:47 }
```

(Every column above was measured from the file.)

### D2 — A missing phrase is underlined at its name

`analysis.missing-phrase` and `analysis.phrasebook-partial-coverage` are sited on the name's span. The parser keeps the span of each phrase name it reads, which is what D1's `uses` needs as well, so the two are one change.

A marker's own errors move onto the marker as well (David, 2026-12-16, session 6d1fba: "A", to "Move both onto the marker"; leaving them on the whole phrase was not chosen). `analysis.unbound-marker` (the marker names no phrase, `analyzer.ts:9119`) and `analysis.phrase-in-phrase` (the marker names a phrase where a phrase cannot go, `analyzer.ts:9111`) are sited on the name inside the braces, the same span a use carries, where today both are sited on the whole phrase the marker stands in. A third error of the same kind was not in the question David answered: `analysis.verbatim-marker` (a marker in a description names a `verbatim` phrase, `analyzer.ts:9167`) is sited on the whole description. It moves onto the marker with the other two, as Claude's extension of the ruling, told to David and not ruled by itself. The two errors about the phrase a marker names, `analysis.fragment-not-bare` and `analysis.fragment-terminator` (`analyzer.ts:9179`, `9186`), are sited on that phrase and stay there: the fault they report is in its text.

For a `{name}` marker the span exists already where the prose is read: the parser gives every marker its own span (`TextMarker.span`, `packages/chord/src/ast.ts:973`), and the analyzer keeps the parsed markers beside each text (`variantMarkers`, `analyzer.ts:4728`). The IR drops it, keeping the markers as words in order (`IRPhraseVariant.markers: string[]`, `packages/chord/src/ir.ts:1451`). The parser finds markers one line at a time and gives each a span on its own line that covers both braces (`extractMarkers`, `packages/chord/src/parser.ts:5219`: `spanOf(line.lineNo, m.index + 1, m[0].length)`). So the span is right on the later lines of a text of several lines, and the name's own span is one column in and two shorter. The test pins it all the same: it asserts by line and column the span of a marker on the second line of a description of several lines, and of two markers on one line.

Every recorded output that D1 or D2 moves is listed in a census, and the census is reviewed before any of it is re-recorded: each test that pins the old span, and each snapshot that holds a phrase table or a syntax-tree node that gains a name's span. The census is made by running the suites after the change and listing what moved, not by predicting it. What exists to move, listed 2026-12-16 and not opened one by one: seven snapshot files under `packages/chord/tests/__snapshots__` (three of the parser's, three of the analyzer's and `zoo-phase-c-parse`), the parser's because the syntax tree gains a span on each phrase name, and `packages/world-index/tests/corpus-shape.test.ts`. A line that moves for any other reason is a regression and stops for a ruling.

### D3 — The IDE reads it through the generated protocol types and has no reader of its own

The projection (`tools/repokit/src/commands/protocol-projection.ts`) gains each phrase's strategy word, verbatim mark, texts with their spans, `nameSpan`, `name`, `thing`, `written`, and the table's `uses` with each use's `name`, `phrase`, `span` and `place`. The two fields D9 adds to a use are for `world-index`, and `within` (D11) is for the loader; none of the three is projected. Its sentence "Phrase bodies … are deliberately not projected" is removed. `repokit protocol` regenerates both committed targets (ADR-352).

Chord Ava finds a phrase name in the source only from these spans. It holds no pattern, table or parser of its own that says where a phrase name may stand.

### D4 — The uses travel in the Story IR

David, 2026-12-16: "a". The alternative, carrying them on the compose output beside the errors so they are current at every check, was not chosen; it would have brought `packages/devkit` and `packages/ide-protocol` into the change.

The cost, accepted: the IR comes only from a clean check, so while the story has any error the IDE's pills, counts and grid are those of the last clean check. Two things follow.

- Pills stay on their names and move with them. Chord Ava keeps each reported span as an anchor in the editor's document, so a pill moves with its name as the author types, through an error as well. A name typed since the last clean check is not a pill until the next one (David, 2026-12-16: "a", to "They stay on their names and move with them as the author types"; dimming the pills, or removing them, while the story has an error was not chosen).
- A rename needs a clean check of the story as it stands. While the story has an error, or the last clean check was of an earlier text, the grid refuses the rename and says the story must check clean first, because the IDE could not be sure it had every use (David, 2026-12-16: "a", to "No. A rename needs a clean check of the story as it stands"; renaming from the last clean check's places and leaving a later use to show as a missing phrase was not chosen). A check reads the text Chord Ava holds for every source file, saved or not (ADR-416 D2), so a rename works from the compiler's reading of exactly the text it is about to change.

### D5 — Phrases is a seventh work tab, and the same grid opens as a modal

- The grid's columns are the count of uses, Name, Text. An author may write every phrase there and types both the Name and the Text.
- The count is the places that print the phrase's text: every line that names it and every `{name}` marker. A thing's own text under the name (in either of its two forms, D1) and a phrasebook entry under the name are not counted; they are other places the name is written, not uses of this phrase (David, 2026-12-16: "a", to "Count neither"). D1 already lets a reader tell them apart: a use whose `phrase` is `<thing>.<name>` belongs to that thing's own text, and a phrasebook entry is a definition and is never in `uses`. A phrase's count is therefore the number of `uses` records whose `phrase` is that phrase's own key. A plain line that names the phrase inside a thing that has its own text under the name prints the thing's text (D1), so it is not counted for the story-wide phrase either.
- The tab is always there. The modal is the same control and opens over the right column; until issue 897 gives it a key it opens from a menu item.
- Neither opens in the editor's place (ADR-411 D1).
- A phrase with several texts lists each of them under a control that names its strategy in Chord's own word.
- Writing a phrase where it is used (a card under the line) is kept beside the grid; neither replaces the other.

### D6 — Chord Ava writes phrase source for the author, as computed edits

- Every change the grid or the card makes is a transaction (ADR-416, accepted 2026-12-16). It is computed as a list of source edits from D1's spans and landed whole: in every file it touches or in none, as unsaved text, with each file it touches that was not open opened in a tab. Nothing is saved by it, and its undo is a transaction too. The World tab already computes its changes as edits (`tools/ide/PaneHost/Shell/WorldSourceEdit.cs`).
- A rename changes the name where it is written and at every use. A rename to a name that exists is refused and nothing changes.
- A rename also changes the name on a thing's own text under it (in either of its two forms, D1) and on a phrasebook entry under it, so the story plays the same afterwards: the thing still prints its own text and the phrasebook still voices the phrase (David, 2026-12-16: "a", to "Yes, both go with it"). A plain line that names the phrase inside such a thing, which prints the thing's own text (D1), is renamed with it. These are not in D5's count, so a rename can change more places than the count shows. It follows that a name is also taken, and the rename refused, when a thing whose own text would be renamed already has a text under the new name, or a phrasebook whose entry would be renamed already has an entry under it.
- A rename reaches imported `.chord` fragments: the name is changed wherever it is written or used, in whichever file. Nothing is saved: every file the rename changed holds the change as unsaved text, each one that was not open is opened in a tab and stays open until the author closes it, and the author saves when they choose (David, 2026-12-16, ADR-416 D3: "Nothing is auto-saved. Rename opens relevant files and they stay open until the user closes them.").
- Undo takes the whole rename back, in every source file it changed and in the tests (David, 2026-12-16: "b", to "Undo takes the whole rename back, in every file"; a rename that cannot be undone from the editor, and an undo step in each file, were not chosen). How is ADR-416's: the rename's reverse is landed as a transaction, which needs every file to hold still the text the rename left it with, opens again a file closed since, and is refused, naming the file, when one of them has been typed in or reloaded; the Testing page renames the claims back (below). Nothing is saved by it. Redo is the same the other way round.
- A rename also changes an entry under the name in a `define phrases` block for another locale, for the reason the two cases above were ruled: left behind, that locale's text would belong to no phrase. This case is Claude's extension of those rulings, told to David and not ruled by itself. What the grid shows of another locale's text is a plan decision before the grid is built.
- A phrasebook brought in by `use phrasebook` cannot be renamed into, because its entries are the platform's and not in the story's source (D1). No packaged phrasebook is registered today: `PHRASEBOOK_REGISTRY` is created empty (`packages/chord/src/phrasebooks.ts:28`) and nothing under `packages/` outside tests adds to it (searched 2026-12-16), so `use phrasebook` cannot compile and the case cannot arise. What a rename does about a name a packaged phrasebook voices is decided when the first one exists.
- A rename reaches the story's tests. A test card can claim that a turn printed a phrase, as `emitted <name>` in the card's `states` list (`packages/transcript-tester/src/assertion-core.ts:185`; a card's shape as in `test-stories/ferry/ferry.tests/frymain1.json`). Every such claim in the story's test tree that names the renamed phrase is rewritten, in the same all-or-nothing change as the source (David, 2026-12-16: "a", to "Yes, in the same all-or-nothing change"). A claim may write the name bare or with its thing in front (`<thing>.<name>`; a bare name matches the last part of a qualified one, `assertion-core.ts:338`); both are rewritten, and a claim that names anything else is left alone. The tree's files are read and written through the tree document's own reader and writer (`packages/branch-tester/src/tree-document.ts`), never as text. A claims file, which the tree's manifest can name (`claims`, `tree-document.ts:114`), holds conditions and names no phrase (`test-stories/ferry/ferry.claims.chord`; `emitted` appears nowhere in `packages/branch-tester/src/claims/claim-vocabulary.ts` or `claim-predicates.ts`), so a rename does not reach it. The reader and writer have two callers today. One is the Testing page, which imports their source, holds the tree in memory, and posts each changed file for the shell to write at once (`tools/ide/PaneHost/Shell/TestingSurfacePosts.cs:4`); the shell itself reads no card, and it can already copy a tree's files and put them back (`SnapshotTree`, `RestoreTree`, `TestingSurfacePosts.cs:299` and `320`). The other is `sharpee test`. It follows that a rename which rewrote the tree's files behind the Testing page would leave the page holding the old claims, to be written back at its next change; whichever way the rename goes, the page has to end up holding the renamed claims. The rename goes through the Testing page (David, 2026-12-16, session 6d1fba: "A", to "The Testing page"; a new `sharpee` command that rewrites the files and a reload of the page afterwards was not chosen). Its parts, the names being Claude's:
  - `packages/branch-tester` gains one pure function beside the tree's writer, `renameEmittedClaims(document, from, to, things)`, which returns the tree with every `emitted <from>` claim rewritten to `emitted <to>`, and every `emitted <thing>.<from>` claim rewritten for each thing in `things` and for no other. `things` is the list of things that have their own text under the name, read from D1's `thing` field, so a claim on some other dotted id that happens to end in the name is left alone. It reads a claim through the assertion core's own reader of a pin (`parsePin`, `packages/story-loader/src/pin-grammar.ts:151`), never by matching text.
  - The function also returns the ids of the cards it changed, and takes an optional fifth argument, a list of card ids, which keeps it to those cards.
  - When the rename's transaction has landed, the shell asks the page to rename: `window.__sharpeeTestingSurface.renameEmitted({ from, to, things })`. The page applies the function to the tree it holds, posts the changed files as it posts any change (`{tree:{written,removed}}`), and then posts `{renamed:{cards: [<card id>, …]}}`, the cards it changed, which tells the shell the page has finished. The shell writes the posted files as it does today. So the claims are on disk with the rename, while the source is still unsaved (David, 2026-12-16, ADR-416 D4: "A", to "With the rename").
  - If the check that follows the rename is not clean, or the rename is undone, the shell asks the page to rename back in those cards and no other: `renameEmitted({ from: <new>, to: <old>, things, cards })`. A card recorded since is left alone.
  - The Testing page is loaded only for a story that has been built (`StartPanesAsync`, `tools/ide/PaneHost/Shell/ShellWindow.axaml.cs:1367`: with no built bundle the door serves the docs pane only). A rename of a story that has a test tree and no Testing page loaded is refused: nothing changes, and a line says to build the story first (David, 2026-12-16, session 6d1fba: "A", to "Refuse it"; loading the page for the rename alone, and renaming the source while leaving the tree, were not chosen). A story with no test tree renames as any other does. The shell tells the two apart by whether the tree's directory exists, which it already reads (`StoryProject.TestsTree`, used at `ShellWindow.axaml.cs:1394`), without reading a card.
- A rename does not need its files saved. A check reads unsaved text, so the places the compiler reported are places in the text Chord Ava holds; what a rename needs is D4's clean check of that text as it stands.
- A rename is all or nothing. Its steps, in order: the rename is refused if the story has no clean check of its text as it stands (D4); it is refused if the story has a test tree and the Testing page is not loaded; it is refused if the name is taken; every source file's edits are computed and landed as one transaction, which is refused whole, naming the file, if any file's text is not the text the edits were computed against (ADR-416 D7); the Testing page renames the claims (above); the story is checked as Chord Ava holds it. If the page's step fails, the transaction is taken back and a line says so (David, 2026-12-16: "a", to "All or nothing"). A rename saves nothing.
- The compiler has the last word on a rename. If the check that follows the rename is not clean, or its IR does not hold the phrase under the new name with the uses it had, the transaction is taken back in every file, the Testing page renames the claims back, and the grid shows the compiler's reason (David, 2026-12-16: "a", to "Yes. The compiler checks it, and a failed check puts everything back"). This is how a new name that is one of Chord's words is refused without the IDE keeping a list of them (D3). Not covered by it, and a plan decision before the rename is built: a name with a dot in it, which Chord reads as a platform message's and may accept.
- Every other edit the grid or the card makes (a changed text, an added text, an added phrase) follows the same rule as a rename wherever it lands (David, 2026-12-16: "a", to "The same rule as a rename"), and that rule is now ADR-416's: it is a transaction, it leaves unsaved text in the file it changes, and that file is opened in a tab if it was not open. A check follows, because under ADR-416 an edit to any source file starts one, where today only the story file's does (`NoteEditForCheck`, `tools/ide/PaneHost/Shell/ShellWindow.EditCheck.cs:56`).
- A phrase's name is ordinary text in the editor. A pill is how the name is drawn, not a locked token.
- Only the grid renames. Retyping a name in the source changes that text and nothing else (David, 2026-12-16: "a", to "No. Only the grid renames"): on a line that uses the phrase it points that line at another phrase, and where the phrase is written it leaves the uses reported as missing until the author fixes them or renames in the grid. This is how his ruling of 2026-12-15 ("keys are just text, but if the user changes it, the corresponding blocks also change") is carried out: the change that carries through is the one made in the grid.
- The IDE writes Chord, so it can write Chord the compiler refuses. Every kind of edit therefore has a test that composes the edited story with the real compiler and reads the result back from the IR (see Test requirements). An edit kind with no such test is not built.

### D7 — What this record does not decide

How a pill, the card and the grid look and behave beyond D5 and D6 is ruled phase by phase in the plan and recorded on issue 932: which names are pills, what a click does, where a new `define phrases` section or a moved-out `define phrase` block is written, the rule for a name made from the text, `first-time` and a third text, what SHIFT-ENTER writes, and how the Phrases tab stands beside the Index tab, which already lists every phrase the story declares (`tools/ide/PaneHost/Shell/IndexPaneView.cs:26`). A ruling there that turns out to constrain later work gets a dated line here.

### D8 — The compiler says where a phrase name may go, and the type-ahead asks it

David, 2026-12-16: "a", to "Build the compiler's completion entry point now, for phrase names." The alternative, opening the list from what the check already reports (a word reported as a missing phrase, or a reported use), was not chosen; it needed no further platform change, but it could not open on an empty spot and it waited for the check's pause.

- `packages/chord` gains the entry point ADR-358 D4 describes: the whole text and a caret position in, an answer out, nothing kept between calls, and the unfinished line under the caret tolerated. Here it answers one thing: whether a phrase name may stand at the caret, and if so the story's phrase names. No such entry point exists today (read 2026-12-16: nothing under `packages/chord/src` or `tools/ide/editor-bridge/src` does completion; the bridge holds `lexer-server.ts` alone).
- It is the first part of ADR-358 D4's entry point to be built, not a second one beside it. ADR-358's own build extends this one.
- Chord Ava reaches it through the completion service ADR-358 D4 names: a long-lived Node process in `tools/ide/editor-bridge` beside the lexer service, one JSON request and response per line. ADR-358 marks its protocol and the service's lifecycle (rising request ids, the ready line, one restart) "proposed at review, 2026-10-04", not ruled; they are the starting point here and are confirmed or changed in the discussion named below. The Swift head is retired, so Chord Ava is the only head that starts it.
- The type-ahead list opens where the compiler says a phrase name goes, as the author types, on an empty spot too. "Write new text" at the foot of the list is the IDE's own row, not an entry the compiler returns. D3 holds: the IDE keeps no list of positions.
- Not built here: ADR-358's help balloons, help catalog and guides, and completion of anything but a phrase name.
- This is a second `packages/chord` change, and it is discussed with David before it is built. That discussion settles two things this record leaves to it: what the answer carries beyond the names (in ADR-358 D4 each entry has a help key and what follows it, and the answer has a balloon key), and whether the list opens inside an open `{` in prose, where ADR-358 D4 says the answer is quiet.

### D9 — One reader of phrase uses: `world-index` reads the compiler's

David, 2026-12-16: "b", to "Move it onto the compiler's uses in this plan." Leaving `world-index`'s own walk in place with a note and an issue was not chosen.

- `packages/world-index/src/prose.ts` drops `collectReferences`, its walk of the IR's statements for `phraseKey`, and reads `ir.phrases.uses`. After this there is one reader of where a phrase is used, the compiler, and nothing can disagree with it. Code that reads the key on one statement it already holds is not such a reader and is left alone: `packages/world-index/src/branches.ts` and `story.ts:258`, `packages/character/src/apply-compiled.ts:147`, `packages/branch-tester/src/derived-runner.ts` (all read 2026-12-16).
- The walk gives the Incomplete view two things `uses` as drawn in D1 does not carry: the thing a passage hangs off, and what fires it (`on opening`, `topic`, `action winding`; `prose.ts:169` to `193`). So each use record also carries both, as facts and not as words for the screen; `world-index` words them (David, 2026-12-17, session 761482: "a", to "As facts"; a finished string such as `'on taking'` was not chosen):

```ts
export interface IRPhraseUse {
  // …name, phrase, span and place, as in D1…
  /** The thing whose block the use is in, by its IR id. Absent for a use in no thing's block. */
  owner?: string;
  /** What fires the line the use is on. Absent where it is none of these. */
  firedBy?:
    | { kind: 'on' | 'after'; action: string }
    | { kind: 'topic' }
    | { kind: 'action'; name: string };
}
```

- An `on` or `after` clause of a trait or of the story has no `owner` and does carry `firedBy`. A line in a timer, a sequence or an exit carries no `firedBy`.
- `ProseSite` and the document `sharpee world-index` writes keep their fields, so the generated protocol does not change on this account.
- What the Incomplete view says will change, and that is expected: the walk covered a thing's `on` and `after` clauses, its topics, and actions, and kept the first reference in its own order; `uses` covers every place the compiler checks a name and is in source order. A passage the walk never reached gains the thing it hangs off and, where D9's `firedBy` names one, what fires it, and a passage used in several places may be attributed to a different one. Every line of `world-index`'s recorded output that moves is listed in a census, reviewed before it is re-recorded, as in D2.

### D10 — A phrase's name is checked everywhere an author writes it

David, 2026-12-16: "A", to "The compiler starts checking them, and records them as uses." Recording them without a check, and leaving them out, were not chosen.

- The compiler checks the name at the three places it does not today (Context): a rank's `says <name>`, a hunger band's `says <name>`, and a channel's `return phrase <name>`, written as the channel's whole return or as a member of its `return record`, plain or `list of`. A name there that matches no phrase is `analysis.missing-phrase`, sited on the name as D2 says, and each is a use in D1's `uses`. (The record's member is the construct the ruling names, in the one other place it can stand, and David has been told.)
- After this, "every site where the compiler checks a phrase name" (D1) and "every place an author writes a phrase's name" are the same set, which is what the count and a rename need.
- This is a new compiler error and a change to the language's behaviour beyond what David had approved before this ruling: a story that names a missing phrase in one of those places compiles today and will not afterwards. Before the change lands, every story in the repository that newly errors is listed (the test stories, the stories under `stories/`, and the compiler's own fixtures) and the list is shown to David; nothing in it is changed to make it compile without his word.

### D11 — One rule for which `{name}` markers are phrases: the compiler's

David, 2026-12-16 (session 6d1fba): "B", to "One rule", after asking for the marker question to be explained because the reviews kept coming back to it. A test that holds two rules together, and leaving it, were not chosen.

The cause, read 2026-12-16: for every other place a phrase name is written the compiler decides that it is one, and for a marker the loader does. Which `{word}` in a description is a phrase is answered twice, each time by scanning the text: by the loader when a game starts, for every described thing (`DESCRIPTION_MARKER` and `snippetMarkersIn`, `packages/story-loader/src/build/snippets.ts:181` and `187`; `snippetMarkerTest`, `snippets.ts:142`), and by the compiler for rooms only (`descriptionMarkerSites`, `packages/chord/src/analyzer.ts:9304`). The two patterns are the same today and nothing keeps them so. D1 makes the compiler answer the question a third time, for the uses a rename trusts.

- The compiler decides, once, which markers in a description or a first-visit text are phrases: D1's rule. One function in `packages/chord` holds it. The marker uses in `uses` come from it, and so do the compiler's own checks on a room's markers, which keep what they add (where in its sentence a marker stands) and stop deciding for themselves which markers are phrases.
- Each marker use says which text it stands in (`within`, D1): the table key of the description or first-visit text. A group of rooms shares one description under one key (`descriptionKeysOf`, `analyzer.ts:9143`), which is why the key and not the thing is what a use carries.
- The loader stops scanning. For each described thing it takes the marker uses whose `within` is that thing's description key or first-visit key, and splices those names and no other. `DESCRIPTION_MARKER`, `snippetMarkersIn`'s scan and `snippetMarkerTest` go. They have two callers, found by searching `packages/story-loader/src` for them on 2026-12-16, and both read the uses instead: the snippet map (`compileDescriptionSnippets`, `snippets.ts:77` and `83`) and the template rewrite (`rewriteSnippetMarkers`, `snippets.ts:201`, called at `loader.ts:342`). The rewrite still replaces `{name}` in the text with the platform's form, but only for the names it is given; it no longer looks for anything that has the shape of a marker.
- What a game prints does not change. The compiler's rule is written to give the loader exactly the markers it finds today: a name of lowercase letters, digits and hyphens that starts with a letter, is not `br`, and is a phrase in the default locale's table. The proof is criterion 30, and the change does not land without it.
- This is a platform change to `packages/story-loader`, at run time, approved by David's "B". It needs the uses and nothing else.

## Acceptance criteria

1. Composing a story with phrases in all four written forms prints an IR in which each author-named phrase has `nameSpan`, `name` and `written`, each of its texts has a span, a thing's own text in either form has `thing`, and a phrase the author did not name has none of them: a description, and a thing's `phrase detail` and `phrase entered` blocks among them.
2. For every name an author writes on a line, and for every `{name}` marker in a description or a first-visit text that names a phrase, `uses` holds one record whose span covers exactly the name, without the braces. Among them: a marker on the second line of a description, two markers on one line, a marker in the description of a thing that is not a room, and a marker in a description that also holds a template marker.
3. A story that names an undefined phrase reports `analysis.missing-phrase` with a span that covers exactly that name.
4. A name used in the main file and written in an imported fragment, and the other way round, are both reported, each span naming its file.
5. `repokit protocol --check` reports both generated targets fresh, and the projection's compile-time proof still holds.
6. In Chord Ava, a rename made in the grid changes the definition and every reported use, the check that follows is clean, and the count is unchanged; a rename to a taken name changes nothing.
7. The source editor is visible with the Phrases tab selected and with the modal open.
8. Asked at a caret where a phrase name may stand, an empty spot included, the compiler's entry point answers with the story's phrase names; asked at a caret where none may, it offers none. The text need not compile cleanly.
9. In Chord Ava the type-ahead list comes from the completion service's answer and from nothing else; with the service stopped, no list opens and editing goes on.
10. A phrase's count in the grid is the number of `uses` records whose `phrase` is that phrase. A thing's own text under the name, a plain line naming it inside that thing, and a phrasebook entry under the name add nothing to it.
11. Renaming a phrase that a thing has its own text under and a phrasebook has an entry under changes all of them. The check that follows is clean, and its IR shows the thing's own text and the phrasebook entry under the new name.
12. A rename is refused, and no file changes, when a thing whose own text would be renamed already has a text under the new name, or a phrasebook whose entry would be renamed already has an entry under it.
13. After a rename of a phrase that is written or used in an imported fragment, every file it changed holds the new name as unsaved text and is open in a tab, and no source file's bytes on disk have changed. The check that follows reads that unsaved text and is clean, with each file's spans showing the new name. Once the author has saved them, composing the story from disk is clean.
14. Retyping a phrase's name in the editor, where it is written or where it is used, changes no other text in any file.
15. A rename whose edits were computed against text that one of its files no longer has is refused whole: no file's text changes, no file is opened, the test tree is untouched, and the author is told which file.
16. A rename goes through when the story file and a fragment it changes both have unsaved edits, provided the story checks clean as it stands, and those edits are still in the text afterwards beside the rename's.
17. While the story has an error, a rename in the grid is refused and nothing changes; after the error is fixed and the story checks clean, the same rename goes through.
18. A pill stays on its name when text is typed above it or before it on its line, with the story checking clean and with it in error; a name typed while the story is in error is not a pill until the next clean check.
19. A text changed in the grid for a phrase written in an imported fragment leaves that fragment open in a tab with the change as unsaved text and its bytes on disk as they were, and the check that follows shows the new text in the grid with nothing typed anywhere. The same edit goes through when that fragment already has unsaved edits. The same change to a phrase written in the story file leaves the story file unsaved in the same way.
20. `packages/world-index/src/prose.ts` holds no walk of the IR's statements: `collectReferences` is gone and every passage's thing and firing clause come from `ir.phrases.uses`. Every passage the old walk attributed is still attributed, and each one whose thing or firing clause changed is in the census. The other places in `packages/world-index` that read a statement's own `phraseKey` are not walks for uses and stay: what a branch answers or refuses with (`branches.ts:330` to `547`) and an ending's id (`story.ts:258`).
21. A test card that claims `emitted <name>` passes before a rename of that phrase and passes after it, with the claim naming the new name; a claim written with its thing in front is rewritten the same way; a claim that names anything else is byte for byte as it was. The claim is rewritten on disk when the rename lands, while every source file is still unsaved.
22. A rename to a name the compiler refuses where the phrase is used (`present`, on a phrase that a `phrase` line names) leaves every file on disk, the editor's text and the test tree's claims as they were, and the grid shows the compiler's own message.
23. Renaming a phrase that also has an entry in a `define phrases` block for another locale renames that entry too, and the IR shows it under the new name in that locale's table.
24. After a rename that changed the story file, an imported fragment and a test card, one undo from either source file leaves both files' text in the editor as it was before the rename and the test card byte for byte as it was, and the story checks clean. No source file's bytes on disk changed at the rename or at the undo. A card recorded between the rename and the undo is byte for byte as it was afterwards. In a second run, with the fragment typed in after the rename, the undo is refused, names the fragment, and changes nothing.
25. A rank's `says`, a hunger band's `says`, a channel's `return phrase` and a `phrase` member of a channel's `return record` that name an undefined phrase each report `analysis.missing-phrase` with a span that covers exactly the name; naming a defined phrase, each is in `uses`, is counted, and is changed by a rename of that phrase.
26. A text changed, a text added and a phrase added in the grid, each landing in the story file, are each taken back by one undo, which leaves the editor's text as it was before the edit (D6's first point).
27. A rename in a story that has a test tree and has not been built, so that no Testing page is loaded, is refused: no file on disk and no text in the editor changes, and the author is told to build the story first. The same rename in a copy of the story with no test tree goes through.
28. A `{name}` marker that names no phrase reports `analysis.unbound-marker`, one that names a phrase inside another phrase's text reports `analysis.phrase-in-phrase`, and one in a description that names a `verbatim` phrase reports `analysis.verbatim-marker`, each with a span that covers exactly the name inside the braces. With the bad marker on the third line of a text of several lines, the span is on the third line.
29. Nothing under `packages/story-loader/src` decides which markers in a description are phrases: `DESCRIPTION_MARKER`, `snippetMarkersIn`'s scan and `snippetMarkerTest` are gone, no pattern there matches a marker of any name, and every name the loader splices or rewrites comes from a marker use whose `within` is that text's key. In `packages/chord/src` one function decides which markers are phrases, and `descriptionMarkerSites` takes its markers from it.
30. Every story prints what it printed before D11. Dungeo's walkthrough chain passes with no transcript changed. Each test story's tree passes with no card changed. The story-loader suite passes with no expected value changed, apart from tests of the functions D11 removes and the two tests that pin the format string. On the stationer story, a marker in a room's description, one in the description of a thing that is not a room, one in a first-visit text, and one in a description shared by a group of rooms each print their phrase.

## Test requirements

- `test-stories/stationer` (new; it does not exist on 2026-12-16 and is written with the compiler work) is the story every test here reads. It holds a thing's own text in each of its two forms (on two things) and a phrasebook entry, all under a story-wide phrase's name, a plain line naming that phrase inside each of those things, a thing with `phrase detail` and `phrase entered` blocks, a `define phrases` block for a second locale that repeats one name, and a fragment that writes one phrase the main file uses and uses one the main file writes. For criterion 2 it holds a room description of several lines with a `{name}` marker on its second line and two markers on one line, a thing that is not a room whose description has a marker, and a description with a marker beside a template marker, if Chord lets a description hold one; if it does not, the test says so in a comment and criterion 2's last case is struck by a dated line here. Its header's prologue names a phrase, and one of its people has an influence with a `witnessed` line. Its test tree holds a card that claims `emitted` a story-wide phrase by its bare name, one that claims a thing's own text with the thing in front, and one that claims something that is not a phrase.
- `packages/chord/tests/phrase-uses.test.ts` (new) compiles the stationer story through the real compiler and asserts criteria 1 to 4 by file, line and column, and that a plain line inside a thing with its own text is reported under `<thing>.<name>`.
- `tools/ide/PaneHost.Tests` asserts criteria 10 to 14 on a scratch copy of the stationer story: the counts against the story's test set; each rename read back from the IR of the check that follows it, which reads the unsaved text, and again from the IR the in-repo CLI composes from disk once the test has saved the files; each refusal by the files' text being unchanged; and criterion 14 by retyping a name in the headless window's editor and comparing every file's text. Criterion 13 is asserted by each changed file's text in the editor, its unsaved mark, its tab, and its bytes on disk before and after. Criterion 15 is asserted by changing the fragment's text between computing the rename and landing it: every file's text, the open tabs and the tree's files equal what they were. Criterion 16 is asserted with an unsaved edit in the story file and one in the fragment at once, by both edits and the new name being in the text afterwards. Criterion 17 is asserted on a scratch copy given an undefined name, then with the name fixed. Criterion 18 is asserted in the headless window by the pills' places after each edit. Criterion 24 is asserted in the headless window with the real Testing page: the rename, a card recorded through the page, one undo, then each source file's text in the editor, its bytes on disk and every tree file compared with copies, and a check of the story; and a second run in which the fragment is typed in before the undo. Criterion 23 is asserted from the IR after the rename. Criterion 22 is asserted with the real compiler's refusal (`analysis.channel-pushed`, `packages/chord/src/analyzer.ts:6286`), by every file's bytes and by the message shown. Criterion 21 is asserted by walking the scratch copy's test tree with the real walker before the rename and after it, and by comparing the untouched claim's card byte for byte. Criterion 19 is asserted by the fragment's tab and unsaved mark, by its bytes on disk being unchanged, by the grid's row after the next check, and once more with an unsaved edit already in the fragment. Criterion 26 is asserted in the headless window: each of the three edits, one undo, and the editor's text compared with a copy taken before the edit. Criterion 27 is asserted on a scratch copy of the stationer story that is checked and not built, by every file's bytes and by the line shown, and again on a copy with its test tree removed, by the IR after the rename.
- `packages/branch-tester` has a test of `renameEmittedClaims` on the stationer story's tree: the bare claim and the claim with a listed thing in front are rewritten, a claim with an unlisted dotted id that ends in the name is not, a claim that names anything else is not, and the tree written back differs from the one read only in those claims. `tools/ide/web/testing-surface` has a test that calls the page's `renameEmitted` on that tree and asserts the files it posts and the cards its `renamed` post lists. The `tools/ide/PaneHost.Tests` assertion of criterion 21 drives the real page, not a stand-in, and its refused-by-the-compiler and undo cases (criteria 22 and 24) assert that the Testing page shows the claims as they were without being loaded again. The `packages/branch-tester` test also covers the function's list of changed cards and its fifth argument: renaming back with that list touches those cards and no other.
- `tools/repokit/src/commands/protocol.test.ts` pins the new fields.
- For D10, `packages/chord/tests/phrase-uses.test.ts` compiles a fixture with a rank, a hunger band, a channel that returns a phrase and a channel whose record has a `phrase` member, once naming defined phrases and once naming undefined ones, and asserts criterion 25's errors and uses by line and column. The list of stories that newly error is produced by composing every story in the repository before and after the change, and is reviewed by David before the change lands.
- `packages/world-index` has a test that fails when `src/prose.ts` reads `phraseKey` or walks a statement tree (a fixture that does is committed with it, so the test is known to fail on the thing it exists to catch; it does not look at `branches.ts` or `story.ts`, which read a statement's own key by right), and its prose tests assert each passage's thing and firing clause on a test story, the stationer story among them. The census for D9 lists each recorded line that moved, old and new.
- For criterion 28, `packages/chord/tests/phrase-uses.test.ts` compiles three small fixtures, one for each of the three marker errors, each with its bad marker on the third line of a text of several lines, and asserts the error's code and its span by line and column.
- For D11, `packages/story-loader` has a test that fails when a file under its `src` holds a pattern that matches a `{`…`}` marker of any name (a fixture that does is committed with it, so the test is known to fail on what it exists to catch), and a real-path test that loads the stationer story through the real compiler and loader and asserts criterion 30's four markers by the text the engine prints. Criterion 30's "what it printed before" is the suites as they stand before the change: Dungeo's chain run once with the bundle (`dist/cli/sharpee.js`, `--chain`), each test story's tree walked by `sharpee test`, and the story-loader suite; a line that moves is a regression and stops for a ruling. The stationer story gains a first-visit text with a marker and a group of rooms that share a description with a marker.
- The census for D2 lists each test whose expected span moved, with the old and new span, the tests that pin the three marker errors among them.
- `tools/ide/PaneHost.Tests` composes the stationer story with the in-repo CLI, not a stand-in, for every assertion about rows, counts and edits. Each edit kind in D6 has a test that applies the computed edit, composes the result with the real compiler, and asserts on the IR it returns.
- A `packages/chord` test calls the entry point on the stationer story's text at named carets and asserts criterion 8, an unfinished line among them. A `tools/ide/editor-bridge` test starts the real service process and asserts on its responses. The `tools/ide/PaneHost.Tests` type-ahead tests drive that real service, not a stand-in, and assert criterion 9.
- No test reads a real story; the stationer story follows `test-stories/README.md` and cites no decision record.

## Consequences

- The Story IR grows for every story, by one record per use (with `within` on a marker's) and up to five small fields per phrase (`nameSpan`, `name`, `thing`, `written`, and a span on each text). The additions are additive and no reader for an older IR is written. The loader reads one part of them, the marker uses (D11), and nothing else at run time does; `validateIR` (`packages/chord/src/validate-ir.ts`, which the loader also calls) is expected to raise nothing new on the stationer story, and the stationer story checks that. `IR_FORMAT` (`'story language 7'`, `packages/chord/src/ir.ts:36`) has moved only when a loader must refuse an IR that lacks something. With D11 that is now the case: a loader given an IR with no `uses` would splice no marker and print the braces. So by that precedent `IR_FORMAT` moves to the next number with this change. (The move is Claude's reading of the precedent, told to David, not ruled by itself.) Fourteen files hold the string today (searched 2026-12-17): `packages/chord/src/ir.ts` and `version.ts`, three tests and four snapshots under `packages/chord/tests`, two tests under `packages/story-loader/tests`, and three tests under `packages/devkit/src` (`commands/compose.test.ts`, `standalone/chord-build.test.ts`, `standalone/browser-core-build.test.ts`). The devkit three are why `packages/devkit` is in Scope: its tests change by that one string and nothing else in it does. All of them are in the census. `uses` is a required field, so Chord Ava cannot read an IR from a toolchain built before this change; it needs the toolchain rebuilt and vendored again. Whether the Chord language version moves is not decided here.
- Any new place in Chord where a phrase name may stand must record a use, or the IDE will not see it and a rename will miss it. For a name on a line, the site that checks the name is the site that records it, so the two cannot drift. A `{name}` marker was the exception: the loader decided which markers print a phrase and the compiler kept a copy of the rule. D11 ends that: the compiler decides and the loader splices what it is told, so for a marker too the thing that records a use is the thing that makes it print.
- `packages/story-loader` changes with this record (D11): how a description's markers are found when a game starts. It is a third package under `packages/` to change, approved by David's "B" of 2026-12-16, and it lands only with every story printing what it printed before (criterion 30).
- `packages/world-index` changes with this record (D9), and the World tab's Incomplete view is re-tested. It is a second package under `packages/` to change, approved by David's "b" of 2026-12-16.
- `packages/branch-tester` gains `renameEmittedClaims`, and `tools/ide/web/testing-surface` gains the page's side of a rename (D6). David's "A" of 2026-12-16 approved this. The rename is therefore a platform change as well, and it is discussed with David before it is built, as every `packages/` change is.
- What the IDE knows about phrases is as old as the last clean check (D4). Moving the uses onto the compose output later would be a new decision with its own record.
- A rename now changes a story's test tree as well as its source (D6). The Testing page and a rename can both change the tree. The tree has no unsaved state on the shell's side, because the page posts each change and the shell writes it at once (D6). What has to hold is that the page ends up holding the renamed claims, which is why the rename goes through it.
- The IDE now holds code that writes Chord. It is held to the compiler by tests (D6), not by sharing the grammar. A change to how phrases are written in Chord must run the IDE's phrase tests as well as the compiler's.
- `tools/ide/SharpeeIDE/Generated/SharpeeProtocol.swift` is regenerated because the generator writes both targets. The Swift head is retired and nothing there reads the new fields.
- The work tabs are seven. Every test that pins six is changed with the tab. Three were found on 2026-12-16 by searching `tools/ide/PaneHost.Tests` for the tab list and its count: `RightColumnRouteTests.cs:169`, the list of six names at `ReportGroupRouteTests.cs:139`, and the count of 6 at `PublishTests.cs:383`.
- `packages/chord` changes twice under this record: the phrase table (D1, D2, D10) and, later, the entry point that says where a phrase name may go (D8). The second is its own platform discussion.
- Some stories that compile today may not after D10. That is the point of it, and the list of them goes to David first.
- Part of ADR-358 D4 is built while ADR-358 is still DRAFT (D8). ADR-358 is not changed by this record. Its review takes the entry point and the service that exist as given, or changes them by a decision of its own. Its rule that the answer is quiet in prose meets the `{name}` marker, which is a phrase name inside prose; D8 leaves that to the discussion it names.
- Chord Ava gains a long-lived process, the completion service. ADR-358 D4's latency measurement is owed when the entry point is built: the answer has to arrive before the author's next keystroke.

## Session

69b6de, 2026-12-16. `docs/context/session-20261216-1232-main.md`.

b04c8a, 2026-12-16: the open questions interview. `docs/context/session-20261216-1927-main.md`.

6d1fba, 2026-12-16 to 2026-12-17: the sixth review, ADR-416, D11 and acceptance. `docs/context/session-20261216-2224-main.md`.
