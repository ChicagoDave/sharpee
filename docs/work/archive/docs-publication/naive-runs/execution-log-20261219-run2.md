# Execution log — The Chord Manual acceptance run

    $ sharpee --version
    Sharpee 5.8.2 · Chord 4.4.0

Title page version line: `Chord 4.4.0, Sharpee 5.8.2` (Revised 19 December 2026)

## Setup

1. `npm config get prefix` → `/home/node/.local` (under home). OK.
2. Playwright in ~/tools/playwright: three-line script launched Chromium (159.0.8154.6) and closed it. OK.
3. ~/repos/book-test holds `the-chord-manual-4.4.0.pdf` and `companion/`. OK.
4. `pdftotext -v` / `pdftoppm -v` → 22.12.0 each. OK.

Run notes:
- Project folder: `~/relighting` (book: "anywhere you keep your own work").
- `sharpee play .` could not be held as an interactive session; throughout this run the commands are sent on standard input, one to a line, ending with `/quit` (substitution logged once, here).

## Preface / How to read this book
STATUS: PASS (read only; nothing to run)

## Chapter 1 — The shape of a story file
STATUS: PASS
- Typed the listing into `~/relighting/relighting.story`, joining `↪` rows as 0.7 instructs. No issues. (The diagnostics quoted in 1.2/1.3 are not steps and were not provoked.)

## Chapter 2 — The story header
STATUS: PASS
- Nothing to build ("You will not build anything in this chapter"). The `about` block (2.3) and the opening (2.4) were reproduced word for word in chapter 4's play. The 2.2 "smallest header" output and the 2.1/2.6 diagnostics need edits no step asks for; not reproduced.

## Chapter 3 — The player and the start
STATUS: PASS
- `examine me` and the opening (3.4) reproduced word for word in chapter 4's play. The reordered-opening output (3.4) and the 3.5 diagnostics need edits the chapter does not instruct ("you need not add one"); not reproduced.

## Chapter 4 — Build, play, read an error
STATUS: PASS
- `npm install -g @sharpee/devkit` ended with the install-script warning the book predicts (esbuild). `sharpee --version` → `Sharpee 5.8.2 · Chord 4.4.0`.
- 4.3 check, 4.4 play (opening + five commands), 4.5 `playble` (2 errors, lines 32:3 and 25:3), 4.6 `Loge`, 4.7 warning (16:8), 4.8 both folder errors, and the Under the Hood `compose -o` all matched the book word for word (paths aside).
- Note: the Under the Hood step leaves `relighting.ir.json` in the project folder; the book does not say to remove it, so it stays.

## Chapter 5 — Rooms and exits
STATUS: PASS
- Copied `chapter-05/relighting.story`; gate-clean. All four Relighting transcript blocks (5.6, 5.7, 5.8) reproduced word for word; all eight rooms walked. (The 5.4 `> down` block belongs to the Den/Attic illustration, which is not part of the story; not run.)

## Chapter 6 — Things
STATUS: PASS
- Copied `chapter-06/relighting.story`; gate-clean. Every Relighting transcript block reproduced word for word (6.1, 6.2, 6.3.1, 6.3, 6.6, 6.7, 6.8); `examine arch` / `motto` / `arches` all find the gate as 6.4 says. The "examine everything" step was done; unkept promises answer "You can't see any such thing." as the book says they will. (The curtain / `hide behind` block is "from another story"; not run.)

## Chapter 7 — Containers and supporters
STATUS: PASS
- Copied `chapter-07/relighting.story`; gate-clean. All Relighting transcript blocks reproduced word for word (7.1, 7.2, 7.3 in a new game, 7.4, 7.6, 7.7), and the walk Undercroft → crate → roof → `put lens in lantern` works. (Bell jar / table are "from another story"; not run.)

## Chapter 8 — Doors, locks and keys
STATUS: PASS
- Copied `chapter-08/relighting.story`; gate-clean. 8.3 (locked, key chain, closed/open, wrong key) and 8.7 (close, lock, `east`) reproduced word for word. (8.4 `opens when unlocked` is a line "The Relighting leaves … out"; 8.6 is a draft that no longer exists; neither run.)

