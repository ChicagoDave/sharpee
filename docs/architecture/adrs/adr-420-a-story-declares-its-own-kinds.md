# ADR-420: A story declares its own kinds

**Planning**: ABANDONED

**Summary**: Abandoned 2026-12-23. A story does not declare its own kinds. A kind is Chord's word for a bundle of traits the platform supplies, so a new kind arrives by a pull request to this repository; a story groups things of its own with a story trait (`define trait`), which already classifies after `is a`. The draft below proposed a `define kinds` block and a `create <kind> <name>` line for abstract things, and is kept as the record of why that was not taken.

**Status**: **ABANDONED** (2026-12-23, session 7fcac3), by David's ruling. The session read the platform for what the draft would cost and ran two probes (recorded on issue 1005). David then asked "the deeper question, which I avoided while designing Sharpee, is can we add native abstractions", and after the answer ruled: "time to be realistic - the design of sharpee really never enabled this - I built it to be componentized, not object-oriented"; "this brings us back to an author wanting new kinds - the only practical way is a PR"; and, asked whether to abandon this record, "yep - fun rathole, but the design won't hold it". The reasons, as read in the source on 2026-12-23: a kind is already only a Chord word for a trait bundle, since the loader builds a container, a supporter, a vehicle and a plain thing as the same `object` entity with different traits (`packages/story-loader/src/build/entity.ts:106-215`, `packages/chord/src/catalog.ts:6-8`); a story trait already classifies after `is a` and holds data, states and `on` clauses (`packages/story-loader/src/kind-classification.ts:42-48`), which D3 below says "needs nothing new"; and what a real kind needs (the noun in the catalog or an extension's manifest, a case in the loader's builder, its traits and behaviors, the host gates, the IDE's world index) is all in this repository, which is how `vehicle` and `expanse` arrived. Nothing below was built, and nothing below is in force. The two open questions were not answered and are closed by this ruling. ADR-359 is not amended. ADR-419 does not depend on this record: its line `portal users have <name>` names a story trait. Issue 1005 (a region can be named in a command) was found while reading for this record and stands on its own.

The draft's Status line as it stood on 2026-12-22: DRAFT (session f7ad29). The rulings quoted below are David's, given in that session. Everything else is Claude's drafting, and each reading of an answer is marked where it is used. The seven open questions of the first draft were answered in the same session. `adr-review` was then run once, by the session that drafted the record, so it is not an independent read: 11 of 20, NEEDS WORK. Its wording findings are fixed in the record, and David ruled on the three it put to him (D2, the conflict of names; D2a, the classifier; D5, states as properties). Two questions are open at the end of this record. The same session then went through the checklist a second time on its own fixes and found every item met. That grading was wrong. At David's "review again" the session read the record and its citations afresh on 2026-12-23 and scored it 12 of 20, NEEDS WORK, with these findings not yet fixed in the text below: an abstract thing can be named by the player in one case, because an exact name out of scope resolves when a thing in scope shares a word with it (`packages/stdlib/src/validation/command-validator.ts:516-532`), so D5 must say that it has no naming surface (`packages/world-model/src/traits/identity/noun-match.ts:211`); a `number` data field cannot be compared in a rule (issue 998), so D5's example property cannot be read and a counter can (`chord.ebnf:658-661`); the record does not say which other lines and which trait words a block of a declared kind may take; the Implementation list omits the IDE's copy of the IR (`packages/ide-protocol/src/story-ir.ts`), the generated protocol types, the generated API reference and the Chord guide on sharpee.net, and Scope omits their paths; and ADR-362 D1, the earlier form with the kind on the `create` line that David's ruling of 2026-11-28 removed, is not cited. The first two of these findings are now Q-1 and Q-2 at the end of this record, and a deep dive of 2026-12-23 widened the first. The session ended with both open, so "no question is open" above describes the first draft's questions only. The names of the new compile errors, the entity type's name, the rule that a thing of a declared kind is not `a thing`, and the compile errors for a placement line and an `on` clause are Claude's drafting and are not ruled one by one. Nothing is built.

