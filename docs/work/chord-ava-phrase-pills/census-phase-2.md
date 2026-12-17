# Census, Phase 2: what one reader of phrase uses must not change, and what moved

## The floor, taken 2026-12-17 at commit 3c3638c29, before any reader changed

| Check | Result |
|---|---|
| `node dist/cli/sharpee.js --test --chain stories/dungeo/walkthroughs/wt-*.transcript` (after `./repokit build dungeo`) | 949 of 949 passing, 17 transcripts |
| `node packages/devkit/dist/cli.js test test-stories/<name>/` | ferry 10 cards / 12 assertions, lodge 10 / 13, orchard 21 / 28, quay 1 / 4, scullery 2 / 3, stationer 4 / 5, all passing; every claim held |
| `pnpm --filter ./packages/story-loader test:ci` | 70 failing (the two accepted-red documentation suites), 1723 passing, 1 skipped |
| What the story loader builds (description templates and each thing's snippet map) for every `.story` that compiles | 1161 stories, 347 compile, 341 load, 35 splice a marker; saved for comparison |

## The story loader: nothing moved

After the loader took the compiler's marker uses in place of its own scan, what it builds is identical for all 341 stories that load (4983 description templates, 50 snippet maps). Story-loader suite: 70 failing (the same two accepted-red documentation suites), 1729 passing (1723 and the six new tests).

## `world-index`: recorded output

The switch itself moved none: its suite, `corpus-shape.test.ts` among it, passed unchanged (268 before; 282 with the 14 new tests). The one pin that moved later is `lodge`'s own count, for the line added below.

## `world-index`: what its report says differently

The report is not pinned by a test for most stories, so it was built for every `.story` that compiles (347) with the old `prose.ts` and the new one.

**Findings.** `noObject`, `ambiguous`, `missingWord`, `edges` and `undescribed` hold the same findings, none gone and none new. What changes is the thing and clause shown on a passage, and the order: passages after the first-visit texts are now in source order (165 stories).

**Passages whose thing or clause changed**: 1396 of 10072, in 189 stories.

| Change | Passages |
|---|---|
| A passage that had no thing gains one | 713 |
| A passage that had no firing clause gains one | 676 |
| A passage is attributed to another place, because it is used in several and the first in source order now wins | 7 |

The seven:

| Story | Passage | Was | Is |
|---|---|---|---|
| `branch-stories/upps` | `quint-blocks` | tram-car, on entering | landing-pad (an exit) |
| `test-stories/stationer` | `till-bell` | lamp, after switching_on | on every-turn |
| `test-stories/stationer` | `too-dark` | ink-bottle, on pushing | action stamping |
| `test-stories/stationer` | `need-stamp` | ink-bottle, on taking | action stamping |
| `test-stories/stationer` | `price-note` | price-list, on reading | on touching |
| `tutorials/relighting` chapter 23 | `no-such-word` | hand-lamp, on lighting | action sparking |
| `tutorials/relighting` part 8 | `no-such-word` | beacon, on lighting | action mending |

One rule was added to meet criterion 20 ("every passage the old walk attributed is still attributed"): a passage takes the first line that names a thing or a clause, not simply the first line. Without it, `quay-verse` in `test-stories/quay/seeded/quay-verse-turn.story`, named first by the header prologue, lost its thing and clause.

**One new finding**, in one fixture: `tools/explorer-probe/fixtures/declared-state-fixture` now lists `tap` under tools no prose names. "The tap drips." is printed from the tap's own `when drip expires`, which the old walk did not cover, so it now counts as the tap's own text; the rule that a thing's own text does not count for this list is unchanged.

## The toolchain and Chord Ava

Rebuilt with `./repokit build` and vendored again. PaneHost suite, first run: 1003 passing, 2 failing, both pinning where `lodge`'s findings sit in the World tab's Incomplete view.

| Noun | Passage | Was | Is |
|---|---|---|---|
| study door | `warden-blocks`, "The warden does not move from the study door." | no thing ("In other text") | the Hall ("In room and scenery descriptions") |
| steps | `vault-flooded`, "The steps go down into black water. Something upstream is shut." | no thing | the Hall |
| upstream | `vault-flooded` | no thing | the Hall |

All three are the Hall's blocked-exit messages, which the old walk never reached (ADR-415 D9: such a passage gains the thing it hangs off).

**David reviewed this on 2026-12-17** ("add the line to lodge and rerun the Chord Ava tests"): the move stands, and `lodge` gains one passage that belongs to no thing, so that "In other text" stays tested against a real story.

The line: a phrase `loon-call`, "Somewhere, a loon.", that no line prints (`test-stories/lodge/lodge.story`), with obligation OB-106 added to its test set first. It adds one noun, `loon`, and `lodge`'s tree walk is unchanged (10 cards, 13 assertions, 8 of 8 claims).

Re-recorded, old and new:

| Where | Pin | Was | Is |
|---|---|---|---|
| `tools/ide/PaneHost.Tests/WorldIncompleteRealPathTests.cs` | nouns not in the game | 31 | 32 |
| same | noun candidates, and question 4's count | 35 | 36 |
| same | nouns under the three headings | 9, 19, 3 | 9, 22, 1 |
| `packages/world-index/tests/locate.test.ts` | located phrase records in `lodge` | 55 | 56 |

PaneHost suite after: 1005 of 1005. `world-index`: 282 passing. `branch-tester`: 552 passing.

## The other floor checks

Dungeo's chain: 949 of 949, no transcript changed. Each test story's tree: the same counts as the floor, no card changed. The whole test gate: 73 of 74, failing only in the two accepted-red documentation suites.
