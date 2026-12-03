# Execution log — The Chord Manual acceptance run

`sharpee --version`:

    Sharpee 5.8.0 · Chord 4.3.0

Title page version line:

    Chord 4.3.0, Sharpee 5.8.0

## Setup

1. `npm config get prefix` → `/home/node/.local` (under home). OK.
2. Playwright in `~/tools/playwright`: three-line script launched Chromium (159.0.8154.6) and closed it. OK.
3. `~/repos/book-test` holds `the-chord-manual-4.3.0.pdf` and `companion/`. OK.
4. `pdftotext -v` → 22.12.0; `pdftoppm -v` → 22.12.0. OK.

Project folder: `~/relighting`. Node v22.23.2.

Note on method (logged once): `sharpee play .` waits at a prompt and I cannot hold an interactive session, so every play in this run sends the commands on standard input, one per line, ending with `/quit`.

Note (not a defect of any step): "How to read this book" §0.8 and chapter 4's introduction name the editor **"Chord Ava"**. My brief calls it "Chord Writer". No Chord Ava/Writer steps are printed in the chapters I ran and every step was done with the `sharpee` command.

---

## Preface / How to read this book

STATUS: PASS (read only; nothing to execute)

## Chapter 1 — The shape of a story file

STATUS: PASS

- Typed the listing into `~/relighting/relighting.story` by hand (two-space indents, `↪` rows joined with one space, as §0.7 says).
- The two quoted errors (§1.2 `lex.tab-indent` at 5:1, §1.3 `parse.unterminated-block` at 31:1) were reproduced once chapter 4 had installed the command; both matched word for word, including line numbers.

## Chapter 2 — The story header

STATUS: PASS

- §2.2 says "You will not build anything in this chapter", so the smallest-header opening (§2.2) and the errors of §2.1/§2.6 were not built. `about` (§2.3) and the opening (§2.4) were reproduced in chapter 4 and match exactly.
- Observation (Under the Hood, §2.5): the box shows the `meta` of the *smallest* header; the full story's `meta.fields` also has `id`, `storyVersion` etc., consistent with the box's own statement. No issue.

## Chapter 3 — The player and the start

STATUS: PASS

- Reproduced after install: §3.1 `examine me`; §3.4 opening; §3.4 opening block in default order (no change) and banner-first order (output matches); §3.4 `analysis.opening-routine-repeated` and `parse.opening-statement` (both at 37:3, matching); §3.5 `analysis.start-block-missing` (4:1), `analysis.player-target-not-playable` (31:3), and the play-time "is not placed in the world" error. All word for word. Story restored after each.

## Chapter 4 — Build, play, read an error

STATUS: PASS

- §4.1 `npm install -g @sharpee/devkit`: ended with the install-script warning the book predicts (`esbuild@0.27.7 (postinstall: node install.js)`). `sharpee --version` → `Sharpee 5.8.0 · Chord 4.3.0`.
- §4.3 gate-clean line, §4.4 play session (all five commands), §4.5 `playble` (two diagnostics, 32:3 and 25:3), §4.6 `Loge` (26:13), §4.7 warning (16:8), §4.8 both folder mistakes, and the Under the Hood `sharpee compose relighting.story -o relighting.ir.json` all match the book word for word. Story restored and gate-clean at the end.

---

# Part II

## Chapter 5 — Rooms and exits

STATUS: PASS

- Copied `chapter-05/relighting.story`; gate-clean; `story-version: 0.2.0`. Walked all eight rooms. §5.6 first-visit / `look`, §5.7 "The Porter's Lodge" heading, §5.8 Bell Stair, Lantern Gallery, `east` → "You can't go that way." all match. The `Cloyster` error reproduces at 32:39 exactly as printed.

## Chapter 6 — Things

STATUS: PASS

- Every block of §6.1–§6.8 reproduced word for word (listing line, `examine lamp`, `take chair`, `examine kettles`, `take hobb`, `examine arch/motto/arches`, `inventory`, the spectacles sequence, `drop lamp` / `look` in the Gate Court). The "other story" examples (shelf, curtain) are not part of The Relighting and were not built.

## Chapter 7 — Containers and supporters

STATUS: PASS

- All Relighting output in §7.1–§7.7 reproduced word for word. The bell jar / table examples are from "another story" and were not built.

## Chapter 8 — Doors, locks and keys

STATUS: PASS

