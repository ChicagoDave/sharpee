# ADR-415: The compiler reports where each phrase is written and used, and Chord Ava edits phrases from that

**Planning**: OPEN

**Summary**: The Story IR's phrase table says, for every phrase the author named, where its name and each of its texts are written and in which of Chord's four written forms, and lists every place the name is used with the span of the name itself. The missing-phrase error is sited on the name, not the line, and is newly raised at the three places a phrase name was written unchecked (a rank's and a hunger band's `says`, a channel's `return phrase`). Chord Ava reads these through the generated protocol types and nothing else: it draws phrase names as pills, counts uses, and changes the source for the author (add, edit, rename everywhere, refuse a taken name) from a Phrases grid that is a seventh work tab and also a modal. Because the IR comes only from a clean check, what the IDE knows about phrases is as old as the last clean check. `packages/world-index` drops its own walk for phrase references and reads the compiler's uses, so there is one reader. The compiler also gains an entry point that says whether a phrase name may stand at the caret, reached through a completion service in the editor bridge: the first part of ADR-358 D4 to be built. A plan that changes the phrase table in the IR, the span of a phrase error, the work tabs, how the IDE writes Chord source for the author, or completion at the caret bears on this record.

**Status**: **DRAFT** (2026-12-16, session 69b6de). Written at David's "a" to: "Approve the `packages/chord` change with the uses in the Story IR, and I write the ADR before any code." The rulings quoted below are his, from issue 932; the wording of this record and the field names in D1 are Claude's. Its four open questions were answered by David in interview on 2026-12-16 (session b04c8a) and folded into D5, D6 and D8; none remains. Reviewed five times the same day (16, 17, 16, 17 and 18 of 21, each NEEDS WORK, each run finding things the one before missed; the fourth found that the first draft had misread `analyzer.ts:4094`, so there are four written forms, not three; the fifth found three places a phrase name is written unchecked, D10); the findings were fixed in this text, ten of them by further rulings of David's that day (a rename is all or nothing; it runs only on saved files; it needs a clean check; pills move with their names; `world-index` reads the compiler's uses, D9; an edit that lands in a fragment is saved as a rename is; a rename reaches the story's tests; the compiler has the last word on a rename; undo takes the whole rename back; a phrase's name is checked everywhere it is written, D10). Left open by design, each with where it is settled: the two fields D9 adds to a use record (Phase 1's first step); how Chord Ava reads and writes a test tree, and what undo does after later edits (before Phase 3 builds them); the shape of the compiler's answer in D8 (the Phase 5 discussion). Two assumptions have a test that can stop the work: that the parser can give a `{name}` marker's position (D2, Phase 1), and that the editor's undo can span files (D6, Phase 3).

**Date**: 2026-12-16

**Kind**: technical

**Scope**: packages/chord, packages/world-index, tools/repokit/src/commands, tools/ide/PaneHost, tools/ide/PaneHost.Tests, tools/ide/editor-bridge, tools/ide/SharpeeIDE/Generated, test-stories

## Parent

- **Issue 932** holds David's rulings of 2026-12-15 and 2026-12-16, each a dated comment. The plan is `docs/work/chord-ava-phrase-pills/plan.md`; its decisions D-1 and D-2 are answered by this record, D-7 is answered by D5, D-8 and D-9 by D6, and D-19 by D8 (all 2026-12-16).
- **ADR-411 D2** (the work tabs are six). It stands with one change: Phrases is a seventh (D5 here). Whoever flips this record from DRAFT to ACCEPTED adds a dated line under ADR-411 D2 in the same change. ADR-411 is not replaced, so its `**Planning**` line does not change.
- **ADR-411 D1** (the source is always in view). It stands and binds D5 and D6 here.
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
- That check is handed the whole statement's span, not the name's: `this.requirePhrase(stmt.phraseKey, stmt.span, scope.owner)` (`analyzer.ts:6291`). So `analysis.missing-phrase` underlines the line. It is called from fifteen places (searched at this record's fifth review): in `analyzer.ts`, the story header's prologue and description (`1650`), an action's refusals, its `otherwise` and its musts (`3478`, `3498`, `3501`), a `phrase` or `refuse` line (`6291`), a `win`, `lose` or `kill` line (`6767`), a `must` line (`6774`) and a refuse-when line (`6785`), plus the entry it hands to the entity modules (`5621`); and through that entry, a blocked exit, a deadly exit and a deadly room (`analyzer/entity/exits.ts:109`, `131`, `142`) and a character's lines (`analyzer/entity/character-lines.ts:203`, `207`, `314`). A `{name}` marker is checked separately (`checkPhraseMarkers`, `analyzer.ts:9089`).
- Three places where an author writes a phrase's name are not checked at all: a rank's `says <name>` (`analyzer.ts:4534`) and a hunger band's `says <name>` (`4596`) are copied into the IR as written, and no check was found for a channel's `return phrase <name>` (`IRChannelReturn`, `packages/chord/src/ir.ts:1900`; the code that builds it was not read through). A name there that matches no phrase is not reported today.
- The compiler registers a phrase at nine places (every `registerPhrase(` call in `analyzer.ts`, listed at this record's fourth review). Four are forms in which an author names a phrase:
  - an entry in a `define phrases` block (`analyzer.ts:4653`, in `collectPhrasesBlock`), under that block's locale, which need not be the default one;
  - its own `define phrase` block (`analyzer.ts:4668`, in `collectPhraseDecl`);
  - a `phrase <name>:` block in a thing's body, registered as `<thing>.<name>` (`analyzer.ts:4094`, over `e.decl.phraseOverrides`): the thing's own text for that name;
  - a `phrase <name>` line with its text indented under it, inside a clause (`analyzer.ts:4199`, in `collectInlineTexts`), registered as `<thing>.<name>` in a thing's clause and under the bare name elsewhere.
- The third form is also how a thing writes texts whose name is Chord's word and not the author's: `detail`, `room name`, and the channels `present`, `entered`, `exited` and `disappeared` (`analyzer.ts:282`, `4029` to `4092`). Until its fourth review this record called `analyzer.ts:4094` "a changed standard message" and counted three forms; that was a misreading carried from its first draft.
- The other five the author never names: a description and a first-visit text (`analyzer.ts:4001`, `4010`), a manner text (`4158`), the text under a `kill` line, keyed by where it stands (`4211`), and a timer turn's text (`7905`).
- The IDE's projection of the IR keeps a phrase's name and span and nothing else: "Phrase bodies (strategies, variants) are deliberately not projected" (`tools/repokit/src/commands/protocol-projection.ts:163`).
- The IDE gets an IR only from a clean compile: `ComposeCheck.Result.Ir` is "null when it failed or printed none" (`tools/ide/PaneHost/Shell/ComposeCheck.cs:28`).
- A span names its file when that is not the main file (`packages/chord/src/span.ts:21`).
- One reader of phrase references exists already, found at this record's second review (D9 retires it). `packages/world-index/src/prose.ts:150` (`collectReferences`) walks the IR's statements for any `phraseKey` and keeps the first reference to each key, with the thing it hangs off and the clause that fires it. It feeds the World tab's Incomplete view (`incomplete.ts:353`, `document.ts:319`). It keeps no span of the name and no second reference, and its own comment says some passages "are reached through machinery this walk does not model" (`prose.ts:120`).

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
}
```

- A phrasebook entry (`IRPhrasebook.entries`) is an `IRPhrase` and carries `nameSpan`, `written` (`entry`) and its texts' spans the same way; a reader knows it is a phrasebook's by the table it is in. Only a phrasebook the story defines has entries in the IR. A phrasebook brought in by `use phrasebook` keeps its entries in the platform's packaged books (`analyzer.ts:4772`, `collectUsePhrasebook`), so its entries have no place in the story's source.
- An entry in a `define phrases` block for a locale that is not the default one sits in that locale's table and carries the new fields the same way. `uses` is resolved against the default locale only, as the compiler's check is.
- A phrase the author did not name carries none of the new fields: a description, a first-visit text, a manner text, a `kill` line's text, a timer turn's text, and a thing's `phrase <word>:` block whose word is Chord's (`detail`, `room name`, `present`, `entered`, `exited`, `disappeared`). That absence is how a reader tells an author's phrase from the rest, and it is the compiler that decides it: the IDE keeps no list of Chord's words.
- A thing's own text for a name is written in either of two forms, a `phrase <name>:` block in the thing's body (`thing-block`) or a `phrase <name>` line with its text under it in one of the thing's clauses (`inline`). Both are registered as `<thing>.<name>`, and wherever this record says "a thing's own text" it means both.
- A `phrase <name>` line with its text under it is both where that phrase is written and a use of it: its name span is the phrase's `nameSpan` and is also in `uses`. A `phrase <name>:` block in a thing's body is where the text is written and is not a use.
- A use is recorded at every site where the compiler checks a phrase name, on a line or as a marker, and at no other. D10 adds the three places an author writes a name that are not checked today, so nothing an author writes is left out. `place` has two values because that is all a reader needs so far; a finer split is not carried until something reads it. (The field was `in` when this record was drafted and `site` for an hour at its review on 2026-12-16. `in` is a reserved word in Swift, one of the two generated targets. `site` already names a different thing in the same generated protocol: `MentionEdge.site` is a `ProseSite`, `packages/world-index/src/roles.ts:59`.)
- `phrase` names the text the use prints, and a thing's own text wins. At run time a line in a thing's clause prints that thing's own text under the name when it has one, and the story-wide phrase otherwise: `const overrideKey = ctx.it && table[`${ctx.it}.${key}`] ? `${ctx.it}.${key}` : key` (`packages/story-loader/src/runtime/phrases.ts:115`, read 2026-12-16). The compiler's own check looks for the bare name first (`analyzer.ts:8965`), but that settles only that the name exists. So when a thing has its own text under a name and a story-wide phrase has the same name, every use of the name in that thing's clauses is reported under `<thing>.<name>`, not only the line the text is written on. Not read, and so an assumption: a use in a clause that belongs to no thing at compile time (a trait's, an action's, a sequence's) is reported under the bare name, though the thing it runs for may have its own text. Phase 1's test on the stationer story is the check.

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
  { name: need-brush,   phrase: need-brush,   place: line,   span 180:38–180:48 }
```

### D2 — A missing phrase is underlined at its name

`analysis.missing-phrase` and `analysis.phrasebook-partial-coverage` are sited on the name's span. The parser keeps the span of each phrase name it reads, which is what D1's `uses` needs as well, so the two are one change.

For a `{name}` marker the span exists already where the prose is read: the parser gives every marker its own span (`TextMarker.span`, `packages/chord/src/ast.ts:973`, found at the fifth review), and the analyzer keeps the parsed markers beside each text (`variantMarkers`, `analyzer.ts:4730`). The IR drops it, keeping the markers as words in order (`IRPhraseVariant.markers: string[]`, `packages/chord/src/ir.ts:1451`). Not read: whether that span covers the braces or only what is between them, and whether it is right on the later lines of a text of several lines. Phase 1's test settles both: it asserts by line and column the span of a marker on the second line of a description of several lines, and of two markers on one line. If the parser's span cannot give those, the work stops for a ruling.

Every recorded output that D1 or D2 moves is listed in a census, and the census is reviewed before any of it is re-recorded: each test that pins the old span, and each snapshot or golden file that holds a phrase table (eight test files under `packages/chord/tests` use snapshots or goldens, and `packages/world-index/tests/corpus-shape.test.ts` does; found 2026-12-16 by searching for them, not opened one by one). A line that moves for any other reason is a regression and stops for a ruling.

### D3 — The IDE reads it through the generated protocol types and has no reader of its own

The projection (`tools/repokit/src/commands/protocol-projection.ts`) gains each phrase's strategy word, verbatim mark, texts with their spans, `nameSpan`, `written`, and the table's `uses`. Its sentence "Phrase bodies … are deliberately not projected" is removed. `repokit protocol` regenerates both committed targets (ADR-352).

Chord Ava finds a phrase name in the source only from these spans. It holds no pattern, table or parser of its own that says where a phrase name may stand.

### D4 — The uses travel in the Story IR

David, 2026-12-16: "a". The alternative, carrying them on the compose output beside the errors so they are current at every check, was not chosen; it would have brought `packages/devkit` and `packages/ide-protocol` into the change.

The cost, accepted: the IR comes only from a clean check, so while the story has any error the IDE's pills, counts and grid are those of the last clean check. Two things follow.

- Pills stay on their names and move with them. Chord Ava keeps each reported span as an anchor in the editor's document, so a pill moves with its name as the author types, through an error as well. A name typed since the last clean check is not a pill until the next one (David, 2026-12-16: "a", to "They stay on their names and move with them as the author types"; dimming the pills, or removing them, while the story has an error was not chosen).
- A rename needs a clean check of the story as it stands. While the story has an error, or the last clean check was of an earlier text, the grid refuses the rename and says the story must check clean first, because the IDE could not be sure it had every use (David, 2026-12-16: "a", to "No. A rename needs a clean check of the story as it stands"; renaming from the last clean check's places and leaving a later use to show as a missing phrase was not chosen). With D6's rule that every file is saved first, a rename works from the compiler's reading of exactly the saved text.

### D5 — Phrases is a seventh work tab, and the same grid opens as a modal

- The grid's columns are the count of uses, Name, Text. An author may write every phrase there and types both the Name and the Text.
- The count is the places that print the phrase's text: every line that names it and every `{name}` marker. A thing's own text under the name (in either of its two forms, D1) and a phrasebook entry under the name are not counted; they are other places the name is written, not uses of this phrase (David, 2026-12-16: "a", to "Count neither"). D1 already lets a reader tell them apart: a use whose `phrase` is `<thing>.<name>` belongs to that thing's own text, and a phrasebook entry is a definition and is never in `uses`. A phrase's count is therefore the number of `uses` records whose `phrase` is that phrase's own key. A plain line that names the phrase inside a thing that has its own text under the name prints the thing's text (D1), so it is not counted for the story-wide phrase either.
- The tab is always there. The modal is the same control and opens over the right column; until issue 897 gives it a key it opens from a menu item.
- Neither opens in the editor's place (ADR-411 D1).
- A phrase with several texts lists each of them under a control that names its strategy in Chord's own word.
- Writing a phrase where it is used (a card under the line) is kept beside the grid; neither replaces the other.

### D6 — Chord Ava writes phrase source for the author, as computed edits

- Every change the grid or the card makes is computed as a list of source edits from D1's spans and applied by the window as one undo step. This is the way the World tab already changes source (`tools/ide/PaneHost/Shell/WorldSourceEdit.cs`).
- A rename changes the name where it is written and at every use. A rename to a name that exists is refused and nothing changes.
- A rename also changes the name on a thing's own text under it (in either of its two forms, D1) and on a phrasebook entry under it, so the story plays the same afterwards: the thing still prints its own text and the phrasebook still voices the phrase (David, 2026-12-16: "a", to "Yes, both go with it"). A plain line that names the phrase inside such a thing, which prints the thing's own text (D1), is renamed with it. These are not in D5's count, so a rename can change more places than the count shows. It follows that a name is also taken, and the rename refused, when a thing whose own text would be renamed already has a text under the new name, or a phrasebook whose entry would be renamed already has an entry under it.
- A rename reaches imported `.chord` fragments: the name is changed wherever it is written or used, in whichever file. Every file the rename changed is saved at once, the story file included, so the disk never holds half a rename and the next check reads one consistent story (David, 2026-12-16: "a", to "Change them and save them at once"). The reason is that the compiler reads fragments from disk (`tools/ide/PaneHost/Shell/ShellWindow.EditCheck.cs:10`), so an unsaved fragment would leave the check reporting missing phrases. The cost, accepted: a save the author did not ask for (of the rename alone, by a later point). When he gave this ruling David also accepted an undo step in each file and taking a rename back by renaming back in the grid; his ruling on undo below, later the same day, replaces that.
- Undo takes the whole rename back. Pressing undo straight after a rename puts back every file the rename changed, the source, the imported fragments and the tests, together, and saves them, so the disk and the editor are as they were before the rename (David, 2026-12-16: "b", to "Undo takes the whole rename back, in every file"; a rename that cannot be undone from the editor, and an undo step in each file, were not chosen). Assumed and not looked into: that the editor's undo can hold one step that spans several files and files on disk. The check is Phase 3's test for criterion 24; if the editor cannot do it, the work stops for a ruling. Settled with David before Phase 3 builds it: what undo does when one of those files has been edited since the rename, and what redo does.
- A rename also changes an entry under the name in a `define phrases` block for another locale, for the reason the two cases above were ruled: left behind, that locale's text would belong to no phrase. This case is Claude's extension of those rulings, made at the fourth review and told to David, not ruled by itself. What the grid shows of another locale's text is a plan decision before Phase 3.
- A phrasebook brought in by `use phrasebook` cannot be renamed into, because its entries are the platform's and not in the story's source (D1). No packaged phrasebook is registered today: `PHRASEBOOK_REGISTRY` is created empty (`packages/chord/src/phrasebooks.ts:28`) and nothing under `packages/` outside tests adds to it (searched 2026-12-16), so `use phrasebook` cannot compile and the case cannot arise. What a rename does about a name a packaged phrasebook voices is decided when the first one exists.
- A rename reaches the story's tests. A test card can claim that a turn printed a phrase, as `emitted <name>` in the card's `states` list (`packages/transcript-tester/src/assertion-core.ts:185`; a card's shape as in `test-stories/ferry/ferry.tests/frymain1.json`). Every such claim in the story's test tree that names the renamed phrase is rewritten, in the same all-or-nothing change as the source (David, 2026-12-16: "a", to "Yes, in the same all-or-nothing change"). A claim may write the name bare or with its thing in front (`<thing>.<name>`; a bare name matches the last part of a qualified one, `assertion-core.ts:338`); both are rewritten, and a claim that names anything else is left alone. The tree's files are read and written through the tree document's own reader and writer (`packages/branch-tester/src/tree-document.ts`), never as text. Not looked into, and settled before Phase 3 builds it: how Chord Ava calls that reader and writer. If it needs a new command or a change under `packages/`, that is a platform change discussed with David first, and this record's Scope gains the path by a dated line.
- A rename runs only when every file it would change is already saved. If the story file or an imported fragment it would change has unsaved edits, the rename is refused, nothing changes, and a line names the file to save first (David, 2026-12-16: "b", to "Refuse in both cases"). So the save a rename makes holds the rename and nothing else of the author's. For a fragment this is also a matter of correctness: the compiler read it from disk, so the places it reported are places in the saved text.
- A rename is all or nothing. Its steps, in order: the rename is refused if the story has no clean check of its text as it stands (D4); every file's edits are computed, the test tree's files among them; the rename is refused if a file it would change has unsaved edits; it is refused if the name is taken; each changed file is saved; the saved story is checked by the compiler. If a save fails, the files already saved are put back as they were, nothing is renamed in the editor, and a line says which file could not be saved (David, 2026-12-16: "a", to "All or nothing").
- The compiler has the last word on a rename. If the check that follows the saves is not clean, or its IR does not hold the phrase under the new name with the uses it had, every file is put back as it was and the grid shows the compiler's reason (David, 2026-12-16: "a", to "Yes. The compiler checks it, and a failed check puts everything back"). This is how a new name that is one of Chord's words is refused without the IDE keeping a list of them (D3). Not covered by it, and a plan decision before Phase 3: a name with a dot in it, which Chord reads as a platform message's and may accept.
- Every other edit the grid or the card makes (a changed text, an added text, an added phrase) follows the same rule where it lands in an imported fragment: it is saved at once, it is refused if that fragment already has unsaved edits, and if the save fails the edit is taken back and a line says so (David, 2026-12-16: "a", to "The same rule as a rename"). Chord Ava then starts a check itself, because today an edit to any file but the story file starts none (`NoteEditForCheck`, `tools/ide/PaneHost/Shell/ShellWindow.EditCheck.cs:57`); without it the grid would keep the old text until the author next typed in the story file. An edit that lands in the story file is ordinary unsaved text, as if typed. The reason is the same as for a rename: the check while typing starts only from the story file and reads fragments from disk, so an unsaved change in a fragment is not checked and the grid would go on showing the old text.
- A phrase's name is ordinary text in the editor. A pill is how the name is drawn, not a locked token.
- Only the grid renames. Retyping a name in the source changes that text and nothing else (David, 2026-12-16: "a", to "No. Only the grid renames"): on a line that uses the phrase it points that line at another phrase, and where the phrase is written it leaves the uses reported as missing until the author fixes them or renames in the grid. This is how his ruling of 2026-12-15 ("keys are just text, but if the user changes it, the corresponding blocks also change") is carried out: the change that carries through is the one made in the grid.
- The IDE writes Chord, so it can write Chord the compiler refuses. Every kind of edit therefore has a test that composes the edited story with the real compiler and reads the result back from the IR (see Test requirements). An edit kind with no such test is not built.

### D7 — What this record does not decide

How a pill, the card and the grid look and behave beyond D5 and D6 is ruled phase by phase in the plan and recorded on issue 932: which names are pills, what a click does, where a new `define phrases` section or a moved-out `define phrase` block is written, the rule for a name made from the text, `first-time` and a third text, what SHIFT-ENTER writes, and how the Phrases tab stands beside the Index tab, which already lists every phrase the story declares (`tools/ide/PaneHost/Shell/IndexPaneView.cs:26`). A ruling there that turns out to constrain later work gets a dated line here.

### D8 — The compiler says where a phrase name may go, and the type-ahead asks it

David, 2026-12-16: "a", to "Build the compiler's completion entry point now, for phrase names." The alternative, opening the list from what the check already reports (a word reported as a missing phrase, or a reported use), was not chosen; it needed no further platform change, but it could not open on an empty spot and it waited for the check's pause.

- `packages/chord` gains the entry point ADR-358 D4 describes: the whole text and a caret position in, an answer out, nothing kept between calls, and the unfinished line under the caret tolerated. Here it answers one thing: whether a phrase name may stand at the caret, and if so the story's phrase names. No such entry point exists today (read 2026-12-16: nothing under `packages/chord/src` or `tools/ide/editor-bridge/src` does completion; the bridge holds `lexer-server.ts` alone).
- It is the first part of ADR-358 D4's entry point to be built, not a second one beside it. ADR-358's own build extends this one.
- Chord Ava reaches it through the completion service ADR-358 D4 names: a long-lived Node process in `tools/ide/editor-bridge` beside the lexer service, one JSON request and response per line. ADR-358 marks its protocol and the service's lifecycle (rising request ids, the ready line, one restart) "proposed at review, 2026-10-04", not ruled; they are the starting point here and are confirmed or changed in the Phase 5 discussion. The Swift head is retired, so Chord Ava is the only head that starts it.
- The type-ahead list opens where the compiler says a phrase name goes, as the author types, on an empty spot too. "Write new text" at the foot of the list is the IDE's own row, not an entry the compiler returns. D3 holds: the IDE keeps no list of positions.
- Not built here: ADR-358's help balloons, help catalog and guides, and completion of anything but a phrase name.
- This is a second `packages/chord` change, in the plan's Phase 5, and it is discussed with David before it is built. That discussion settles two things this record leaves to it: what the answer carries beyond the names (in ADR-358 D4 each entry has a help key and what follows it, and the answer has a balloon key), and whether the list opens inside an open `{` in prose, where ADR-358 D4 says the answer is quiet.

### D9 — One reader of phrase uses: `world-index` reads the compiler's

David, 2026-12-16: "b", to "Move it onto the compiler's uses in this plan." Leaving `world-index`'s own walk in place with a note and an issue was not chosen.

- `packages/world-index/src/prose.ts` drops `collectReferences`, its walk of the IR's statements for `phraseKey`, and reads `ir.phrases.uses`. After this there is one reader of where a phrase is used, the compiler, and nothing can disagree with it. Code that reads the key on one statement it already holds is not such a reader and is left alone: `packages/world-index/src/branches.ts` and `story.ts:258`, `packages/character/src/apply-compiled.ts:147`, `packages/branch-tester/src/derived-runner.ts` (all read 2026-12-16).
- The walk gives the Incomplete view two things `uses` as drawn in D1 does not carry: the thing a passage hangs off, and what fires it (`on opening`, `topic`, `action winding`; `prose.ts:169` to `193`). So each use record also says which thing's block it is in and what fires the line it is on. The compiler has the thing where it checks the name (`scope.owner`, passed at `analyzer.ts:6291`). What fires the line was not read at that site and is an assumption; an `on` or `after` clause already has a compiler-assigned id that names its owner and its head (`IROnClause.id`, `packages/chord/src/ir.ts:1313`), which may carry it in place of a worded `firedBy`, and how topics and actions are identified was not read. The two fields below are Claude's proposal and are settled as Phase 1's first step, with David, before the phrase table is changed:

```ts
export interface IRPhraseUse {
  // …name, phrase, span and place, as in D1…
  /** The thing whose block the use is in, by its IR id. Absent for a use in no thing's block. */
  owner?: string;
  /** What fires the line the use is on, as `world-index` words it today. Absent where nothing does. */
  firedBy?: string;
}
```

- `ProseSite` and the document `sharpee world-index` writes keep their fields, so the generated protocol does not change on this account.
- What the Incomplete view says will change, and that is expected: the walk covered a thing's `on` and `after` clauses, its topics, and actions, and kept the first reference in its own order; `uses` covers every place the compiler checks a name and is in source order. A passage the walk never reached gains the thing it hangs off and what fires it, and a passage used in several places may be attributed to a different one. Every line of `world-index`'s recorded output that moves is listed in a census, reviewed before it is re-recorded, as in D2.

### D10 — A phrase's name is checked everywhere an author writes it

David, 2026-12-16: "A", to "The compiler starts checking them, and records them as uses." Recording them without a check, and leaving them out, were not chosen.

- The compiler checks the name at the three places it does not today (Context): a rank's `says <name>`, a hunger band's `says <name>`, and a channel's `return phrase <name>`. A name there that matches no phrase is `analysis.missing-phrase`, sited on the name as D2 says, and each is a use in D1's `uses`. If reading the channel's code in Phase 1 shows it is checked already, only the use is added there.
- After this, "every site where the compiler checks a phrase name" (D1) and "every place an author writes a phrase's name" are the same set, which is what the count and a rename need.
- This is a new compiler error and a change to the language's behaviour beyond what David approved for Phase 1 before this ruling: a story that names a missing phrase in one of those places compiles today and will not afterwards. Before the change lands, every story in the repository that newly errors is listed (the test stories, the stories under `stories/`, and the compiler's own fixtures) and the list is shown to David; nothing in it is changed to make it compile without his word.

## Acceptance criteria

1. Composing a story with phrases in all four written forms prints an IR in which each author-named phrase has `nameSpan` and `written`, each of its texts has a span, and a phrase the author did not name has none of them: a description, and a thing's `phrase detail` and `phrase entered` blocks among them.
2. For every site where the compiler checks a phrase name, `uses` holds one record whose span covers exactly the name.
3. A story that names an undefined phrase reports `analysis.missing-phrase` with a span that covers exactly that name.
4. A name used in the main file and written in an imported fragment, and the other way round, are both reported, each span naming its file.
5. `repokit protocol --check` reports both generated targets fresh, and the projection's compile-time proof still holds.
6. In Chord Ava, a rename made in the grid changes the definition and every reported use, the story composes clean afterwards, and the count is unchanged; a rename to a taken name changes nothing.
7. The source editor is visible with the Phrases tab selected and with the modal open.
8. Asked at a caret where a phrase name may stand, an empty spot included, the compiler's entry point answers with the story's phrase names; asked at a caret where none may, it offers none. The text need not compile cleanly.
9. In Chord Ava the type-ahead list comes from the completion service's answer and from nothing else; with the service stopped, no list opens and editing goes on.
10. A phrase's count in the grid is the number of `uses` records whose `phrase` is that phrase. A thing's own text under the name, a plain line naming it inside that thing, and a phrasebook entry under the name add nothing to it.
11. Renaming a phrase that a thing has its own text under and a phrasebook has an entry under changes all of them. The story composes clean afterwards, and the IR shows the thing's own text and the phrasebook entry under the new name.
12. A rename is refused, and no file changes, when a thing whose own text would be renamed already has a text under the new name, or a phrasebook whose entry would be renamed already has an entry under it.
13. After a rename of a phrase that is written or used in an imported fragment, every changed file is saved: composing the story from disk straight afterwards is clean, and each file's spans show the new name.
14. Retyping a phrase's name in the editor, where it is written or where it is used, changes no other text in any file.
15. When one of a rename's saves fails, every file on disk and the editor's text are as they were before the rename, and the author is told which file could not be saved.
16. A rename that would change a file with unsaved edits, the story file or a fragment, is refused: no file on disk and no text in the editor changes, and the author is told which file to save first.
17. While the story has an error, a rename in the grid is refused and nothing changes; after the error is fixed and the story checks clean, the same rename goes through.
18. A pill stays on its name when text is typed above it or before it on its line, with the story checking clean and with it in error; a name typed while the story is in error is not a pill until the next clean check.
19. A text changed in the grid for a phrase written in an imported fragment is on disk straight afterwards, and the check Chord Ava starts shows it in the grid with nothing typed in the story file; the same edit is refused, with nothing changed, when that fragment has unsaved edits. The same change to a phrase written in the story file leaves the story file unsaved.
20. `packages/world-index/src/prose.ts` holds no walk of the IR's statements: `collectReferences` is gone and every passage's thing and firing clause come from `ir.phrases.uses`. Every passage the old walk attributed is still attributed, and each one whose thing or firing clause changed is in the census. The other places in `packages/world-index` that read a statement's own `phraseKey` are not walks for uses and stay: what a branch answers or refuses with (`branches.ts:330` to `547`) and an ending's id (`story.ts:258`).
21. A test card that claims `emitted <name>` passes before a rename of that phrase and passes after it, with the claim naming the new name; a claim written with its thing in front is rewritten the same way; a claim that names anything else is byte for byte as it was.
22. A rename to a name the compiler refuses where the phrase is used (`present`, on a phrase that a `phrase` line names) leaves every file on disk and the editor's text as they were, and the grid shows the compiler's own message.
23. Renaming a phrase that also has an entry in a `define phrases` block for another locale renames that entry too, and the IR shows it under the new name in that locale's table.
24. After a rename that changed the story file, an imported fragment and a test card, one undo leaves every one of those files, on disk and in the editor, byte for byte as it was before the rename, and the story checks clean.
25. A rank's `says`, a hunger band's `says` and a channel's `return phrase` that name an undefined phrase each report `analysis.missing-phrase` with a span that covers exactly the name; naming a defined phrase, each is in `uses`, is counted, and is changed by a rename of that phrase.

## Test requirements

- `test-stories/stationer` (new; it does not exist on 2026-12-16 and is written in the plan's Phase 1) is the story every test here reads. It holds a thing's own text in each of its two forms (on two things) and a phrasebook entry, all under a story-wide phrase's name, a plain line naming that phrase inside each of those things, a thing with `phrase detail` and `phrase entered` blocks, a `define phrases` block for a second locale that repeats one name, and a fragment that writes one phrase the main file uses and uses one the main file writes. Its test tree holds a card that claims `emitted` a story-wide phrase by its bare name, one that claims a thing's own text with the thing in front, and one that claims something that is not a phrase.
- `packages/chord/tests/phrase-uses.test.ts` (new) compiles the stationer story through the real compiler and asserts criteria 1 to 4 by file, line and column, and that a plain line inside a thing with its own text is reported under `<thing>.<name>`.
- `tools/ide/PaneHost.Tests` asserts criteria 10 to 14 on a scratch copy of the stationer story: the counts against the story's test set; each rename composed from disk by the in-repo CLI and read back from the IR; each refusal by the files' text being unchanged; and criterion 14 by retyping a name in the headless window's editor and comparing every file's text. Criterion 15 is asserted with the fragment made read-only on disk, so the real save fails: every file's bytes and the editor's text equal what they were. Criterion 16 is asserted twice, with an unsaved edit in the story file and with one in the fragment. Criterion 17 is asserted on a scratch copy given an undefined name, then with the name fixed. Criterion 18 is asserted in the headless window by the pills' places after each edit. Criterion 24 is asserted in the headless window: the rename, one undo, then every file's bytes on disk and the editor's text compared with copies taken before the rename, and a check of the story. Criterion 23 is asserted from the IR after the rename. Criterion 22 is asserted with the real compiler's refusal (`analysis.channel-pushed`, `packages/chord/src/analyzer.ts:6282`), by every file's bytes and by the message shown. Criterion 21 is asserted by walking the scratch copy's test tree with the real walker before the rename and after it, and by comparing the untouched claim's card byte for byte. Criterion 19 is asserted by the fragment's bytes on disk after the edit, by the grid's row after the next check, and by the story file's unsaved mark.
- `tools/repokit/src/commands/protocol.test.ts` pins the new fields.
- For D10, `packages/chord/tests/phrase-uses.test.ts` compiles a fixture with a rank, a hunger band and a channel, once naming defined phrases and once naming undefined ones, and asserts criterion 25's errors and uses by line and column. The list of stories that newly error is produced by composing every story in the repository before and after the change, and is reviewed by David before the change lands.
- `packages/world-index` has a test that fails when `src/prose.ts` reads `phraseKey` or walks a statement tree (a fixture that does is committed with it, so the test is known to fail on the thing it exists to catch; it does not look at `branches.ts` or `story.ts`, which read a statement's own key by right), and its prose tests assert each passage's thing and firing clause on a test story, the stationer story among them. The census for D9 lists each recorded line that moved, old and new.
- The census for D2 lists each test whose expected span moved, with the old and new span.
- `tools/ide/PaneHost.Tests` composes the stationer story with the in-repo CLI, not a stand-in, for every assertion about rows, counts and edits. Each edit kind in D6 has a test that applies the computed edit, composes the result with the real compiler, and asserts on the IR it returns.
- A `packages/chord` test calls the entry point on the stationer story's text at named carets and asserts criterion 8, an unfinished line among them. A `tools/ide/editor-bridge` test starts the real service process and asserts on its responses. The `tools/ide/PaneHost.Tests` type-ahead tests drive that real service, not a stand-in, and assert criterion 9.
- No test reads a real story; the stationer story follows `test-stories/README.md` and cites no decision record.

## Consequences

- The Story IR grows for every story, by one record per use and three small fields per phrase. The additions are additive and no reader for an older IR is written. Assumed, not yet checked: nothing at run time reads them and `packages/story-loader` needs no change. The check is Phase 1's: the story-loader suite passes with no file under `packages/story-loader` changed, and `validateIR` (`packages/chord/src/validate-ir.ts`, which the loader also calls) raises nothing new on the stationer story. `IR_FORMAT` (`'story language 7'`, `packages/chord/src/ir.ts:36`) has moved only when a loader must refuse an IR that lacks something; the loader reads none of this, so by that precedent it does not move. `uses` is a required field, so Chord Ava cannot read an IR from a toolchain built before this change; it needs the toolchain rebuilt and vendored again, which is the plan's Phase 2 entry state. Whether the Chord language version moves is not decided here.
- Any new place in Chord where a phrase name may stand must record a use, or the IDE will not see it and a rename will miss it. The site that checks the name is the site that records it, so the two cannot drift.
- `packages/world-index` changes with this record (D9), and the World tab's Incomplete view is re-tested. It is a second package under `packages/` in Phase 1, approved by David's "b" of 2026-12-16.
- What the IDE knows about phrases is as old as the last clean check (D4). Moving the uses onto the compose output later would be a new decision with its own record.
- A rename now changes a story's test tree as well as its source (D6). The IDE's Tests tab and a rename can both write the tree's files; a rename is refused while the tree has unsaved changes, by D6's rule for every file it would change.
- The IDE now holds code that writes Chord. It is held to the compiler by tests (D6), not by sharing the grammar. A change to how phrases are written in Chord must run the IDE's phrase tests as well as the compiler's.
- `tools/ide/SharpeeIDE/Generated/SharpeeProtocol.swift` is regenerated because the generator writes both targets. The Swift head is retired and nothing there reads the new fields.
- The work tabs are seven. The two route tests that pin six are changed with the tab.
- `packages/chord` changes twice under this record: the phrase table (D1, D2, D10) and, later, the entry point that says where a phrase name may go (D8). The second is its own platform discussion.
- Some stories that compile today may not after D10. That is the point of it, and the list of them goes to David first.
- Part of ADR-358 D4 is built while ADR-358 is still DRAFT (D8). ADR-358 is not changed by this record. Its review takes the entry point and the service that exist as given, or changes them by a decision of its own. Its rule that the answer is quiet in prose meets the `{name}` marker, which is a phrase name inside prose; D8 leaves that to the Phase 5 discussion.
- Chord Ava gains a long-lived process, the completion service. ADR-358 D4's latency measurement is owed when the entry point is built: the answer has to arrive before the author's next keystroke.

## Session

69b6de, 2026-12-16. `docs/context/session-20261216-1232-main.md`.

b04c8a, 2026-12-16: the open questions interview. `docs/context/session-20261216-1927-main.md`.