## Chapter 9 — What things can do: the trait words
STATUS: PASS
- Copied `chapter-09/relighting.story`; gate-clean. Inventory/coat (9.1), grimoire (9.2), seed cake (9.3), bell rope (9.4), cup (9.5), `read coat` / `eat coat` (9.9) reproduced word for word; `read margin` works as 9.2 says it must. (Hat/cap, trolley, tassel, wireless are "from another story"; not run.)

## Chapter 10 — Light, dark and the other senses
STATUS: PASS
- Copied `chapter-10/relighting.story`; gate-clean. 10.1 (dark Undercroft, grue line, `look`, `examine crate`, `up`), 10.2 (light / extinguish / relight, `light taper`), 10.6 (leave the lit lamp and come back) reproduced word for word. (Tin/cheese/clock are "from another story"; not run.)

## Chapter 11 — Regions
STATUS: PASS
- Copied `chapter-11/relighting.story`; gate-clean. Tower from each side of the arch (11.3) and the stacks walk (11.5) reproduced word for word. Kettle placed `in the Grounds`: diagnostic matched the book exactly, including `150:3`; restored, gate-clean.

## Chapter 12 — Ways that are closed, hidden or strange
STATUS: PASS
- Copied `chapter-12/relighting.story`; gate-clean. 12.1 `up` refusal, 12.4 hearth / dark squeeze / "I don't understand that." in the Undercroft, and 12.5 lit squeeze reproduced word for word.
- 12.2: removed the `up is blocked` line (line 111) as told, walked up, `east`; output matched the book; put the line back, gate-clean.

## Chapter 13 — States
STATUS: PASS
- Copied `chapter-13/relighting.story`; gate-clean. `read page` (13.8) reproduced word for word; `up` at the Bell Stair is still refused, as "nothing has changed" implies.
- 13.4 experiment: added `change the iron grille to lifted` to the start block, `up` printed the Lantern Gallery exactly as quoted; line removed, gate-clean.
- Under the Hood: `compose -o relighting.ir.json`; the grille's entry has `"states": ["standing","lifted"]` and `"statesReversible": false`, as described. (Sluice, dial and `probe.story` diagnostics are from other stories; not run.)

## Chapter 14 — Reacting to the player: on and after
STATUS: PASS
- Copied `chapter-14/relighting.story`; gate-clean. Kettle refusal, `read page`, `pull rope`, `push`/`pull grille`, `give spectacles to hobb`, Library first entry, `eat cake`, `search`/`take spectacles` all reproduced word for word.
- Under the Hood: ran `sharpee test .` inside `companion/chapter-14` as told. It printed `✓ main line`, `25 cards passing, 35 assertions passing`, and a list headed `Derived rule tests (ADR-356): 11 rule paths` with lines such as `✓ kettle · on taking`, as the box says. (The dial block in 14.6 is from another story; not run.)

## Chapter 15 — What a clause can say and do
STATUS: PASS
- Copied `chapter-15/relighting.story`; gate-clean. `light lamp` refusal (15.1), `eat cake` refusal (15.2) and the cake eaten in the Gate Court, `light candles` / `look` (15.4), `read page` twice (15.5), and the ordered opening walk ending `light lamp` / `down` (15.7) all reproduced word for word. Giving Hobb the spectacles prints the same phrase as chapter 14.
- Under the Hood: `sharpee test .` in `companion/chapter-15` lists `✓ hand lamp · on lighting · refused no-such-word` and `✓ seed cake · on eating · refused cake-watched` under `Derived rule tests (ADR-356): 21 rule paths`, as the box says.

## Chapter 16 — Conditions
STATUS: PASS
- Copied `chapter-16/relighting.story`; gate-clean. Both `examine grimoire` blocks and both `read hush page` blocks reproduced word for word, in the order 16.8 prescribes (third stack first, then the spark page).
- Under the Hood: IR `conditions` holds `lantern-ready` as an `and` with two operands (subject/object each) and `faded-page` with `"open": true`, as described.

