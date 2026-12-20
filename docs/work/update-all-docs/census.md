# Census: what is stale in every doc set

Measured from 23:55 CST on 2026-12-18 to 00:15 CST on 2026-12-19, at commit
`db68ceee1`, on the in-repo CLI (`node packages/devkit/dist/cli.js --version`
printed "Sharpee 5.8.2 · Chord 4.4.0"). This is Phase 1 of `plan.md` in this
folder. Each section says how its numbers were measured, and the first section
lists where they differ from the plan's Survey.

The fence counts come from `fence-census.cjs` in this folder:

```text
node docs/work/update-all-docs/fence-census.cjs --summary
```

It printed, and exited 1:

```text
Read 181 documents holding 275 Chord fences (2 untagged).

Findings:
  number: analysis.singular-plural-missing: 194 in 76 documents
  removed form: parse.removed-aka-line: 136 in 69 documents
  removed form: parse.removed-folded-kind: 8 in 3 documents
  removed form: parse.removed-slot-spelling: 2 in 1 documents
  number: analysis.singular-plural-unsafe-ending: 1 in 1 documents
  phrase name: analysis.missing-phrase: 1 in 1 documents
  all of kind "number": 195 in 77 documents
  all of kind "removed form": 146 in 70 documents
  all of kind "phrase name": 1 in 1 documents

For information, not counted:
  fences that stop at a parse error: 124 of 275 (86 by removed forms alone)
  analysis.missing-phrase at other places: 98 in 29 documents
  shown on purpose: website/src/app/chord/guide/tooling/migrating-from-removed-constructs/content.mdx line 64 parse.removed-if
```

On its fixture (`fixtures/stale-fences.mdx`) it exited 1 and named all six
findings the fixture holds: one `aka` body line, one folded kind, one missing
number, and an undeclared phrase name at a rank, at a hunger band and at a
channel's `return phrase`. The fixture's seventh fence is correct and was not
reported.

## Where the census differs from the Survey

The Survey's site counts are reproduced: 130 `aka` body lines in 67 pages, 6
folded kinds in 2 pages, 117 fences that stop at a parse error, 480 lines with
an em dash, and 233 ADR references in 44 pages. The doc-reading suites read
358 tests, 288 passed and 70 failed, as before. These are the differences.

1. **262 fences on the site, not 261.** `website/src/app/chord/guide/world/the-story-header/content.mdx:61`
   opens a story header in a fence with no `chord` tag, so the Survey's
   scripts and the spelling suite never read it. The census script reads an
   untagged fence that starts with `story`, `create` or `define`. This one is
   a header with no `authors` line, shown as a fragment; it stops at
   `parse.story-authors` and holds no stale form. It does make the census's
   fence numbers on that page one higher than the suites' from there on.
2. **185 missing numbers in 74 pages, not 184 in 73.** The fence at
   `website/src/app/chord/guide/behavior/the-statements/content.mdx:86` is
   indented inside a list. The census script removes a fence's own indentation
   before compiling, so the fence parses and the sword at line 93 shows as
   having no number. Read with its indentation, as the Survey's scripts and
   the spelling suite read it, the fence stops at a parse error first.
3. **A removed form the Survey did not count.** `website/src/app/learn/fernhill/state/content.mdx:46`
   and `:47` write a grammar slot as `:target` (`prune :target`, `trim :target`).
   The compiler reports `parse.removed-slot-spelling`, and the current form is
   `prune the target`. The fence is one of the spelling suite's 33 pinned
   fences, which is why no suite reports it. Counting it as a removed form
   makes 84 fences stopped by removed forms alone, not 83.
4. **One removed form is shown on purpose.** The migration page shows an `if`
   block and says "This no longer parses"
   (`website/src/app/chord/guide/tooling/migrating-from-removed-constructs/content.mdx:64`).
   The census script lists it for information and does not count it, through
   its `SHOWN_ON_PURPOSE` list, so that Phases 3 and 4 can reach exit 0. If
   Phase 3 adds a fence showing the `aka` body line or the folded kind to that
   page, it needs an entry in that list.
5. **Phrase names: one site is visible and three are hidden.** See "Phrase
   names" below. No site fence has a `return phrase` line.
6. **No ADR reference on the site is generated.** All 233 are hand-written in
   `content.mdx` files. `repokit grammar` writes only
   `website/src/app/chord/stdlib/reference/grammar-blocks.ts`, and its one
   ADR reference is in a code comment that no page prints. So Q8 needs no
   change to `tools/repokit/src/commands/grammar.ts`, and nothing under
   `packages/` has to be raised for it.
7. **The README has two more findings than the Survey lists.** Beside its three
   `aka` body lines (20, 35, 43), the velvet cloak (line 34) and the brass hook
   (line 42) have no number. Its example is in an untagged fence, which the
   census script reads.
8. **"Testing tab" is in one more place.** `docs/core-concepts/README.md:895`,
   beside the lines the Survey names (`docs/core-concepts/README.md:99` and
   `docs/core-concepts/transcript-testing.md:36`).
9. **The download card is committed.** The Survey says
   `website/src/components/download-card.tsx` holds an uncommitted edit. It
   went in with `db68ceee1`; `git status --short` no longer lists it.
10. **The manual's snippet check counts differently from the Survey's wording.**
   `node scripts/check-chord-snippets.cjs docs/book/chord-v4.3.0` ended "total
   306", "snapshots: 37 of 37 load" and "every fence is proven", as the Survey
   says. Its totals row reads 306, 2, 231, 73, 0, 0; the column headings were
   not read in this run, so which of those the Survey calls "0 waiting, 0
   failed" is taken from the last two columns.

## The site: fences

262 Chord fences in 178 pages under `website/src/app/`, from
`node docs/work/update-all-docs/fence-census.cjs --summary website/src/app`:
185 missing numbers and 1 unsafe ending in 75 pages, 130 `aka` body lines in 67
pages, 6 folded kinds in 2 pages, 2 removed slot spellings in 1 page, and 1
undeclared phrase name.

