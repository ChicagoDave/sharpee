# How every block ends

Written by `node docs/work/chord-elegance/tools/matrix.mjs --set endings`. Do not edit the tables by hand.

Each block was compiled as it should be written and then with its ending changed. The examples are in [`../matrix/endings.txt`](../matrix/endings.txt). 77 blocks, 41 with an end line and 36 without. Of the changes, 77 built the same story, 0 built another story, and the rest were refused.

**Same story**: the compiler accepted the change and built the same story. **Another story**: it accepted the change and built something else, without saying so. A code: it refused.

## Blocks with an end line

| Block | In the grammar | Ends with | End line left out | `end block` instead | A blank line inside |
|---|---|---|---|---|---|
| `on` | `packages/chord/chord.ebnf:667` | `end on` | `parse.unterminated-block` | `parse.end-mismatch` | same story |
| `after` | `packages/chord/chord.ebnf:667` | `end after` | `parse.unterminated-block` | `parse.end-mismatch` | same story |
| `when <timer> expires` | `packages/chord/chord.ebnf:1440` | `end when` | `parse.unterminated-block` | `parse.end-mismatch` | same story |
| `when <thing> moves` | `packages/chord/chord.ebnf:1447` | `end when` | `parse.unterminated-block` | `parse.end-mismatch` | same story |
| `position` | `packages/chord/chord.ebnf:644` | `end position` | `parse.unterminated-block` | `parse.end-mismatch` | same story |
| `pushing` | `packages/chord/chord.ebnf:628` | `end pushing` | `parse.unterminated-block` | `parse.end-mismatch` | same story |
| `landmarks` | `packages/chord/chord.ebnf:596` | `end landmarks` | `parse.unterminated-block` | `parse.end-mismatch` | same story |
| `sailing` | `packages/chord/chord.ebnf:523` | `end sailing` | `parse.unterminated-block` | `parse.end-mismatch` | same story |
| `passage to` | `packages/chord/chord.ebnf:1564` | `end passage` | `parse.unterminated-block` | `parse.end-mismatch` | same story |
| `influence` | `packages/chord/chord.ebnf:1143` | `end influence` | `parse.influence-end` | `parse.influence-end`, `parse.create-property` | same story |
| `goal` | `packages/chord/chord.ebnf:1275` | `end goal` | `parse.goal-end` | `parse.goal-end`, `parse.create-property` | same story |
| `before the game starts` | `packages/chord/chord.ebnf:814` | `end before` | `parse.unterminated-block` | `parse.end-mismatch` | same story |
| `when the game starts` | `packages/chord/chord.ebnf:832` | `end when` | `parse.unterminated-block` | `parse.end-mismatch` | same story |
| `define phrase` | `packages/chord/chord.ebnf:1791` | `end phrase` | `parse.unterminated-block` | `parse.end-mismatch` | same story |
| `override message` | `packages/chord/chord.ebnf:341` | `end override` | `parse.unterminated-block` | `parse.end-mismatch` | same story |
| `define phrasebook` | `packages/chord/chord.ebnf:355` | `end phrasebook` | `parse.phrasebook-end` | `parse.end-mismatch` | same story |
| `define trait` | `packages/chord/chord.ebnf:1822` | `end trait` | `parse.unterminated-block` | `parse.end-mismatch` | same story |
| `define pronouns` | `packages/chord/chord.ebnf:2260` | `end pronouns` | `parse.pronouns-end` | `parse.pronouns-end`, `parse.unknown-declaration` | same story |
| `define sequence` | `packages/chord/chord.ebnf:1939` | `end sequence` | `parse.unterminated-block` | `parse.end-mismatch` | same story |
| `define timer` | `packages/chord/chord.ebnf:1422` | `end timer` | `parse.unterminated-block` | `parse.end-mismatch` | same story |
| `define machine` | `packages/chord/chord.ebnf:1950` | `end machine` | `parse.machine-end` | `parse.machine-end`, `parse.unknown-declaration` | same story |
| a machine's `on enter` | `packages/chord/chord.ebnf:1967` | `end on` | `parse.end-mismatch`, `parse.machine-end` | `parse.end-mismatch` | same story |
| `define chapters` | `packages/chord/chord.ebnf:1379` | `end chapters` | `parse.chapters-end` | `parse.chapters-end`, `parse.unknown-declaration` | same story |
| `define browser classes` | `packages/chord/chord.ebnf:1361` | `end classes` | `parse.browser-classes-end` | `parse.browser-classes-end`, `parse.unknown-declaration` | same story |
| `define sound` | `packages/chord/chord.ebnf:1975` | `end sound` | `parse.sound-end` | `parse.sound-end`, `parse.unknown-declaration` | same story |
| `define channel` | `packages/chord/chord.ebnf:2004` | `end channel` | `parse.channel-end` | `parse.channel-end`, `parse.unknown-declaration` | same story |
| a channel's `return record` | `packages/chord/chord.ebnf:2024` | `end record` | `parse.channel-record-end` | `parse.channel-record-end` | same story |
| `define topics` | `packages/chord/chord.ebnf:2046` | `end topics` | `parse.topics-end` | `parse.topics-end`, `parse.unknown-declaration` | same story |
| `define manner` | `packages/chord/chord.ebnf:2077` | `end manner` | `parse.manner-end` | `parse.manner-end`, `parse.unknown-declaration` | same story |
| `define greetings` | `packages/chord/chord.ebnf:2102` | `end greetings` | `parse.greetings-end` | `parse.greetings-end`, `parse.unknown-declaration` | same story |
| `define exchange` | `packages/chord/chord.ebnf:2127` | `end exchange` | `parse.exchange-end` | `parse.exchange-end`, `parse.unknown-declaration` | same story |
| `define initiative` | `packages/chord/chord.ebnf:2171` | `end initiative` | `parse.initiative-end` | `parse.initiative-end`, `parse.unknown-declaration` | same story |
| `define conversation` | `packages/chord/chord.ebnf:2212` | `end conversation` | `parse.conversation-end` | `parse.conversation-end`, `parse.unknown-declaration` | same story |
| `define fact` | `packages/chord/chord.ebnf:1164` | `end fact` | `parse.fact-end` | `parse.fact-end`, `parse.unknown-declaration` | same story |
| `define profile` | `packages/chord/chord.ebnf:1171` | `end profile` | `parse.profile-end` | `parse.profile-end`, `parse.unknown-declaration` | same story |
| `define temperament` | `packages/chord/chord.ebnf:1245` | `end temperament` | `parse.temperament-end` | `parse.temperament-end`, `parse.unknown-declaration` | same story |
| `define code` | `packages/chord/chord.ebnf:1250` | `end code` | `parse.code-end` | `parse.code-end`, `parse.unknown-declaration` | same story |
| `define honor` | `packages/chord/chord.ebnf:1255` | `end honor` | `parse.honor-end` | `parse.honor-end`, `parse.unknown-declaration` | same story |
| `select on` | `packages/chord/chord.ebnf:2596` | `end select` | `parse.end-mismatch`, `parse.unterminated-block` | `parse.end-mismatch` | same story |
| `select cycling` | `packages/chord/chord.ebnf:2598` | `end select` | `parse.end-mismatch`, `parse.unterminated-block` | `parse.end-mismatch` | same story |
| `each` | `packages/chord/chord.ebnf:2603` | `end each` | `parse.end-mismatch`, `parse.unterminated-block` | `parse.end-mismatch` | same story |