## Chapter 17 — Choosing between outcomes
STATUS: PASS
- Copied `chapter-17/relighting.story`; gate-clean. `examine cistern` (17.3), four `pull rope` (17.4, cycling returns to the first arm on the fourth), four `examine grille` (17.5) reproduced word for word.
- Under the Hood: `sharpee test .` in `companion/chapter-17` prints `✓ spark page · on reading · when legible`, `… when learned`, `✓ iron grille · after examining · the third time`, and the cistern's three arms as `◌ … SKIPPED subject-unreachable: cistern is not in the player's sight after arranging`, all as the box says.

## Chapter 18 — Counting, scoring and ending
STATUS: PASS
- Copied `chapter-18/relighting.story`; gate-clean. Fourth `pull rope` (18.1), `score` 5 of 25 (18.3), `light candles` with the rank line (18.4), `score` 10 of 25 (18.8) reproduced word for word. (The `says rank-second-year` example "does not go into your story"; the vial is from another story; neither run.)
- 18.6: made `~/relighting-endings` beside the project, copied the story in, added the three start-block lines; the losing ending matched word for word. Added `change the lens to sound` as the last line; the winning ending matched word for word, including "You have risen to the rank of a Second-Year." Took the lines out of the copy again.
- Ambiguity resolved (18.6): "Take them out of the copy again" — the book does not say what to do with the `relighting-endings` folder afterwards. I left it in place, restored to the chapter's story.

## Chapter 19 — Time
STATUS: PASS
- Copied `chapter-19/relighting.story`; gate-clean. The walk (read page → `light lamp` creak → `east` sway → `down` strike + sweat → `examine cistern` thaw, break-up, toll, rank) matched 19.1/19.2 word for word; `read mend page` works; `score` → "15 out of 35 … Second-Year" with no bell line after it, as 19.8 says. Both `examine blue flame` blocks (19.5) matched (bell variant aside).
- 19.4: with nothing but `wait`, "The light has turned…" came on the 50th command and the dusk ending on the 80th, word for word.
- Under the Hood: IR lists the `waking` timer's named turns in order and the sequence with `"narration": "broadcast"`, as described. (19.6's region-crossing transcript is for clauses "The Relighting uses neither" of; not run.)

## Chapter 20 — Phrases
STATUS: PASS
- Copied `chapter-20/relighting.story`; gate-clean. Three `light lamp` variants in order (20.2), Hobb's three sayings on three entries to the Lodge with brackets dropped (20.3, 20.7), `examine gate` with the motto's indentation 4/1/0 as printed (20.4), `examine bell` → "By your count that makes 3" on the fourth tolling turn (20.5), the Bell Stair's `{grille-across}` sentence (20.6), and the deafened Lodge (20.8) all reproduced word for word.
- Under the Hood: IR `phrases.locales.en-US` holds each key with `strategy` (`"cycling"` or null) and `variants` (text + markers); `spark-page.description` is in the same table, as described. (kettle-ticks, cold-wick, tide-board, named, door-note "do not go into the story"; not run.)

## Chapter 21 — A thing's own words
STATUS: PASS
- Copied `chapter-21/relighting.story`; gate-clean. `examine lamp` unlit and lit (21.1), the three candle blocks including the rank line after the bell line (21.1), the Lodge with Hobb's `present` sentence joined to the description (21.3), and `examine lens` (21.6) reproduced word for word (bell variants aside).
- Under the Hood: IR has `hobb.present`, `hand-lamp.detail`, `candles.detail` and `candles.detail.2`, each with its condition, as described. (The `are` diagnostic in 21.1 and the cat in 21.4 are illustrations, not steps; not run.)

## Chapter 22 — Changing the standard messages
STATUS: PASS
- `sharpee messages` printed `Message catalog: 885 overridable messages (en-US)` and then the list as one line; the entries for `taking-taken`, `going-too-dark`, `lighting-lit` and `taking-taken-from` are exactly as quoted.
- Copied `chapter-22/relighting.story`; gate-clean. Dark `down` (22.2), three `wait` variants (22.3), `take lamp` → "You take it." (22.4), `push grille` asleep and waking (22.7), dark `look` (22.10) reproduced word for word; Hobb's kettle refusal also changes once the page is read.
- Under the Hood: IR has `messageOverrides` by alias and `phrasebooks` (`hall-waking` with a condition, `hall-asleep` without), as described.

## Chapter 23 — New verbs
STATUS: PASS
- Copied `chapter-23/relighting.story`; gate-clean. `spark` with no target (23.2), `hush bell` in the Library (23.3), `mend lamp` before its page (23.4; a different variant of the cycling `no-such-word` than the one printed, which chapter 20 says is shared and cycles), `spark lamp` / `spark grimoire` misses with the timer lines (23.6), `gnusto` (23.8), the four `remember`/`recall` lines (23.9) reproduced word for word. Each working was tried before and after its page; each misses afterwards with its own `nothing-to-…` phrase.
- Under the Hood: the IR's `sparking` entry has exactly the fields listed: `name`, `patterns`, `constraints`, `musts`, `refusals`, `otherwise`, `scores` (empty), `body`, `span` (plus others). (scrawling, shouting, nothing-to-tune are examples "The Relighting does not use"; not run.)

## Chapter 24 — New kinds of thing
STATUS: PASS
- Copied `chapter-24/relighting.story`; gate-clean. Played the whole game to the win as 24.10 directs: `spark lamp` twice (24.1), `light lamp` refusal (24.3), `spark candles` with rank (24.2), `unbind grille` while tolling / `hush bell` / `unbind grille` with "Journeyman" (24.7), empty `spark lantern` (24.4), `mend spectacles`, `mend lens`, `examine lens` (24.6), and the winning `spark lantern` with "Lamplighter" (24.10) all reproduced word for word. Played again leaving the lens cracked: the losing ending printed.
- Under the Hood: the IR's `wick` trait has a sparking clause with `"routing": "capability"`, as described. (The burner/brazier of 24.8 is from another story; not run.)

## Chapter 25 — Bending the standard grammar
STATUS: PASS
- Before the build step, `sit on chair` in the chapter-24 story → "I don't understand that.", as 25.2 says.
- Copied `relighting.story` and `synonyms.chord` from `chapter-25`; gate-clean. `sit on chair` / `exit` (25.2), `light lamp` before and after the page, `light lamp with taper` (25.4), `fix spectacles` (25.1), `quiet bell` (25.7) reproduced word for word; the plain-word winning walk (`light lamp`, `quiet bell`, `fix spectacles`, `unbind grille`, `repair lens`, `light lantern`) wins, and the Journeyman line came on `fix spectacles` as 25.7 says.
- Under the Hood: IR `grammarRemovals` has one entry (lighting) and `grammarExtensions` four (sparking, mending, hushing, entering), as described.

## Chapter 26 — People who act
STATUS: PASS
- Copied `chapter-26/relighting.story` (story-version 0.5.0); gate-clean. `take key` / `open press` with "Hobb closes the oak press." (26.3), `light lamp` with the wisp and `east` with "The wisp follows you." (26.2), Refectory / `examine tamsin` / `wait` (26.4), the Bell Stair view two turns after Tamsin comes through with her three lines on three turns (26.4.2), the Cloister `wait` with "Tamsin Vey enters from the east." (26.5) and `talk to hobb` (26.6) all reproduced word for word, on the turns the book gives.
- Under the Hood: IR lists `passive` among Tamsin's traits with `announces-movement` in its config, and `character.goals` with priority, `activeWhen` and steps, the push step stored with `pushing` / `push :target`. (Sam, the cat, the watchman and Nell are from other stories; not run.)

## Chapter 27 — Asking and telling
STATUS: PASS
- Copied `chapter-27/relighting.story`; gate-clean. Every row of Hobb's table asked (dimming, tamsin, kettle, lantern, gnusto, bell) plus `tell`, the unknown subject (override text), `ask hobb for the kettle`, greeting / `goodbye` / return greeting, `talk to hobb` during an open conversation, `consult grimoire about gnusto`, `look up cheese in grimoire`, the bell row before and during the tolling (Hobb hands over the hush page once; second asking gives nothing), `read hush page`, and `talk to tamsin` → "Tamsin Vey doesn't respond." All reproduced word for word; only the manner beat in front of three answers was a different one of Hobb's three, which 27.1 says will happen.
- Note: the first `ask hobb about the weather` block in 27.1.3 ("Hobb says, "I don't know anything about that."") shows the stock answer before the override; the chapter's story carries the override, so only the second block can be reproduced. The text says as much.

## Chapter 28 — Conversations with a shape
STATUS: PASS
- Copied `chapter-28/relighting.story`; gate-clean. Four plays: (a) page → porter (with parting line) → stair (resuming) → page (price) → `say maybe` → `yes` (shake, gift, conclusion) → page again (stock answer) → price ("We have dealt"); (b) price refused before the thread with Tamsin's goal step on the same turn, page, `wait` (she names the price herself), `no`, the way back by `ask tamsin about the price`, `agreed`; (c) brass once / again / many times, the silence line on the second `wait`, `brackets` deflecting to brass; (d) Hobb on "last night" before and after the Dimming. Every printed block reproduced word for word (Hobb's beat variants aside).

## Chapter 29 — Inner lives
STATUS: PASS
- Copied `chapter-29/relighting.story`; gate-clean. Quiet Hall: Dimming, `last night` refused "narrowly" (29.2), spectacles found and given as they are, `talk to hobb` (return greeting), `last night` told (29.2.1); Tamsin on magic before and after the bargain (29.2.1). Tolling Hall: `ask hobb about the bell` with the one-beat rattled manner (29.1.2); spectacles given while the bell tolls and the first answer after the gift had no sentence of manner, the hand back over the ear from the next, exactly as 29.5 says; after `hush bell` three answers came with no manner and then the calm beats returned, as 29.1.2 says. All text word for word (calm beat variants aside). (Nell/Tom are from another story; not run.)

## Chapter 30 — Principles
STATUS: PASS
- Copied `chapter-30/relighting.story`; gate-clean. Dimming, `last night` withheld with the stock line (30.2), `ask hobb about spectacles` (30.7), spectacles given, `last night` told (30.3): all word for word, and here even the beats fell as printed.
- Under the Hood: IR `character` for Hobb holds `principles` (betray a confidence), `temperaments`, and the `knows` entry `night` with `"confided": true`, as described. (Cy is from another story; not run.)

## Chapter 31 — More than one protagonist
STATUS: PASS
- Copied `chapter-31/relighting.story`; gate-clean. Read the page, `light lamp`, two waits, and `light lamp with taper` as the fourth turn: the handover block (31.2) matched word for word. As Hobb: `look` (Lodge without its porter), `inventory` ("Your pockets are empty." — one of the three stated variants), `north` (31.3.2), `take kettle` (31.3), `examine newspapers` and the `look` back in the Library with the wisp (31.4) all matched (bell variants aside).
- The caution in 31.2 (the muddled reply when the fourth turn is a move) is a stated fault; I kept clear of it as told and did not provoke it.

## Chapter 32 — Machines
STATUS: PASS
- Copied `chapter-32/relighting.story` (0.6.0); gate-clean. Played the whole winning walk, keeping chapter 31's caution. On the roof: `turn crank` (leaves part), `turn crank` with the seat empty (crank only), `push crank` (pawl), then with the lens seated `spark lantern` (shuttered refusal, 32.5) and `turn crank` (pawl + shutters fold back, 32.4); all word for word. The shutter's two detail sentences follow the machine. `spark lantern` then wins.

## Chapter 33 — Vehicles
STATUS: PASS
- Copied `chapter-33/relighting.story`; gate-clean. With the lens in hand the stair answers with the grille's phrase until the grille is lifted and with `lens-too-wide` after (33.1), as 33.7 says. Lens given to the hoist before the grille is lifted: hoist found in the Library with the lens; taking it sends the hoist home. After the grille is lifted: `put lens in hoist` / `look` (33.2.1), the Lantern Gallery `look` with the hoist waiting, and `put lens in lantern` ending "The book hoist pulls away." all word for word. `enter hoist` / `look` (33.2.2), played with the bell hushed, matched word for word. The walk still wins at `spark lantern`.
- (Tram, balloon, cart, barge are examples from another story; not run.)

## Chapter 34 — Open water and open ground
STATUS: PASS
- Copied `chapter-34/relighting.story`; gate-clean. Won as far as the roof (the Lantern now prints its phrase and does not end the story), went down through the water gate (refused with its own phrase before the Hall is awake, open after), and crossed with the chapter's commands in its order: `enter skiff`, `steer east`, `wait`, `make sail`, `look`, `wait`, `wait`, `look`, `wait`, `spark beacon`. Every block (34.4, 34.5, 34.7) reproduced word for word, including the wait variants, the bearings and bands, the "rock comes up" line and the Lamplighter rank at fifty.
- Under the Hood: IR `uses` lists scoring, chapters, expanses and sailing. (The raft and the bottle are from another story; not run.)

## Chapter 35 — The opt-in systems
STATUS: PASS
- No companion folder, as the chapter says. Made `~/cellar` and `~/yard` beside the project and typed each example by hand (blank lines and two-space indentation checked against the page images, pp. 386 and 388). Both gate-clean.
- Cellar: `attack rat` → "You land a solid blow on the rat, dealing 1 damage!", `take poker` → "Taken.", `attack rat with poker` → "You have slain the rat!" — as it happened, blow for blow as printed (the book says the rolls vary).
- Yard: "You could eat." on the 2nd `wait`, "You are hungry now…" on the 4th, "You have starved to death." and the ending on the 9th; word for word.

## Chapter 36 — Sound, music and pictures
STATUS: PASS
- Copied `relighting.story` and the `assets` folder (three recordings, one picture) from `chapter-36`; gate-clean. `light lamp` ends with the wick's `heard:` line (36.4); the handover turn ends with the wisp flinching (36.3); as Ansel in the Library, "Somewhere in the Hall, iron complains about iron." came on the fourth turn after the bell began, Hobb's turn counted (36.5); walking Cloister → Bell Stair on that turn gave the full block with "Iron shrieks on iron, close by, and stops."; waiting in the Cloister gave that last line by itself after a `wait`. All word for word (the cycling `wait` variant aside). Nothing plays in the terminal, as the book says.
- (The gramophone/curtains of 36.8–36.9 are from another story; not run.)


## Chapter 37 — The page the player sees
STATUS: PASS
- Copied `relighting.story` (0.7.0), `relighting.config.json` and `browser/` from `chapter-37`, as 37.10 names (nothing else from that folder). `compose --check` gate-clean. `sharpee build relighting.story` printed the block of 37.2 line for line, without the "Minted the story's ifid" line, as 37.10 says (timing 57ms vs the book's 79ms is a run value; sizes identical: 2.5mb / 2.8mb / 2519.4 KB).
- Ambiguity resolved (worked): `npx serve` cannot be answered "yes" by hand in this session, so I ran `npx --yes serve dist/web/relighting`. It served at `http://localhost:3000`.
- Playwright (run from `~/tools/playwright`): the page opens on the prologue and title with theme `paper`; Settings → Theme lists Classic, Paper, Modern Dark; "Morning" stands over the first room in bold. Played to the Library by the key and the door and `read spark page`: "Afternoon" (bold), "The Hall has noticed you." (italic), then "(first taking the spark page)", as 37.2. The side column opened with `workings` / `spark: wakes a flame` in `#channel-panel-workings`. Chose Modern Dark and reloaded: theme still `modern-dark`, stored as `relighting-theme` beside `relighting-save-autosave`; the page printed `[Session restored]`, the status line read LIBRARY, and the panel still held its one line.
- Recordings and picture: playing on to the end on the page, the browser fetched `audio/catch.mp3`, `audio/toll.mp3`, `audio/lapping.mp3` (HTTP 206) and `img/lantern-lit.png` (200, 960×600, shown in `#sharpee-media` once the Lantern was lit, hidden again at the Beacon). No page error and no console error at any point.
- "The tower bell tolls." carries `<span class="toll">` (small-caps, spaced); Hobb's word is in `<span class="sharpee-em">`. Panel at the end held four lines in the order I read the pages (my walk reads mend, hush, unbind after spark; the book's block shows another reading order, which the text allows).
- Under the Hood: `dist/relighting.ir.json` has a top-level `channels` list: `workings` with name, mode `append`, gate (`gatedBy: null`) and return; and the `play ambient` entry with only a name and a family.
- (The `tide`, `bell`, `card` channels and the `em` listing error are examples the chapter says do not go into the story; not run.)

