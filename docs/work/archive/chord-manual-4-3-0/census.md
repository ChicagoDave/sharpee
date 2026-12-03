# Census: what Chord 4.3.0 breaks in The Chord Manual

**Plan**: `docs/work/chord-manual-4-3-0/plan-20261201-chord-manual-4-3-0.md`, Phase 1.
**Taken**: 2026-12-01, session 755939, on `main` at `90388e8fc` plus this phase's uncommitted copies.
**Toolchain**: the in-repo CLI, `node packages/devkit/dist/cli.js --version` → `Sharpee 5.8.0 · Chord 4.3.0`. npm still served 5.7.1 on this day.
**Subject**: `docs/book/chord-v4.3.0/` and `tutorials/relighting/chord-v4.3.0/`, both copied from the 4.1.0 paths with only the version lines changed. Nothing is migrated yet, so every number here is the size of the work, not a defect.

## Headline

- **Companion folders**: 37 copied (the six tree-less `part-2` to `part-7` are left out, D-5). All 37 fail `compose --check`. Summed diagnostics: 897 `analysis.singular-plural-missing`, 819 `parse.removed-aka-line`, 363 `parse.removed-folded-kind`, 29 `analysis.singular-plural-unsafe-ending`.
- **Chord examples**: 306 `chord` fences; 305 fail the snippet check. The checker's own total, fences and snapshots together, is 342 failures.
- **Inside the fences**: 167 `create` lines, 40 with the kind folded onto the head, and 56 `aka` body lines.
- **Quoted command blocks**: 57, each re-recorded from a real run in Phase 4.
- **"Chord Writer" in prose**: 10 lines in the front matter and parts (the plan counted 11 across the edition; the count here is prose lines outside fences).

## How it was made

Two read-only commands and one scratch script, none kept in the repository:

- `node scripts/check-chord-snippets.cjs docs/book/chord-v4.3.0` (exit 1, 3,485 lines of output), read for its per-chapter table and its diagnostic codes.
- `node packages/devkit/dist/cli.js compose relighting.story --check --json`, run in each of the 37 folders, counted by code.
- A walk of the edition's `frontmatter/` and `parts/` markdown that tracks fences, counts the changed forms inside `chord` fences, and lists prose lines by word.

Section 4's lists are word matches, so they are candidates to read, not findings. The plan names the chapters that teach the removed forms (5, 6, 3, 8, 9, 11, 21, 24, 26); those lists are the cross-check.

## 1. Companion folders: `compose relighting.story --check` on the in-repo CLI

