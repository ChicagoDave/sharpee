# 5.0.0 - a story's tests are kept as a tree

**Status**: PUBLISHED
**Published**: 2026-08-11
**Chord language**: 3.0.0
**Traces to**: ADR-307 · ADR-309 · [#248](https://github.com/ChicagoDave/sharpee/issues/248)

## What shipped

A new way to test a story. A story's tests are now kept as one tree, in one file per story,
`<story-id>.tests.json` (ADR-307). The tree holds cards, an opening and then turns, with their
assertions and the points where a line of play forks. It replaces the testing that was shaped
like a transcript. A new package, `@sharpee/branch-tester`, was written to replay the tree against
a real engine. In Chord Writer, the Testing tab is now where the story is played. Before, it was a
panel beside the play area.

## Details

- The tree file has a schema, and tests that a file written out reads back the same. The test
  command finds the file by the story's id. Two programs read the file, the walker in
  `@sharpee/branch-tester` and Chord Writer, and they were checked to agree before the old testing
  was removed.
- The JSON file is the one record of a story's tests. The transcript-shaped files Chord Writer
  used before were removed, not kept beside it.
- The tools now look after a story's IFID (ADR-309). It is made when the story is created and
  kept in `<story-name>.config.json`, and it is written into the Chord header on save and on
  build. The compiler no longer asks the author for one.
- `@sharpee/transcript-tester` stays. It still owns the `.transcript` grammar, which Sharpee's own
  hand-written test suites use.
