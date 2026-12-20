# The third edition's deferred quoted output, replayed on the published 5.8.2

This file is Phase 1's record for the docs-publication plan
(`docs/work/docs-publication/plan-20261219-docs-publication.md`). The archived
update-all-docs plan left 80 quoted play turns and 50 lines of quoted tool
output in *The Chord Manual*, third edition, that no run had replayed. Each one
is listed here with what the published toolchain prints for it.

## How the items were found and replayed

- **The toolchain.** `@sharpee/devkit@5.8.2`, installed from npm into a scratch
  folder outside the repository on 2026-12-19. Its `sharpee --version` prints
  "Sharpee 5.8.2 · Chord 4.4.0". Every run below used that install with
  `NODE_PATH` unset, in a folder outside the repository.
- **The 80 turns.** Each of the 37 companion folders under
  `tutorials/relighting/chord-v4.4.0/` was copied to a scratch folder and run
  with `sharpee test . --json --capture-output`, which records every card's
  reply (37 directories, 37 exit 0, 2,846 cards). Every quoted turn in the
  edition's front matter, chapters and Appendix H (a line beginning `> ` in a
  `text` fence, with the lines after it) was then set against the replies to
  the same command. Of 345 quoted turns, 263 are equal to a captured reply and
  2 are part of one. The other 80 are the list below: 36 whose command no tree
  types, and 44 whose reply no tree prints for that command.
- **A replay.** Each turn was played at seed 42 through a test tree of `skip`
  cards, so the reply is the one `sharpee test` records. A turn on The
  Relighting was played in a scratch copy of the chapter's companion folder,
  changed where the chapter says the story was different. A turn from a side
  example was played in a scratch story made from the chapter's own fence, with
  a header, a player and the rooms the fence names added.
- **Comparison.** A reply is "equal" when it matches the quoted text once runs
  of spaces and line breaks are read as one space.

## The 80 play turns

"Line" is the line of the `> ` command in the chapter file under
`docs/book/chord-v4.4.0/`.