| Folder | Errors | Warnings | Codes (count) |
|---|---|---|---|
| chapter-05 | 8 | 0 | `parse.removed-folded-kind` (8) |
| chapter-06 | 23 | 0 | `parse.removed-folded-kind` (8), `analysis.singular-plural-missing` (8), `parse.removed-aka-line` (7) |
| chapter-07 | 31 | 0 | `analysis.singular-plural-missing` (13), `parse.removed-aka-line` (10), `parse.removed-folded-kind` (8) |
| chapter-08 | 33 | 0 | `analysis.singular-plural-missing` (15), `parse.removed-aka-line` (10), `parse.removed-folded-kind` (8) |
| chapter-09 | 41 | 0 | `analysis.singular-plural-missing` (19), `parse.removed-aka-line` (14), `parse.removed-folded-kind` (8) |
| chapter-10 | 41 | 0 | `analysis.singular-plural-missing` (19), `parse.removed-aka-line` (14), `parse.removed-folded-kind` (8) |
| chapter-11 | 47 | 0 | `analysis.singular-plural-missing` (20), `parse.removed-aka-line` (16), `parse.removed-folded-kind` (10), `analysis.singular-plural-unsafe-ending` (1) |
| chapter-12 | 49 | 0 | `analysis.singular-plural-missing` (21), `parse.removed-aka-line` (17), `parse.removed-folded-kind` (10), `analysis.singular-plural-unsafe-ending` (1) |
| chapter-13 | 55 | 0 | `analysis.singular-plural-missing` (24), `parse.removed-aka-line` (20), `parse.removed-folded-kind` (10), `analysis.singular-plural-unsafe-ending` (1) |
| chapter-14 | 55 | 0 | `analysis.singular-plural-missing` (24), `parse.removed-aka-line` (20), `parse.removed-folded-kind` (10), `analysis.singular-plural-unsafe-ending` (1) |
| chapter-15 | 58 | 0 | `analysis.singular-plural-missing` (25), `parse.removed-aka-line` (22), `parse.removed-folded-kind` (10), `analysis.singular-plural-unsafe-ending` (1) |
| chapter-16 | 60 | 0 | `analysis.singular-plural-missing` (26), `parse.removed-aka-line` (23), `parse.removed-folded-kind` (10), `analysis.singular-plural-unsafe-ending` (1) |
| chapter-17 | 60 | 0 | `analysis.singular-plural-missing` (26), `parse.removed-aka-line` (23), `parse.removed-folded-kind` (10), `analysis.singular-plural-unsafe-ending` (1) |
| chapter-18 | 60 | 0 | `analysis.singular-plural-missing` (26), `parse.removed-aka-line` (23), `parse.removed-folded-kind` (10), `analysis.singular-plural-unsafe-ending` (1) |
| chapter-19 | 62 | 0 | `analysis.singular-plural-missing` (27), `parse.removed-aka-line` (24), `parse.removed-folded-kind` (10), `analysis.singular-plural-unsafe-ending` (1) |
| chapter-20 | 62 | 0 | `analysis.singular-plural-missing` (27), `parse.removed-aka-line` (24), `parse.removed-folded-kind` (10), `analysis.singular-plural-unsafe-ending` (1) |
| chapter-21 | 62 | 0 | `analysis.singular-plural-missing` (27), `parse.removed-aka-line` (24), `parse.removed-folded-kind` (10), `analysis.singular-plural-unsafe-ending` (1) |
| chapter-22 | 62 | 0 | `analysis.singular-plural-missing` (27), `parse.removed-aka-line` (24), `parse.removed-folded-kind` (10), `analysis.singular-plural-unsafe-ending` (1) |
| chapter-23 | 62 | 0 | `analysis.singular-plural-missing` (27), `parse.removed-aka-line` (24), `parse.removed-folded-kind` (10), `analysis.singular-plural-unsafe-ending` (1) |
| chapter-24 | 62 | 0 | `analysis.singular-plural-missing` (27), `parse.removed-aka-line` (24), `parse.removed-folded-kind` (10), `analysis.singular-plural-unsafe-ending` (1) |
| chapter-25 | 62 | 0 | `analysis.singular-plural-missing` (27), `parse.removed-aka-line` (24), `parse.removed-folded-kind` (10), `analysis.singular-plural-unsafe-ending` (1) |
| chapter-26 | 64 | 0 | `analysis.singular-plural-missing` (27), `parse.removed-aka-line` (26), `parse.removed-folded-kind` (10), `analysis.singular-plural-unsafe-ending` (1) |
| chapter-27 | 64 | 0 | `analysis.singular-plural-missing` (27), `parse.removed-aka-line` (26), `parse.removed-folded-kind` (10), `analysis.singular-plural-unsafe-ending` (1) |
| chapter-28 | 64 | 0 | `analysis.singular-plural-missing` (27), `parse.removed-aka-line` (26), `parse.removed-folded-kind` (10), `analysis.singular-plural-unsafe-ending` (1) |
| chapter-29 | 64 | 0 | `analysis.singular-plural-missing` (27), `parse.removed-aka-line` (26), `parse.removed-folded-kind` (10), `analysis.singular-plural-unsafe-ending` (1) |
| chapter-30 | 64 | 0 | `analysis.singular-plural-missing` (27), `parse.removed-aka-line` (26), `parse.removed-folded-kind` (10), `analysis.singular-plural-unsafe-ending` (1) |
| chapter-31 | 64 | 0 | `analysis.singular-plural-missing` (27), `parse.removed-aka-line` (26), `parse.removed-folded-kind` (10), `analysis.singular-plural-unsafe-ending` (1) |
| chapter-32 | 68 | 0 | `analysis.singular-plural-missing` (29), `parse.removed-aka-line` (28), `parse.removed-folded-kind` (10), `analysis.singular-plural-unsafe-ending` (1) |
| chapter-33 | 70 | 0 | `analysis.singular-plural-missing` (30), `parse.removed-aka-line` (29), `parse.removed-folded-kind` (10), `analysis.singular-plural-unsafe-ending` (1) |
| chapter-34 | 77 | 0 | `parse.removed-aka-line` (32), `analysis.singular-plural-missing` (32), `parse.removed-folded-kind` (12), `analysis.singular-plural-unsafe-ending` (1) |
| chapter-36 | 77 | 0 | `parse.removed-aka-line` (32), `analysis.singular-plural-missing` (32), `parse.removed-folded-kind` (12), `analysis.singular-plural-unsafe-ending` (1) |
| chapter-37 | 77 | 0 | `parse.removed-aka-line` (32), `analysis.singular-plural-missing` (32), `parse.removed-folded-kind` (12), `analysis.singular-plural-unsafe-ending` (1) |
| chapter-38 | 77 | 0 | `parse.removed-aka-line` (32), `analysis.singular-plural-missing` (32), `parse.removed-folded-kind` (12), `analysis.singular-plural-unsafe-ending` (1) |
| chapter-39 | 77 | 0 | `parse.removed-aka-line` (32), `analysis.singular-plural-missing` (32), `parse.removed-folded-kind` (12), `analysis.singular-plural-unsafe-ending` (1) |
| chapter-40 | 77 | 0 | `parse.removed-aka-line` (32), `analysis.singular-plural-missing` (32), `parse.removed-folded-kind` (12), `analysis.singular-plural-unsafe-ending` (1) |
| part-1 | 1 | 0 | `parse.removed-folded-kind` (1) |
| part-8 | 68 | 0 | `analysis.singular-plural-missing` (29), `parse.removed-aka-line` (27), `parse.removed-folded-kind` (12) |