- §8.3 and §8.7 sequences reproduced word for word. §8.4 (`opens when unlocked`) is a line "The Relighting leaves out"; not added.

## Chapter 9 — What things can do: the trait words

STATUS: PASS

- §9.1 inventory / coat, §9.2 examine and read grimoire (`read margin` works too), §9.3 cake twice, §9.4 rope, §9.5 cup, §9.9 `read coat` / `eat coat` all match. Hat/cap, trolley, tassel and wireless are from "the other story"; not built.

## Chapter 10 — Light, dark and the other senses

STATUS: PASS

- §10.1, §10.2 and §10.6 output reproduced word for word. The tin/cheese/clock example is from another story; not built.

## Chapter 11 — Regions

STATUS: PASS

- Tower from both sides of the arch, the stacks to the end and back, and the kettle-in-the-Grounds error (150:3) all match; kettle restored, gate-clean.

## Chapter 12 — Ways that are closed, hidden or strange

STATUS: PASS

- §12.1 `up`, §12.4 hearth / `squeeze behind hearth` (dark) / same command in the Undercroft ("I don't understand that."), §12.5 with the lit lamp all match. §12.2: took out the `up is blocked` line, walked up, stepped east: death text and `[The story has ended. RESTART, RESTORE or UNDO]` match; line put back, gate-clean.
- Ambiguity resolved (§12.2): "take out the `up is blocked` line for a moment" does not say whether to check in between; I deleted line 111, ran `--check` (gate-clean), played, restored.

---

# Part III

## Chapter 13 — States

STATUS: PASS

- Copied chapter-13 story (`story-version: 0.3.0`), gate-clean. §13.8 `read page` matches. §13.4 experiment: added `change the iron grille to lifted` to the start block, gate-clean, `up` from the Bell Stair reaches the Lantern Gallery with the quoted text; line removed, gate-clean. Under the Hood compose to IR: the grille's entry has `states: ['standing','lifted']` and `statesReversible: false`, as described.
- Ambiguity resolved (§13.4): the experiment is described before "Build and try it" but says to do it after copying the chapter's story; done in that order.
- Sluice, dial and the `probe.story` errors are from other stories; not built.

## Chapter 14 — Reacting to the player: on and after

STATUS: PASS

- All Relighting output of §14.1–§14.9 reproduced word for word (kettle, spark page, rope, grille push/pull, spectacles to Hobb, Library first entry, cake).
- Under the Hood: `sharpee test .` run inside `companion/chapter-14` printed a "Derived rule tests (ADR-356): 11 rule paths" list with lines such as `✓ kettle · on taking`, as the box says.

## Chapter 15 — What a clause can say and do

STATUS: PASS

- §15.1 lamp refusal, §15.2 cake refusal (and eating it in the Gate Court), §15.4 candles and `look`, §15.5 reading the page twice, §15.7 lit lamp into the Undercroft all match word for word.
- Under the Hood: `sharpee test .` inside `companion/chapter-15` lists `✓ hand lamp · on lighting · refused no-such-word` and `✓ seed cake · on eating · refused cake-watched`, as quoted.

## Chapter 16 — Conditions

STATUS: PASS

- Hush page before and after the spark page, and both grimoire examinations, match word for word. Under the Hood: IR `conditions` holds `lantern-ready` as an `and` of two predicates and `faded-page` with `"open": true`.

## Chapter 17 — Choosing between outcomes

STATUS: PASS

- Cistern (frozen), four pulls of the rope, four examinations of the grille all match. Under the Hood `sharpee test .` in `companion/chapter-17` shows `spark page · on reading · when legible`, `… when learned`, `iron grille · after examining · the third time`, and the cistern's three arms as `◌ … SKIPPED subject-unreachable`, as the box says.

## Chapter 18 — Counting, scoring and ending

STATUS: PASS

- `score` 5/25 Latecomer after the page; candles raise the rank to Second-Year; `score` 10 out of 25; fourth pull prints "Your palms have begun to object." before the cycling line — all as printed.
- §18.6: made `~/relighting-endings` beside the project with a copy of the story and the four start-block lines; gate-clean; `put lens in lantern` / `light lantern` gives the cracked-lens ending word for word. Added `change the lens to sound` as the last line: winning text, "You have risen to the rank of a Second-Year.", ended line — all as printed.
- The vial (§18.7) and the Journeyman rank error (§18.4) are illustrations; not built.

