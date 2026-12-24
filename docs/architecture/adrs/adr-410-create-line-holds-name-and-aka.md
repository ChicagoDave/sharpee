# ADR-410: The `create` line holds the name and its aka words, and nothing else

**Planning**: IMPLEMENTED

**Summary**: A Chord block's aka words are part of its head line: `create the jars aka crocks, pots`, and `rooms Cell 1 to 3 aka cell` for a room group. The head holds nothing else, so the kind always goes on line 2. The `aka` body line is removed (`parse.removed-aka-line`), and ADR-362 D1's folded kind (`create the Den, a room`) is removed (`parse.removed-folded-kind`). The kind still leads the block's composition lines (ADR-359 D1), and the rest of the block is in any order. Every in-repo story migrates by hand within Chord 4.2.0. This bears on chord's parser, `chord.ebnf` and removed-forms registry; devkit's lens fix, which writes aka words; the IDE heads' templates, generators and lexer corpus; and every in-repo `.story` file and inline test story.

**Status**: **ACCEPTED** (David, 2026-11-28, session 2eb181: "yes, accept and commit"). The rulings it records are his, quoted in Context.

**Date**: 2026-11-28

**Implemented**: 2026-11-28 (aca0031b4, 73844423b). It shipped in Chord 4.3.0 with Sharpee 5.8.0 (45227ac0b).

**Kind**: technical

**Scope**: packages/chord, packages/devkit, packages/story-loader, packages/branch-tester, packages/world-index, tools/ide/SharpeeIDE, tools/ide/SharpeeIDETests, tools/ide/PaneHost, tools/ide/PaneHost.Tests, tools/ide/web/testing-surface, stories, branch-stories, test-stories

## Parent

- **Supersedes ADR-362 D1** (the kind line folds onto the `create` line). ADR-362's D2 (`exits:` lines), D3 (nothing else folds), D4 (folding is parsing only) and D5 (a head ends where its form ends) stand. D5's end-of-head check now ends the head at the name or at its aka words.
- **Keeps ADR-359 D1**: every block names one kind, and the kind leads its composition lines. ADR-359 D1's remark that "other lines, such as `aka`, may come before the kind line" no longer has an aka example, because aka is no longer a line.
- **Arose in ADR-409's Phase 5.** The Singular/plural lens card adds a word to a thing's aka words (ADR-409 D5, D7.4), and it needed one place to write it.

## Context

Before this record, chord's `parseCreateBody` (`packages/chord/src/parser.ts`) accepted an `aka` line anywhere in a block: before the kind, after it, after the blank line, and more than once. The corpus used all of these. Across 309 `.story` files, a read-only count on 2026-11-28 found the 3,247 aka lines in these positions:
- 1,093 sat right under the kind line;
- 1,890 sat further down, such as Sailing's Marigold, where the aka line was the block's twelfth;
- 169 sat right under `create`;
- the rest sat in other positions, including one after a blank line.

No block had two aka lines.

The lens fix needed one place to put an added aka word, and a reader needs one place to look for a thing's other names. David ruled in four steps on 2026-11-28, and only the last stands:
1. "aka line must be the second line or as a part of the create line with a comma". Chord's parser did not hold that rule, and David chose to fold the parser change into ADR-409's Phase 5 ("b").
2. On the comma, "a": the head's comma carries the kind or the aka words, never both.
3. After reading compiled scenarios (`docs/work/create-patterns/aka-placement-scenarios.md`): "'create the jars aka crocks' on first line, kind on second, then open...but aka has to be a part of the create".
4. "no more kinds on first line - we restrict it to create thing aka list".

On the migration, David chose "b": every edit hand-written, as in ADR-409's Phase 2.

## Decision

**D1 — The `create` line holds the name and, optionally, `aka` with its words.** The words are comma-separated and run to the end of the line, with no comma before `aka`. The name ends at the word `aka`.

```chord
create the jars aka crocks, pots
  a thing, plural
  in the Hall

  Glazed jars stopped with corks.
```

```ebnf
create       = "create" name [ aka-words ] NL >>> { create-line } ;
aka-words    = "aka" alias { "," alias } ;
room-group   = "rooms" stem NUMBER "to" NUMBER [ aka-words ] NL >>> { group-line } ;
```

A `rooms` group's line takes its aka words the same way: `rooms Cell 1 to 3 aka cell` gives each room of the group the word. `aka` with no word after it is `parse.aka-words`.

**D2 — The `aka` body line is removed.** An `aka` line anywhere in a block or group body is `parse.removed-aka-line`, reported at that line. The message names the head form: "An `aka` line was removed — the aka words are part of the `create` line, after the name: `create the jars aka crocks, pots`." For a room group, it names the `rooms` line. The line's words are still collected, so the analyzer does not report them a second time.