**Date**: 2026-12-22

**Kind**: technical

**Scope**: packages/chord, packages/story-loader, packages/world-model, packages/stdlib, test-stories

## Parent

- **ADR-359** (every entity names its kind; DRAFT). Only its D1 is approved and built (approved 2026-10-04, built 2026-10-05, by its own Status line), and D1 is the part this record touches. D1's rule that every block names exactly one kind is kept, and so is its rule that the kind leads the block, for Chord's own kinds. This record lets a story add kinds of its own, and a declared kind is named on the `create` line (D2). ADR-359 is amended and not replaced: whoever flips this record to ACCEPTED adds a dated line under ADR-359's D1 that points here, in the same change.
- **`docs/architecture/chord-grammar-changes.md`** (the owner-approved log of grammar changes). Its as-shipped row of 2026-07-12 for the each package says `is a` classifies over Chord's own kinds only and names story kinds as future scope. This record is that work. Both forms here are grammar changes and each needs a row in the log, approved by David before any code.
- **ADR-414** (brackets in Chord prose and registered class names). Its `define browser classes` block is the form David named as the model for `define kinds`.
- **ADR-419** (portals are a bundled extension; DRAFT). Its line `portal users have <name>` names a story trait. It cannot name a thing of a declared kind until Chord records who has one, which this record leaves out (D4). ADR-419 does not wait on this record.
- **Issue 997** (Chord has no relation between things, and a trait field holds one value). Having is a relation and is left to that work (D4).

## Context — read in the source at `6535184cb`, 2026-12-22

**Where this came from.** The open questions interview for ADR-419 asked what word marks a person who can link portals. David asked whether a story could group several things of its own making under one name, and the design below came from his answers. Nothing of his private story is in this record, and nothing of it goes into this repository.

**The kind nouns are a closed list.** Chord has eight: `thing`, `room`, `door`, `person`, `container`, `supporter`, `region` and `vehicle` (`packages/chord/src/catalog.ts:23-32`). An extension's manifest can contribute more (`packages/chord/src/manifests/types.ts:47`), and `expanse` is the one that does (`manifests/expanses.ts:25`). Any other word on a kind line is the compile error `analysis.unknown-kind-noun` (`packages/chord/src/validate-ir.ts:359-375`).

**A kind is built by a switch.** The loader's entity builder has one case for each kind noun and throws on any other (`packages/story-loader/src/build/entity.ts:225-229`). A plain thing is built as an object with an identity (`entity.ts:211-215`).

**An entity that is in no room already exists.** A region is an entity with a name, `aka` words and a description, and it is made by `world.createRegion` with no place of its own (`entity.ts:184-196`).

**The kind leads the block, on its own line.** The `create` line holds the name and its `aka` words only, by David's ruling of 2026-11-28, and the first composition line opens with an article and a kind noun (`packages/chord/chord.ebnf:855-873`). After the kind, a bare word on that line is a trait (`chord.ebnf:1530-1531`). A block that names no kind is `analysis.missing-kind-noun` (`validate-ir.ts:450-458`).

**A trait has no parent and no member list.** A `define trait` block holds data fields, states, scores, phrases and `on` clauses (`chord.ebnf:1738-1749`). A trait field holds one value: an entity, a number, a name, or one of a list of words (`chord.ebnf:1750-1753`). So three traits cannot be declared as members of a fourth.

**A story trait is already a classifier.** After `is a`, a condition accepts a kind noun or the name of a story's `define trait` (`chord.ebnf:2525-2529`), and conditions join with `or` (`chord.ebnf:2480`).

**The block form David named.** `define browser classes` is one block per story with one name to a line. A name is spelled in lowercase letters, digits and hyphens, is not a platform name, and is not listed twice (`chord.ebnf:1291-1301`).

## Decision

**D1 — A story declares its own kind nouns in one block.** (David, 2026-12-22: "we would have a define kinds/end kinds block just like we did for class names".)

```
define kinds
  craft
end kinds
```

