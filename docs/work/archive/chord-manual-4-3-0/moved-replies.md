# Moved replies: the companion trees on Chord 4.3.0

**Plan**: `docs/work/chord-manual-4-3-0/plan-20261201-chord-manual-4-3-0.md`, Phase 2.
**Taken**: 2026-12-01, session c0f22e, on `main` at `be6c6fd73` plus this phase's uncommitted edits.
**Toolchain**: the in-repo CLI, `node packages/devkit/dist/cli.js --version` → `Sharpee 5.8.0 · Chord 4.3.0`.

## Result

No reply moved. `node packages/devkit/dist/cli.js test .` exited 0 in all 37 companion folders after the migration, with every card and every assertion passing and no tree file changed (`git status --porcelain tutorials/relighting/chord-v4.3.0` lists only the 37 `relighting.story` files).

No tree was re-recorded, and no defect was suspected in a card.

## What this does and does not show

- It shows that every reply a tree card asserts on reads the same on 4.3.0 as it did on 4.1.0, with `singular` or `plural` on every thing and door.
- It does not show that every reply the book quotes is unmoved. A quoted transcript line that no card asserts on is replayed in Phase 4, which re-records every quoted block from a run.
- Every `sharpee test` report now ends with the "Examinable lens:" report, so every quoted test report moves by that much. The counts are in `census.md`, section 7.

## Entries

None.
