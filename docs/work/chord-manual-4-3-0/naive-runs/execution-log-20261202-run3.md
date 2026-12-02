# Execution log — The Chord Manual acceptance run

`sharpee --version`: `Sharpee 5.8.0 · Chord 4.3.0`
Title page version line: `Chord 4.3.0, Sharpee 5.8.0` (Revised 1 December 2026)

## Setup

- Check 1 PASS: `npm config get prefix` → `/home/node/.local` (under home).
- Check 2 PASS: three-line Playwright script run from `~/tools/playwright` launched Chromium (159.0.8154.6) and closed it.
- Check 3 PASS: `~/repos/book-test` holds `the-chord-manual-4.3.0.pdf` and `companion/`.
- Check 4 PASS: `pdftotext version 22.12.0`, `pdftoppm version 22.12.0`.
- Project folder: `~/repos/relighting` (book: "Make a new folder called relighting, anywhere you keep your own work").
- Substitution (logged once): `sharpee play .` is driven by sending the commands on standard input, one to a line, ending with `/quit`.

## Preface and "How to read this book"

STATUS: PASS

- Nothing to execute. Note (not an issue): the book calls the editor "Chord Ava" (0.8, 4, 38.2, 40.5); the brief's "Chord Writer" is, per section 40.1, the editor's earlier name. No Chord Ava steps were attempted.

## Chapter 1 — The shape of a story file

STATUS: PASS

- Typed the page-25 listing into `~/repos/relighting/relighting.story`, joining `↪` rows as 0.7 instructs, two-space indentation (confirmed against the rendered page).
- Reproduced 1.2 `lex.tab-indent` (5:1) and 1.3 `parse.unterminated-block` (31:1) exactly as printed.
- No issues.

## Chapter 2 — The story header

STATUS: PASS

- Chapter says "You will not build anything in this chapter"; outputs were reproduced after chapter 4 installed the command: smallest-header opening (2.2), `about` (2.3), full opening (2.4), `parse.header-inline-list`, `parse.story-title`, `parse.header-unknown-field`, and the `meta` IR excerpt (2.5 box). All identical to the book apart from line numbers that depend on which cut-down file the book used (e.g. book `3:3`/`1:1` vs. `8:3`/`4:1` in the full Part I file with its comment).
- No issues.

## Chapter 3 — The player and the start

STATUS: PASS

- Reproduced: `examine me`; the opening; the reordered opening block (added, played, removed, as the book says the story keeps none); `analysis.opening-routine-repeated` (37:3) and `parse.opening-statement` (37:3); `analysis.start-block-missing` (4:1); `analysis.player-target-not-playable` (31:3); the "not placed in the world" load error. All identical to the book.
- No issues.

## Chapter 4 — Build, play, read an error

STATUS: PASS

- `npm install -g @sharpee/devkit` ended with the blocked-install-script warning the book predicts (esbuild). `sharpee --version` → `Sharpee 5.8.0 · Chord 4.3.0`.
- 4.3 check, 4.4 play (`examine me`, `examine lamp`, `north`, `wait`, `xyzzy`), 4.5 `playble` (32:3 + 25:3), 4.6 `Loge` (26:13), 4.7 warning (16:8), 4.8 both folder mistakes, and the box's `compose -o` ("2 entities, 0 trait(s), 0 action(s)") all identical to the book. Story restored and gate-clean after each break.
- No issues.