## Chapter 38 — Test trees
STATUS: PASS
- No story copy this chapter: 38.11 says "Your story stays as it is" (the chapter-37 story), and I followed that. Made `relighting.tests` by hand with the manifest and the three skip cards. `sharpee test . --json --capture-output > records.txt`: the `take lamp` record matched the one printed in 38.4 field for field (`elapsedMs` aside); the derived-tests report still printed in the terminal, as the book says.
- `mainline.json` with its assertions: "✓ main line / 3 cards passing, 4 assertions passing", exit 0. With `"contains": ["Taken."]` on the `take lamp` card (38.6): the ✗ line, "You take it." and "2 cards passing, 3 assertions passing, 1 card failing, 1 assertion failing", exit 1; restored.
- `onward01.json` and `thecake1.json` added together: "✓ main line / ✓ eat cake / 6 cards passing, 9 assertions passing / 5 commands (5 authored + 0 replayed), 1 restored at a fork", word for word.
- Broke `cake-watched` ("You decide against it."): `✗ eat cake — eat cake: Output does not contain "You find you cannot."` with the story's new sentence under it, exit 1. Put back (story byte-identical to the chapter-37 copy) and the tree passed again.
- Replaced my `relighting.tests` with the one from `chapter-38` (nothing else taken from that folder). Full run: the seven lines by the names printed in 38.9, "182 cards passing, 275 assertions passing", "181 commands (181 authored + 0 replayed), 6 restored at a fork", "Rule paths exercised: 53 / 134" with 81 not exercised, "Endings reached: 2 / 3", night-falls at `relighting.story:314`, "Rooms entered: 13 / 13". Lens: 6 of 13 rooms, the seven "not reached" lines, 346 phrases, "Not answered 147, Described 26, Singular/plural 1", the mistaken "hobbs" finding, the Gate Court section and the closing paragraph: all as printed (0.6s vs 0.5s is a run value).
- `sharpee lens examinable .` gave the same report with "of 120s" and its seed in the first line.
- Not run: the "not in canonical form" refusal of 38.3 (the book does not give a file that provokes it, and it is not a step).