## Blocks that end when the indent does

| Block | In the grammar | An `end` line added | A blank line inside |
|---|---|---|---|
| `create` | `packages/chord/chord.ebnf:866` | `parse.unknown-declaration` | same story |
| a room's `first time` | `packages/chord/chord.ebnf:886` | `parse.create-property` | same story |
| a thing's own `phrase` | `packages/chord/chord.ebnf:1472` | `parse.create-property` | same story |
| `room name` | `packages/chord/chord.ebnf:1483` | `parse.create-property` | same story |
| `rooms` | `packages/chord/chord.ebnf:1497` | `analysis.trait-not-declared` | same story |
| `exits` | `packages/chord/chord.ebnf:1537` | `parse.create-property` | same story |
| `say:` in a goal | `packages/chord/chord.ebnf:1280` | `parse.goal-step` | same story |
| `interrupts` | `packages/chord/chord.ebnf:1337` | `parse.create-property` | same story |
| `define phrases` | `packages/chord/chord.ebnf:1797` | `parse.unknown-declaration` | same story |
| `override messages` | `packages/chord/chord.ebnf:348` | `parse.unknown-declaration` | same story |
| text under a `phrase` statement | `packages/chord/chord.ebnf:63` | `parse.end-mismatch`, `parse.create-property` | same story |
| a trait's `data` | `packages/chord/chord.ebnf:1829` | `parse.trait-section` | same story |
| `define action` | `packages/chord/chord.ebnf:1841` | `parse.unknown-declaration` | same story |
| an action's `grammar` | `packages/chord/chord.ebnf:1882` | `parse.unknown-statement` | same story |
| `extend action` | `packages/chord/chord.ebnf:1920` | `parse.unknown-declaration` | same story |
| `remove from action` | `packages/chord/chord.ebnf:1931` | `parse.unknown-declaration` | same story |
| a sequence's step | `packages/chord/chord.ebnf:2277` | `parse.sequence-step` | same story |
| a timer's `meanwhile` | `packages/chord/chord.ebnf:1427` | `parse.end-mismatch`, `parse.unknown-declaration` | same story |
| a machine's `state` | `packages/chord/chord.ebnf:1955` | `parse.machine-body` | same story |
| a topic row | `packages/chord/chord.ebnf:2056` | `parse.topics-row` | same story |
| a manner's `when` | `packages/chord/chord.ebnf:2093` | `parse.manner-row` | same story |
| a conversation's `beat` | `packages/chord/chord.ebnf:2240` | `parse.conversation-row` | same story |
| an arm of `select on` | `packages/chord/chord.ebnf:2596` | `parse.select-body` | same story |
| `first time` in a clause | `packages/chord/chord.ebnf:2600` | `parse.end-mismatch`, `parse.create-property` | same story |
| `story` | `packages/chord/chord.ebnf:181` | `parse.unknown-declaration` | same story |
| `authors:` | `packages/chord/chord.ebnf:213` | `parse.header-field` | same story |
| `prologue:` | `packages/chord/chord.ebnf:218` | `parse.header-field` | same story |
| `use scoring` | `packages/chord/chord.ebnf:253` | `parse.header-field` | same story |
| `use hunger` | `packages/chord/chord.ebnf:269` | `parse.header-field` | same story |
| an entry in a phrasebook | `packages/chord/chord.ebnf:368` | `parse.end-mismatch`, `parse.unexpected-indent` | same story |
| a chapter's row | `packages/chord/chord.ebnf:1382` | `parse.chapter-row` | same story |
| a greeting's row | `packages/chord/chord.ebnf:2112` | `parse.greetings-row` | same story |
| an exchange's `answer` | `packages/chord/chord.ebnf:2150` | `parse.exchange-row` | same story |
| an initiative's row | `packages/chord/chord.ebnf:2191` | `parse.initiative-row` | same story |
| text under `kill the player` | `packages/chord/chord.ebnf:2317` | `parse.end-mismatch`, `parse.create-property` | same story |
| `first time` in a `rooms` block | `packages/chord/chord.ebnf:1510` | `parse.create-property`, `analysis.room-no-description` | same story |

