# Words

Where the story's text lives and how it varies. Written in Phase 15, 2026-12-29, for Chord 4.5.0, by David's rules: every feature stays (R10), and a form is judged by whether it is friendly to the author, then clear, then tight (R18). "What it does in play" is quoted from two probes under [`../probes/`](../probes/).

## In short

The area has 19 forms. 15 are kept, and 4 change by David's rulings (R28, R29). No feature is dropped.

**What works.**
- A trait that speaks, with each thing's own words for the line.
- `phrase detail while`, phrasebooks, text that varies, and text written where it is spoken.
- Brackets in prose.

**What an author means and does not get.**
- A number in a sentence. Twelve stories.
- Two values in one sentence. Eight stories.
- A thing's own words, different in each situation. Five stories.
- A phrasebook's text at a `{name}` in a description. Six stories.

**What is missing.**
- By chance, and never the same twice running.
- A thing's own answer in place of a line of the platform's.
- A number written as a word, and the time of day.
- A phrase inside another phrase (issue 303).

## The forms

### `define-phrase` — Phrases
- What it is for: to keep some text under a name, often in several wordings.
- What the guide promises: `website/src/app/chord/guide/vocabulary/define-phrase/content.mdx:1` reads `` `define phrase` gives a phrase key one or more `or`-separated variants ``
- What it does in play: `probes/wd-words` prints `Clang.` and, the next time, `probes/wd-words` prints `Clunk.`
- Where it is used: 39 corpus stories, 144 lines; 20 repository stories, 1180 lines.
- Friction: e008-F33 (wrong-silently), e017-F49 (two-ways), e020-F10 (wrong-silently), e029-F18 (read-well), e042-F43 (diagnostic-misled), e044-F39 (read-well)
- What else says the same: `define-phrases`, for text with one wording.
- Verdict: keep.
- Ledger rows: L165.