By section (pages, fences, pages with a finding, `aka` body lines, folded
kinds, number findings):

| Section | Pages | Fences | Pages with a finding | `aka` lines | Folded kinds | Number |
|---|---|---|---|---|---|---|
| `chord/content.mdx` | 1 | 2 | 1 | 1 | 0 | 0 |
| `chord/getting-started` | 3 | 1 | 1 | 1 | 0 | 1 |
| `chord/guide` | 78 | 164 | 28 | 26 | 6 | 56 |
| `chord/reference` | 1 | 3 | 0 | 0 | 0 | 0 |
| `chord/stdlib` | 53 | 33 | 28 | 61 | 0 | 71 |
| `chord/cookbook` | 23 | 17 | 16 | 29 | 0 | 37 |
| `chord/manual` | 1 | 0 | 0 | 0 | 0 | 0 |
| `learn/fernhill` | 8 | 41 | 7 | 12 | 0 | 21 |
| `chord-writer` | 5 | 0 | 0 | 0 | 0 | 0 |
| `sharpee` | 3 | 0 | 0 | 0 | 0 | 0 |
| `privacy`, `style-guide` | 2 | 1 | 0 | 0 | 0 | 0 |

Phase 3 owns the first four rows: 28 `aka` lines, 6 folded kinds and 57 number
findings. Phase 4 owns stdlib, cookbook and Fernhill: 102 `aka` lines and 129
number findings.

A fence that stops at a parse error is not analysed, so missing numbers and
undeclared phrase names behind the error are not in these counts. More will
show as the 84 fences stopped by removed forms begin to parse.

### Every stale document, with its lines

Line numbers are lines of the document. Paths are under `website/src/app/`
unless they start with `README.md` or `docs/`.

