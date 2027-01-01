# How a name is matched

Written by `node docs/work/chord-elegance/tools/matrix.mjs --set names`. Do not edit the tables by hand.

A name was written in every place one may be written, in eleven shapes, and played at seed 42 to see whether it found its thing. Where another thing could stand in its place, that was played too. The head of each column shows the shape for a thing; a room, a person and a door have names of the same shapes. The templates are in [`../matrix/names.txt`](../matrix/names.txt), and the names are in `tools/matrix-names.mjs`. 37 places, 11 shapes of name, 406 pairs tried: 306 found, 60 refused, 31 never matches, 7 matches anything, 2 fails in play. 1 do not apply. 47 are not what the words say. 0 with no outcome.

A cell in **bold** is not what the words say. **—** means that the pair does not apply.

## The table

| Where the name is | the coin | coin | a coin | the jars | the brass lamp | the lamp | the lantern (an aka word) | brass-lamp | Excalibur | the Excalibur | excalibur |
|---|---|---|---|---|---|---|---|---|---|---|---|
| the head of a `create` block | found | found | found | found | found | — | found | **never matches** | found | found | found |
| `in <room>`, on a thing | found | refused | found | found | found | found | found | refused | **refused** | found | refused |
| `on <thing>`, on a thing | found | refused | found | found | found | found | found | refused | **refused** | found | refused |
| `starts in <room>` | found | found | found | found | found | found | found | refused | found | found | found |
| `north to <room>` | found | found | found | found | found | found | found | refused | found | found | found |
| `exits: north to <room>` | found | found | found | found | found | found | found | refused | found | found | found |
| `through <door>` | found | found | found | found | found | found | found | refused | found | found | found |
| the other noun on a clause head, a thing | found | refused | found | found | found | found | found | refused | **refused** | found | refused |
| the same, in a trait | **matches anything** | refused | **matches anything** | **matches anything** | **matches anything** | **matches anything** | **matches anything** | refused | **refused** | **matches anything** | refused |
| the other noun on a clause head, a person | found | found | found | found | found | found | found | refused | found | found | found |
| who acts, on a clause head | found | found | found | found | found | found | found | refused | found | found | found |
| `about <thing>`, on a topic row | found | found | found | found | found | found | found | refused | found | found | found |
| `about <person>`, on a topic row | found | found | found | found | found | found | found | refused | found | found | found |
| `about <room>`, on a topic row | **never matches** | **never matches** | **never matches** | **never matches** | **never matches** | **never matches** | **never matches** | refused | **never matches** | **never matches** | **never matches** |
| `about <thing>`, with the thing in another room | **never matches** | **never matches** | **never matches** | **never matches** | **never matches** | **never matches** | **never matches** | refused | **never matches** | **never matches** | **never matches** |
| `define topics for <person>` | found | found | found | found | found | found | found | refused | found | found | found |
| an arm of `select on the player's location` | **never matches** | **never matches** | **never matches** | **never matches** | **never matches** | **never matches** | **never matches** | found | **never matches** | **never matches** | **never matches** |
| a trait's `entity` field, given a thing | found | found | found | found | found | refused | found | found | **fails in play** | found | found |
| a trait's `entity` field, given a person | found | found | found | found | found | refused | found | found | **fails in play** | found | found |
| `move <thing> to …` | found | found | found | found | found | found | found | refused | found | found | found |
| `move … to <room>` | found | found | found | found | found | found | found | refused | found | found | found |
| `change <thing> to …` | found | found | found | found | found | found | found | refused | found | found | found |
| `change the player to <person>` | found | found | found | found | found | found | found | refused | found | found | found |
| `<person> takes <thing>` | found | found | found | found | found | found | found | refused | found | found | found |
| `<person> takes …` | found | found | found | found | found | found | found | refused | found | found | found |
| `<person>'s location` | found | found | found | found | found | found | found | refused | found | found | found |
| a thing, as what a condition is about | found | found | found | found | found | found | found | refused | found | found | found |
| a person, as what a condition is about | found | found | found | found | found | found | found | refused | found | found | found |
| `the player has <thing>` | found | found | found | found | found | found | found | refused | found | found | found |
| `the player is in <room>` | found | found | found | found | found | found | found | refused | found | found | found |
| `it is <thing>`, in a named condition | found | found | refused | found | found | refused | found | refused | found | found | found |
| `<thing> must be …` | found | refused | refused | found | found | found | found | refused | **refused** | found | refused |
| `<person> must be …` | found | refused | refused | found | found | found | found | refused | **refused** | found | refused |
| `the player must have <thing>` | found | found | found | found | found | found | found | refused | found | found | found |
| `when <thing> becomes …`, in a sequence | found | found | found | found | found | found | found | refused | found | found | found |
| `when touching <thing>`, in a machine | found | refused | found | found | found | found | found | refused | **refused** | found | refused |
| a goal's `acquire <thing>` | found | found | found | found | found | found | found | refused | found | found | found |