One block per story, one word to a line, spelled as a class name is. A word that Chord already uses as a kind noun, that a used extension contributes, or that is a trait word or a story trait's name is a compile error, and so is a word listed twice. The errors are named after the ones `define browser classes` has (`chord.ebnf:1291-1295`), and the names are Claude's drafting: `analysis.kinds-second` for a second block, `analysis.kind-spelling`, `analysis.kind-taken` for a word already in use, and `analysis.kind-repeat`.

**D2 — A declared kind is written on the `create` line, before the name.** (David, 2026-12-22: "probably should be create power and that should be interpreted as a new kind of thing", and then "what I was getting at is create {thing} can be any word". Asked whether the kind sits on its own line or on the `create` line: "create line".) The word may be any word the story has declared. `power` was David's example, and the listings here use `craft`.

```
create craft stonecutting
```

The block of a declared kind has no kind line. Chord's own kinds keep their form: the `create` line holds the name and its `aka` words (David's ruling of 2026-11-28), and the kind leads the block.

A misspelled kind is still refused. A name is an optional article and then words (`chord.ebnf:2654`), so the misspelled word is read as part of the name, the block then names no kind, and that is `analysis.missing-kind-noun`. This rule is Claude's drafting.

The first word after `create` is the kind whenever it is a word the story declared, and the compiler makes no special case for a name that begins with one. (David, 2026-12-22, shown that `create craft hall` with its `a room` line forgotten becomes an abstract thing called hall with no error: "conflicts like craft/craft hall are purely on the author".) An author who declares `craft` does not begin another thing's name with that word.

**D2a — A declared kind is a classifier.** A condition asks `it is a craft`, and it holds for every thing created with that kind and for nothing else. (David, 2026-12-22, asked whether a rule can ask whether something is of a declared kind: "a", the option that it can.) This extends the `is a` test, which the grammar change log's row of 2026-07-12 records as working over Chord's own kinds only. A thing of a declared kind is not `a thing`: `thing` is the parent of Chord's physical kinds when a condition classifies (`packages/chord/src/catalog.ts:19-21`), and an existing condition that asks `it is a thing` does not begin to hold for an abstract one. That last rule is Claude's drafting, and it was in the option David chose.

**D3 — A story groups things across or within a declared kind with a trait, which needs nothing new.** A story trait is a classifier already (Context), so a trait word in the block groups them and a condition asks for the group. The trait word stands on a line of its own, where a block of Chord's own kinds would have its kind line.

```
define trait guild-craft
end trait

create craft stonecutting
  guild-craft

create craft glazing
  guild-craft

define condition guild-work: it is a guild-craft
```

This listing has not been compiled.

**D4 — Who has a thing of a declared kind is not defined in this record.** Having is a relation, and relations are a piece of work that is not being defined now. (David, 2026-12-22: "I meant having is a part of a relations implementation which we're not defining at this time", and earlier, "do we need relations for portals or kinds?") Neither this record nor ADR-419 needs relations. Issue 997 stays open as it is.

Until relations exist, a story marks a person with a story trait, as it does today, and ADR-419's line names that trait.

Three answers David gave in the same session are inputs for the relations work and decide nothing here. Several people can have the same thing at once (asked, he said yes). Having can change during play ("yes"). On whether only a person can have one: "test other things". Two facts read in the grammar also bear on that work: `knows` is a record on each person who knows a topic (`chord.ebnf:1066`, `:2632`), and `has` already means holding an object (`chord.ebnf:2628`).

**D5 — A thing of a declared kind is abstract, and the author builds on it.** (David, 2026-12-22, asked what it is at run time: "it's just an abstract creation that the author can build on".) It is an entity with a name and `aka` words, in no room. It appears in no room's listing and in no one's inventory, it cannot be taken, dropped or put anywhere, and the player cannot name it in a command. Chord gives it no behavior. What it means in a story is what the author builds with it: its properties, and the conditions and statements that read and change them.