## Chapter 19 — Time

STATUS: PASS

- §19.1 Undercroft sequence (strike + sweat, then thawing text, break-up, "The tower bell tolls.", rank line), §19.2 timer lines after `light lamp` and `east`, §19.5 blue flame in the morning and afterwards, §19.8 `score` → "15 out of 35 … Second-Year" with no bell line, all match.
- §19.4: the turn-50 warning came on the 50th turn-taking command and the dusk ending on the 80th, with the quoted text. In my run the spark page had been read, so the turn-50 reply carried one extra bell line after the warning ("The bell tolls. You have stopped counting."), which §19.2 says to expect; the book's block shows none. Not a defect (accepted variation 6).
- §19.6 region clauses: "The Relighting uses neither clause"; not built.

---

# Part IV

## Chapter 20 — Phrases

STATUS: PASS

- `story-version: 0.4.0`. Three `light lamp` refusals cycle as printed; gate motto prints on three lines with the relative indentation shown (4 / 1 / 0); Hobb's three sayings come in order on three entries to the Lodge; with the bell tolling the Lodge prints "Hobb has his hands over his ears…" then a bell line; `examine bell` prints "By your count that makes 2, and it is not tired." (the number depends on the turn; the book shows 3).

## Chapter 21 — A thing's own words

STATUS: PASS

- Lamp unlit/lit, candles before and after lighting, the Lodge with Hobb's `present` sentence, `examine lens` in the Undercroft all match. The `the candles are lit` break gives the two diagnostics at 404:35 word for word; restored, gate-clean.

## Chapter 22 — Changing the standard messages

STATUS: PASS

- `sharpee messages` prints `Message catalog: 885 overridable messages (en-US)` and then one long line; the four quoted entries (`taking-taken`, `going-too-dark`, `lighting-lit`, `taking-taken-from`) are in it exactly as printed.
- Dark-entry override, `look` in the dark, three waits (and the cycle restarting), `take lamp` → "You take it.", grille and kettle before and after the page all match.

## Chapter 23 — New verbs

STATUS: PASS

- `spark` alone, `mend lamp` before the page, `hush bell` in the Library ("You can't see any bell here."), `spark lamp` / `spark grimoire` after the page, `gnusto` (all three patterns), the four `remember`/`recall` lines, all match. `shout` is "not used by The Relighting" and gives "I don't understand that."

## Chapter 24 — New kinds of thing

STATUS: PASS

- Played to the win: every quoted block of §24.1–§24.10 matched (spark lamp twice, spark candles with bell and rank lines, `light lamp` refusal, empty Lantern refusal, `unbind grille` while tolling, `hush bell`, `unbind grille` with the Journeyman line, mend spectacles, mend lens, examine lens, final `spark lantern` with Lamplighter). Played again with the lens cracked: the losing text.
- The burner / brazier example (§24.8) is from another story; not built.

## Chapter 25 — Bending the standard grammar

STATUS: PASS

- Copied `relighting.story` and `synonyms.chord` from chapter-25. `sit on chair` / `exit`, `light lamp` before and after the page, `light lamp with taper`, `quiet bell`, `fix spectacles` (carrying the Journeyman line, as §25.7 says), `repair lens`, and the win with `light lantern` all match.

---

# Part V

## Chapter 26 — People who act

STATUS: PASS

- `story-version: 0.5.0`. Hobb closes the press after `take key` and after `open press`; Tamsin in the Refectory (`examine tamsin` with pronoun phrase and her sorting line, then "Tamsin Vey leaves to the west."); wisp arrives on the first `light lamp` and "The wisp follows you."; `> wait / You wait. / The tower bell tolls. / Tamsin Vey enters from the east.`; the Bell Stair block of §26.4.2 (thumb line, "Tamsin Vey pushes the iron grille.", pry-bar line); `talk to hobb` → "Hobb doesn't respond." All word for word.
- Ambiguity resolved (§26.5): "Wait two turns more and then go north" does not say from which turn. Counting three waits after "Tamsin Vey enters from the east." put me in the Bell Stair one turn late (the block opened with "Tamsin Vey pushes the iron grille."). Counting two waits *including* the turn she leaves north reproduces the book's block exactly. The sentence that follows ("Go sooner or later and the same lines come on other turns") covers this, so it is logged as an ambiguity, not a mismatch.
- Cat, watchman, Nell and Sam are from other stories; not built.