Policy note for all later chapters: diagnostics the book prints for a mistake made *to The Relighting itself* were reproduced where the chapter says what to change (story restored afterwards). Diagnostics printed for hypothetical other stories (e.g. 5.3's Den/Attic) were read, not run.

## Chapter 5 — Rooms and exits

STATUS: PASS

- Copied `chapter-05/relighting.story`; gate-clean; banner shows `Story v0.2.0`.
- 5.6 (`north`, `look`), 5.7 (`south` → "The Porter's Lodge"), 5.8 walk to the roof and `east` → "You can't go that way." all identical. `Cloyster` on line 32 gives the printed `32:39` diagnostic.
- No issues.

## Chapter 6 — Things

STATUS: PASS

- Copied `chapter-06/relighting.story`; gate-clean. Every printed block reproduced identically: the "You can see a kettle, a hand lamp, and Hobb here." line, `examine lamp`, `take lamp`, `take chair`, `examine kettles`, `take hobb`, `inventory`, `examine spectacles` / `search` / `take glasses`, and 6.8's `drop lamp` / `look` in the Gate Court. `examine arch`, `motto`, `arches` all find the gate.
- `analysis.singular-plural-missing` (114:8) and `analysis.backdrop-not-scenery` (138:3) reproduce with the printed line numbers.
- Shelf, curtain (`hide behind curtain`) are "from another story" and were not run.
- No issues.

## Chapter 7 — Containers and supporters

STATUS: PASS

- Copied `chapter-07/relighting.story`; gate-clean. Reproduced identically: 7.1 Library / `take book` / `put book on desk`; 7.2 crate and lens; 7.3 `put taper in crate` → "There's no room in the crate." (new game) and `put lens in lantern`; 7.4 `open press` → "which is empty"; 7.6 `enter chair` / `north` / `exit`; 7.7 `put kettle on chair` / `look`.
- Bell jar and table are "from another story" and were not run.
- No issues.

## Chapter 8 — Doors, locks and keys

STATUS: PASS

- Copied `chapter-08/relighting.story`; gate-clean. Reproduced identically: 8.3 whole chain (locked / locked / press / key / unlock / closed / open / Library), wrong key ("The wax taper doesn't fit the library door."), 8.4 `opens when unlocked` (added, played, removed: "…, and it swings open."), 8.7 close / lock / `east`.
- `analysis.door-unconnected` (94:1) and `analysis.starts-state-pairing` (95:31) reproduce with printed positions.
- 8.6's key-ring question is from "a draft of this chapter" and was not run.
- No issues.

## Chapter 9 — What things can do: the trait words

STATUS: PASS

- Copied `chapter-09/relighting.story`; gate-clean. Reproduced identically: 9.1 inventory / `take off coat` / `wear coat`; 9.2 `examine book` / `read book`; 9.3 `eat cake` twice; 9.4 `pull rope` / `take rope`; 9.5 `take cup` / `drop cup`; 9.9 `read coat` / `eat coat`.
- Hat/cap, trolley, tassel, wireless are "from another story" and were not run.
- No issues.

## Chapter 10 — Light, dark and the other senses

STATUS: PASS

- Copied `chapter-10/relighting.story`; gate-clean. Reproduced identically: 10.1 dark Undercroft (`down`, `look`, `examine crate`, `up`); 10.2 `light lamp`, lit Undercroft, `extinguish lamp` / `look` / `light lamp`, `light taper`; 10.6 `drop lamp` / `up` / `down`.
- 10.2's `starts lit` diagnostic (253:22) was not run: the chapter does not say which thing was given `starts lit`. Tin/cheese/clock/sock and the night-vision Ansel "in the Cellar" are from another story and were not run.
- No issues.

## Chapter 11 — Regions

STATUS: PASS

- Copied `chapter-11/relighting.story`; gate-clean. Reproduced identically: 11.3 `examine tower` on both sides of the arch; 11.5 the three stacks and "You can't go that way."; 11.7 kettle in the Grounds → `analysis.thing-in-region` (150:3), then restored and gate-clean. `analysis.room-two-regions` (38:3, "line 37") also reproduces.
- No issues.

## Chapter 12 — Ways that are closed, hidden or strange

STATUS: PASS

- Copied `chapter-12/relighting.story`; gate-clean; version still 0.2.0. Reproduced identically: 12.1 `up` → grille phrase; `analysis.missing-phrase` (111:3); 12.2 parapet death (took out `up is blocked`, walked up, `east`, put the line back, gate-clean); 12.4 `examine hearth`, `squeeze behind hearth` into the dark, "I don't understand that." in the Undercroft; 12.5 passage with the lit lamp.
- The Study/Vault `while` exit is not part of The Relighting and was not run.
- No issues.

## Chapter 13 — States

STATUS: PASS

- Copied `chapter-13/relighting.story`; gate-clean; version 0.3.0. Reproduced identically: 13.8 `read page`; 13.4 start-block experiment (`change the iron grille to lifted` added → `up` reaches the Lantern Gallery; line taken out again, gate-clean). With the line out, `up` is refused by the grille phrase as 13.3 says.
- Box "Where a state lives": the grille's IR entry has `states` (standing, lifted) and `statesReversible: false`, as described.
- Observation only (seen while reading that IR entry, low severity): chapter 6's box says "The number is not a trait", yet the grille's IR entry lists `singular` under `"traits"` (alongside the `forms` record the box describes). Not counted as an issue against chapter 13.
- `probe.story` diagnostics, the sluice and the dial are from other stories and were not run.
- No issues.

## Chapter 14 — Reacting to the player: on and after

STATUS: PASS

- Copied `chapter-14/relighting.story`; gate-clean. Reproduced identically: 14.1 `take kettle`; 14.3 `read page`; 14.4 `pull rope`; 14.5 `push grille` / `pull grille`; 14.6 `give spectacles to hobb`; 14.7 first entry to the Library (ink line printed once only); 14.8 `eat cake`; 14.9 `search` / `take spectacles`.
- Box "The phases of an action": `sharpee test .` run inside `companion/chapter-14` prints "Derived rule tests (ADR-356): 11 rule paths" with `✓ kettle · on taking`, as described.
- `probe.story` diagnostics and the dial clause are from other stories and were not run.
- No issues.

## Chapter 15 — What a clause can say and do

STATUS: PASS

- Copied `chapter-15/relighting.story`; gate-clean. Reproduced identically: 15.1 `light lamp` refused; 15.2 `eat cake` refused with Hobb watching, eaten in the Gate Court; 15.4 `light candles` / `look` (unbind page appears); 15.5 `read page` twice; 15.7 `light lamp` / `down`.
- Box "What the test runner derives": see output check below.
- `probe.story` diagnostics and the cat phrase are from other stories and were not run.
  `sharpee test .` in `companion/chapter-15` lists `✓ hand lamp · on lighting · refused no-such-word` and `✓ seed cake · on eating · refused cake-watched` under "Derived rule tests", as described.
- No issues.

## Chapter 16 — Conditions

STATUS: PASS

- Copied `chapter-16/relighting.story`; gate-clean. Reproduced identically: 16.5 `examine grimoire` (waiting), 16.6 `read hush page` refused while faded, then readable after the spark page; `examine grimoire` (filling). Did 16.8's walk in the stated order (third stack first).
- Box "A condition is a tree": IR `conditions` holds `lantern-ready` as an `and` with two operands (subject/object), `"open": false`; as described.
- No issues.

## Chapter 17 — Choosing between outcomes

STATUS: PASS

- Copied `chapter-17/relighting.story`; gate-clean. Reproduced identically: 17.1 spark page (learned / known); 17.3 `examine cistern` (frozen); 17.4 four pulls of the rope cycling through three lines; 17.5 four examinations of the grille. `analysis.refusal-misplaced` reproduces at the printed 382:9 when the hush page's refusal is moved into a `when faded` arm (restored afterwards).
- No issues.

- Chapter 17 box "A branch is a test": `sharpee test .` in `companion/chapter-17` lists "spark page · on reading · when legible", "… when learned", "iron grille · after examining · the third time", and the cistern's three arms as `◌ … SKIPPED subject-unreachable`, as described.

## Chapter 18 — Counting, scoring and ending

STATUS: PASS

- Copied `chapter-18/relighting.story`; gate-clean. Reproduced identically: 18.1 fourth pull ("Your palms have begun to object."); 18.3 `score` 5 of 25, Latecomer; 18.4 rank line after `light candles`; 18.8 `score` 10 of 25, Second-Year; `analysis.rank-above-max` (20:5) with a `rank "Journeyman" at 30` line (removed again).
- 18.6: made `~/repos/relighting-endings` beside the project with a copy of the story, added the four start-block lines; `put lens in lantern` / `light lantern` gives the defeat text; with `change the lens to sound` added, the victory text and "You have risen to the rank of a Second-Year." Both identical to the book. The project's own file was left untouched.
- Ambiguity resolved (worked): 18.6 says "put the lens in the Lantern and light it" but the printed win block starts at `light lantern`; the full command pair was typed both times.
- The vial is from another story and was not run.
- No issues.

## Chapter 19 — Time

STATUS: PASS

- Copied `chapter-19/relighting.story`; gate-clean. Reproduced identically: 19.1 Undercroft thaw over two turns (strike, sweat, thawing, break-up, toll, rank line); 19.2 `light lamp` → creak, `east` → sway, bell line after `wait`; 19.4 warning on the 50th `wait` and dusk ending on the 80th (new game, 80 waits); 19.5 `examine blue flame` in the morning and after the page; 19.8 `score` → 15 out of 35, Second-Year, with no bell line after it.
- 19.6 (the story "uses neither clause"): added the two Grounds clauses and two phrases (text taken from the printed output) temporarily; the four-move walk prints exactly as the book shows; removed again, gate-clean.
- Ambiguity resolved (worked): 19.6 names the `leaving` clause's phrase `arch-in` and the `entering` clause's `arch-out` and never prints the phrases' text as a listing; the wording was taken from the output block.
- Box "Who is listening": IR `timers` lists `waking` with states creak/sway/strike; the sequence `the day` has `"narration": "broadcast"`. As described.
- The squib fuse is not part of the story and was not run.
- No issues.

## Chapter 20 — Phrases

STATUS: PASS

- Copied `chapter-20/relighting.story`; gate-clean; version 0.4.0. Reproduced: 20.2 three variants of `no-such-word` in order, and the cycle shared between lamp and candles; 20.3 all three of Hobb's sayings on three entries to the Lodge; 20.4 `examine gate` with the three verbatim lines keeping their relative indentation; 20.5 `examine bell` → "By your count that makes N…" (N depends on turns taken, per 19.2); 20.6 Bell Stair description ending "An iron grille stands across its third step."; 20.7 Hobb deafened once the bell tolls.
- Box "One table of phrases": IR entry for `no-such-word` has `"strategy": "cycling"` and a `variants` list with `text` and `markers`; `spark-page.description` is used as a description key. As described.
- No issues.

## Chapter 21 — A thing's own words

STATUS: PASS

- Copied `chapter-21/relighting.story`; gate-clean. Reproduced identically: 21.1 `examine lamp` unlit, `light lamp`, `examine lamp` with the detail sentence joined to the paragraph; candles before / lighting / after; `are` gives the two printed diagnostics at 404:35; 21.3 opening Lodge with Hobb's present sentence; 21.6 `examine lens` in the Undercroft.
- Box "Owner and key": IR holds `hobb.present`, `hand-lamp.detail`, `candles.detail`, `candles.detail.2`. As described.
- The cat's `disappeared` phrase is from another story and was not run.
- No issues.

## Chapter 22 — Changing the standard messages

STATUS: PASS

- 22.1 `sharpee messages`: first line "Message catalog: 885 overridable messages (en-US)", then the whole list as one line; the four entries quoted in 22.1, 22.2 and 22.5 (`taking-taken`, `going-too-dark`, `lighting-lit`, `taking-taken-from`) are character-for-character as printed.
- Copied `chapter-22/relighting.story`; gate-clean. Reproduced identically: 22.2 `down` in the dark; 22.3 three `wait` variants cycling; 22.4 `take lamp` → "You take it."; 22.7 `push grille` asleep and after the page (hum line + bell strike), `take kettle` in both books; 22.10 `look` in the dark Undercroft.
- Box "Ids and aliases": IR has `messageOverrides` and `phrasebooks`. As described.
- 22.5's `taking-taken-from` override and 22.9's `import "books"` are shown as forms only (not in the chapter's change list, no output printed) and were not run.
- No issues.

## Chapter 23 — New verbs

STATUS: PASS

- Copied `chapter-23/relighting.story`; gate-clean (compose reports 6 action(s)). Reproduced identically: 23.2 bare `spark`; 23.3 `hush bell` in the Library → "You can't see any bell here."; 23.4 `mend lamp` before the page (one of the three `no-such-word` variants); 23.6 `spark lamp` / `spark grimoire` after the page → "There is nothing in that for a flame to stand on." with the timer lines; 23.8 `gnusto` (also `say gnusto`, `gnusto lamp`; drowned once the bell tolls); 23.9 `remember dimming`, `remember the dimming`, `recall hobb`, `remember breakfast`; 23.13 `light lamp` still lights the lamp.
- Box "An action is data": IR entry for `sparking` has `name`, `patterns`, `constraints`, `musts`, `refusals`, `otherwise` ("nothing-to-spark"), `scores` (empty), `body`, `span`, in that order. As described.
- `scrawling`, `shouting`, `nothing-to-tune` and the `probe.story` diagnostics are examples outside the story ("The Relighting does not use this action") and were not run; `shout` in the story gives "I don't understand that."
- No issues.

## Chapter 24 — New kinds of thing

STATUS: PASS

- Copied `chapter-24/relighting.story`; gate-clean (5 traits, 6 actions). Played the whole game to the win in the order 24.10 gives. Reproduced identically: 24.1 `spark lamp` twice; 24.2 `spark candles` (+ Second-Year); 24.3 `light lamp` refused; 24.4 `spark lantern` with no lens; 24.6 `mend spectacles`, `mend lens`, `examine lens` (score stays 35 after the second mend, as the chapter says); 24.7 `unbind grille` while tolling, `hush bell`, `unbind grille` (+ Journeyman at 30); 24.10 `spark lantern` win with "rank of a Lamplighter". Played again with the lens left cracked: the defeat text and "[The story has ended…]".
- Box "Capability": the `wick` trait's sparking clause in the IR carries `"routing": "capability"`. As described.
- The burner/cresset/brazier example is from another story and was not run.
- No issues.

## Chapter 25 — Bending the standard grammar

STATUS: PASS

- 25.2: with chapter 24's story, `sit on chair` → "I don't understand that." as printed.
- Copied `relighting.story` and `synonyms.chord` from `chapter-25` into the project; gate-clean. Reproduced identically: `sit on chair` / `exit`; `light lamp` before the page (refused by sparking) and after (sparks, timer line); `light lamp with taper`; `fix spectacles`; 25.7 walk with `light lamp`, `quiet bell`, `fix spectacles` (carries the Journeyman line, as the chapter says), `repair lens`, `unbind grille`; won with `light lantern`.
- `analysis.unmatched-removal-pattern` reproduces at 192:1 with `ignite the target` (restored).
- Box "Two lists": IR `grammarRemovals` has 1 entry (lighting), `grammarExtensions` 4 (sparking, mending, hushing, entering). As described.
- No issues.

## Chapter 26 — People who act

STATUS: PASS

- Copied `chapter-26/relighting.story`; gate-clean; version 0.5.0. Reproduced identically: 26.3 `take key` / `open press` with "Hobb closes the oak press." after each; 26.4 Refectory, `examine tamsin` (own-business + sorting line), `wait` → "Tamsin Vey leaves to the west."; 26.2 `light lamp` (wisp arrives) and `east` ("The wisp follows you."); 26.5 "Tamsin Vey enters from the east." while waiting in the Cloister; 26.4.2 Bell Stair two turns later (thumb line, push, pry bar); 26.6 `talk to hobb` → "Hobb doesn't respond."
- Box "Behaviours and plans": see check below.
- Sam / cat / watchman / Nell examples are from other stories and were not run.
  IR: Tamsin's `traits` list has `proper` and `passive` with `announces-movement` in `config`; `character.goals` entries carry priority / activeWhen / steps, and the `push the iron grille` step is stored with action `pushing` (details in the run output). As described.
- No issues.

## Chapter 27 — Asking and telling

STATUS: PASS

- Copied `chapter-27/relighting.story`; gate-clean; the sequence now reads `at turn 70` / `40 turns later`. Reproduced: 27.1 `ask hobb about the dimming` / `tamsin` (each preceded by one of the three manner beats, which the chapter says rotate); `tell hobb about gnusto` reaches the same row; 27.1.1 `ask hobb about the kettle`; 27.1.2 the bell row refused before the bell, then answer + "Hobb gives the hush page to Ansel." once it tolls, and no gift the second time; 27.1.3 weather → "Hobb gives that some thought, and gives it back."; `ask hobb for the kettle`; 27.2 `consult grimoire about gnusto`, `look up cheese in grimoire`; 27.3 `talk to hobb` / `goodbye` / `talk to hobb`; `talk to tamsin` → "Tamsin Vey doesn't respond."; 27.5 `read hush page`.
- Box "Where the table goes": Hobb's and the grimoire's IR entries have `topics` (rows with `filter` of kind `text`, `primary`, `aliases`, and `body`); Hobb also has `greetings`, `manner` and `character` (mood calm). As described.
- Observation (not a mismatch with any printed block; low severity): 27.3 says a greeting happens on `talk to hobb`. That holds only when no conversation is open. Typed after the questions of 27.1 (the order a reader doing 27.5's "Ask Hobb about everything in his table" would naturally be in), `talk to hobb` prints `Hobb doesn't respond.` — the line 27.3 attributes to "a person with no greetings block". Likewise 27.1.3's weather reply is the override only when a conversation is already open; as the very first thing said to Hobb it prints his greeting instead (which 27.3 does state). The chapter never says `talk to` is ignored mid-conversation.
- `probe.story` diagnostics and the Nell load error are from other stories and were not run.

## Chapter 28 — Conversations with a shape

STATUS: PASS

- Copied `chapter-28/relighting.story`; gate-clean. Reproduced identically: 28.1 first beat; a silent `wait` gets the price beat; 28.1.1 parting line after `ask tamsin about the porter`, resuming line on `the stair`, then the price; 28.2 `say maybe` → "Tamsin Vey waits for an answer to the question.", `yes` → shake, gift, conclusion; 28.3 `no` → shrug + conclusion, then the page gets the stock override; 28.4 price refused before the thread ("A price for what?…" + Tamsin's sorting line), restated after a refusal, `agreed`, and "We have dealt…" afterwards; 28.5.1 brass once / again (and a third wording from the third asking; `brackets` deflects to the same row); 28.5.2 Hobb's `last night` before and after `dimming`; 28.6 silence line on the second quiet turn.
- Box "Scenes": Tamsin's IR entry has `conversations`, `exchanges`, `initiative` beside `topics` (key list in run output). As described.
- No issues.

## Chapter 29 — Inner lives

STATUS: PASS

- Copied `chapter-29/relighting.story`; gate-clean. Reproduced identically: 29.2 `ask hobb about last night` refused while he is wary; 29.2.1 `give spectacles to hobb` (unmended, before the spark page, as 29.5 directs), `talk to hobb`, `ask hobb about last night` answered; Tamsin's two answers about magic before and after the bargain; 29.1.2 rattled Hobb answering about the bell with the hand-over-ear beat and handing over the page. After `hush bell` his first answers carried no manner sentence and a few turns later the kettle beat returned, exactly as 29.1.2 describes.
- Box "The character model": Hobb's IR `character` has `mood: calm`, a `feels` entry (wary of → ansel) and a `knows` entry with `source: witnessed`, `confidence: certain`. As described.
- Nell/Tom `spreads` is from another story and was not run.
- No issues.

## Chapter 30 — Principles

STATUS: PASS

- Copied `chapter-30/relighting.story`; gate-clean. Reproduced identically: 30.2 `ask hobb about last night` withheld ("Hobb gives that some thought, and gives it back.") after the Dimming has been discussed; 30.7 `ask hobb about spectacles`; 30.3 `give spectacles to hobb` then `ask hobb about last night` answered. Hobb's block in the file matches the "Hobb in full" listing line for line.
- Box "The arbiter": IR `character.principles` (betray a confidence), `character.temperaments` (one entry), and the `knows` entry `night` with `confided: true`. As described.
- Cy is from another story and was not run.
- No issues.

## Chapter 31 — More than one protagonist

STATUS: PASS

- Copied `chapter-31/relighting.story`; gate-clean. Followed 31.6: read the spark page, three timer turns, and `light lamp with taper` as the fourth (non-moving) turn. Reproduced identically: 31.2 the hand-over passage, `look` as Hobb (no doorway sentence, "You can see a kettle here."), `inventory` ("Your pockets are empty." — one of the three stated variants); 31.3 `take kettle` → "You take it."; 31.3.2 `north` refused; 31.4 `examine newspapers` (find, "You are Ansel…"), `look` in the Library with the wisp. Afterwards Hobb hands Ansel the hush page when asked about the bell.
- The muddled reply the chapter warns of (Appendix H) was avoided as instructed and not provoked.
- Box "A role, not a person": IR has two `"isPlayable": true` entities and a `startBlock` key. As described.
- No issues.

## Chapter 32 — Machines

STATUS: PASS

- Copied `chapter-32/relighting.story`; gate-clean; version 0.6.0. Played the whole winning walk (keeping chapter 31's caution). Reproduced identically on the roof: 32.3 `turn crank` (leaves part), `turn crank` with the seat empty (only "You turn the shutter crank."), `push crank` (pawl); 32.4 `turn crank` with the lens seated (pawl + "The crank runs free…"); 32.5 `spark lantern` refused while shuttered; shutter detail sentences in both states; crank turns freely after `drawn`; `spark lantern` wins with the Lamplighter line.
- Box "The state machine": IR has a top-level `machines` list with roles, starting state, states with transitions and enter/exit bodies. As described.
- Walk note (not a book issue): a walk that strikes Tamsin's bargain before reading the spark page must type `read spark page`, since `read page` then asks "Which do you mean: the unbind page or the spark page?" The book's own walks do not type that command in that position.
- No issues.

## Chapter 33 — Vehicles

STATUS: PASS

- Copied `chapter-33/relighting.story`; gate-clean; sequence now `at turn 100` / `60 turns later`. Reproduced identically: 33.1 `up` with the lens — the grille phrase while it stands, "The lens is as wide as a cartwheel…" once lifted; 33.2.1 `put lens in hoist` → "The book hoist pulls away.", `look` in the Undercroft; before the grille is lifted the hoist and lens are found in the Library, after it on the roof ("You can see a book hoist and a wisp here. / In the book hoist you see a lens."), `put lens in lantern` (first taking… from the book hoist… hoist pulls away); 33.2.2 `enter hoist` / `look` ("In the book hoist you see Ansel."). Won the game afterwards.
- Box: the hoist's IR entity has a `vehicle` record (movement line, drive state, stops). As described.
- Tram, balloon, cart, barge are from other stories and were not run.
- No issues.

## Chapter 34 — Open water and open ground

STATUS: PASS

- Copied `chapter-34/relighting.story`; gate-clean. Won "as far as the roof" (lens by hoist; the Lantern now prints its phrase and leaves the game running at 45/50), went down through the water gate (shut before the Hall is awake: its blocked phrase printed) and crossed. Reproduced identically: 34.5 `enter skiff`, `steer east`, `wait`, `make sail`; 34.4/34.5 the two `look` views from the Mere (close by / on the horizon, then in the distance / on the horizon with the rock sentence) at the turns the chapter gives; "The skiff arrives at the Beacon Isle."; 34.7 `spark beacon` win with the Lamplighter line.
- Box: IR `uses` lists the header's systems (scoring, chapters, expanses, sailing). As described.
- The raft and the bottle are from another story and were not run.
- No issues.

## Chapter 35 — The opt-in systems

STATUS: PASS

- No companion folder, as the chapter says. Made `~/repos/cellar` and `~/repos/yard` beside the project and typed the two listings by hand.
- `cellar.story`: gate-clean. `attack rat` → "You land a solid blow on the rat, dealing 1 damage!"; `take poker` → "Taken."; `attack rat with poker` missed twice ("You swing at the rat but miss!") and then "You have slain the rat!" — the fight is rolled afresh, as the chapter states; every line is one the chapter quotes.
- `yard.story`: gate-clean. "You could eat." after the 2nd `wait`, "You are hungry now…" after the 4th, "You have starved to death." + ended line on the 9th. Identical.
- No issues.

## Chapter 36 — Sound, music and pictures

STATUS: PASS

- Copied `relighting.story` and the `assets` folder (audio/catch.mp3, lapping.mp3, toll.mp3; img/lantern-lit.png) from `chapter-36`; gate-clean. In the terminal, reproduced identically: 36.4 `light lamp` ending "The wick takes with a small dry sound, like a page turned."; 36.3 the hand-over turn ending with the wisp's "Somewhere in the Hall a small blue light goes flat and dim…"; 36.5 "Iron shrieks on iron, close by, and stops." on walking into the Bell Stair on the push turn (and after a `wait` in the Cloister), and "Somewhere in the Hall, iron complains about iron." while waiting in the Library. Nothing plays in a terminal, as the chapter says.
- The gramophone/curtains listing is from another story and was not run.
- No issues.


## Chapter 37 — The page the player sees

STATUS: PASS

- Copied `relighting.story`, `relighting.config.json` and the `browser` folder from `chapter-37`; `sharpee compose relighting.story --check` gate-clean. `sharpee build relighting.story` printed the 37.2 block line for line, less the "Minted the story's ifid" line (which 37.9 says will not appear); sizes and timing are run-specific.
- 37.1's two build errors reproduced word for word by changing the header and then putting it back (`client: terminal` → `Error: unknown client 'terminal' (story header `client:`) — the build can only produce 'browser'.`; `themes: parchment, modern-dark` → `Error: Unknown built-in theme "parchment". Available: modern-dark, retro-terminal, paper, system-6. …`). Story restored and rebuilt.
- `npx serve dist/web/relighting` served the page; Playwright (headless Chromium, from `~/tools/playwright`) did what 37.2 and 37.9 say:
  - Page opens on the prologue and title in the paper theme (`data-theme="paper"`); Settings → Theme lists Classic, Paper, Modern Dark.
  - "Morning" stands over the first room. `read spark page` in the Library printed bold "Afternoon" and italic "The Hall has noticed you." above "(first taking the spark page)", exactly as the 37.2 block.
  - Side column hidden until then; afterwards a panel titled `workings` with the one line `spark: wakes a flame`.
  - Chose Modern Dark from the Settings menu and reloaded: theme remembered (`relighting-theme` = `modern-dark` in the browser's storage, beside `relighting-save-autosave` and `relighting-saves-index`), transcript ends `[Session restored]`, status line names the Library, `workings` panel still there with its one line.
  - Played on to the Lantern (reading unbind, hush, mend in that order): panel shows the four lines of 37.4 in the book's order. `audio/catch.mp3`, `audio/toll.mp3`, `audio/lapping.mp3` (on entering the skiff) and `img/lantern-lit.png` all loaded (HTTP 200/206; picture rendered in `#sharpee-media`, 960 px wide). No console errors, page errors or failed requests.
- Observation only (low severity; no step or printed block is affected, so not counted against the chapter — same treatment as the chapter 13 and 27 observations). Under the Hood box, 37.9, "Channels · Story IR channels": (b) the box says "The compiled IR has a top-level `channels` list holding each channel's name, mode, gate and return." (c) `dist/relighting.ir.json` has a top-level `channels` list with two entries. The first is `workings` with `"mode": "append"`, `"gatedBy": null`, `"fromEvent": "relighting-working-learned"`, `"returns": {"kind": "text", "text": "(working): (gloss)"}`. The second is `{"name": "main", "family": "ambient", "span": {"line": 556, …}}` — an entry the story never defines with `define channel`, pointing at the `play ambient lapping` line, and carrying no mode, gate or return. The box does say further on that "the sounds [are] another" channel, but it describes those as platform channels and does not say one of them appears in the story's own list or that such an entry lacks the four members. Nothing in the chapter's steps depends on it.

## Chapter 38 — Test trees

STATUS: PASS

- Story left as chapter 37 left it (38.11 copies only the test tree). Made `relighting.tests` by hand: the manifest and `mainline.json` with three skip cards, two-space indentation as the PDF page prints it (checked with `pdftoppm`; the wider indentation in the `pdftotext` output is the tool's).
- `sharpee test . --json --capture-output > records.txt`: one JSON record per line; the `take lamp` record matches the book's sample field for field (`elapsedMs` aside); the derived-test report still printed in the terminal.
- `mainline.json` replaced with the 38.5 file: `sharpee test .` printed `Test tree: relighting.tests/ (seed 42, 1 line(s))`, `✓ main line`, `3 cards passing, 4 assertions passing`, exit 0.
- 38.6's failing variant (`"contains": ["Taken."]` on the take-lamp card) printed the book's failure block word for word, exit 1; card put back. 38.3's refusal reproduced by re-indenting the file with four spaces: `test: relighting.tests/ has files not in canonical form (re-save them from the Testing tab):` / `  mainline.json`; file put back.
- `onward01.json` and `thecake1.json` added together: `✓ main line`, `✓ eat cake`, `6 cards passing, 9 assertions passing`, `5 commands (5 authored + 0 replayed), 1 restored at a fork` — identical.
- Broke `cake-watched` ("You decide against it."): `✗ eat cake — eat cake: Output does not contain "You find you cannot."` with the story's sentence beneath, exit 1. Put the sentence back: passes again.
- Replaced `relighting.tests` with the folder from `chapter-38`; `sharpee test .` printed the 38.9 block exactly (7 lines, `182 cards passing, 275 assertions passing`, `181 commands (181 authored + 0 replayed), 6 restored at a fork`), `Rule paths exercised: 53 / 134` with 81 lines not exercised, `Endings reached: 2 / 3` / `relighting.story:314 · night-falls (lose)`, `Rooms entered: 13 / 13`; the lens header (6 of 13 rooms, the seven "not reached" lines, `phrases examined 346`, `Not answered 147, Described 26, Singular/plural 1`), the "hobbs" finding, the Gate Court section and the closing three lines all as printed (walk time 0.6s for the book's 0.5s, which the book says will differ). Exit 0.
- `sharpee lens examinable .` printed the same report with `(seed 1209)` on its first line and `of 120s`, as 38.10 describes.
- No issues.

## Chapter 39 — Claims

STATUS: PASS

- Worked in the project as chapter 38 left it (story of chapter 37, full tree); 39.11 copies nothing.
- `sharpee claim winning1` printed 39.1's "no line" block exactly (seven lines by segment id and first command). `sharpee claim thelodge --at 82` printed the ten facts the book shows, twenty-three more, and `Lock one with: sharpee claim thelodge "<fact>" --at 82`. The records of `sharpee test . --json --capture-output` show `unbind grille` at turns 70 (refused) and 82 (card `b7wicd1b`), as stated.
- `sharpee claim thelodge "the iron grille is lifted" --at 82 --name "the ward on the stair can be lifted"` printed 39.2's block word for word (`Locking at turn 82 of line "main line"…`, the three needs lines, three `Written:` lines, `Pinned "the ward on the stair can be lifted" on card b7wicd1b.`). The manifest gained `"claims": "relighting.claims.chord"`, the card gained `locks`, and `relighting.claims.chord` is 39.3's file line for line (each `↪` taken as the book's line-continuation mark, per the Preface).
- Observation only (low severity, not counted): 39.2 says of `--propose` that "it prints the same report and writes nothing". It wrote nothing, and printed the same `Locking…`/needs report, followed by a section the book does not mention: `Proposed block (not written):` and the five-line claim block.
- 39.4's refusal reproduced by writing `raised` for `lifted` in the claims file, then put back: `test: claims file 'relighting.claims.chord' does not compile (1 error(s)):` / `relighting.claims.chord:7:24 [claims.state-unknown] … `iron grille` is never `raised`. Its states are `standing`, `lifted`. …` — identical.
- `sharpee test .` with one claim: 39.5's Claims section identical. Added "the story can be won" by hand and the lock on card `bjhmo3xt` in `winning1.json`: 39.7's `claims: 2 of 2 held (seed 42)` block identical. (As instructed, the command was not asked to lock turn 138, and `put` was not added to `needs verbs`.)
- 39.7's canonical-form refusal reproduced by first adding the cake claim with no blank line above it: `relighting.claims.chord:17 · claim the story can be won — the next block follows without a blank line` — identical; blank line then added.
- With "the cake can be eaten": report identical to 39.11's final block (`claims: 3 of 3 held`, `1 walk`, 17 states, 20 commands, witness `take seed cake / north / eat seed cake`). With `needs rooms: the Lodge` alone: `claims: 2 of 3 held, 1 unproven (seed 42)`, `1 rooms, 3 things, 2 verbs — 161 states, 239 commands, stopped: max-depth-reached`, and the UNPROVEN line in the book's words. Gate Court put back. `--verbose` prints `Claims budget per walk: 120s, 500000 states, depth 80`.
- Broke the story by removing `change it to lifted` from the ward trait: exit 1; `✗ main line — unbind grille: State assertion failed: the iron grille is lifted. the iron grille is "standing", expected "lifted"` with the prose line beneath; `147 cards passing, 217 assertions passing, 35 cards failing, 60 assertions failing` (the book's thirty-five); the `spark lantern` and `east` branches fail at the stair; Claims section `claims: 1 of 3 held, 2 unproven (seed 42)`, `3 walks`, both stair and win claims UNPROVEN at `max-seconds`, locks `NOT held there: the iron grille is standing` and `NOT held there: the story has not ended`. The run took 4m02s, as 39.11 warns. (State and command counts of the clock-stopped walks differ from 39.6's, which the Under the Hood box says they will.) Line put back; `sharpee test .` returns to `claims: 3 of 3 held`, exit 0.
- No issues.

## Chapter 40 — Publishing

STATUS: PASS

- Ambiguity resolved (worked): 40.7 has no copy step; it says "Set `story-version:` to `1.0.0` in your own copy" and names `chapter-40` only as holding the published story. The two header lines were therefore written into the project's own story (`story-version: 1.0.0`, and `publish-source: yes` under it), and the `chapter-40` folder was not opened.
- `sharpee ifid generate` printed one identifier of the book's shape (`2982B4D0-9749-49FF-9DDF-0B4379491752`). `relighting.config.json` and the header's `ifid:` line are as 40.1 prints them.
- 40.4's refusal reproduced by removing the config file and the header's `ifid:` line, then restoring both: `publish: relighting.story has no identity — no story config and no `ifid:` header. If this story ever had one, restore its `<story-name>.config.json` from version control; otherwise run `sharpee build` once (or open the story in Chord Writer) to mint it.` — identical.
- `sharpee test .`: 182 cards passing, `claims: 3 of 3 held (seed 42)`, exit 0.
- `sharpee publish relighting.story` printed 40.4's report line for line (timing aside), ending `IFID:   C24E29F8-C36B-4F55-9FE9-B6D75AE7133D`, `Output: dist/relighting.zip (0.8 MB)`, `Unzip anywhere and open index.html, or upload the zip to itch.io.` `game.js.map` is gone from `dist/web/relighting`.
- `unzip dist/relighting.zip -d ../relighting-published`: exactly the fourteen files of 40.5, `index.html` at the top; no test tree, claims file, source map or `index-testing.html`.
- `npx serve .` from inside `relighting-published`; Playwright played the page from the lodge to the beacon. It opens in the paper theme with the four lines in 40.2's order (`The Relighting` / `Story v1.0.0` / the blurb / `By The Sharpee Project`); the terminal prints the version last of the four, as stated. The walk ends on the Beacon Isle with "The two lights hold one another." and "You have risen to the rank of a Lamplighter."; the `workings` panel holds four lines; `audio/catch.mp3`, `audio/toll.mp3`, `audio/lapping.mp3` and `img/lantern-lit.png` all loaded; no console errors, page errors or failed requests.
- Observation only (low severity, not counted): 40.5 describes "the menu that carries Save, Restore, Restart and Quit". The page's File menu reads `Save Game...`, `Restore Game...`, `Restart`, `Reset Story Data…`, `Quit` — one entry the book does not mention. `--out` and `--no-menu` are described, not instructed, and were not run.
- No issues.

## Appendices

Read for reference, not run, and not checked line by line against the tools. Every version line they quote (the generated-from headings of the appendices, e.g. Appendix A's `Sharpee 5.8.0 · Chord 4.3.0`) agrees with `sharpee --version`, as does every version quoted in the main text (`Chord 4.3.0`, `Sharpee 5.8.0`).

## Summary

Chapters by status (chapters 1–40; the Preface is also PASS):

- PASS: 40
- PASS-WITH-ISSUES: 0
- BLOCKED: 0

DEVIATION entries: 0

No step failed, no printed block of story or command output differed from what the commands printed (run-specific values and the accepted-by-design items aside), and no version quoted by the book differed from `sharpee --version`.

Items recorded above that are not counted as issues, listed here so none is overlooked:

- Ambiguities a literal reader has to resolve (all resolved in the obvious way and worked): chapter 18 (18.6, "put the lens in the Lantern and light it" against a block that starts at `light lantern`); chapter 19 (19.6, the text of `arch-in`/`arch-out` is given only in the output block); chapter 40 (40.7 has no copy step).
- Observations where the book's description is looser than what the tools show, none affecting a step: chapter 13 (`singular` listed under `"traits"` in the IR although chapter 6 says the number is not a trait); chapter 27 (`talk to hobb` during an open conversation prints `Hobb doesn't respond.`, which 27.3 does not say); chapter 37 (the IR's `channels` list has a second entry, `main`, with no mode, gate or return); chapter 39 (`--propose` also prints a `Proposed block (not written):` section); chapter 40 (the File menu also carries `Reset Story Data…`).
- Not exercised, by instruction: Chord Writer/Ava steps; the two faults chapter 39 states (locking the win at turn 138, `put` in `needs verbs`); whether the command line has a recorder (chapter 38); hearing the sounds.
