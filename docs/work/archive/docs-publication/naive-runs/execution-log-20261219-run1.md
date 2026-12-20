# Execution log — The Chord Manual acceptance run

`sharpee --version`: `Sharpee 5.8.2 · Chord 4.4.0`
Title page version line: `Chord 4.4.0, Sharpee 5.8.2` (Revised 19 December 2026)

## Setup

1. `npm config get prefix` → `/home/node/.local` (under home). OK. `sharpee` was not installed before chapter 4.
2. Playwright in ~/tools/playwright: three-line script launched Chromium (159.0.8154.6) and closed it. OK.
3. ~/repos/book-test holds `the-chord-manual-4.4.0.pdf` and `companion/`. OK.
4. `pdftotext -v` → 22.12.0, `pdftoppm -v` → 22.12.0. OK.

Project folder for the run: `~/work/relighting`.

Substitution (logged once): I cannot hold an interactive session, so every `sharpee play .` in this run is fed its commands on standard input, one to a line, ending with `/quit`.

## Preface / How to read this book
STATUS: PASS (read only; nothing to execute).

## Chapter 1 — The shape of a story file
STATUS: PASS
- Made folder `relighting`, typed `relighting.story` from the listing (two-space indentation, ↪ rows joined). No issues.

## Chapter 2 — The story header
STATUS: PASS
- Chapter says "You will not build anything in this chapter"; nothing run. The `about` output of 2.3 and the opening of 2.4 were reproduced in chapter 4's play and match word for word.

## Chapter 3 — The player and the start
STATUS: PASS
- No steps to perform (the story "has no opening block, and you need not add one"). `examine me` and the opening (3.4) reproduced in chapter 4's play and match.

## Chapter 4 — Build, play, read an error
STATUS: PASS
- Install, `sharpee --version`, `--check`, `sharpee play .`, the five commands, the three deliberate breakages (4.5, 4.6, 4.7) with restores, the two folder mistakes (4.8) and the Under the Hood `compose -o` all printed exactly what the book prints (line/column numbers included). No issues.

Note on scope (logged once): where a chapter prints output "from another story" (the Den/Attic, the shelf, the curtain and the like) or an error it only describes without telling the reader to produce it, there is no step to perform in The Relighting, and those blocks were read, not run.

## Chapter 5 — Rooms and exits
STATUS: PASS
- Copied `chapter-05/relighting.story`; gate-clean; walked the map. All quoted output (5.6, 5.7, 5.8) matches word for word.

## Chapter 6 — Things
STATUS: PASS
- Copied `chapter-06/relighting.story`; gate-clean. All quoted output (6.1, 6.2, 6.3.1, 6.3, 6.6, 6.7, 6.8) matches word for word.

## Chapter 7 — Containers and supporters
STATUS: PASS
- Copied `chapter-07/relighting.story`; gate-clean. Every quoted Relighting block (7.1, 7.2, 7.3, 7.4, 7.6, 7.7) matches word for word.

## Chapter 8 — Doors, locks and keys
STATUS: PASS
- Copied `chapter-08/relighting.story`; gate-clean. 8.3 chain, wrong key, and 8.7 close/lock/east all match word for word. (8.4 `opens when unlocked` is stated as left out of the story; not run.)

## Chapter 9 — What things can do: the trait words
STATUS: PASS
- Copied `chapter-09/relighting.story`; gate-clean. Coat, grimoire, cake, cup, rope and the 9.9 refusals all match word for word.

## Chapter 10 — Light, dark and the other senses
STATUS: PASS
- Copied `chapter-10/relighting.story`; gate-clean. 10.1, 10.2 and 10.6 blocks all match word for word.

## Chapter 11 — Regions
STATUS: PASS
- Copied `chapter-11/relighting.story`; gate-clean. Tower, stacks match. Kettle placed `in the Grounds` gave the book's diagnostic exactly (`relighting.story:150:3 … [analysis.thing-in-region]`); restored; gate-clean.

## Chapter 12 — Ways that are closed, hidden or strange
STATUS: PASS
- Copied `chapter-12/relighting.story`; gate-clean. Sealed stair, hearth, passage (dark and lit), `I don't understand that.` in the Undercroft all match. Removed `up is blocked` line, walked up, `east` printed the parapet death and `[The story has ended. RESTART, RESTORE or UNDO]` exactly; line put back; gate-clean.