How it is built, which is Claude's drafting. It gets an entity type of its own in the world model, as a region has (`packages/world-model/src/world/WorldModel.ts:2252-2266`: a region is made with its own type and trait and is stored with no place), and it carries an identity for its name. It is never given a place, so a reader that walks a room and its contents does not reach it. A placement line in its block, and a statement that would move it or hand it to someone, are compile errors (`analysis.abstract-placement`), and so is an `on` clause (`analysis.abstract-on-clause`).

Two readers do reach it. `any` and `each` run over every entity the story declares, rooms and the player included, and the condition does the filtering (`docs/architecture/chord-grammar-changes.md`, the E1 row of 2026-07-12). A thing of a declared kind is in that set, which is what lets an author write a rule over a group of them.

One claim here is an assumption and not a reading. That a command naming such a thing is answered as a command that names nothing rests on session 07fcef's reading that a name matching only things elsewhere ends as `ENTITY_NOT_FOUND` (`packages/stdlib/src/validation/command-validator.ts:516-532`), which was not repeated in this session. Acceptance criterion 4 is the check that establishes it.

Its block holds properties. (David, 2026-12-22, asked what the block may hold: "properties".) Claude reads a property as what Chord already has for a value on a thing: a state, and a data field that a story trait declares (`chord.ebnf:1745-1753`) and a block sets with `with` (`chord.ebnf:1650-1657`). The block holds no `on` clause, because no action can be aimed at a thing the player cannot name. David confirmed that states count (2026-12-22, shown both forms and asked whether "properties" meant states as well as data fields: "a", the option that it means both). So the block takes a `states` line (`chord.ebnf:406-407`), and a rule changes and tests the state as it does for any thing. Other lines name the thing by its name alone, without the kind word. The listing has not been compiled, and only its `create craft` line is new.

```
define trait guild-craft
  data
    years: number
end trait

create craft stonecutting
  guild-craft with years 7
  states: unlearned, learned, mastered

change stonecutting to mastered
phrase proud-of-it when stonecutting is mastered
```

## Implementation

Nothing is built. What changes, by package:

- **`packages/chord`**: `chord.ebnf` (the `define kinds` block and the second form of the `create` line); the parser, which reads the block and the `create` line; the AST and the IR, which carry the story's declared kinds as a list of words on the story, present only when the block is written, and carry an entity's declared kind in the list of kinds an entity already has (`validate-ir.ts:359` reads it as `entity.kinds`); `validate-ir.ts`, where the kind check is (`:359-375`, `:450-458`) and the new errors go; the language version.
- **`packages/story-loader`**: `build/entity.ts`, a new case in the kind switch (`:225-229`); the condition evaluator, where `is a` learns the declared kinds (D2a).
- **`packages/world-model`**: an entity type for a thing of a declared kind, beside `EntityType.REGION` (`WorldModel.ts:2256`). The name `EntityType.ABSTRACT` is Claude's drafting. The entity records which declared kind it is, so `is a` can ask.
- **`packages/stdlib`**: no change is expected. It is in Scope because acceptance criterion 4 runs through its command validation.
- **Documents**: a row for each form in `docs/architecture/chord-grammar-changes.md`, and the Chord manual.
- **Not reading the kind list today**: `packages/ide-protocol`, `packages/devkit` and `packages/branch-tester` (a search of their sources for the kind list on 2026-12-22 found nothing). Whether Chord Ava lists kind nouns for its editor was not read, and the plan reads it.

## Consequences

