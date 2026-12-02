# Execution log — The Chord Manual acceptance test

`sharpee --version` (after chapter 4's `npm install -g @sharpee/devkit`): `Sharpee 5.8.0 · Chord 4.3.0`

Title page version line: `Chord 4.3.0, Sharpee 5.8.0` (Revised 1 December 2026)

## Setup

- 1. `npm config get prefix` → `/home/node/.local` (under home). OK. `sharpee` not installed yet.
- 2. Playwright in ~/tools/playwright: three-line script launched Chromium (159.0.8154.6) and closed it. OK.
- 3. ~/repos/book-test holds `the-chord-manual-4.3.0.pdf` and `companion`. OK. (`companion` holds `chapter-05`…`chapter-34`, `chapter-36`…`chapter-40`, plus `part-1` and `part-8`.)
- 4. `pdftotext` 22.12.0, `pdftoppm` 22.12.0. OK.

- Project folder for the run: `~/repos/relighting`.
- Substitution (logged once): I cannot hold an interactive session, so every `sharpee play .` is fed its commands on standard input, one per line, ending with `/quit`.
- Note: the book calls the editor "Chord Ava" (0.8, 4, 38); my brief calls it "Chord Writer". No editor on this box; all steps done with the `sharpee` command (accepted by design).

## Front matter — Preface, How to read this book
STATUS: PASS
- No steps. No issues.

## Chapter 1 — The shape of a story file
STATUS: PASS
- Typed the listing (book p.25) into `~/repos/relighting/relighting.story`, joining ↪ rows as 0.7 instructs. The line numbers quoted by later diagnostics (4:1, 16:8, 25:3, 26:13, 31, 32:3) agree with the file as typed.
- The Under the Hood command (`sharpee compose relighting.story -o relighting.ir.json`) was run at the end of chapter 4, as the box says.

## Chapter 2 — The story header
STATUS: PASS
- "You will not build anything in this chapter." Nothing run here. The opening (2.4) and `about` (2.3) outputs were reproduced in chapter 4 and match word for word.

## Chapter 3 — The player and the start
STATUS: PASS
- No steps ("you need not add one" for the opening block). `examine me` and the opening reproduced in chapter 4; they match.

## Chapter 4 — Build, play, read an error
STATUS: PASS
- 4.1 install: npm ended with the install-script warning the book predicts (esbuild). `sharpee --version` → `Sharpee 5.8.0 · Chord 4.3.0`. Match.
- 4.3, 4.4, 4.5, 4.6, 4.7, 4.8 and the Under the Hood compose: every quoted line reproduced exactly (path in `Loading story from:` differs, as the book says).
- Ambiguity (4.7 Warnings): the book says to delete the Lodge's description "both the paragraph and the blank line above it, so that the header line has nothing under it" — but the `a room` line is still under the header. I deleted only the paragraph and the blank line, leaving `a room`; the quoted warning at `16:8` and the gate-clean line came out exactly. The phrase "has nothing under it" is loose, not wrong in effect.
- 4.8: the book describes the two folder mistakes without telling the reader to make them. I made both (ran `sharpee play relighting.story`; copied the story to `notes.story` and ran `sharpee play .`, then removed the copy); both messages match exactly.

General note on verification: blocks of output that the book attributes to "another story" (the Den/Attic, the shelf, the curtain, and the like) are not The Relighting's and the book gives no step to build them; they were not run. Compiler diagnostics that a chapter merely quotes ("if you forget…") without a step to cause them were likewise not provoked, except where noted.

## Chapter 5 — Rooms and exits
STATUS: PASS
- Copied `chapter-05/relighting.story`; gate-clean. Reproduced 5.6 (`north`, `look`), 5.7 (`south` → "The Porter's Lodge"), 5.8 (`north`,`north`,`north`,`up`, then `east` → "You can't go that way."). All match word for word; banner reads `Story v0.2.0` as 5.8 says.

## Chapter 6 — Things
STATUS: PASS
- Copied `chapter-06/relighting.story`; gate-clean. Reproduced 6.1, 6.2, 6.3.1, 6.3 (`take hobb`), 6.4 (`examine arch` / `motto` / `arches` all find the gate), 6.6 (`inventory`), 6.7 (`examine spectacles`, `search`, `take glasses`), 6.8 (`drop lamp`, `look`). All match.
- 6.8 "examine everything a description mentions, in every room": done for 30-odd nouns; unkept promises ("You can't see any such thing") for flagstones, grass, garth, nettles, steps, tables, benches, desks, shelves, stacks, vaults, pillars, stair, rope, bell, glass, drum — as the book says to expect.

## Chapter 7 — Containers and supporters
STATUS: PASS
- Copied `chapter-07`; gate-clean. Reproduced 7.1, 7.2, 7.3 (new game, `put taper in crate` → "There's no room in the crate."), 7.3 (`put lens in lantern`), 7.4 (`open press` → "which is empty"), 7.6 (`enter chair` / `north` / `exit`), 7.7 (`put kettle on chair`, `look`; walk to Undercroft, open crate, carry lens to roof). All match.

## Chapter 8 — Doors, locks and keys
STATUS: PASS
- Copied `chapter-08`; gate-clean. Reproduced all of 8.3 (including the wrong key) and 8.7 (close, lock, `east`). All match. 8.4's `opens when unlocked` and 8.6's key-ring question are described as not in the story; not run.

## Chapter 9 — What things can do: the trait words
STATUS: PASS
- Copied `chapter-09`; gate-clean. Reproduced 9.1 (inventory, take off, wear), 9.2 (examine/read book; `read margin` works), 9.3 (cake twice), 9.4 (pull/take rope), 9.5 (take/drop cup), 9.9 (`read coat`, `eat coat`). All match.

## Chapter 10 — Light, dark and the other senses
STATUS: PASS
- Copied `chapter-10`; gate-clean. Reproduced 10.1, 10.2 (all three blocks and `light taper`), 10.6 (leave the lit lamp, come back). All match.

## Chapter 11 — Regions
STATUS: PASS
- Copied `chapter-11`; gate-clean. Reproduced 11.3, 11.5, and the 11.7 break (kettle `in the Grounds` → the quoted `150:3 … [analysis.thing-in-region]` diagnostic, exact), then restored; gate-clean.
- Small imprecision (11.3): the output block shows `> examine tower`, then `> north` printing "Cloister". That is true only when the first command is typed in the Gate Court; the surrounding prose ("can be examined from the Lodge and from the Gate Court") does not say where the player is standing. From the Gate Court it matches exactly.

## Chapter 12 — Ways that are closed, hidden or strange
STATUS: PASS
- Copied `chapter-12`; gate-clean; header still `0.2.0` as stated. Reproduced 12.1 (`up`), 12.4 (examine hearth; squeeze without lamp → grue line; same command in the Undercroft → "I don't understand that."), 12.5 (with the lit lamp), and 12.2 (removed the `up is blocked` line, walked up, `east` → death text and "[The story has ended. RESTART, RESTORE or UNDO]"), then put the line back; gate-clean. All match.

## Chapter 13 — States
STATUS: PASS
- Copied `chapter-13`; gate-clean. 13.8 `read page` matches. 13.4 experiment: added `change the iron grille to lifted` to the start block, `up` from the Bell Stair gave the quoted Lantern Gallery text exactly; line removed; gate-clean.
- Under the Hood: `sharpee compose relighting.story -o relighting.ir.json` ran; the grille's entry holds `"states": ["standing","lifted"]` and `"statesReversible": false`, as described.

## Chapter 14 — Reacting to the player: on and after
STATUS: PASS
- Copied `chapter-14`; gate-clean. Reproduced 14.1, 14.3, 14.4, 14.5, 14.6 (`give spectacles to hobb`), 14.7 (Library first entry, with the ink smell once only), 14.8 (`eat cake`), 14.9 (`search`, `take spectacles`). All match.
- Under the Hood: went into `companion/chapter-14` and ran `sharpee test .` as told. The list is under `Derived rule tests (ADR-356): 11 rule paths` and includes `✓ kettle · on taking`. Matches the description. (The heading "begins 'Derived rule tests'" — true.)

## Chapter 15 — What a clause can say and do
STATUS: PASS
- Copied `chapter-15`; gate-clean. Reproduced 15.1 (`light lamp` refused), 15.2 (`eat cake` refused in the Lodge; eaten in the Gate Court), 15.4 (`light candles`, `look`), 15.5 (`read page` twice), 15.7 (`light lamp`, `down`). All match.
- Under the Hood: `sharpee test .` inside `companion/chapter-15` lists `✓ hand lamp · on lighting · refused no-such-word` and `✓ seed cake · on eating · refused cake-watched` under "Derived rule tests". Matches.

## Chapter 16 — Conditions
STATUS: PASS
- Copied `chapter-16`; gate-clean. Reproduced 16.5 (`examine grimoire` before), 16.6 (`read hush page` blank; after the spark page, taken and read; grimoire's changed sentence). All match.
- Under the Hood: IR `conditions` holds `lantern-ready` as an `and` with two operands (subject/object each) and `faded-page` with `"open": true`. Matches.

## Chapter 17 — Choosing between outcomes
STATUS: PASS
- Copied `chapter-17`; gate-clean. Reproduced 17.3 (`examine cistern` by lamplight), 17.4 (four pulls: nothing / dust / patience / nothing), 17.5 (four examinations of the grille). All match.
- Under the Hood: `sharpee test .` inside `companion/chapter-17` shows `spark page · on reading · when legible`, `… when learned`, `iron grille · after examining · the third time`, and the cistern's three arms as `◌ … SKIPPED subject-unreachable`. Matches.

## Chapter 18 — Counting, scoring and ending
STATUS: PASS
- Copied `chapter-18`; gate-clean. Reproduced 18.1 (fourth pull adds "Your palms have begun to object."), 18.3 (`score` → 5 out of 25, Latecomer), 18.4 (candles → "You have risen to the rank of a Second-Year."), 18.8 (`score` → 10 out of 25). All match.
- 18.6: made `~/repos/relighting-endings` beside the project, copied the story in, added the three start-block lines; gate-clean; `put lens in lantern` / `light lantern` gave the defeat text exactly. Added `change the lens to sound` as the last start-block line; the victory text, the rank line and the ending line match exactly. Lines taken out of the copy again.

## Chapter 19 — Time
STATUS: PASS
- Copied `chapter-19`; gate-clean. Reproduced 19.1 (down / examine cistern, including the rank line), 19.2 (`light lamp` → creak; `east` → sway; bell lines thereafter), 19.5 (`examine blue flame` in the morning and after the page), 19.8 (`read mend page`, `score` → 15 out of 35, with no bell line after it). All match (bell/timer line variants per accepted item 6).
- 19.4: in a fresh game, 50 `wait`s: the 50th prints "The light has turned. The shadows in the Hall have begun to lean east."; the 80th prints the dusk text and "[The story has ended. RESTART, RESTORE or UNDO]". Match.
- 19.6 (Grounds entering/leaving): the book says The Relighting uses neither clause and gives no step to add them; not run.
- Under the Hood: IR lists timer `waking` with states `creak, sway, strike`; sequence `the day` has `"narration": "broadcast"`. Match.

## Chapter 20 — Phrases
STATUS: PASS
- Copied `chapter-20`; gate-clean; `story-version: 0.4.0`. Reproduced 20.2 (three `light lamp` refusals in cycle), 20.3 (three sayings of Hobb in order), 20.4 (`examine gate` with the three-line motto, relative indentation 4/1/0 kept), 20.5 (`examine bell` → "By your count that makes N…" once tolling), 20.6 (Bell Stair description with the grille sentence), 20.7 (Lodge while tolling → hobb-deafened). All match, variants per accepted item 6.

## Chapter 21 — A thing's own words
STATUS: PASS
- Copied `chapter-21`; gate-clean. Reproduced 21.1 (lamp unlit/lit; candles before, lighting, after), 21.3 (Lodge with Hobb's `present` sentence), 21.6 (`examine lens`). All match.

## Chapter 22 — Changing the standard messages
STATUS: PASS
- 22.1 `sharpee messages`: first line `Message catalog: 885 overridable messages (en-US)`, then the list as one line; the four quoted entries (taking-taken, going-too-dark, lighting-lit, taking-taken-from) appear character for character.
- Copied `chapter-22`; gate-clean. Reproduced 22.2 (`down` in the dark), 22.3 (three waits), 22.4 (`take lamp` → "You take it."), 22.7 (`push grille` asleep / waking; kettle both ways), 22.10 (`look` in the dark). All match.

## Chapter 23 — New verbs
STATUS: PASS
- Copied `chapter-23`; gate-clean. Reproduced 23.2 (`spark`), 23.3 (`hush bell` in the Library), 23.4 (`mend lamp` → a no-such-word variant), 23.6 (`spark lamp`, `spark grimoire`), 23.8 (`gnusto`), 23.9 (all four remembering commands), 23.13 (each working before and after its page; `light lamp` still lights). All match. 23.10's `scrawl` and 23.11's `shout` are stated to be examples outside the story; not run.
- Under the Hood: the IR `sparking` action has exactly the fields named: name, patterns, constraints, musts, refusals, otherwise (`nothing-to-spark`), scores (empty), body, span.

## Chapter 24 — New kinds of thing
STATUS: PASS
- Copied `chapter-24`; gate-clean. Reproduced 24.1 (`spark lamp` twice), 24.2 (`spark candles`), 24.3 (`light lamp` → "You have no match…"), 24.4 (`spark lantern` empty), 24.6 (`mend spectacles`, `mend lens`, `examine lens`), 24.7 (`unbind grille` while tolling, `hush bell`, `unbind grille` + Journeyman line), 24.10 (full winning walk ending "…rank of a Lamplighter." / story ended; second play with the lens cracked ends in the defeat text). All match.
- Under the Hood: IR trait `wick`, sparking clause has `"routing": "capability"`. Match.

## Chapter 25 — Bending the standard grammar
STATUS: PASS
- Copied `relighting.story` and `synonyms.chord` from `chapter-25`; gate-clean. Reproduced 25.1 (`fix spectacles`), 25.2 (`sit on chair`, `exit`), 25.4 (`light lamp` after and before the page; `light lamp with taper`), 25.7 (`quiet bell`; Journeyman line arrives on `fix spectacles` in the order given; win with `light lantern`). All match.
- Not verified: 25.2's "In the story as chapter 24 left it … `sit on chair` → I don't understand that." I had already copied chapter 25's story over chapter 24's when I read that line; the book gives no step for it.
- Under the Hood: `grammarRemovals` has one entry (lighting); `grammarExtensions` has four (sparking, mending, hushing, entering). Match.

## Chapter 26 — People who act
STATUS: PASS
- Copied `chapter-26`; gate-clean; `story-version: 0.5.0`. Reproduced 26.2 (`light lamp` brings the wisp; `east` → "The wisp follows you."), 26.3 (`take key` / `open press` → "Hobb closes the oak press."), 26.4 (Refectory, `examine tamsin` with own-business and the sorting line, `wait` → "Tamsin Vey leaves to the west."), 26.4.2 (Bell Stair two turns after she passes: thumb line, "Tamsin Vey pushes the iron grille.", pry-bar line), 26.5 (`wait` → "Tamsin Vey enters from the east."), 26.6 (`talk to hobb` → "Hobb doesn't respond."). All match.

## Chapter 27 — Asking and telling
STATUS: PASS
- Copied `chapter-27`; gate-clean; sequence is `at turn 70` / `40 turns later` as stated. Reproduced 27.1 (dimming, tamsin), 27.1.1 (kettle), 27.1.2 (bell before and while tolling; "Hobb gives the hush page to Ansel."; second ask gives nothing), 27.1.3 (weather → the override; `ask hobb for the kettle`), 27.2 (`consult grimoire about gnusto`, `look up cheese in grimoire`), 27.3 (`talk to hobb` first time, `goodbye`, on return; `talk to hobb` mid-conversation → "Hobb doesn't respond."; `talk to tamsin` → "Tamsin Vey doesn't respond."), 27.5 (`read hush page`). All match; manner beats rotate as the book warns.

## Chapter 28 — Conversations with a shape
STATUS: PASS
- Copied `chapter-28`; gate-clean. Reproduced 28.1 (first beat), 28.1.1 (porter + parting row, resuming row, price), 28.2 (`say maybe`, `yes` with gift and conclusion), 28.3 (`no` + conclusion; page then unanswered), 28.4 (price refused before the thread + Tamsin's sorting line on the same turn; price after a refusal, `agreed`, "We have dealt…"), 28.5.1 (brass once / again), 28.5.2 (Hobb: last night, dimming, last night), 28.6 (two waits → silence row). Also confirmed a silent turn after the first beat gives the price. All match.

## Chapter 29 — Inner lives
STATUS: PASS
- Copied `chapter-29`; gate-clean. Reproduced 29.1.2 (bell while tolling, rattled beat), 29.2 (`ask hobb about last night` → "…people I can't see"), 29.2.1 (give spectacles, `talk to hobb`, `ask hobb about last night`), Tamsin on magic wary and after the bargain, and 29.5 (gift while tolling: next answer has no manner sentence, the one after has the hand over the ear). All match.
- Observation (29.2.1, not an output difference): the block shows `talk to hobb` answered with the on-return greeting ("Still here…") straight after the gift. Following 29.5's order (ask about the Dimming, ask about last night, `search`, `take spectacles`, `give spectacles to hobb`, `talk to hobb`) I got exactly that — yet chapter 27.3 says a `talk to hobb` during an open conversation gets "Hobb doesn't respond.", and 28's Under the Hood says a scene closes "when the player says goodbye or leaves". Neither happened; three turns without speaking evidently closed it. The book never states that rule.

## Chapter 30 — Principles
STATUS: PASS
- Copied `chapter-30`; gate-clean. Reproduced 30.2 (`ask hobb about last night` → the stock "gives that some thought" line while he is wary), 30.3 (after the spectacles he tells), 30.7 (`ask hobb about spectacles`). All match. The Cy example (30.4) is from another story; not run.

## Chapter 31 — More than one protagonist
STATUS: PASS
- Copied `chapter-31`; gate-clean. Reproduced 31.2 (fourth turn `light lamp with taper` → hobb-wakes passage; `look` as Hobb; `inventory` → one of the three empty sentences, "You aren't carrying anything."), 31.3 (`take kettle` as Hobb), 31.3.2 (`north` blocked), 31.4 (`examine newspapers` → back to Ansel; `look` in the Library with the wisp). All match. Kept the chapter's caution (fourth turn after the spark page is not a move) in every later walk; the muddled reply itself was not provoked.

## Chapter 32 — Machines
STATUS: PASS
- Copied `chapter-32`; gate-clean; `story-version: 0.6.0`. Full walk to the roof, then reproduced 32.3 (`turn crank` → slack line; second `turn crank` with the seat empty → bare report; `push crank` → pawl), 32.5 (`spark lantern` → shuttered), 32.4 (`turn crank` with the lens seated → pawl + shutters fold back), win. All match.

## Chapter 33 — Vehicles
STATUS: PASS
- Copied `chapter-33`; gate-clean; sequence is `at turn 100` / `60 turns later` as stated. Reproduced 33.1 (`up` with the lens once the grille is lifted → lens-too-wide; before that the grille's phrase answers), 33.2.1 (`put lens in hoist` → "The book hoist pulls away."; `look` in the Undercroft; with the grille standing the hoist and lens are in the Library; with it lifted, in the Lantern Gallery; `put lens in lantern` block exact), 33.2.2 (`enter hoist`, `look`). All match. The tram, balloon, cart and barge are other stories; not run.

## Chapter 34 — Open water and open ground
STATUS: PASS
- Copied `chapter-34`; gate-clean. Won as far as the roof (Lantern no longer ends the game; water gate shut before, open after), then `north` to the Water Stair and the chapter's commands in its order: `enter skiff`, `steer east`, `wait`, `make sail`, `look`, `wait`, `wait`, `look`, `wait`, `spark beacon`. Both `look` views, the beacon-near line, "The skiff arrives at the Beacon Isle.", the beacon text, the Lamplighter line (score 45 → 50) and the ending all match.

## Chapter 35 — The opt-in systems
STATUS: PASS
- Made `~/repos/cellar` and `~/repos/yard` beside the project and typed the two stories from the page. Both gate-clean.
- Cellar: `attack rat` → "You land a solid blow on the rat, dealing 1 damage!"; `take poker` → "Taken."; `attack rat with poker` missed twice ("You swing at the rat but miss!") then "You have slain the rat!". Wording matches; the rolls differ, as the chapter says (accepted item 6).
- Yard: "You could eat." after the 2nd wait, "You are hungry now…" after the 4th, "You have starved to death." and the ending line on the 9th. Match.

## Chapter 36 — Sound, music and pictures
STATUS: PASS
- Copied `relighting.story` and the `assets` folder (audio/catch.mp3, lapping.mp3, toll.mp3; img/lantern-lit.png) from `chapter-36`; gate-clean. Reproduced 36.4 (`light lamp`, last line "The wick takes with a small dry sound, like a page turned."), 36.3 (hand-over turn ends with the wisp's flinch sentence), 36.5 (from the Library, the fourth turn after the bell begins: "Somewhere in the Hall, iron complains about iron."; walking into the Bell Stair on that turn: "Tamsin Vey pushes the iron grille." / "Iron shrieks on iron, close by, and stops."; waiting in the Cloister: the shriek line alone). All match. Nothing plays in a terminal, as stated. The gramophone/curtains are another story; not run.

## Chapter 37 — The page the player sees
STATUS: PASS
- Copied `relighting.story`, `relighting.config.json` and the `browser` folder from `chapter-37`; gate-clean; `story-version: 0.7.0`; header and config carry the same ifid.
- `sharpee build relighting.story`: output has every line the book prints (37.2) except the "Minted the story's ifid" line, which 37.9 says will be absent. Timing/size values differ (accepted item 3). `dist/web/relighting/` holds index.html, game.js, the stylesheets, `audio` and `img`.
- `npx serve dist/web/relighting` → "Accepting connections at http://localhost:3000". Note: I ran it as `npx --yes serve …` because a first `npx serve` stops to ask whether to install the `serve` package and I cannot answer a prompt; the book does not mention that question.
- Playwright (Chromium, from ~/tools/playwright): the page opens on the prologue and title in the paper theme (`data-theme="paper"`), "Morning" stands over the first room. Played to the Library by the key and the door; `read spark page` prints "Afternoon" / "The Hall has noticed you." above "(first taking the spark page)", exactly as 37.2 shows; the side column opens with `workings` / `spark: wakes a flame` (37.4). Settings → Theme lists Classic, Paper, Modern Dark. Chose Modern Dark, reloaded: theme remembered (`localStorage` key `relighting-theme`, with `relighting-save-autosave` beside it), "[Session restored]" printed, status line reads LIBRARY, workings panel still has its one line. All as 37.9 says.
- Media (played the whole game on the page): `audio/catch.mp3` (on `light lamp`), `audio/toll.mp3`, `img/lantern-lit.png` (960x600, shown in `#sharpee-media` after `spark lantern`, hidden on the last turn), `audio/lapping.mp3` (on `enter skiff`) all fetched with 200/206; no console errors, no failed requests. At the end the panel holds four lines in the order I read the pages (spark, mend, hush, unbind).


## Chapter 38 — Testing: cards and trees
STATUS: PASS
- No new story in this chapter's steps; the story stays the chapter-37 copy, as 38.11 says.
- Made `relighting.tests` with the manifest and `mainline.json` (three skip cards). `sharpee test . --json --capture-output > records.txt` ("Reading what the story says"): one record per line; the `take lamp` record has the shape the book prints (`"actualOutput":"You take it."`, `"cardId":"card0002"`, `"skipped":true`).
- `mainline.json` replaced with the file under "What a card can assert": `Test tree: relighting.tests/ (seed 42, 1 line(s))` / `✓ main line` / `3 cards passing, 4 assertions passing`. Match.
- 38.6 variant (`"contains": ["Taken."]`): `✗ main line — take lamp: Output does not contain "Taken."` / `    You take it.` / `2 cards passing, 3 assertions passing, 1 card failing, 1 assertion failing`, exit 1. Match. Card put back.
- `onward01.json` and `thecake1.json` added together: `(seed 42, 2 line(s))`, `✓ main line`, `✓ eat cake`, `6 cards passing, 9 assertions passing`, `5 commands (5 authored + 0 replayed), 1 restored at a fork`. Match.
- Broke `cake-watched` ("You decide against it."): `✗ eat cake — eat cake: Output does not contain "You find you cannot."` followed by the story's sentence, `5 cards passing, 8 assertions passing, 1 card failing, 1 assertion failing`, exit 1. (The book quotes no output for this step.) Sentence put back; story byte-identical to the chapter-37 copy; tree passes again.
- Replaced `relighting.tests` with the folder from `chapter-38` and ran the full tree: seven lines with the book's seven names, `182 cards passing, 275 assertions passing`, `181 commands (181 authored + 0 replayed), 6 restored at a fork`, `Rule paths exercised: 53 / 134`, `Not exercised (81):`, `Endings reached: 2 / 3` / `relighting.story:314 · night-falls (lose)`, `Rooms entered: 13 / 13`. Lens: `rooms reached 6 of 13 declared`, the seven "not reached" lines, `phrases examined 346`, `Not answered 147, Described 26, Singular/plural 1`, the "hobbs" finding at relighting.story:635, the Gate Court section (ten findings, `(1 more hidden as not-a-thing; --all shows them)`, `(13 listed above under "seen in more than one room")`), and the closing "Findings are real…" paragraph. All match word for word (only the lens time differs: 0.6s for the book's 0.5s, which the book says will vary).
- `sharpee lens examinable .`: clock shown as `of 120s` and the first report line names its seed, as the book says.

## Chapter 39 — Claims
STATUS: PASS
- Worked in my own project, as 39.11 says (no story copied for this chapter). The stated faults of this edition (locking the win at turn 138; `put` on a `needs verbs` line) were not tried; the quoted refusals for a wrong state word and a missing blank line were not provoked.
- `sharpee claim winning1` prints the "no line" message and the seven segment ids with first commands, as 39.1 shows.
- `sharpee claim thelodge --at 82`: heading, the ten facts printed in the book in the same order, twenty-three more lines, and `Lock one with: sharpee claim thelodge "<fact>" --at 82`. Match.
- Same command with the fact, `--name` and `--propose`: the needs, then `Proposed block (not written):`; nothing written. Match.
- The lock: `Locking at turn 82 of line "main line": the iron grille is lifted`, the three needs lines, `Written: created relighting.claims.chord`, `Written: relighting.tests/manifest.json`, `Written: relighting.tests/thebell1.json`, `Pinned "the ward on the stair can be lifted" on card b7wicd1b.` The claims file, the manifest and the card are as printed in 39.2–39.3.
- `sharpee test .`: `claims: 1 of 1 held (seed 42)` / `0 walks` / HELD line / lock line "held there". Match.
- Win claim added by hand with its lock on card `bjhmo3xt` in `winning1.json`: `claims: 2 of 2 held (seed 42)`, `0 walks`, both HELD lines and both lock lines as in 39.7. Match.
- Second cake claim added by hand: `claims: 3 of 3 held (seed 42)`, `1 walk`, `17 states, 20 commands, stopped: all-claims-settled`, `by walk at depth 3: take seed cake / north / eat seed cake` — the 39.11 block word for word. With `needs rooms: the Lodge` alone: `2 of 3 held, 1 unproven`, `1 rooms, 3 things, 2 verbs — 161 states, 239 commands, stopped: max-depth-reached`, UNPROVEN line as 39.8 words it. Gate Court put back.
- Story broken by removing `change it to lifted` from the ward trait: `✗ main line — unbind grille: State assertion failed: the iron grille is lifted. the iron grille is "standing", expected "lifted"` and the story's sentence, as 39.6 prints; 35 cards failing (one plus thirty-four, as the book says), on the main line and the two branches that climb the stair. Claims: `1 of 3 held, 2 unproven`, `3 walks`, both big walks `stopped: max-seconds`, `lock "the ward on the stair can be lifted" … — NOT held there: the iron grille is standing`, and the win lock `NOT held there: the story has not ended`. The run took 4m02s, as 39.11 warns. (State and command counts of the clock-stopped walks differ from the book's 10919/59767; the book says they will.) Line put back; story byte-identical to before; `claims: 3 of 3 held`.

## Chapter 40 — Publishing
STATUS: PASS
- Worked in my own copy, as 40.7 says: `story-version: 1.0.0` and `publish-source: yes` written into the header by hand (placed under `story-version:`; the book says the place does not matter). Gate-clean.
- `sharpee ifid generate` prints one identifier (run-specific value).
- `sharpee test .`: 182 cards passing, `claims: 3 of 3 held (seed 42)`. Match.
- `sharpee publish relighting.story`: every line of the 40.4 report present, in the same order and wording (timing differs: `Done in 45ms`). The header/config IFID is the one the book prints.
- `dist/relighting.zip` holds exactly the fourteen files listed in 40.5; no test tree, no claims file, no `index-testing.html`, no `game.js.map`.
- `unzip dist/relighting.zip -d ../relighting-published`, then `npx serve .` from inside it (run as `npx --yes serve .`, see chapter 37) → `Accepting connections at http://localhost:3000`.
- Playwright: page, stylesheets and `game.js` load with 200; the page prints the four lines in the book's order (`The Relighting` / `Story v1.0.0` / the blurb / `By The Sharpee Project`); the terminal prints the version as the last of the four, as 40.2 says. Played from the lodge to the beacon on the page: `audio/catch.mp3`, `audio/toll.mp3`, `img/lantern-lit.png` (960x600, displayed) and `audio/lapping.mp3` all load; no page errors, no failed requests; the story ends with the Lamplighter line.
- The "no identity" refusal in 40.4 is a quoted diagnostic and was not provoked.

## Appendices A–H
Read, not run. Appendix H (known defects) read in full; it agrees with what chapters 31, 34, 38 and 39 say. Appendices A–G are generated reference tables: I read each one's introduction and checked its version line (`Sharpee 5.8.0 · Chord 4.3.0` in every one) but did not check the tables line by line against the chapters.

## Totals
- Chapters PASS: 40 (chapters 1–40; the front matter is also PASS)
- Chapters PASS-WITH-ISSUES: 0
- Chapters BLOCKED: 0
- DEVIATION entries: 0
- Result: clean. The notes logged along the way (4.7, 11.3, 25.2, 29.2.1, and the unmentioned install question on the first `npx serve` in 37 and 40) are observations and resolved ambiguities, not failures; none stopped a step or changed any output.