37 folders; 0 with no error.

All codes, summed over the folders:

- `analysis.singular-plural-missing`: 897
- `parse.removed-aka-line`: 819
- `parse.removed-folded-kind`: 363
- `analysis.singular-plural-unsafe-ending`: 29

Note: the compiler stops reporting some classes of error behind others (a parse error hides the analysis pass for that file), so these counts are a floor for the analysis codes.

## 2. The snippet check of the new edition, in-repo CLI

| Chapter | Fences | Complete | Snapshot | Fragment | Waiting | Failed |
|---|---|---|---|---|---|---|
| frontmatter/01-how-to-read.md | 2 | 0 | 0 | 0 | 0 | 2 |
| parts/part-1/01-the-shape-of-a-story-file.md | 4 | 0 | 0 | 0 | 0 | 4 |
| parts/part-1/02-the-story-header.md | 4 | 0 | 0 | 0 | 0 | 4 |
| parts/part-1/03-the-player-and-the-start.md | 4 | 0 | 0 | 0 | 0 | 4 |
| parts/part-2/05-rooms-and-exits.md | 8 | 0 | 0 | 0 | 0 | 8 |
| parts/part-2/06-things.md | 9 | 0 | 0 | 0 | 0 | 9 |
| parts/part-2/07-containers-and-supporters.md | 7 | 0 | 0 | 0 | 0 | 7 |
| parts/part-2/08-doors-locks-and-keys.md | 4 | 0 | 0 | 0 | 0 | 4 |
| parts/part-2/09-what-things-can-do-the-trait-words.md | 10 | 0 | 0 | 0 | 0 | 10 |
| parts/part-2/10-light-dark-and-the-other-senses.md | 4 | 0 | 0 | 0 | 0 | 4 |
| parts/part-2/11-regions.md | 6 | 0 | 0 | 0 | 0 | 6 |
| parts/part-2/12-ways-that-are-closed-hidden-or-strange.md | 7 | 0 | 0 | 0 | 0 | 7 |
| parts/part-3/13-states.md | 11 | 0 | 0 | 0 | 0 | 11 |
| parts/part-3/14-reacting-to-the-player-on-and-after.md | 11 | 0 | 0 | 0 | 0 | 11 |
| parts/part-3/15-what-a-clause-can-say-and-do.md | 8 | 0 | 0 | 0 | 0 | 8 |
| parts/part-3/16-conditions.md | 9 | 0 | 0 | 0 | 0 | 9 |
| parts/part-3/17-choosing-between-outcomes.md | 6 | 0 | 0 | 1 | 0 | 5 |
| parts/part-3/18-counting-scoring-and-ending.md | 13 | 0 | 0 | 0 | 0 | 13 |
| parts/part-3/19-time.md | 11 | 0 | 0 | 0 | 0 | 11 |
| parts/part-4/20-phrases.md | 11 | 0 | 0 | 0 | 0 | 11 |
| parts/part-4/21-a-things-own-words.md | 5 | 0 | 0 | 0 | 0 | 5 |
| parts/part-4/22-changing-the-standard-messages.md | 6 | 0 | 0 | 0 | 0 | 6 |
| parts/part-4/23-new-verbs.md | 12 | 0 | 0 | 0 | 0 | 12 |
| parts/part-4/24-new-kinds-of-thing.md | 14 | 0 | 0 | 0 | 0 | 14 |
| parts/part-4/25-bending-the-standard-grammar.md | 6 | 0 | 0 | 0 | 0 | 6 |
| parts/part-5/26-people-who-act.md | 11 | 0 | 0 | 0 | 0 | 11 |
| parts/part-5/27-asking-and-telling.md | 9 | 0 | 0 | 0 | 0 | 9 |
| parts/part-5/28-conversations-with-a-shape.md | 8 | 0 | 0 | 0 | 0 | 8 |
| parts/part-5/29-inner-lives.md | 12 | 0 | 0 | 0 | 0 | 12 |
| parts/part-5/30-principles.md | 9 | 0 | 0 | 0 | 0 | 9 |
| parts/part-5/31-more-than-one-protagonist.md | 8 | 0 | 0 | 0 | 0 | 8 |
| parts/part-6/32-machines.md | 7 | 0 | 0 | 0 | 0 | 7 |
| parts/part-6/33-vehicles.md | 7 | 0 | 0 | 0 | 0 | 7 |
| parts/part-6/34-open-water-and-open-ground.md | 13 | 0 | 0 | 0 | 0 | 13 |
| parts/part-6/35-the-opt-in-systems.md | 4 | 0 | 0 | 0 | 0 | 4 |
| parts/part-7/36-sound-music-and-pictures.md | 13 | 0 | 0 | 0 | 0 | 13 |
| parts/part-7/37-the-page-the-player-sees.md | 6 | 0 | 0 | 0 | 0 | 6 |
| parts/part-8/39-claims.md | 4 | 0 | 0 | 0 | 0 | 4 |
| parts/part-8/40-publishing.md | 3 | 0 | 0 | 0 | 0 | 3 |