| # | Chapter | Line | Command | Result | Played in |
|---|---|---|---|---|---|
| 1 | 5 | 118 | `down` | equal | side story: the Den, up to the Attic, one-way |
| 2 | 6 | 128 | `examine kettles` | equal | `chapter-06` |
| 3 | 6 | 312 | `hide behind curtain` | equal | side story from the curtain fence |
| 4 | 7 | 194 | `examine jar` | equal | side story from the bell jar fence |
| 5 | 7 | 199 | `take moth` | equal | the same story |
| 6 | 8 | 145 | `unlock door with key` | equal | `chapter-08` with `opens when unlocked` added to the library door |
| 7 | 8 | 170 | `take key` | equal | `chapter-08` with a key ring added, taken first, and the press open |
| 8 | 9 | 81 | `wear hat` | equal | side story from the chapter's four "other story" fences |
| 9 | 9 | 88 | `wear cap` | equal | the same story |
| 10 | 9 | 223 | `push trolley north` | equal | the same story |
| 11 | 9 | 273 | `take tassel` | equal | the same story |
| 12 | 9 | 276 | `pull tassel` | equal | the same story |
| 13 | 9 | 279 | `take tassel` | equal | the same story |
| 14 | 9 | 301 | `switch on wireless` | equal | the same story |
| 15 | 9 | 304 | `switch off wireless` | equal | the same story |
| 16 | 9 | 349 | `read coat` | equal | `chapter-09` |
| 17 | 9 | 352 | `eat coat` | equal | `chapter-09` |
| 18 | 10 | 190 | `smell` | equal | side story from the tin fence |
| 19 | 10 | 193 | `listen` | equal | the same story |
| 20 | 10 | 196 | `listen to tin` | equal | the same story |
| 21 | 12 | 104 | `east` | equal, ended line included | `chapter-12` with Ansel starting in the Lantern Gallery, typed into `sharpee play` |
| 22 | 13 | 259 | `set dial to low` | equal | side story from the dial fence |
| 23 | 13 | 262 | `set dial to middling` | equal | the same story |
| 24 | 14 | 242 | `set dial to high` | equal | the dial story with the chapter's clause and a `dial-high` phrase holding the quoted sentence |
| 25 | 14 | 310 | `eat cake` | equal | `chapter-14`, as the first command |
| 26 | 18 | 210 | `light candles` | equal | `chapter-18` with `says rank-second-year` on the rank line and the phrase added, on the tree's line to the candles |
| 27 | 18 | 309 | `put lens in lantern` | equal | `chapter-18` with the chapter's start block |
| 28 | 18 | 318 | `light lantern` | equal, ended line included | the same story, typed into `sharpee play` |
| 29 | 18 | 330 | `light lantern` | equal, ended line included | the same story with `change the lens to sound` added, typed into `sharpee play` |
| 30 | 18 | 363 | `drink vial` | equal, ended line included | side story from the vial fence, typed into `sharpee play` |
| 31 | 19 | 280 | `wait` | equal, ended line included | `chapter-19`, the tree's 80-command line to dusk typed into `sharpee play` |
| 32 | 19 | 356 | `examine blue flame` | equal | `chapter-19`: the walk to the page and back, then two `wait` turns. The bell's line is one of three in turn, and the quoted one is the third |
| 33 | 19 | 399 | `north` | equal | `chapter-19` with the chapter's two clauses on the Grounds and a phrase for each, holding the quoted sentences |
| 34 | 19 | 413 | `south` | equal | the same story |
| 35 | 23 | 335 | `scrawl hello there world` | equal | side story from the scrawling fences |
| 36 | 23 | 358 | `shout` | equal | `chapter-23` with the shouting action and a `shout-lost` phrase added, as the first command |
| 37 | 23 | 365 | `shout` | corrected (see below) | the same story, after the bell begins |
| 38 | 24 | 477 | `spark lantern` | equal, ended line included | `chapter-24`, the tree's 50-command line typed into `sharpee play` |
| 39 | 25 | 50 | `sit on chair` | equal | `chapter-24`, as the first command |
| 40 | 25 | 154 | `light lamp with taper` | equal | `chapter-25`: read the page, `light lamp`, then this |
| 41 | 26 | 103 | `examine sam` | equal | side story from the pronouns fence, with a clause and a phrase of my own that uses the three markers the reply shows |
| 42 | 26 | 149 | `east` | equal | `chapter-26`, on the walk the chapter's "Build and try it" describes |
| 43 | 26 | 214 | `look` | equal | side story from the watchman fence, with the Shed north of the Yard; the third `look` |
| 44 | 26 | 387 | `look` | equal | side story from the Nell fence, with Pat as the player, a closed box holding a coin, and two phrases |
| 45 | 26 | 397 | `look` | equal | the same story |
| 46 | 26 | 407 | `look` | equal | the same story |
| 47 | 26 | 460 | `wait` | equal | `chapter-26`, on the same walk as item 42 |
| 48 | 26 | 506 | `wait` | equal | the same walk |
| 49 | 27 | 141 | `ask hobb about the bell` | equal | `chapter-27`, the tree's line to that card with two `wait` turns before it |
| 50 | 27 | 160 | `ask hobb about the weather` | equal | `chapter-27` with the `asking-unknown-topic` override taken out, after `talk to hobb` |
| 51 | 27 | 347 | `read hush page` | equal | `chapter-27`, the tree's line to that card with one `wait` before it |
| 52 | 28 | 202 | `ask tamsin about the price` | equal | `chapter-28`: walk to the Refectory and ask |
| 53 | 29 | 88 | `ask hobb about the bell` | equal | `chapter-29`, the tree's line to that card with two `wait` turns before it |
| 54 | 29 | 278 | `wait` | equal | side story from the Nell and Tom fence |
| 55 | 30 | 183 | `ask cy about secret` | equal | side story from the Cy fence |
| 56 | 30 | 246 | `ask hobb about spectacles` | corrected (see below) | `chapter-30`, on the three questions the chapter tells the reader to ask |
| 57 | 31 | 148 | `take kettle` | equal | `chapter-31`, the tree's line to that card with one `wait` before it |
| 58 | 31 | 198 | `north` | equal | `chapter-31`, the tree's line to that card with two `wait` turns before it |
| 59 | 31 | 233 | `examine newspapers` | equal | `chapter-31`, the tree's line to that card with one `wait` before it |
| 60 | 33 | 209 | `pull lever` | equal | side story from the tram fence, with the Yard, the Shed and the Mill in a row, after `enter tram` |
| 61 | 33 | 212 | `wait` | equal | the same story |
| 62 | 33 | 257 | `pull cord` | equal | side story from the balloon fence, after `enter balloon` |
| 63 | 33 | 260 | `look` | equal | the same story |
| 64 | 33 | 264 | `wait` | equal | the same story |
| 65 | 33 | 290 | `enter cart` | equal | side story from the cart fence |
| 66 | 33 | 293 | `north` | equal | the same story with `admits: the cart` on the Shed, which the chapter adds in its next fence. Without that line the reply ends "The cart comes to a stop." |
| 67 | 33 | 354 | `enter barge` | equal | side story from the barge fence |
| 68 | 34 | 369 | `spark beacon` | equal, ended line included | `chapter-34`, the tree's 138-command line typed into `sharpee play` |
| 69 | 35 | 116 | `attack rat` | equal | the chapter's whole combat story (its extracted fence), at seed 42 |
| 70 | 35 | 119 | `take poker` | equal | the same story |
| 71 | 35 | 122 | `attack rat with poker` | equal | the same story at seed 42. Seeds 1 to 7 give other fights, as the chapter says |
| 72 | 35 | 197 | `wait` | equal | the chapter's whole hunger story (its extracted fence); the second `wait` |
| 73 | 35 | 205 | `wait` | equal | the same story; the fourth `wait` |
| 74 | 35 | 214 | `wait` | equal, ended line included | the same story; the ninth `wait`, typed into `sharpee play` |
| 75 | 36 | 379 | `switch on gramophone` | equal | side story from the gramophone fence, with a `needle-down` phrase holding the quoted sentence |
| 76 | 37 | 147 | `read spark page` | equal | `chapter-37` built by the published CLI in a bare folder, served, and typed into in headless Chromium. The page prints "Afternoon" in bold and the description in italics above the reply |
| 77 | App. H | 32 | `down` | equal | `chapter-31`: read the page, `light lamp`, `east`, `wait`, then `down` |
| 78 | App. H | 76 | `look` | equal | `chapter-34`, the tree's line to `make sail`, then `wait`, `exit`, `look` |
| 79 | App. H | 101 | `inventory` | equal | `chapter-40`: `take lamp`, `open press`, `take key`, `inventory` |
| 80 | App. H | 145 | `about` | equal | `part-1` with `[em:magic]` put in the header's description |

