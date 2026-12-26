# The regression floor against the baseline

Recorded 2026-12-25 19:43 CST, session fe4fb5, at `d3ebd0444`. Each output is compared line by line
with Phase 1's baseline (`c2c744701`), after the masking `census-baseline.md` describes. Outputs are
in `logs/who-speaks-first/p8/`, which is not committed: `turbo.txt`, `floors-1/`,
`compare-baseline.txt`, and `coverage-chain.txt` and `coverage-unit.txt`.

## Each floor

| Floor | Baseline | Now | Lines moved |
|---|---|---|---|
| Package suites, run with the cache off | 74 of 74 tasks | 74 of 74 tasks | not compared by line; see the test counts below |
| Repository scripts | 195 passed | 195 passed | not compared by line |
| Testing surface | 386 passed | 386 passed | not compared by line |
| PaneHost.Tests | 1,349 of 1,349 | 1,352 of 1,352 | 3 tests added in Phase 4 |
| Dungeo walkthrough chain | 949 passed | 949 passed | 0 |
| Dungeo unit transcripts, seed 42 | 1,715 passed, 10 failed | 1,715 passed, 10 failed | 0 |
| Chain, every actor shown | 4,685 lines | 4,685 lines | 0 |
| Unit, every actor shown | 1,714 passed, 11 failed | 1,714 passed, 11 failed | 0 |
| Test stories: ferry, lodge, orchard, quay, scullery, stationer | exit 0 each | exit 0 each | 0 |
| Test story `drawing-room` | did not exist | 6 cards, 12 assertions, 2 of 2 claims | new in Phase 6 |
| The Alderman (for information) | 75 passed | 75 passed | 4 event records |
| Character Acceptance (for information) | 1 failed, all others passed | 1 failed, all others passed | 2 event records |
| Ides of March (for information) | 38 cards passed, at `9303f173c` | 40 cards passed | the two counts |

The outputs hold the same failures as the baseline: Dungeo's 10 unit tests (11 with every actor
shown), and `b3-seek-out-recycle` in Character Acceptance (issue 1034). The four `--check` runs
(aliases, grammar, manifest, protocol) report a match. PaneHost.Tests used the toolchain staged for
this branch in Phase 7; no source has changed since.

No line moved in the 18 story outputs against Phase 7 either.

## Every moved line

| Where | What moved | Decision | Ruling |
|---|---|---|---|
| The Alderman, `character.line.spoken` for `chelsea-asks-catherine`, 4 times | `params` was empty and now holds `speaker`. The rest of each record is equal | issue 1028, Phase 1 | accepted: David, "a", 2026-12-25 |
| Character Acceptance, `character.goal.step` for `steward-blurts-confession`, 2 times | Gains `params` with `speaker`. The rest of each record is equal | issue 1028, Phase 1 | accepted: David, "a", 2026-12-25 |
| Ides of March, the card and command counts | 38 cards and 37 commands became 40 and 39, from the two `wait` cards added in Phase 3 | D1 | David, "move the stories to match the new rules", 2026-12-25 |

The comparison also lists one line of Ides of March that names the folder it was run from, because
its baseline was played in a scratch worktree. It is not a change.

Every entry already has a ruling. No recording needs to be made again.

**Ruling on this census**: David, "accepted", 2026-12-25.

## Package test counts

No package has fewer tests than at the baseline. The packages whose counts changed:

| Package | Baseline | Now |
|---|---|---|
| branch-tester | 566 | 578 |
| character | 655 | 717 |
| chord | 2,190 | 2,263 |
| engine | 937, 7 skipped | 939, 7 skipped |
| stdlib | 2,059 | 2,065 |
| story-loader | 1,876, 1 skipped | 1,963 |
| world-index | 283, 1 skipped | 284, 1 skipped |
| world-model | 1,736 | 1,745 |

## What the transcripts do not cover

**Random points.** Dungeo's runs know 32 points. The chain fires 17 and the unit transcripts fire
18, as at the baseline. These 10 fire in neither, so a line that depends on one of them was not
compared:

- `basic-combat.blow.hero`, `basic-combat.blow.villain`
- `dungeo.troll.axe-recovery`
- `stdlib.attacking.outcome`, `stdlib.deadly-room.lethal`, `stdlib.probabilistic-death.lethal`
- `stdlib.npc.exit`, `stdlib.npc.move`
- `stdlib.throwing.catch`, `stdlib.throwing.hit-actor`

The Alderman and Character Acceptance's `b3` transcripts fire none of the 11 points they know.

**Who speaks.** Dungeo has no modeled characters, so its unchanged output shows that the rest of the
platform did not move. It does not test the speech step. The speech step is tested by the
`adr-421` and `who-speaks` suites, by `drawing-room`, and by the stories with goals, reactions or
threads: The Alderman, Character Acceptance, Ides of March and the stationer.