## Chapter 13 — States
STATUS: PASS
- Copied `chapter-13/relighting.story`; gate-clean; `read page` matches. Start-block experiment (13.4: add `change the iron grille to lifted`, walk up, remove) worked and matches. Under the Hood: IR grille entry has `states` in order and `statesReversible: false` beside it, as described.

## Chapter 14 — Reacting to the player: on and after
STATUS: PASS
- Copied `chapter-14/relighting.story`; gate-clean. Kettle, spark page, rope, grille, spectacles, Library `once`, cake all match word for word. Under the Hood: `sharpee test .` run inside companion `chapter-14` prints the heading `Derived rule tests (ADR-356): 11 rule paths` and lines such as `✓ kettle · on taking`, as the box says.

## Chapter 15 — What a clause can say and do
STATUS: PASS
- Copied `chapter-15/relighting.story`; gate-clean. `light lamp` refusal, cake refusal (and eating it in the Gate Court), page read twice, candles and `look`, and the 15.7 lamp/Undercroft walk all match. Under the Hood: `sharpee test .` in companion `chapter-15` lists `✓ hand lamp · on lighting · refused no-such-word` and `✓ seed cake · on eating · refused cake-watched` as quoted.

## Chapter 16 — Conditions
STATUS: PASS
- Copied `chapter-16/relighting.story`; gate-clean. Hush page blank/learned, grimoire waiting/filling match word for word. Under the Hood: IR `conditions` holds `lantern-ready` as an `and` of two tests and `faded-page` with `"open": true`, as described.

## Chapter 17 — Choosing between outcomes
STATUS: PASS
- Copied `chapter-17/relighting.story`; gate-clean. Cistern, rope cycling (4 pulls), grille counted blocks (4 examines) match word for word. Under the Hood: `sharpee test .` in companion `chapter-17` lists `spark page · on reading · when legible` / `when learned`, `iron grille · after examining · the third time`, and the cistern's three arms as `◌ … SKIPPED subject-unreachable`, as the box says.

## Chapter 18 — Counting, scoring and ending
STATUS: PASS
- Copied `chapter-18/relighting.story`; gate-clean. `score` 5/25 Latecomer, candles + rank line, `score` 10/25, fourth pull ("Your palms have begun to object.") match. 18.6: made `relighting-endings` beside the project, edited the copy's start block; both endings match word for word; lines taken out again.

## Chapter 19 — Time
STATUS: PASS
- Copied `chapter-19/relighting.story`; gate-clean. Timer lines (creak/sway/strike), cistern thaw over two turns with rank line, mend page, `score` 15/35 with no bell line, blue flame during/after morning all match word for word. Waiting only: turn 50 prints "The light has turned…", turn 80 prints "Dusk comes down…" and the ended line, exactly. Under the Hood: IR sequence has `"narration": "broadcast"`.

## Chapter 20 — Phrases
STATUS: PASS
- Copied `chapter-20/relighting.story`; gate-clean. `no-such-word` cycles in the printed order; gate motto keeps its shape; Hobb's three sayings; Bell Stair marker sentence; `examine bell` ("By your count that makes 3…"); Lodge with bell tolling (hobb-deafened) all match.

## Chapter 21 — A thing's own words
STATUS: PASS
- Copied `chapter-21/relighting.story`; gate-clean. Lamp detail, candles' two details, lens detail, Hobb's `present` sentence all match word for word.

## Chapter 22 — Changing the standard messages
STATUS: PASS
- `sharpee messages` prints `Message catalog: 885 overridable messages (en-US)` then one long line; the four quoted entries are present character for character. Copied `chapter-22/relighting.story`; gate-clean. Dark override, `look` in the dark, three waits, `You take it.`, grille and kettle before/after waking all match.

## Chapter 23 — New verbs
STATUS: PASS
- Copied `chapter-23/relighting.story`; gate-clean. `spark` with no target, `hush bell` in the Library, the no-such-word refusals, `spark lamp`/`spark grimoire` misses, `gnusto`, the four `remember`/`recall` replies all match word for word. (23.11 `shout` is stated as an example not in the story; `shout` → "I don't understand that.") Under the Hood: IR sparking entry has exactly the fields listed (name, patterns, constraints, musts, refusals, otherwise, scores, body, span).

