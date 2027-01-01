# The story as a whole

The header, the files, and what frames a story: points, hunger, endings, death, sound, pictures and claims. Written in Phase 19, 2026-12-30, for Chord 4.5.0, by David's rules: every feature stays (R10), and a form is judged by whether it is friendly to the author, then clear, then tight (R18). "What it does in play" is quoted from six probes under [`../probes/`](../probes/).

## In short

The area has 21 forms. 20 are kept, and one, `score`, changes by David's rulings (R51, R52). No feature is dropped.

**What works.**
- The header, comments and `import`. All three entries on `import` read well.
- Sounds with a line for near and a line for far. Five entries read well.
- `win`, `lose` and `kill the player`, in the plain case.

**What an author means and does not get.**
- Points paid by one thing for a score another thing owns. 11 stories.
- A score on a trait, paid once for each thing that carries it. Four stories.
- A story told in the first or third person. Three stories, known and tabled.
- A picture in the opening. Two stories.

**What goes wrong in play.**
- Food fills nobody. The number after `nutrition` is dropped, and every food counts as 1.
- The line for a sound is printed after what the sound caused. Eight entries.
- People go on talking, and ranks are announced, after the ending. Six entries.
- `announce combined` prints nothing.
- `award the high bell's rung` compiles, then fails in play.
- A comment inside a block, above its prose, is read out to the player.

**What no corpus story uses**, for Phase 21: `client:` and its fellows, `publish-source`, `auto-assertion`, `define ambient`, `define layer` and `define channel`. Grammar files have no story either and need none.

## The forms


### `header` — The story header
- What it is for: to name the story and say who wrote it.
- What the guide promises: `website/src/app/chord/guide/world/the-story-header/content.mdx:1` reads `The header names the story and carries its identity fields`
- What it does in play: the opening prints it: `probes/ws-files` prints `A room in a file of its own, and a note in the wrong place.`
- Where it is used: 43 corpus stories, 43 lines; 34 repository stories, 34 lines.
- Friction: e028-F1 (cannot-be-said)
- What else says the same: nothing.
- Verdict: keep. Nothing in it repeats anything else. Left to mend: a second `title:` replaces the first without a word, and a bad `id:` or `ifid:` passes (issue 757). A playable person who is nowhere passes too, and the story then does not start (issue 758). Missing, known and tabled (D15): the person the story is told in, which three stories wanted (`e013-F24`, `e028-F1`, `e035-F28`). ADR-243 has a header line for it and is not built.
- Ledger rows: L1, L2, L5.

### `client-config` — Settings for the built game
- What it is for: to choose the browser client, theme and page of the built game.
- What the guide promises: `website/src/app/chord/guide/world/the-story-header/content.mdx:36` reads `Client configuration for the built app`
- What it does in play: nothing in the text of play. `probes/ws-scores` has `client:` and `theme:` and plays as it would without them.
- Where it is used: 0 corpus stories, 0 lines; 2 repository stories, 6 lines.
- Friction: none that names it.
- What else says the same: nothing.
- Verdict: keep. No corpus story uses it, so it is a gap for Phase 21. It shows only in a browser build.
- Ledger rows: L3.

### `publish-source` — Publishing the source
- What it is for: to say whether the source goes out with the game.
- What the guide promises: `website/src/app/chord/guide/world/the-story-header/content.mdx:55` reads `a published artifact carries the compiled story, not the text`
- What it does in play: nothing in the text of play. `probes/ws-scores` says `publish-source: yes`.
- Where it is used: 0 corpus stories, 0 lines; 2 repository stories, 2 lines.
- Friction: none that names it.
- What else says the same: nothing.
- Verdict: keep. No corpus story uses it, so it is a gap for Phase 21. Left to mend: the grammar file does not have it.
- Ledger rows: L4.

### `auto-assertion` — What a recorded test claims
- What it is for: to say what a new test claims by itself.
- What the guide promises: the header page does not name it. `website/src/app/chord/guide/tooling/sharpee-test/content.mdx:231` reads `policy:`
- What it does in play: nothing in play. `probes/ws-scores` says `auto-assertion: room-description`.
- Where it is used: 0 corpus stories, 0 lines; 0 repository stories, 0 lines.
- Friction: none that names it.
- What else says the same: nothing.
- Verdict: keep. No story anywhere uses it, so it is a gap for Phase 21. Left to mend: the grammar file and the header page do not have it.
- Ledger rows: L226.

