# A person's inner life

What a person is like, and what moves them. Written in Phase 18, 2026-12-29, for Chord 4.5.0, by David's rules: every feature stays (R10), and a form is judged by whether it is friendly to the author, then clear, then tight (R18). "What it does in play" is quoted from three probes under [`../probes/`](../probes/).

## In short

The area has 19 forms. 15 are kept, and 4 change by David's rulings (R38 to R43). No feature is dropped.

**What works.**
- Goals written in the words of actions, and what people remember. 36 entries between them say that they read well.
- `knows`, `make … know`, and a feeling once it has been changed.
- Principles, temperament and conscience, by one route that the guide does not show.

**Why 22 stories found that the lines of character change nothing.** They act in two places, and the guide names neither.
- A topic marked `confided` on the `knows` line. When the player asks about it, the person's principles, temperament, fear and feelings decide whether they tell.
- A line marked `claims <fact> is <value>`. When it is not what the person thinks, it is a lie, and it weighs on them until they are `burdened` and then `breaking`.

The corpus has neither word in any story. In `probes/il-secrets` five clerks hold one secret, and what each is like decides who tells it.

**What an author means and does not get.**
- A principle of their own. 13 stories.
- Somebody seen to lose face. 12 stories.
- A goal that comes round again. 12 stories.
- A mood or a feeling changed from another thing's block. Eight stories.
- A goal that changes something. Nine stories.
- An influence that holds only while something is so. Five stories.

**What goes wrong in play.**
- `burdened by` does nothing. 30 entries.
- A mood does not stay on the word it was given. 20 of the 41 mood entries are marked K2.
- `makes mood` in an influence cannot be seen, and `active` does nothing.
- News reaches only people who have a `spreads` line of their own.
- A goal goes on when its reason has gone.

**What no corpus story uses**, for Phase 21: `claims`, `confided`, `define topic`, `define profile` and `cognitive-profile`. `define code` and `define honor` have none either, and `thinks`, `spreads` and `resists` have one story each.

## The forms


### `personality` — Personality
- What it is for: to say what a person is like in plain words.
- What the guide promises: `website/src/app/chord/guide/characters-and-conversation/personality-and-temperament/content.mdx:1` reads `**Personality** is a list of adjectives on the create line`
- What it does in play: of the fourteen words, `remorseful` shows: Dunn is `very remorseful`, and after one false answer `probes/il-secrets` prints `"I sleep badly," says Dunn.`, where the repository's own conscience story, with a person who is only `stubborn`, needs two.
- Where it is used: 34 corpus stories, 127 lines; 5 repository stories, 29 lines.
- Friction: e001-F38 (wrong-silently), e002-F22 (said-awkwardly), e004-F36 (wrong-silently), e007-F23 (said-awkwardly), e008-F43 (wrong-silently), e009-F10 (said-awkwardly), e010-F2 (wrong-silently), e011-F13 (wrong-silently), e015-F49 (wrong-silently), e020-F39 (said-awkwardly), e025-F23 (cannot-be-said), e027-F36 (wrong-silently), e033-F36 (said-awkwardly), e034-F28 (wrong-silently), e035-F39 (wrong-silently), e036-F32 (wrong-silently), e038-F24 (said-awkwardly)
- What else says the same: a declared state.
- Verdict: keep. The words are not idle, but almost nothing says where they are read. `remorseful` doubles what a false answer costs and `untroubled` quarters it (`packages/character/src/arbiter/pressure.ts:61-62`). `impulsive`, `curious`, `vain` and `paranoid` weigh on who speaks up unasked (`packages/character/src/conversation/scene-binding.ts:156-158`). The other eight, and any word of the author's own, are read by nothing. Left to mend: that, and the guide, which says personality colors how a line is delivered. Missing: asking about one, `when Hal is vain` (`e025-F23`).
- Ledger rows: L197.

### `intensity` — How much of it a person has
- What it is for: to say how much of it a person has.
- What the guide promises: `website/src/app/chord/guide/characters-and-conversation/personality-and-temperament/content.mdx:2` reads `optionally graded by an intensity`
- What it does in play: Dunn's `very` could not be told apart: the code asks only whether he is remorseful at all.
- Where it is used: 23 corpus stories, 47 lines; 3 repository stories, 11 lines.
- Friction: none that names it.
- What else says the same: nothing.
- Verdict: keep. Left to mend: it is read only where `impulsive`, `curious`, `vain` and `paranoid` are.
- Ledger rows: L197.