## Chapter 39 — Claims
STATUS: PASS
- No story copy this chapter: 39.11 says to work in my own project as chapter 38 left it (chapter-37 story, full tree), and I did. The stated faults (locking the win at turn 138 with `sharpee claim`, the Mere proposal, `put` on a `needs verbs` line) were not tried.
- `sharpee claim winning1` printed the "no line" list of seven segments as in 39.1. `sharpee claim thelodge --at 82` printed the ten lines shown, twenty-three more, and the "Lock one with:" line, word for word.
- `--propose` printed the report as far as the needs and "Proposed block (not written):" and wrote nothing. The lock itself printed the 39.2 block word for word, including the three "Written:" lines and `Pinned … on card b7wicd1b`; the claims file, the manifest's `claims` key and the card's `locks` key are as printed in 39.2–39.3.
- `sharpee test .`: "claims: 1 of 1 held (seed 42) / 0 walks / HELD … / lock … — held there", as 39.5, between the three counts and the lens.
- Broke the story as 39.6 does with the one claim in the file (removed `change it to lifted` from the ward trait): the ✗ line for `unbind grille` and its prose as printed; 35 cards failing; claims section "0 of 1 held, 1 unproven", "1 walk … stopped: max-seconds", UNPROVEN line and "NOT held there: the iron grille is standing", word for word (states and commands counted are run values: 8357 / 45733). Exit 1, about two minutes. Line put back.
- Ambiguity resolved (worked): the hand-written claim in 39.7 is printed with `↪` continuation marks; I wrote each `needs` line as one line, as the command had written the first claim. Added the lock on card `bjhmo3xt` between `id` and `type`. Report: "claims: 2 of 2 held", both HELD lines and both locks, as printed.
- Second cake claim added by hand: "3 of 3 held", "1 walk", "17 states, 20 commands, stopped: all-claims-settled", witness "take seed cake / north / eat seed cake". With `needs rooms: the Lodge` alone: "2 of 3 held, 1 unproven", "1 rooms, 3 things, 2 verbs — 161 states, 239 commands, stopped: max-depth-reached". Gate Court put back.
- Broke the story again with three claims (39.11): "1 of 3 held, 2 unproven", "3 walks", both locks "NOT held there" ("the iron grille is standing" / "the story has not ended"); the run took a little over four minutes, as the book warns. Line put back (story byte-identical again). Final run: the 39.11 block word for word. `--verbose` printed "Claims budget per walk: 120s, 500000 states, depth 80".
- Not run (illustrations, not steps, and the book gives no exact file for them): the `raised` refusal of 39.4, the lock pinned one card early in 39.6, the missing-blank-line refusal in 39.7, the four-claim report of 39.8, and the shared-needs block of 39.9.