### `comments` — Comments
- What it is for: to leave a note for whoever reads the source.
- What the guide promises: `website/src/app/chord/guide/vocabulary/comments/content.mdx:13` reads `lines for a multi-line comment`
- What it does in play: between blocks a comment does nothing. Inside a block, above the description, it compiles and the player reads it: `probes/ws-files` prints `## The bench hides the key in chapter two. A bench.`
- Where it is used: 43 corpus stories, 531 lines; 26 repository stories, 4019 lines.
- Friction: none that names it.
- What else says the same: nothing.
- Verdict: keep. Every corpus story uses it and none complained. Left to mend: a comment written inside a block above its prose is read out to the player, and nothing warns the author. The page says so in its last lines. That comments stand only between blocks is ADR-249. Issue 608 asks for one exception, inside a claims block, and waits for David.
- Ledger rows: L8.

### `import` — Several files
- What it is for: to keep a story in several files.
- What the guide promises: `website/src/app/chord/guide/project/multi-file-stories/content.mdx:37` reads `An import is a paste`
- What it does in play: the Barn is in a file of its own, and `probes/ws-files` prints `A barn.`
- Where it is used: 8 corpus stories, 64 lines; 4 repository stories, 28 lines.
- Friction: e019-F27 (read-well), e027-F34 (read-well), e032-F32 (read-well)
- What else says the same: nothing.
- Verdict: keep. All three of its entries read well. Left to mend: the grammar file still has a production for `import phrasebook`, which went on 2026-07-21, and has none that describes the form in force.
- Ledger rows: L9, L10.

### `grammar-file` — Grammar files
- What it is for: to keep the words of commands in a file with no story in it.
- What the guide promises: nothing. No page describes it.
- What it does in play: not played, since it is not a story. One of four lines compiled clean on 2026-12-30. The one in use is the platform's own: `packages/parser-en-us/grammar/standard-en-us.story:7` reads `grammar "standard-en-us"`.
- Where it is used: 0 corpus stories, 0 lines; 0 repository stories, 0 lines.
- Friction: none that names it.
- What else says the same: `define action` and `extend action` in a story.
- Verdict: keep. It is how the platform keeps its own commands (ADR-269), and an author has no need of it. That no story uses it is right, and Phase 21 should not count it as a gap. David agreed on 2026-12-30 (R54). Left to mend: a story that imports one gets no message. The `grammar` line is ignored, and `define action taking` with `hoick the item` makes a new action that does nothing, so `hoick coconut` prints "You can't do that." The imported file may even hold a `create` block, which the same file on its own may not. Tried 2026-12-30, session 36043a.
- Ledger rows: L11.

### `use` — Extensions
- What it is for: to turn on a part of Chord that a story may do without.
- What the guide promises: `website/src/app/chord/guide/vocabulary/use/content.mdx:1` reads `line in the story header admits one trusted platform`
- What it does in play: `probes/ws-scores` has `use scoring`, and `probes/ws-scores` prints `You have scored 0 out of 10, earning you the rank of Novice.`
- Where it is used: 24 corpus stories, 35 lines; 13 repository stories, 19 lines.
- Friction: e035-F41 (diagnostic-misled)
- What else says the same: nothing.
- Verdict: keep. A part that is not turned on names itself in the error. `use sanity` is refused by a message that lists the ones there are.
- Ledger rows: L12, L222.

### `announce` — How a meter reports
- What it is for: to say how a rise in rank or hunger is told.
- What the guide promises: `website/src/app/chord/guide/flow/scoring/content.mdx:120` reads `speaks one line for the whole span`
- What it does in play: `all`, `collapsed` and `silent` do as they say. `combined` prints nothing at all: in `probes/ws-scores` the first bell takes the player to Ringer, and all that `probes/ws-scores` prints is `It rings.` The same story with `all` is `probes/ws-award`, which prints more.
- Where it is used: 1 corpus stories, 1 lines; 0 repository stories, 0 lines.
- Friction: e035-F41 (diagnostic-misled)
- What else says the same: nothing.
- Verdict: keep. Left to mend: `combined` loses its line under `use scoring`. It fills the line in with `band` (`packages/plugins/src/band-crossing.ts:264`), and the line asks for `rank` (`packages/lang-en-us/src/actions/scoring.ts:41`). And the word is easy to miss (`e035-F41`).
- Ledger rows: L147.