| Document | `aka` body lines | Folded kinds | Missing or unsafe number | Other |
|---|---|---|---|---|
| `README.md` | 20, 35, 43 |  | 34, 42 |  |
| `docs/work/chord-primer/CHORD-PRIMER.md` | 179, 192, 200 | 146, 155 | 160, 165, 172, 178, 185, 191, 199 |  |
| `chord/content.mdx` | 12 |  |  |  |
| `chord/cookbook/containers-and-locks/locking-and-unlocking-with-a-key/content.mdx` | 24 |  | 16, 22, 29, 35 |  |
| `chord/cookbook/containers-and-locks/opening-with-a-tool-in-the-command/content.mdx` | 15, 24 |  | 14, 22 |  |
| `chord/cookbook/devices-and-tools/cutting/content.mdx` | 16, 37 |  | 15, 29, 35 |  |
| `chord/cookbook/devices-and-tools/digging/content.mdx` | 14, 34, 40 |  | 13, 26, 32, 38 |  |
| `chord/cookbook/devices-and-tools/switching-on-and-off/content.mdx` | 16, 23 |  | 15, 22 |  |
| `chord/cookbook/devices-and-tools/turning/content.mdx` | 49, 57 |  | 48, 56 |  |
| `chord/cookbook/manipulation/putting-and-inserting/content.mdx` | 20, 35 |  | 13, 19, 27, 33 |  |
| `chord/cookbook/manipulation/taking-and-dropping/content.mdx` | 16, 22, 29 |  | 14, 21, 28 |  |
| `chord/cookbook/movement/content.mdx` | 86 |  | 85 |  |
| `chord/cookbook/senses/examining-and-searching/content.mdx` | 14, 21, 29 |  | 13, 20, 27 |  |
| `chord/cookbook/senses/listening-and-smelling/content.mdx` | 16, 23 |  | 15, 22 |  |
| `chord/cookbook/social/asking-and-telling/content.mdx` | 30 |  |  |  |
| `chord/cookbook/social/attacking/content.mdx` | 16 |  | 15 |  |
| `chord/cookbook/social/giving-and-showing/content.mdx` | 15, 29 |  | 21, 27 |  |
| `chord/cookbook/social/throwing/content.mdx` | 15 |  | 14, 22 |  |
| `chord/cookbook/wearing/content.mdx` | 23 |  | 22, 29 |  |
| `chord/getting-started/first-story/content.mdx` | 64 |  | 62 |  |
| `chord/guide/behavior/on-and-after/content.mdx` | 8, 97, 126 |  | 7, 43, 96, 179, 188, 238 |  |
| `chord/guide/behavior/the-statements/content.mdx` |  |  | 93 |  |
| `chord/guide/behavior/topic-tables/content.mdx` | 40 |  | 37 |  |
| `chord/guide/behavior/what-a-clause-can-bind/content.mdx` |  |  | 14 |  |
| `chord/guide/characters-and-conversation/goals/content.mdx` |  |  | 56 |  |
| `chord/guide/flow/scoring/content.mdx` | 51 |  | 50 | analysis.missing-phrase at 102 |
| `chord/guide/flow/state-machines/content.mdx` | 82 |  | 70, 81 |  |
| `chord/guide/flow/timers/content.mdx` |  |  | 84 |  |
| `chord/guide/vocabulary/comments/content.mdx` |  |  | 29 |  |
| `chord/guide/vocabulary/define-trait/content.mdx` | 53 |  | 52 |  |
| `chord/guide/vocabulary/use/content.mdx` |  |  | 87, 101, 124 |  |
| `chord/guide/world/creating-things/content.mdx` | 10, 34 | 29, 33 |  |  |
| `chord/guide/world/doors/content.mdx` | 15 |  | 13 |  |
| `chord/guide/world/exits-and-blocked-exits/content.mdx` |  | 66, 72, 77, 81 | 195, 208 |  |
| `chord/guide/world/expanses/content.mdx` | 29, 77, 85, 199 |  | 66, 81, 196 |  |
| `chord/guide/world/kinds-traits-and-settings/content.mdx` | 84, 108, 208 |  | 8, 22, 40, 81, 107, 135, 154, 171, 174, 193 |  |
| `chord/guide/world/people/content.mdx` | 16 |  |  |  |
| `chord/guide/world/per-entity-phrase-overrides/content.mdx` | 9 |  | 8 |  |
| `chord/guide/world/placing-and-wearing/content.mdx` |  |  | 10, 53 |  |
| `chord/guide/world/prose-paragraphs-and-markers/content.mdx` | 47 |  | 46 |  |
| `chord/guide/world/sailing/content.mdx` | 68, 101 |  | 89, 113 |  |
| `chord/guide/world/scores-live-on-owners/content.mdx` | 10 |  | 8 |  |
| `chord/guide/world/sound-music-and-images/content.mdx` | 83 |  | 34, 82 |  |
| `chord/guide/world/starting-state/content.mdx` | 33 |  | 11, 30 |  |
| `chord/guide/world/states/content.mdx` |  |  | 8 |  |
| `chord/guide/world/the-player-role/content.mdx` |  |  | 64 |  |
| `chord/guide/world/vehicles/content.mdx` | 118 |  | 42, 48, 103, 115, 206, 277, 288, 357 |  |
| `chord/stdlib/containers/locking-and-unlocking/content.mdx` | 38 |  | 24, 30, 36 |  |
| `chord/stdlib/containers/openable-lockable-door/content.mdx` | 57 |  | 50, 55 |  |
| `chord/stdlib/containers/opening-and-closing/content.mdx` | 36, 50, 58 |  | 29, 35, 49, 56 |  |
| `chord/stdlib/death/kill-the-player/content.mdx` | 30, 43 |  | 29, 42 |  |
| `chord/stdlib/devices/switching-on-and-off/content.mdx` | 28, 52 |  | 27, 37, 51 |  |
| `chord/stdlib/manipulation/cutting-and-digging/content.mdx` | 32, 56, 70 |  | 31, 45, 50, 55, 68 |  |
| `chord/stdlib/manipulation/giving-and-showing/content.mdx` | 48, 54 |  | 46, 52 |  |
| `chord/stdlib/manipulation/lowering-and-raising/content.mdx` | 51, 59 |  | 50, 58 |  |
| `chord/stdlib/manipulation/pushing-pulling-touching/content.mdx` | 47, 62, 70, 77 |  | 46, 61, 69, 76 |  |
| `chord/stdlib/manipulation/putting-and-inserting/content.mdx` | 26, 34, 42 |  | 25, 33, 41, 56, 62 |  |
| `chord/stdlib/manipulation/removing/content.mdx` | 25, 34, 41, 55 |  | 17, 24, 32, 39, 53 |  |
| `chord/stdlib/manipulation/taking-and-dropping/content.mdx` | 25, 31, 38 |  | 23, 30, 37 |  |
| `chord/stdlib/manipulation/throwing/content.mdx` | 31, 38, 53 |  | 30, 37, 51 |  |
| `chord/stdlib/meta/content.mdx` | 25 |  | 23 |  |
| `chord/stdlib/movement/climbing/content.mdx` | 18, 31 |  | 17, 30 |  |
| `chord/stdlib/movement/entering-and-exiting/content.mdx` | 29 |  | 28, 35 |  |
| `chord/stdlib/movement/going/content.mdx` | 33, 62 |  | 31, 60 |  |
| `chord/stdlib/npcs/attacking-and-combat/content.mdx` | 47, 60 |  | 46, 59 |  |
| `chord/stdlib/npcs/eating-and-drinking/content.mdx` | 35, 42, 49 |  | 34, 41, 48 |  |
| `chord/stdlib/npcs/hiding/content.mdx` | 21, 29 |  | 20, 28 |  |
| `chord/stdlib/npcs/talking-asking-telling/content.mdx` | 42 |  | 41 |  |
| `chord/stdlib/plugins/npc-and-state-machine-plugins/content.mdx` | 32, 119 |  | 107, 118 |  |
| `chord/stdlib/plugins/scheduler/content.mdx` | 142 |  | 35, 141 |  |
| `chord/stdlib/senses/listening-and-smelling/content.mdx` | 28 |  | 27 |  |
| `chord/stdlib/senses/looking-and-examining/content.mdx` | 30, 41 |  | 29, 39 |  |
| `chord/stdlib/senses/searching-and-reading/content.mdx` | 34, 41, 49 |  | 33, 40, 48 |  |
| `chord/stdlib/traits/structural-traits/content.mdx` | 18, 32 |  |  |  |
| `chord/stdlib/wearing/wearing-and-taking-off/content.mdx` | 35, 41, 48 |  | 34, 40, 47 |  |
| `learn/fernhill/browser/content.mdx` |  |  | 40 |  |
| `learn/fernhill/endings/content.mdx` |  |  | 8, 27 |  |
| `learn/fernhill/people/content.mdx` | 9, 36 |  | 22 |  |
| `learn/fernhill/state/content.mdx` | 8, 90 |  | 7, 106 | parse.removed-slot-spelling at 46, parse.removed-slot-spelling at 47 |
| `learn/fernhill/things/content.mdx` | 5, 11, 62, 99, 114 |  | 4, 10, 29, 32, 36, 40, 43, 61, 75, 78, 98, 113 |  |
| `learn/fernhill/time/content.mdx` |  |  | 55 |  |
| `learn/fernhill/world/content.mdx` | 25, 47, 66 |  | 45, 65 |  |

### Fences that stop at a parse error for another reason

These 38 fences stop at a parse error that is not a removed form alone: 33 on
the site and 5 in the primer. They are partial examples, and the census does
not count them. Of the site's 33, 31 are among the 33 fences the spelling
suite pins; the other two are the style guide's one fence and the untagged
story header named above. The suite's two remaining pins are
`learn/fernhill/state` fence 3, which stops only at the removed slot spelling,
and `chord/guide/behavior/the-statements` fence 3, which parses once its list
indentation is removed.