Fences: 306; failed: 305.
The checker's own total (fences and snapshots): 342 failure(s).

Diagnostic codes in the checker's output (lines, not distinct sites; a snapshot's errors repeat under each fence proven against it):

- `analysis.singular-plural-missing`: 898
- `parse.removed-aka-line`: 820
- `parse.removed-folded-kind`: 412
- `analysis.singular-plural-unsafe-ending`: 29
- `parse.unknown-declaration`: 10
- `parse.header-field`: 3
- `parse.story-clause`: 1
- `parse.use-top-level`: 1

## 3. Chord fences in the edition (frontmatter and parts)

- `chord` fences: 306
- `create` lines inside them: 167
- of those, with a kind folded onto the head (`create X, a ...`): 40
- `aka` body lines inside them: 56

## 4. Prose that teaches a form 4.3.0 changes

Matched outside fences by word, so each list is every candidate line and includes lines that only mention the word. Phase 3 reads each one.

### The word `aka` in prose (3)

- docs/book/chord-v4.3.0/parts/part-2/06-things.md:124: The player will not always use your name for a thing. An `aka` line lists the
- docs/book/chord-v4.3.0/parts/part-2/06-things.md:136: `aka` for every noun your own prose uses about it. The Gate Court's
- docs/book/chord-v4.3.0/parts/part-2/09-what-things-can-do-the-trait-words.md:132: the `aka` line: once the description has said "margin", `read margin` has to

### A folded head in inline code, or "same line" / "on one line" / "folded" (6)