### `temperament` — What wins in a person
- What it is for: to say what wins in a person when two things pull.
- What the guide promises: `website/src/app/chord/guide/characters-and-conversation/personality-and-temperament/content.mdx:13` reads `a tiebreak, not`
- What it does in play: Abel and Brock hold the same secret and the same principle, and both are panicked. With `duty over fear`, `probes/il-secrets` prints `Abel says, "I don't know anything about that."`. With `fear over duty`, `probes/il-secrets` prints `"Under the stairs! Under the stairs!" says Brock.`.
- Where it is used: 29 corpus stories, 51 lines; 4 repository stories, 10 lines.
- Friction: e001-F38 (wrong-silently), e002-F22 (said-awkwardly), e004-F36 (wrong-silently), e007-F23 (said-awkwardly), e009-F10 (said-awkwardly), e010-F2 (wrong-silently), e011-F13 (wrong-silently), e012-F37 (wrong-silently), e015-F49 (wrong-silently), e020-F39 (said-awkwardly), e022-F31 (wrong-silently), e023-F42 (wrong-silently), e027-F36 (wrong-silently), e034-F28 (wrong-silently), e035-F39 (wrong-silently), e038-F24 (said-awkwardly)
- What else says the same: nothing.
- Verdict: keep. It works, and no corpus story could find out how: it is asked only when the player asks about a topic marked `confided`, and the guide never mentions that word. Left to mend: the guide; and a goal, which ADR-318 D1 also puts before it, is not weighed.
- Ledger rows: L198.

### `mood` — Mood
- What it is for: to say how a person feels now, and to change it.
- What the guide promises: `website/src/app/chord/guide/characters-and-conversation/mood/content.mdx:1` reads `is the one piece of character state that moves during play`
- What it does in play: Rook starts calm, and `probes/il-minds` prints `"Calm," says Rook.`. After `change mood to angry`, and after each of two moods of the story's own, `probes/il-minds` prints `"None of those," says Rook.`.
- Where it is used: 43 corpus stories, 261 lines; 6 repository stories, 39 lines.
- Friction: e001-F25 (said-awkwardly), e003-F31 (said-awkwardly), e005-F27 (wrong-silently), e005-F46 (wrong-silently), e007-F2 (wrong-silently), e008-F12 (said-awkwardly), e008-F43 (wrong-silently), e009-F10 (said-awkwardly), e009-F12 (wrong-silently), e010-F21 (wrong-silently), e011-F20 (wrong-silently), e013-F13 (said-awkwardly), e015-F32 (said-awkwardly), e016-F12 (wrong-silently), e018-F23 (wrong-silently), e019-F45 (two-ways), e020-F15 (wrong-silently), e022-F4 (wrong-silently), e023-F19 (wrong-silently), e023-F20 (said-awkwardly), e023-F24 (wrong-silently), e023-F44 (wrong-silently), e024-F17 (wrong-silently), e025-F16 (diagnostic-misled), e026-F16 (cannot-be-said), e026-F17 (said-awkwardly), e028-F17 (wrong-silently), e029-F16 (said-awkwardly), e030-F34 (wrong-silently), e032-F19 (wrong-silently), e033-F4 (said-awkwardly), e034-F3 (said-awkwardly), e035-F16 (wrong-silently), e036-F20 (wrong-silently), e036-F45 (said-awkwardly), e037-F26 (wrong-silently), e038-F20 (wrong-silently), e039-F19 (said-awkwardly), e040-F18 (said-awkwardly), e041-F6 (cannot-be-said), e044-F2 (wrong-silently)
- What else says the same: a declared state, which stories wrote beside it or in its place.
- Verdict: reword. Ruled (R38): the line says whose mood it is, `change Pim's mood to calm`, in any block. Today `change mood to` means the owner of the block, so in another thing's block it compiles and then fails in play (K42). Left to mend, and the commonest fault of the form: the mood starts back at once toward the one the person began with, so the word just set is no longer true when it is asked about (K2, K3). The drift is decided (ADR-310 D6). That it takes the word away on the same turn is not.
- Ledger rows: L199.