- **The kind list a story may name is no longer closed,** which is a grammar change: `chord.ebnf`, the language version, the grammar change log, the analyzer's kind check and the loader's entity builder move together.
- **The loader's switch gains a case for a declared kind,** and the builder's throw on an unknown kind stays for a word no story declared.
- **The `create` line has a second form.** For a declared kind it holds the kind and then the name, which David's ruling of 2026-11-28 did not allow. The ruling stands for Chord's own kinds.
- **`any` and `each` see abstract things.** In a story that declares kinds, an open condition that does not say what kind of thing it means, such as "it is not in the store room", also holds for the story's abstract things. A story that declares no kinds is unchanged.
- **A thing of a declared kind cannot yet be given to anyone.** Until relations are designed, an author who wants "Ann has this" writes a story trait on Ann. The declared kind is still useful as a named thing with states and data that rules read and change.
- **A new test story or a new part of an existing one** under `test-stories/` is the floor (ADR-395; David's rule of 2026-11-11 that real stories do not gate). The private story is never a fixture.
- **Dungeo declares no kinds,** so its chain is run once after the build and its census reviewed.

## Acceptance criteria

Each names where it is discharged.

1. A word listed in `define kinds` is accepted as the first word after `create`, and a misspelled one is `analysis.missing-kind-noun` (chord).
2. A second `define kinds` block, a word listed twice, and a declared word that is already a kind noun, an extension's kind noun, a trait word or a story trait's name are each a compile error (chord).
3. A placement line in the block of a declared kind, a statement that would move the thing, and an `on` clause in its block are each a compile error (chord).
4. A real-engine test on a test story: a thing of a declared kind is built, is in no room, appears in no room's listing and in no inventory, and a command that names it is answered as a command that names nothing (story-loader test over engine and stdlib).
5. A story trait on two things of a declared kind groups them, a named condition over the trait holds for both and for nothing else, `any` over that condition is true, and a data field set with `with` is read back (same suite).
6. A rule changes the state of a thing of a declared kind, a condition on that state follows, and a save taken afterwards restores it (engine).
7. The Dungeo chain is run once and its census reviewed (repository).
8. `it is a craft` holds for each thing created with the declared kind `craft` and for nothing else, and `it is a thing` does not hold for any of them (same suite as 4).

## Open Questions

Both questions were closed unanswered on 2026-12-23, when this record was abandoned. They are kept as written.

### Q-1: Does every kind say, in one place, whether it is a place, a thing in a place, or neither?
- **Why it matters**: A deep dive on 2026-12-23, at David's direction that this feature is foundational, found that "is this a thing in the world" has no single home. It is written out as a list of kind names in at least five places: the validator's candidate search, which skips rooms only (`packages/stdlib/src/validation/command-validator.ts:737-744`, `:438-445`); the loader's `NOT_THINGS` (`packages/story-loader/src/kind-classification.ts:30`); the analyzer's host gates (`packages/chord/src/analyzer/entity/host-gates.ts`); the IDE's world index (`packages/world-index/src/undescribed.ts:17`, `story.ts:164`, `containment.ts:7-9`); and the scope resolver and the parser's gate, which walk every entity (`packages/stdlib/src/scope/scope-resolver.ts:211-306`, `packages/parser-en-us/src/grammar-scope-resolver.ts:147`). A region and a scene are already in no room (`packages/world-model/src/entities/entity-types.ts:32-36`), and a region looks matchable by a noun today; that was read and not run. One answer makes this record's first decision that each kind states its nature once in Chord's catalog and the five places read it, with a declared kind being "neither" by definition. The other keeps this record narrow, adds declared kinds to each list, and files the region case as its own issue. The question was put to David and the session ended before he answered.
- **Blocks**: the fix for the review's first finding (D5, naming); which lines and trait words a block of a declared kind may take; the Implementation list, which also lacks `packages/world-index`; a citation of ADR-394 D1, which governs `is a` and which D2a should name.

### Q-2: What does a block of a declared kind hold besides states?
- **Why it matters**: Issue 998 says a `number` data field cannot be compared in a rule, so D5's example property `years: number` cannot be read. A counter is legal in a `create` block and can be raised, lowered and compared (`chord.ebnf:658-661`, `:2356`). The record also does not say whether the block may hold a description paragraph or a `score` line, or which trait words it may take.
- **Blocks**: D5 and its listing; acceptance criterion 5.

## Session

Drafted in session f7ad29, 2026-12-22, branch `main`, when David chose to draft this as its own record during the ADR-419 open questions interview. Its seven open questions were answered in the same session. The ADR-419 interview is paused with Q-3 to Q-8 open. Related issues: 1004 (settle this record's open questions, then review and accept), 1005 (a region may be matched by a noun; read and not run), 997 (relations between things, which D4 leaves having to), 1002 (the ADR-419 interview).