| Fence | First line | Parse codes |
|---|---|---|
| `chord/guide/behavior/conditions/content.mdx` #1 | 7 | parse.story-clause |
| `chord/guide/behavior/conditions/content.mdx` #2 | 18 | parse.story-clause |
| `chord/guide/behavior/conditions/content.mdx` #4 | 64 | parse.story-clause |
| `chord/guide/behavior/refusals/content.mdx` #1 | 7 | parse.story-clause |
| `chord/guide/behavior/requirements/content.mdx` #2 | 34 | parse.story-clause |
| `chord/guide/behavior/the-statements/content.mdx` #1 | 5 | parse.story-clause |
| `chord/guide/behavior/the-statements/content.mdx` #2 | 32 | parse.unknown-declaration |
| `chord/guide/behavior/the-statements/content.mdx` #4 | 119 | parse.story-clause |
| `chord/guide/behavior/what-a-clause-can-bind/content.mdx` #1 | 14 | parse.on-head |
| `chord/guide/flow/death/content.mdx` #1 | 19 | parse.story-clause |
| `chord/guide/flow/each-blocks/content.mdx` #2 | 13 | parse.story-clause |
| `chord/guide/flow/each-blocks/content.mdx` #3 | 33 | parse.story-clause |
| `chord/guide/flow/endings/content.mdx` #1 | 6 | parse.story-clause |
| `chord/guide/flow/endings/content.mdx` #2 | 13 | parse.story-clause |
| `chord/guide/flow/hunger/content.mdx` #1 | 6 | parse.use-top-level |
| `chord/guide/flow/ordinal-blocks/content.mdx` #1 | 6 | parse.story-clause |
| `chord/guide/flow/select-on-a-value/content.mdx` #1 | 6 | parse.story-clause |
| `chord/guide/flow/select-with-a-strategy/content.mdx` #1 | 8 | parse.story-clause |
| `chord/guide/flow/select-with-a-strategy/content.mdx` #2 | 49 | parse.story-clause |
| `chord/guide/flow/timers/content.mdx` #2 | 48 | parse.unknown-declaration |
| `chord/guide/flow/timers/content.mdx` #3 | 68 | parse.unknown-declaration |
| `chord/guide/tooling/migrating-from-removed-constructs/content.mdx` #1 | 63 | parse.story-clause, parse.removed-if |
| `chord/guide/vocabulary/comments/content.mdx` #3 | 46 | parse.composition, parse.composition-trailing |
| `chord/guide/vocabulary/define-condition/content.mdx` #2 | 23 | parse.story-clause |
| `chord/guide/world/the-story-header/content.mdx` #2 | 62 | parse.story-authors |
| `chord/guide/world/the-story-header/content.mdx` #3 | 94 | parse.story-authors |
| `chord/reference/grammar/content.mdx` #3 | 92 | parse.unknown-declaration |
| `learn/fernhill/browser/content.mdx` #2 | 31 | parse.header-field, parse.unknown-statement, parse.story-clause |
| `learn/fernhill/browser/content.mdx` #4 | 48 | parse.story-clause |
| `learn/fernhill/browser/content.mdx` #5 | 64 | parse.story-clause |
| `learn/fernhill/people/content.mdx` #5 | 72 | parse.story-clause |
| `learn/fernhill/world/content.mdx` #1 | 8 | parse.header-inline-list |
| `style-guide/content.mdx` #1 | 31 | parse.unknown-declaration |
| `docs/work/chord-primer/CHORD-PRIMER.md` #2 | 314 | parse.header-field |
| `docs/work/chord-primer/CHORD-PRIMER.md` #3 | 337 | parse.story-clause |
| `docs/work/chord-primer/CHORD-PRIMER.md` #4 | 401 | parse.story-clause |
| `docs/work/chord-primer/CHORD-PRIMER.md` #8 | 476 | parse.header-field |
| `docs/work/chord-primer/CHORD-PRIMER.md` #11 | 555 | parse.header-field, parse.story-title, parse.story-authors |

## Phrase names (the 4.4.0 check)

Chord 4.4.0 checks the phrase a rank's `says`, a hunger band's `says` and a
channel's `return phrase` names. A text scan of every `chord` fence on the
site found four such lines and no `return phrase` line:

| Line | Written | Declared in its fence | Seen by the compiler |
|---|---|---|---|
| `chord/guide/flow/scoring/content.mdx:102` | `rank "Attentive Guest" at 40 says settled-in` | no | yes: the one counted finding |
| `chord/guide/flow/hunger/content.mdx:8` | `peckish  at 30 says feeling-peckish` | no | no: the fence stops at a parse error first |
| `chord/guide/flow/hunger/content.mdx:9` | `hungry   at 60 says stomach-growls` | no | no, for the same reason |
| `chord/guide/flow/hunger/content.mdx:10` | `starving at 90 says the-gnawing` | no | no, for the same reason |

The other 98 `analysis.missing-phrase` errors (91 in 27 site pages, 1 in the
README, 6 in the primer) are at `phrase <name>` lines and markers in partial
fences that do not show the phrase's text. They were errors before 4.4.0 and
are not counted.