## Chapter 24 — New kinds of thing
STATUS: PASS
- Copied `chapter-24/relighting.story`; gate-clean. Played the game to the win and, again, to the cracked-lens loss. Every quoted block (24.1, 24.2, 24.3, 24.4, 24.6, 24.7, 24.10) matches word for word, including the Journeyman line landing on `unbind grille` in the book's order. Under the Hood: IR has `"routing": "capability"` on the trait clauses.

## Chapter 25 — Bending the standard grammar
STATUS: PASS
- Before the copy, `sit on chair` → "I don't understand that." as 25.2 says. Copied `relighting.story` and `synonyms.chord` from `chapter-25`; gate-clean. `sit on chair`/`exit`, `light lamp` before and after the page, `light lamp with taper`, `quiet bell`, `fix spectacles` (carrying the Journeyman line, as 25.7 says), `repair lens` and the win all match. Under the Hood: `grammarRemovals` has 1 entry (lighting), `grammarExtensions` 4 (sparking, mending, hushing, entering).

## Chapter 26 — People who act
STATUS: PASS
- Copied `chapter-26/relighting.story`; gate-clean. Hobb closing the press (both blocks), Tamsin in the Refectory (`examine tamsin`, sorting, "leaves to the west"), the wisp arriving and following, "Tamsin Vey enters from the east.", the Bell Stair two turns later (thumb / pushes the iron grille / pry bar) and `talk to hobb` → "Hobb doesn't respond." all match word for word.

## Chapter 27 — Asking and telling
STATUS: PASS
- Copied `chapter-27/relighting.story`; gate-clean. Hobb's rows (dimming, tamsin, kettle, lantern, gnusto), `lanterns` not matched, unknown-topic override, `ask hobb for the kettle`, bell row refused before and answered (with the hand-over) while tolling, greetings first/return, `consult`/`look up` in the grimoire, `talk to tamsin` → "Tamsin Vey doesn't respond.", and `read hush page` all match. (Which of Hobb's three beats comes up varies, as the chapter says.)

## Chapter 28 — Conversations with a shape
STATUS: PASS
- Copied `chapter-28/relighting.story`; gate-clean. Thread beats, the silent-turn beat, parting/resuming, `say maybe`, `yes`, `no` with conclusion, concluded thread giving the stock answer, the `price` row in all three states, brass asked once/again, the silence row, and Hobb's `last night` before/after `dimming` all match word for word.

## Chapter 29 — Inner lives
STATUS: PASS
- Copied `chapter-29/relighting.story`; gate-clean. Hobb's refusal while wary, the spectacles, `talk to hobb` ("Still here…"), `last night` answered; Tamsin on magic before and after the bargain; Hobb rattled while the bell tolls, and the first answer after the gift coming with no manner sentence, then the hand back over the ear — all as printed.

## Chapter 30 — Principles
STATUS: PASS
- Copied `chapter-30/relighting.story`; gate-clean. `last night` withheld with the stock line, the `spectacles` row, and `last night` told after the gift all match word for word.

## Chapter 31 — More than one protagonist
STATUS: PASS
- Copied `chapter-31/relighting.story`; gate-clean. Fourth turn after the page spent on `light lamp with taper`; the hand-over passage, `look` and `inventory` as Hobb (inventory came up as "You aren't carrying anything.", one of the three stated variants), `north` blocked, `take kettle`, `examine newspapers` and the return to Ansel in the Library all match.

## Chapter 32 — Machines
STATUS: PASS
- Copied `chapter-32/relighting.story`; gate-clean. Played to the roof (fourth turn after the page not a move). `turn crank` (half), `turn crank` with the seat empty, `push crank` (pawl), `spark lantern` shuttered, `turn crank` to drawn (pawl + shutters fold back), and the win all match word for word.

## Chapter 33 — Vehicles
STATUS: PASS
- Copied `chapter-33/relighting.story`; gate-clean. With the lens in hand the stair gives the grille's phrase until the grille is lifted and the lens's phrase after; lens given to the hoist before the grille is lifted is found in the Library, after it on the roof; `put lens in hoist`/`look`, the Lantern Gallery `look`, `put lens in lantern` with "The book hoist pulls away.", and `enter hoist`/`look` (bell hushed) all match word for word.

## Chapter 34 — Open water and open ground
STATUS: PASS
- Copied `chapter-34/relighting.story`; gate-clean. Won as far as the roof, went through the water gate, and typed the water commands in the printed order (`enter skiff`, `steer east`, `wait`, `make sail`, `look`, `wait`, `wait`, `look`, `wait`, `spark beacon`). Both `look` views, the arrival line, the beacon ending and the Lamplighter line match word for word.