**D3 — The folded kind is removed (supersedes ADR-362 D1).** A comma after the name is `parse.removed-folded-kind`: "A kind on the `create` line was removed — the `create` line holds the name and its aka words (`create the jars aka crocks`), and the kind goes on the next line." That covers both `create the Den, a room` and `create the jars, aka crocks`. Whatever follows the comma, a composition line or aka words, is still read, so the block reports only the removal and not a missing kind too.

**D4 — The kind is line 2, and the rest of the block is open.** The kind leads the composition lines, as ADR-359 D1 requires, and every other line may come in any order. A placement line written before the kind line is still legal, because it is not a composition line.

**D5 — Both removals are removed forms.** Each removal is an entry in `packages/chord/src/removed-forms.ts`, with its form, replacement, example and message, and `tests/removed-forms.test.ts` compiles each example and expects its code. The rule's own cases are in `packages/chord/tests/aka-placement.test.ts`.

**D6 — The language version stays 4.2.0.** Chord 4.2.0 (ADR-409) is unpublished, so this change rides that version rather than taking one of its own.

*Amended 2026-12-01 (David, session 755939: "we made a syntax change with aka on first line, so Chord bumps to 4.3.0").* At the cut alongside Sharpee 5.8.0 this change took its own number, Chord 4.3.0. 4.2.0 is ADR-409's singular and plural surface alone and was never published. The EBNF pin hash did not move; `packages/chord/src/version.ts` and `docs/architecture/chord-grammar-changes.md` carry the entry.

**D7 — Every in-repo story migrates by hand.** This covers every `.story` file under `stories/`, `branch-stories/`, `test-stories/` and the package and tool fixtures, plus the inline story text in package and IDE tests.
- **The edits:** each aka line's words join its head line and the line is deleted, and each of the 6 folded heads moves its kind to line 2.
- **The method:** each edit is hand-written as exact old and new text pinned to its line. The checker that applies them asserts every line it touches, all or nothing per file. Sites are found by read-only listers that use chord's own diagnostics.
- **Left out:** the `chord-v4.1.0` tutorial editions and `website/public`, which are pinned to 4.1.0, and Secret Letter, which is on hold (ADR-409).

**D8 — Tools that write aka words follow D1.**
- devkit's Singular/plural fix (`packages/devkit/src/commands/lens-fix.ts`) appends the word to the head's aka list, or adds ` aka <word>` to a head that has none.
- The IDE heads' New Story template, generators and lexer corpus write the head form.

## Acceptance Criteria

- **AC-1.** `create the jars aka crocks, pots` compiles, and the IR gives `jars` aka `["crocks","pots"]`. `rooms Cell 1 to 3 aka cell` gives each of the three rooms aka `["cell"]`.
- **AC-2.** An `aka` body line is `parse.removed-aka-line` at its own line. The words are kept, so the IR carries them and no other error is reported.
- **AC-3.** `create the Den, a room` and `create the jars, aka crocks` are each `parse.removed-folded-kind` on the head, and no other error is reported.
- **AC-4.** `create the jars aka` is `parse.aka-words`.
- **AC-5.** Every migrated in-repo story compiles with no `parse.removed-aka-line` or `parse.removed-folded-kind`. The only exceptions are UPPS's seeded defect copies, which fail by design.
- **AC-6.** Applying devkit's Singular/plural aka fix to a copy of the story compiles cleanly, and the next lens run no longer reports the finding (ADR-409 AC-12).

## Consequences

- **Superseded:** ADR-362 D1, which gets a dated note. ADR-362's D2 to D5 stand.
- **Two results still read poorly** (`aka-placement-scenarios.md`, feel questions 1 and 2). Both are left as they are, unless a later ruling changes them.
  - In `create the jars aka crocks, a thing, plural`, `a thing` and `plural` are read as aka words, so the error is `analysis.missing-kind-noun`.
  - A blank line under the head makes the kind line prose, which gives the same error.
- **A name cannot contain the bare word `aka`.** The check is case-sensitive, so `Aka` in a proper name still works. No corpus name uses either.
- **The corpus diff is large but local:**
  - every block with aka words changes exactly two lines, its head and its old aka line;
  - every folded head changes one line and gains one.
- **The language docs move with it:**
  - the grammar docs blocks (`./repokit grammar`);
  - `docs/architecture/chord-grammar-changes.md`;
  - the Chord guide pages that teach the fold.

  The pinned 4.1.0 manual is David's to update through naive testing, as in ADR-409.

## Session

Session 2eb181, 2026-11-28, during Phase 5 of `docs/work/archive/thing-answers-both-numbers/plan-20261124-thing-answers-both-numbers.md`.