### `feels` — Feelings for others
- What it is for: to say what a person feels for another, change it and ask it.
- What the guide promises: `website/src/app/chord/guide/characters-and-conversation/feelings-and-knowledge/content.mdx:2` reads `disposition and its preposition are one unit`
- What it does in play: `probes/il-minds` prints `"I am not sure of you," says Rook.` and, once it had been changed, `probes/il-minds` prints `"I like you," says Rook.`.
- Where it is used: 26 corpus stories, 92 lines; 3 repository stories, 35 lines.
- Friction: e001-F15 (cannot-be-said), e007-F32 (read-well), e008-F43 (wrong-silently), e009-F10 (said-awkwardly), e010-F2 (wrong-silently), e011-F12 (cannot-be-said), e012-F21 (said-awkwardly), e012-F27 (said-awkwardly), e015-F48 (two-ways), e019-F16 (cannot-be-said), e023-F55 (said-awkwardly), e023-F56 (two-ways), e024-F7 (wrong-silently), e024-F8 (read-well), e026-F41 (wrong-silently), e027-F31 (read-well), e032-F19 (wrong-silently), e036-F9 (diagnostic-misled), e039-F33 (wrong-silently), e044-F41 (read-well)
- What else says the same: a declared state.
- Verdict: reword. Ruled (R39): a feeling has a strength, there may be several toward one target, an event may be the target, and `feels` goes: `somewhat dislikes the rower`. Today it is one of eight words on one scale, and does not read as English (`feels likes the player`, `feels dislikes toward the player`). One is changed by `make Skorri trust the rower` and ended by `make Skorri stop disliking the rower`, in any block, which takes the place of the feeling half of R38. It works, and unlike a mood it stays where it is put. Left to mend: the guide gives `dislikes toward` and `trusts toward` as the words, which `change feeling` refuses, and does not say that a feeling can be changed or asked about (`e035-F29`, `e015-F48`, `e036-F9`).
- Ledger rows: L200.

### `knows` — What a person knows
- What it is for: to say what a person knows, and to have them learn it.
- What the guide promises: `website/src/app/chord/guide/characters-and-conversation/feelings-and-knowledge/content.mdx:12` reads `The pair is the point.`
- What it does in play: `probes/il-minds` prints `"I heard about the tide," says Nan.` once Rook had told her, and `probes/il-secrets` keeps or tells the vault by what each clerk is like.
- Where it is used: 35 corpus stories, 135 lines; 5 repository stories, 39 lines.
- Friction: e001-F34 (two-ways), e004-F36 (wrong-silently), e005-F8 (read-well), e006-F28 (read-well), e008-F10 (wrong-silently), e010-F2 (wrong-silently), e018-F15 (cannot-be-said), e024-F41 (wrong-silently), e026-F24 (said-awkwardly), e026-F33 (read-well), e026-F43 (two-ways), e027-F36 (wrong-silently), e028-F32 (read-well), e032-F19 (wrong-silently), e034-F2 (said-awkwardly), e034-F26 (said-awkwardly), e035-F4 (said-awkwardly), e035-F5 (read-well), e038-F24 (said-awkwardly)
- What else says the same: a state on a thing (`e026-F43`).
- Verdict: keep. `make … know` and `when … knows` read well (`e006-F28`, `e026-F33`, `e028-F32`, `e035-F5`). `confided` on this line is what brings `never betrays a confidence`, `temperament` and `answers honestly` to life, and the guide does not mention it. Left to mend: that; and how sure a person is, which the guide says a row can read and no condition can ask (`e008-F10`).
- Ledger rows: L201, L202.

### `define-topic` — A name for something seen
- What it is for: to give a short name to something a person saw done.
- What the guide promises: nothing. No page describes it.
- What it does in play: `probes/il-minds` has `define topic Vera steals as vera-theft`. It compiles, and nobody stole.
- Where it is used: 0 corpus stories, 0 lines; 1 repository stories, 1 lines.
- Friction: none that names it.
- What else says the same: nothing.
- Verdict: keep. No corpus story uses it, so it is a gap for Phase 21. Left to mend: the guide.
- Ledger rows: L201.

### `thinks` — What a person believes
- What it is for: to say what a person takes to be true, right or wrong.
- What the guide promises: `website/src/app/chord/guide/characters-and-conversation/feelings-and-knowledge/content.mdx:30` reads `records a belief about`
- What it does in play: Dunn thinks the ledger is doctored and says that it is clean, and that is what makes it a lie: `probes/il-secrets` prints `"I doctored them. All of them," says Dunn.` after three.
- Where it is used: 1 corpus stories, 2 lines; 3 repository stories, 12 lines.
- Friction: e012-F13 (said-awkwardly), e014-F36 (cannot-be-said)
- What else says the same: `knows`, for a story that never has anyone lie.
- Verdict: keep. It is one half of a lie, and the line that says otherwise (`claims-tag`) is the other. Alone it does nothing, and the guide shows it alone. Missing: changing a belief and asking about one, `make Benny think …` and `when Benny thinks …`. Two stories tried (`e012-F13`, `e014-F36`).
- Ledger rows: L203.