### `score` — Scores
- What it is for: to give points for something done.
- What the guide promises: `website/src/app/chord/guide/flow/scoring/content.mdx:26` reads `A trait owns a score every entity composed with it can grant, without`
- What it does in play: two bells carry one trait with `score rung worth 5`. After both, `probes/ws-scores` prints `You have scored 5 out of 10, earning you the rank of Ringer.` So the second bell gave nothing. `award the high bell's rung` in the bench's block compiles, and `probes/ws-award` prints `One of the story's rules failed here: Only `.
- Where it is used: 18 corpus stories, 287 lines; 4 repository stories, 94 lines.
- Friction: e001-F18 (diagnostic-misled), e002-F3 (wrong-silently), e003-F29 (diagnostic-misled), e004-F5 (wrong-silently), e004-F41 (diagnostic-misled), e005-F20 (diagnostic-misled), e009-F20 (diagnostic-misled), e009-F40 (said-awkwardly), e014-F8 (wrong-silently), e020-F12 (diagnostic-misled), e024-F30 (wrong-silently), e026-F25 (diagnostic-misled), e029-F21 (said-awkwardly), e033-F16 (diagnostic-misled), e035-F7 (cannot-be-said), e035-F21 (said-awkwardly), e035-F22 (said-awkwardly), e036-F16 (diagnostic-misled), e040-F22 (diagnostic-misled)
- What else says the same: a counter, for a story that does not want the SCORE command.
- Verdict: reword. Ruled (R51): the plain word pays a score that one other thing owns, and the owner is named when several have it; 11 stories tried. Ruled (R52): a score on a trait is paid once by each thing that carries it (K35); four stories met it. Left to mend: the refusal suggests the very word that was written ("did you mean `rung`?"), and `award the high bell's rung` compiles, fails in play and takes the rest of its clause with it (`e014-F8`, `e024-F30`). Missing: asking whether a score has been paid (`e009-F40`), a mark taken away (`e035-F7`), and something that happens at every award (`e035-F21`).
- Ledger rows: L145, L146.

### `ranks` — Ranks
- What it is for: to give the player a title for their points.
- What the guide promises: `website/src/app/chord/guide/flow/scoring/content.mdx:95` reads `can take an indented body of ranks`
- What it does in play: `probes/ws-award` prints `You are a ringer now.` on the turn the points are won. Just above it `probes/ws-award` prints `You have risen to the rank of Novice.`, though Novice is at 0 and the player had it from the start.
- Where it is used: 18 corpus stories, 87 lines; 5 repository stories, 13 lines.
- Friction: e020-F41 (platform-defect)
- What else says the same: nothing.
- Verdict: keep. Left to mend: the rank at 0 is announced with the first points; and on the winning turn the line comes after the ending (`e020-F41`).
- Ledger rows: L147.

### `hunger` — Hunger
- What it is for: to have the player grow hungry, and eat.
- What the guide promises: `website/src/app/chord/guide/flow/hunger/content.mdx:37` reads `Eating lowers severity. A food item carries a`
- What it does in play: hunger grows 10 a turn, and the bun is `edible with nutrition 30`. It was eaten on the fourth turn, and `probes/ws-hunger` prints `The hunger sharpens.` one turn later than when nothing is eaten, and `probes/ws-hunger` prints `You have starved to death.` on the ninth turn.
- Where it is used: 1 corpus stories, 1 lines; 3 repository stories, 3 lines.
- Friction: e003-F8 (wrong-silently), e012-F10 (cannot-be-said), e012-F11 (cannot-be-said)
- What else says the same: a counter and an every-turn clause, which is what both stories that wanted it wrote (`e003-F8`, `e012-F10`).
- Verdict: keep. Left to mend, and it makes the form useless: the number written after `nutrition` is dropped, and every food counts as 1. The compiled story has the 30, and the loader makes the food without reading it (`packages/story-loader/src/build/trait-routes.ts:230`). It is the cause of the first item of issue 781. The guide never shows the line that gives a food its number. Missing: asking about a band, `the player is starving` (`e012-F11`). Sanity, in ADR-263, is not built.
- Ledger rows: L148.

