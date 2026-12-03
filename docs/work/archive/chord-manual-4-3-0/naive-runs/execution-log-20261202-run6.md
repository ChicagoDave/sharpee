# Execution log — The Chord Manual acceptance run

`sharpee --version` printed:

    Sharpee 5.8.0 · Chord 4.3.0

Title page version line of `the-chord-manual-4.3.0.pdf`:

    Chord 4.3.0, Sharpee 5.8.0

(Title page also reads "Revised 1 December 2026". Run date 2026-12-02.)

## Setup

All four checks passed before the book was opened.

1. `npm config get prefix` → `/home/node/.local` (under home; no root needed). `sharpee` was not installed beforehand.
2. Playwright in `~/tools/playwright`: a three-line script launched Chromium (159.0.8154.6) and closed it.
3. `~/repos/book-test` holds `the-chord-manual-4.3.0.pdf` and `companion/`.
4. `pdftotext -v` → 22.12.0; `pdftoppm -v` → 22.12.0.

Run conventions (logged once):

- Project folder: `~/repos/relighting` (the book says "anywhere you keep your own work").
- **Interactive-session substitution:** `sharpee play .` is fed its commands on standard input, one to a line, ending with `/quit`. Used for every play session in this run.
- Where chapters 1–3 quote compiler errors or story output from variants of the story that the book says to read rather than build, I reproduced them in a scratch folder outside the project (`~/repos/work/scratch`), changing only what the chapter's sentence names. The project story was never touched for these.

---

## Preface and "How to read this book"

STATUS: PASS-WITH-ISSUES

- (Observation, not an issue.) 0.7's sample output block shows `> take lamp` / `You take it.` while 1.7 says the story answers "Taken." Both turn out to be true of the story at different points: "Taken." until chapter 22, "You take it." after chapter 22's override.
- **Location:** 0.8 "Build and try it", and chapter 4 opening. **Book says:** the editor is called "Chord Ava" ("Chord Ava, the editor made for Chord, does the same work from one window"). **Ambiguity:** my brief calls the editor "Chord Writer"; the book uses "Chord Ava" throughout and mentions "Chord Writer" only in chapter 40 as "its earlier name". I read them as the same thing. No Ava steps are printed (accepted by design) — but note chapter 4 says "This book gives both wherever a step is something you do", which this edition does not do.

## Chapter 1 — The shape of a story file

STATUS: PASS

- Typed the listing on PDF page 25 by hand, joining each `↪` row to the row above as 0.7 instructs. Indentation taken from the rendered page (two spaces a level). No issues.
- Scratch reproduction of the two quoted errors (`lex.tab-indent` at 5:1, `parse.unterminated-block` "opened at line 31") matched the book word for word.

## Chapter 2 — The story header

STATUS: PASS