| Document | Count | Lines |
|---|---|---|
| `README.md` | 1 | 27 |
| `docs/work/chord-primer/CHORD-PRIMER.md` | 6 | 496, 561, 578, 580, 609, 613 |
| `chord/content.mdx` | 1 | 18 |
| `chord/guide/behavior/on-and-after/content.mdx` | 20 | 16, 21, 50, 54, 81, 104, 131, 140, 144, 185, 193, 222, 224, 245 |
| `chord/guide/behavior/requirements/content.mdx` | 7 | 11, 12, 13, 14, 15, 16, 17 |
| `chord/guide/behavior/topic-tables/content.mdx` | 2 | 43, 44 |
| `chord/guide/behavior/what-a-clause-can-bind/content.mdx` | 2 | 21, 25 |
| `chord/guide/characters-and-conversation/conscience/content.mdx` | 1 | 37 |
| `chord/guide/characters-and-conversation/goals/content.mdx` | 2 | 48, 70 |
| `chord/guide/characters-and-conversation/influence-and-face-acts/content.mdx` | 2 | 32, 33 |
| `chord/guide/characters-and-conversation/mood/content.mdx` | 1 | 34 |
| `chord/guide/flow/chapters/content.mdx` | 2 | 81, 88 |
| `chord/guide/flow/death/content.mdx` | 2 | 40, 58 |
| `chord/guide/flow/state-machines/content.mdx` | 2 | 24, 30 |
| `chord/guide/flow/timers/content.mdx` | 1 | 90 |
| `chord/guide/world/exits-and-blocked-exits/content.mdx` | 5 | 24, 38, 50, 146, 193 |
| `chord/guide/world/kinds-traits-and-settings/content.mdx` | 5 | 90, 94, 117, 140, 198 |
| `chord/guide/world/regions/content.mdx` | 3 | 15, 19, 23 |
| `chord/guide/world/scores-live-on-owners/content.mdx` | 1 | 20 |
| `chord/guide/world/sound-music-and-images/content.mdx` | 3 | 48, 91, 118 |
| `chord/guide/world/states/content.mdx` | 1 | 17 |
| `chord/guide/world/the-player-role/content.mdx` | 1 | 72 |
| `chord/stdlib/death/deadly-exits-and-rooms/content.mdx` | 1 | 86 |
| `learn/fernhill/browser/content.mdx` | 1 | 97 |
| `learn/fernhill/endings/content.mdx` | 1 | 31 |
| `learn/fernhill/people/content.mdx` | 2 | 17, 24 |
| `learn/fernhill/state/content.mdx` | 6 | 17, 20, 24, 26, 79, 111 |
| `learn/fernhill/time/content.mdx` | 12 | 9, 12, 14, 34, 41, 43, 58, 62, 88, 95, 103, 104 |
| `learn/fernhill/world/content.mdx` | 4 | 85, 104, 108, 114 |

## The site: words and references

Counted by a text scan of the 178 `content.mdx` files.

| What | Count | Where |
|---|---|---|
| "Chord Writer" | 8 lines in 4 pages | `chord/getting-started/compose-and-run`, `chord/guide/tooling/claims`, `chord/guide/tooling/sharpee-test`, `chord/guide/world/the-story-header` |
| "Testing tab" | 3 lines in 2 pages | `chord/getting-started/compose-and-run`, `chord/guide/tooling/sharpee-test` |
| `tests.json` | 3 lines in 2 pages | the same two pages |
| "Phrases tab", "phrase pill", `define browser classes` | 0 | no page |
| Lines holding an em dash | 480 in 85 pages | across the site |
| ADR references | 233 in 44 pages | all hand-written; 151 references on 87 lines of `chord/stdlib/reference/content.mdx` |

ADR references by page, for the pages with more than two: `chord/stdlib/reference`
(87 lines), `chord/stdlib/containers/openable-lockable-door` (6),
`chord/stdlib/traits/structural-traits`, `chord/stdlib/npcs/talking-asking-telling`,
`chord/guide/vocabulary/define-phrase` and `chord/cookbook/content.mdx` (4
each), `chord/stdlib/senses/traits`, `chord/stdlib/containers/opening-and-closing`
and `chord/stdlib/containers/locking-and-unlocking` (3 each). The other 35
pages have one or two lines each. `grep -rc "ADR-[0-9]" website/src/app --include=content.mdx`
lists them all.

Still as the Survey says: `website/src/app/chord/stdlib/content.mdx:104` says
the API reference is "in the npm package" (issue 654), and
`website/src/app/chord/cookbook/content.mdx:50` cites `docs/work/stdlib-cookbook/`
(issue 790).

## Which pages each doc-reading suite reads

Run once: `pnpm --dir packages/story-loader exec vitest run docs-adr-327-spelling docs-adr-362-folds-load docs-examples-load`
read "Tests 70 failed | 288 passed (358)".

| Suite | Reads | Result |
|---|---|---|
| `docs-adr-327-spelling` | every `content.mdx` under `website/src/app/chord/` and `website/src/app/learn/` (168 pages), each fence behind a story header; 33 fences are pinned as stopping at a parse error | 68 failed, each a page with a fence that now stops at a parse error and is not pinned |
| `docs-adr-362-folds-load` | two pages: `chord/guide/world/creating-things` and `chord/guide/world/exits-and-blocked-exits` | 2 failed |
| `docs-examples-load` | every page under `website/src/app/chord/guide/vocabulary/`, loaded into a world; 8 pages are listed as partial and not loaded (`comments`, `define-condition`, `define-phrase`, `define-phrasebook`, `define-phrases`, `define-pronouns`, `define-trait`, `use`); 3 must never be without a fence (`define-action`, `extend-action`, `remove-from-action`) | all passed |

No suite reads `website/src/app/chord-writer/`, `website/src/app/sharpee/`, the
README or the primer. The census script is the only check that reads the last
two.

## Derived content, the playground and the Docs tab

| Check | Result |
|---|---|
| `./repokit grammar --check` | "committed module matches the Chord source" and "committed docs blocks match the Chord source" |
| `./repokit ebnf --check` | "packages/chord/chord.ebnf is well-formed" |
| `./repokit aliases --check` | "committed catalog matches the loader's alias map" |
| `./repokit manifest --check` | "committed modules match the platform sources" |
| `node scripts/playground-examples-check.mjs` | "all 4 example(s) compile clean" |
| `grep -c "define-browser-classes"` | 0 in `website/public/chord.ebnf`, 2 in `packages/chord/chord.ebnf` |
| `npx vitest run --root tools/ide/web/docs-tab` | 45 passing, 0 failures |

## The Chord Ava pages

Five pages, 611 lines, under `website/src/app/chord-writer/`. Each row sets a
claim against the 3.1.1 source under `tools/ide/PaneHost/Shell/`. "Not traced"
means the source line was not read in this phase; Phase 6 reads every claim.