### `win-lose` — Winning and losing
- What it is for: to end the story.
- What the guide promises: `website/src/app/chord/guide/flow/endings/content.mdx:20` reads `only on a coin-flip`
- What it does in play: `win well-done when the button is ready` has a line under it. After the ending, `probes/ws-ending` prints `(The line after win.)`
- Where it is used: 43 corpus stories, 123 lines; 12 repository stories, 29 lines.
- Friction: e007-F16 (platform-defect), e007-F34 (wrong-silently), e009-F33 (read-well), e010-F40 (said-awkwardly), e011-F3 (platform-defect), e012-F25 (wrong-silently), e017-F41 (platform-defect), e020-F41 (platform-defect), e028-F42 (platform-defect), e033-F47 (platform-defect), e038-F38 (two-ways)
- What else says the same: nothing. A `phrase` above a bare `win` prints the same as `win` with the phrase (`e038-F38`).
- Verdict: keep. 43 stories use it. Ruled (R53): an ending does not stop the clause, and each line under it says when it applies (K17, issue 675); three stories met it. Left to mend: other people speak, follow and are promoted after the ending is printed, in six entries (`e007-F16`, `e011-F3`, `e017-F41`, `e020-F41`, `e028-F42`, `e033-F47`). The guide's own example, `lose stung when one chance in 2` with `near-miss` under it, reads as if the clause stopped, and is to be put right.
- Ledger rows: L143.

### `kill` — Killing the player
- What it is for: to have the player die, and end the story unless something saves them.
- What the guide promises: `website/src/app/chord/guide/flow/death/content.mdx:5` reads `story policy that revives the player during the turn`
- What it does in play: `probes/ws-ending` prints `It is a long way down.`, and the line under it as well: `probes/ws-ending` prints `(The line after death.)`
- Where it is used: 7 corpus stories, 10 lines; 6 repository stories, 24 lines.
- Friction: e022-F6 (cannot-be-said)
- What else says the same: `lose`. They stay apart, since a death can be undone and a loss cannot (ADR-224).
- Verdict: keep. Ruled with `win-lose` (R53): the lines under it run. Left to mend: the guide says that a story may bring the player back, and no Chord does it (`e022-F6`).
- Ledger rows: L144.

### `assets` — Sounds, music and pictures
- What it is for: to give a file a name the story can use.
- What the guide promises: `website/src/app/chord/guide/world/sound-music-and-images/content.mdx:1` reads `A story declares its media assets once, by name, and then plays or shows`
- What it does in play: `probes/ws-media` declares a sound, a piece of music and a picture. A screen with no sound or pictures shows none of them.
- Where it is used: 8 corpus stories, 18 lines; 2 repository stories, 8 lines.
- Friction: e023-F33 (read-well)
- What else says the same: nothing.
- Verdict: keep.
- Ledger rows: L215.

### `world-sounds` — Sounds that people hear
- What it is for: to have a sound heard by people, and say what the player hears.
- What the guide promises: `website/src/app/chord/guide/world/sound-music-and-images/content.mdx:154` reads `A sound prints only what its declaration says`
- What it does in play: striking the gong plays it first and then says so. What is printed is the other way about: `probes/ws-media` prints `You strike it. Tod jumps. The gong booms.`
- Where it is used: 16 corpus stories, 42 lines; 3 repository stories, 5 lines.
- Friction: e006-F2 (platform-defect), e006-F31 (cannot-be-said), e009-F30 (read-well), e010-F27 (read-well), e011-F10 (cannot-be-said), e011-F16 (said-awkwardly), e011-F25 (read-well), e011-F42 (said-awkwardly), e019-F32 (read-well), e020-F23 (platform-defect), e020-F24 (platform-defect), e021-F12 (wrong-silently), e023-F32 (platform-defect), e023-F33 (read-well), e026-F42 (wrong-silently), e027-F15 (wrong-silently), e028-F24 (said-awkwardly), e030-F31 (read-well), e035-F36 (wrong-silently), e036-F26 (wrong-silently), e039-F11 (said-awkwardly), e039-F12 (wrong-silently), e041-F21 (wrong-silently)
- What else says the same: `phrase`, for a sound nobody but the player has to hear.
- Verdict: keep. Five of its 23 entries read well. Left to mend, and the commonest fault of the area: the line for a sound is printed after everything else in the turn, so people start at a noise the reader has not heard yet. Eight entries met it (`e006-F2`, `e011-F16`, `e020-F24`, `e021-F12`, `e023-F32`, `e026-F42`, `e036-F26`, `e041-F21`). Missing: a sound that carries across a whole map (`e011-F10`, `e028-F24`).
- Ledger rows: L218, L219, L220.