### `claims-tag` — A line that states a fact
- What it is for: to say what a line asserts, so that a person can be lying.
- What the guide promises: nothing. No page mentions it.
- What it does in play: Dunn's denial has it. `probes/il-secrets` prints `"Never better," says Dunn.` before, `probes/il-secrets` prints `"I sleep badly," says Dunn.` after one, and `probes/il-secrets` prints `"I doctored them. All of them," says Dunn.` after three.
- Where it is used: 0 corpus stories, 0 lines; 2 repository stories, 8 lines.
- Friction: none that names it.
- What else says the same: nothing.
- Verdict: keep. No corpus story uses it, because nothing tells an author that it exists. It is the only way found in which a conscience grows heavier by what a person says. Left to mend: the guide, and the grammar file, which has it only in a comment.
- Ledger rows: L227, added by R44.

### `spreads` — Gossip
- What it is for: to have news travel from person to person.
- What the guide promises: `website/src/app/chord/guide/characters-and-conversation/feelings-and-knowledge/content.mdx:32` reads `lets knowledge`
- What it does in play: `probes/il-minds` prints `Rook mentions something to Nan.` Tess stood beside her and `probes/il-minds` prints `"What tide?" says Tess.`.
- Where it is used: 1 corpus stories, 1 lines; 4 repository stories, 13 lines.
- Friction: e008-F25 (wrong-silently)
- What else says the same: nothing.
- Verdict: keep. Left to mend: news reaches only people who have a `spreads` line themselves, even `spreads nothing`. Nan has one and Tess has not. Nothing says so, and issue 777 and `e008-F25` both met it. The line printed when it happens is the platform's own, and names no subject.
- Ledger rows: L204.

### `profile` — How a person's mind works
- What it is for: to say how a person's mind works.
- What the guide promises: nothing. No page describes it.
- What it does in play: Hugh in `probes/il-minds` has one, and nothing he said or did showed it.
- Where it is used: 0 corpus stories, 0 lines; 1 repository stories, 6 lines.
- Friction: none that names it.
- What else says the same: nothing.
- Verdict: keep. No corpus story uses it, so it is a gap for Phase 21. What reads it is narrow: what a person sees that is not there, how they take in what they are told, and how a talk hangs together. Left to mend: the guide.
- Ledger rows: L205.

### `principles` — What a person will not do
- What it is for: to say what a person will not do, and whom they guard.
- What the guide promises: `website/src/app/chord/guide/characters-and-conversation/principles/content.mdx:1` reads `is a line a person will not cross`
- What it does in play: Corin has no principle, and `probes/il-secrets` prints `"Under the stairs, I should think," says Corin.` Abel has one and does not. Flint also `answers honestly`, the two pull against each other, and `probes/il-secrets` prints `Flint says, "I don't know anything about that."`.
- Where it is used: 32 corpus stories, 79 lines; 3 repository stories, 8 lines.
- Friction: e001-F16 (cannot-be-said), e001-F38 (wrong-silently), e002-F22 (said-awkwardly), e003-F16 (said-awkwardly), e008-F24 (wrong-silently), e009-F10 (said-awkwardly), e010-F2 (wrong-silently), e011-F13 (wrong-silently), e012-F37 (wrong-silently), e013-F2 (cannot-be-said), e015-F21 (cannot-be-said), e018-F17 (cannot-be-said), e020-F25 (said-awkwardly), e021-F17 (said-awkwardly), e022-F31 (wrong-silently), e023-F42 (wrong-silently), e024-F14 (cannot-be-said), e024-F41 (wrong-silently), e027-F10 (cannot-be-said), e027-F36 (wrong-silently), e028-F21 (cannot-be-said), e030-F11 (cannot-be-said), e032-F19 (wrong-silently), e034-F28 (wrong-silently), e035-F20 (cannot-be-said), e036-F32 (wrong-silently), e038-F24 (said-awkwardly), e040-F15 (cannot-be-said), e044-F20 (cannot-be-said)
- What else says the same: a `refuse` in a clause, which is what every story wrote.
- Verdict: keep. `never betrays a confidence` works on a `confided` topic. `never lies` is broken when a line `claims` what the person does not think. `answers honestly` is weighed against a confidence. Left to mend: `never harms`, `steals`, `abandons` and `trespasses` stop nobody that was found in play, `protects` moves nobody (`e022-F31`), and the guide does not say what each one touches. Missing: a principle of the author's own, `never takes a gift`. 13 stories wanted it, more than any other thing in the area that cannot be said. ADR-318 D4 decided against it: a word the platform cannot detect cannot be a principle. It is carried to Phase 23.
- Ledger rows: L206.