## What is not as the words say, by cause

"Met by" names the confirmed failure and the friction entries that met it. **New** means that no story met it.

| Cause | What happens | Cells | Met by |
|---|---|---|---|
| `placement-article` | `in Exchange Street` is read as a trait. A placement is known only by its article. | 1 | e001-F19, e002-F26, e004-F15, e005-F19, e006-F15, e008-F15, e009-F18, e010-F5, e015-F28, e016-F9, e018-F34, e019-F9, e020-F13, e024-F33, e025-F25, e028-F7, e029-F24, e031-F17, e033-F17, e034-F14, e037-F8, e041-F1, e044-F22 |
| `on-article` | `on Excalibur` is read as the head of a clause. A placement is known only by its article. | 1 | e010-F5, e012-F20 |
| `other-noun-article` | A name with no article after the verb of a clause head is read as part of the verb. | 2 | e006-F39, e033-F25, e034-F15 |
| `trait-ignores-noun` | In a trait the other noun is read and not used, so the clause answers for any thing. | 7 | K5, e005-F44, e008-F23, e021-F4, e022-F11, e025-F18, e027-F4, e032-F39, e034-F31, e039-F17 |
| `topic-away` | A topic row that names a thing answers only while the thing is in sight. | 10 | K4, issue 242, e001-F27, e002-F50, e007-F3, e008-F42, e009-F47, e011-F21, e012-F45, e013-F19, e023-F21, e027-F48 |
| `topic-room` | A topic row that names a room never answers. | 10 | no story; issue 242 is about things |
| `arm-key` | An arm that names a room as every other line names it never matches. Only the lower-case, hyphenated key does. | 10 | K27, e003-F6, e010-F3, e015-F42, e042-F7 |
| `field-text` | A capitalised name with no article is kept as words, and using it breaks the rule. | 2 | K57, e034-F18, e035-F2 |
| `must-capital` | A `must` line that opens with a capital letter is not known as one. | 2 | e002-F4, e006-F14, e008-F4, e010-F11, e011-F14, e014-F7, e015-F16, e016-F8, e017-F21, e019-F39, e020-F11, e021-F8, e022-F46, e024-F18, e033-F27, e034-F16, e038-F15, e042-F21, e044-F21 |
| `machine-article` | After a verb, a name with no article is read as a condition. | 1 | **New** |
| `hyphen-kept` | The hyphen stays in the name, and the player has to type it. | 1 | **New** |

## Every such cell

