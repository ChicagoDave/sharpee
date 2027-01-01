# Talking

How the player and the people of a story talk. Written in Phase 17, 2026-12-29, for Chord 4.5.0, by David's rules: every feature stays (R10), and a form is judged by whether it is friendly to the author, then clear, then tight (R18). "What it does in play" is quoted from two probes under [`../probes/`](../probes/).

## In short

The area has 15 forms. 12 are kept, and 3 have something to put to David. No feature is dropped.

**What works.**
- A tale told in pieces, dropped, taken up again and brought to an end.
- Topics, and the many ways a row can answer.
- Gestures that follow a person's state, and people who cut in on one another.

**What an author means and does not get.**
- A question asked only when it matters. 17 stories.
- A piece of a tale that waits until the player asks. Eleven stories.
- One situation for all of a person's topics. Eight stories.
- A different answer to being told than to being asked. Seven stories.

**What goes wrong in play.**
- A second TALK TO gets "doesn't respond". 22 stories.
- A question the player walks away from can only be answered if the person asks it again, and the lines for silence and for leaving are never said.
- A gesture comes before the words it goes with.

## The forms

### `topics` — Topics
- What it is for: to say what a person answers about a subject.
- What the guide promises: `website/src/app/chord/guide/behavior/topic-tables/content.mdx:2` reads `` <person> … end topics` block serving both ASK and TELL. Entity rows ``
- What it does in play: `probes/tk-asking` prints `"They are honest scales," says Rook.` to ASK and to TELL alike.
- Where it is used: 43 corpus stories, 228 lines; 11 repository stories, 33 lines.
- Friction: e001-F9 (said-awkwardly), e001-F27 (said-awkwardly), e002-F7 (wrong-silently), e002-F9 (diagnostic-misled), e002-F12 (wrong-silently), e002-F29 (platform-defect), e002-F44 (said-awkwardly), e002-F50 (wrong-silently), e003-F7 (said-awkwardly), e004-F21 (said-awkwardly), e004-F40 (diagnostic-misled), e005-F30 (read-well), e006-F30 (read-well), e007-F3 (wrong-silently), e007-F24 (two-ways), e007-F43 (platform-defect), e008-F41 (said-awkwardly), e008-F42 (wrong-silently), e009-F5 (wrong-silently), e009-F37 (wrong-silently), e009-F47 (said-awkwardly), e010-F1 (wrong-silently), e011-F21 (said-awkwardly), e011-F33 (wrong-silently), e011-F48 (said-awkwardly), e012-F3 (wrong-silently), e012-F24 (diagnostic-misled), e012-F39 (cannot-be-said), e012-F45 (wrong-silently), e013-F19 (wrong-silently), e014-F2 (said-awkwardly), e014-F5 (wrong-silently), e014-F35 (cannot-be-said), e015-F31 (said-awkwardly), e015-F35 (diagnostic-misled), e016-F39 (cannot-be-said), e016-F41 (diagnostic-misled), e019-F1 (wrong-silently), e019-F35 (platform-defect), e019-F29 (read-well), e019-F33 (read-well), e020-F33 (read-well), e020-F37 (diagnostic-misled), e022-F2 (said-awkwardly), e022-F25 (read-well), e023-F21 (wrong-silently), e023-F22 (said-awkwardly), e023-F45 (wrong-silently), e024-F37 (two-ways), e024-F43 (diagnostic-misled), e024-F46 (said-awkwardly), e025-F12 (wrong-silently), e025-F22 (wrong-silently), e026-F18 (said-awkwardly), e026-F36 (read-well), e026-F37 (read-well), e027-F48 (wrong-silently), e029-F14 (wrong-silently), e029-F38 (two-ways), e030-F15 (wrong-silently), e032-F35 (cannot-be-said), e034-F11 (read-well), e034-F12 (read-well), e034-F30 (said-awkwardly), e035-F24 (said-awkwardly), e035-F33 (read-well), e035-F40 (platform-defect), e036-F13 (read-well), e036-F37 (said-awkwardly), e037-F29 (said-awkwardly), e037-F30 (said-awkwardly), e038-F29 (read-well), e038-F34 (wrong-silently), e038-F36 (said-awkwardly), e038-F40 (diagnostic-misled), e040-F19 (platform-defect), e040-F27 (read-well), e042-F30 (said-awkwardly), e042-F36 (wrong-silently), e042-F38 (said-awkwardly), e044-F26 (diagnostic-misled), e044-F27 (said-awkwardly)
- What else says the same: `on the player asking`, which is only reached when no row matches.
- Verdict: reword. Ruled (R36): `told about` and `asked about` are rows for one verb, and `about` stays for both. Seven stories wanted it. Ruled (R37): a clause on asking or telling that has a `while` and refuses comes before the topics. Today it is not reached when a row matches (K23), and eight stories copied one situation on to every row. 14 entries read well, more than for any other form here but `conversation`. Left to mend: a row about a person is not reached while that person is elsewhere (K4).
- Ledger rows: L185, L186.

### `greetings` — Greetings
- What it is for: to say how a person meets the player, and meets them again.
- What the guide promises: `website/src/app/chord/guide/characters-and-conversation/greetings/content.mdx:13` reads `` `on return` can be narrowed by how long the player has been away: ``
- What it does in play: `probes/tk-asking` prints `"Good day," says Rook.` and, after the talk has ended, `probes/tk-asking` prints `"You again," says Rook.`
- Where it is used: 33 corpus stories, 142 lines; 4 repository stories, 17 lines.
- Friction: e001-F10 (said-awkwardly), e001-F23 (platform-defect), e002-F11 (two-ways), e003-F5 (wrong-silently), e005-F10 (wrong-silently), e006-F12 (wrong-silently), e007-F43 (platform-defect), e008-F19 (wrong-silently), e009-F36 (platform-defect), e009-F37 (wrong-silently), e011-F34 (platform-defect), e011-F47 (wrong-silently), e012-F18 (platform-defect), e013-F18 (platform-defect), e013-F31 (read-well), e015-F20 (platform-defect), e016-F42 (platform-defect), e019-F3 (wrong-silently), e019-F4 (platform-defect), e022-F35 (said-awkwardly), e025-F6 (wrong-silently), e025-F30 (platform-defect), e026-F37 (read-well), e027-F12 (platform-defect), e028-F18 (platform-defect), e029-F43 (wrong-silently), e030-F25 (platform-defect), e033-F1 (said-awkwardly), e034-F29 (platform-defect), e035-F15 (read-well), e035-F17 (platform-defect), e035-F18 (wrong-silently), e037-F28 (wrong-silently), e038-F41 (platform-defect), e039-F23 (said-awkwardly), e040-F44 (platform-defect), e041-F27 (wrong-silently), e042-F34 (wrong-silently)
- What else says the same: nothing.
- Verdict: keep. Left to mend, and the commonest fault in the area: a second TALK TO while the talk is open prints `Rook doesn't respond.` (K21). 22 stories met it. Also: `first time` is lost when the player asks something first. Missing: a `when` on a greeting (`e001-F10`).
- Ledger rows: L188.