### `media` — Playing and showing
- What it is for: to play a sound or music, show a picture, or clear the page.
- What the guide promises: `website/src/app/chord/guide/world/sound-music-and-images/content.mdx:278` reads `Every one of these takes the ordinary`
- What it does in play: `probes/ws-media` plays music, shows a picture and clears the page, and on a screen with no pictures or sound none of it shows.
- Where it is used: 20 corpus stories, 75 lines; 4 repository stories, 14 lines.
- Friction: e006-F31 (cannot-be-said), e021-F12 (wrong-silently), e026-F42 (wrong-silently), e027-F15 (wrong-silently), e035-F27 (said-awkwardly), e035-F36 (wrong-silently), e036-F26 (wrong-silently), e038-F17 (cannot-be-said)
- What else says the same: nothing.
- Verdict: keep. Left to mend: `show image` is refused in the opening, where two stories wanted it (`e035-F27`, `e038-F17`).
- Ledger rows: L216.

### `family-channel` — Background sounds and picture layers
- What it is for: to name a background sound or a layer of pictures, and have several at once.
- What the guide promises: `website/src/app/chord/guide/world/sound-music-and-images/content.mdx:271` reads `names a bed other than the default`
- What it does in play: `define ambient weather` and `define layer floorplan` compile in `probes/ws-media`, and the text shows nothing of them.
- Where it is used: 0 corpus stories, 0 lines; 0 repository stories, 0 lines.
- Friction: e039-F13 (said-awkwardly)
- What else says the same: nothing.
- Verdict: keep. No story anywhere uses it, so it is a gap for Phase 21. Left to mend: the guide shows `in <bed>` and does not say that the bed has to be declared. Missing: a background sound that plays while something is so (`e039-F13`), which takes four clauses today.
- Ledger rows: L217.

### `channel` — Data for the page
- What it is for: to send something of the story's own to the page.
- What the guide promises: `website/src/app/chord/guide/vocabulary/use/content.mdx:31` reads `line may name a phrase, as in`
- What it does in play: `define channel marks` compiles in `probes/ws-media`, and the text shows nothing of it.
- Where it is used: 0 corpus stories, 0 lines; 3 repository stories, 4 lines.
- Friction: none that names it.
- What else says the same: `emit`, which raises the event that a channel reads.
- Verdict: keep. No corpus story uses it, so it is a gap for Phase 21. Left to mend: the guide has no page on it.
- Ledger rows: L224.

### `client-has` — Asking what the player's screen can do
- What it is for: to say something else when the screen cannot play a sound or show a picture.
- What the guide promises: `website/src/app/chord/guide/world/sound-music-and-images/content.mdx:293` reads `are true`
- What it does in play: `probes/ws-media` prints `(This screen has no sound.)`
- Where it is used: 4 corpus stories, 10 lines; 1 repository stories, 4 lines.
- Friction: none that names it.
- What else says the same: nothing.
- Verdict: keep.
- Ledger rows: L225.

### `claims` — Claims about the finished story
- What it is for: to say, in a file of its own, what a player must be able to reach.
- What the guide promises: `website/src/app/chord/guide/tooling/claims/content.mdx:1` reads `A claim is a test you write before the story: something the finished story`
- What it does in play: not played by a probe, since the tool that plays them writes the manifest that would name the file. In `e005-F31` three claims were held.
- Where it is used: 1 corpus stories, 3 lines; 9 repository stories, 42 lines.
- Friction: e005-F31 (said-awkwardly)
- What else says the same: a test line that reaches the same place.
- Verdict: keep. Seven of the repository's story folders select a claims file. Left to mend: a claim whose verbs list `put` hangs (issue 782); `was asked about` is not met by TELL, though one row answers both (`e038-F23`); and the set `sharpee claim` proposes is much too large (`e010-F30`).
- Ledger rows: L13, L14.

## Entries that name no form of the area