| Where the name is | Tried with | Outcome | What was seen | Cause |
|---|---|---|---|---|
| `create` | brass-lamp | never matches | written `iron-bar`; You can't see any such thing. | `hyphen-kept` |
| `place-in` | Excalibur | refused | analysis.trait-not-declared | `placement-article` |
| `place-on` | Excalibur | refused | parse.unterminated-block, analysis.head-bare-outside-actor | `on-article` |
| `other-thing` | Excalibur | refused | analysis.head-counterpart-bare-name | `other-noun-article` |
| `other-thing-trait` | the coin | matches anything | written `the coin`; You give the coin to Nell. / YESTEXT. | `trait-ignores-noun` |
| `other-thing-trait` | a coin | matches anything | written `a coin`; You give the coin to Nell. / YESTEXT. | `trait-ignores-noun` |
| `other-thing-trait` | the jars | matches anything | written `the jars`; You give the jars to Nell. / YESTEXT. | `trait-ignores-noun` |
| `other-thing-trait` | the brass lamp | matches anything | written `the brass lamp`; You give the brass lamp to Nell. / YESTEXT. | `trait-ignores-noun` |
| `other-thing-trait` | the lamp | matches anything | written `the lamp`; You give the brass lamp to Nell. / YESTEXT. | `trait-ignores-noun` |
| `other-thing-trait` | the lantern (an aka word) | matches anything | written `the lantern`; You give the brass lamp to Nell. / YESTEXT. | `trait-ignores-noun` |
| `other-thing-trait` | Excalibur | refused | analysis.head-counterpart-bare-name | `other-noun-article` |
| `other-thing-trait` | the Excalibur | matches anything | written `the Excalibur`; You give Excalibur to Nell. / YESTEXT. | `trait-ignores-noun` |
| `topic-room` | the coin | never matches | written `the Yard`; Nell says, "I don't know anything about that." | `topic-room` |
| `topic-room` | coin | never matches | written `Yard`; Nell says, "I don't know anything about that." | `topic-room` |
| `topic-room` | a coin | never matches | written `a Yard`; Nell says, "I don't know anything about that." | `topic-room` |
| `topic-room` | the jars | never matches | written `the Docks`; Nell says, "I don't know anything about that." | `topic-room` |
| `topic-room` | the brass lamp | never matches | written `the Back Lane`; Nell says, "I don't know anything about that." | `topic-room` |
| `topic-room` | the lamp | never matches | written `the Lane`; Nell says, "I don't know anything about that." | `topic-room` |
| `topic-room` | the lantern (an aka word) | never matches | written `the alley`; Nell says, "I don't know anything about that." | `topic-room` |
| `topic-room` | Excalibur | never matches | written `Exchange Street`; Nell says, "I don't know anything about that." | `topic-room` |
| `topic-room` | the Excalibur | never matches | written `the Exchange Street`; Nell says, "I don't know anything about that." | `topic-room` |
| `topic-room` | excalibur | never matches | written `exchange street`; Nell says, "I don't know anything about that." | `topic-room` |
| `topic-away` | the coin | never matches | written `the coin`; Nell says, "I don't know anything about that." | `topic-away` |
| `topic-away` | coin | never matches | written `coin`; Nell says, "I don't know anything about that." | `topic-away` |
| `topic-away` | a coin | never matches | written `a coin`; Nell says, "I don't know anything about that." | `topic-away` |
| `topic-away` | the jars | never matches | written `the jars`; Nell says, "I don't know anything about that." | `topic-away` |
| `topic-away` | the brass lamp | never matches | written `the brass lamp`; Nell says, "I don't know anything about that." | `topic-away` |
| `topic-away` | the lamp | never matches | written `the lamp`; Nell says, "I don't know anything about that." | `topic-away` |
| `topic-away` | the lantern (an aka word) | never matches | written `the lantern`; Nell says, "I don't know anything about that." | `topic-away` |
| `topic-away` | Excalibur | never matches | written `Excalibur`; Nell says, "I don't know anything about that." | `topic-away` |
| `topic-away` | the Excalibur | never matches | written `the Excalibur`; Nell says, "I don't know anything about that." | `topic-away` |
| `topic-away` | excalibur | never matches | written `excalibur`; Nell says, "I don't know anything about that." | `topic-away` |
| `arm-room` | the coin | never matches | written `the Yard`; nothing printed | `arm-key` |
| `arm-room` | coin | never matches | written `Yard`; nothing printed | `arm-key` |
| `arm-room` | a coin | never matches | written `a Yard`; nothing printed | `arm-key` |
| `arm-room` | the jars | never matches | written `the Docks`; nothing printed | `arm-key` |
| `arm-room` | the brass lamp | never matches | written `the Back Lane`; nothing printed | `arm-key` |
| `arm-room` | the lamp | never matches | written `the Lane`; nothing printed | `arm-key` |
| `arm-room` | the lantern (an aka word) | never matches | written `the alley`; nothing printed | `arm-key` |
| `arm-room` | Excalibur | never matches | written `Exchange Street`; nothing printed | `arm-key` |
| `arm-room` | the Excalibur | never matches | written `the Exchange Street`; nothing printed | `arm-key` |
| `arm-room` | excalibur | never matches | written `exchange street`; nothing printed | `arm-key` |
| `field-thing` | Excalibur | fails in play | written `Excalibur`; nothing printed | `field-text` |
| `field-person` | Excalibur | fails in play | written `Rook`; nothing printed | `field-text` |
| `must-thing` | Excalibur | refused | parse.unknown-statement | `must-capital` |
| `must-person` | Excalibur | refused | parse.unknown-statement | `must-capital` |
| `machine` | Excalibur | refused | parse.predicate, analysis.unknown-entity | `machine-article` |