- docs/book/chord-v4.3.0/frontmatter/01-how-to-read.md:92: Type a marked row on the same line as the row above it, with one space
- docs/book/chord-v4.3.0/parts/part-1/02-the-story-header.md:55: You may not put a name on the same line as `authors:`. The compiler asks for
- docs/book/chord-v4.3.0/parts/part-1/02-the-story-header.md:142: A short value may also sit on the same line as its key, which is how
- docs/book/chord-v4.3.0/parts/part-2/05-rooms-and-exits.md:91: The `exits:` line holds several exits on one line, separated by commas. It
- docs/book/chord-v4.3.0/parts/part-3/16-conditions.md:65: A whole condition goes on one line. If a line is getting long, that is a
- docs/book/chord-v4.3.0/parts/part-8/38-test-trees.md:311: and takes a number in `ordinal`. The continuation of the same line is

### "plural" or "singular" in prose (4)

- docs/book/chord-v4.3.0/parts/part-2/06-things.md:84: **`plural`** says that the thing's name is a plural noun. The story then
- docs/book/chord-v4.3.0/parts/part-2/09-what-things-can-do-the-trait-words.md:3: You have met a handful of trait words already: `scenery`, `plural`, `proper`,
- docs/book/chord-v4.3.0/parts/part-4/21-a-things-own-words.md:111: Look at the condition: `the candles is lit`. The candles are plural, and
- docs/book/chord-v4.3.0/parts/part-5/26-people-who-act.md:77: `plural`.

## 5. Quoted command blocks (57)

Every non-`chord` fence that holds one of: `sharpee test`, `sharpee --version`, `sharpee publish`, `sharpee build`, `compose`. Each is re-recorded from a real run in Phase 4.

