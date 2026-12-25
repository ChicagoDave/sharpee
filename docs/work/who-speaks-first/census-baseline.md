# The baseline, and what Phase 1's fix moved

Recorded 2026-12-25, session 85bd59, on branch `who-speaks-first` at `c2c744701`, before any
source changed. The full outputs are in `logs/who-speaks-first/baseline/`, which is not committed.

## Each floor

| Floor | Command | Baseline | After Phase 1's fix |
|---|---|---|---|
| Package suites | `pnpm exec turbo run test:ci --continue` | 74 of 74 tasks | 74 of 74 tasks |
| Repository scripts | `pnpm test:scripts` | 195 passed | 195 passed |
| Testing surface | `vitest run` in `tools/ide/web/testing-surface` | 386 passed | 386 passed |
| PaneHost.Tests | `dotnet test`, with the three toolchain variables | 1349 of 1349 | 1349 of 1349 |
| Dungeo walkthrough chain | `--test --chain -v` | exit 0, 5,626 lines | no line moved |
| Dungeo unit transcripts | `--test --seed 42 -v` | 1715 passed, 10 failed, 10 expected failures, 2 skipped, 2 transcript errors | no line moved |
| Chain, every actor shown | `--omniscient --bless` on scratch copies | 4,685 lines | no line moved |
| Unit, every actor shown | `--omniscient` | 1714 passed, 11 failed, otherwise as above | no line moved |
| Test stories: ferry, lodge, orchard, quay, scullery, stationer | `./sharpee test` | exit 0 each | no line moved |
| The Alderman (for information) | `--seed 42 -v` | all passed | 4 event records moved |
| Character Acceptance (for information) | one run for each of its stories | 1 failed, all others passed | 2 event records moved |

The one failure in Character Acceptance is `b3-seek-out-recycle`, and it is in the baseline too.

## How the floors are run

- `logs/who-speaks-first/run-floors.sh <folder>` runs everything but turbo, side by side where the
  runs share no files. Turbo runs first and alone, because it rewrites `stories/dungeo/dist`.
- PaneHost.Tests runs in ten groups side by side. The script adds up the groups and fails unless
  the total equals what the test runner lists. That took it from 7 min 40 s to under 2 minutes.
- `logs/who-speaks-first/compare.py <before> <after>` compares the text line by line. It masks
  clock times, dates, durations, session and event ids, and temporary folders. Two runs of the
  baseline build compared equal on every line.

## What moved

No line a player reads moved. Six event records changed, all by issue 1028: a goal's line now
carries its speaker in a conversation too, and an `act` step carries its values as a line does.

| Story | Record | Times |
|---|---|---|
| The Alderman | `character.line.spoken`, `chelsea-asks-catherine`: `params` was empty and now holds `speaker` | 4 |
| Character Acceptance | `character.goal.step`, `steward-blurts-confession`: gains `params` with `speaker` | 2 |

**Ruling**: accepted. David answered "a" on 2026-12-25 to a message that recommended accepting the
six and asked A or B for the skipped text; Claude read it as both and told him so. Nothing was
re-recorded, because no recording holds these records.

## Found in Phase 1

- **The same fault reached further than issue 1031 said.** A goal's `act` step also printed
  `variantses`, and a goal that said a `verbatim` phrase printed nothing. The one fix covers both.
- **A line heard from the next room skips a text.** Bram says a `cycling` phrase twice to Cara while
  the player listens next door. The player hears "Bram one again." and then "Bram one again.", and
  never "Bram one.". Each line is rendered twice, once as written and once as heard, and each
  rendering moved the cycle on. By reading the code, a reaction's or a thread's line did the same.
  **Ruling**: David, 2026-12-25, "a", to "Fix it now". `createRenderContextFactory` in
  `packages/engine/src/prose-pipeline/render-context.ts` now lets one saying pick its text once in
  a turn, however often it is rendered. All floors ran again after it, and no further line moved.
