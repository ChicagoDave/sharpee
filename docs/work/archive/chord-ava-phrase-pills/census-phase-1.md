# Census, Phase 1: what moved when the compiler started reporting phrase uses

Made 2026-12-17 by running the chord suite and composing every story in the repository before and after the change. David reviewed it and said to fix the defect, re-record what is listed and keep the new check ("a"). Re-recorded the same day: the chord suite passes, 130 files and 2081 tests (2084 with three tests added after the mutation check). No story was edited.

## Chord suite

Before: 129 files, 2063 tests, all passing. After: 2079 tests (16 new), 22 failing.

| Failing | Why | Checked by |
|---|---|---|
| 10 snapshot tests, in all seven files under `packages/chord/tests/__snapshots__` | the syntax tree gains `nameSpan` on each phrase name; the IR gains `phrases.uses`, and `name`, `written`, `thing`, `nameSpan` and a span per text on author-named phrases | with exactly those fields removed, all 144 tests of the seven suites match the old snapshots |
| `adr-362-corpus-fold.test.ts`, 7 stories | they compare two spellings of a story with `span` removed; `nameSpan` and `uses` carry positions, and a folded spelling has fewer uses | pass with `nameSpan` and `uses` ignored |
| `adr-368-gerund-list.test.ts`, 2 tests | the same: one clause written once has fewer uses than three written out | pass with `nameSpan` and `uses` ignored |
| `comments.test.ts`, 1 golden | the same: a comment shifts `nameSpan` | passes with `nameSpan` ignored |
| `ac3-cloak-sweep.test.ts`, "unbound marker in a phrase" | **the one moved value**: the error's line was 94 (the phrase's first line) and is 95 (the marker's own line), as ADR-415 D2 says | read |
| `phrase-uses.test.ts` (new), "sites every use on exactly the name" | a defect in the change: a use from the header's `description:` or `prologue:` was sited on the whole field | fixed; two tests added |

## Stories

1161 `.story` files. 812 failed to compose before and 814 after.

**Newly erroring (D10): 2, the same book snippet in two editions.** Both name a phrase they never declare, in a channel's `return phrase`:

- `docs/book/chord-v4.1.0/code-snippets/ch37-the-page-the-player-sees/06-what-a-channel-may-return.story:9`, `bell-caption`
- `docs/book/chord-v4.3.0/code-snippets/ch37-the-page-the-player-sees/06-what-a-channel-may-return.story:9`, `bell-caption`

Neither ran before: each already stopped for want of a player character.

**Nothing newly errors** under `test-stories/`, `stories/`, `branch-stories/`, `tools/` or the compiler's fixtures.

**Errors that moved: 125 files that already failed**, with the same codes and messages at a new line or column (`analysis.missing-phrase`, `analysis.unbound-marker`, `analysis.phrase-in-phrase`): docs 113, `packages/` 6, `branch-stories/` 5 (its seeded-defect copies), `tools/` 1.

## Stories written inside other packages' tests (found at the commit gate)

The list above composed `.story` files only. Running every package's tests found one more newly erroring story, written inline in `packages/story-loader/tests/rank-ladder.test.ts` ("never puts phraseKey on the platform type"): a rank `says settled-in` with no `settled-in` phrase. David said to declare the phrase in that test ("a", 2026-12-17). The other failures in that run are the two accepted-red documentation suites (`docs-adr-327-spelling`, `docs-adr-362-folds-load`), and none reports a missing phrase.
