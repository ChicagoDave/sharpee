# The Chord elegance test

One hundred invented stories, each played to a win. They are the instrument. The product is a list of the places where Chord or the platform could not say plainly what an author meant, with the real code for each. The plan is [`plan.md`](plan.md), and its decisions D1 to D15 are the rules here.

## Where to start

- **Resuming:** read [`ledger.md`](ledger.md). It holds one row per story. A story left at WRITING by a session that ended is carried on by a new writer from what is on disk.
- **Writing a story:** [`writer-brief.md`](writer-brief.md).
- **Reading one after its writer:** [`reader-brief.md`](reader-brief.md).
- **The examination of Chord's syntax,** Phases 6 to 28: [`examination/README.md`](examination/README.md).
- **What each story is about:** [`catalogue.md`](catalogue.md), generated from `catalogue.json`.

## One story's directory: `corpus/<id>/`

| File | What it holds |
|---|---|
| `<id>.intent.md` | what the author means, in plain English, written before any Chord document is opened and never changed after |
| `<id>.story` | the story |
| `<id>.play` | the play script: the winning line and the wrong attempts |
| `<id>.tests/` | the test tree, made from the play script by `write-tree.mjs` |
| `<id>.puzzles.json` | the puzzles, each tied to the cards that solve it and get it wrong |
| `<id>.friction.md` | the friction log |
| `<id>.compiles.log` | every version the compiler saw, as diffs, with its words |
| `<id>.reader.md` | the second reader's report |

`synthesis/` holds what only the main session uses, the list of known gaps among it. Writers and readers do not open it.

## The rules

- These stories are test material. They are never published, and they gate nothing.
- They record Chord 4.5.0. A later change to the language does not migrate them.
- Every tree plays at seed 42.
- `docs/work/chord-elegance/` is the only place this work writes. `packages/` does not change.
- While writers run, nobody rebuilds the platform. An agent writes only in its own story's directory, never writes to git, and never edits the ledger.
- A story's compile errors are part of writing it. A platform build or test suite that fails stops the work for David.
- Findings go to David before any issue is filed.

## Tools

Run from the repository root.

| Command | What it does |
|---|---|
| `node docs/work/chord-elegance/tools/compile.mjs <dir>` | compile, and log what changed and what the compiler said |
| `node docs/work/chord-elegance/tools/write-tree.mjs <dir> [--show all]` | make the tree from the play script and play it at seed 42 |
| `node docs/work/chord-elegance/tools/check-story.mjs <dir>` or `--batch <name>` | check that a story is finished |
| `node docs/work/chord-elegance/tools/tally.mjs --batch <name>` or `--all` | count friction entries |
| `node --test docs/work/chord-elegance/tools/*.test.mjs` | test the tools |