### `asked-again` — Asked again
- What it is for: to have a person notice being pressed.
- What the guide promises: `website/src/app/chord/guide/characters-and-conversation/greetings/content.mdx:20` reads `` The repetition rows count askings rather than absences: `asked once:`, ``
- What it does in play: `probes/tk-asking` prints `Rook doesn't respond.` where `asked again` had a line of its own.
- Where it is used: 3 corpus stories, 3 lines; 1 repository stories, 3 lines.
- Friction: e003-F5 (wrong-silently), e004-F17 (wrong-silently), e008-F19 (wrong-silently), e021-F16 (said-awkwardly), e026-F10 (wrong-silently)
- What else says the same: nothing.
- Verdict: keep. Left to mend: it is not reached by a second TALK TO, which is what authors wrote it for (`e003-F5`, `e004-F17`, `e008-F19`).
- Ledger rows: L188.

### `exchange` — A question that waits for its answer
- What it is for: to have a person ask the player something, and wait.
- What the guide promises: `website/src/app/chord/guide/characters-and-conversation/exchanges/content.mdx:2` reads `` exchange <key> for <person>` lists the replies that are available while ``
- What it does in play: `probes/tk-asking` prints `"Good man," says Rook.`
- Where it is used: 36 corpus stories, 66 lines; 4 repository stories, 15 lines.
- Friction: e001-F8 (wrong-silently), e001-F12 (cannot-be-said), e002-F10 (said-awkwardly), e002-F20 (wrong-silently), e004-F7 (said-awkwardly), e004-F20 (cannot-be-said), e005-F30 (read-well), e006-F43 (wrong-silently), e009-F38 (wrong-silently), e010-F22 (said-awkwardly), e011-F8 (said-awkwardly), e011-F23 (wrong-silently), e013-F4 (wrong-silently), e013-F17 (wrong-silently), e014-F34 (wrong-silently), e015-F39 (read-well), e015-F54 (wrong-silently), e015-F55 (cannot-be-said), e016-F16 (wrong-silently), e017-F4 (cannot-be-said), e018-F48 (platform-defect), e020-F16 (wrong-silently), e020-F17 (wrong-silently), e021-F16 (said-awkwardly), e022-F47 (wrong-silently), e023-F18 (read-well), e023-F49 (cannot-be-said), e024-F20 (said-awkwardly), e024-F21 (said-awkwardly), e024-F49 (diagnostic-misled), e026-F9 (wrong-silently), e026-F10 (wrong-silently), e027-F11 (said-awkwardly), e028-F37 (wrong-silently), e029-F13 (read-well), e031-F11 (wrong-silently), e031-F25 (wrong-silently), e031-F26 (cannot-be-said), e032-F13 (wrong-silently), e033-F22 (cannot-be-said), e034-F11 (read-well), e034-F12 (read-well), e035-F14 (cannot-be-said), e035-F40 (platform-defect), e036-F37 (said-awkwardly), e037-F30 (said-awkwardly), e041-F23 (wrong-silently), e042-F15 (said-awkwardly), e042-F30 (said-awkwardly), e042-F31 (cannot-be-said), e042-F32 (cannot-be-said), e044-F15 (wrong-silently), e044-F16 (said-awkwardly), e044-F40 (read-well), e044-F43 (wrong-silently)
- What else says the same: nothing.
- Verdict: keep. Left to mend: `on silence` and `on leaving` are accepted and never run (K12, K25), and a question the player walks away from can no longer be answered until the person asks it again (K14). In the probe Rook has a line for each, and neither was printed. `refuse` in an answer is ignored (K44), and a person with a question or a tale and no line of character stops the story from loading (K39).
- Ledger rows: L189.

### `then-asks` — Asking the question
- What it is for: to put the question.
- What the guide promises: `website/src/app/chord/guide/characters-and-conversation/exchanges/content.mdx:3` reads `` it is open, and it is opened from a row with `then asks <key>` (or `then ``
- What it does in play: `probes/tk-asking` prints `"Slow. Will you buy something?"` and `yes` was then an answer.
- Where it is used: 36 corpus stories, 96 lines; 4 repository stories, 26 lines.
- Friction: e001-F7 (wrong-silently), e002-F10 (said-awkwardly), e004-F37 (cannot-be-said), e006-F10 (said-awkwardly), e006-F11 (said-awkwardly), e008-F7 (wrong-silently), e009-F4 (wrong-silently), e010-F23 (wrong-silently), e011-F44 (diagnostic-misled), e013-F3 (said-awkwardly), e014-F25 (read-well), e014-F34 (wrong-silently), e015-F10 (wrong-silently), e019-F21 (said-awkwardly), e023-F17 (cannot-be-said), e024-F47 (wrong-silently), e027-F30 (read-well), e028-F2 (platform-defect), e028-F4 (wrong-silently), e032-F15 (said-awkwardly), e035-F15 (read-well), e035-F38 (cannot-be-said), e037-F5 (cannot-be-said), e037-F33 (said-awkwardly), e038-F16 (said-awkwardly), e039-F35 (said-awkwardly), e040-F27 (read-well), e040-F30 (cannot-be-said)
- What else says the same: nothing.
- Verdict: reword. Ruled (R34): it becomes `Alf asks a-favour`, takes a `when`, and may stand in a clause of the person's own. Today it takes no `when`, though nearly every other line does, and it cannot stand in a clause. 17 stories wanted the first and four the second. Inside `select` or `first time` it compiles and then fails in play (K24).
- Ledger rows: L189.