### `define-phrases` — Many phrases in one block
- What it is for: to keep many short texts in one place.
- What the guide promises: `website/src/app/chord/guide/vocabulary/define-phrases/content.mdx:2` reads `` <locale>` declares many plain keys at once, under a named locale. This ``
- What it does in play: `probes/wd-words` prints `There are 5 pence in it.`
- Where it is used: 43 corpus stories, 98 lines; 14 repository stories, 15 lines.
- Friction: e017-F54 (diagnostic-misled)
- What else says the same: `define-phrase`; `inline-prose`.
- Verdict: keep. It is what a translator would be given. Left to mend: a text here cannot have a second wording, and the message for trying does not say so (`e017-F54`).
- Ledger rows: L167.

### `inline-prose` — Text where it is spoken
- What it is for: to write text where it is spoken.
- What the guide promises: `website/src/app/chord/guide/behavior/the-statements/content.mdx:25` reads `` indent prose directly under the `phrase` line and the text is declared ``
- What it does in play: `probes/wd-words` prints `Somebody shouts at you to stop.`
- Where it is used: 43 corpus stories, 719 lines; 10 repository stories, 197 lines.
- Friction: none that names it.
- What else says the same: a phrase with a name of its own.
- Verdict: keep. It is on 719 corpus lines, and it lets an author write the words where they are read.
- Ledger rows: L168.

### `strategy` — Text that varies
- What it is for: to have a text vary: in turn, by chance, or once.
- What the guide promises: the page on `define phrase` names five ways.
- What it does in play: `probes/wd-words` prints `Clunk.` is the last wording, and stays.
- Where it is used: 37 corpus stories, 106 lines; 8 repository stories, 123 lines.
- Friction: e017-F54 (diagnostic-misled), e025-F29 (read-well), e026-F19 (cannot-be-said), e029-F18 (read-well), e037-F32 (wrong-silently), e044-F29 (cannot-be-said), e044-F39 (read-well)
- What else says the same: `select` with the same five words, for statements.
- Verdict: keep. Three entries read well. Missing: by chance and never the same twice running, which four stories wanted (`e011-F17`, `e014-F18`, `e026-F19`, `e044-F29`).
- Ledger rows: L169.

### `phrase-while` — A phrase that speaks only sometimes
- What it is for: to have a text there only sometimes.
- What the guide promises: `website/src/app/chord/guide/vocabulary/define-phrase/content.mdx:56` reads `` A phrase header may carry a trailing `while <condition>` gate. This is ``
- What it does in play: `probes/wd-words` prints `A yard, where the sun is out. The gate is shut.` by day, and `probes/wd-words` prints `A yard. The gate is shut.` by night. When a statement speaks the phrase the `while` is not read (K31).
- Where it is used: 10 corpus stories, 38 lines; 4 repository stories, 44 lines.
- Friction: e001-F32 (read-well), e003-F34 (read-well), e004-F26 (read-well), e013-F39 (two-ways), e014-F22 (said-awkwardly), e015-F1 (read-well), e015-F2 (said-awkwardly), e017-F49 (two-ways), e017-F50 (two-ways), e019-F34 (read-well), e022-F45 (diagnostic-misled), e024-F32 (said-awkwardly), e032-F27 (read-well), e037-F23 (read-well), e039-F38 (wrong-silently), e044-F52 (two-ways)
- What else says the same: `detail`, for one more sentence; `phrasebook`.
- Verdict: keep. Seven entries read well. Left to mend: K31.
- Ledger rows: L171.

### `verbatim` — Text kept exactly as typed
- What it is for: to keep a text exactly as it was typed.
- What the guide promises: the page says its lines and spaces are kept.
- What it does in play: `probes/wd-words` prints `NO` with the two words under it set in from the left, as typed.
- Where it is used: 0 corpus stories, 0 lines; 6 repository stories, 6 lines.
- Friction: e039-F31 (read-well)
- What else says the same: nothing.
- Verdict: keep. No corpus story uses it, so it is a gap for Phase 21.
- Ledger rows: L178.

### `params` — Passing a value to a phrase
- What it is for: to put a value into a text as it is spoken.
- What the guide promises: the page on statements shows one value.
- What it does in play: `probes/wd-words` prints `You touch the purse and look at the bell.` With `and` between two values the line is lost (K40).
- Where it is used: 23 corpus stories, 72 lines; 2 repository stories, 4 lines.
- Friction: e012-F8 (wrong-silently), e018-F7 (diagnostic-misled), e022-F13 (wrong-silently), e024-F1 (wrong-silently), e034-F27 (wrong-silently), e038-F7 (diagnostic-misled), e039-F4 (diagnostic-misled), e041-F15 (wrong-silently), e042-F9 (wrong-silently)
- What else says the same: nothing.
- Verdict: reword. David ruled on 2026-12-29 (R28): a text names the value where it stands, `{the purse's pence}`, and in a trait by its own name, `{winds-needed}`. Passing one with `with` stays for a text that needs it, with two joined by `and`. Eight stories joined two values with `and` and the whole line vanished. Twelve wrote a number as the guide shows and were refused.
- Ledger rows: L173.

### `markers` — Words filled in as text is printed
- What it is for: to have a word filled in as a text is printed.
- What the guide promises: `website/src/app/chord/guide/world/prose-paragraphs-and-markers/content.mdx:20` reads `` A marker like `{weather}` splices generated text into prose at that ``
- What it does in play: `probes/wd-words` prints `There are 5 pence in it.` takes `{number:sum}`; `{sum}` is refused.
- Where it is used: 36 corpus stories, 294 lines; 11 repository stories, 74 lines.
- Friction: e002-F18 (wrong-silently), e005-F40 (said-awkwardly), e011-F7 (said-awkwardly), e014-F1 (wrong-silently), e014-F22 (said-awkwardly), e016-F19 (wrong-silently), e017-F2 (wrong-silently), e017-F37 (wrong-silently), e017-F49 (two-ways), e018-F8 (wrong-silently), e021-F2 (diagnostic-misled), e022-F24 (wrong-silently), e024-F32 (said-awkwardly), e026-F4 (wrong-silently), e026-F5 (platform-defect), e029-F40 (diagnostic-misled), e030-F16 (wrong-silently), e031-F16 (diagnostic-misled), e037-F2 (wrong-silently), e038-F7 (diagnostic-misled), e039-F4 (diagnostic-misled), e040-F3 (wrong-silently), e042-F8 (diagnostic-misled), e042-F24 (platform-defect)
- What else says the same: nothing.
- Verdict: reword. By R28 a marker may name a value outright, and needs no word for its kind. Left to mend: a marker that cannot be filled drops the whole line and says nothing (`e040-F3`, `e030-F16`, `e016-F19`), and one that is not there leaves its space behind (`e026-F5`).
- Ledger rows: L172, L174, L175.

### `prose` — Paragraphs of prose
- What it is for: to write what the player reads.
- What the guide promises: `website/src/app/chord/guide/world/prose-paragraphs-and-markers/content.mdx:16` reads `Within a paragraph, line breaks are yours to place: lines join with`
- What it does in play: `probes/wd-words` prints `You have never seen a yard so neat.`
- Where it is used: 43 corpus stories, 13238 lines; 34 repository stories, 6767 lines.
- Friction: none that names it.
- What else says the same: nothing.
- Verdict: keep. Left to mend: a paragraph that begins with the word `end` hangs the compiler (K9).
- Ledger rows: L175.

### `brackets` — Styled words
- What it is for: to set some words apart: italic, bold, a colour.
- What the guide promises: `website/src/app/chord/guide/world/brackets-in-prose/content.mdx:1` reads `` A bracket styles the words inside it. Write `[name:words]` anywhere in ``
- What it does in play: `probes/wd-words` prints `A bell with RING ME on it, and a scrawl.` The styles are for the page.
- Where it is used: 16 corpus stories, 198 lines; 3 repository stories, 30 lines.
- Friction: e003-F38 (read-well), e041-F18 (read-well), e041-F34 (wrong-silently)
- What else says the same: nothing.
- Verdict: keep. Two of its three entries read well.
- Ledger rows: L176.

### `browser-classes` — Styles of the author's own
- What it is for: to add styles of the author's own.
- What the guide promises: the page on brackets has it.
- What it does in play: `[chalk:a scrawl]` compiles once `chalk` is on the list.
- Where it is used: 6 corpus stories, 6 lines; 2 repository stories, 3 lines.
- Friction: none that names it.
- What else says the same: nothing.
- Verdict: keep.
- Ledger rows: L177.

### `own-phrase` — A thing's own words
- What it is for: to give a thing its own words for what a trait, or the story, would say for it.
- What the guide promises: `website/src/app/chord/guide/world/per-entity-phrase-overrides/content.mdx:2` reads `` back in its own voice. A `phrase <key>:` line in a `create` block ``
- What it does in play: `probes/wd-things` prints `The bell gives one clear note.` where the gong has `probes/wd-things` prints `It rings.`
- Where it is used: 23 corpus stories, 184 lines; 4 repository stories, 12 lines.
- Friction: e005-F22 (read-well), e006-F26 (read-well), e011-F26 (read-well), e013-F21 (said-awkwardly), e016-F28 (read-well), e019-F44 (said-awkwardly), e021-F23 (read-well), e022-F28 (said-awkwardly), e023-F28 (read-well), e025-F9 (read-well), e031-F3 (wrong-silently), e031-F7 (read-well), e036-F3 (read-well)
- What else says the same: nothing.
- Verdict: reword. Nine of its 13 entries read well, more than for any other form here. David ruled on 2026-12-29 (R29): a thing's own words may depend on its situation, `phrase description while the wall mark is washed:`. Five stories tried it and were refused, though the guide's page on expanses teaches it. Left to mend: a thing cannot reword what the platform says of it, and a name nothing speaks is accepted in silence (`e016-F7`, `e031-F3`); and a trait's line that every carrier replaces still needs a text nobody hears (three stories).
- Ledger rows: L179.

### `detail` — Details that come and go
- What it is for: to add a sentence to a description while something is so.
- What the guide promises: `website/src/app/chord/guide/world/per-entity-phrase-overrides/content.mdx:35` reads `` The `detail` key is special: it appends a live detail sentence to the ``
- What it does in play: `probes/wd-things` prints `A bell. There is mud on it.`
- Where it is used: 43 corpus stories, 510 lines; 8 repository stories, 50 lines.
- Friction: e003-F30 (wrong-silently), e003-F34 (read-well), e008-F31 (read-well), e012-F36 (platform-defect), e013-F39 (two-ways), e015-F1 (read-well), e017-F50 (two-ways), e018-F33 (wrong-silently), e032-F31 (read-well), e033-F30 (read-well), e039-F8 (said-awkwardly), e044-F52 (two-ways)
- What else says the same: `phrase-while` at a marker.
- Verdict: keep. It is in all 43 stories, and five entries read well. Left to mend: on a thing with no description the platform's stock line comes first (`e012-F36`, `e018-F33`). Missing: a trait that adds one (`e013-F39`, `e039-F8`).
- Ledger rows: L181.

### `presence-phrases` — Coming, going and being there
- What it is for: to say that a person or thing is there, in the author's own words.
- What the guide promises: no page explains it.
- What it does in play: `probes/wd-things` prints `A cat is asleep on the wall.` It is listed below as well, and once taken it is on the wall still.
- Where it is used: 3 corpus stories, 6 lines; 7 repository stories, 33 lines.
- Friction: e002-F13 (wrong-silently), e036-F21 (cannot-be-said), e036-F24 (cannot-be-said)
- What else says the same: `detail` on the room.
- Verdict: reword. By R29 there may be one for each situation (`e036-F24`). Left to mend: that the cat is listed as well, that the line goes on after it is taken, and that no page explains it.
- Ledger rows: L180.

### `trait-phrases` — Words kept on a trait
- What it is for: to keep a trait's words with the trait.
- What the guide promises: the page on traits shows it.
- What it does in play: `probes/wd-things` prints `It rings.`
- Where it is used: 4 corpus stories, 10 lines; 5 repository stories, 10 lines.
- Friction: e019-F44 (said-awkwardly)
- What else says the same: `define-phrases`.
- Verdict: keep.
- Ledger rows: L167.

### `room-name` — A room's heading
- What it is for: to have a room's heading be other than its name.
- What the guide promises: the page on regions shows it.
- What it does in play: `probes/wd-words` prints `The Yard, by Moonlight`
- Where it is used: 4 corpus stories, 8 lines; 2 repository stories, 2 lines.
- Friction: e010-F7 (platform-defect), e010-F28 (read-well)
- What else says the same: nothing.
- Verdict: keep.
- Ledger rows: L77.

### `first-visit` — A different description on the first visit
- What it is for: to describe a room differently the first time.
- What the guide promises: `website/src/app/chord/guide/world/the-first-visit-description/content.mdx:1` reads `` A room can carry a `first time` block: prose shown in place of the ``
- What it does in play: `probes/wd-words` prints `You have never seen a yard so neat.`
- Where it is used: 9 corpus stories, 19 lines; 9 repository stories, 19 lines.
- Friction: none that names it.
- What else says the same: `first time` in a clause, which counts and does not describe.
- Verdict: keep.
- Ledger rows: L78.

### `override-message` — Changing what the platform says
- What it is for: to change what the platform says, everywhere.
- What the guide promises: `website/src/app/chord/guide/vocabulary/define-phrase/content.mdx:103` reads `` `override message <name>` replaces a line the platform prints, for the ``
- What it does in play: `probes/wd-words` prints `You take the purse, and it is heavier than it looks.`
- Where it is used: 17 corpus stories, 27 lines; 4 repository stories, 13 lines.
- Friction: e002-F36 (read-well)
- What else says the same: nothing.
- Verdict: keep. Missing: changing it for one thing.
- Ledger rows: L182.

### `phrasebook` — Phrasebooks
- What it is for: to change many texts together while something is so.
- What the guide promises: `website/src/app/chord/guide/vocabulary/define-phrasebook/content.mdx:1` reads `A phrasebook groups phrase definitions into one named collection,`
- What it does in play: `probes/wd-words` prints `It is dark now.`
- Where it is used: 7 corpus stories, 40 lines; 5 repository stories, 8 lines.
- Friction: e004-F2 (wrong-silently), e004-F26 (read-well), e014-F1 (wrong-silently), e017-F37 (wrong-silently), e017-F38 (read-well), e022-F24 (wrong-silently), e022-F45 (diagnostic-misled), e026-F4 (wrong-silently), e032-F27 (read-well), e037-F2 (wrong-silently), e037-F23 (read-well), e037-F32 (wrong-silently), e042-F24 (platform-defect), e042-F25 (read-well)
- What else says the same: `while` on each phrase.
- Verdict: keep. Five entries read well. It does what no other form does: a whole voice at once. Left to mend: the guide says a `{name}` in prose finds a book's text, and it prints the braces. Six stories met that.
- Ledger rows: L183.

## Entries that name no form of the area

- **A number in a sentence, and two values.** `e003-F28` Saying a number; `e018-F28` Two values in one phrase; `e030-F3` A second value handed to a phrase with `and`; `e031-F15` Two values for one phrase; `e018-F9` Nine minutes, in words; `e012-F9` What time is it.
- **Changing what the platform says of one thing.** `e016-F7` The stela has its own answer to being taken.
- **The first line that fits, and one phrase inside another.** `e022-F16` Pim's advice is the first that applies; `e022-F18` One lesson, reached by asking or by handing over.
- **The rest.** `e008-F47` Take all, where there is nothing; `e013-F23` A sentence that wraps on the word end; `e025-F27` There is no way through there.

These name a form of another area, and touch this one: `e001-F39` a description that depends on a state: A doorstep, a diver and a mud flat, each in two conditions; `e020-F38` a description that depends on a state: Two ways to describe the reactor's state; `e010-F13` a phrase inside a phrase: The nocturne in the last scene; `e017-F51` a phrase every carrier overrides still needs a story-wide text: A sentence nobody can hear; `e039-F46` a default phrase every carrier overrides: A line nobody can hear; `e044-F5` a phrase inside another phrase: The same three beam lines in three places; `e033-F26` first time prose on a thing: A longer description the first time you see the elephant; `e002-F49` one clause in a trait, with each thing's own words: Four snapshots with writing on the back; `e022-F29` a trait speaks and each person answers in their own words: Slate's answer to every rough word is one line each; `e026-F34` trait data compared with another thing's state, and a refusal each bird words for herself: The right moment for each raven; `e039-F25` a trait speaks, and each thing has its own words: What a bearing sounds like; `e034-F24` a present phrase, and the list of what is here: A cat asleep on the drawers; `e004-F4` printing a counter: How many coins, in words; `e010-F9` a counter's value in a phrase: The watch says how long is left; `e015-F9` a counter printed as a word in a sentence: Two more, one more; `e025-F4` a counter in a phrase: A clock that reads like a clock; `e042-F10` a counter passed to a phrase, then changed in the same turn: The number is read too late; `e005-F11` present phrase by state: A person seen at what they are doing; `e018-F39` description that changes with a state: Prose that stays as it was; `e004-F29` a phrase of the thing over the phrase of the trait: One trait finds the mark, each piece says how; `e010-F18` a thing's own words for a phrase its trait speaks: Two guests, one clause; `e013-F34` trait phrase answered by the thing: What a wall says.

## The first survey, checked

| What it said | Now |
|---|---|
| A trait speaks with a thing's own words 700 times, in all 43 stories | corrected by the census: 184 lines in 23 stories |
| `phrase detail while` 510 times, in all 43 | confirmed |
| 13 stories met printing a number in a sentence | 12 by the entries here |
| 4 stories wanted chance without a repeat | confirmed |
| Reduction 5, one way to hold words | withdrawn. Each of the ways does something the others do not, and an author can start with text written where it is spoken |
| Reduction 8, one way to pass values | R28 |

## Questions for David

1. **How a value gets into a sentence.** Answered: the text names it (R28).
2. **Whether a thing's own words may depend on its situation.** Answered: yes (R29).