| Page | Claim | Source | Stands at 3.1.1 |
|---|---|---|---|
| `content.mdx` | The work tabs are six: Play, Tests, World, Build, Docs, Publish | `ShellWindow.axaml.cs:2855`, `enum RightTab { Play, Tests, World, Phrases, Build, Docs, Publish }` | No. There are seven, and Phrases is missing from the table. |
| `content.mdx` | **View → Project and Index** is `Cmd-1` | `ShellWindow.axaml.cs:410` | Yes |
| `content.mdx` | The View menu, as far as the page describes it | `ShellWindow.axaml.cs:412`, `Item("Phrases…", null, OpenPhrasesWindow)` | Incomplete. **View → Phrases…** opens the Phrases window and no page says so. |
| `content.mdx` | Build and Check on the left of the top bar, Light and Dark on the right | `ShellWindow.axaml:59`, `:60`, `:68`, `:69` | Yes |
| `content.mdx` | The report group's tabs are Problems, Test run and Game errors | `ShellWindow.ReportGroup.cs` | Not traced |
| `content.mdx` | The status bar names the app's version, then the toolchain | `<StatusBarExample />`, a site component | Not traced. The Docs tab copy was rebuilt to say 3.1.1 in `c9404d578`. |
| `your-first-story` | The launcher lists five recent projects | `LandingRecents.cs:20`, `DisplayCount = 5` | Yes |
| `your-first-story` | Three buttons: Create Story, Open…, Close Chord Ava | `LandingPage.cs:242`, `:237`, `:233` | Yes |
| `your-first-story` | A new story is proposed in Documents | `StoriesFolderPreference.cs:40`, `Folder => Chosen ?? StoryHome.DefaultRoot` | Incomplete. Since 3.0.2 the folder is the one chosen in Settings ("New stories folder", `SettingsWindow.cs:132`), and Documents only when none is chosen. The page does not mention the setting. |
| `your-first-story` | Create Story writes the `.story` file, a config file and `.gitignore` | `CreateStoryDialog.cs` and the scaffold | Not traced |
| `your-first-story`, `building-playing-and-testing` | **File → New Story…** `Cmd-N`, **Build** `Cmd-B`, **Cancel Build** `Cmd-.`, Save `Cmd-S`, **Run Tests** `Cmd-U` | `ShellWindow.axaml.cs:373`, `:420`, `:422`, `:378`, `:429` | Yes |
| `building-playing-and-testing` | Play has Restart and a theme picker whose first entry is Story Default | `PlayHeaderView.cs:37`, `:32` | Yes |
| `building-playing-and-testing` | Tests has Lines and Cards; the Test run cells; World has Map and Research with eight questions | the web panes under `tools/ide/web/`, not the shell | Not traced |
| `download` | Each test folder is "recorded by playing in the Tests tab" | `ShellWindow.axaml.cs:2855` | Yes, the tab is named Tests |
| `publishing` | **Build → Publish…** asks where the zip goes | `ShellWindow.axaml.cs:426` | Yes |

Nothing on any of the five pages covers what 3.1.0 added. Each has source to
write from:

| Feature | Source |
|---|---|
| The Phrases work tab and the Phrases window: every phrase the story declares, how many places use it, its name and text, and a last line for a new one | `PhraseGridView.cs`, `PhrasesWindow.cs` |
| Phrase pills and the card under a line: the line the name is written on, the texts, the things with their own text, and a button that goes to the text | `PhraseCardView.cs` |
| Renaming a phrase everywhere, all or nothing, refused unless the story checks clean | `ShellWindow.PhraseRename.cs` |
| Choosing how several texts are given out, by Chord's five words | `PhraseStrategyPicker.cs` |
| Type-ahead where a phrase name may be written, with "Write new text" at its foot (Q9, issue 965) | `PhraseTypeAhead.cs`, `ShellWindow.PhraseTypeAhead.cs` |
| The Settings row "New stories folder" (3.0.2) | `SettingsWindow.cs:132`, `StoriesFolderPreference.cs` |

### Phase 6, 2026-12-19 (session 69338c): the rows above read, and the new claims

The four rows marked "Not traced" above, read in Phase 6. Paths are under
`tools/ide/PaneHost/Shell/` unless they start with `web/`, which is under
`tools/ide/`.

| Page | Claim | Source | Stands at 3.1.1 |
|---|---|---|---|
| `content.mdx` | The report group's tabs are Problems, Test run and Game errors, and the strip has a Run button | `ShellWindow.ReportGroup.cs:76` to `:78`; `ShellWindow.TestRun.cs:39` | Yes |
| `content.mdx` | The status bar names the app's version, then the toolchain | `AppIdentity.cs:45`; the site's `<StatusBarExample />` reads `website/src/lib/versions.json`, which says 3.1.1, 5.8.2 and 4.4.0 | Yes |
| `your-first-story` | Create Story writes the `.story` file, a config file and `.gitignore` | `StoryScaffold.cs:67`, `:68`, `:103` | Yes |
| `building-playing-and-testing` | Tests has Lines and Cards; the Test run cells are Lines, Claims, Story rules, Coverage and Writing; World has Map and Research with eight questions and the answers "Nothing found" and "Click to see the list." | `web/testing-surface/src/tabs.ts:2`, `:33`; `web/testing-surface/src/log-tabs.ts:69` to `:73`; `ShellWindow.axaml:155`; `WorldResearch.cs:72` to `:80`, `:56`, `:59` | Yes |
| `publishing` | The reveal button is Reveal in Finder, Show in File Manager or Show in Explorer | `FileReveal.cs:91` to `:93` | Yes |
| `publishing` | The header example for `publish-source:` | the page showed `story:` and `author: A. Writer`, which is not a story header | No. Corrected to `story` and an `authors:` list. |

The rest of the five pages' claims, read after the screenshots were placed.
Phase 1 listed a sample; these are the claims it did not list.

