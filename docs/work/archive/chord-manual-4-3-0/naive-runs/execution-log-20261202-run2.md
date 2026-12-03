# Execution log — The Chord Manual acceptance run

`sharpee --version` (after chapter 4's install): `Sharpee 5.8.0 · Chord 4.3.0`
Title page version line: `Chord 4.3.0, Sharpee 5.8.0` (also "Revised 1 December 2026")

## Setup

All four pre-flight checks passed before the book was opened.

1. `npm config get prefix` → `/home/node/.local` (under home; no root needed). `sharpee` was not installed at that point.
2. Playwright in `~/tools/playwright`: a three-line script launched Chromium (159.0.8154.6) and closed it.
3. `~/repos/book-test` holds `the-chord-manual-4.3.0.pdf` and `companion/`.
4. `pdftotext -v` and `pdftoppm -v` both print `22.12.0`.

Run notes (apply to the whole log):

- Project folder: `~/work/relighting`. One project for the whole run (chapter 35's two examples excepted).
- **Substitution, logged once:** I cannot hold an interactive `sharpee play .` session. Every play in this run sends the commands on standard input, one to a line, ending with `/quit`.
- The brief calls the editor "Chord Writer"; the book calls it "Chord Ava" throughout (0.8, chapter 4, chapter 38) and says in chapter 40 that Chord Writer is its earlier name. Not counted as an issue. No editor steps were attempted.
- Quoted output was compared paragraph by paragraph, ignoring only where the page wraps a line.

---

## Preface and "How to read this book"

STATUS: PASS (read only; nothing to execute).

## Chapter 1 — The shape of a story file

STATUS: PASS

- Did 1.8: made the folder `relighting`, typed `relighting.story` from the listing at the top of the chapter (two spaces a level, `↪` rows joined). The file's line numbers agree with the diagnostics chapter 4 later quotes (16:8, 25:3, 26:13, 32:3), so the blank lines were read as intended.
- Not run: the two diagnostics the chapter quotes (`lex.tab-indent`, `parse.unterminated-block`). The chapter does not tell the reader to produce them, and the command is not installed until chapter 4.

## Chapter 2 — The story header

STATUS: PASS

- The chapter says "You will not build anything in this chapter." The opening (2.4) and `about` (2.3) blocks were reproduced word for word in chapter 4's play. The "smallest header" opening (2.2) and the four quoted diagnostics belong to variants the chapter does not tell the reader to build; not run.

## Chapter 3 — The player and the start

STATUS: PASS

- `examine me` (3.1) and the opening (3.4) reproduced word for word in chapter 4's play.
- Not run: the reordered opening block (3.4: "you need not add one") and the diagnostics in 3.4 and 3.5; the chapter gives no step that produces them.

## Chapter 4 — Build, play, read an error

STATUS: PASS

- 4.1 `npm install -g @sharpee/devkit`: installed without root; ended with the install-script warning the book predicts (`esbuild`). `sharpee --version` → `Sharpee 5.8.0 · Chord 4.3.0`, as printed.
- 4.3, 4.4: gate-clean line and the whole play transcript (opening, `examine me`, `examine lamp`, `north`, `wait`, `xyzzy`) match word for word.
- 4.5 (`playble`), 4.6 (`Loge`), 4.7 (description removed): all three outputs match exactly, line and column numbers included. Story restored after each; single gate-clean line confirmed.
- 4.8: both folder errors match exactly (the two-story case was tried in a scratch folder so the project kept one story, as the section advises).
- Under the Hood `sharpee compose relighting.story -o relighting.ir.json`: both lines match (`2 entities, 0 trait(s), 0 action(s)`). This leaves `relighting.ir.json` in the project folder.
- Ambiguity (4.7, "Warnings"): the book says to delete the description "so that the header line has nothing under it". Read literally the header line `create the Lodge` would also lose `a room`. I kept `a room` (the text names only "the paragraph and the blank line above it"); that reading gave the quoted output.

> Standing note on "another story" examples. Several chapters print listings and output from "another story" (a Den, a Yard, a hook…) that The Relighting does not contain. The book prints only fragments of those stories and gives no step to build them, so they were not run; they are listed per chapter as *not run*, not as issues.

## Chapter 5 — Rooms and exits

STATUS: PASS

- Copied `chapter-05/relighting.story`; gate-clean. Walked all eight rooms. Every quoted block (first visit to the Gate Court, `look`, `south` to "The Porter's Lodge", Bell Stair, Lantern Gallery, `east` → "You can't go that way.") matches word for word.
- Not run: the Den/Attic one-way example (5.3, 5.4) and the `Cloyster`, `missing-kind-noun`, `duplicate-exit` diagnostics (no step produces them).

## Chapter 6 — Things

STATUS: PASS

- Copied `chapter-06`; gate-clean. All Relighting output matches: the "You can see a kettle, a hand lamp, and Hobb here." line, `examine lamp`, `take lamp`, `take chair`, `examine kettles`, `take hobb`, `inventory`, the spectacles sequence, `drop lamp` / `look` in the Gate Court. `examine arch`, `examine motto`, `examine arches` all find the gate as 6.4 says.
- Not run: the shelf, the curtain (`hide behind curtain`) and the quoted diagnostics — other-story examples.

## Chapter 7 — Containers and supporters

STATUS: PASS

- Copied `chapter-07`; gate-clean. All Relighting output matches: Library with the grimoire, `take book`, `put book on desk`, the crate sequence, "There's no room in the crate.", `put lens in lantern`, `open press` (empty), the chair sequence, `put kettle on chair` and the `look` after it.
- Not run: the bell jar and the `unlisted` table (other-story examples).

## Chapter 8 — Doors, locks and keys

STATUS: PASS

- Copied `chapter-08`; gate-clean. The whole chain in 8.3, the wrong key, and 8.7's close / lock / `east` match word for word.
- Not run: 8.4's `opens when unlocked` variant (the book says The Relighting leaves the line out and gives no step to add it), 8.6's key-ring draft, the two diagnostics in 8.1–8.2.

## Chapter 9 — What things can do: the trait words

STATUS: PASS

- Copied `chapter-09`; gate-clean. All Relighting output matches: the `inventory` with the coat, `take off coat`, `wear coat`, `examine book`, `read book`, both `eat cake` turns, `pull rope`, `take rope`, `take cup` / `drop cup`, `read coat`, `eat coat`.
- Not run: hat and cap, trolley, tassel, wireless (all "from the other story").

## Chapter 10 — Light, dark and the other senses

STATUS: PASS

- Copied `chapter-10`; gate-clean. All Relighting output matches: the grue line, dark `look`, `examine crate`, `up`, both `light lamp` wordings, lit Undercroft, `extinguish lamp`, `light taper`, and 10.6's drop / up / down.
- Not run: the tin with cheese, clock and sock (`smell`, `listen`, `listen to tin`) and 10.4's night-vision Ansel "in the Cellar" — other-story examples.

## Chapter 11 — Regions

STATUS: PASS

- Copied `chapter-11`; gate-clean. `examine tower` from both rooms of the Grounds and from the Cloister, and the walk through Stack 1–3 to "You can't go that way.", match word for word.
- 11.7's deliberate break (kettle `in the Grounds`): output matches exactly, including `150:3`. Kettle put back; gate-clean.

## Chapter 12 — Ways that are closed, hidden or strange

STATUS: PASS

- Copied `chapter-12`; gate-clean. `up` at the grille, `examine hearth`, the passage without a lamp (grue line) and with a lit lamp (Undercroft), and "I don't understand that." in the Undercroft all match.
- 12.2: took out the `up is blocked` line, walked up and stepped off (`east`): the phrase and `[The story has ended. RESTART, RESTORE or UNDO]` match. Line put back; gate-clean.
- Not run: the Study/Vault hidden exit (other-story example) and the `missing-phrase` diagnostic.

## Chapter 13 — States

STATUS: PASS

- Copied `chapter-13`; gate-clean. `read page` matches word for word.
- 13.4 experiment: added `change the iron grille to lifted` to the start block, built, walked to the Bell Stair, `up` → Lantern Gallery text matches. Line taken out again; gate-clean.
- Under the Hood: `sharpee compose relighting.story -o relighting.ir.json`; the grille's entry has `"states": ["standing", "lifted"]` and `"statesReversible": false`, as described.
- Not run: the sluice, the dial (`set dial to low` / `middling`) and the `probe.story` diagnostics — other-story examples.

## Chapter 14 — Reacting to the player: on and after

STATUS: PASS

- Copied `chapter-14`; gate-clean. All Relighting output matches: `take kettle`, `search` / `take spectacles`, `give spectacles to hobb`, `eat cake` with the caraway line, the Library's once-only ink line (and its absence on a second entry), `read page`, `pull rope`, `push grille`, `pull grille`.
- Under the Hood: ran `sharpee test .` inside `companion/chapter-14`. It prints a heading `Derived rule tests (ADR-356): 11 rule paths` with lines such as `✓ kettle · on taking`, as the box says.
- Not run: `set dial to high` (other story); `put lens in lantern` → `lens-seated` cannot be reached in this chapter's story (stair sealed) and the chapter quotes no output for it.

## Chapter 15 — What a clause can say and do

STATUS: PASS

- Copied `chapter-15`; gate-clean. All output matches: `light lamp` refused before the page is read, `eat cake` refused in the Lodge and allowed in the Gate Court, `light candles` and the `look` that shows the unbind page, both `read page` turns, `light lamp` / `down` in 15.7.
- Under the Hood: `sharpee test .` in `companion/chapter-15` lists `✓ hand lamp · on lighting · refused no-such-word` and `✓ seed cake · on eating · refused cake-watched`, as quoted.

## Chapter 16 — Conditions

STATUS: PASS

- Copied `chapter-16`; gate-clean. Both `examine grimoire` turns and both `read hush page` turns (blank, then "(first taking the hush page) / Taken. / The third working…") match word for word.
- Under the Hood: the IR's `conditions` holds `lantern-ready` as an `and` with two branches and `faded-page` with `"open": true`, as described.

## Chapter 17 — Choosing between outcomes

STATUS: PASS

- Copied `chapter-17`; gate-clean. `examine cistern`, four `pull rope` turns (cycle of three, then round again) and four `examine grille` turns match word for word.
- Under the Hood: `sharpee test .` in `companion/chapter-17` lists `spark page · on reading · when legible`, `… when learned`, `iron grille · after examining · the third time`, and `◌` lines for arms it could not arrange.

## Chapter 18 — Counting, scoring and ending

STATUS: PASS

- Copied `chapter-18`; gate-clean. `score` after the page (5 of 25, Latecomer), `light candles` with the rank line, `score` (10 of 25, Second-Year) and the fourth `pull rope` ("Your palms have begun to object.") match.
- 18.6: made `relighting-endings` beside the project with a copy of the story and the four start-block lines; `put lens in lantern` and the losing `light lantern` match. With `change the lens to sound` added, the winning `light lantern` matches, rank line included. The main project's story was left as the companion's.
- Not run: the vial (`drink vial`), other-story example; the `rank-above-max` diagnostic.

## Chapter 19 — Time

STATUS: PASS

- Copied `chapter-19`; gate-clean. The timer's three lines after `read page` (`light lamp`, `east`, `down`), the thaw over two turns with the rank line, `read mend page`, `score` (15 of 35, no bell line after it), and both `examine blue flame` turns match; the closing bell line differed only in which of the three bell sentences came up (accepted variation).
- 19.4: in a fresh play with nothing but `wait`, the warning came on the 50th `wait` and the dusk ending on the 80th, both worded as printed.
- Under the Hood: the IR's sequence has `"narration": "broadcast"` (see below) and the timer lists its named turns in order.
- Not run: 19.6's region clauses ("The Relighting uses neither clause"; phrases `arch-in` / `arch-out` are not printed as listings), the squib's fuse.

## Chapter 20 — Phrases

STATUS: PASS

- Copied `chapter-20`; gate-clean (story-version 0.4.0). Three `light lamp` refusals cycle in the printed order; Hobb's three sayings came in order on three entries to the Lodge; `examine gate` prints the motto on three lines with the printed relative indentation; `north` to the Bell Stair shows the grille sentence; `examine bell` → "By your count that makes 3, and it is not tired."; the Lodge with the bell tolling prints the `hobb-deafened` line.

## Chapter 21 — A thing's own words

STATUS: PASS

- Copied `chapter-21`; gate-clean. `examine lamp` unlit and lit, the candles before and after lighting, the Lodge with Hobb's `present` sentence, and `examine lens` match; only the closing bell sentence varied (accepted variation).
- Not run: the `the candles are lit` diagnostics (21.1 describes the error but gives no step to make it); the cat's `disappeared` (other story).

## Chapter 22 — Changing the standard messages

STATUS: PASS

- Copied `chapter-22`; gate-clean. `sharpee messages` prints one count line (`Message catalog: 885 overridable messages (en-US)`) and the list as one long line; the four entries the chapter quotes (`taking-taken`, `going-too-dark`, `lighting-lit`, `taking-taken-from`) are there character for character. Sent the list to a file to search it, as 22.1 suggests.
- All output matches: the new `down` in the dark, dark `look`, three `wait` variants in order, `take lamp` → "You take it.", `push grille` asleep and waking (with the timer's "strikes once" line on the same turn as printed), and both kettle refusals.
- Not run: `import "books"` (22.9 — no `books.chord` is printed and the build step does not use one); the `taking-takn` diagnostic.

## Chapter 23 — New verbs

STATUS: PASS

- Copied `chapter-23`; gate-clean. `spark` with no target, the workings before their pages, `hush bell` in the Library ("You can't see any bell here."), `spark lamp` / `spark grimoire` after the page, `gnusto`, the four `remember` / `recall` turns all match. `light lamp` still lights the lamp, as 23.13 says.
- Not run: `scrawl`, `shout` (the chapter says The Relighting does not use them; `shout` → "I don't understand that." in this story at every point, consistent with that), the two diagnostics.

## Chapter 24 — New kinds of thing

STATUS: PASS

- Copied `chapter-24`; gate-clean. Played the game to its win for the first time, in the order 24.10 gives. Every quoted reply matches: `spark lamp` twice, `light lamp` refused by the trait (with the timer's "strikes once" line, as printed), `spark candles` with the rank line, `unbind grille` while the bell tolls, `hush bell`, `unbind grille` with "the rank of a Journeyman", `mend spectacles`, `mend lens`, `examine lens`, `spark lantern` with no lens, and the winning `spark lantern` ("Lamplighter", story ended).
- Played again leaving the lens cracked: the losing ending prints as in chapter 18.
- Under the Hood: the IR's `wick` trait has `"routing": "capability"` on its sparking clause.
- Not run: the burner/brazier `data` example (other story).

## Chapter 25 — Bending the standard grammar

STATUS: PASS

- Copied `relighting.story` and `synonyms.chord` from `chapter-25`; gate-clean. `sit on chair` / `exit`, `light lamp` before the page (refused) and after it, `light lamp with taper`, `quiet bell`, and the whole plain-word winning walk match. The Journeyman line came on `fix spectacles`, as 25.7 predicts (25.1 quotes the same reply without that line; 25.7 explains why it moves).
- Under the Hood: IR has `grammarRemovals` with one entry and `grammarExtensions` with four (sparking, mending, hushing, entering).
- Not run: the `ignite` removal diagnostic.

## Chapter 26 — People who act

STATUS: PASS

- Copied `chapter-26`; gate-clean (story-version 0.5.0). Followed 26.5's walk. All Relighting output matches: Hobb closing the press after `take key` and after `open press`; the Refectory with Tamsin; `examine tamsin` with the pronoun phrase and her sorting line; "Tamsin Vey leaves to the west."; `light lamp` bringing the wisp; `east` with "The wisp follows you."; "Tamsin Vey enters from the east." on the first tolling turn; then, two waits later, `north` to the Bell Stair exactly as printed, followed by her push and her pry bar on the next two turns; `talk to hobb` → "Hobb doesn't respond." Only the cycling `wait` sentence and the bell sentence varied (accepted variation).
- Not run: Sam's pronoun set, the cat and the watchman, Nell's plan (other-story examples).

## Chapter 27 — Asking and telling

STATUS: PASS

- Copied `chapter-27`; gate-clean. All replies match: both greetings and `goodbye`; Hobb on the dimming, Tamsin, the kettle, the lantern, gnusto (`ask` and `tell` alike); the bell row refusing before the bell has rung; the overridden unknown-topic line; `ask hobb for the kettle`; `consult grimoire about gnusto`; `look up cheese in grimoire`; "Tamsin Vey doesn't respond."; with the bell tolling, `ask hobb about the bell` → answer, "Hobb gives the hush page to Ansel.", and a second ask with nothing handed over; `read hush page`. Tamsin, asked about her brass in the Refectory, answers and does not go on with her rounds (27.3.1).
- The beat in front of Hobb's answers was a different one of his three from the page's in three places (27.1 says it will be; accepted variation).
- Not run: the `duplicate-topic`, `topic-entity-collision` and "no character model" errors (other-story examples).

## Chapter 28 — Conversations with a shape

STATUS: PASS

- Copied `chapter-28`; gate-clean. Three plays. (a) Asked about the page, the porter (table answer plus the parting line), the stair (resuming line), the page again (price), `say maybe`, `yes`: every reply matches, conclusion included; then `ask tamsin about the price` → "We have dealt…"; brass asked once and again as printed. (b) `ask tamsin about the price` before the thread → refusal plus her sorting line on the same turn; after the first beat a `wait` was answered with her price; `no` and the conclusion; the concluded thread gives the stock line; the price row re-opens the exchange; `agreed`; then "We have dealt…". (c) Hobb: `last night` → stock line, `the dimming`, `last night` → the story; Tamsin's silence line came on the second `wait` after the brass answer, as printed.
- Only Hobb's beat differed from the page's (accepted variation).

## Chapter 29 — Inner lives

STATUS: PASS

- Copied `chapter-29`; gate-clean. Before reading the spark page: `ask hobb about last night` → the "small print" refusal; after `give spectacles to hobb`, `talk to hobb` and `ask hobb about last night` answer as printed. Both of Tamsin's answers about magic (wary, then warmer after the bargain) match. With the bell tolling Hobb answers "with one hand over an ear" and hands over the hush page; after `hush bell` his next answers carried no sentence of manner, and a few turns later the calm beats were back, as 29.1.2 describes.
- Only Hobb's beat differed from the page's in two replies (accepted variation).
- Tester's own slip, not the book's: in my first play I struck the bargain before reading the spark page, so `read page` asked "Which do you mean: the unbind page or the spark page?". 29.5 says to do the Hobb steps "before you read the spark page" and does not order the bargain; replayed with the page read first.
- Not run: Nell and Tom's `spreads` example (other story).

## Chapter 30 — Principles

STATUS: PASS

- Copied `chapter-30`; gate-clean. `ask hobb about the dimming`, then `last night` → "Hobb gives that some thought, and gives it back.", then `spectacles` → the "face is a face" answer; after `give spectacles to hobb`, `ask hobb about last night` → the story, as printed. Only the beat differed (accepted variation).
- Not run: Cy (other-story example); 30.5's table of seven people is not a step.

## Chapter 31 — More than one protagonist

STATUS: PASS

- Copied `chapter-31`; gate-clean. Read the page and played four turns: the `hobb-wakes` passage came on the fourth (`light lamp with taper`), exactly as printed. As Hobb: `look` (the Lodge without its porter), `inventory` ("You aren't carrying anything at all." — one of the three stated variants), `take kettle` → "You take it.", `north` → "Not with that going on…", `examine newspapers` → the page found and "You are Ansel…"; then `look` in the Library with the wisp. Back in the Lodge as Ansel, `examine newspapers` does nothing extra and `ask hobb about the bell` hands over the hush page.

## Chapter 32 — Machines

STATUS: PASS

- Copied `chapter-32`; gate-clean (story-version 0.6.0). On the roof: `turn crank` (leaves part), `turn crank` with the seat empty (bare reply), `push crank` (pawl), `spark lantern` with the lens seated and shutters shut (the "brass bud" refusal), `turn crank` (pawl, then the shutters fold back), then the win. Every quoted reply matches word for word; `examine shutter` shows each detail sentence in its state.

## Chapter 33 — Vehicles

STATUS: PASS

- Copied `chapter-33`; gate-clean. Carried the lens to the Bell Stair: the grille's phrase answered while the grille stood, and "The lens is as wide as a cartwheel…" after it was lifted. Gave the lens to the hoist before the grille was lifted (found one floor up in the Library) and after (found in the Lantern Gallery). `put lens in hoist` / `look`, the Gallery `look`, `put lens in lantern` (with "The book hoist pulls away."), `enter hoist` / `look` all match word for word.
- Not run: tram, balloon, cart, barge (other-story examples).

## Chapter 34 — Open water and open ground

STATUS: PASS

- Copied `chapter-34`; gate-clean. Won as far as the roof (the Lantern now prints its phrase and does not end the story), went down through the water gate (shut before the Hall is awake, open after), and crossed. `enter skiff`, `steer east`, `wait`, `make sail`, both `look` views with their bands and bearings, the beacon-near line, "The skiff arrives at the Beacon Isle." on the turn the book says, and `spark beacon` with the Lamplighter line and the ending: all match word for word (the `wait` sentence is the cycling one).
- Not run: the raft and the bottle (other-story examples).

## Chapter 35 — The opt-in systems

STATUS: PASS

- No companion folder, as the chapter says. Made `cellar` and `yard` beside the project and typed each story from the page; both are gate-clean.
- Cellar: `attack rat` → "You land a solid blow on the rat, dealing 1 damage!", `take poker` → "Taken.", then `attack rat with poker` → "You swing at the rat but miss!" and on the next attack "You have slain the rat!". The fight was rolled differently from the page's, as 35.2 says it will be; every line is one the chapter quotes.
- Yard: nine `wait`s. "You could eat." on the 2nd, "You are hungry now…" on the 4th, "You have starved to death." and the ending on the 9th, exactly as printed.

## Chapter 36 — Sound, music and pictures

STATUS: PASS

- Copied `relighting.story` and the `assets` folder from `chapter-36`; gate-clean. The folder holds `audio/toll.mp3`, `audio/lapping.mp3`, `audio/catch.mp3` and `img/lantern-lit.png`, the paths the declarations name.
- `light lamp` ends with "The wick takes with a small dry sound, like a page turned." The turn the bell begins prints the Hobb passage and then the wisp's flinch, as printed. As Ansel in the Library, the third `wait` after the newspapers printed "Somewhere in the Hall, iron complains about iron."; waiting in the Cloister instead printed "Iron shrieks on iron, close by, and stops." by itself after a `wait`; walking north on that turn gave the Bell Stair block exactly as printed. Nothing plays in the terminal, as the chapter says.
- Not run: the gramophone and curtains (other-story example).


## Chapter 37 — The page the player sees

STATUS: PASS-WITH-ISSUES

- Copied `relighting.story`, `relighting.config.json` and the `browser` folder from `chapter-37`; gate-clean. `sharpee build relighting.story` printed the block in 37.2 line for line, without the "Minted" line (as 37.9 says), with `Wired 2 theme(s): paper, modern-dark`, `Copied relighting.css`, `Copied assets/ (2 entries)`. `npx serve dist/web/relighting` served it (`http://localhost:3000`).
- Playwright (Chromium), on the served page:
  - Opens on the prologue and title in the `paper` theme; **Morning** stands in bold over the first room.
  - Settings → Theme lists Classic, Paper, Modern Dark.
  - Played to the Library; `read spark page` shows **Afternoon** in bold and *The Hall has noticed you.* in italics above "(first taking the spark page)", exactly as 37.2 prints. A side column opens with `workings` / `spark: wakes a flame`.
  - Chose Modern Dark, reloaded: the theme was kept (`localStorage` key `relighting-theme` = `modern-dark`, beside `relighting-save-autosave` and `relighting-saves-index`); the transcript came back ending `[Session restored]`; the status line reads LIBRARY; the workings panel still has its one line.
  - Played on to the end. The panel held the four lines in the order printed (spark, unbind, hush, mend) when the Lantern was lit.
  - Recordings and picture: `audio/catch.mp3` (HTTP 206) on `light lamp`, `audio/toll.mp3` (206) when the bell began, `audio/lapping.mp3` (206) on `enter skiff`, `img/lantern-lit.png` (200, 960 px wide, shown in `#sharpee-media`) on `spark lantern`, hidden again on `spark beacon`. No failed request, no console error, no page error.
- **Issue (story output, seen while playing this chapter's story to its end; it bears on 31.2 and 31.6, and is not on a path the book itself prints).** 31.6 says "Read the spark page and play four more turns… it expires on the fourth", and 31.2 says "The platform does not announce the change, and it does not describe the new room." The book's own fourth turn is `light lamp with taper`, and with that turn chapter 31 reproduced exactly. In this chapter's play-through my fourth turn was a move (`down`, Cloister → Undercroft), and the turn printed the new player's room name over the old player's room, and a mangled list line, in the browser and in the terminal alike:

  ```
  > down
  The Porter's Lodge
  Low vaults on squat pillars, running off under the whole of the hall. The air is cold and smells of stone. The steps go back up.

  Ansel can sees a book hoist and a crate here.

  In the lodge, an old man who was not asleep opens his eyes.

  You are Hobb, and that is the bell. […]

  Where the lamplight falls on it, the ice in the cistern begins to sweat.

  The tower bell tolls.

  The wisp follows you.
  ```

  "The Porter's Lodge" heads the Undercroft's description, the list reads "Ansel can sees…", and "The wisp follows you." is said to Hobb. The book gives no warning that the fourth turn should not be a move. Not investigated further. (Full terminal turn kept in `~/work/out/ch37term.txt`.)

## Chapter 38 — Test trees

STATUS: PASS

- Copied `relighting.story` from `chapter-38` (gate-clean). Made `relighting.tests` by hand with the manifest of 38.2 and the three skip cards of 38.3, keys in alphabetical order, two spaces to a level.
- 38.4 `sharpee test . --json --capture-output > records.txt`: exit 0; one JSON record to a line; the derived-test report still printed in the terminal. The `take lamp` record is the book's, field for field (`elapsedMs` apart): `"input":"take lamp","passed":true,"expectedFailure":false,"skipped":true,"cardId":"card0002","actualOutput":"You take it.","turn":1,"assertionResults":[{"description":"[SKIP]","passed":true,"message":"Skipped"}]`.
- 38.5/38.6 with the whole `mainline.json`: `✓ main line` / `3 cards passing, 4 assertions passing`, exit 0. With `"contains": ["Taken."]` on the `take lamp` card: the failure block of 38.6 word for word, exit 1; card put back.
- 38.7 with `onward01.json` and `thecake1.json`: `✓ main line` / `✓ eat cake` / `6 cards passing, 9 assertions passing` / `5 commands (5 authored + 0 replayed), 1 restored at a fork`.
- 38.11 break: changed "You find you cannot." to "You decide against it." under `cake-watched`. Output: `✗ eat cake — eat cake: Output does not contain "You find you cannot."` with the story's sentence under it, `5 cards passing, 8 assertions passing, 1 card failing, 1 assertion failing`, exit 1. Sentence put back; tree green again.
- Replaced my `relighting.tests` with the folder from `chapter-38` (the step names it). `sharpee test .`: the seven lines of 38.9 in the book's order, `182 cards passing, 275 assertions passing`, `181 commands (181 authored + 0 replayed), 6 restored at a fork`; `Rule paths exercised: 53 / 134` with 81 lines under it; `Endings reached: 2 / 3`, `relighting.story:314 · night-falls (lose)`, `Rooms entered: 13 / 13`.
- 38.10 lens: header block as printed (`6 of 13 declared`, the seven "not reached" lines, `phrases examined 346`, `Not answered 147, Described 26, Singular/plural 1`); my time was `0.6s of 30s` (run-specific, as the book says). The `"hobbs"` Singular/plural finding is in the Lodge section and reads as printed. The Gate Court block matches line for line, including `(1 more hidden as not-a-thing; --all shows them)` and `(13 listed above under "seen in more than one room")`. Closing three lines as printed.
- `sharpee lens examinable .`: first line names its seed (`(seed 1209)`), clock `0.6s of 120s`.
- Not reproduced, because the book gives no step for it: the "not in canonical form" refusal of 38.3. Not tried, as instructed: the statement that the command line has no recorder.

## Chapter 39 — Claims

STATUS: PASS

- Copied `relighting.story` from `chapter-39`; it is byte-for-byte the chapter-38 story, as 39.11 says. Tree left as chapter 38 left it.
- Ambiguity resolved (39.1): the book prints the "no line" listing but not the command that produced it. I typed `sharpee claim winning1`, the name in the quoted message. Output matched the block exactly (seven lines, `thelodge   talk to hobb` first).
- `sharpee claim thelodge --at 82`: heading and first ten facts as printed; twenty-three more lines follow, as the book counts; closes `Lock one with: sharpee claim thelodge "<fact>" --at 82`.
- 39.2: with `--propose` the command wrote nothing (it prints the block under "Proposed block (not written):" where the "Written:" lines otherwise go). Without it: the report of 39.2 word for word, including `Pinned "the ward on the stair can be lifted" on card b7wicd1b.` The manifest, the card in `thebell1.json` and `relighting.claims.chord` are as printed in 39.2–39.3.
- 39.4: with `raised` for `lifted` in the claims file, `sharpee test .` printed the refusal as quoted (`relighting.claims.chord:7:24 [claims.state-unknown] …`). Restored.
- 39.5: `claims: 1 of 1 held (seed 42)` / `0 walks` / HELD line / lock line, between the three counts and the lens.
- 39.7: added "the story can be won" by hand and the `locks` key on card `bjhmo3xt` in `winning1.json`: `claims: 2 of 2 held (seed 42)` and the four lines after it as printed. A claim added with no blank line above it gave the refusal as quoted (`relighting.claims.chord:17 · claim the story can be won — the next block follows without a blank line`).
- 39.8/39.11: with the second cake claim: the `3 of 3 held` block of 39.11 word for word (`17 states, 20 commands, stopped: all-claims-settled`; `by walk at depth 3: take seed cake / north / eat seed cake`). With its `needs rooms` cut to the Lodge: `claims: 2 of 3 held, 1 unproven`, `161 states, 239 commands, stopped: max-depth-reached`. Gate Court put back. With both cake claims in the file: the `3 of 4 held, 1 unproven` block of 39.8 word for word; the Lodge claim then taken out again (39.10).
- 39.9: `sharpee test . --verbose` prints `Claims budget per walk: 120s, 500000 states, depth 80`.
- 39.6/39.11 break: took `change it to lifted` out of the `ward` trait. The run took 4m02s. `✗ main line — unbind grille: State assertion failed: the iron grille is lifted. the iron grille is "standing", expected "lifted"` with the story's sentence under it; 35 cards failing (the book's one plus thirty-four); `claims: 1 of 3 held, 2 unproven`, `3 walks`, both big walks `stopped: max-seconds`; `lock "the ward on the stair can be lifted" at line "main line" at turn 82 — NOT held there: the iron grille is standing`. State and command counts differ from 39.6 (9415/50844 against 10919/59767), which the book allows for a walk stopped by the clock. Line put back; `3 of 3 held`, exit 0.
- Not reproduced, because the book gives no step: the `hush bell` line of 39.6 ("a lock pinned, on purpose, one card too early") and the shared-`needs` listing of 39.9. Not tried, as instructed: `sharpee claim` on the win at turn 138, and `put` on a `needs verbs` line.

## Chapter 40 — Publishing

STATUS: PASS

- `sharpee ifid generate` printed one identifier of the printed shape (`C16999A1-F961-4133-A154-BB10E1817056`).
- Copied `relighting.story` from `chapter-40`: against chapter 39's it differs in its opening comment, `story-version: 1.0.0` and `publish-source: yes`. The header has `ifid: C24E29F8-C36B-4F55-9FE9-B6D75AE7133D` under `id:`, the same value as `relighting.config.json`, as 40.1 prints. Gate-clean.
- `sharpee test .`: seven lines green, `claims: 3 of 3 held (seed 42)`.
- Terminal opening: the version is the last of the four lines (`Story v1.0.0`), as 40.2 says.
- `sharpee publish relighting.story`: the report of 40.4 line for line (timing apart), including `Validated relighting.story (gate-clean) and shipped its source (`publish-source: yes`)`, `Shipped 1 import fragment(s) → imports.json`, `Copied index-testing.html (IDE testing surface — excluded from publish)`, `Output: dist/relighting.zip (0.8 MB)`, `Unzip anywhere and open index.html, or upload the zip to itch.io.`
- `unzip dist/relighting.zip -d ../relighting-published`: the fourteen files of 40.5, same names, same order. No `game.js.map`, no `index-testing.html`, no test tree, no claims file.
- `npx serve .` inside the unzipped folder; Playwright (Chromium) played from the lodge to the beacon. The page opens with the four lines in the order 40.2 prints (`The Relighting` / `Story v1.0.0` / the blurb / `By The Sharpee Project`), `paper` theme. Chapter titles Morning, Afternoon, Dusk and The Crossing appear; the workings panel ends with its four lines; the page ends `[The story has ended. RESTART, RESTORE or UNDO]`. Loaded: `audio/catch.mp3` (206), `audio/toll.mp3` (206), `img/lantern-lit.png` (200, 960 px wide, shown from `spark lantern` until `spark beacon`), `audio/lapping.mp3` (206). No failed request, console error or page error.
- Not reproduced, because the book gives no step: the "has no identity" refusal of 40.4.

## Appendices

Read, not run. The version line in the appendices reads "Sharpee 5.8.0 · Chord 4.3.0" wherever it appears, matching `sharpee --version`.

## Totals

| Status | Chapters |
|---|---|
| PASS | 39 (chapters 1–36, 38, 39, 40) |
| PASS-WITH-ISSUES | 1 (chapter 37) |
| BLOCKED | 0 |

The Preface is also PASS (read only), and is not counted as a chapter.

DEVIATION entries: 0

Issues logged: 1 — the turn on which the player becomes Hobb, when that turn is a move (logged under chapter 37; bears on 31.2 and 31.6).

Ambiguities resolved and logged: 2 (4.7 "so that the header line has nothing under it"; 39.1 the command behind the "no line" listing).

By the definition in the brief the run is **not clean**: one chapter is PASS-WITH-ISSUES.