## Chapter 40 — Publishing
STATUS: PASS
- No story copy this chapter: 40.7 says to change "your own copy". Set `story-version: 1.0.0` and wrote `publish-source: yes` under it in the header (the book says its place among the fields does not matter). `relighting.config.json` and the header's `ifid:` are as printed in 40.1. `sharpee ifid generate` printed one identifier of the printed shape.
- `sharpee test .`: "claims: 3 of 3 held (seed 42)", exit 0. (With the two locks in the tree the cards line now reads "182 cards passing, 277 assertions passing"; the book quotes that line only for the tree before any lock, 275, which chapter 38 reproduced.)
- `sharpee publish relighting.story` printed the block of 40.4 line for line (blank lines checked against the image of p. 464), with the same IFID, "dist/relighting.zip (0.8 MB)" and the closing "Unzip anywhere…" line; timing 33ms is a run value. `dist/web/relighting` no longer holds `game.js.map`.
- The zip lists exactly the fourteen files of 40.5, `index.html` at the top; no test tree, no claims file, no `index-testing.html`.
- `unzip dist/relighting.zip -d ../relighting-published`, then `npx serve .` from inside it (no install question this time; served at `http://localhost:3000`). Playwright: the page opens with the four lines of 40.2 ("The Relighting / Story v1.0.0 / Thirty years after… / By The Sharpee Project"). Played from the lodge to the beacon: the story ends at `spark beacon` with "You have risen to the rank of a Lamplighter.", score 50, status line BEACON ISLE; the workings panel holds its four lines; the page fetched `audio/catch.mp3`, `audio/toll.mp3`, `audio/lapping.mp3` and `img/lantern-lit.png` without error; no page or console error.
- Not run: the "has no identity" refusal of 40.4 (it would mean deleting the identifier, which 40.1 says never to do), `--out` and `--no-menu` (described, no step).

## Appendices A–H
Read, not run, as the brief directs. No entry.

## Summary

| Status | Chapters |
|---|---|
| PASS | 40 (chapters 1–40) |
| PASS-WITH-ISSUES | 0 |
| BLOCKED | 0 |

DEVIATION entries: 0

Issues reported against the book: 0. By the brief's definition this run is clean. Logged ambiguities that were resolved without trouble are noted in the chapters where they arose (4, 18, 23, 27, 31, 37, 38, 39, 40).