### `code-honor` — Codes and honor
- What it is for: to name a set of principles, or what a person will not be seen to do.
- What the guide promises: nothing. The page on principles does not name either.
- What it does in play: Edda has `code clerks-code`, which holds `never betrays a confidence`, and `probes/il-secrets` prints `Edda says, "I don't know anything about that."`.
- Where it is used: 7 corpus stories, 7 lines; 1 repository stories, 1 lines.
- Friction: e009-F10 (said-awkwardly), e023-F42 (wrong-silently), e038-F24 (said-awkwardly)
- What else says the same: `never`, written out.
- Verdict: keep. `code` works. `honor` waits on the acts it is about, and nothing in the platform makes one happen (issue 1016). Ruled (R43): the author does, with `Ansgar admits fault` as a line in a clause.
- Ledger rows: L207.

### `burdened` — Conscience
- What it is for: to have a secret weigh on a person.
- What the guide promises: `website/src/app/chord/guide/characters-and-conversation/conscience/content.mdx:2` reads `says a known topic weighs on them`
- What it does in play: Gale is burdened by the fire and is `very remorseful`. She was asked about it four times, and `probes/il-secrets` prints `"Never better," says Gale.`.
- Where it is used: 22 corpus stories, 22 lines; 3 repository stories, 8 lines.
- Friction: e002-F21 (wrong-silently), e004-F18 (said-awkwardly), e005-F28 (wrong-silently), e006-F22 (wrong-silently), e007-F11 (wrong-silently), e008-F11 (said-awkwardly), e009-F11 (said-awkwardly), e010-F20 (wrong-silently), e011-F19 (wrong-silently), e012-F23 (wrong-silently), e013-F14 (wrong-silently), e014-F20 (wrong-silently), e015-F33 (said-awkwardly), e016-F13 (wrong-silently), e017-F25 (wrong-silently), e019-F17 (wrong-silently), e021-F15 (cannot-be-said), e023-F23 (cannot-be-said), e024-F12 (wrong-silently), e025-F7 (wrong-silently), e027-F6 (said-awkwardly), e029-F6 (said-awkwardly), e031-F13 (wrong-silently), e032-F20 (said-awkwardly), e037-F25 (cannot-be-said), e039-F18 (said-awkwardly), e040-F17 (wrong-silently), e041-F9 (said-awkwardly), e042-F13 (cannot-be-said), e044-F17 (cannot-be-said)
- What else says the same: `claims`, which does work.
- Verdict: keep. Left to mend, and met by 30 entries in 30 stories: `burdened by` is stored on the person, and a search of `packages` on 2026-12-29 found nothing that reads it. ADR-318 D8 says it is guilt a person has from the start, so the person should begin `burdened`. The bands themselves work: Dunn passes through all three. Missing: a burden taken up in play (`e034-F8`).
- Ledger rows: L208.

### `influence` — Influence
- What it is for: to have a person's presence tell on others.
- What the guide promises: `website/src/app/chord/guide/characters-and-conversation/influence-and-face-acts/content.mdx:1` reads `is a standing effect one person has on the people around`
- What it does in play: `probes/il-minds` prints `Vera's stare goes round the room.` She `makes mood nervous`, and `probes/il-minds` prints `"All is well," says Wilf.`.
- Where it is used: 18 corpus stories, 18 lines; 2 repository stories, 4 lines.
- Friction: e003-F18 (said-awkwardly), e005-F12 (platform-defect), e005-F32 (wrong-silently), e005-F46 (wrong-silently), e008-F13 (said-awkwardly), e009-F3 (platform-defect), e009-F17 (said-awkwardly), e013-F15 (wrong-silently), e015-F22 (cannot-be-said), e017-F23 (cannot-be-said), e017-F24 (wrong-silently), e022-F22 (read-well), e023-F24 (wrong-silently), e023-F25 (platform-defect), e027-F9 (cannot-be-said), e030-F34 (wrong-silently), e033-F24 (wrong-silently), e036-F14 (said-awkwardly), e038-F30 (read-well), e039-F3 (cannot-be-said), e041-F6 (cannot-be-said), e044-F18 (wrong-silently), e044-F44 (two-ways)
- What else says the same: an every-turn clause.
- Verdict: reword. Ruled (R42): an influence may have a `while`. Four stories wrote it there and were refused, and a fifth wrote it on the influence's phrase, where it is passed over (`e005-F32`). Left to mend: `makes mood` is recorded and the condition asks the mood beneath it (`packages/story-loader/src/evaluator.ts:592`), and `active` runs nothing at all (K13); its line is said again each time somebody comes in, and does not say who it fell on (`e015-F23`, `e026-F50`); two wordings in its phrase print the word `variants` (`e005-F12`, `e009-F3`).
- Ledger rows: L209.