**Totals.** 78 turns are equal to what the published 5.8.2 prints. 2 were
corrected in the chapter. None is unreplayable.

### The two corrections

- **Item 37, chapter 23, `shout` once the bell is tolling.** The book quoted
  one line: "You shout. The bell tolls through the middle of it." In The
  Relighting as chapter 23 leaves it, with the chapter's `shouting` action
  added, the published CLI prints that line and then the bell's own line for
  the turn, because the story prints one on every turn while the bell tolls.
  Played: read the spark page, `wait` four times, `shout`. Reply: "You shout.
  The bell tolls through the middle of it." and then "The bell tolls again,
  and the rooks go up off the roof." The fence in
  `docs/book/chord-v4.4.0/parts/part-4/23-new-verbs.md` now quotes both
  lines. The 4.3.0 and 4.1.0 editions quote the one line.
- **Item 56, chapter 30, `ask hobb about spectacles`.** The chapter tells the
  reader to ask Hobb about the Dimming, then the last night, then his
  spectacles, and quoted the answer under Hobb's first manner line ("He turns
  the kettle a quarter round on its hook, to no purpose."). Hobb's manner
  lines come in turn, and on those three questions the spectacles answer
  comes under the second: "He looks at the blue flame on the sill before he
  answers." The quoted line is what he says only if the spectacles are the
  first thing asked. Played at seed 42 and again in `sharpee play`, both in a
  scratch copy of `chapter-30`. The fence in
  `docs/book/chord-v4.4.0/parts/part-5/30-principles.md` now quotes the
  second line.

### Notes on the replays

- **The line "[The story has ended. RESTART, RESTORE or UNDO]"** is printed by
  `sharpee play` and is not in what `sharpee test` records. The eight quoted
  turns that end with it were each typed into `sharpee play` as well.
- **Turns that depend on the count of turns.** After the spark page is read,
  each turn ends with one line from the waking timer or the bell, three lines
  in turn. Items 32, 49, 51, 53, 57, 58 and 59 quote a reply with a different
  one of the three than the tree's own card prints, and each is equal with
  one or two more turns taken first. The accepted list for the naive runs
  already tells a reader not to report which of the three came up.
- **Side stories.** Where a fence is a fragment, the scratch story added a
  header, a player, the rooms the fence names, and a phrase for any key the
  fence says without defining. Those additions are noted in the table.

## The quoted tool output in chapters 38 and 39

The archived plan's Phase 9 counted 145 lines of tool output quoted in the two
chapters, of which the published CLI printed 95 on the finished companion
folders. The other 50 belong to steps the reader takes on the way, and the
list of which 50 was not kept. So this phase did every one of the reader's
steps in scratch copies of `chapter-38` outside the repository, ran the
finished `chapter-38` and `chapter-39` folders again, and then looked for
each of the 145 quoted lines, whole, among the lines the published CLI
printed. 141 are printed exactly as quoted. The other 4 differ only in a
value that belongs to the run, and are listed under the table.

### Chapter 38, the reader's steps

Done in a scratch copy of `chapter-38` with its tree taken out and built
again by hand, as "Build and try it" says.