## What the compiler refuses

| Where the name is | Tried with | Codes |
|---|---|---|
| `place-in` | coin; brass-lamp; Excalibur; excalibur | `analysis.trait-not-declared` |
| `place-on` | coin; brass-lamp; Excalibur; excalibur | `parse.unterminated-block`, `analysis.head-bare-outside-actor` |
| `starts-in` | brass-lamp | `analysis.unknown-entity` |
| `exit-to` | brass-lamp | `analysis.unknown-entity` |
| `exits-line` | brass-lamp | `analysis.unknown-entity` |
| `through` | brass-lamp | `analysis.unknown-entity`, `analysis.door-unconnected` |
| `other-thing` | coin; brass-lamp; Excalibur; excalibur | `analysis.head-counterpart-bare-name` |
| `other-thing-trait` | coin; brass-lamp; Excalibur; excalibur | `analysis.head-counterpart-bare-name` |
| `other-person` | brass-lamp | `analysis.head-counterpart-unknown` |
| `actor` | brass-lamp | `analysis.head-actor` |
| `topic-thing` | brass-lamp | `analysis.unknown-entity` |
| `topic-person` | brass-lamp | `analysis.unknown-entity` |
| `topic-room` | brass-lamp | `analysis.unknown-entity` |
| `topic-away` | brass-lamp | `analysis.unknown-entity` |
| `topics-for` | brass-lamp | `analysis.unknown-entity` |
| `field-thing` | the lamp | `analysis.setting-names-no-entity` |
| `field-person` | the lamp | `analysis.setting-names-no-entity` |
| `move-thing` | brass-lamp | `analysis.unknown-entity` |
| `move-to` | brass-lamp | `analysis.unknown-entity` |
| `change` | brass-lamp | `analysis.unknown-entity` |
| `change-player` | brass-lamp | `analysis.unknown-entity` |
| `acting-object` | brass-lamp | `analysis.unknown-entity` |
| `acting-actor` | brass-lamp | `analysis.act-actor` |
| `possessive` | brass-lamp | `analysis.unknown-entity` |
| `subject-thing` | brass-lamp | `analysis.unknown-entity` |
| `subject-person` | brass-lamp | `analysis.unknown-entity` |
| `has` | brass-lamp | `analysis.unknown-entity` |
| `is-in` | brass-lamp | `analysis.unknown-entity` |
| `is-name` | a coin | `analysis.unknown-classifier` |
| `is-name` | the lamp; brass-lamp | `analysis.unknown-value` |
| `must-thing` | coin; a coin; brass-lamp; Excalibur; excalibur | `parse.unknown-statement` |
| `must-person` | coin; a coin; brass-lamp; Excalibur; excalibur | `parse.unknown-statement` |
| `must-have` | brass-lamp | `analysis.unknown-entity` |
| `becomes` | brass-lamp | `analysis.unknown-entity` |
| `machine` | coin; brass-lamp; Excalibur; excalibur | `parse.predicate`, `analysis.unknown-entity` |
| `acquire` | brass-lamp | `analysis.unknown-entity` |