| Page | Claim | Source | Stands at 3.1.1 |
|---|---|---|---|
| `content.mdx` | The Project tab's groups are Story, Walkthroughs, Assets, Web Template and Other | `ProjectPaneView.cs:65` to `:71` | Yes |
| `content.mdx` | macOS 12 or later | `tools/ide/project.yml:21`, `MACOSX_DEPLOYMENT_TARGET: "12.0"` | Yes |
| `content.mdx`, `download` | A global `@sharpee/devkit` wins over the bundled copy | `tools/ide/PaneHost/Hosting/ToolchainResolution.cs:7` | Yes |
| `content.mdx` | The report group folds to its strip and opens by itself on a check the author asked for that finds problems, a failing test run and a game error; the check while typing opens nothing | `ShellWindow.ReportGroup.cs:1` to `:21`; `ShellWindow.EditCheck.cs:6` | Yes |
| `content.mdx` | A build empties the game errors and the test run, fills the panes from the new build, moves no work tab, and sets the report group by its result | `ShellWindow.axaml.cs:1705` to `:1716` | Yes, and incomplete: a failed build leaves Play, Tests and World on the last good build (step 3). The page now says so. |
| `your-first-story` | The location follows the title until the author edits it | `CreateStoryDialog.cs:2`, `:65` | Yes |
| `your-first-story`, `building-playing-and-testing` | "A build reads the file as it was last saved, so save first" | `ShellWindow.axaml.cs:917` to `:924`, `:1742`; commit `3d526f5d6` (2026-12-17), before 3.1.0 | No. Every command saves the unsaved files first. Both pages corrected. |
| `your-first-story` | The check runs a moment after typing stops, on the editor's text, saved or not, and updates Problems, the underlines and the Index | `ShellWindow.EditCheck.cs:1` to `:4` | Yes |
| `building-playing-and-testing` | Some problems carry a fix applied with a button | `ShellWindow.axaml.cs:2076`, `:2195` | Yes |
| `building-playing-and-testing` | A card's buttons add a claim: contains, not contains, the whole output, a state, an event; Branch… and ✕ | `web/testing-surface/src/cards.ts:304`, `:512`, `:525`, `:534`, `:543`, `:596`, `:444` | Yes |
| `building-playing-and-testing` | Cards are grouped by region; a claim is the room's name and description unless **Test → Auto-Assertion** picks another rule | `web/testing-surface/src/cards.ts:66`; `StoryHeaderAutoAssertion.cs:2` | Yes |
| `building-playing-and-testing` | **Test → Run Tests** `Cmd-U`, **Cancel Test Run**; a run saves the story first | `ShellWindow.axaml.cs:429`, `:434`, `:2753` | Yes |
| `building-playing-and-testing` | The Game errors tab lists an error with what happened and how to fix it | `GameErrorsView.cs:1` to `:5`; `SharpeeErrorTranslator.cs:19` | Yes |
| `publishing` | `feelies/` is copied as a folder and `assets/` flat, and files beginning with a dot are skipped in both | `packages/devkit/src/standalone/browser-core.ts:660` to `:681` | Yes |

Not read against source in this phase: the `download` page's install steps for
each system (the Windows installer's Edge prompt, the Linux packages and
checksum, the macOS notarization paragraph) and the `publishing` page's
paragraphs on the IFID refusal and on why the zip opens from a file. They
describe installers and the published toolchain, not the app's window.

What Phase 6 wrote, each claim against its source:

| Page | Claim | Source |
|---|---|---|
| `content.mdx` | Seven work tabs, Phrases between World and Build | `ShellWindow.axaml.cs:2855` |
| `content.mdx`, `phrases` | **View → Phrases…** opens the list in a window over the right column | `ShellWindow.axaml.cs:412`; `PhrasesWindow.cs:1`, `:19` |
| `your-first-story` | Settings has a "New stories folder" row with Choose… and Use Documents; Documents until one is chosen; Choose… in the Create Story sheet places one story only | `SettingsWindow.cs:132`, `:54`, `:57`; `StoriesFolderPreference.cs:40`, `:12`; the menu item at `ShellWindow.axaml.cs:385` |
| `phrases` | A pill is filled where a name is used and outlined where its text is written; it stays on its name while the author types; a new name has none until the next clean check | `tools/ide/PaneHost/Editor/PhrasePills.cs:1` to `:8`; `ShellWindow.Phrases.cs:7` |
| `phrases` | The card: the line the name is written on, the texts, "Its own text on:", "Go to the text"; one text can be changed with Enter or Keep; several are read-only; it closes on typing or a click elsewhere | `PhraseCardView.cs:1` to `:6`, `:199`, `:216`, `:219`; `ShellWindow.Phrases.cs:2` to `:4` |
| `phrases` | The list under the caret: names narrowed to what is typed, each with its first text, "Write new text" last; it opens from typing and closes when the caret moves; worked by mouse and typing | `PhraseTypeAhead.cs:1` to `:11`, `:33`; `ShellWindow.PhraseTypeAhead.cs:4` to `:9` |
| `phrases` | A new name then Enter or Tab opens the card for its text; Tab with no name makes the name from the text; Keep adds the text to `define phrases`, a new list when there is none; one undo; Cancel leaves the line | `ShellWindow.PhraseTypeAhead.cs:11` to `:24`; `PhraseCardView.cs:163`, `:166` |
| `phrases` | The Phrases tab's columns Used, Name and Text; Keep, Rename, Add; Escape puts a name back; changes are not saved | `PhraseGridView.cs:723`, `:572`, `:465`, `:176`, `:19`, `:125` |
| `phrases` | Several texts: the word button and its five words with their plain words; numbered or dotted; "Add another text", "Remove"; a second text sets `cycling`; `first-time` and three or more texts asks "Use first-time" or "Cancel" | `PhraseStrategyPicker.cs:1` to `:4`; `PhraseBook.cs:78` to `:82`; `PhraseGridView.cs:11` to `:17`, `:606`, `:578`, `:517`, `:518` |
| `phrases` | In the last line of the list, a name left empty is made from the text | `PhraseGridView.cs:174`, `:212` |
| `publishing` | The Publish tab has its own Publish… button and the option "Include the in-page menu (Save, Restore, Restart, Quit)", ticked to start with; off, the page has no Save, Restore, Restart or Quit unless the author's own page supplies them | `PublishView.cs:49`, `:42`, `:46` |
| all five pages | The seven screenshots, taken by David from Chord Ava 3.1.1 on 2026-12-19 with The Folly at Fernhill open. Each alt text in `website/src/components/screenshot.tsx` was written from the image itself. The two whole-window shots show "Chord Ava 3.1.1 · Sharpee 5.8.2 / Chord 4.4.0" in the status bar. | `website/src/images/chord-writer/` |
| `phrases` | A rename is all or nothing: refused unless the story checks clean; "Build your story first, so its tests are renamed too."; a taken or impossible name refused; checked again and taken back if not clean; nothing saved; undo follows through the files and the tests; a refusal shows a red outline and a red line | `ShellWindow.PhraseRename.cs:1` to `:15`, `:184`; `PhraseGridView.cs:19` to `:22` |