- **Tests that `sharpee test` makes by itself from the clauses of a story.** They fail for want of setting up, and the story is not at fault. 20 entries: `e002-F25` derived test of a refusal while an every-turn clause moves the state on: A derived test and a man in a hurry; `e005-F25` derived test of putting on a supporter: Tests that put things in a supporter; `e006-F16` a derived test for a held thing: Fitting a coil that is still in the cupboard; `e006-F17` a derived test for giving, when the gift has its own answer: Nobody lets you give your kit away; `e010-F15` a derived test beside an every-turn counter: The ten minutes, tested; `e010-F16` a derived test for a thing another person carries: Lena holds the carbon copy; `e014-F14` a derived test for a verb whose noun must be held: A test that pours a jar it is not holding; `e015-F11` derived test of a person inside a vehicle: Asking someone who sits in the boat; `e015-F12` derived test of an action whose slot must be held: Sealing what you hold; `e017-F1` derived test of putting on a supporter: The derived test puts a weight "in" a balance; `e018-F32` derived tests for taking off a garment: Derived tests that undress in the wrong place; `e020-F20` a derived test for someone aboard a vehicle: Derived tests cannot talk to a person in a vehicle; `e021-F9` derived test uses in for a supporter: A derived test puts the belt in the scales; `e022-F30` a derived test on a thing somebody else holds: The test made for Rust's jar tries to season with it from the loft; `e026-F30` the small tests that `sharpee test` makes from clauses: Tests made from clauses that need something set up; `e028-F25` derived test of putting on a supporter: Supporters in the derived tests; `e029-F28` a derived test for a topic of a person inside a vehicle: Asking the radio, tested from outside the bus; `e035-F30` the derived test for a refusal while somebody else holds the thing: A rule test that puts the flower in two places; `e036-F31` a derived test for an action whose target must be held: The test that rings a bell nobody gave it; `e037-F20` the derived test of a refusal when other people act on their own: A second ring at the bell.
- **The rest.** `e010-F17` singular and plural findings of the examinable lens: What the examinable lens says the prose says; `e010-F30` the needs set sharpee claim proposes: Locking the matched sheets as a claim; `e013-F24` person of the narration: The narrator is I; `e017-F36` a counter in a state assertion: A counter that the script cannot judge; `e017-F42` examinable lens and an exit with while: A boat that the noun report cannot board; `e018-F31` testing that a garment is worn: Dressed as the captain; `e019-F6` `loud` thing with `audible` exits, and LISTEN: A loud thing two rooms off sounds just like one beside you; `e020-F21` Examinable lens with a player who starts in a vehicle: The noun check needs the player in a room; `e020-F26` a state assertion on worn: A play script cannot ask whether the badge is worn; `e020-F27` an intent sentence that contradicts another: Pushing the dead beacon; `e022-F15` food that is still there after eating: Bread that never runs out; `e022-F26` an implied take that fails: Eating with full hands says nothing at all; `e028-F28` listener and after hearing: Wilf wakes at the bell; `e028-F47` phrase detail on a branch card: The stamped ticket still says zone one in the test report; `e029-F33` a counter or a concluded thread as a test state: A test that says Kit has paid; `e035-F28` the person the story is told in: Told in the first person; `e035-F34` what the intent says and the code does not: Where the story and the intent part; `e036-F4` refuse the first attempt at an exit and allow the second: Warned at the gate, then let out; `e038-F23` `was asked about` when the player used TELL: A claim that Hale was told about the wind; `e041-F14` a timer that is running when the story is won: The danger is over when the wheel stops; `e042-F20` an exit that is deadly only while a condition holds: Falling; `e044-F33` phrase detail while, after a branch forks: The description that a branch remembers.

## The first survey, checked

It proposes nothing for this area. It says that "channels, browser classes and media were hardly tried by the corpus". For channels that is confirmed: no corpus story has one. For media it is corrected: 20 corpus stories play or show something, on 75 lines.

## Faults already filed

- Issue 608: the comment that marks a locked claim has nowhere to go.
- Issue 675: `win` and `lose` do not stop the clause they are in. Ruled as meant (R53).
- Issue 757: a repeated or malformed header field passes.
- Issue 758: a player who is nowhere passes the compiler.
- Issue 781: hunger has no relief. The cause is above, under `hunger`.
- Issue 782: a claim whose verbs list `put` hangs.

## Questions for David

1. **Paying a score that another thing owns.** R51. Answered 2026-12-30: the plain word, and the owner's name when several have it.
2. **A score on a trait that several things carry.** R52. Answered 2026-12-30: each thing pays its own.
3. **Whether an ending ends the clause.** R53. Answered 2026-12-30: no. Each line says when it applies.