## Chapter 35 — The opt-in systems
STATUS: PASS
- Made `cellar` and `yard` beside the project and typed each example from the page. Both gate-clean. Cellar: `attack rat` / `take poker` / `attack rat with poker` came out as printed on this run (the fight is rolled afresh each play). Yard: "You could eat." on the 2nd wait, "You are hungry now…" on the 4th, "You have starved to death." and the ended line on the 9th, exactly.

## Chapter 36 — Sound, music and pictures
STATUS: PASS
- Copied `relighting.story` and `assets/` (audio/catch.mp3, lapping.mp3, toll.mp3; img/lantern-lit.png) from `chapter-36`; gate-clean. `light lamp` ends with "The wick takes with a small dry sound, like a page turned."; the wisp's flinch on the hand-over turn; the push heard in the Bell Stair ("Iron shrieks on iron, close by, and stops."), from the Cloister after a `wait`, and from the Library ("Somewhere in the Hall, iron complains about iron.") on the fourth turn after the bell begins — all as printed. Nothing plays in a terminal, as the chapter says.

## Chapter 37 — The page the player sees
STATUS: PASS
- Copied `relighting.story`, `relighting.config.json` and `browser/` from `chapter-37`; gate-clean. `sharpee build relighting.story` printed the block in 37.2 line for line, without the minting line (as 37.10 says for the copied story). `npx serve dist/web/relighting` asked to install `serve` (answered yes) and served on localhost:3000.
- Playwright (Chromium): page opens on the prologue and title in the paper theme, with **Morning** over the first room; Settings → Theme lists Classic, Paper, Modern Dark. Played to the Library and read the spark page: "Afternoon / The Hall has noticed you." printed above the reply, and the `workings` panel appeared with `spark: wakes a flame`. Changed theme to Modern Dark, reloaded: theme remembered (`relighting-theme=modern-dark` in localStorage, saves beside it), `[Session restored]` printed, status line names the Library, panel still has its one line.
- Played on to the end in the page: `audio/catch.mp3`, `audio/toll.mp3`, `audio/lapping.mp3` and `img/lantern-lit.png` were all requested and served (picture loaded, 960 px wide, shown from `spark lantern` and hidden on `spark beacon`); the panel ended with four lines in the order the pages were read; `tolls` is wrapped in `<span class="toll">` in small caps. No console or page errors.

## Chapter 38 — Test trees
STATUS: PASS
- Built `relighting.tests` by hand (manifest, `mainline.json` with three skip cards, two-space indentation, alphabetical keys). `sharpee test . --json --capture-output > records.txt` wrote one JSON record per line; the `take lamp` record has the shape and wording quoted in 38.4 (`"actualOutput":"You take it.","turn":1`, `[SKIP]`), and the derived-tests report still printed in the terminal as the book says.
- With the assertions of 38.5: `✓ main line` / `3 cards passing, 4 assertions passing`, exit 0. With `"contains": ["Taken."]`: the failure block of 38.6 word for word, exit 1; restored.
- With `onward01.json` and `thecake1.json`: `✓ main line` / `✓ eat cake` / `6 cards passing, 9 assertions passing` / `5 commands (5 authored + 0 replayed), 1 restored at a fork`.
- Deliberate break (`cake-watched` → "You decide against it."): `✗ eat cake — eat cake: Output does not contain "You find you cannot."` with the story's sentence under it, exit 1. Put back: passes again.
- Replaced the folder with `chapter-38`'s `relighting.tests`: the seven lines of 38.9, `182 cards passing, 275 assertions passing`, `181 commands (181 authored + 0 replayed), 6 restored at a fork`, `Rule paths exercised: 53 / 134` with 81 not exercised, `Endings reached: 2 / 3` (night-falls at `relighting.story:314`), `Rooms entered: 13 / 13`. The lens report matches 38.10 line for line (6 of 13 rooms, 346 phrases, `Not answered 147, Described 26, Singular/plural 1`, the "hobbs" finding under the Lodge, the Gate Court section, the closing paragraph); only the walk's time differed (accepted).
- `sharpee lens examinable .` ran and its first line names the seed, as said.
- No recorder was tried (stated in 38.1).

