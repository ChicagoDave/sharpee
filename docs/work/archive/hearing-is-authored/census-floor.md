# Phase 6 census: the regression floor and Dungeo's lines

**Run**: 2026-12-24, 20:24 to 20:34 CST, session 7e5e73, branch `hearing-is-authored` at `cca7710bf`, on the bundle built with `./repokit build dungeo` at 19:56. No platform source is newer than that bundle.

**Result**: no Dungeo line moved. Nothing needs re-recording, and nothing was re-recorded.

## The floors against their baselines

| Floor | Baseline (ADR-400 census) | This run |
|---|---|---|
| `pnpm exec turbo run test:ci` | 74 of 74 tasks | 74 of 74 tasks, exit 0 (all 74 from cache; see the notes) |
| `pnpm test:scripts` | 195 passed | 195 passed |
| Testing-surface suite | 386 passed | 386 passed |
| PaneHost.Tests | 1349 of 1349 | 1349 of 1349 (see the notes) |
| Dungeo walkthrough chain | 949 passed | 949 passed |
| Dungeo unit transcripts, seed 42 | 1715 passed, 10 failed, 10 expected failures, 2 skipped, 2 transcript errors | the same counts |
| Test stories: ferry, lodge, orchard, quay, scullery, stationer | exit 0 each | exit 0 each |
| `./repokit` grammar, manifest, protocol, aliases with `--check` | exit 0 each | exit 0 each |

## How the lines were compared

An assertion can pass while the text around it changes, so the counts alone do not show that no line moved. A bundle was built at `46676d316`, the commit the branch started from, in a scratch worktree. Both bundles played the same transcripts, and the outputs were compared line by line.

| Comparison | Lines | Lines that moved |
|---|---|---|
| Walkthrough chain, as the player sees it | 5,626 | 0 |
| Walkthrough chain with every actor's acts shown (`--omniscient`), recorded from scratch copies | 4,685 | 0 |
| Unit transcripts, text and event records | 22,083 | 0 |
| Unit transcripts with every actor's acts shown | 22,094 | 0 |

Clock times, dates in ISO form, durations, session ids, event ids and the output folder's name differ on every run and were masked first. The 10 failing unit tests are the same tests with the same output on both bundles. With every actor's acts shown, one more unit test fails, on both bundles alike.

## The decisions that could have moved a line

- **A sound is heard only where the story says.** Dungeo plays no sound and has no listener NPC, so no line was predicted to move, and none did.
- **An act has a sound side.** It is off unless a story says `use action-sounds`, and Dungeo does not. This is ADR-401 Acceptance 3: the chain is unchanged by action sounds.
- **Every spoken line has a sound side.** No line moved, in the text or in the event records.

## Notes on the runs

- **Turbo came from cache.** A first turbo run was stopped partway so that the floors could run side by side. The second run found all 74 tasks already recorded as passing on the same inputs, so it ran none of them again.
- **The first set of Dungeo runs on this branch was thrown out.** Turbo rewrote `stories/dungeo/dist` while they were reading it, and one run stopped with a load error. All four were repeated after turbo finished, and the figures above are from the repeat.
- **PaneHost.Tests runs on the staged toolchain**, staged on 2026-12-18, before this branch began. Its tests that call the `sharpee` command use that older platform, so the result says the app still passes, and says little about this branch's platform code.

## What this does not cover

The comparison covers only what the transcripts play. The walkthrough chain fired 17 of Dungeo's 32 random points and the unit transcripts fired 18, so a line on a path neither plays is not covered.

## Ruling

David accepted the census as it stands on 2026-12-24 ("yes, accept the census"): no line moved and none is re-recorded.