### `resists` — Resisting an influence
- What it is for: to have a person shrug an influence off.
- What the guide promises: `website/src/app/chord/guide/characters-and-conversation/influence-and-face-acts/content.mdx:9` reads `Influence can be resisted, and both outcomes are authorable`
- What it does in play: Hugh resists and Wilf does not, and they answered alike. Hugh's line was not printed when the player came in, because he had shrugged it off before that.
- Where it is used: 1 corpus stories, 1 lines; 1 repository stories, 1 lines.
- Friction: none that names it.
- What else says the same: nothing.
- Verdict: keep. Left to mend: it cannot be told from not resisting until `makes mood` can be seen.
- Ledger rows: L209.

### `goal` — Goals
- What it is for: to give a person something to do, step by step.
- What the guide promises: `website/src/app/chord/guide/characters-and-conversation/goals/content.mdx:1` reads `is a short authored plan a person pursues on their own`
- What it does in play: Moll fetched a pail: `probes/il-goals` prints `Moll gives the pail to Ives.` The lamp that set her going was put out the turn after it was lit, and she went on. When it was lit again she set off again, and stood in the Barn waiting for a pail that was no longer there.
- Where it is used: 40 corpus stories, 109 lines; 7 repository stories, 12 lines.
- Friction: e001-F30 (read-well), e001-F37 (wrong-silently), e002-F23 (said-awkwardly), e003-F11 (said-awkwardly), e003-F13 (wrong-silently), e003-F37 (read-well), e004-F8 (said-awkwardly), e005-F7 (platform-defect), e005-F8 (read-well), e005-F23 (said-awkwardly), e005-F41 (wrong-silently), e005-F43 (platform-defect), e006-F7 (wrong-silently), e006-F8 (wrong-silently), e007-F28 (read-well), e008-F8 (said-awkwardly), e009-F16 (said-awkwardly), e010-F29 (read-well), e011-F1 (wrong-silently), e011-F2 (wrong-silently), e012-F7 (cannot-be-said), e012-F29 (read-well), e013-F12 (said-awkwardly), e013-F35 (wrong-silently), e014-F3 (wrong-silently), e015-F15 (wrong-silently), e015-F40 (read-well), e016-F14 (wrong-silently), e016-F31 (read-well), e018-F24 (platform-defect), e018-F25 (read-well), e018-F26 (wrong-silently), e019-F14 (said-awkwardly), e019-F37 (wrong-silently), e020-F18 (said-awkwardly), e020-F30 (read-well), e020-F36 (wrong-silently), e021-F25 (read-well), e023-F3 (wrong-silently), e023-F4 (said-awkwardly), e023-F13 (wrong-silently), e023-F14 (wrong-silently), e023-F15 (wrong-silently), e023-F46 (wrong-silently), e024-F31 (said-awkwardly), e025-F14 (wrong-silently), e026-F27 (said-awkwardly), e026-F35 (read-well), e026-F40 (cannot-be-said), e027-F7 (said-awkwardly), e028-F3 (said-awkwardly), e028-F20 (wrong-silently), e028-F46 (said-awkwardly), e029-F7 (wrong-silently), e030-F5 (read-well), e030-F39 (said-awkwardly), e032-F10 (said-awkwardly), e032-F28 (read-well), e032-F37 (said-awkwardly), e033-F9 (read-well), e033-F21 (said-awkwardly), e034-F6 (said-awkwardly), e034-F13 (read-well), e034-F19 (said-awkwardly), e034-F20 (platform-defect), e034-F25 (wrong-silently), e036-F6 (said-awkwardly), e036-F28 (read-well), e037-F16 (platform-defect), e037-F22 (read-well), e039-F2 (wrong-silently), e039-F29 (read-well), e039-F36 (wrong-silently), e039-F40 (platform-defect), e039-F41 (wrong-silently), e040-F12 (said-awkwardly), e042-F16 (said-awkwardly), e042-F17 (read-well), e042-F29 (platform-defect), e042-F37 (wrong-silently)
- What else says the same: `patrol`, and an every-turn clause.
- Verdict: reword. 20 of its 80 entries read well, more than for any form in the area. Ruled (R40): `change` is a step. Ruled (R41): a goal may say `repeating` or `once` after its priority. Ruled (R49): a `while` on its first line makes a goal last only while something is so, and one with only `active when` carries on to its end (K15); a step may take a `when`; and `move <person> to` puts a person in a room with no way between, which today compiles and does nothing. Ruled (R46 to R48): the player may give a person a goal, with a cue and a clock. Left to mend: `wait for` is passed once; a walk is not told (K18); a step that cannot be done waits for ever; and the guide does not say that a goal runs once each time its condition becomes true.
- Ledger rows: L210.