## Chapter 27 — Asking and telling

STATUS: PASS

- All of Hobb's rows (dimming, tamsin, lantern, gnusto via ask and tell, the kettle, the bell before and during the tolling, the weather, `ask hobb for the kettle`), greetings (first time, `goodbye`, on return), grimoire consult / look up, `talk to tamsin` → "Tamsin Vey doesn't respond.", "Hobb gives the hush page to Ansel.", and `read hush page` match. Manner beats rotate, as the chapter says, so the beat in front of an answer was often a different one of the three from the page's.

## Chapter 28 — Conversations with a shape

STATUS: PASS

- Thread (two beats, parting, resuming), `say maybe`, `yes` with hand-over and conclusion, a silent `wait` drawing the price, `no` with conclusion, the concluded thread's stock answer, the way back through "price" (`agreed`), "We have dealt…", brass asked once / again, `brackets` deflecting to brass, Hobb's "last night" before and after "dimming", the silence line after two waits, and "A price for what?" followed by Tamsin's rounds step — all word for word.

## Chapter 29 — Inner lives

STATUS: PASS

- Hobb refuses "last night" while wary; spectacles given; `talk to hobb`; "last night" answered; Tamsin on magic before and after the bargain; Hobb rattled under the bell (single beat, hush page handed over). All match (beats rotate as stated).
- Nell/Tom rumour example is from another story; not built.

## Chapter 30 — Principles

STATUS: PASS

- "last night" withheld with the stock line; `ask hobb about spectacles` matches the printed block exactly; after the spectacles are given, "last night" (and "night") are answered.

## Chapter 31 — More than one protagonist

STATUS: PASS

- Four turns after the page the role moves: "In the lodge, an old man…", "You are Hobb…", bell line. As Hobb: `look` (no doorway sentence, "You can see a kettle here."), `inventory` ("You aren't carrying anything at all." — one of the three stated variants), `north` → "Not with that going on…", `take kettle` → "You take it.", `examine newspapers` with both passages, then `look` in the Library as Ansel with the wisp. Hobb then gives the hush page when asked about the bell. All match.

---

# Part VI

## Chapter 32 — Machines

STATUS: PASS