- docs/book/chord-v4.3.0/parts/part-1/04-build-play-read-an-error.md:36 (`shell`, 1 lines): sharpee --version
- docs/book/chord-v4.3.0/parts/part-1/04-build-play-read-an-error.md:60 (`shell`, 1 lines): compose
- docs/book/chord-v4.3.0/parts/part-1/04-build-play-read-an-error.md:64 (`text`, 1 lines): compose
- docs/book/chord-v4.3.0/parts/part-1/04-build-play-read-an-error.md:147 (`shell`, 1 lines): compose
- docs/book/chord-v4.3.0/parts/part-1/04-build-play-read-an-error.md:151 (`text`, 3 lines): compose
- docs/book/chord-v4.3.0/parts/part-1/04-build-play-read-an-error.md:191 (`text`, 2 lines): compose
- docs/book/chord-v4.3.0/parts/part-1/04-build-play-read-an-error.md:207 (`text`, 2 lines): compose
- docs/book/chord-v4.3.0/parts/part-1/04-build-play-read-an-error.md:248 (`shell`, 1 lines): compose
- docs/book/chord-v4.3.0/parts/part-1/04-build-play-read-an-error.md:252 (`text`, 2 lines): compose
- docs/book/chord-v4.3.0/parts/part-2/05-rooms-and-exits.md:260 (`shell`, 2 lines): compose
- docs/book/chord-v4.3.0/parts/part-2/06-things.md:260 (`shell`, 2 lines): compose
- docs/book/chord-v4.3.0/parts/part-2/07-containers-and-supporters.md:263 (`shell`, 2 lines): compose
- docs/book/chord-v4.3.0/parts/part-2/08-doors-locks-and-keys.md:61 (`text`, 1 lines): compose
- docs/book/chord-v4.3.0/parts/part-2/08-doors-locks-and-keys.md:185 (`shell`, 2 lines): compose
- docs/book/chord-v4.3.0/parts/part-2/09-what-things-can-do-the-trait-words.md:343 (`shell`, 2 lines): compose
- docs/book/chord-v4.3.0/parts/part-2/10-light-dark-and-the-other-senses.md:69 (`text`, 1 lines): compose
- docs/book/chord-v4.3.0/parts/part-2/10-light-dark-and-the-other-senses.md:215 (`shell`, 2 lines): compose
- docs/book/chord-v4.3.0/parts/part-2/11-regions.md:191 (`shell`, 2 lines): compose
- docs/book/chord-v4.3.0/parts/part-2/11-regions.md:200 (`text`, 2 lines): compose
- docs/book/chord-v4.3.0/parts/part-2/12-ways-that-are-closed-hidden-or-strange.md:222 (`shell`, 2 lines): compose
- docs/book/chord-v4.3.0/parts/part-3/13-states.md:279 (`shell`, 2 lines): compose
- docs/book/chord-v4.3.0/parts/part-3/14-reacting-to-the-player-on-and-after.md:338 (`shell`, 2 lines): compose
- docs/book/chord-v4.3.0/parts/part-3/15-what-a-clause-can-say-and-do.md:283 (`shell`, 2 lines): compose
- docs/book/chord-v4.3.0/parts/part-3/16-conditions.md:251 (`shell`, 2 lines): compose
- docs/book/chord-v4.3.0/parts/part-3/17-choosing-between-outcomes.md:278 (`shell`, 2 lines): compose
- docs/book/chord-v4.3.0/parts/part-3/18-counting-scoring-and-ending.md:347 (`shell`, 2 lines): compose
- docs/book/chord-v4.3.0/parts/part-3/19-time.md:452 (`shell`, 2 lines): compose
- docs/book/chord-v4.3.0/parts/part-4/20-phrases.md:331 (`shell`, 2 lines): compose
- docs/book/chord-v4.3.0/parts/part-4/21-a-things-own-words.md:117 (`text`, 3 lines): compose
- docs/book/chord-v4.3.0/parts/part-4/21-a-things-own-words.md:252 (`shell`, 2 lines): compose
- docs/book/chord-v4.3.0/parts/part-4/22-changing-the-standard-messages.md:288 (`shell`, 2 lines): compose
- docs/book/chord-v4.3.0/parts/part-4/23-new-verbs.md:392 (`shell`, 2 lines): compose
- docs/book/chord-v4.3.0/parts/part-4/24-new-kinds-of-thing.md:470 (`shell`, 2 lines): compose
- docs/book/chord-v4.3.0/parts/part-4/25-bending-the-standard-grammar.md:238 (`shell`, 2 lines): compose
- docs/book/chord-v4.3.0/parts/part-5/26-people-who-act.md:496 (`shell`, 2 lines): compose
- docs/book/chord-v4.3.0/parts/part-5/27-asking-and-telling.md:330 (`shell`, 2 lines): compose
- docs/book/chord-v4.3.0/parts/part-5/28-conversations-with-a-shape.md:362 (`shell`, 2 lines): compose
- docs/book/chord-v4.3.0/parts/part-5/29-inner-lives.md:300 (`shell`, 2 lines): compose
- docs/book/chord-v4.3.0/parts/part-5/30-principles.md:225 (`shell`, 2 lines): compose
- docs/book/chord-v4.3.0/parts/part-5/31-more-than-one-protagonist.md:280 (`shell`, 2 lines): compose
- docs/book/chord-v4.3.0/parts/part-6/32-machines.md:234 (`shell`, 2 lines): compose
- docs/book/chord-v4.3.0/parts/part-6/33-vehicles.md:375 (`shell`, 2 lines): compose
- docs/book/chord-v4.3.0/parts/part-6/34-open-water-and-open-ground.md:393 (`shell`, 2 lines): compose
- docs/book/chord-v4.3.0/parts/part-6/35-the-opt-in-systems.md:261 (`shell`, 2 lines): compose
- docs/book/chord-v4.3.0/parts/part-6/35-the-opt-in-systems.md:270 (`shell`, 2 lines): compose
- docs/book/chord-v4.3.0/parts/part-7/36-sound-music-and-pictures.md:409 (`shell`, 2 lines): compose
- docs/book/chord-v4.3.0/parts/part-7/37-the-page-the-player-sees.md:73 (`shell`, 1 lines): sharpee build
- docs/book/chord-v4.3.0/parts/part-7/37-the-page-the-player-sees.md:372 (`shell`, 3 lines): sharpee build, compose
- docs/book/chord-v4.3.0/parts/part-8/38-test-trees.md:129 (`shell`, 1 lines): sharpee test
- docs/book/chord-v4.3.0/parts/part-8/38-test-trees.md:271 (`shell`, 1 lines): sharpee test
- docs/book/chord-v4.3.0/parts/part-8/38-test-trees.md:495 (`shell`, 1 lines): sharpee test
- docs/book/chord-v4.3.0/parts/part-8/39-claims.md:216 (`shell`, 1 lines): sharpee test
- docs/book/chord-v4.3.0/parts/part-8/39-claims.md:528 (`shell`, 1 lines): sharpee test
- docs/book/chord-v4.3.0/parts/part-8/40-publishing.md:139 (`shell`, 1 lines): sharpee test
- docs/book/chord-v4.3.0/parts/part-8/40-publishing.md:149 (`shell`, 1 lines): sharpee publish
- docs/book/chord-v4.3.0/parts/part-8/40-publishing.md:198 (`text`, 1 lines): sharpee build
- docs/book/chord-v4.3.0/parts/part-8/40-publishing.md:268 (`shell`, 1 lines): sharpee publish