## Chapter 39 — Claims
STATUS: PASS-WITH-ISSUES
- ISSUE (minor; ambiguity resolved, worked). Location: chapter 39, section 39.1 "A fact worth keeping". The book says "If you name one that does not exist, the command lists the ones that do." and prints the `claim: no line "winning1"` report without printing the command that produced it. I typed `sharpee claim winning1`, by analogy with the next command shown; the output matched the block line for line.
- `sharpee claim thelodge --at 82`: the ten facts shown, twenty-three more, and the closing `Lock one with:` line, as stated.
- Locked "the iron grille is lifted" under the chapter's name: report, the three `Written:` lines, `Pinned … on card b7wicd1b`, the manifest with its `claims` key, the `locks` key on the card and the claims file all match 39.2–39.3.
- `sharpee test .`: `claims: 1 of 1 held (seed 42)` / `0 walks` / HELD and lock lines as in 39.5.
- Added "the story can be won" and its lock on `bjhmo3xt` by hand: `claims: 2 of 2 held`, both locks held (39.7).
- Both cake claims (39.8): `3 of 4 held, 1 unproven`, `2 walks`, 161 states / 239 commands / max-depth-reached and the witness `take seed cake / north / eat seed cake`, word for word. With the first cake claim taken out: the `3 of 3 held` block of 39.11. `needs rooms` cut to the Lodge alone: UNPROVEN at max-depth-reached; Gate Court put back. `--verbose` prints `Claims budget per walk: 120s, 500000 states, depth 80`.
- Broke the story (removed `change it to lifted`): `✗ main line — unbind grille: State assertion failed: the iron grille is lifted. the iron grille is "standing", expected "lifted"` with the prose under it; 35 cards failing; `lock "the ward on the stair can be lifted" at line "main line" at turn 82 — NOT held there: the iron grille is standing`; the win claim unproven and its lock not held too, three walks, run took 4m02s — all as 39.11 describes. States/commands counted at max-seconds differ from 39.6 (accepted). Line put back; `3 of 3 held`, exit 0.
- Not tried, as instructed: locking the win at turn 138 with `sharpee claim`; a `needs verbs` line naming `put`.

## Chapter 40 — Publishing
STATUS: PASS
- `sharpee ifid generate` printed one identifier of the shape shown (value differs; accepted).
- In my own copy set `story-version: 1.0.0` and added `publish-source: yes` under it. `sharpee test .`: seven lines pass, `claims: 3 of 3 held (seed 42)`.
- `sharpee publish relighting.story`: the report of 40.4 line for line (timing differs; accepted), IFID `C24E29F8-C36B-4F55-9FE9-B6D75AE7133D`, `Output: dist/relighting.zip (0.8 MB)`. The zip holds exactly the fourteen files listed in 40.5; no `game.js.map`, no `index-testing.html`, no test tree, no claims file.
- Terminal (`sharpee play .`) prints `Story v1.0.0` as the last of the four lines, as 40.2 says.
- `unzip dist/relighting.zip -d ../relighting-published`, then `npx serve .` inside it. Playwright (Chromium) on the served page: opens with `The Relighting` / `Story v1.0.0` / `Thirty years after the magic went out of the world, a lamp burns blue.` / `By The Sharpee Project` in the order printed in 40.2. Played from the lodge to the beacon (63 turns, Score 50, "You have risen to the rank of a Lamplighter.", story ended). `audio/catch.mp3`, `audio/toll.mp3`, `audio/lapping.mp3` and `img/lantern-lit.png` all requested and served; the picture loaded (960 px wide) on `spark lantern` and was hidden on `spark beacon`; the workings panel ended with four lines. No console or page errors.
- The "no identity" refusal in 40.4 is described, not given as a step; read, not run.

## Appendices
Read, not run. Every version number the book quotes reads `Sharpee 5.8.2` / `Chord 4.4.0` (25 mentions), agreeing with `sharpee --version`. Appendix H's stated faults were not tried.

## Totals
- Chapters (Preface and 1–40): **PASS 40**, **PASS-WITH-ISSUES 1** (chapter 39), **BLOCKED 0**.
- DEVIATION entries: **0**.
- Issues reported: 1, an ambiguity that worked as inferred (39.1 prints the `no line "winning1"` report but not the command that produces it). No story output differed from the book's quoted output by a word, outside the accepted run-specific values.
- Also logged once at the top: the stdin substitution for interactive play.
- Result against the brief's definition of clean: **not clean by one minor item** (one chapter is PASS-WITH-ISSUES; zero BLOCKED, zero deviations).