### `strength` — How firmly a subject is held
- What it is for: to say how firmly a person holds to a subject.
- What the guide promises: `website/src/app/chord/guide/characters-and-conversation/exchanges/content.mdx:13` reads `` The header takes an optional strength: `passive`, `assertive`, or ``
- What it does in play: `probes/tk-asking` prints `"Wet," says Rook.` while his `blocking` question was open.
- Where it is used: 25 corpus stories, 57 lines; 2 repository stories, 7 lines.
- Friction: e011-F27 (read-well), e013-F4 (wrong-silently), e030-F6 (wrong-silently), e041-F23 (wrong-silently)
- What else says the same: nothing.
- Verdict: keep. Left to mend: `blocking` does not hold other subjects off in a question, though the guide says it does (`e041-F23`).
- Ledger rows: L189, L191.

### `initiative` — A person who speaks first
- What it is for: to have a person speak without being spoken to.
- What the guide promises: `website/src/app/chord/guide/characters-and-conversation/initiative/content.mdx:2` reads `` initiative for <person>` lists occasions, and each occasion says when the ``
- What it does in play: Moss has a line for a silence, and it was not printed in the turns played.
- Where it is used: 17 corpus stories, 23 lines; 2 repository stories, 4 lines.
- Friction: e020-F14 (wrong-silently), e032-F9 (wrong-silently)
- What else says the same: a goal that says something.
- Verdict: keep. Left to mend: `on arrival` is accepted and never runs, and it is the first occasion authors look for (`e020-F14`, `e032-F9`).
- Ledger rows: L190.

### `priority` — Who speaks before whom
- What it is for: to say who speaks first.
- What the guide promises: `website/src/app/chord/guide/characters-and-conversation/initiative/content.mdx:12` reads `` A row can also have a priority, `critical`, `high`, `medium` or `low`, right ``
- What it does in play: `probes/tk-pieces` prints `"The vicar has left," says Moss.` from a goal marked `high`.
- Where it is used: 40 corpus stories, 112 lines; 7 repository stories, 12 lines.
- Friction: none that names it.
- What else says the same: nothing.
- Verdict: keep.
- Ledger rows: L190.

### `conversation` — A conversation with a course
- What it is for: to have a person tell something piece by piece.
- What the guide promises: `website/src/app/chord/guide/characters-and-conversation/conversation-threads/content.mdx:1` reads `A **thread** is a conversation a character carries across turns, scenes,`
- What it does in play: `probes/tk-pieces` prints `"She went down in fog," says Wren.` then `probes/tk-pieces` prints `"Nine of us got off," says Wren.` and `probes/tk-pieces` prints `"And that is all of it," says Wren.`
- Where it is used: 29 corpus stories, 44 lines; 4 repository stories, 8 lines.
- Friction: e002-F29 (platform-defect), e002-F33 (read-well), e002-F44 (said-awkwardly), e003-F14 (cannot-be-said), e003-F35 (read-well), e004-F7 (said-awkwardly), e005-F4 (cannot-be-said), e008-F6 (wrong-silently), e008-F30 (read-well), e008-F35 (cannot-be-said), e010-F23 (wrong-silently), e011-F27 (read-well), e011-F33 (wrong-silently), e012-F18 (platform-defect), e013-F18 (platform-defect), e013-F32 (read-well), e013-F36 (wrong-silently), e014-F5 (wrong-silently), e014-F31 (platform-defect), e015-F20 (platform-defect), e015-F39 (read-well), e016-F42 (platform-defect), e017-F12 (cannot-be-said), e017-F13 (cannot-be-said), e017-F47 (said-awkwardly), e018-F38 (wrong-silently), e019-F2 (wrong-silently), e019-F4 (platform-defect), e019-F11 (said-awkwardly), e019-F15 (cannot-be-said), e019-F26 (platform-defect), e019-F35 (platform-defect), e019-F29 (read-well), e020-F35 (wrong-silently), e021-F26 (read-well), e022-F25 (read-well), e022-F34 (said-awkwardly), e022-F42 (cannot-be-said), e023-F5 (said-awkwardly), e023-F41 (read-well), e023-F47 (diagnostic-misled), e024-F9 (wrong-silently), e024-F10 (said-awkwardly), e024-F11 (read-well), e025-F22 (wrong-silently), e027-F12 (platform-defect), e027-F30 (read-well), e028-F2 (platform-defect), e028-F18 (platform-defect), e028-F29 (read-well), e028-F38 (cannot-be-said), e028-F39 (platform-defect), e029-F15 (wrong-silently), e029-F30 (wrong-silently), e029-F42 (said-awkwardly), e030-F6 (wrong-silently), e030-F15 (wrong-silently), e030-F20 (said-awkwardly), e031-F12 (read-well), e035-F24 (said-awkwardly), e035-F25 (read-well), e037-F5 (cannot-be-said), e038-F4 (wrong-silently), e038-F5 (platform-defect), e040-F19 (platform-defect), e040-F25 (read-well), e040-F28 (cannot-be-said), e041-F8 (said-awkwardly), e041-F19 (wrong-silently), e041-F32 (wrong-silently), e042-F14 (read-well), e044-F12 (said-awkwardly), e044-F14 (platform-defect)
- What else says the same: nothing.
- Verdict: reword. 17 of its 73 entries read well, more than for any other form here. Ruled (R35): `beat, when asked:` is a piece that waits until the player asks for it. Eleven stories wanted that, and every one of them tells the next piece whether or not anybody asked. Left to mend: `opens when` is passed over when the player asks about the subject (K22), a person whose talk is waiting says they know nothing of it (K45), and a piece is said again each time the next is held back (K53).
- Ledger rows: L191.

### `concluded` — Asking whether a conversation is done
- What it is for: to ask whether it has all been told.
- What the guide promises: `website/src/app/chord/guide/characters-and-conversation/conversation-threads/content.mdx:36` reads `` `<key> is concluded` is a condition any row can read, false before the ``
- What it does in play: `probes/tk-pieces` prints `"We rowed in at dawn," says Wren.` once it had.
- Where it is used: 5 corpus stories, 11 lines; 3 repository stories, 4 lines.
- Friction: e002-F44 (said-awkwardly), e017-F47 (said-awkwardly), e019-F11 (said-awkwardly), e030-F20 (said-awkwardly)
- What else says the same: nothing.
- Verdict: keep. Left to mend: it cannot be asked outside talk, though the guide says it can be tested later in the story (`e019-F11`, `e017-F47`, `e030-F20`).
- Ledger rows: L191.

### `manner` — A person's manner
- What it is for: to show how a person says things.
- What the guide promises: `website/src/app/chord/guide/characters-and-conversation/manner/content.mdx:1` reads `A **manner** says how a person delivers lines in a given mood, without`
- What it does in play: `probes/tk-pieces` prints `She turns her cup.` and then `probes/tk-pieces` prints `She looks at the window.`
- Where it is used: 31 corpus stories, 53 lines; 2 repository stories, 4 lines.
- Friction: e003-F36 (read-well), e003-F42 (wrong-silently), e011-F38 (two-ways), e013-F33 (read-well), e014-F27 (read-well), e014-F33 (wrong-silently), e015-F38 (read-well), e018-F21 (wrong-silently), e018-F22 (wrong-silently), e019-F30 (read-well), e022-F20 (read-well), e024-F15 (said-awkwardly), e024-F16 (read-well), e026-F36 (read-well), e028-F40 (wrong-silently), e029-F37 (wrong-silently), e030-F22 (wrong-silently), e031-F11 (wrong-silently), e034-F38 (said-awkwardly), e035-F32 (read-well), e035-F37 (wrong-silently), e036-F13 (read-well), e036-F15 (read-well), e036-F42 (wrong-silently), e038-F31 (read-well), e038-F34 (wrong-silently), e042-F36 (wrong-silently)
- What else says the same: nothing.
- Verdict: keep. 12 of its 27 entries read well. Left to mend: a gesture is printed before the words it goes with (`e001-F42`, `e028-F40`, `e036-F42`), and `voice` changes nothing a player can see (`e003-F42`, `e018-F22`, `e029-F37`, `e030-F22`).
- Ledger rows: L192.

### `recency` — What has been talked about
- What it is for: to ask whether, or how lately, something was talked of.
- What the guide promises: `website/src/app/chord/guide/characters-and-conversation/topic-recency/content.mdx:1` reads `Recency lets a row care about *when* something last came up. A topic is`
- What it does in play: `probes/tk-pieces` prints `"That was after," says Wren.` once the wreck had been talked of, and `probes/tk-pieces` prints `"I like a boat," says Wren.` before.
- Where it is used: 7 corpus stories, 16 lines; 2 repository stories, 7 lines.
- Friction: e002-F7 (wrong-silently), e012-F3 (wrong-silently), e014-F32 (wrong-silently), e016-F16 (wrong-silently), e019-F1 (wrong-silently), e019-F11 (said-awkwardly), e025-F12 (wrong-silently), e029-F11 (read-well)
- What else says the same: nothing.
- Verdict: keep. Left to mend: `is fresh`, `is recent` and `is stale` go by when a person learned of the subject and not by when it was talked of (`e019-F1`, `e002-F7`).
- Ledger rows: L193.

### `steering` — Steering a conversation
- What it is for: to have a person end the talk, or turn it.
- What the guide promises: the page on initiative shows them.
- What it does in play: `probes/tk-asking` prints `"Then good day to you," says Rook.` and he then greeted the player as one come back.
- Where it is used: 4 corpus stories, 4 lines; 2 repository stories, 5 lines.
- Friction: e002-F12 (wrong-silently)
- What else says the same: nothing.
- Verdict: keep.
- Ledger rows: L194.

### `interrupts` — Interrupting
- What it is for: to have one person cut in on another.
- What the guide promises: `website/src/app/chord/guide/characters-and-conversation/interruptions/content.mdx:2` reads `` all say it, one after another. `interrupts` changes that: it lets one ``
- What it does in play: `probes/tk-pieces` prints `"If I may," says Moss.`
- Where it is used: 10 corpus stories, 12 lines; 1 repository stories, 1 lines.
- Friction: e004-F20 (cannot-be-said), e004-F27 (read-well), e005-F3 (cannot-be-said), e005-F9 (read-well), e008-F28 (read-well), e008-F35 (cannot-be-said), e022-F7 (cannot-be-said), e022-F33 (read-well), e025-F28 (read-well), e028-F19 (said-awkwardly), e029-F42 (said-awkwardly), e031-F12 (read-well), e032-F11 (cannot-be-said), e032-F30 (read-well), e039-F28 (read-well)
- What else says the same: nothing.
- Verdict: keep. Eight of its 15 entries read well. Missing: cutting in on the player, or from another room (`e032-F11`, `e022-F7`).
- Ledger rows: L195.

### `hearing-line` — Overhearing
- What it is for: to have a person react to something said.
- What the guide promises: `website/src/app/chord/guide/characters-and-conversation/interruptions/content.mdx:132` reads `` `after hearing` names one phrase. If a character should learn something ``
- What it does in play: `probes/tk-pieces` prints `Moss counts on his fingers.` before the line he heard was printed.
- Where it is used: 4 corpus stories, 4 lines; 0 repository stories, 0 lines.
- Friction: e003-F12 (platform-defect), e005-F6 (platform-defect), e008-F9 (cannot-be-said), e020-F31 (read-well), e023-F40 (read-well), e025-F6 (wrong-silently), e025-F15 (diagnostic-misled), e030-F24 (platform-defect), e030-F37 (platform-defect)
- What else says the same: nothing.
- Verdict: keep. Left to mend: that order (`e003-F12`, `e005-F6`, `e030-F24`).
- Ledger rows: L196.

## Entries that name no form of the area

- **Asking and telling.** `e008-F27` Telling and asking; `e011-F35` Telling somebody a thing they have no answer to; `e016-F40` What he says when told something that means nothing to him; `e023-F48` You tell the bosun about the casks.
- **A line that waits to be asked for.** `e030-F26` Eames waits to be asked; `e031-F10` The professor trails off until you ask him to go on; `e044-F13` Go on, to somebody who is ready.
- **Silence.** `e007-F31` The doctor cannot bear a silence; `e018-F37` Dr Bell keeps quiet so the captain can speak; `e029-F17` Colin frets aloud when nobody is talking; `e040-F42` Jem waits for an answer; `e044-F28` Bertie speaks first.
- **Gestures and voice.** `e001-F33` Constable Wren's small habits; `e001-F42` He makes a note of it, before there is an it; `e020-F43` Kesh very nearly smiles about her wages; `e033-F33` Her voice goes flat when she is frightened; `e033-F34` Yvette's gestures vanish beside the mayor.
- **One answer for many.** `e029-F32` The same answer from six people before there is any detour; `e036-F44` Not to strangers; `e039-F22` Whether you could have heard it.
- **The rest.** `e019-F22` An order holds her off only the first time; `e021-F11` The judge is too far away to be asked; `e029-F34` Mr Ollerton says yes before he has told the way; `e033-F11` Yvette rings when the ice is half gone; `e039-F15` Interrupted on whatever turn she comes.

These name a form of another area, and touch this one: `e036-F19` exclusive lines through a named condition: He laughs until you know a real secret; `e044-F24` phrase overlap through a named condition or counter: Named conditions hide what they say from the overlap check; `e029-F4` on the player asking with refuse: Mr Ollerton will not speak while Colin is in his seat; `e037-F4` on the player asking-for: Asking Felix for a feather; `e007-F25` something that happens the first time a row answers: The first card and every card after it; `e017-F26` first time, after ask: A greeting that is lost by asking first; `e004-F30` beats while a person is in a state: Dora gives herself away with her hands; `e040-F33` phrase-overlap on a counter, a possession and any/no: Opposites the compiler cannot see; `e019-F24` `phrase ... when` lines on recency words and their negation: Two words that cannot both be true are said to overlap; `e004-F19` two lines for the two states of another thing: Alf speaks of the wardrobe before and after; `e007-F19` exclusive when conditions on another thing's states: Two states of one thing are not seen as exclusive; `e012-F33` beats by a declared state: Shireen when she is frightened; `e014-F19` phrase-overlap between the two states of one other thing: The king is named, or he is not; `e018-F30` phrase lines for two states of another thing: One topic, two answers; `e042-F33` two phrases on a row, for the two states of another thing: Two answers for one cabinet; `e034-F9` a mood that causes something now and then: Pim's accidents; `e041-F13` goal with `active when` and `say`: Joss tells you a secret of his own accord once he trusts you; `e029-F3` a character heard over a radio: Stan is a voice on the radio, and he cuts across Mrs Abara.

## The first survey, checked

Its reduction 6 put the six talking blocks into two, and wrote a question's answers under the question, so that `define exchange` and `then asks` would go. It is withdrawn.

- The corpus has 96 lines that ask a question and 66 questions, so many are asked from more than one place. A question needs its name for that.
- Each block has rows the others do not: a greeting has `on return`, a tale has `on parting`. ADR-239 gave topics their words on 2026-07-18, and ADR-320 the other five on 2026-08-17.

## Faults already filed

- Issue 778: eleven forms for conversation that compile and do not do what they say.
- Issue 1040: a conversation opened by a question misses the first change of subject.
- Issue 1041: `deflect to`, `then asks` and `leave` inside a block compile, and fail when the row runs. K24 is the same fault.

## Questions for David

1. **A question asked only when it matters.** R34. Answered 2026-12-29: `Alf asks a-favour when wardrobe-in-the-way`.
2. **A piece of a tale that waits to be asked for.** R35. Answered 2026-12-29: `beat, when asked:`.
3. **Being told, as against being asked.** R36. Answered 2026-12-29: `told about` and `asked about`.
4. **One situation for all of a person's topics.** R37. Answered 2026-12-29: `on the player asking, telling while not viewing`, with a `refuse`, comes before the topics.
