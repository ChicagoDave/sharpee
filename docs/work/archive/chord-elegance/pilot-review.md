# Pilot review, 2026-12-29

Five stories, all passing `check-story.mjs --batch pilot`: 5 passing, 0 failures. Each was written by one agent and read by another.

## What it cost

| Story | Writer: tools / tokens / minutes | Reader: tools / tokens / minutes | Lines | Compiles | Problems logged (by the reader) |
|---|---|---|---|---|---|
| Dinner at Harrow Lock | 56 / 288k / 15.4 | 31 / 230k / 5.0 | 1,389 | 33 | 40 (15) |
| The Silent Tomb | 44 / 274k / 15.1 | 36 / 227k / 6.3 | 1,663 | 19 | 35 (8) |
| The Doldrums | 82 / 362k / 20.5 | 42 / 289k / 8.5 | 1,412 | 60 | 50 (14) |
| The Last Tram to Elm Street | 52 / 284k / 14.4 | 38 / 205k / 6.3 | 1,508 | 43 | 40 (14) |
| The Assay Office | 55 / 317k / 17.1 | 38 / 258k / 5.9 | 1,747 | 33 | 46 (12) |
| **Mean** | **58 / 305k / 16.5** | **37 / 242k / 6.4** | **1,544** | **38** | **42 (13)** |

One story costs about 547,000 tokens, writer and reader together. Ninety-five more at that rate is about 52 million. The five stories take 2.1 MB on disk, so a hundred would take about 40 MB, of which the compile logs are a large part.

## What it found

211 problems and 35 things that read well. The kinds: 58 wrong silently, 33 platform defects, 24 cannot be said, 19 misleading messages, 68 said awkwardly, 9 two ways to say one thing.

Many are the same problem met by writers who could not see each other's work. The ones confirmed so far are in `confirmed-failures.md`: 18, ten of them reproduced by the main session in small stories of its own. The full tally is `tallies/pilot.md`.

## What was wrong with the method, and what changed

- The compile log missed imported files. It covers them now.
- A generated rule test that failed only through its setup pushed a writer to redesign a story. A story may now accept such a failure under a log entry.
- Writers shared one scratch directory, and two overwrote each other's files. Each has its own now.
- A play script that forks from the opening makes `sharpee test` print stale text on later branches. The script reader refuses that now.
- A reader opened the list of known gaps by mistake. It has moved to `synthesis/`.
- One catalogue name was a real person's, two were saga figures, and one plot followed a real man's life. All are changed, and the other names have been gone through.
- The guide has 83 pages counting section fronts, not 76.

## What is still weak

- **First attempts are often written down late.** The writer of The Doldrums wrote seven before compiling and filled in the rest from the compile log. The intent file, written before any Chord is read, is the firmer evidence.
- **`passes` does not mean faultless.** In The Assay Office one mistake with the acid leaves the story impossible to win. The faults readers found are left in the stories and named in their reports.
- **Writers know IF and have read the primer.** What a newcomer trips over is not measured here.
- **The same failures will be met again and again** unless later writers are told about them. The catalogue sends 77 of the 100 stories to conscience, which never worked in the four pilot stories that logged it.

## Proposed

1. Give later writers `confirmed-failures.md`, to be opened only after the intent file and the first attempts. A repeat becomes a one-line entry, which still counts how often it is met.
2. Batches of 19 as planned, ten writers at once. Five at once ran without trouble; ten is untried.
3. Run Batch A, then stop and look: how many of its findings are new? If few are, fix the confirmed failures before spending the rest on them, or shorten the test.