| Step | Book line | What was done | Result |
|---|---|---|---|
| The records | 140 | The manifest and `mainline.json` with three `skip` cards, then `sharpee test . --json --capture-output > records.txt` | The `take lamp` record is equal but for `elapsedMs` (96 here, 82 quoted). Exit 0 |
| Not in canonical form | 120 | The same file written with four spaces of indentation, then `sharpee test .` | Both lines equal. Exit 2 |
| Three asserting cards | 276 | `mainline.json` as printed under "What a card can assert", then `sharpee test .` | "3 cards passing, 4 assertions passing", equal. The first line names the scratch folder, as the chapter says it will. Exit 0 |
| A wrong expectation | 292 | The `take lamp` card's `exact` list replaced by `"contains": ["Taken."]` | All four lines equal. Exit 1 |
| The fork | 373 | `onward01.json` and `thecake1.json` added | All five lines equal: "6 cards passing, 9 assertions passing", "5 commands (5 authored + 0 replayed), 1 restored at a fork". Exit 0 |
| Breaking the cake phrase | not quoted | "You find you cannot." changed to "You decide against it." in the story, the tree run, the sentence put back, the tree run again | The `eat cake` line fails and names the missing text; after the sentence is put back the run passes |

### Chapter 39, the reader's steps

Done in a second scratch copy of `chapter-38`, with its full tree, as "Build
and try it" says.

| Step | Book line | What was done | Result |
|---|---|---|---|
| A line that does not exist | 33 | `sharpee claim winning1` | All eight lines equal. Exit 2 |
| The facts at turn 82 | 55, 74 | `sharpee claim thelodge --at 82` | The eleven quoted lines and the closing line are equal. The list holds 33 facts, the ten quoted and "another twenty-three" |
| Locking the fact | 92 | `sharpee claim thelodge "the iron grille is lifted" --at 82 --name "the ward on the stair can be lifted"` | The report is equal. The manifest, the claims file and the card `b7wicd1b` are as the chapter prints them |
| A fact that does not fit | 213 | `lifted` changed to `raised` in the claims file, then `sharpee test .` | Both lines equal, at `relighting.claims.chord:7:24`. Exit 2 |
| The report | 229 | `sharpee test .` | All five lines equal: "claims: 1 of 1 held (seed 42)" |
| The budget | 458 | `sharpee test . --verbose` | "Claims budget per walk: 120s, 500000 states, depth 80", equal |
| A lock pinned one card early | 288 | The lock moved to the `hush bell` card | The line is equal. Exit 1 |
| The lock broken | 254, 265 | `change it to lifted` taken out of the `ward` trait, then `sharpee test .`, which ran for two minutes | The two card lines are equal and 35 cards fail, as the chapter says. The claims section is equal but for the walk's counts (10750 states and 58798 commands here, 10919 and 59767 quoted), which the clock sets. Exit 1 |
| The proposal that is refused | 312 | `sharpee claim thelodge "the story ends in victory" --at 138 --name "the story can be won"` | The line is equal, and the command wrote nothing. Exit 2. This is issue 716 |
| The second claim, by hand | 361 | The block and the lock on `bjhmo3xt` added by hand, then `sharpee test .` | All six lines equal: "claims: 2 of 2 held (seed 42)" |
| No blank line | 354 | A cake claim put straight after the second claim | Both lines equal, at `relighting.claims.chord:17`. Exit 2 |
| The cake claims | 400 | Both cake claims added, then `sharpee test .` | All ten lines equal: 161 states and 239 commands, 17 states and 20 commands, and the witness "take seed cake / north / eat seed cake" |

Not done: the last step of chapter 39's "Build and try it", which breaks the
story with three claims in the file and waits four minutes or more. The
chapter quotes no output for it.

### The four lines that differ in a run's own value

- `38-test-trees.md:140`: `"elapsedMs":82`. This run printed 96.
- `38-test-trees.md:276`: `Loading story from: /home/ansel/relighting`. This
  run printed the scratch folder's path, as the chapter says.
- `39-claims.md:268` and `39-claims.md:269`: the walk the clock stopped, quoted
  with 10919 states and 59767 commands. This run printed 10750 and 58798. The
  chapter's "Under the Hood" box says a walk stopped by the clock is the one
  thing that differs between runs.

**Totals for the tool output.** 145 quoted lines, 141 printed as quoted, 4
equal but for a run's own value, none corrected.

## For David before run 1

Changes the accepted list may need for what was found here. Each is yours to
accept or refuse (D6 in the plan); none is made.

- Item 3 of the list, "Values that belong to the run", names the IFID, build
  timings, file sizes, the `npx serve` address and absolute paths. It does not
  name a record's `elapsedMs` (chapter 38) or the states and commands of a walk
  the clock stopped (chapter 39). A reader who compares those lines digit for
  digit will see different numbers.
