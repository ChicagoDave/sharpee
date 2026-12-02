# Execution log — The Chord Manual, documentation acceptance test

```
$ sharpee --version
Sharpee 5.8.0 · Chord 4.3.0
```

Title page version line: `Chord 4.3.0, Sharpee 5.8.0` (below it: "Revised 1 December 2026").
PDF: `~/repos/book-test/the-chord-manual-4.3.0.pdf`, 613 pages.

## Setup

All four checks passed before the book was opened.

1. `npm config get prefix` → `/home/node/.local` (under `$HOME` = `/home/node`). `sharpee` was not installed at this point.
2. `~/tools/playwright`: a three-line script launched Chromium (159.0.8154.6) and closed it.
3. `~/repos/book-test` holds one PDF and the folder `companion`.
4. `pdftotext -v` and `pdftoppm -v` each print `version 22.12.0`.

## Run-wide notes

- **Project folder:** `~/repos/relighting` (the book says "anywhere you keep your own work").
- **Play substitution (logged once):** an interactive session cannot be held here, so every `sharpee play .`
  is fed its commands on standard input, one to a line, ending with `/quit`. The command echoes each
  line after `>`, so transcripts have the book's shape.
- **Editor name:** the brief calls the editor "Chord Writer"; this edition calls it "Chord Ava"
  (0.8, chapter 4, chapter 38, chapter 40) and says in chapter 40 that "Chord Writer" is its earlier
  name. Treated as the same thing; no step uses it. Not counted as an issue.
- Output comparisons ignore the page's line wrapping (0.7: "Story output is prose, and the page wraps it").

---

## Preface and "How to read this book"

STATUS: PASS

- Read only; no steps. Nothing to report.

## Chapter 1 — The shape of a story file

STATUS: PASS

- Did the one step (1.8): made `relighting/`, typed the story from the top of the chapter into
  `relighting.story` with two-space indentation, joining each `↪` row to the row above with one space.
- Note (0.7 covers it; not counted as an ambiguity): the first comment line is itself broken by `↪`
  (`## The Relighting, … a header, a` / `↪ prologue,`). I joined it into one `##` line per 0.7. With
  that reading every line number the book later quotes for this file (16:8, 25:3, 26:13, 31:1, 32:3)
  matches.
- Not a step, but tried once chapter 4 had installed the command: both diagnostics the chapter
  quotes reproduce exactly — `relighting.story:5:1 error [lex.tab-indent] …` (tab on line 5) and
  `relighting.story:31:1 error [parse.unterminated-block] Missing `end before` for the block opened at line 31.`

## Chapter 2 — The story header

STATUS: PASS

- No steps ("You will not build anything in this chapter"). Verified in chapter 4's play session:
  the opening in 2.4 and the `> about` block in 2.3 print exactly as quoted.