### `say-list` — Choosing what a goal says
- What it is for: to choose what a person says when the time comes.
- What the guide promises: `website/src/app/chord/guide/characters-and-conversation/goals/content.mdx:84` reads `step can hold a list`
- What it does in play: Moll's list has a line for when she is content and one for the rest, and `probes/il-goals` prints `"There is the lamp lit," says Moll.`.
- Where it is used: 4 corpus stories, 5 lines; 1 repository stories, 1 lines.
- Friction: none that names it.
- What else says the same: nothing.
- Verdict: keep. The entry with no `when` stands for every other case. R18 ruled that no clause is a fallback, and that ruling was about clauses. This is noted and not asked.
- Ledger rows: L211.

### `memory` — Memory
- What it is for: to say what a person remembers, change it and ask it.
- What the guide promises: `website/src/app/chord/guide/characters-and-conversation/memory/content.mdx:1` reads `Everyone in a story remembers the things, people and rooms they come`
- What it does in play: before Moll had seen the pail `probes/il-goals` prints `"What pail?" says Moll.`, and afterwards `probes/il-goals` prints `"It is about somewhere," says Moll.` Of the player, `probes/il-goals` prints `"You should go and look," says Moll.` and then `probes/il-goals` prints `"You have been in there," says Moll.`.
- Where it is used: 17 corpus stories, 66 lines; 0 repository stories, 0 lines.
- Friction: e003-F15 (cannot-be-said), e006-F27 (read-well), e006-F35 (said-awkwardly), e007-F26 (read-well), e007-F30 (read-well), e007-F46 (wrong-silently), e008-F32 (read-well), e009-F27 (read-well), e010-F35 (two-ways), e011-F11 (wrong-silently), e011-F30 (read-well), e011-F37 (platform-defect), e012-F30 (read-well), e012-F38 (wrong-silently), e014-F28 (read-well), e016-F26 (read-well), e017-F5 (read-well), e017-F6 (read-well), e018-F16 (read-well), e026-F24 (said-awkwardly), e027-F27 (read-well), e030-F21 (said-awkwardly), e031-F8 (said-awkwardly), e031-F28 (read-well), e032-F29 (read-well), e041-F7 (wrong-silently), e041-F26 (read-well), e044-F25 (said-awkwardly)
- What else says the same: a declared state, for what the player has done.
- Verdict: keep. 16 of its 28 entries read well, the best share in the area. Findings for the paused plan (D13): reading a thing does not count as examining it (`e030-F21`, `e044-F25`); showing a thing to a person does not count as their examining it (`e011-F11`); `must be remembered` with somebody not yet met prints the story's own word for them (`e011-F37`); a greeting after a long absence is given as to somebody known (`e041-F7`); and nobody can be asked where they last saw a thing, though the platform keeps it (`e007-F4`).
- Ledger rows: L212.

## Entries that name no form of the area

- **Losing face.** `e003-F17` Shaming the factor; `e005-F5` Ansgar owns up in public; `e008-F14` Loud voices and soft ones; `e013-F16` Merneb loses face; `e016-F20` Admitting a fault in front of others; `e022-F5` Apologising is a face-act; `e033-F10` Officer Dunne admits he was wrong, in public; `e037-F6` Mr Achterberg loses face in front of everybody; `e041-F5` Mr Royd loses face when he is accused; `e044-F19` How a person loses face.
- **Somebody coming or going, and nothing said.** `e004-F10` You see Fenella come and go; `e010-F24` Ilse goes to see to the tea; `e013-F37` She goes through the room and nothing is said; `e016-F15` Somebody comes in; `e023-F12` People come and go without a word; `e030-F13` Jessop walks past you; `e032-F21` Dot leaves the room without a word; `e036-F34` The keeper leaves without a word.
- **Lines of character that change nothing.** `e005-F37` What kind of people they are; `e016-F43` What the people are like, and what they know; `e021-F34` What Lio feels and Mags knows.
- **What somebody has learned.** `e007-F4` Where Nan last saw the boy; `e009-F45` "There's nothing written on the brass plate"; `e012-F42` Two aprons that match, once you have looked; `e025-F35` Does the skipper know about the beach yet?.
- **Giving to the player.** `e018-F43` Here, take this; `e023-F34` The first mate gives the book to a stranger.
- **The rest.** `e004-F9` Fenella walks round the rooms until the sale begins; `e015-F23` The smile lands on the scribe; `e023-F43` The crew grows angrier with each whistle; `e026-F50` Ragnfrid steadies people, again and again; `e035-F29` What the disposition words are; `e036-F7` The queen walks with you; `e040-F16` What a demand does to Miss Lark.