<!-- written by hand below -->

## The rules this shows

Read from the table on 2026-12-29. Of the 406 pairs, 306 found their thing.

1. **In most places the article does not matter.** `the coin`, `coin` and `a coin` are one name in 26 of the 37 places, and `Excalibur`, `the Excalibur` and `excalibur` are one in 25. A capital letter makes no difference there either.
2. **In five places the article is what makes the line a line, so a name that has none cannot be written as it is.** These are `in` and `on` in a `create` block, the other noun of a clause head after the verb, a `must` line, and a machine's trigger. `in Exchange Street` is read as a trait, `on Excalibur` as the head of a clause, and a `must` line may open with `the` and not with a name. Every one of them takes `the Exchange Street`, which is not English.
3. **The places beside them do not agree.** `starts in Exchange Street`, `north to Exchange Street`, `move … to Exchange Street` and `the player is in Exchange Street` are all taken. So is `giving to Rook`, where `giving Excalibur` is not. An author learns the rule from the compiler, and its message speaks of a missing trait.
4. **A capitalised name with no article fails in play as a trait's `entity` field** (K57). `with meant Excalibur` compiles and breaks the rule when the field is used, where `with meant excalibur`, `with meant coin` and `with meant brass-lamp` all work.
5. **An arm of `select on` knows a room only by its key**, `back-lane` (K27). Every other shape is accepted and never matches. An arm and a trait's field are the only places where the hyphenated key is taken at all.
6. **A topic row that names a thing or a person answers only while they are in sight (K4), and one that names a room never answers,** not even about the room the talk is in. No story had met the second.
7. **In a trait, the other noun on a clause head is read and not used** (K5). The clause answers for any thing, whatever shape the name has.
8. **Part of a name is enough almost everywhere.** `the lamp` finds the brass lamp in a condition, a `move` or a clause head. The two exceptions are a trait's field and `it is <name>`, which refuse it.
9. **A hyphen in a `create` line stays in the name,** and the player has to type it: `take iron-bar` works and `take iron bar` does not.

## What the guide says instead

- On rule 2: `website/src/app/chord/guide/behavior/requirements/content.mdx:2` reads `names the phrase spoken when it is not. The subject opens the line in` and `website/src/app/chord/guide/behavior/requirements/content.mdx:4` reads `name (`the player`, `the secateurs`) anywhere, or `it`/`its` for the`. A name of its own, such as `Rook`, is not among its examples and is refused.
- On rule 5: `website/src/app/chord/guide/flow/select-on-a-value/content.mdx:18` reads `The value after `on` is any value expression: here `its state`,`. The value may be any, and the arm may not.
- On rule 6: `website/src/app/chord/guide/behavior/topic-tables/content.mdx:3` reads `(`about the silver locket:`) resolve like any noun and are checked`. That is so, and it does not say that the thing has to be in sight.

## What was not tried

- `about` with its topic in quotes, which is words and not a name.
- The lines of a list of names (`stops:`, `destinations:`, `landing`), `attached to` and `powered by`, the scope of a `protects` or `honor` line, and `wears` and `carries`. They belong to Phases 10, 16 and 18.
- Two things that share a word. Which of them `the lamp` finds is a question for Phase 10.
- A thing with a proper name was tried as `Excalibur`, one word. The corpus met rule 2 with names of two words and more, and with the same result.