<!-- written by hand below -->

## The claims block

It stands in a file of its own, so the tool does not compile it. The compiler's own reader of claims was given a small file on 2026-12-29, with the block ended each way. `claims` ends with `end claims`: without that line it is `parse.claims-end`, and with `end block` it is `parse.claims-end` and `parse.unknown-declaration`. A `claim` inside it ends when its indent does: an added `end claim` is `parse.claims-line`. A blank line changes nothing in either.

## The rules this shows

1. **Nothing is lost through an ending.** Every change either built the same story or was refused. This is the one part of the examination so far where the compiler never accepts what it then drops.
2. **A blank line inside a block never matters.** The grammar file says otherwise for `create`: `packages/chord/chord.ebnf:36` reads `blocks a blank line ends the block, but later bare paragraphs`.
3. **Which kind of ending a block has cannot be worked out from the block.** It has to be learnt for each one:
   - Of the blocks that open with `define`, all have an end line but two, `define action` and `define phrases`.
   - `define phrase` ends with `end phrase`. A thing's own `phrase` has no end line.
   - `override message` ends with `end override`. `override messages` has none.
   - `on`, `after`, `select` and `each` have an end line inside a clause. `first time` has none.
   - `create`, the block an author writes most, has none.
4. **The word on the end line is not always the word that opened the block.** `before the game starts` ends with `end before`, `define browser classes` with `end classes`, and `override message` with `end override`. `end when` closes three different blocks.
5. **A row inside a block never has an end line.** Topic rows, answers, beats, arms, steps and states all end when their indent does. This rule holds everywhere it was tried.
6. **A forgotten end line has 22 names.** Sixteen blocks report `parse.unterminated-block`, and most of the others have a code of their own, such as `parse.topics-end`.

## Against ADR-359

D10 of that record says that `create`, `define action`, the arms of `select` and the steps of a sequence end by indent, that most `define` blocks and every clause have an end line, and that `define phrase` needs `end phrase` while a thing's own phrase does not. All of it is borne out. It left two things open: whether to make one rule, and which way.

What this adds to that question: the compiler already knows from the indent where every one of these blocks ends, since a missing end line is always caught. So an end line tells the compiler nothing it needs. What it may do for a reader of a long block is a matter for David, and is put to him with the reduced syntax.