## 6. "Chord Writer" in prose (10)

For decision D-4.

- docs/book/chord-v4.3.0/frontmatter/01-how-to-read.md:101: terminal. Chord Writer, the editor made for Chord, does the same work
- docs/book/chord-v4.3.0/parts/part-1/04-build-play-read-an-error.md:8: There are two ways to work with a Chord story. Chord Writer is an application
- docs/book/chord-v4.3.0/parts/part-1/04-build-play-read-an-error.md:16: <!-- PENDING (plan D-3): the Chord Writer half of this chapter. No published
- docs/book/chord-v4.3.0/parts/part-1/04-build-play-read-an-error.md:17: Chord Writer pairs with this edition's pin yet (issues 653 and 729), so
- docs/book/chord-v4.3.0/parts/part-7/37-the-page-the-player-sees.md:8: not run. The Chord Writer steps are pending under D-3. -->
- docs/book/chord-v4.3.0/parts/part-8/38-test-trees.md:9: <!-- PENDING (Phase 5, 2026-11-16): the Chord Writer steps (recording a tree in
- docs/book/chord-v4.3.0/parts/part-8/38-test-trees.md:32: Chord Writer has a Testing tab that records. You play the story there,
- docs/book/chord-v4.3.0/parts/part-8/39-claims.md:3: <!-- PENDING (Phase 5, 2026-11-17): the Chord Writer steps (locking a claim
- docs/book/chord-v4.3.0/parts/part-8/40-publishing.md:3: <!-- PENDING (Phase 5, 2026-11-17): the Chord Writer steps (the Publish tab)
- docs/book/chord-v4.3.0/parts/part-8/40-publishing.md:236: The page `index-testing.html`, which the build makes for Chord Writer,

## 7. After the migration: tree runs and lens counts (Phase 2)

**Taken**: 2026-12-01, session c0f22e, in-repo CLI (`Sharpee 5.8.0 · Chord 4.3.0`), after the companion folders were migrated. `compose relighting.story --check` is clean in all 37 folders, and `test .` exits 0 in all 37. For decision D-1.

The lens columns are the report's own "by class" line. "Not answered" is a phrase from the prose that names nothing the player can examine. "Described" is a phrase that resolves to a thing. "Singular/plural" is a phrase whose other number resolves.

| Folder | Cards passing | Assertions | Rooms reached | Phrases examined | Not answered | Described | Singular/plural |
|---|---|---|---|---|---|---|---|
| chapter-05 | 16 | 27 | 8 of 8 | 136 | 68 | 0 | 0 |
| chapter-06 | 27 | 30 | 8 of 8 | 278 | 118 | 21 | 1 |
| chapter-07 | 30 | 39 | 8 of 8 | 320 | 137 | 25 | 1 |
| chapter-08 | 20 | 24 | 7 of 8 | 282 | 120 | 21 | 1 |
| chapter-09 | 24 | 30 | 7 of 8 | 344 | 147 | 25 | 1 |
| chapter-10 | 22 | 28 | 7 of 8 | 342 | 146 | 25 | 1 |
| chapter-11 | 21 | 25 | 7 of 11 | 358 | 152 | 27 | 1 |
| chapter-12 | 23 | 26 | 6 of 11 | 330 | 139 | 26 | 1 |
| chapter-13 | 13 | 23 | 6 of 11 | 332 | 139 | 27 | 1 |
| chapter-14 | 25 | 35 | 6 of 11 | 332 | 139 | 27 | 1 |
| chapter-15 | 29 | 37 | 6 of 11 | 332 | 139 | 27 | 1 |
| chapter-16 | 24 | 34 | 6 of 11 | 332 | 139 | 27 | 1 |
| chapter-17 | 32 | 38 | 6 of 11 | 332 | 139 | 27 | 1 |
| chapter-18 | 27 | 32 | 6 of 11 | 332 | 139 | 27 | 1 |
| chapter-19 | 25 | 44 | 6 of 11 | 332 | 139 | 27 | 1 |
| chapter-20 | 33 | 44 | 6 of 11 | 326 | 137 | 26 | 1 |
| chapter-21 | 22 | 28 | 6 of 11 | 322 | 135 | 26 | 1 |
| chapter-22 | 27 | 33 | 6 of 11 | 322 | 135 | 26 | 1 |
| chapter-23 | 26 | 28 | 6 of 11 | 322 | 135 | 26 | 1 |
| chapter-24 | 60 | 80 | 6 of 11 | 322 | 135 | 26 | 1 |
| chapter-25 | 62 | 83 | 6 of 11 | 322 | 135 | 26 | 1 |
| chapter-26 | 77 | 110 | 6 of 11 | 336 | 142 | 26 | 1 |
| chapter-27 | 97 | 134 | 6 of 11 | 342 | 144 | 28 | 1 |
| chapter-28 | 118 | 162 | 6 of 11 | 350 | 148 | 28 | 1 |
| chapter-29 | 126 | 172 | 6 of 11 | 350 | 148 | 28 | 1 |
| chapter-30 | 127 | 173 | 6 of 11 | 350 | 148 | 28 | 1 |
| chapter-31 | 133 | 186 | 6 of 11 | 346 | 147 | 26 | 1 |
| chapter-32 | 144 | 204 | 6 of 11 | 346 | 147 | 26 | 1 |
| chapter-33 | 159 | 227 | 6 of 11 | 346 | 147 | 26 | 1 |
| chapter-34 | 175 | 249 | 6 of 13 | 346 | 147 | 26 | 1 |
| chapter-36 | 182 | 271 | 6 of 13 | 346 | 147 | 26 | 1 |
| chapter-37 | 182 | 275 | 6 of 13 | 346 | 147 | 26 | 1 |
| chapter-38 | 182 | 275 | 6 of 13 | 346 | 147 | 26 | 1 |
| chapter-39 | 182 | 277 | 6 of 13 | 346 | 147 | 26 | 1 |
| chapter-40 | 182 | 277 | 6 of 13 | 346 | 147 | 26 | 1 |
| part-1 | 7 | 14 | 1 of 1 | 18 | 9 | 0 | 0 |
| part-8 | 108 | 171 | 6 of 13 | 266 | 116 | 17 | 2 |

Claims: chapter-39 and chapter-40 print "claims: 3 of 3 held (seed 42)"; part-8 prints "claims: 4 of 4 held (seed 42)".

What the numbers say for D-1:

- **The lens walks the opening state only.** From chapter 12 on it reaches 6 of the declared rooms, because the library door is locked and the Undercroft is dark at the start. The finished story's report covers 6 of 13 rooms.
- **"Not answered" is the bulk, and most of it is not a thing.** The finished story has 147. They include room names said in another room's description ("cloister", "refectory"), abstractions ("term", "holidays", "count") and real scenery the story never made ("flagstones", "nettles", "benches").
- **Both Singular/plural findings are false.** Every folder from chapter 6 on reports `"hobbs" ("hobb" resolves) -> Hobb`, from the hand lamp's description, which says "which is Hobb all over" and never "hobbs". part-8 also reports `"towers" ("tower" resolves) -> tower bell`, from the Bell Stair's description, which says "The foot of the tower". The prose uses neither plural. This is the family open issue #852 describes, here on a name and on a word of the name, not on an aka word. Under the plan's caveat the book does not teach either as a real finding.