- `story-version: 0.6.0`. Played the whole walk to the roof (bargain with Tamsin, Hobb's scene, hush page from Hobb, candles, thaw, hush, unbind, mend). On the roof: first `turn crank` (leaves part), second with empty seat (bare "You turn the shutter crank."), `push crank` (pawl), `spark lantern` with empty seat, lens seated, `spark lantern` → "The shutters are closed round it…", `turn crank` → pawl + "The crank runs free…", shutter detail in both states, win with Lamplighter. All word for word.

## Chapter 33 — Vehicles

STATUS: PASS

- `up` with the lens while the grille stands → grille phrase; lens in hoist before the grille is lifted → "The book hoist pulls away." and the hoist is in the Library with the lens; after `unbind grille`, `up` with the lens → "The lens is as wide as a cartwheel…"; lens in hoist → hoist on the roof; `look` in the Undercroft and the Lantern Gallery, `put lens in lantern` (with "(first taking the lens)" and "The book hoist pulls away."), `enter hoist` / `look` all match the printed blocks.
- Tram, balloon, cart and barge are from other stories; not built.

## Chapter 34 — Open water and open ground

STATUS: PASS

- Won as far as the roof (Lantern now prints its two paragraphs and does not end the story; score 45/50), through the water gate, `enter skiff`, `steer east`, `wait`, `make sail`, `look` (stair close by, isle on the horizon), two waits, `look` (isle in the distance, stair on the horizon, "The rock comes up out of the dusk…"), `wait` → "The skiff arrives at the Beacon Isle.", `spark beacon` → the printed ending with Lamplighter. All match; the `You wait…` sentences were other members of the cycle than the page's (accepted variation 6).

## Chapter 35 — The opt-in systems

STATUS: PASS

- Made `~/cellar` and `~/yard` beside the project and typed both stories from the page. Both gate-clean.
- Cellar: `attack rat` → "You land a solid blow on the rat, dealing 1 damage!", `take poker` → "Taken.", `attack rat with poker` → "You have slain the rat!" — as it happens, the same fight blow for blow as the page (the chapter says it need not be).
- Yard: "You could eat." after the 2nd wait, "You are hungry now…" after the 4th, "You have starved to death." and the ended line on the 9th. Matches.

---

# Part VII

## Chapter 36 — Sound, music and pictures

STATUS: PASS

- Copied `relighting.story` and `assets/` (audio/toll.mp3, lapping.mp3, catch.mp3; img/lantern-lit.png) from chapter-36. Gate-clean.
- `light lamp` ends with "The wick takes with a small dry sound, like a page turned." after the wisp and timer lines, as printed. The Hobb hand-over turn ends with the bell line and then "Somewhere in the Hall a small blue light goes flat and dim…". As Ansel in the Library, the third wait after the newspapers prints "Somewhere in the Hall, iron complains about iron." after the bell line. Walking Cloister → Bell Stair on the turn of the push reproduces the §36.5 block exactly ("Tamsin Vey pushes the iron grille." / "Iron shrieks on iron, close by, and stops."); waiting in the Cloister instead prints the `heard:` line after a wait, as the chapter says.
- The gramophone / curtains example (§36.8–§36.9) is from another story; not built.

## Chapter 37 — The page the player sees

STATUS: PASS

- Copied `relighting.story`, `relighting.config.json` and `browser/` from chapter-37 (`story-version: 0.7.0`). `--check` gate-clean. `sharpee build relighting.story` printed the block of §37.2 line for line, without the "Minted the story's ifid" line (as §37.9 says), with "Wired 2 theme(s): paper, modern-dark", "Copied relighting.css", "Copied assets/ (2 entries)", "Build complete! (game.js 2454.6 KB)".
- Substitution: ran `npx --yes serve dist/web/relighting` in the background (the `--yes` only answers npx's install prompt, which I cannot answer interactively). It printed `Accepting connections at http://localhost:3000`.
- Playwright (Chromium, from `~/tools/playwright`): page title "The Relighting"; opens in `data-theme="paper"`; Settings → Theme lists Classic, Paper, Modern Dark; "Morning" stands over the first room; `read spark page` prints "Afternoon" (computed font-weight 700) and "The Hall has noticed you." (italic) above "(first taking the spark page)"; the sidebar opens with `workings` / `spark: wakes a flame`. Chose Modern Dark, reloaded: theme still modern-dark, `localStorage` has `relighting-theme=modern-dark` beside `relighting-save-autosave` and `relighting-saves-index`, text ends `[Session restored]`, status line says Library, panel still has its one line.
- Played the walk on the page from the Lodge out onto the Mere (the chapter asks for nothing past the lit Lantern; the win on the page is checked in chapter 40): panel ends with the four lines in the printed order (spark, unbind, hush, mend); `#sharpee-media` shows `img/lantern-lit.png` once the Lantern is lit. Network: `audio/catch.mp3` 206, `audio/toll.mp3` 206, `audio/lapping.mp3` 206, `img/lantern-lit.png` 200. No console errors, no failed requests.
- Observation (not a failed step; chapter 37 quotes no browser opening): on the page the banner lines come in the order title / `Story v0.7.0` / description / `By The Sharpee Project`, where the terminal has title / description / authors / version. §37.2 says "The page opens on the story's title and prologue"; the page prints the prologue first, then the title, as the terminal does.

---

# Part VIII

## Chapter 38 — Test trees

STATUS: PASS-WITH-ISSUES

- Built `relighting.tests/` by hand (manifest, `mainline.json` with three skip cards, two-space indentation). `sharpee test . --json --capture-output > records.txt`: the `take lamp` record is the book's character for character apart from `elapsedMs` (`"seq":3 … "cardId":"card0002","actualOutput":"You take it.","turn":1,"assertionResults":[{"description":"[SKIP]","passed":true,"message":"Skipped"}]`); the derived-test report still printed in the terminal, as §38.4 says.
- Whole `mainline.json` of §38.5: "Test tree: relighting.tests/ (seed 42, 1 line(s))" / "✓ main line" / "3 cards passing, 4 assertions passing". With `onward01.json` and `thecake1.json`: the §38.7 block exactly ("6 cards passing, 9 assertions passing" / "5 commands (5 authored + 0 replayed), 1 restored at a fork").
- Break on purpose (`cake-watched` → "You decide against it."): exit 1, `✗ eat cake — eat cake: Output does not contain "You find you cannot."` followed by the story's sentence, "5 cards passing, 8 assertions passing, 1 card failing, 1 assertion failing". Sentence restored: passes again, exit 0.
- Replaced the folder with chapter-38's `relighting.tests`. Full run: the seven-line block of §38.9 exactly (182 cards, 275 assertions, "181 commands (181 authored + 0 replayed), 6 restored at a fork"), "Rule paths exercised: 53 / 134", "Not exercised (81):", "Endings reached: 2 / 3" / "Not reached (1):" / "relighting.story:314 · night-falls (lose)" / "Rooms entered: 13 / 13". Lens head, the `hobbs` finding, the Gate Court section and the closing three lines all match §38.10 word for word (the walk time, 0.6s, is run-specific).
- `sharpee lens examinable .` (§38.10): same report, "of 120s" in place of "of 30s", first line names the seed ("seed 1209"). Matches the description.
- Not reproduced, because no step asks for them: the §38.3 "not in canonical form" refusal and the §38.6 `"contains": ["Taken."]` failure block (by the time Build-and-try reaches a failure the tree has two lines, so the counts would differ anyway).
- **Issue (wording).** (a) Chapter 38, §38.10 "The lens". (b) The book says: "The hand lamp's description says 'which is Hobb all over', and the word 'hobbs' is nowhere in the story." (c) The hand lamp's description does say that, but `hobbs` does occur in the story file, three times, as part of a phrase key: line 115 `kettle-is-hobbs:`, line 123 `kettle-is-hobbs:`, line 628 `refuse kettle-is-hobbs`. It is nowhere in the *prose*; a reader who searches the file as the paragraph invites ("a word you cannot find in the passage it cites") gets three hits. No step failed.

## Chapter 39 — Claims

STATUS: PASS

- Worked in my own project (chapter-37 story + chapter-38 tree), as §39.11 says.
- `sharpee claim thelodge --at 82`: header and the ten printed facts match; the list does go on for another twenty-three lines and closes with `Lock one with: sharpee claim thelodge "<fact>" --at 82`.
- `sharpee claim thelodge "the iron grille is lifted" --at 82 --name "the ward on the stair can be lifted"`: output matches §39.2 word for word, including the three `Written:` lines and `Pinned "the ward on the stair can be lifted" on card b7wicd1b.` `relighting.claims.chord`, the manifest's new `claims` key and the `locks` key on card `b7wicd1b` are as printed.
- `sharpee test .`: the §39.5 claims section exactly ("claims: 1 of 1 held (seed 42)" / "0 walks" / HELD line / lock line), between the three counts and the lens.
- Added "the story can be won" by hand (continuation `↪` lines joined into one line each, as the command-written claim has them) and the `locks` key on `bjhmo3xt` in `winning1.json`: "claims: 2 of 2 held (seed 42)" and the rest of the §39.7 block exactly.
- Added "the cake can be eaten" by hand: the §39.11 block exactly ("3 of 3 held", "1 walk", "17 states, 20 commands, stopped: all-claims-settled", witness "take seed cake / north / eat seed cake"). With `needs rooms: the Lodge` alone: "claims: 2 of 3 held, 1 unproven (seed 42)", "1 rooms, 3 things, 2 verbs — 161 states, 239 commands, stopped: max-depth-reached", UNPROVEN line worded as §39.8's. Gate Court put back.
- Broke the story (`change it to lifted` removed from the ward trait): exit 1; `✗ main line — unbind grille: State assertion failed: the iron grille is lifted. the iron grille is "standing", expected "lifted"` followed by the story's sentence, as printed; "35 cards failing"; claims section "1 of 3 held, 2 unproven", "3 walks", both big walks "stopped: max-seconds" (state counts differ from the book's 10919, which §39.11's box says a clock-stopped walk may), both locks "NOT held there" ("the iron grille is standing" / "the story has not ended"). The run took 4m02s, as §39.11 warns. Line put back: "3 of 3 held", exit 0.
- `sharpee test . --verbose` prints "Claims budget per walk: 120s, 500000 states, depth 80" (§39.9).
- Not reproduced, because no step asks and the book gives no command for them: the `claim: no line "winning1"` listing (§39.1), the `claims.state-unknown` refusal (§39.4), the "one card too early" lock line (§39.6), the "not in the lock's canonical form" refusal (§39.7), the four-claim report of §39.8 (Build-and-try adds only the second cake claim) and the shared-needs file of §39.9. The faults the book itself states (§39.7) were not tried.

## Chapter 40 — Publishing

STATUS: PASS

- Worked in my own copy, as §40.7 says. Set `story-version: 1.0.0` and wrote `publish-source: yes` on the next header line. Ambiguity resolved: §40.3 says the line's "place among them does not matter"; I put it directly under `story-version:`.
- `sharpee ifid generate` (§40.1) printed one identifier of the printed shape (`4A9F8ED8-E587-4C70-ADFF-670E166D6048`; the value is run-specific).
- `sharpee test .`: all seven lines pass; "claims: 3 of 3 held (seed 42)" as §40.4 prints.
- `sharpee publish relighting.story`: the §40.4 report word for word ("shipped its source (`publish-source: yes`)", "Shipped 1 import fragment(s) → imports.json", "Story IR → dist/relighting.ir.json", "Copied index-testing.html (IDE testing surface — excluded from publish)", "Wired 2 theme(s): paper, modern-dark", "Build complete! (game.js 2454.6 KB)", "IFID:   C24E29F8-C36B-4F55-9FE9-B6D75AE7133D", "Output: dist/relighting.zip (0.8 MB)", "Unzip anywhere and open index.html, or upload the zip to itch.io."). Only the bundler's "Done in 38ms" differs (timing). No `game.js.map` in `dist/web/relighting` afterwards.
- `unzip dist/relighting.zip -d ../relighting-published`: fourteen files, exactly the list of §40.5, `index.html` at the top; no test tree, no claims file, no `index-testing.html`. The shipped `relighting.story` is byte-identical to mine; `imports.json` carries `synonyms.chord`.
- Served with `npx --yes serve .` from inside `~/relighting-published` (same `--yes` substitution as chapter 37) and opened it with Playwright. The page opens with the prologue and then the four lines of §40.2 in the printed order: "The Relighting" / "Story v1.0.0" / "Thirty years after the magic went out of the world, a lamp burns blue." / "By The Sharpee Project". Played from the Lodge to the beacon: `spark beacon` on the Beacon Isle prints the winning text and "You have risen to the rank of a Lamplighter."; status line "Beacon Isle", "Score: 50". The workings panel has its four lines; `img/lantern-lit.png` is shown from the lighting of the Lantern and taken down on the winning turn. Network: `audio/catch.mp3` 206, `audio/toll.mp3` 206, `audio/lapping.mp3` 206, `img/lantern-lit.png` 200, all stylesheets and `game.js` 200. No console errors, no page errors, no failed requests.
- My own slip, not the book's: my first browser play-through counted the crossing one turn short and typed `exit` while the skiff was still under way. The story answered "You get out of the skiff." with the status line still "Mere", and `spark beacon` then said "You can't reach the Beacon Isle." No chapter tells the reader to do this and none says what should happen, so it is recorded only as something seen; I replayed with the crossing of chapter 34 and won.
- Not reproduced, because no step asks: the "has no identity" refusal (§40.4), `--out`, `--no-menu`, and the twelve-file archive without `publish-source`.

## Appendices

Read, not run. Each appendix's "Generated from …" line names "Sharpee 5.8.0 · Chord 4.3.0", which agrees with the title page and with `sharpee --version`. No version number quoted anywhere in the book differs.

---

# Totals

| Status | Chapters |
|---|---|
| PASS | 39 (chapters 1–37, 39, 40) — plus the Preface, read only |
| PASS-WITH-ISSUES | 1 (chapter 38) |
| BLOCKED | 0 |

DEVIATION entries: **0**

Issues reported (not on the accepted list): **1**

1. Chapter 38, §38.10 "The lens": "the word 'hobbs' is nowhere in the story" — it is in the story file three times, inside the phrase key `kettle-is-hobbs` (lines 115, 123, 628). Wording only; no step fails.

Ambiguities resolved and logged (none stopped a step): chapter 12 §12.2, chapter 13 §13.4, chapter 26 §26.5, chapter 40 §40.3. Substitutions logged: commands on stdin ending with `/quit` in place of an interactive session; `npx --yes serve` in place of `npx serve`; the command line in place of the editor throughout.

By the brief's definition the run is **not clean**: one chapter is PASS-WITH-ISSUES on an issue that is not on the accepted list. Nothing was blocked and nothing had to be changed to keep the story gate-clean.