## The front pages, releases and roadmap

- **Home page.** `website/src/app/page.tsx:60` to `:66` has a card for the
  Fernhill tutorial and says "Fernhill, playable now". The play page serves
  two stories: The Folly at Fernhill first (`website/src/app/play/page.tsx:23`,
  `/web/fernhill/index.html`) and The Relighting second (`:47`,
  `/chord-manual/4.3.0/play/index.html`). So the card is incomplete, not
  wrong, and the Survey's line that `/play` "serves The Relighting" left
  Fernhill out. This was read in Phase 2 and corrected here on 2026-12-19.
  `grep -n "Chord Ava" website/src/app/page.tsx` found nothing.
- **Releases.** `docs/releases/` ends at `release-5.7.1.md`. There is no note
  for 5.8.0, 5.8.1 or 5.8.2.
- **Roadmap.** `docs/roadmap/roadmap-006.md:3` reads "ACCEPTED — ADR-341,
  2026-09-08; the spike is the first phase", and line 4 reads "Built?: none —
  Chord Writer is macOS-only". Chord Ava has shipped for Windows since 3.0.1.
  `website/src/lib/roadmap-data.json:12` cites `docs/work/temporal-controls/README.md`
  (issue 790).
- **Platform pages.** `website/src/app/sharpee/` has three pages and no Chord
  fence. They were not re-read in this phase; Phase 2 reads them in full.

## The Chord Manual

- `node scripts/check-chord-snippets.cjs docs/book/chord-v4.3.0` on the
  in-repo CLI ended "total 306", "snapshots: 37 of 37 load" and "every fence is
  proven".
- `website/scripts/publish-chord-manual.mjs:40` holds `VERSION = '4.3.0'`.
- Not re-measured in this phase: the tree runs at 4.4.0, the title-page and
  preface pins, and `docs/book/chord-v4.3.0/parts/part-4/20-phrases.md:201`.
  The Survey's lines for these stand as written there.

## The Chord primer

`node docs/work/update-all-docs/fence-census.cjs docs/work/chord-primer` read
12 fences in `CHORD-PRIMER.md` and exited 1.

- `docs/work/chord-primer/CHORD-PRIMER.md:3` is pinned to "Sharpee 5.6.1 ·
  Chord 4.0.2 (the published `@sharpee/devkit@5.6.1`)".
- Folded kinds at lines 146 and 155; `aka` body lines at 179, 192 and 200;
  missing numbers at 160, 165, 172, 178, 185, 191 and 199. That is 12
  findings, the same 12 the Survey reports for the example story.
- `compose --check` on `docs/work/chord-primer/example/cellar-bell.story` was
  not run again in this phase. The census script reads documents, not `.story`
  files.

### Phase 7, 2026-12-19 (session 161cc4): the primer on the published 5.8.2

Run with `@sharpee/devkit@5.8.2` installed from npm into a scratch prefix,
`NODE_PATH` unset; `sharpee --version` printed "Sharpee 5.8.2 · Chord 4.4.0".

- `node docs/work/update-all-docs/fence-census.cjs README.md docs/work/chord-primer`
  exited 0 at 19:16 CST: "Read 3 documents holding 16 Chord fences (1
  untagged)", "Findings: none".
- `compose --check` read "gate-clean" on all five stories under
  `docs/work/chord-primer/example/` (`forms.story` is new).
- `sharpee test` on a scratch copy of the example: "12 cards passing, 15
  assertions passing", "Endings reached: 1 / 1", exit 0.
- Each 4.0.2 gap's state at 4.4.0 is in the table at the top of
  `docs/work/chord-primer/chord-4.0.2-gaps.md`.
- 79 one-construct stories were compiled for the primer's diagnostic codes.
  They were scratch files and are not kept; the codes are in the primer.

## The repository's own docs

Phase 7, 2026-12-19 (session 161cc4): the lines below are as the census found
them. `README.md` now holds no "Chord Writer" and its example has no finding;
the `basic-combat` line reads `context.world.playerCharacter`; the six
core-concepts lines name Chord Ava and its Tests tab. A search of every
tracked README added `docs/roadmap/README.md:9` (fixed) and three READMEs
under `tools/ide/` (left for David, issue 978).

- `README.md`: "Chord Writer" at lines 8, 55, 57, 124, 189 and 199. Its
  example (the untagged fence opening at line 17) has `aka` body lines at 20,
  35 and 43, and missing numbers at 34 and 42.
- `packages/extensions/basic-combat/README.md:51` calls
  `context.world.getPlayer()` (Q6 (2)).
- `docs/core-concepts/`: "macOS IDE" at `README.md:10`, `channel-io.md:61` and
  `channel-io.md:398`; "Testing tab" at `README.md:99`, `README.md:895` and
  `transcript-testing.md:36`.
- `docs/reference/` does not exist.

## The Sharpee book and the familyzoo tutorial

- `grep -rnE "getPlayer\(\)|\.playerId|narrate:" docs/book/v2.0.0 --include="*.md"`
  finds 13 lines in 7 chapters: `02-your-first-room` (1), `04-rooms-and-navigation`
  (1), `13-event-handlers` (1), `21-scenes` (4), `22-timed-events-and-daemons`
  (4), `23-scoring-and-endgame` (1) and `24-channels` (1). It also finds 3
  lines in two execution logs under `docs/book/v2.0.0/testing/`, which are
  records and not chapters.
- `tutorials/familyzoo/` was not re-measured. The Survey's line (both editions
  fail `npx tsc`, issue 224) stands as written there.