These name a form of another area, and touch this one: `e007-F13` a route that repeats and can stop: Nan's round; `e009-F13` patrol route through a room twice: Bea goes back to the middle and never to the start; `e027-F8` patrol with a stop at each place: The captain's rounds; `e036-F8` a patrol that stays some turns in each room: A round that lingers; `e036-F33` announces-movement on a patrol, by a stair: He comes up the stairs; `e040-F11` patrol that waits for a conversation: Jem and Miss Lark walk a round and stop for you; `e035-F13` a line about a person arriving, in that person's own clause: Sukey comes along the path; `e007-F12` acting statement goes, inside on every turn: Somebody walks in and nothing is said; `e002-F32` another person coming or going: Bertram leaves, comes home, and nobody says so; `e009-F46` another person arriving: Lionel comes home in silence; `e011-F18` another person coming or going: The curate's round is silent; `e012-F46` a person leaving the room: Magda goes back to the oven; `e014-F42` another person arriving: People who come and go in silence; `e015-F56` a person leaving the room the player is in: They walk only when you are not looking; `e018-F47` a person walking in or out: Okafor goes without a word; `e019-F18` a person walking out: Another person leaves the room without a word; `e031-F27` another person arriving or leaving: People who come and go in silence; `e036-F41` another person arriving on the turn the player enters: She is here before she comes; `e037-F31` another person coming or going: Mr Achterberg comes and goes; `e039-F20` another person arriving: The doctor comes up the ramp; `e042-F18` a person walking a fixed round: Dilys works her way round; `e002-F8` a state word that is also a disposition word: A state called wary; `e008-F39` a state for having examined a thing: You have looked at the gin; `e039-F7` a state word that is also a model word: A state called wary; `e039-F34` a state that means the player has met someone: Whether you have met him; `e034-F8` a burden taken up during play: Corvin's guilt grows when he learns who has waited; `e030-F7` initiative on a face-act: Jessop notices when Lady Trask is insulted; `e039-F24` making a person lose face: Caught lying.

## The first survey, checked

Its first open question was whether the 14 character lines and 8 blocks should be folded into one line, or taken out until something reads them. It is withdrawn.

- By R10 no feature goes. By the probes most of them are read, in the two places named above.
- What it says of the played text not changing when the lines were taken out is right for those stories. None of them has a `confided` topic or a line that `claims`.
- It says that `honor`, `code`, `temperament` and `topic` are used by no corpus story. That is true of the `define` blocks. Seven stories have a person's own `honor` or `code` line, and 29 a `temperament` line.

## Faults already filed

- Issue 268: what the TypeScript side of the character model can say and Chord cannot. An influence with an end and a goal that can be interrupted are among them.
- Issue 777: the lines of character that show nothing. Two of its items have an answer here: gossip needs a `spreads` line on the listener, and the principles need a `confided` topic.
- Issue 1016: nothing detects a face-act.
- Issue 1017: who witnesses a betrayed confidence is decided by who is in the room, and not by who can see.

## Questions for David

1. **Whose mood, and whose feeling.** R38. Answered 2026-12-30: `change Pim's mood to calm`, in any block.
2. **What a feeling can say.** R39. Answered 2026-12-30: how strong, more than one at once, about an event as well, and changed by `make Skorri trust the rower`.
3. **A goal that changes something.** R40. Answered 2026-12-30: `change` is a step.
4. **A goal that comes round again.** R41. Answered 2026-12-30: `repeating`, and `once`.
5. **An influence that holds only while something is so.** R42. Answered 2026-12-30: `while` on its first line.
6. **Somebody seen to lose face.** R43. Answered 2026-12-30: `Ansgar admits fault`, as a line in a clause.
7. **A row for `claims` in the feature ledger.** R44. Answered 2026-12-30: it is L227.

Asked after the report, in Phase 19: the kinds of goal (R45), requests from the player (R46 to R48), and when a goal stops partway (R49). Answered 2026-12-30.