- Scratch reproduction: smallest-header opening, `about`, the prologue opening, `parse.header-inline-list`, `parse.story-title`, `parse.header-unknown-field` (genre), the `version:` replacement message, and the `meta` IR excerpt all matched the book. (Line numbers in the book's errors belong to example files the book does not print in full; wording matched.)

## Chapter 3 — The player and the start

STATUS: PASS

- Scratch reproduction: `examine me`, "As good-looking as ever.", the reordered opening, `analysis.opening-routine-repeated` (37:3), `parse.opening-statement` (37:3), `analysis.start-block-missing` (4:1), `analysis.player-target-not-playable`, the unplaced-player load error, and the `isPlayable` IR excerpt all matched.

## Chapter 4 — Build, play, read an error

STATUS: PASS

- `npm install -g @sharpee/devkit` ended with the install-script warning the book predicts (esbuild). `sharpee --version` matched.
- 4.3 gate-clean line, 4.4 opening and the five commands, 4.5 two diagnostics (32:3 and 25:3), 4.6 `Loge` guess (26:13), 4.7 warning (16:8), 4.8 both folder errors, and the Under the Hood `compose -o` output all matched the book word for word. Each breakage was put back as instructed and the story re-checked gate-clean.
- Side effect, as instructed by the box: `relighting.ir.json` now sits in the project folder.

## Chapter 5 — Rooms and exits

STATUS: PASS

- Copied `chapter-05/relighting.story` over my own; gate-clean. Walked all eight rooms; the first-visit text, the `look`, "The Porter's Lodge" heading, the walk to the roof and `east` → "You can't go that way." all matched.
- Scratch: `analysis.missing-kind-noun`, `analysis.duplicate-exit` (12:3, "line 8"), the one-way `down` reply, and `Cloyster` (32:39) matched word for word.

## Chapter 6 — Things

STATUS: PASS

- Copied `chapter-06`; gate-clean. "You can see a kettle, a hand lamp, and Hobb here.", `examine lamp`, `take lamp` ("Taken."), `take chair`, `examine kettles`, `take hobb`, `examine arch/motto/arches`, `inventory`, the spectacles sequence, and the drop/look in the Gate Court all matched.
- Scratch: `singular-plural-missing` (114:8), `singular-plural-unsafe-ending`, `backdrop-not-scenery` (138:3), "a Hobb", and `hide behind curtain` matched.

## Chapter 7 — Containers and supporters

STATUS: PASS

- Copied `chapter-07`; gate-clean. Every printed block reproduced (desk/grimoire, crate/lens, "There's no room in the crate.", lantern, empty press, chair, `put kettle on chair`, the Lodge `look`). Scratch: bell jar and `unlisted` table behaved as described.

## Chapter 8 — Doors, locks and keys

STATUS: PASS

- Copied `chapter-08`; gate-clean. The whole 8.3 chain, the wrong key, and the 8.7 close/lock/east sequence matched. Scratch: `door-unconnected` (94:1), `starts-state-pairing` (95:31), and `opens when unlocked` ("…and it swings open.") matched.
- Not reproducible as written (not counted as a failure): 8.6's "Which do you mean: the key ring or the library key?" comes from "a draft of this chapter" the book does not print.

## Chapter 9 — What things can do: the trait words

STATUS: PASS

- Copied `chapter-09`; gate-clean. Coat, grimoire, seed cake, cup, bell rope, `read coat`, `eat coat` all matched. Scratch ("the other story"): hat/cap, trolley, tassel, wireless, and the bare-`readable` "The notice reads:" all matched.

## Chapter 10 — Light, dark and the other senses

STATUS: PASS

- Copied `chapter-10`; gate-clean. Dark Undercroft, grue line, lamp lighting/extinguishing, `light taper`, and the drop-lamp walk all matched. Scratch: `starts lit` pairing error (253:22) matched; the tin/cheese/clock/sock example in a one-room Den story matched ("You smell a cheese.", "You hear a clock.", "You hear faint sounds from inside the tin.").

## Chapter 11 — Regions

STATUS: PASS

- Copied `chapter-11`; gate-clean. Tower from both sides of the arch, the three stacks and "You can't go that way." matched. Did the instructed kettle-in-the-Grounds step in the project: error matched exactly (150:3); put it back, gate-clean, file identical to the companion's. Scratch: `room-two-regions` (38:3, "line 37") matched.

## Chapter 12 — Ways that are closed, hidden or strange

STATUS: PASS

- Copied `chapter-12`; gate-clean. Blocked stair, hearth, passage in the dark, "I don't understand that." in the Undercroft, and the lit-lamp passage matched. As 12.2 instructs, removed the `up is blocked` line, walked up, stepped east (death text and "[The story has ended. RESTART, RESTORE or UNDO]" matched), and restored the file from the companion copy; gate-clean. Scratch: `missing-phrase` (111:3) matched.
- Not reproduced: 12.3's Study/Vault/bookcase `while` exit — the book prints no output for it.

## Chapter 13 — States

STATUS: PASS

- Copied `chapter-13`; gate-clean. `read page` matched. Did the 13.4 experiment in the project (added `change the iron grille to lifted` to the start block, walked up to the Lantern Gallery — matched — then took the line out by re-copying; gate-clean). Under the Hood: `compose -o` wrote the IR; the grille's entry has `"states"` in written order with `"statesReversible": false` beside it, as described.
- Scratch (`probe.story`, sources not printed by the book, so I wrote the smallest story the sentence describes): `negated-state`, `undeclared-state`, `irreversible-state`, `unknown-value` (unlit), `shadow-state`, and the dial's two replies all matched in wording.

## Chapter 14 — Reacting to the player: on and after

STATUS: PASS

- Copied `chapter-14`; gate-clean. Kettle refusal, spark page, bell rope, grille (take/push/pull), spectacles to Hobb, Library `once` line (printed first visit only), and the cake all matched.
- Under the Hood: ran `sharpee test .` inside `companion/chapter-14` as told. It printed "Derived rule tests (ADR-356): 11 rule paths" and listed clauses as "kettle · on taking" etc., as the box says. Nothing in the companion folder was changed by the run.
- Scratch: `parse.react-refusal` and `analysis.duplicate-clause` (22:17, "at line 18") matched.

## Chapter 15 — What a clause can say and do

STATUS: PASS

- Copied `chapter-15`; gate-clean. `light lamp` refusal, cake refusal (and eating it in the Gate Court), candles, unbind page appearing, spark page first and second reading, lamp and Undercroft all matched.
- Under the Hood: `sharpee test .` in `companion/chapter-15` listed "hand lamp · on lighting · refused no-such-word" and "seed cake · on eating · refused cake-watched" as quoted.
- Scratch: `parse.must-negative` (col 19), `analysis.negated-requirement` (col 5), `analysis.it-removed` (col 17), and the in-place phrase all matched in wording.

## Chapter 16 — Conditions

STATUS: PASS

- Copied `chapter-16`; gate-clean. Did the walk in the order the chapter asks (third stack first, then the spark page). Both grimoire examinations, the blank hush page, and the hush page after the spark page matched. Under the Hood: `lantern-ready` in the IR is an `and` of two tests; `faded-page` has `"open": true`.

## Chapter 17 — Choosing between outcomes

STATUS: PASS

- Copied `chapter-17`; gate-clean. Rope cycling (four pulls), grille (four examinations), cistern by lamplight, spark page both readings all matched. Under the Hood: `sharpee test .` in `companion/chapter-17` listed "spark page · on reading · when legible / when learned", "iron grille · after examining · the third time", and the cistern's three arms as `◌ … SKIPPED subject-unreachable`, as described. Scratch: `refusal-misplaced` matched exactly (382:9).

## Chapter 18 — Counting, scoring and ending

STATUS: PASS

- Copied `chapter-18`; gate-clean. Fourth pull ("Your palms have begun to object."), `score` 5 of 25, rank-up on the candles, `score` 10 of 25 all matched.
- 18.6 done as written: folder `~/repos/relighting-endings` beside the project with a copy of the story, three lines added to the start block (lose ending matched), then `change the lens to sound` (win ending matched, including "You have risen to the rank of a Second-Year."); lines taken out again.
- Scratch: `rank-above-max` (20:5) and the vial matched.

## Chapter 19 — Time

STATUS: PASS

- Copied `chapter-19`; gate-clean. The 19.1 Undercroft block (strike + sweat on arrival, then thaw, toll and rank on `examine cistern`), the timer's creak/sway lines on `light lamp` / `east`, the tolling line after `wait`, both blue-flame examinations, `read mend page`, and `score` (15 out of 35, no bell line after it) all matched. Waiting from a fresh start: the "light has turned" line came on the 50th `wait` and the dusk ending on the 80th, as stated.
- Under the Hood: the IR lists timer `waking` with states creak/sway/strike and sequence `the day` with `"narration": "broadcast"`.
- Scratch: 19.6's two region clauses on the Grounds (phrases written from the text the chapter prints) gave the four-move walk exactly as printed.
- Not reproduced (no output printed by the book): the squib's `fuse` timer.

## Chapter 20 — Phrases

STATUS: PASS-WITH-ISSUES

- Copied `chapter-20`; gate-clean; `story-version: 0.4.0`. The three `no-such-word` variants in order, Hobb's three sayings on three entries to the Lodge, the verbatim motto (relative indentation 4/1/0 kept), the Bell Stair description with the grille sentence, `examine bell` with a count, and the "hands over his ears" Lodge after the bell starts all matched (bell/timer lines vary by turn, accepted).
- **Ambiguity (logged, did not block).** Location: 20.7 "Build and try it", and the earlier hand-change lists it builds on (11.7 "This book places the regions at the top of the file, after the header"; 16.8 "add the two `define condition` lines near the top of the file, after the header"; chapter 2 "Every story begins by saying what it is"). **Book says:** top-level definitions go near the top "after the header". **What I saw:** in the copied `chapter-20/relighting.story` the `story` block begins at line 77; the three `define condition` lines, the four `define phrase` blocks, both counters, the timer, the sequence and the chapters all stand *before* it. The file is gate-clean, so both orders evidently work, but a reader making the changes by hand as the lists direct ends with a differently ordered file from the one the book calls "the book's", and line numbers in later quoted errors would not match theirs.

## Chapter 21 — A thing's own words

STATUS: PASS

- Copied `chapter-21`; gate-clean. Lamp unlit/lit detail (with creak then sway lines exactly as printed when the lamp is lit the turn after reading), candles before/after, Hobb's `present` sentence in the Lodge, and the cracked lens all matched. Scratch: `the candles are lit` gave the two errors quoted, both at 404:35. Under the Hood: IR has `hobb.present`, `hand-lamp.detail`, `candles.detail`, `candles.detail.2`.
- Not reproduced (no output printed): the cat's `disappeared` phrase.

## Chapter 22 — Changing the standard messages

STATUS: PASS

- `sharpee messages` printed two lines: "Message catalog: 885 overridable messages (en-US)" and one long line of data; the four entries the chapter quotes (`taking-taken`, `going-too-dark`, `lighting-lit`, `taking-taken-from`) are there word for word.
- Copied `chapter-22`; gate-clean. New dark-entry message, "It is dark, and the dark here is old…" on `look`, the three `wait` variants in order, "You take it.", and the grille/kettle phrasebook entries before and after the spark page all matched. Scratch: `unknown-message-alias` matched in wording. IR has `messageOverrides` and `phrasebooks`.
- Not reproduced (no output printed): `import "books"`.

## Chapter 23 — New verbs

STATUS: PASS

- Copied `chapter-23`; gate-clean. `spark` with no target, `hush bell` in the Library ("You can't see any bell here."), `mend lamp` before its page, `spark lamp` / `spark grimoire` after the page (with creak and sway lines as printed), `gnusto`, and the four `remember`/`recall` commands all matched.
- Scratch (`probe.story`): `scrawl hello there world`, `shout` before/after, the `{capitalize the target}` miss, `repeats-standard-grammar` (poke), `story-action-on-clause` (thumping/drum) and `slot-identity-test` all matched in wording.

## Chapter 24 — New kinds of thing

STATUS: PASS

- Copied `chapter-24`; gate-clean. Played the whole game to the win as 24.10 directs. Every printed block reproduced: both `spark lamp` replies (creak, sway), `light lamp` refusal (strike), `spark candles` with rank line, `unbind grille` while tolling, `hush bell`, `unbind grille` with "rank of a Journeyman" (score reached 30 on the grille, as the chapter says for this order), `mend spectacles`, `mend lens`, `examine lens`, empty-Lantern refusal, and the win with "rank of a Lamplighter". Played again leaving the lens cracked: the losing text matched chapter 18's.
- Under the Hood: the IR's trait clauses carry `"routing": "capability"`.
- Not reproduced (no output printed; "another story"): the `burner` trait with data fields.

## Chapter 25 — Bending the standard grammar

STATUS: PASS

- Before copying, in the chapter-24 story: `sit on chair` → "I don't understand that." as 25.2 says.
- Copied `relighting.story` and `synonyms.chord` from `chapter-25`; gate-clean. `sit on chair` / `exit`, `light lamp` before the page, `light lamp` after it, `light lamp with taper`, `quiet bell`, `fix spectacles` (carried the Journeyman line, as 25.7 says for this order), `repair lens`, and the win via `light lantern` all matched.
- Scratch: `unmatched-removal-pattern` matched exactly (192:1). IR: `grammarRemovals` has 1 entry (lighting), `grammarExtensions` 4 (sparking, mending, hushing, entering).

## Chapter 26 — People who act

STATUS: PASS

- Copied `chapter-26`; gate-clean; `story-version: 0.5.0`. Followed 26.5's walk literally. Reproduced: Hobb closing the press twice, Tamsin in the Refectory (`examine tamsin`, own-business line, sorting, "leaves to the west"), the wisp arriving on `light lamp` and "The wisp follows you.", "Tamsin Vey enters from the east." on the wait after the bell begins, and — after two more waits and `north` — the three Bell Stair turns exactly as printed. `talk to hobb` → "Hobb doesn't respond."
- Scratch (two-room story assembled from the fragments the chapter prints; phrase texts taken from the printed output): Sam's `ey` pronouns, the watchman "leaves to the north", Nell's three `look` turns, and `act-player-actor` all matched.

## Chapter 27 — Asking and telling

STATUS: PASS

- Copied `chapter-27`; gate-clean. Greeting, `goodbye`, return greeting, "Hobb doesn't respond." while a conversation is open, every row of Hobb's table (dimming, tamsin, kettle, gnusto by `ask` and `tell`, lantern; `lanterns` unanswered), the pre-bell refusal about the bell, the unknown-topic override, `ask hobb for the kettle`, "Tamsin Vey doesn't respond.", both grimoire consultations, and — with the bell tolling — the bell row, "Hobb gives the hush page to Ansel.", `read hush page`, and the second asking with nothing given, all matched. (Which of the three manner beats precedes an answer varies, as the chapter says.)
- Scratch: the load error for a missing character model, `duplicate-topic` and `topic-entity-collision` matched in wording.

## Chapter 28 — Conversations with a shape

STATUS: PASS

- Copied `chapter-28`; gate-clean. Played the bargain three ways as 28.7 asks. Reproduced: first beat; leaving for "the porter" with the parting line; resuming on "the stair"; the price; `say maybe`; `yes` with the hand-over and conclusion; "We have dealt…". Second game: a silent `wait` produced the price beat; `no` with the conclusion; the concluded thread giving the stock answer; the way back through `ask tamsin about the price` and `agreed`. Third game: "A price for what?" with Tamsin's rounds step on the same turn and her walking out on the next. Brass asked once/again/many, the `brackets` deflection, and the silence line on the second quiet turn. Hobb's "last night" before and after the Dimming. All matched.

## Chapter 29 — Inner lives

STATUS: PASS

- Copied `chapter-29`; gate-clean. Before the spark page: Dimming, the "small print" refusal, giving the spectacles unmended, the return greeting, and "last night" answered; Tamsin on magic before and after the bargain. In a second game with the bell tolling: the rattled beat, the hush page handed over, and — as 29.5 predicts — the first answer after giving the spectacles came with no sentence of manner and the hand was back over the ear from the next. All matched.
- Scratch: Nell and Tom gave `You hear: "Nell mentions something to Tom."` on the first `wait`.

## Chapter 30 — Principles

STATUS: PASS

- Copied `chapter-30`; gate-clean. Dimming, "last night" withheld with the stock line, the spectacles row, the gift, and "last night" told all matched. Scratch: Cy (both duties) evaded with `Cy says, "I don't know anything about that."` as printed.
- Not reproduced (no output printed): the other six rows of 30.5's table.

## Chapter 31 — More than one protagonist

STATUS: PASS

- Copied `chapter-31`; gate-clean. Read the spark page, then `light lamp`, `wait`, `wait`, and `light lamp with taper` as the fourth turn. The hand-over text, Hobb's `look` (Lodge without the doorway sentence, "You can see a kettle here."), empty inventory ("You aren't carrying anything." — one of the three stated variants), `north` blocked, `take kettle`, `examine newspapers` with both passages, and Ansel's `look` in the Library with the wisp all matched.
- Did not try the walking-on-the-fourth-turn muddle; the book states it and Appendix H is reference.

## Chapter 32 — Machines

STATUS: PASS

- Copied `chapter-32`; gate-clean; `story-version: 0.6.0`. Played the winning walk (bargain with Tamsin, Hobb's scene, thaw, mend, hush, unbind) keeping chapter 31's caution. On the roof: `turn crank` (leaves part), `turn crank` with the seat empty (only the platform's line), `push crank` (pawl), `turn crank`, lens seated, `spark lantern` refused by the shutters, `turn crank` (pawl, then shutters fold back), win. Every printed reply matched; the shutter's two detail sentences read as written.

## Chapter 33 — Vehicles

STATUS: PASS

- Copied `chapter-33`; gate-clean. Did what 33.7 asks: with the lens in hand the stair gave the grille's phrase until the grille was lifted and the "wide as a cartwheel" phrase after; the lens given to the hoist before the grille was lifted went to the Library, and after it to the Lantern Gallery. Printed blocks reproduced: `put lens in hoist` / "The book hoist pulls away.", the Undercroft `look`, the Gallery `look` with the hoist and lens, `put lens in lantern` (first taking, hoist pulls away), and riding (`enter hoist`, `look` showing "In the book hoist you see Ansel."). The walk still wins.
- Scratch (three-room story built from the chapter's blocks): tram ("The tram arrives at the Shed." on the wait after `pull lever`), balloon (`look` shows "balloon / A balloon.", arrival at the Mill), cart ("You get onto the cart.", "You steer the cart north.", "The cart arrives at the Shed.", later "The cart comes to a stop."), and barge ("You board the barge." / Deck) all matched.

## Chapter 34 — Open water and open ground

STATUS: PASS

- Copied `chapter-34`; gate-clean. Won as far as the roof (the Lantern now prints its new passage and the game goes on; score 45 of 50), went down through the water gate (shut before the Hall is awake, open after), and typed the water commands in the order printed: `enter skiff`, `steer east`, `wait`, `make sail`, `look`, `wait`, `wait`, `look`, `wait`, `spark beacon`. Both Mere views (bands and bearings), the "rock comes up out of the dusk" line, "The skiff arrives at the Beacon Isle.", and the win with the Lamplighter rank all matched.
- Not reproduced (no output printed, or "another story" without one): the raft, the drifting bottle, the compiler's refusal without `use expanses`.

## Chapter 35 — The opt-in systems

STATUS: PASS

- No companion folder, as the chapter says. Made `~/repos/cellar` and `~/repos/yard` beside the project and typed each example by hand (two spaces a level). Both gate-clean.
- Cellar, three plays: the first went blow for blow as the book's ("You land a solid blow on the rat, dealing 1 damage!", "Taken.", "You have slain the rat!"); the others showed "You swing at the rat but miss!" — rolled afresh each play, as stated.
- Yard: "You could eat." on the 2nd wait, "You are hungry now, and thinking about the loaf." on the 4th, "You have starved to death." and the end-of-story line on the 9th. Matched.

## Chapter 36 — Sound, music and pictures

STATUS: PASS

- Copied `relighting.story` and the `assets` folder from `chapter-36` (assets: `audio/catch.mp3`, `audio/lapping.mp3`, `audio/toll.mp3`, `img/lantern-lit.png`); gate-clean.
- `light lamp` ended with "The wick takes with a small dry sound, like a page turned." The hand-over turn ended with the wisp's "small blue light goes flat and dim" sentence. Waiting on as Ansel in the Library gave "Somewhere in the Hall, iron complains about iron." on the fourth turn after the bell began (Hobb's turn counted), as 36.5 says. Walking from the Cloister into the Bell Stair on that turn gave the printed block ending "Tamsin Vey pushes the iron grille." / "Iron shrieks on iron, close by, and stops."; waiting in the Cloister instead printed the "shrieks" line by itself.
- Scratch: the gramophone's two lines in a terminal and `analysis.play-sound-client-has` matched.


## Chapter 37 — The browser page

STATUS: PASS

- Copied `relighting.story`, `relighting.config.json` and the `browser` folder from `chapter-37` (nothing else); gate-clean; `story-version: 0.7.0`. `sharpee build relighting.story` printed the book's block line for line, without the "Minted the story's ifid" line, as 37.9 says. The build folder holds what 37.2 lists.
- `npx serve dist/web/relighting` installed `serve` without asking ("npm warn exec The following package was not found and will be installed: serve@14.2.8") because my run has no keyboard attached to answer; it then served at `http://localhost:3000`. Not counted as an issue.
- Playwright (run from `~/tools/playwright`, Chromium): the page opened on the prologue and title in the paper theme; Settings → Theme listed "Classic", "Paper", "Modern Dark"; "Morning" stood in bold over the first room; `read spark page` in the Library printed "Afternoon" (bold) / "The Hall has noticed you." (italic block) above "(first taking the spark page)"; the side column was hidden until then and afterwards held the panel `channel-panel-workings` reading "workings / spark: wakes a flame", its title in small capitals from `relighting.css`. Chose Modern Dark and reloaded: the page came back in Modern Dark, the browser's storage held `relighting-theme` (with `relighting-save-autosave` and `relighting-saves-index` beside it), the transcript ended "[Session restored]", the status line read "LIBRARY", and the panel still had its one line.
- Recordings and picture (a second, whole play in the page): `audio/catch.mp3` was fetched on `light lamp`, `audio/toll.mp3` when the bell began, `audio/lapping.mp3` on `enter skiff`, and `img/lantern-lit.png` (960×600, loaded complete) appeared in `sharpee-media` on `spark lantern`. No failed request and no page error. The panel then held four lines in the order I had read the pages (my walk reads mend before hush, so: spark, unbind, mend, hush — the book's rule, with its own order differing only because its reader read hush first).
- Under the Hood: `dist/relighting.ir.json` has a top-level `channels` list with `workings` (name, mode, gate, return) and a short `main` entry with a name and a family only. Matched.
- Scratch copy: `client: terminal` and `themes: parchment, modern-dark` gave the two quoted errors word for word.

## Chapter 38 — Test trees

STATUS: PASS

- Story left as chapter 37's. Made `relighting.tests` by hand: the manifest and `mainline.json` with three skip cards (keys alphabetical, two spaces a level, one final newline). `sharpee test . --json --capture-output > records.txt` wrote one record to a line; the `take lamp` record matched the book's field for field (`"actualOutput":"You take it."`, `"turn":1`, the `[SKIP]` result), and the derived-test report still printed in the terminal.
- Replaced `mainline.json` with the whole printed file: "✓ main line / 3 cards passing, 4 assertions passing", exit 0. With `"contains": ["Taken."]` on the `take lamp` card: the printed failure block word for word, exit 1. A copy laid out with four spaces gave the "not in canonical form" message naming `mainline.json`.
- Added `onward01.json` and `thecake1.json` together: "2 line(s)", "✓ main line", "✓ eat cake", "6 cards passing, 9 assertions passing", "5 commands (5 authored + 0 replayed), 1 restored at a fork". Matched.
- Broke `cake-watched` as told ("You decide against it."): "✗ eat cake — eat cake: Output does not contain "You find you cannot."" with the story's sentence beneath, exit 1. Put the sentence back (file again identical to the chapter-37 story): passing, exit 0.
- Replaced my `relighting.tests` with the one from `chapter-38` (only that folder taken). Full tree: the seven lines by the printed names, "182 cards passing, 275 assertions passing", "181 commands (181 authored + 0 replayed), 6 restored at a fork"; "Rule paths exercised: 53 / 134" with 81 lines not exercised; "Endings reached: 2 / 3", night-falls at `relighting.story:314`; "Rooms entered: 13 / 13". Lens header, the seven "not reached" lines, "phrases examined 346", "Not answered 147, Described 26, Singular/plural 1", the mistaken "hobbs" finding, the whole Gate Court section and the closing three lines all matched (walk time 0.6s for the book's 0.5s, which the book says will vary).
- `examine flagstones` in the Gate Court: "You can't see any such thing." `sharpee lens examinable .` printed the same report with "120s" and a seed of its own in the first line; `--seed 42` named seed 42.
- Not tried, as the book states it: recording from the command line.

## Chapter 39 — Claims

STATUS: PASS

- Worked in the project as 39.11 says (chapter-37 story, full tree). `sharpee claim winning1` listed the seven lines by segment id and first command as printed. `sharpee claim thelodge --at 82` printed the header, the ten facts shown, twenty-three more, and the "Lock one with:" line. `--propose` printed the report as far as the needs and then "Proposed block (not written):", and wrote nothing.
- Locked `the iron grille is lifted` as "the ward on the stair can be lifted": the report, the three "Written:" lines and "Pinned … on card b7wicd1b." matched; `relighting.claims.chord`, the manifest's `claims` key and the card's `locks` key were as printed. `sharpee test .`: "claims: 1 of 1 held (seed 42)", "0 walks", HELD and lock lines as printed.
- Added "the story can be won" by hand (one blank line above, before `end claims`) and the `locks` key on card `bjhmo3xt`: "claims: 2 of 2 held", both HELD lines and both locks as printed.
- Added the second cake claim: "3 of 3 held", "1 walk", "17 states, 20 commands, stopped: all-claims-settled", witness "take seed cake / north / eat seed cake" — the block under 39.11 word for word. With `needs rooms: the Lodge` alone: "2 of 3 held, 1 unproven", "161 states, 239 commands, stopped: max-depth-reached". Gate Court put back.
- Broke the ward trait (`change it to lifted` removed): the `unbind grille` failure as printed, "35 cards failing", exit 1; claims "1 of 3 held, 2 unproven", "3 walks", both locks "NOT held there" ("the iron grille is standing" / "the story has not ended"), the two long walks "stopped: max-seconds". The run took 4m02s, as the chapter warns. Line put back; file identical to the chapter-37 story again; report back to 3 of 3.
- `--verbose` printed "Claims budget per walk: 120s, 500000 states, depth 80".
- Scratch copy of the project: both cake claims together gave the "3 of 4 held, 1 unproven / 2 walks" block of 39.8 word for word; a missing blank line gave the canonical-form refusal naming `relighting.claims.chord:17 · claim the story can be won`; `raised` for `lifted` gave the `claims.state-unknown` refusal word for word.
- Not tried, as the book states them: `sharpee claim` at turn 138 (the Mere), `put` on a `needs verbs` line. Not run: the hush-bell lock "pinned one card too early" (the book gives no step for it), the shared-needs layout of 39.9 (no output printed), and 39.6's one-claim figures (39.11 has the reader break the story with three claims).

## Chapter 40 — Publishing

STATUS: PASS

- No copy step in this chapter's "Build and try it" (the companion folder is only mentioned as holding the published story), so I edited my own copy: `story-version: 1.0.0`, and `publish-source: yes` on the next header line (the book says its place does not matter). Gate-clean. `sharpee test .`: all seven lines pass, "claims: 3 of 3 held (seed 42)".
- `sharpee publish relighting.story` printed the book's block line for line (same IFID `C24E29F8-C36B-4F55-9FE9-B6D75AE7133D`, "Output: dist/relighting.zip (0.8 MB)", no `game.js.map` line). The zip holds the fourteen files listed, `index.html` at the top; no test tree, claims file, source map or `index-testing.html`.
- `unzip dist/relighting.zip -d ../relighting-published`, then `npx serve .` from inside it (served at `http://localhost:3000`). Playwright: the page opened with "The Relighting / Story v1.0.0 / Thirty years after … / By The Sharpee Project" in that order; played from the Lodge to the Beacon Isle and won (score 50, Lamplighter, "[The story has ended. RESTART, RESTORE or UNDO]"). `audio/catch.mp3`, `audio/toll.mp3`, `audio/lapping.mp3` and `img/lantern-lit.png` (960×600) all loaded; no failed request, no page error; the workings panel held its four lines.
- The terminal opening prints the version as the last of its four lines, as 40.2 says. `sharpee ifid generate` printed one identifier of the printed shape.
- Scratch copy without the config file and the header's `ifid:` line: `sharpee publish` gave the "has no identity" refusal word for word.
- Not run (no step or output given): `--out`, `--no-menu`.

## Appendices

Not executed (reference only, as briefed).

## Observations outside the book's printed output (not issues)

- From chapter 22 on, an inventory of several things reads "a wax taper, library key, hand lamp, spark page": only the first item carries an article. The book never prints a multi-item inventory, so there is nothing to compare it with.
- The winning turn `spark beacon` ends, from chapter 36 on, with "The wick takes with a small dry sound, like a page turned." after the rank line. The book's printed win (chapter 34) predates the sound and chapter 36 says every wick now catches audibly, so this follows from the text; no later chapter reprints the turn.
- Where a tool refuses a file outright (tree file not in canonical form, claims file refused, `publish` with no identity, `claim` with an unknown line) the command exits with 2. The book speaks only of 0 and 1 for `sharpee test` on passing and failing runs, which held.

## Totals

- Chapters executed: 40, plus the Preface / "How to read this book".
- PASS: 39 (chapters 1–19, 21–40)
- PASS-WITH-ISSUES: 1 chapter (chapter 20), plus the Preface / "How to read this book" entry
- BLOCKED: 0
- DEVIATION entries: 0