- Not tried (they belong to other headers than the story's, and the book gives no step): the
  smallest-header opening in 2.2 and the diagnostics in 2.1 and 2.6.

## Chapter 3 — The player and the start

STATUS: PASS

- No steps of its own. `> examine me` (3.1) and the opening (3.4) verified in chapter 4: exact.
- Not steps, tried and then removed again, all exact matches with the book: the banner-first
  opening block (3.4) and its printed opening; `analysis.opening-routine-repeated` at 37:3;
  `parse.opening-statement` for `phrase hello` at 37:3; `analysis.start-block-missing` at 4:1;
  `analysis.player-target-not-playable` at 31:3 (with the `playable` line deleted); and the
  `Error loading story: Story player "Ansel" (ansel) is not placed in the world …` line from play.

## Chapter 4 — Build, play, read an error

STATUS: PASS

- 4.1 `npm install -g @sharpee/devkit`: installed without root; ended with the install-script
  warning the book predicts (`1 package had install scripts blocked … esbuild@0.27.7`).
  `sharpee --version` → `Sharpee 5.8.0 · Chord 4.3.0`, as printed.
- 4.3 `--check`: `compose: Chord 4.3.0 — relighting.story is gate-clean (--check: IR not emitted)` — exact.
- 4.4 `sharpee play .`: loading line, `--- Play Mode ---  (/quit or /q to exit)`, opening, and the
  five commands (`examine me`, `examine lamp`, `north`, `wait`, `xyzzy`) — all exact.
- 4.5 `playble`: both diagnostics and the summary line exact (32:3 and 25:3). Put back.
- 4.6 `Loge`: exact (26:13). Put back.
- 4.7 description deleted: warning at 16:8 exact, still gate-clean. Restored; single gate-clean line.
- 4.8: `play: 'relighting.story' is neither a directory …` exact; with `notes.story` beside it,
  `Error loading story: project has 2 .story files (notes.story, relighting.story) …` exact.
  `notes.story` removed afterwards.
- 4.8 Under the Hood: `sharpee compose relighting.story -o relighting.ir.json` → both lines exact
  (`2 entities, 0 trait(s), 0 action(s)`). `relighting.ir.json` left in the project folder.

## Chapter 5 — Rooms and exits

STATUS: PASS

- 5.8: copied `relighting.story` from `companion/chapter-05` over my own. `--check`: gate-clean, exact line.
- Played `north`, `look`, `south`, `north`, `north`, `north`, `up`, `east`. The first-visit text and
  `> look` (5.6), `> south` / `The Porter's Lodge` (5.7), `> north` Bell Stair, `> up` Lantern Gallery
  and `> east` / `You can't go that way.` (5.8) are all exact. Banner reads `Story v0.2.0`.
- Not steps, tried and put back, both exact: `analysis.unknown-entity` for `Cloyster` at 32:39 (5.8)
  and `analysis.missing-kind-noun` for the Refectory at 57:1 (5.1).
- Not tried (they describe a Den/Attic/Cellar story the book does not have me write): the
  `analysis.duplicate-exit` message in 5.3 and the one-way `> down` block in 5.4.

## Chapter 6 — Things

STATUS: PASS

- 6.8: copied `relighting.story` from `companion/chapter-06`. `--check`: gate-clean.
- One play session: `inventory`, `examine spectacles`, `search`, `take glasses`, `examine arch`,
  `examine motto`, `examine arches`, `examine lamp`, `take lamp`, `take chair`, `examine kettles`,
  `take hobb`, `north`, `drop lamp`, `look`. Every quoted block is exact: the Lodge's
  `You can see a kettle, a hand lamp, and Hobb here.` (6.1), `examine lamp` / `take lamp` (6.1),
  `take chair` (6.2), `examine kettles` (6.3.1), `take hobb` (6.3.1), `inventory` (6.6), the three
  spectacles commands (6.7), and `drop lamp` / `look` in the Gate Court (6.8). `examine arch`,
  `motto` and `arches` all find the gate, as 6.4 says.
- 6.8's last step ("examine everything a description mentions, in every room") is open-ended and
  the book says nothing in it needs fixing; done only in the Lodge and Gate Court. Nothing to report.
- Not steps, tried and put back, both exact: `analysis.singular-plural-missing` at 114:8 (6.1) and
  `analysis.backdrop-not-scenery` at 138:3 (6.5).
- Not tried (from "another story", per the book): the shelf diagnostic (6.3.1) and the curtain (6.7).

## Chapter 7 — Containers and supporters

STATUS: PASS

- 7.7: copied `relighting.story` from `companion/chapter-07`. `--check`: gate-clean.
- Three play sessions (a new game each, since 7.3 asks for "a new game, before the lens has been
  taken out"). All quoted blocks exact: `> west` Library with `On the reading desk you see a
  grimoire.`, `take book`, `put book on desk` (7.1); `take lens` / `open crate` / `take lens` (7.2);
  `open crate` / `put taper in crate` → `There's no room in the crate.` (7.3); `put lens in lantern`
  (7.3); `open press` → `You open the oak press, which is empty.` (7.4); `enter chair` / `north` /
  `exit` (7.6); `put kettle on chair` with `(first taking the kettle)` and the `look` that follows (7.7).
- 7.7's walk (Undercroft, open the crate, carry the lens to the roof) done; nothing stood in its way.
- Not tried ("from another story", per the book): the bell jar and moth, and the unlisted table (7.5).

## Chapter 8 — Doors, locks and keys

STATUS: PASS

- 8.7: copied `relighting.story` from `companion/chapter-08`. `--check`: gate-clean.
- One play session from the Lodge: every block in 8.3 exact (`west` / `open door` → locked;
  `open press`, `take key`; `unlock door with taper` → `The wax taper doesn't fit the library door.`;
  `unlock door with key`; `west` → closed; `open door`; `west` → Library), and 8.7's `close door`,
  `lock door with key`, `east` → `The library door is locked.` exact.
- Not steps, tried and put back, all exact: `analysis.door-unconnected` at 94:1 (8.1, `through the
  library door` removed from the Cloister's exit); `analysis.starts-state-pairing` at 95:31 (8.2,
  `lockable with the library key,` removed); and 8.4's `opens when unlocked` line, which gives
  `You unlock the library door with the library key, and it swings open.` Story restored to the
  companion file afterwards (diff empty, gate-clean).
- Not tried: the key-ring question in 8.6 (the book says the ring was taken out of the story).


## Chapter 9 — What things can do: the trait words

STATUS: PASS

- 9.9: copied `relighting.story` from `companion/chapter-09` over my own. `--check`: gate-clean.
- One play session. All quoted blocks exact: `inventory` → `You are carrying and wearing:` / `a wax taper` /
  `a travelling coat (worn)`, `take off coat`, `wear coat` (9.1); `examine book` and `read book` with
  `(first taking the grimoire)` / `You take the grimoire from the reading desk.` / `The grimoire reads:` …
  (9.2; `read margin` also works, as the text says it must); `eat cake` twice (9.3); `pull rope` /
  `take rope` (9.4); `take cup` / `drop cup` → `The cup hits the floor and breaks.` (9.5; the broken cup
  can still be examined, as stated); `read coat` / `eat coat` (9.9).
- 9.9's open instruction ("do to each new thing what it is for, and also what it is not for") done for the
  coat, cake, cup, grimoire and rope; the candles were not visited in this session. Nothing to report.
- The Under the Hood box (9.9) is headed "SHARPEE COMPOSE" but prints no command; nothing run.
- Not tried ("from another story", per the book): hat and cap (9.1), trolley (9.4), tassel (9.6),
  wireless (9.7).

## Chapter 10 — Light, dark and the other senses

STATUS: PASS

- 10.6: copied `relighting.story` from `companion/chapter-10`. `--check`: gate-clean.
- Two play sessions (without the lamp, then with it). All quoted blocks exact: `down` → `It is pitch dark.
  You are likely to be eaten by a grue.`, `look`, `examine crate`, `up` with the Cloister's new last
  sentence (10.1); `light lamp`, `down` → Undercroft with `You can see a crate here.`, `extinguish lamp` →
  `You put out the hand lamp, and darkness closes in.`, `look`, `light lamp` → `…and the darkness draws
  back.` followed by the room (10.2); `light taper` → `The wax taper isn't something you can light.`
  (10.2); `drop lamp` / `up` / `down` → `You can see a crate and a hand lamp here.` (10.6).
- Not a step, tried and put back, exact: `relighting.story:253:22 error [analysis.starts-state-pairing]
  `starts lit` requires `light-source` composed on this entity.` Ambiguity resolved (my reading worked):
  10.2 does not say which thing was given `starts lit`; line 253 of the companion file is the wax taper's
  kind line, and appending `, starts lit` there gives the quoted position.
- Not tried: `night-vision` (10.4; its listing starts Ansel in a "Cellar" this story does not have) and the
  tin, cheese, clock and sock (10.5, "from another story").

## Chapter 11 — Regions

STATUS: PASS

- 11.7: copied `relighting.story` from `companion/chapter-11`. `--check`: gate-clean.
- One play session. All quoted blocks exact: `examine tower` in the Lodge and Gate Court, `north` →
  Cloister, `examine tower` → `You can't see any such thing.` (11.3); `north` ×3 through Stack 1, 2, 3
  and a fourth `north` → `You can't go that way.` (11.5). Walked back; `examine shelves` / `spines` /
  `books` answer in the stacks and the Library (11.6); the tower is visible again south of the arch.
- 11.7 breakage: kettle placed `in the Grounds` → `relighting.story:150:3 error [analysis.thing-in-region] …`
  and the summary line, exact. Put back; gate-clean; file identical to the companion's.
- Not a step, tried and put back, exact: `analysis.room-two-regions` at 38:3 naming line 37 (11.2, a second
  `in the Hall` line added under the Lodge's `in the Grounds`).

## Chapter 12 — Ways that are closed, hidden or strange

STATUS: PASS

- 12.5: copied `relighting.story` from `companion/chapter-12`. `--check`: gate-clean. Header still
  `story-version: 0.2.0`, as stated.
- All quoted blocks exact: `up` in the Bell Stair → `The grille stands across the stair, and there is no
  way round it.` (12.1); `examine hearth` and `squeeze behind hearth` → the grue line without the lamp
  (12.4); `squeeze behind hearth` in the Undercroft → `I don't understand that.` (12.4); with the lit
  lamp, `squeeze behind hearth` → Undercroft and `You can see a crate here.` (12.5). `crawl behind the
  hearth` also works, as 12.4 says.
- 12.2's instructed breakage: took out the `up is blocked` line (line 111), still gate-clean, walked up
  and `east` → `You step up onto the parapet to see the court. The court comes up to meet you.` /
  `[The story has ended. RESTART, RESTORE or UNDO]`, exact. Line put back; gate-clean; file identical to
  the companion's.
- Not a step, tried and put back, exact: `relighting.story:111:3 error [analysis.missing-phrase] Phrase
  `stair-sealed` is not declared in en-US.` (12.1, with the phrase's two lines removed).
- Not tried: the Study/Vault `while` exit (12.3; the book says The Relighting has none).
## Chapter 13 — States

STATUS: PASS

- 13.8: copied `relighting.story` from `companion/chapter-13`. `--check`: gate-clean. Header reads
  `story-version: 0.3.0` and `states: asleep, waking, awake`, as stated.
- 13.8 `> read page` (in the Library, after `open press`, `take key`, `unlock door with key`,
  `open door`): the `(first taking the spark page)` block and the page's text are exact. "Nothing has
  changed" holds: `up` in the Bell Stair still gives the grille phrase.
- 13.4's instructed experiment: added `change the iron grille to lifted` to the start block,
  gate-clean, walked to the Bell Stair, `> up` → the Lantern Gallery paragraph, exact. Line taken out
  again; file identical to the companion's; gate-clean.
- 13.8 Under the Hood: `sharpee compose relighting.story -o relighting.ir.json` ran (`43 entities,
  0 trait(s), 0 action(s)`); the grille's entry has `"states": ["standing", "lifted"]` and entries carry
  a `statesReversible` field beside it, as described.
- Not tried (the book marks them as another story / `probe.story`): the sluice and the dial with its
  `> set dial` block (13.5, 13.7), and the diagnostics `undeclared-state`, `irreversible-state`,
  `unknown-value`, `shadow-state`, `negated-state`.

## Chapter 14 — Reacting to the player: on and after

STATUS: PASS

- 14.9: copied `relighting.story` from `companion/chapter-14`. `--check`: gate-clean.
- One play session; every quoted block exact: `take kettle` (14.1); `search` → `Hidden here, you
  discover: spectacles.` and `take spectacles` → `Taken.` (14.9); `give spectacles to hobb` (14.6);
  `eat cake` with its implicit take (14.8); `west` into the Library with the wet-ink line (14.7);
  `read page` (14.3); `pull rope` (14.4); `push grille` / `pull grille` (14.5; `take grille` gives the
  same line, as the text says).
- 14.9 Under the Hood: ran `sharpee test .` inside `companion/chapter-14` as told. It prints a list
  under `Derived rule tests (ADR-356): 11 rule paths` including `✓ kettle · on taking`, as described.
  The command wrote nothing into the companion folder.
- Not tried (another story / `probe.story`): `> set dial to high` (14.6) and the diagnostics
  `parse.react-refusal` (14.4) and `analysis.duplicate-clause` (14.5).

## Chapter 15 — What a clause can say and do

STATUS: PASS-WITH-ISSUES

- Status note: no output differs from the book in this chapter. The status is for the ambiguity bullet(s) below — places where the chapter leaves the reader to supply commands or a reading it does not print.

- 15.7: copied `relighting.story` from `companion/chapter-15`. `--check`: gate-clean.
- One play session; every quoted block exact: `light lamp` before the page is read → `You reach for
  the word and find only the place where it was.` (15.1); `eat cake` in the Lodge → the cake-watched
  line (15.2), and the cake can be eaten in the Gate Court as the text says; `read page` twice (15.5);
  `light lamp` → `You light the hand lamp.` and `down` → Undercroft with `You can see a crate here.`
  (15.7); `light candles` and the `look` that shows `You can see an unbind page here.` (15.4).
- Ambiguity resolved (my reading worked): 15.7 prints `> light lamp` / `> down` without the commands
  before them. I took the lamp in the Lodge (`take lamp` → `Taken.`), fetched the key, read the page in
  the Library, then lit the lamp and went `east`, `down`. The output matched.
- 15.7 Under the Hood: `sharpee test .` inside `companion/chapter-15` lists, under `Derived rule
  tests (ADR-356): 21 rule paths`, `✓ hand lamp · on lighting · refused no-such-word` and
  `✓ seed cake · on eating · refused cake-watched`, the two lines the box quotes.
- Not reachable in this chapter's story, so not seen in play: the Great Lantern's two refusals (15.1;
  the grille still stands). The test listing above shows both as passing.
- Not tried (another story / `probe.story`): the cat's in-place phrase (15.3) and the diagnostics
  `parse.must-negative`, `analysis.negated-requirement` (15.2), `analysis.it-removed` (15.6).

## Chapter 16 — Conditions

STATUS: PASS-WITH-ISSUES

- Status note: no output differs from the book in this chapter. The status is for the ambiguity bullet(s) below — places where the chapter leaves the reader to supply commands or a reading it does not print.

- 16.8: copied `relighting.story` from `companion/chapter-16`. `--check`: gate-clean.
- One play session in the order 16.8 asks (third stack first, then back for the spark page); every
  quoted block exact: first `examine grimoire` with the "still as blank as these" line (16.5);
  `read hush page` → the blank-leaf refusal (16.6); after `read page`, `examine grimoire` with the
  "Something has changed in the last hour" line (16.6); second `read hush page` → `(first taking the
  hush page)` / `Taken.` / the third-working line (16.6).
- Ambiguity resolved (my reading worked): the chapter does not give the way to "the third stack"; the
  Library's description says the stacks run north, and `north` three times from the Library reaches
  Stack 3.
- 16.8 Under the Hood: `sharpee compose relighting.story -o relighting.ir.json` (`45 entities`);
  under `conditions`, `lantern-ready` is an `and` with two operands, each with a subject and an
  object, and `faded-page` has `"open": true`, as described.
- Not tried (illustrations with no place in the story): `one chance in 3` (16.1) and the jar/hat/coin
  condition (16.2).

## Chapter 17 — Choosing between outcomes

STATUS: PASS-WITH-ISSUES

- Status note: no output differs from the book in this chapter. The status is for the ambiguity bullet(s) below — places where the chapter leaves the reader to supply commands or a reading it does not print.

- 17.7: copied `relighting.story` from `companion/chapter-17`. `--check`: gate-clean, exact line.
- All quoted blocks exact: the four `> pull rope` replies cycling nothing / dust / patience / nothing
  (17.4); the four `> examine grille` replies, memory / cold / "It has not changed its mind." / description
  only (17.5); `> examine cistern` with the grey-ice paragraph (17.3).
- Ambiguity resolved (my reading worked): 17.3 prints `> examine cistern` with no lead-in. The cistern is
  in the dark Undercroft, so I fetched the key and lamp, read the spark page, lit the lamp and went down
  (the route chapters 8, 10 and 15 taught). A second `read page` on the way gave
  `You know it. You are not likely to lose it twice.`, the `when learned` arm of 17.1.
- 17.7 Under the Hood: ran `sharpee test .` inside `companion/chapter-17` as told. The three lines the box
  names are there (`✓ spark page · on reading · when legible`, `✓ spark page · on reading · when learned`,
  `✓ iron grille · after examining · the third time`), and the cistern's three arms are listed with `◌`
  and the reason `subject-unreachable: cistern is not in the player's sight after arranging`, as the box
  says. The command wrote nothing into the companion folder. (The run also prints a long
  "Examinable lens" report after the rule list, which the box does not mention; not counted as an issue.)
- Not a step, tried and put back, exact: `relighting.story:382:9 error [analysis.refusal-misplaced] …
  Move `refuse page-blank` to the top of the clause, above the block.` (17.2). Ambiguity: the book does not
  say what the file looked like when it was recorded; line 382 comes out only if the `refuse when` line
  (380) is removed and the `when faded` / `refuse page-blank` arm is put first in the `select`. Restored
  from the companion file; gate-clean.

## Chapter 18 — Counting, scoring and ending

STATUS: PASS-WITH-ISSUES

- Status note: no output differs from the book in this chapter. The status is for the ambiguity bullet(s) below — places where the chapter leaves the reader to supply commands or a reading it does not print.

- 18.8: copied `relighting.story` from `companion/chapter-18`. `--check`: gate-clean.
- Quoted blocks, all exact: the fourth `> pull rope` with `Your palms have begun to object.` ahead of the
  cycling line (18.1); `> score` → `You have scored 5 out of 25, earning you the rank of a Latecomer.`
  after reading the spark page (18.3); `> light candles` with `You have risen to the rank of a
  Second-Year.` (18.4); `> score` → `You have scored 10 out of 25, earning you the rank of a Second-Year.`
  (18.8).
- 18.6: made `~/repos/relighting-endings` beside the project, copied `relighting.story` into it, and added
  the three start-block lines there. Gate-clean. `north`, `north`, `north`, `up`, then `put lens in
  lantern` and `light lantern`: both blocks exact, ending in the cracked-lens defeat. With
  `change the lens to sound` added as the last start-block line, the same commands give the victory
  block exactly, including `You have risen to the rank of a Second-Year.`
- Ambiguity resolved (my reading worked): 18.6 says the test lines "come out again" without saying when.
  I took them out of the copy afterwards (the copy now equals the chapter-18 story); the
  `relighting-endings` folder is left in place beside the project, since the book does not say to remove it.
- Ambiguity resolved (my reading worked): 18.3's `> score` block has no lead-in; it is the score right
  after the spark page is read and before the candles are lit.
- 18.8 Under the Hood gives no command. Wrote the IR with chapter 4's `sharpee compose relighting.story
  -o relighting.ir.json` (`45 entities, 0 trait(s), 0 action(s)`): it has a `scores` list of three entries,
  each with a name and a worth (15, 5, 5), and a `ranks` list in threshold order, as described.
- Not a step, tried and put back, exact: `relighting.story:20:5 error [analysis.rank-above-max] Rank
  "Journeyman" sits at 30, above the 25 points this story declares — no player could reach it.` (18.4,
  with `rank "Journeyman" at 30` added as a fourth rank).
- Not tried (another story, not The Relighting): the `sips` counter (18.1) and the vial in the Yard with
  `> drink vial` (18.7).

## Chapter 19 — Time

STATUS: PASS-WITH-ISSUES

- Status note: no output differs from the book in this chapter. The status is for the ambiguity bullet(s) below — places where the chapter leaves the reader to supply commands or a reading it does not print.

- 19.8: copied `relighting.story` from `companion/chapter-19`. `--check`: gate-clean.
- One session, the route 19.8 describes (key, lamp, Library, `read page`, `light lamp`, `east`, `down`,
  `examine cistern`): every quoted block exact, and here even the timer/bell lines are the same ones the
  book printed. `> light lamp` + creak and `> east` + sway (19.2); `> down` with the strike line and
  `Where the lamplight falls on it, the ice in the cistern begins to sweat.`, then `> examine cistern`
  with the thawing sentence, the break-up paragraph, `The tower bell tolls.` and
  `You have risen to the rank of a Second-Year.` (19.1); `> wait` followed by one bell line (19.2);
  `> score` → `You have scored 15 out of 35, earning you the rank of a Second-Year.` with no bell line
  after it (19.8).
- 19.5: `> examine blue flame` at the start gives the `It is early yet. …` line; back in the Lodge after
  the reading it gives `It is taller than it was this morning, and it leans toward the Hall.` plus one
  bell line. Exact (which bell line came is a stated variant).
- 19.4: a second session of 80 `wait`s: `The light has turned. The shadows in the Hall have begun to lean
  east.` comes on the 50th, and the `Dusk comes down on Lanternhall …` paragraph with
  `[The story has ended. RESTART, RESTORE or UNDO]` on the 80th. Exact.
- Ambiguity resolved (my reading worked): 19.8 says "Read the mend page" without a command. With the
  spark page also in hand I typed `read mend page`; it printed `(first taking the mend page)` / `Taken.` /
  the second-working paragraph / a bell line.
- 19.8 Under the Hood gives no command. Wrote the IR as in chapter 4 (`46 entities`): `timers` lists
  `waking` with `"states":["creak","sway","strike"]`, and the sequence `the day` has
  `"narration":"broadcast"` and its two steps' timings, as described.
- Not tried (the book says they are not in The Relighting): the squib's `fuse` timer (19.3), the Grounds'
  entering/leaving clauses and their four-move walk (19.6), and `when Hobb moves` (19.7).

## Chapter 20 — Phrases

STATUS: PASS

- 20.7: copied `relighting.story` from `companion/chapter-20`. `--check`: gate-clean. Header reads
  `story-version: 0.4.0`, as stated.
- 20.2: `light lamp` three times gives the three variants in the printed order, exact. In a second
  game, lamp → candles → lamp gives first, second, third, as the text says ("the cycle is shared").
- 20.4: `examine gate` exact, the motto on three lines with the relative indentation kept
  (`    THE CRAFT` / ` NEEDS A LIGHT` / `TO COME HOME TO`).
- 20.3 / 20.7: walked in and out of the Lodge three times; the three sayings come in the printed order
  and the `> south` block of 20.3 (second saying) is exact. After `read page` and the bell starting,
  the `> south` block of 20.7 is exact apart from the accepted variation in the closing bell line
  (mine: `The bell tolls. You have stopped counting.`) and `a hand lamp` in the list because I had
  not taken the lamp in that game.
- 20.5: `examine bell` while tolling prints `By your count that makes 1, and it is not tired.` then
  `… makes 2 …` on the next turn; the book's block shows 3. The number is the turn's count, so
  this is the stated variation; wording otherwise exact.
- 20.6: `> north` into the Bell Stair exact, ending `An iron grille stands across its third step.`
- Under the Hood (20.7) gives no command; nothing to run.
- Not tried (no step, and the book prints no message for them): a key declared twice (20.1), and
  the `{count}` caution (20.5).

## Chapter 21 — A thing's own words

STATUS: PASS-WITH-ISSUES

- Status note: no output differs from the book in this chapter. The status is for the ambiguity bullet(s) below — places where the chapter leaves the reader to supply commands or a reading it does not print.

- 21.6: copied `relighting.story` from `companion/chapter-21`. `--check`: gate-clean.
- One play session; every quoted block exact: the Lodge with Hobb's `present` sentence joined to the
  description and `You can see a kettle, a hand lamp, and Hobb here.` (21.3); `examine lamp` unlit
  (21.1); `light lamp` and `examine lamp` with the detail sentence joined to the paragraph, with the
  same two timer lines the book shows (21.1); `examine candles` / `light candles` (with the rank
  line) / `examine candles` (21.1), bell lines included; and, with the lit lamp in the Undercroft
  after `open crate`, `examine lens` (21.6), bell line included.
- Ambiguity resolved (my reading worked): 21.1 says "Read the spark page, light the lamp and look
  again" without the commands between. For the timer lines to fall as printed, `light lamp` has to
  be the very next command after `read page` (lamp and key fetched beforehand, lamp lit in the Library).
- Not a step, tried and put back, exact: `the candles are lit` on line 404 gives both diagnostics at
  404:35 (`parse.predicate`, `analysis.unknown-condition`) and the `2 error(s)` line. Story restored
  from the companion file (diff empty, gate-clean).
- Under the Hood (21.6) gives no command; nothing to run.
- Not tried (the book says The Relighting does not use them): the cat's `disappeared` phrase and the
  `entered` / `exited` keys (21.4); a second `present` refused as a duplicate (21.3, no message printed).

## Chapter 22 — Changing the standard messages

STATUS: PASS

- 22.1: `sharpee messages` prints `Message catalog: 885 overridable messages (en-US)` and then the
  list as one line; 885 entries counted. The entries the chapter quotes are in it exactly:
  `taking-taken` (22.1), `going-too-dark` (22.2), `lighting-lit` and `taking-taken-from` (22.5).
- 22.2: before copying, with the chapter-21 story, `down` without a light gives
  `It is pitch dark. You are likely to be eaten by a grue.` — exact.
- 22.10: copied `relighting.story` from `companion/chapter-22`. `--check`: gate-clean.
- All quoted blocks exact: `down` without the lamp → the new Undercroft sentence (22.2); `wait` three
  times → the three variants in order, the fourth starting the cycle again (22.3); `take lamp` →
  `You take it.` (22.4); `push grille` before the spark page → `It does not so much as rattle.` and
  after it → the humming line (22.7; my bell line was also `The tower bell strikes once, …`);
  `look` in the dark Undercroft → `It is dark, and the dark here is old and has no interest in you.`
  (22.10). `take kettle` gives the asleep and waking versions of `kettle-is-hobbs` as 22.7 describes.
- Observation, not an issue: 22.5's `override message taking-taken-from` ("out of") is shown as an
  example and is not in 22.10's list of changes; the story still prints
  `You take the library key from the oak press.`, consistent with that.
- Under the Hood (22.10) gives no command; nothing to run.
- Not tried: the `analysis.unknown-message-alias` diagnostic (22.2; it is quoted from `probe.story`,
  not this story) and `import "books"` (22.9; the chapter gives no `books.chord` and no step).

## Chapter 23 — New verbs

STATUS: PASS

- 23.13: copied `relighting.story` from `companion/chapter-23`. `--check`: gate-clean.
- Two play sessions. Exact: `> spark` → `A working is said to something. …` (23.2); `> hush bell` in
  the Library → `You can't see any bell here.` (23.3); `> spark lamp` and `> spark grimoire` after the
  spark page, each `There is nothing in that for a flame to stand on.` with the two timer lines as
  printed (23.6); `> gnusto` (23.8; `gnusto grimoire` runs the same body, as the text says);
  `remember dimming`, `remember the dimming`, `recall hobb`, `remember breakfast` (23.9).
- "Try each working before and after its page" (23.13): done for all four. After its page each one
  misses with its own line (`There is nothing in that for a flame to stand on.` / `That was never one
  thing to begin with.` / `That is making no noise you could quiet.` / `Nothing holds that but its own
  weight.`); `light lamp` still lights the lamp, as stated.
- Stated variation, not an issue: 23.4 prints `> mend lamp` → `The shape of it is there, as a name is
  on the tip of the tongue. The word is not.` In my session `mend lamp` was the first unlearned
  working typed and printed `You reach for the word and find only the place where it was.`; the
  book's sentence came on the second (`hush lamp`), and `Nothing comes. You would need to read it
  first.` on the third. The copied story declares `define phrase no-such-word, cycling`
  (a chapter 20 choice), so which sentence comes depends on how many refusals went before. The
  chapter does not say the line cycles.
- Under the Hood (23.13): the box gives no command; I used chapter 4's `sharpee compose
  relighting.story -o relighting.ir.json` (`46 entities, 0 trait(s), 6 action(s)`). The `sparking`
  entry has exactly the fields named: `name`, `patterns`, `constraints`, `musts`, `refusals`,
  `otherwise`, `scores` (empty), `body`, `span`.
- Not tried (the book says they are examples, another story, or `probe.story`): `nothing-to-tune`
  (23.6), `scrawling` and its output (23.10), `shouting` and its two outputs (23.11), and the
  diagnostics `analysis.repeats-standard-grammar` (23.2), `analysis.slot-identity-test` (23.5) and
  `analysis.story-action-on-clause` (23.12).

## Chapter 24 — New kinds of thing

STATUS: PASS-WITH-ISSUES

- Status note: no output differs from the book in this chapter. The status is for the ambiguity bullet(s) below — places where the chapter leaves the reader to supply commands or a reading it does not print.

- 24.10: copied `relighting.story` from `companion/chapter-24`. `--check`: gate-clean.
- Winning session, every quoted block exact: `spark lamp` twice straight after `read page`, with the
  timber and draught lines (24.1); `light lamp` → `You have no match, …` with `The tower bell strikes
  once, …` (24.3); `spark candles` with the candle paragraph, a bell line and `You have risen to the
  rank of a Second-Year.` (24.2); `unbind grille` while tolling, `hush bell`, `unbind grille` with
  `You have risen to the rank of a Journeyman.` (24.7); `mend spectacles`, `mend lens`, `examine lens`
  (24.6); `spark lantern` with no lens in it (24.4); and the final `spark lantern` with the Lamplighter
  line and `[The story has ended. RESTART, RESTORE or UNDO]` (24.10).
- As the text says: a second `mend lens` is refused (`It is sound. The word looks it over and finds
  nothing to do.`); the score after both mends is `35 out of 50` (the mend score is paid once); after
  the grille lifts, the Bell Stair's description drops its grille sentence and `up` leads to the
  Lantern Gallery.
- "Then play it again and leave the lens cracked" (24.10): done; the story ends with `For one breath
  the cracked lens throws two beams, crossed, over the whole valley. Then it lets go along the crack,
  and the Lantern goes dark for the last time.` (The chapter prints no text for this ending.)
- Ambiguity resolved (my reading worked): 24.4's `> spark lantern` refusal has no lead-in; it needs
  the grille lifted and the lens not yet seated, so I typed it in the Lantern Gallery before
  `put lens in lantern`.
- Under the Hood (24.10): compiled with `-o relighting.ir.json` (`46 entities, 5 trait(s),
  6 action(s)`); `wick` under `traits` has a sparking clause with `"routing":"capability"`, as stated.
- Not tried (the book says "from another story"): the `burner` trait, cresset and brazier (24.8);
  the `cold-wick` condition line (24.9) is not in a step.

## Chapter 25 — Bending the standard grammar

STATUS: PASS

- 25.2, before copying: in the story as chapter 24 left it, `> sit on chair` → `I don't understand
  that.` — exact.
- 25.7: copied `relighting.story` over my own and `synonyms.chord` beside it, both from
  `companion/chapter-25` (nothing else taken). `--check`: gate-clean.
- One session, the winning walk with the plain words; every quoted block exact: `sit on chair` /
  `exit` (25.2); `light lamp` before the page → `You reach for the word and find only the place where
  it was.` (25.4); `light lamp` straight after `read page` with the timber line (25.4); `light lamp
  with taper` → `You have no match, …` with the draught line (25.4); `quiet bell` (25.7);
  `fix spectacles` (25.1), which here carries `You have risen to the rank of a Journeyman.`, as 25.7
  says it does in this order; `repair lens`, `unbind grille`, `light lantern` win the story.
- Not a step, tried and put back, exact: with line 193 changed to `ignite the target`,
  `relighting.story:192:1 error [analysis.unmatched-removal-pattern] `remove from action lighting` —
  no standard rule matches `ignite :target`. The action's standard patterns are: `light :target`,
  `light :target with|using :tool`.` (25.3). Story restored from the companion file (diff empty).
- Under the Hood (25.7): compiled with `-o relighting.ir.json`; `grammarRemovals` has one entry
  (lighting, `light` + target) and `grammarExtensions` has four (sparking, mending, hushing,
  entering), as stated.

## Chapter 26 — People who act

STATUS: PASS

- 26.5: copied `relighting.story` from `companion/chapter-26` (the step names no other file;
  `synonyms.chord` from chapter 25 was already in the project). `--check`: gate-clean. Header reads
  `story-version: 0.5.0`, as stated.
- Exact: `> east` Refectory with `You can see Tamsin Vey here.`, `> examine tamsin` with the
  own-business line and the door-furniture line, `> wait` → `Tamsin Vey leaves to the west.` (26.1,
  26.4); following her into the Cloister shows the lamp-bracket line and `Tamsin Vey leaves to the
  east.`; `> take key` / `> open press`, each followed by `Hobb closes the oak press.` (26.3);
  `> light lamp` straight after `read page` with the wisp's arrival and the old-timber line, then
  `> east` with the draught line and `The wisp follows you.` (26.2); `> talk to hobb` →
  `Hobb doesn't respond.` (26.6).
- 26.5 walk done as written: waiting in the Cloister after lighting the lamp, the second `wait` gives
  `The tower bell tolls.` / `Tamsin Vey enters from the east.` Two more waits, then `north`: the Bell
  Stair block of 26.4.2 is exact (thumb line, then `Tamsin Vey pushes the iron grille.`, then the
  pry-bar line), bell lines included.
- Stated variation, not an issue: which of the three `wait` sentences (chapter 22's cycle) stands on a
  given turn depends on the waits before it; 26.5's `> wait` / `You wait.` came out as `You wait.
  Somewhere a shutter knocks, twice, and thinks better of it.` in my session, and the two waits at the
  Bell Stair were one place further round the cycle than printed.
- Under the Hood (26.5): the box gives no command; used chapter 4's `sharpee compose relighting.story
  -o relighting.ir.json` (`48 entities, 5 trait(s), 6 action(s)`). Tamsin's `traits` hold `proper` and
  `passive` with `announces-movement` in `config`; `character.goals` holds each goal with `priority`,
  `activeWhen` and `steps`; the push step records `"action":"pushing"` and `push :target`, as described.
- Not tried (the book says they are another story or `probe.story`): Sam and the `ey` set (26.1.1),
  the cat and the watchman (26.2.1), Nell's plan and its three `look` blocks (26.4.1), and
  `analysis.act-player-actor` (26.3).

## Chapter 27 — Asking and telling

STATUS: PASS

- 27.5: copied `relighting.story` from `companion/chapter-27`. `--check`: gate-clean.
- "Ask Hobb about everything in his table, and about something that is not": done. Exact:
  `ask hobb about the dimming`, `ask hobb about tamsin` (27.1), `ask hobb about the kettle` (27.1.1),
  `ask hobb about the bell` before the bell → `"Bell hasn't rung in thirty years," …` (27.1.2),
  `ask hobb about the weather` → `Hobb gives that some thought, and gives it back.` (27.1.3),
  `ask hobb for the kettle` → `Hobb doesn't seem inclined to hand over the kettle.` (27.1.3),
  `ask hobb about lanterns` gets the unknown-subject answer and `tell hobb about gnusto` reaches the
  gnusto row, as 27.1 says; `talk to hobb` in mid-conversation → `Hobb doesn't respond.` (27.3).
- Greetings (27.3), fresh game: `talk to hobb` → kettle beat + `"It's you," says Hobb. …`; `goodbye` →
  `You say goodbye to Hobb.`; `talk to hobb` → blue-flame beat + `"Still here," …` — exact, beats
  included. `talk to tamsin` → `Tamsin Vey doesn't respond.` as stated.
- 27.2: `consult grimoire about gnusto` and `look up cheese in grimoire` exact; `look up gnusto in the
  grimoire` and `read about gnusto in the grimoire` give the same answer, as stated.
- 27.5: played on until the bell tolled, returned to the Lodge: `ask hobb about the bell` → ear beat,
  `"It'll go on till it's told," …`, `Hobb gives the hush page to Ansel.`, bell line — exact (27.1.2);
  `read hush page` → exact (27.5); asked again, he says his piece and gives nothing, as stated.
- Stated variation, not an issue: the manner sentence in front of each answer is one of three taken
  in turn (27.1 says the reader's will often differ from the page's). In a fresh game the first
  answer carries the kettle beat, so `ask hobb about the dimming` and `ask hobb about tamsin` came with
  the kettle and blue-flame beats where the page shows blue-flame and takes-his-time, and the kettle
  row came with takes-his-time where the page shows the kettle beat. Which bell line ends a turn also
  depends on the turn.
- Not a step, tried and put back: with the `asking-unknown-topic` override's two lines (67–68)
  removed, `ask hobb about the weather` (after one other question) → `Hobb says, "I don't know anything
  about that."`, exact (27.1.3). Asked as the very first thing said to Hobb it draws his greeting
  instead, with or without the override, which is what 27.3 says ("a first question he has no row
  for"). Story restored (diff empty, gate-clean).
- Under the Hood (27.5): no command given; used `sharpee compose relighting.story -o
  relighting.ir.json`. Hobb's entity has `topics` (rows with `filter` of kind `text`, `primary`,
  `aliases`, and a `body`), `greetings`, `manner`, and `character` with `"mood":"calm"` and `goals`;
  the grimoire has a `topics` list of two rows. As described.
- Not tried (`probe.story` / another story): `analysis.duplicate-topic` (27.1),
  `analysis.topic-entity-collision` (27.1.1), and the `Nell` load error (27.3.2).

## Chapter 28 — Conversations with a shape

STATUS: PASS

- 28.7: copied `relighting.story` from `companion/chapter-28`. `--check`: gate-clean.
- "Ask Tamsin about the page twice, then answer her": `ask tamsin about the page` (28.1), second ask →
  the price, `yes` → palm line, `Tamsin Vey gives the unbind page to Ansel.`, conclusion line (28.2);
  then `ask tamsin about the price` → `"We have dealt, you and I. I don't sell a thing twice."` (28.4).
  All exact.
- "Play it again and refuse, and find the way back": after the first beat a `wait` is answered with
  her price, as 28.1 says; `say maybe` → `Tamsin Vey waits for an answer to the question.` (28.2);
  `no` → shrug line + conclusion (28.3); `ask tamsin about the page` → `Tamsin Vey gives that some
  thought, and gives it back.` (28.3); `ask tamsin about the price` → price; `agreed` → palm line and
  the page handed over, with no conclusion line, as printed (28.4). All exact.
- Exact in further fresh games: the parting / resuming block — `ask tamsin about the porter`,
  `ask tamsin about the stair`, `ask tamsin about the page` (28.1.1); `ask tamsin about the price`
  first of all → `"A price for what? …"` plus the door-furniture line, and she leaves west on the next
  turn (28.4); `ask tamsin about brass` twice (28.5.1; a third asking gives a third answer and
  `ask tamsin about brackets` is answered by the brass row, as 28.5.1 and 28.5.3 say);
  `ask tamsin about brass`, `wait`, `wait` with the hinges line, wait sentences as printed (28.6);
  Hobb's `last night` / `the dimming` / `last night` block (28.5.2).
- Stated variation, not an issue: in 28.5.2 Hobb's two answers carried the kettle and blue-flame beats
  where the page shows blue-flame and takes-his-time (chapter 27's manner, taken in turn).
- 28.7's closing claims checked in one full game: the bargain was struck before the bell had rung;
  `read unbind page` gave the blank-leaf text before the spark page was read and
  `The fourth working reads like a knot seen from the wrong end. …` after it; `unbind grille` while
  the bell tolled → `The word goes into the iron and comes back out on the next stroke of the bell.
  Whatever holds the grille is being rung into it.`; after `ask hobb about the bell`, `read hush page`
  and `quiet bell`, the grille unbinds and the story is won.
- Under the Hood (28.7): no command given; used `sharpee compose relighting.story -o
  relighting.ir.json` (`48 entities, 5 trait(s), 6 action(s)`). Tamsin's entity carries
  `conversations`, `exchanges` and `initiative` beside `topics` and `greetings`, as described.
- Not tried: nothing in this chapter is marked as another story; `then invites` (28.2), `beat, when`
  (28.1) and the narrowed `on return` forms are described without an example to run.


## Chapter 29 — Inner lives

STATUS: PASS-WITH-ISSUES

- 29.5: copied `relighting.story` from `companion/chapter-29`. `--check`: gate-clean.
- Exact, in a quiet Hall (before the spark page), in the order 29.5 gives: `ask hobb about the dimming`;
  `ask hobb about last night` → `Hobb looks at you for a while, narrowly, … "That's not a thing I tell
  to people I can't see," he says.` (29.2); `search`, `take spectacles`, `give spectacles to hobb`
  → `Hobb hooks them over his ears …` (29.2.1); `talk to hobb` → `"Still here," says Hobb, of one of
  you.`; `ask hobb about last night` → `Hobb is quiet for some time. …` (29.2.1). Which of Hobb's
  three calm beats precedes each answer differs from the page (accepted item 6).
- Exact: `ask hobb about the bell` while it tolls (29.1.2) — the rattled beat, `"It'll go on till it's
  told," Hobb shouts. …`, `Hobb gives the hush page to Ansel.`, and a bell line.
- Exact: both `ask tamsin about magic` answers (29.2.1), before the bargain and after it.
- 29.1.2's settling claim holds: after `hush bell`, Hobb's next three answers came with no sentence of
  manner, and from the fourth the calm beats were back.
- ISSUE — 29.5 Build and try it. The book says: "Once the bell has begun he is rattled, and he
  answers the same questions with one hand over an ear." With the bell tolling, `ask hobb about the
  dimming` does come with `He takes one hand off one ear to hear you, and puts it back.` But after
  `give spectacles to hobb`, `ask hobb about last night` printed no sentence of manner at all, in
  two separate games:
  ```
  > ask hobb about last night
  Hobb is quiet for some time. "Somebody had to put the Lantern out," he says. "It was guttering. The Master said a dead light was worse than none. He didn't say who." He looks at his hands.

  The bell tolls. You have stopped counting.
  ```
  The very next `ask hobb about the dimming` had the hand-over-ear beat again. (The refusal
  `That's not a thing I tell to people I can't see` also comes without a beat, rattled or calm; the
  book's own block in 29.2 shows it that way.) Not investigated.
- Ambiguity (my reading worked): 29.1.2's `ask hobb about the bell` block has no lead-in. Asked on
  the turn straight after `The tower bell strikes once, …` was printed, Hobb still answers `"Bell
  hasn't rung in thirty years," says Hobb. "Ask me again when it does."`; one turn later (after the
  first `The tower bell tolls.`) the block comes out as printed.
- Ambiguity (my reading worked): the second `ask tamsin about magic` block has no lead-in; I struck
  the bargain first (`ask tamsin about the page` twice, `yes`), as the prose around it implies.
- Under the Hood (29.5): no command given; used chapter 4's `sharpee compose relighting.story -o
  relighting.ir.json` (`48 entities, 5 trait(s), 6 action(s)`). Hobb's and Tamsin's entities have a
  `character` key holding `mood` (`calm`, `suspicious`), a `feels` list (`wary of` → `ansel`) and a
  `knows` list, as described.
- Not tried (another story, per the book): Nell and Tom and the `You hear: "Nell mentions something
  to Tom."` block (29.3.1); the `hobb-keeps-it` line (29.3), which is shown as a form only.

## Chapter 30 — Principles

STATUS: PASS

- 30.7: copied `relighting.story` from `companion/chapter-30`. `--check`: gate-clean.
- One play session, in the order 30.7 gives, all exact: `ask hobb about the dimming`; `ask hobb about
  last night` → `Hobb gives that some thought, and gives it back.` (30.2); `ask hobb about spectacles`
  → `"Lost them in the spring," says Hobb. "Since then a face is a face. There are things I was told
  that I don't tell to a face."` (30.7); then `search`, `take spectacles`, `give spectacles to hobb`
  and `ask hobb about last night` → the two blocks of 30.3, word for word (including the beat `He
  takes his time, of which he has had a great deal.`, which happened to be the one printed). The beat
  before the spectacles answer was a different one of the three (accepted item 6).
- Under the Hood (30.7): no command given; used chapter 4's compose line. The IR has
  `character.principles` (`"category": "betray a confidence"`), `character.temperaments`
  (`hobb@temperament-1`, pairs `love` / `duty`) and `"confided": true` on the `knows` entry, as described.
- Not tried (another story, per the book): Cy and `> ask cy about secret` (30.4); the seven-person
  table (30.5); `never betrays a confidence, except Ansel` (30.2), which the chapter shows as a form
  and does not put in the story.

## Chapter 31 — More than one protagonist

STATUS: PASS-WITH-ISSUES

- 31.6: copied `relighting.story` from `companion/chapter-31`. `--check`: gate-clean. (`synonyms.chord`
  from chapter 25 is still beside it; the step does not name it and nothing complained.)
- One session as 31.6 instructs: read the spark page, three turns on which the timer speaks (`light
  lamp`, `wait`, `wait`), then `light lamp with taper` as the fourth. Exact: the hand-over block
  (31.2: the refusal, `In the lodge, an old man who was not asleep opens his eyes.`, `You are Hobb,
  and that is the bell. …`, `The tower bell tolls.`); `look` as Hobb (the Lodge without the doorway
  sentence, `You can see a kettle here.`, `On the chair you see a seed cake and a cup.`); `take
  kettle` → `You take it.` (31.3); `north` → `Not with that going on. And not until you have found the
  thing.` (31.3.2); `examine newspapers` → the three paragraphs of 31.4; `look` → Library with `You can
  see a wisp here.` and `On the reading desk you see a grimoire.` (31.4).
- Stated variation, not issues (accepted item 6): `inventory` printed `You aren't carrying anything at
  all.` where the page has `Your hands are empty.`; and which bell line closes each of Hobb's turns
  follows the turn, so the lines under `take kettle`, `north` and `examine newspapers` are not the ones
  on the page (the page's blocks cannot all come from one game in the printed order: `look`,
  `inventory`, `take kettle` would end with `tolls again`, `stopped counting`, `The tower bell tolls.`).
- Ambiguity (my reading worked): 31.6 says "play four more turns" without naming the first three; the
  book's `look` block shows a wisp, so one of them has to be `light lamp`. I used `light lamp`,
  `wait`, `wait`.
- ISSUE — 31.3.1 What a room says about someone. The book says: "The same care is owed to a playable
  person's description. Hobb's says he 'was old when you were a student', which is Ansel's view of
  him. If the player may examine themselves as Hobb, write the description so that it reads from
  either side". That reads as if Hobb, examining himself, is shown that description. Not a step of
  the book; I typed `examine me` once as Hobb in a second game and the reply was empty — only the
  bell's line was printed:
  ```
  > examine me

  The bell tolls again, and the rooks go up off the roof.
  ```
  (As Ansel, `examine hobb` prints the description and `examine me` prints Ansel's.) Not investigated.
- A full winning game still works with Hobb's scene in it (the role returns to Ansel in the Library,
  Hobb then hands over the hush page when asked about the bell); `score` at the end: `You have scored
  45 out of 50, earning you the rank of a Journeyman.` (the route skips `light candles`).
- Under the Hood (31.6): no command given; used chapter 4's compose line. The IR has `"isPlayable":
  true` on two entities and a top-level `"startBlock"`, as described.
- Not tried: the `probe.story` diagnostic for `nell` (31.1); the muddled reply the chapter warns of
  (31.2) — the chapter says to keep clear of it and refers to Appendix H.

## Chapter 32 — Machines

STATUS: PASS-WITH-ISSUES

- Status note: no output differs from the book in this chapter. The status is for the ambiguity bullet(s) below — places where the chapter leaves the reader to supply commands or a reading it does not print.

- 32.6: copied `relighting.story` from `companion/chapter-32`. `--check`: gate-clean. `story-version: 0.6.0`,
  as stated.
- Two winning-walk sessions (chapter 31's walk, with the fourth turn after the spark page kept a
  non-move). On the roof, all quoted blocks exact: `turn crank` → `You turn the shutter crank.` plus the
  leaves parting (32.3); `turn crank` with the seat empty → `You turn the shutter crank.` alone (32.3);
  `push crank` → `You push the shutter crank.` / `The pawl ticks over one tooth.` (32.3); with the lens
  seated, `turn crank` → the pawl line and `The crank runs free, …` (32.4); `spark lantern` with the lens
  seated and the shutters not drawn → `The shutters are closed round it. …` (32.5). After `drawn`, a further
  `turn crank` prints only `You turn the shutter crank.`, as 32.5 says. `examine shutter` shows each
  `phrase detail` line in its state. `spark lantern` then wins.
- Ambiguity (my reading worked): 32.6 says "Turn the crank once before the lens is seated and once after,
  and try to spark the Lantern in between." "In between" could be before or after the lens goes in; I
  sparked at both points. Before seating, the reply is the empty-seat line; after seating, 32.5's block.
- Under the Hood (32.6): no command given; used chapter 4's `sharpee compose relighting.story -o
  relighting.ir.json` (`50 entities, 5 trait(s), 6 action(s)`). The IR has a top-level `machines` list;
  `shutter-gear` carries `roles`, `initialState`, and per state `transitions` (trigger `kind: "action"`
  with its target), `onEnter` and `onExit`, as described.
- Not tried: the `when the cistern is running: flooded` condition trigger (32.3; shown as a form only).

## Chapter 33 — Vehicles

STATUS: PASS

- 33.7: copied `relighting.story` from `companion/chapter-33`. `--check`: gate-clean. The day's sequence
  reads `at turn 100` and `60 turns later`, as stated.
- Session A (grille standing, bell tolling): with the lens in hand `up` from the Bell Stair gives the
  grille's line `The grille stands across the stair, and there is no way round it.`, as 33.7 says. `put
  lens in hoist` in the Undercroft → `You put the lens in the book hoist.` / `The book hoist pulls away.`
  (a bell line between them, as 33.2.2 says of a tolling bell); the hoist and lens are then in the Library
  and no higher, as 33.2.1 says.
- Session B (bell hushed, grille lifted): every quoted block exact — `up` with the lens → `The lens is as
  wide as a cartwheel …` (33.1); `enter hoist` / `look` with `In the book hoist you see Ansel.` (33.2.2);
  `put lens in hoist` and the Undercroft `look` with `You can see a crate and a wisp here.` (33.2.1); the
  Lantern Gallery `look` with `You can see a book hoist and a wisp here.` / `In the book hoist you see a
  lens.`; `put lens in lantern` with `(first taking the lens)` … `The book hoist pulls away.` (33.2.1).
  The game then wins (two `turn crank`, `spark lantern`).
- Under the Hood (33.7): no command given; used chapter 4's compose line (`51 entities, 5 trait(s),
  6 action(s)`). The book hoist's entity has a `vehicle` record with `movement`, `drive`, `stops` and the
  `position` rows, as described.
- Not tried (the chapter calls them short examples of other kinds; they are not in The Relighting and
  the chapter gives no step or folder for them): the tram (33.3), the balloon (33.3.1), the cart and
  `admits:` (33.4), the barge (33.5), and their output blocks.

## Chapter 34 — Open water and open ground

STATUS: PASS-WITH-ISSUES

- Status note: no output differs from the book in this chapter. The status is for the ambiguity bullet(s) below — places where the chapter leaves the reader to supply commands or a reading it does not print.

- 34.9: copied `relighting.story` from `companion/chapter-34`. `--check`: gate-clean.
- Played as 34.9 says: won as far as the roof, went down to the Undercroft, through the water gate and
  across. Every quoted block exact: `enter skiff`, `steer east`, `wait` → `You wait.`, `make sail` (34.5);
  `look` straight after `make sail` → the Mere with `The Water Stair, close by, to the west.` / `The Beacon
  Isle, on the horizon, to the east.` (34.4, 34.5); the two `wait` lines; the second `look` with the bands
  swapped and `The rock comes up out of the dusk ahead, …`; `wait` → `You wait.` / `The skiff arrives at
  the Beacon Isle.`; `spark beacon` → both paragraphs and `[The story has ended. RESTART, RESTORE or
  UNDO]` (34.7).
- 34.7's rank claim holds both ways: a walk that skips `light candles` wins at 45 with no rank line; a
  walk that lights them prints `You have risen to the rank of a Lamplighter.` exactly where the block
  shows it, and `score` then gives `You have achieved a perfect score of 50 points!`.
- Other claims checked in play: before the Lantern is lit, `north` in the Undercroft is refused (`There
  is an iron water gate in the north wall, shut, …`); lighting the Lantern no longer ends the game; the
  skiff is at the foot of the Water Stair and `look` there describes that room (34.4).
- Ambiguity (my reading worked): 34.9 says only "Win the game as far as the roof" and "across"; the
  commands on the water are 34.5's, in its order (`enter skiff`, `steer east`, `wait`, `make sail`, `look`,
  `wait`, `wait`, `look`, `wait`), then 34.7's `spark beacon`. The route to the roof is chapter 33's
  (lens up by hoist after the grille is unbound).
- Not a step, tried and put back: with `use expanses` removed from the header the compiler refuses the
  words and names the missing line, as 34.1 says (the book quotes no text for it), e.g.
  `relighting.story:465:3 error [analysis.expanses-needs-use] `Mere`: `a expanse` is `use expanses`
  vocabulary — add `use expanses` to the story header.` Story restored (diff empty, gate-clean).
- Under the Hood (34.9): no command given; used chapter 4's compose line (`56 entities, 5 trait(s),
  6 action(s)`). The IR's `uses` list is `["scoring","chapters","expanses","sailing"]`, as described.
- Not tried (forms only, or "the Lake" of another story): `west is blocked: lake-edge` and `You can go no
  farther that way.` (34.2), the raft (34.3), `isle-near` / `within 2 of` / `visibility:` (34.4), the
  bottle and `drift:` (34.6).

## Chapter 35 — The opt-in systems

STATUS: PASS

- 35.6: no companion folder, as the chapter says. Made `~/repos/cellar` and `~/repos/yard` "beside your
  project" and typed each example from the page (indentation and blank lines checked against the page
  images, pp. 377 and 379) into `cellar.story` and `yard.story`.
- `sharpee compose cellar.story --check` → gate-clean. `sharpee play .`: `attack rat` → `You land a solid
  blow on the rat, dealing 1 damage!`; `take poker` → `Taken.`; `attack rat with poker` → `You have slain
  the rat!` — as it happens blow for blow as 35.2 prints it (the fight is rolled afresh each play; accepted
  item 6). Further attacks print `The rat is already dead.`, a line the chapter does not quote.
- `sharpee compose yard.story --check` → gate-clean. `sharpee play .` with `wait` repeated: `You could eat.`
  under the second wait, `You are hungry now, and thinking about the loaf.` under the fourth, and `You have
  starved to death.` / `[The story has ended. RESTART, RESTORE or UNDO]` under the ninth — all three
  blocks of 35.3 exact, counts as stated.
- Under the Hood (35.6): no command given; ran chapter 4's compose form in the cellar folder
  (`sharpee compose cellar.story -o cellar.ir.json`). The IR has `uses` = `["combat"]`; `announceModes`
  is present and empty (neither story writes an announce suffix). `cellar.ir.json` left in `~/repos/cellar`.
- Not tried (forms the chapter shows without a step): `use hunger, announce silent` (35.3.1), `use npc`
  being refused and a word used without its line (35.1), `weapon with damage three` (Under the Hood).

## Chapter 36 — Sound, music and pictures

STATUS: PASS-WITH-ISSUES

- Status note: no output differs from the book in this chapter. The status is for the ambiguity bullet(s) below — places where the chapter leaves the reader to supply commands or a reading it does not print.

- 36.10: copied `relighting.story` and the `assets` folder from `companion/chapter-36` (the story over
  my own, the folder beside it; nothing else taken). `assets` holds `audio/catch.mp3`,
  `audio/lapping.mp3`, `audio/toll.mp3` and `img/lantern-lit.png` — "three short recordings and a
  picture", as stated. `--check`: gate-clean.
- Exact: `light lamp` with its new last line `The wick takes with a small dry sound, like a page
  turned.` (36.4); `light lamp with taper` on the fourth turn after the spark page, ending with the
  wisp's `Somewhere in the Hall a small blue light goes flat and dim …` (36.3); `examine newspapers`
  as Hobb; and, waiting in the Library as Ansel, on the third wait `Somewhere in the Hall, iron
  complains about iron.` under the bell line `The bell tolls again, and the rooks go up off the roof.`
  (36.5). The `wait` sentence on that turn was the `shutter knocks` variant where the page has the
  bare `You wait.` (accepted item 6).
- Exact: the Bell Stair block of 36.5 (`north` from the Cloister on the turn Tamsin pushes: room,
  `You can see Tamsin Vey here.`, bell line, `The wisp follows you.`, `Tamsin Vey pushes the iron
  grille.`, `Iron shrieks on iron, close by, and stops.`). Waiting in the Cloister instead prints
  `Iron shrieks on iron, close by, and stops.` by itself after the bell line, as the text says.
- Ambiguity (my reading worked): 36.5 does not say which turn "the turn she pushes" is. The Library
  session shows it is the third turn after `examine newspapers`, so I used `east`, `wait`, `north`.
- Nothing played in the terminal and nothing was printed about the recordings, as 36.2 says.
- Under the Hood (36.10): no command given; used chapter 4's `sharpee compose relighting.story -o
  relighting.ir.json` (`56 entities, 5 trait(s), 6 action(s)`). The media events themselves are a
  browser matter and are checked in chapter 37.
- Not tried (another story, per the book): the gramophone and curtains, `define music`, named beds
  and layers (36.8), `client has` and the `analysis.play-sound-client-has` diagnostic (36.9).

## Chapter 37 — The page the player sees

STATUS: PASS-WITH-ISSUES

- Status note: no output differs from the book in this chapter. The status is for the ambiguity bullet(s) below — places where the chapter leaves the reader to supply commands or a reading it does not print.

- 37.9: copied `relighting.story`, `relighting.config.json` and the `browser` folder from
  `companion/chapter-37` (story over my own, the other two beside it; nothing else taken). Header has
  `story-version: 0.7.0`, the four client fields and an `ifid:`; `browser/` holds `relighting.css`
  with the two rules of 37.7. `--check`: gate-clean.
- `sharpee build relighting.story`: output matches the block in 37.2 line for line, without the
  `Minted the story's ifid` line, as 37.9 says it would be (`Wired 2 theme(s): paper, modern-dark`,
  `Copied relighting.css`, `Copied assets/ (2 entries)`, `Build complete! (game.js 2454.6 KB)`,
  `To test locally: npx serve dist/web/relighting`). Only the timing differs (`Done in 71ms`).
  `dist/web/relighting/` holds `index.html`, `game.js`, the stylesheets, `audio/` and `img/`, as stated.
- `npx serve dist/web/relighting` (npx fetched `serve`, as the book's command requires) →
  `Accepting connections at http://localhost:3000`. Opened with Playwright (headless Chromium), typing
  commands into the page's input and pressing Enter. Every request returned 200 (206 for the
  recordings); no console error, no page error, no failed request in any session.
- 37.2, exact: the page opens on the prologue and title in the `paper` theme, with `Morning` above
  the first room; the Settings menu's Theme entry lists `Classic`, `Paper`, `Modern Dark`; and
  `> read spark page` prints `Afternoon` (bold), `The Hall has noticed you.` (italic), then `(first
  taking the spark page)`, as the block shows.
- 37.4, exact: after the spark page a column opens with `workings` / `spark: wakes a flame`. In a
  full winning game on the page the panel ends with four lines "in the order Ansel read the pages";
  my route reads mend before hush, so they came as spark, unbind, mend, hush (the book's block shows
  hush before mend for its own route). Not an issue.
- 37.9, exact: chose Modern Dark from Settings → Theme and reloaded. The theme was kept
  (`localStorage` has `relighting-theme` = `modern-dark`, beside `relighting-save-autosave` and
  `relighting-saves-index`); the transcript came back ending `[Session restored]`; the status line
  reads `LIBRARY  Score: 5 | Turns: 9`; the workings panel is there with its one line.
- Recordings and picture (37.10's summary; nothing can be heard here): in the winning game the page
  requested `audio/catch.mp3` on `light lamp`, `audio/toll.mp3` when the bell began and
  `audio/lapping.mp3` on `enter skiff` (each 206); `spark lantern` put `img/lantern-lit.png` (200,
  960 px wide, loaded) in `#sharpee-media` above the story, it stayed up across the Mere, and
  `spark beacon` took it away. Final status `BEACON ISLE  Score: 50 | Turns: 67`.
- Ambiguity (my reading worked): 37.9 gives no commands for "Play as far as the Library"; I used
  `open press`, `take key`, `take lamp`, `north`, `north`, `unlock door with key`, `open door`,
  `west`, `read spark page`.
- Observation, not an issue: the page's banner prints `Story v0.7.0` directly under the title and the
  description after it, where the terminal prints the description first. The chapter quotes neither.
- In the terminal `read spark page` prints no `Afternoon` block and nothing for the `emit`, as 37.4 says.
- Not steps, tried and put back, both exact: `Error: unknown client 'terminal' (story header
  `client:`) — the build can only produce 'browser'.` and `Error: Unknown built-in theme "parchment".
  Available: modern-dark, retro-terminal, paper, system-6. …` (37.1). Story restored to the companion
  file (diff empty, gate-clean) and built again.
- Under the Hood (37.9): no command given; read `dist/relighting.ir.json`, which the build wrote. Its
  top-level `channels` list has `workings` (name, mode `append`, gate, return) and a short `main`
  entry with only a name and the family `ambient`, as described.
- Not tried (other stories or forms only): the `tide`, `bell` and `card` channels (37.5), the Quay
  reference (37.6), a page of one's own (37.8), `parse.dotted-key` (37.4).
- The server was stopped afterwards.
## Chapter 38 — Test trees

STATUS: PASS

- 38.11: made `relighting.tests/` beside the story, wrote `manifest.json` and the three-skip-card
  `mainline.json` by hand (keys alphabetical, two spaces per level, one trailing newline). The step
  does not copy a story; mine stayed chapter 37's, as "Your story stays as it is" implies.
- 38.4 `sharpee test . --json --capture-output > records.txt`: the derived-test report still prints in
  the terminal, as stated. The `take lamp` record is the book's, field for field (`"seq":3`,
  `"cardId":"card0002"`, `"actualOutput":"You take it."`, `"turn":1`, the `[SKIP]` result); only
  `elapsedMs` differs (run value). `records.txt` is left in the project folder.
- 38.6: with the full `mainline.json` of 38.5, `sharpee test .` prints `Test tree: relighting.tests/
  (seed 42, 1 line(s))`, `✓ main line`, `3 cards passing, 4 assertions passing` — exact, exit 0.
  With `"contains": ["Taken."]` on the `take lamp` card: `✗ main line — take lamp: Output does not
  contain "Taken."` / `    You take it.` / `2 cards passing, 3 assertions passing, 1 card failing,
  1 assertion failing` — exact, exit 1. Card put back.
- 38.7: `onward01.json` and `thecake1.json` added together: `✓ main line`, `✓ eat cake`, `6 cards
  passing, 9 assertions passing`, `5 commands (5 authored + 0 replayed), 1 restored at a fork` — exact.
- 38.11 breakage: `cake-watched` changed to end "You decide against it." (line 1537):
  `✗ eat cake — eat cake: Output does not contain "You find you cannot."` followed by the story's
  sentence, `5 cards passing, 8 assertions passing, 1 card failing, 1 assertion failing`, exit 1.
  Sentence put back (story identical to `companion/chapter-37`'s again); tree passes again.
- 38.9: `relighting.tests` replaced by the folder from `companion/chapter-38` (nothing else taken).
  Report exact: 7 lines with the seven names printed, `182 cards passing, 275 assertions passing`,
  `181 commands (181 authored + 0 replayed), 6 restored at a fork`, `Rule paths exercised: 53 / 134`,
  a `Not exercised (81):` list, `Endings reached: 2 / 3`, `relighting.story:314 · night-falls (lose)`,
  `Rooms entered: 13 / 13`. Exit 0.
- 38.10: `Examinable lens:` head exact (6 of 13 rooms, the seven `not reached` lines, `phrases
  examined 346`, `Not answered 147, Described 26, Singular/plural 1`; the time read `0.6s of 30s`, a
  run value). The `"hobbs"` finding with its `fix:` line, the whole `== Gate Court  [north]` section
  (ten findings and the two bracketed lines) and the closing `Findings are real: …` paragraph are exact.
- 38.10 `sharpee lens examinable .`: same report; its first line names a seed (`(seed 1209)`) and the
  clock reads `of 120s`, as stated. The four options are described, not given as steps; not run.
- Not a step, tried and put back: a mis-indented `mainline.json` gives `test: relighting.tests/ has
  files not in canonical form (re-save them from the Testing tab):` / `  mainline.json` — exact (38.3).
- Under the Hood (38.11): describes the runner; no command.

## Chapter 39 — Claims

STATUS: PASS

- 39.11 gives no copy step ("Work in your own project … The companion folder `chapter-39` holds the
  story with its three claims" is a statement, not an instruction), so nothing was taken from
  `companion/chapter-39` and the folder was not opened. Logged as a reading I had to make; it worked.
- 39.1 `sharpee claim thelodge --at 82`: header line, the ten facts printed, twenty-three more lines
  (33 facts in all, as "another twenty-three lines" says) and `Lock one with: sharpee claim thelodge
  "<fact>" --at 82` — exact.
- 39.2 lock command (typed on one line, per the `↪` rule): `Locking at turn 82 of line "main line":
  the iron grille is lifted`, the three `needs` lines, `Written: created relighting.claims.chord`,
  `Written: relighting.tests/manifest.json`, `Written: relighting.tests/thebell1.json`, `Pinned "the
  ward on the stair can be lifted" on card b7wicd1b.` — exact. The manifest gained `"claims"`, card
  `b7wicd1b` gained `"locks"`, and `relighting.claims.chord` is the file printed in 39.3, line for line.
- 39.5 `sharpee test .`: the `Claims:` section sits after the three counts and before the lens and
  reads `claims: 1 of 1 held (seed 42)`, `0 walks`, `HELD  the ward on the stair can be lifted — by
  line "main line" at turn 82`, and the lock's `held there` line — exact.
- 39.7: added `claim the story can be won` by hand before `end claims` with one blank line above it,
  and `"locks": ["the story can be won"]` on card `bjhmo3xt` in `winning1.json` between `id` and
  `type`. Report: `claims: 2 of 2 held (seed 42)`, `0 walks`, both HELD lines (turn 82, turn 138) and
  both lock lines — exact. (The `sharpee claim … --at 138` refusal and the `put` fault are stated
  faults and were not tried.)
- 39.8 / 39.11: second cake claim added by hand: `claims: 3 of 3 held`, `1 walk`, `… 2 rooms, 3
  things, 2 verbs — 17 states, 20 commands, stopped: all-claims-settled`, `HELD  the cake can be eaten
  — not reached by any line; by walk at depth 3: take seed cake / north / eat seed cake` — exact, and
  identical to the final block printed in 39.11. With `needs rooms: the Lodge` alone: `claims: 2 of 3
  held, 1 unproven`, `1 rooms, 3 things, 2 verbs — 161 states, 239 commands, stopped:
  max-depth-reached`, `UNPROVEN  the cake can be eaten — …`. Gate Court put back; 3 of 3 again.
- 39.11 breakage: `change it to lifted` taken out of the ward trait (line 185; still gate-clean). The run
  took 4m02s and exited 1. `✗ main line — unbind grille: State assertion failed: the iron grille is
  lifted. the iron grille is "standing", expected "lifted"` with the story's sentence under it — exact;
  35 cards failing ("Thirty-four more cards fail after it"). Claims section as 39.11 predicts for
  three claims: `claims: 1 of 3 held, 2 unproven (seed 42)`, `3 walks`, both big walks `stopped:
  max-seconds` (9427 and 13491 states — clock-dependent, as the box says), and
  `lock "the ward on the stair can be lifted" at line "main line" at turn 82 — NOT held there: the
  iron grille is standing`; also `lock "the story can be won" … — NOT held there: the story has not
  ended`. Line put back; story identical to `companion/chapter-37`'s; `3 of 3 held`, exit 0.
- Not steps, tried and put back, all exact: `sharpee claim winning1` → `claim: no line "winning1" — the
  tree's lines, by segment id and first command:` and the seven lines (39.1); the fact changed to
  `raised` → the `[claims.state-unknown]` refusal at 7:24 (39.4); the four-claim file of 39.8 → the
  whole printed report (`3 of 4 held, 1 unproven`, `2 walks`, …); `sharpee test . --verbose` prints
  `Claims budget per walk: 120s, 500000 states, depth 80` (39.9).
- Not tried: `--propose` (39.2, described only); the one-claim broken-lock report and the lock pinned
  one card early (39.6); the no-blank-line refusal (39.7); the shared-needs file (39.9).
- Under the Hood (39.11): describes the tiers; no command.

## Chapter 40 — Publishing

STATUS: PASS

- 40.7: set `story-version: 1.0.0` and wrote `publish-source: yes` in the header of my own copy. The
  step copies nothing from the companion ("The companion folder `chapter-40` holds the story as it was
  published" is a statement), so that folder was not opened.
- Note (not an ambiguity; the book says the place does not matter): the book says the place of `publish-source: yes` among the header's
  fields "does not matter"; I put it after `storage-prefix:` and before `states:`. Gate-clean.
- 40.4 `sharpee test .`: `182 cards passing`, `claims: 3 of 3 held (seed 42)` — exact, exit 0.
- 40.4 `sharpee publish relighting.story`: the report matches the page (checked against the page
  image) line for line and blank line for blank line, including `✓ Validated relighting.story
  (gate-clean) and shipped its source (`publish-source: yes`)`, `✓ Shipped 1 import fragment(s) →
  imports.json`, `✓ Copied index-testing.html (IDE testing surface — excluded from publish)`,
  `✓ Wired 2 theme(s): paper, modern-dark`, `✓ Copied assets/ (2 entries)`, `✅ Build complete! (game.js
  2454.6 KB)`, `Output: dist/relighting.zip (0.8 MB)` and the closing line. Only the timing differs
  (`⚡ Done in 42ms`; run value). The IFID is the book's, `C24E29F8-C36B-4F55-9FE9-B6D75AE7133D`,
  because `relighting.config.json` came from the chapter 37 companion folder.
- 40.4's four differences hold where visible: `dist/web/relighting` no longer has `game.js.map`, and
  `dist/relighting.zip` exists.
- 40.5: the zip holds exactly the fourteen files listed, `index.html` at the top; no test tree, no
  claims file, no `index-testing.html`.
- 40.1 `sharpee ifid generate` → `B878B2E3-8C27-4D23-9C97-ADEE90F4C572` (one identifier of the printed
  shape; the value is the run's). `relighting.config.json` has the two keys shown.
- 40.7 `unzip dist/relighting.zip -d ../relighting-published` → `~/repos/relighting-published`.
  `npx serve .` from inside it → `Accepting connections at http://localhost:3000`.
- 40.7, with Playwright (`~/tools/playwright/ch40.js`, headless Chromium): the page opens in the paper
  theme, titled The Relighting, and prints the four lines in 40.2's order — `The Relighting`,
  `Story v1.0.0`, the description, `By The Sharpee Project` — then `Morning` and the Lodge. Played
  the 67-command walk from the Lodge to `spark beacon`: the ending text and `You have risen to the
  rank of a Lamplighter.` are printed; status line `BEACON ISLE` / `Score: 50 | Turns: 67`; the
  workings panel has its four lines. `audio/catch.mp3`, `audio/toll.mp3` and `audio/lapping.mp3` were
  each fetched (HTTP 206, partial content, the normal answer to a media request) and
  `img/lantern-lit.png` loaded (HTTP 200, shown after `spark lantern`, hidden again at the end). No
  console error, page error or failed request. Server stopped afterwards.
- 40.2: in the terminal the version is the last of the four banner lines (`Story v1.0.0`), as stated.
- Not tried: the no-identity refusal (40.4; it would mean removing the config file and the header
  line, and no step says to), `--out` and `--no-menu` (40.5, described only).
- Under the Hood (40.7): describes the config file and the zip; no command.
- The appendices were not executed (reference material).


---

## Appendices A–H

Not executed (reference material, read not run).

---

## Summary

### Chapters at each status (40 chapters)

| Status | Count | Chapters |
|---|---|---|
| PASS | 27 | 1–14, 20, 22, 23, 25–28, 30, 33, 35, 38–40 |
| PASS-WITH-ISSUES | 13 | 15, 16, 17, 18, 19, 21, 24, 29, 31, 32, 34, 36, 37 |
| BLOCKED | 0 | — |

(The preface / "How to read this book" entry is PASS and is not counted as a chapter.)

### DEVIATION entries: 0

No chapter was blocked, nothing was created or changed to keep the story gate-clean, and no
chapter was skipped. Every chapter's companion story was gate-clean as copied; chapter 35's two
stories were gate-clean as typed from the page.

### Where the story contradicts the book (2)

1. **Chapter 29, 29.5 Build and try it.** The book: once the bell has begun Hobb "answers the same
   questions with one hand over an ear". With the bell tolling and the spectacles given,
   `ask hobb about last night` prints his answer with no sentence of manner at all (two games);
   `ask hobb about the dimming` on the next turn has the beat.
2. **Chapter 31, 31.3.1 What a room says about someone.** The book speaks of the player examining
   themselves as Hobb and reading his description. `examine me` typed as Hobb prints an empty reply
   (only the bell's line follows). The book gives no step for this command; it was typed once
   because the section describes it.

### Where a literal reader has to supply what the book does not print (ambiguities; my reading worked every time)

| Chapter | Place | What is missing |
|---|---|---|
| 15 | 15.7 | `> light lamp` / `> down` block has no lead-in commands |
| 16 | 16.8 | the way to "the third stack" is not given |
| 17 | 17.3 | `> examine cistern` block has no lead-in |
| 18 | 18.3 | `> score` block (5 points) has no lead-in |
| 18 | 18.6 | the test lines "come out again", with no stated moment |
| 19 | 19.8 | "Read the mend page" gives no command (`read page` alone is ambiguous with two pages in hand) |
| 21 | 21.1 | commands between reading the spark page and lighting the lamp are not given; the printed timer lines fall only if `light lamp` is the very next command |
| 24 | 24.4 | `> spark lantern` refusal has no lead-in |
| 29 | 29.1.2 | `ask hobb about the bell` block has no lead-in; one turn too early gives a different answer |
| 29 | 29.2.1 | second `ask tamsin about magic` block has no lead-in |
| 31 | 31.6 | "play four more turns" does not name the first three |
| 32 | 32.6 | "try to spark the Lantern in between" — before or after seating the lens |
| 34 | 34.9 | "Win the game as far as the roof … and across" gives no commands |
| 36 | 36.5 | "the turn she pushes" is not named |
| 37 | 37.9 | "Play as far as the Library" gives no commands |

Eleven of the thirteen PASS-WITH-ISSUES chapters (15, 16, 17, 18, 19, 21, 24, 32, 34, 36, 37) have
that status for these ambiguities alone: every block of output they print was reproduced exactly.

### Smaller notes logged in the chapter entries (not counted as issues)

- Under the Hood boxes headed "SHARPEE COMPOSE" in chapters 18, 19, 23, 26–37 describe the Story IR
  but print no command; chapter 4's `sharpee compose relighting.story -o relighting.ir.json` was
  used and the IR matched each description. The boxes in chapters 9, 20, 21 and 22 likewise print
  no command and nothing was run for them.
- Chapters 39 (39.11) and 40 (40.7) mention their companion folders without a copy step; nothing
  was taken from them and the chapters completed in the running project.
- From chapter 26 on, the companion steps name only `relighting.story`; `synonyms.chord`, taken in
  chapter 25, stayed in the project and the story went on importing it without complaint.
- Differences that fall under accepted item 6 (cycling `no-such-word` in 23.4, `wait` and bell
  lines, Hobb's manner beats, the empty-inventory sentence, `examine bell`'s count in chapter 20)
  are recorded in the chapter entries as stated variation.
- Diagnostics and examples the book attributes to "another story" or `probe.story` were not tried;
  each chapter entry lists them.
- Stated faults (chapter 39's turn-138 claim and `needs verbs` naming `put`; chapter 38's missing
  recorder) were not tried, as instructed.

### What was left on the box

- `~/repos/relighting` — the project: the story at the end of chapter 40 (`story-version: 1.0.0`),
  `synonyms.chord`, `relighting.config.json`, `browser/`, `assets/`, `relighting.tests/`,
  `relighting.claims.chord`, `records.txt`, `relighting.ir.json`, `dist/`.
- Beside it, each made because a chapter said to: `relighting-endings` (18.6), `cellar` and `yard`
  (chapter 35), `relighting-published` (chapter 40).
- Playwright scripts for chapters 37 and 40 are in `~/tools/playwright`. No server is running.
