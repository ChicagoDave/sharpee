# What arrives when a value is passed

Written by `node docs/work/chord-elegance/tools/matrix.mjs --set values`. Do not edit the tables by hand.

A value was passed by every way Chord has, and what arrived was printed, or read from a channel. Each was played at seed 42. The templates are in [`../matrix/values.txt`](../matrix/values.txt), and the values are in `tools/matrix-values.mjs`. 20 ways, 11 values, 206 pairs tried: 70 refused, 58 arrives, 40 the type is not checked, 22 nothing is printed, 4 arrives empty, 4 arrives as `6`, 4 takes the first, drops the second, 2 fails in play, 1 arrives as `the 6`, 1 arrives as `the Excalibur`. 14 do not apply. 97 are not what the words say. 0 with no outcome.

A cell in **bold** is not what the words say. **—** means that the pair does not apply.

## The table

| How the value is passed | `7` | `bright` | `"two words"` | `the coin` | `coin` | `Excalibur` | a counter, `tally` | a counter, `the purse's pence` | a counter the next line raises | two, joined by `and` | two, with two `with`s |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `phrase … with`, printed by `{first}` | **refused** | **refused** | **refused** | **refused** | **refused** | **refused** | **refused** | **refused** | **refused** | **refused** | **refused** |
| `phrase … with`, printed by `{the first}` | arrives | refused | arrives | arrives | arrives | arrives | arrives | arrives | **arrives as `the 6`** | **nothing is printed** | arrives |
| `phrase … with`, printed by `{number:first}` | arrives | refused | **arrives empty** | **arrives empty** | **arrives empty** | **arrives empty** | arrives | arrives | **arrives as `6`** | **nothing is printed** | arrives |
| `phrase … with`, printed by `{bare first}` | arrives | refused | arrives | arrives | arrives | arrives | arrives | arrives | **arrives as `6`** | **nothing is printed** | arrives |
| `phrase … with`, printed by `{verbatim:first}` | arrives | refused | arrives | arrives | arrives | arrives | arrives | arrives | **arrives as `6`** | **nothing is printed** | arrives |
| `refuse … with` | **nothing is printed** | refused | **nothing is printed** | **nothing is printed** | **nothing is printed** | **nothing is printed** | **nothing is printed** | **nothing is printed** | — | **nothing is printed** | **nothing is printed** |
| `emit … with`, read by a channel | arrives | refused | arrives | arrives | arrives | arrives | arrives | arrives | **arrives as `6`** | arrives | **refused** |
| a trait's `number` field | arrives | **the type is not checked** | **the type is not checked** | **the type is not checked** | **the type is not checked** | **the type is not checked** | **the type is not checked** | refused | — | arrives | **refused** |
| a trait's `name` field | **the type is not checked** | arrives | arrives | **the type is not checked** | **the type is not checked** | **the type is not checked** | **the type is not checked** | refused | — | arrives | **fails in play** |
| a trait's `entity` field | **the type is not checked** | **the type is not checked** | **the type is not checked** | arrives | arrives | **arrives as `the Excalibur`** | **the type is not checked** | refused | — | arrives | **refused** |
| a trait's `one of` field | **the type is not checked** | arrives | **the type is not checked** | **the type is not checked** | **the type is not checked** | **the type is not checked** | **the type is not checked** | refused | — | arrives | **fails in play** |
| a `number` field's `starts` | arrives | **the type is not checked** | **the type is not checked** | refused | **the type is not checked** | **the type is not checked** | **the type is not checked** | refused | — | refused | refused |
| `set <thing>'s <field> to`, a number field | arrives | refused | **the type is not checked** | **the type is not checked** | **the type is not checked** | **the type is not checked** | arrives | arrives | — | refused | refused |
| `set <thing>'s <field> to`, a name field | **the type is not checked** | **refused** | arrives | **the type is not checked** | **the type is not checked** | **the type is not checked** | **the type is not checked** | **the type is not checked** | — | refused | refused |
| `set <thing>'s <field> to`, an entity field | **the type is not checked** | refused | **the type is not checked** | arrives | arrives | arrives | **the type is not checked** | **the type is not checked** | — | refused | refused |
| `set <counter> to` | arrives | refused | refused | refused | refused | refused | **refused** | **refused** | — | refused | refused |
| `raise <counter> by` | arrives | refused | refused | refused | refused | refused | **refused** | **refused** | — | **takes the first, drops the second** | **takes the first, drops the second** |
| a counter's `starts` | arrives | refused | refused | refused | refused | refused | refused | refused | — | refused | refused |
| `change <thing> to` | refused | arrives | refused | refused | refused | refused | refused | refused | — | **takes the first, drops the second** | **takes the first, drops the second** |
| `refuse … with`, in a story action | **nothing is printed** | refused | **nothing is printed** | **nothing is printed** | **nothing is printed** | **nothing is printed** | **nothing is printed** | **nothing is printed** | — | **nothing is printed** | **nothing is printed** |

## What is not as the words say, by cause

"Met by" names the confirmed failure and the friction entries that met it. **New** means that no story met it.

| Cause | What happens | Cells | Met by |
|---|---|---|---|
| `plain-marker` | `{first}` with no word before it is taken for the name of a phrase, though the guide says it may name a passed value. | 11 | e003-F28, e010-F9, e018-F7, e021-F2, e025-F4, e029-F40, e031-F16, e032-F12, e038-F7, e039-F4, e041-F15, e042-F8 |
| `refuse-silent` | The act is stopped and nothing is printed, once the text uses the value. | 18 | **New** |
| `and-loses` | `and` does not start a second value here, and the whole line is lost. | 4 | K40, e012-F8, e018-F28, e022-F13, e024-F1, e030-F3, e031-F15, e034-F27, e042-F9 |
| `read-late` | A counter that is passed is read after the body has run, so a later line of the body changes what arrives. | 5 | no story; issue 771, item 4 |
| `number-only` | `{number:…}` prints nothing for a value that is no number, and nothing says so. | 4 | **New** |
| `field-text` | A capitalised name with no article is kept as words. | 1 | K57, e034-F18, e035-F2 |
| `with-fields` | Here two values are joined by `and`. A second `with` is not taken, and in two of the five places it is found only in play. | 5 | no story; issue 771, item 3 |
| `one-value` | What follows the first value is dropped without a word. | 4 | **New** |
| `type-unchecked` | A field takes a value of any type, whatever type it declares. | 40 | **New** |
| `set-word` | A word that a trait line takes as it is has to be in quotes on a `set` line. | 1 | e015-F4 |
| `written-number` | A counter moves only by a number written on the line. | 4 | e003-F1, e017-F3, e021-F1, e039-F5, e042-F1, e044-F3 |

## Every such cell

| How the value is passed | Tried with | Outcome | What was seen | Cause |
|---|---|---|---|---|
| `phrase-with` | `7` | refused | analysis.unbound-marker | `plain-marker` |
| `phrase-with` | `bright` | refused | analysis.unknown-entity, analysis.unbound-marker | `plain-marker` |
| `phrase-with` | `"two words"` | refused | analysis.unbound-marker | `plain-marker` |
| `phrase-with` | `the coin` | refused | analysis.unbound-marker | `plain-marker` |
| `phrase-with` | `coin` | refused | analysis.unbound-marker | `plain-marker` |
| `phrase-with` | `Excalibur` | refused | analysis.unbound-marker | `plain-marker` |
| `phrase-with` | a counter, `tally` | refused | analysis.unbound-marker | `plain-marker` |
| `phrase-with` | a counter, `the purse's pence` | refused | analysis.unbound-marker | `plain-marker` |
| `phrase-with` | a counter the next line raises | refused | analysis.unbound-marker | `plain-marker` |
| `phrase-with` | two, joined by `and` | refused | analysis.unbound-marker | `plain-marker` |
| `phrase-with` | two, with two `with`s | refused | analysis.unbound-marker | `plain-marker` |
| `phrase-article` | a counter the next line raises | arrives as `the 6` | written `first = tally`; arrives as `the 6`; You pull the lever. / ARRIVED the 6. | `read-late` |
| `phrase-article` | two, joined by `and` | nothing is printed | written `first = the coin and second = the purse`; nothing is printed, nothing is printed; You pull the lever. | `and-loses` |
| `phrase-number` | `"two words"` | arrives empty | written `first = "two words"`; arrives empty; You pull the lever. / ARRIVED . | `number-only` |
| `phrase-number` | `the coin` | arrives empty | written `first = the coin`; arrives empty; You pull the lever. / ARRIVED . | `number-only` |
| `phrase-number` | `coin` | arrives empty | written `first = coin`; arrives empty; You pull the lever. / ARRIVED . | `number-only` |
| `phrase-number` | `Excalibur` | arrives empty | written `first = Excalibur`; arrives empty; You pull the lever. / ARRIVED . | `number-only` |
| `phrase-number` | a counter the next line raises | arrives as `6` | written `first = tally`; arrives as `6`; You pull the lever. / ARRIVED 6. | `read-late` |
| `phrase-number` | two, joined by `and` | nothing is printed | written `first = 7 and second = 8`; nothing is printed, nothing is printed; You pull the lever. | `and-loses` |
| `phrase-bare` | a counter the next line raises | arrives as `6` | written `first = tally`; arrives as `6`; You pull the lever. / ARRIVED 6. | `read-late` |
| `phrase-bare` | two, joined by `and` | nothing is printed | written `first = the coin and second = the purse`; nothing is printed, nothing is printed; You pull the lever. | `and-loses` |
| `phrase-verbatim` | a counter the next line raises | arrives as `6` | written `first = tally`; arrives as `6`; You pull the lever. / ARRIVED 6. | `read-late` |
| `phrase-verbatim` | two, joined by `and` | nothing is printed | written `first = "seven" and second = "eight"`; nothing is printed, nothing is printed; You pull the lever. | `and-loses` |
| `refuse-with` | `7` | nothing is printed | written `first = 7`; nothing is printed; nothing printed | `refuse-silent` |
| `refuse-with` | `"two words"` | nothing is printed | written `first = "two words"`; nothing is printed; nothing printed | `refuse-silent` |
| `refuse-with` | `the coin` | nothing is printed | written `first = the coin`; nothing is printed; nothing printed | `refuse-silent` |
| `refuse-with` | `coin` | nothing is printed | written `first = coin`; nothing is printed; nothing printed | `refuse-silent` |
| `refuse-with` | `Excalibur` | nothing is printed | written `first = Excalibur`; nothing is printed; nothing printed | `refuse-silent` |
| `refuse-with` | a counter, `tally` | nothing is printed | written `first = tally`; nothing is printed; nothing printed | `refuse-silent` |
| `refuse-with` | a counter, `the purse's pence` | nothing is printed | written `first = the purse's pence`; nothing is printed; nothing printed | `refuse-silent` |
| `refuse-with` | two, joined by `and` | nothing is printed | written `first = "seven" and second = "eight"`; nothing is printed, nothing is printed; nothing printed | `refuse-silent` |
| `refuse-with` | two, with two `with`s | nothing is printed | written `first = "seven" with second = "eight"`; nothing is printed, nothing is printed; nothing printed | `refuse-silent` |
| `emit-with` | a counter the next line raises | arrives as `6` | written `first tally`; arrives as `6`; You pull the lever. | `read-late` |
| `emit-with` | two, with two `with`s | refused | analysis.channel-return-field | `with-fields` |
| `field-number` | `bright` | the type is not checked | written `amount bright`; arrives empty; You pull the lever. / ARRIVED . | `type-unchecked` |
| `field-number` | `"two words"` | the type is not checked | written `amount "two words"`; arrives empty; You pull the lever. / ARRIVED . | `type-unchecked` |
| `field-number` | `the coin` | the type is not checked | written `amount the coin`; arrives empty; You pull the lever. / ARRIVED . | `type-unchecked` |
| `field-number` | `coin` | the type is not checked | written `amount coin`; arrives empty; You pull the lever. / ARRIVED . | `type-unchecked` |
| `field-number` | `Excalibur` | the type is not checked | written `amount Excalibur`; arrives empty; You pull the lever. / ARRIVED . | `type-unchecked` |
| `field-number` | a counter, `tally` | the type is not checked | written `amount tally`; arrives empty; You pull the lever. / ARRIVED . | `type-unchecked` |
| `field-number` | two, with two `with`s | refused | parse.composition-trailing | `with-fields` |
| `field-name` | `7` | the type is not checked | written `amount 7`; arrives; You pull the lever. / ARRIVED 7. | `type-unchecked` |
| `field-name` | `the coin` | the type is not checked | written `amount the coin`; arrives; You pull the lever. / ARRIVED a coin. | `type-unchecked` |
| `field-name` | `coin` | the type is not checked | written `amount coin`; arrives; You pull the lever. / ARRIVED a coin. | `type-unchecked` |
| `field-name` | `Excalibur` | the type is not checked | written `amount Excalibur`; arrives; You pull the lever. / ARRIVED Excalibur. | `type-unchecked` |
| `field-name` | a counter, `tally` | the type is not checked | written `amount tally`; arrives as `tally`; You pull the lever. / ARRIVED tally. | `type-unchecked` |
| `field-name` | two, with two `with`s | fails in play | written `amount bright with extra plain`; nothing is printed, nothing is printed; One of the story's rules failed here: Field `amount` is not supported here. | `with-fields` |
| `field-entity` | `7` | the type is not checked | written `amount 7`; arrives; You pull the lever. / ARRIVED the 7. | `type-unchecked` |
| `field-entity` | `bright` | the type is not checked | written `amount bright`; arrives; You pull the lever. / ARRIVED the bright. | `type-unchecked` |
| `field-entity` | `"two words"` | the type is not checked | written `amount "two words"`; arrives; You pull the lever. / ARRIVED the two words. | `type-unchecked` |
| `field-entity` | `Excalibur` | arrives as `the Excalibur` | written `amount Excalibur`; arrives as `the Excalibur`; You pull the lever. / ARRIVED the Excalibur. | `field-text` |
| `field-entity` | a counter, `tally` | the type is not checked | written `amount tally`; arrives as `the tally`; You pull the lever. / ARRIVED the tally. | `type-unchecked` |
| `field-entity` | two, with two `with`s | refused | analysis.setting-names-no-entity | `with-fields` |
| `field-one-of` | `7` | the type is not checked | written `amount 7`; arrives; You pull the lever. / ARRIVED 7. | `type-unchecked` |
| `field-one-of` | `"two words"` | the type is not checked | written `amount "two words"`; arrives; You pull the lever. / ARRIVED two words. | `type-unchecked` |
| `field-one-of` | `the coin` | the type is not checked | written `amount the coin`; arrives; You pull the lever. / ARRIVED a coin. | `type-unchecked` |
| `field-one-of` | `coin` | the type is not checked | written `amount coin`; arrives; You pull the lever. / ARRIVED a coin. | `type-unchecked` |
| `field-one-of` | `Excalibur` | the type is not checked | written `amount Excalibur`; arrives; You pull the lever. / ARRIVED Excalibur. | `type-unchecked` |
| `field-one-of` | a counter, `tally` | the type is not checked | written `amount tally`; arrives as `tally`; You pull the lever. / ARRIVED tally. | `type-unchecked` |
| `field-one-of` | two, with two `with`s | fails in play | written `amount bright with extra plain`; nothing is printed, nothing is printed; One of the story's rules failed here: Field `amount` is not supported here. | `with-fields` |
| `field-starts` | `bright` | the type is not checked | written `bright`; arrives empty; You pull the lever. / ARRIVED . | `type-unchecked` |
| `field-starts` | `"two words"` | the type is not checked | written `"two words"`; arrives empty; You pull the lever. / ARRIVED . | `type-unchecked` |
| `field-starts` | `coin` | the type is not checked | written `coin`; arrives empty; You pull the lever. / ARRIVED . | `type-unchecked` |
| `field-starts` | `Excalibur` | the type is not checked | written `Excalibur`; arrives empty; You pull the lever. / ARRIVED . | `type-unchecked` |
| `field-starts` | a counter, `tally` | the type is not checked | written `tally`; arrives empty; You pull the lever. / ARRIVED . | `type-unchecked` |
| `set-number` | `"two words"` | the type is not checked | written `"two words"`; arrives empty; You pull the lever. / ARRIVED . | `type-unchecked` |
| `set-number` | `the coin` | the type is not checked | written `the coin`; arrives empty; You pull the lever. / ARRIVED . | `type-unchecked` |
| `set-number` | `coin` | the type is not checked | written `coin`; arrives empty; You pull the lever. / ARRIVED . | `type-unchecked` |
| `set-number` | `Excalibur` | the type is not checked | written `Excalibur`; arrives empty; You pull the lever. / ARRIVED . | `type-unchecked` |
| `set-name` | `7` | the type is not checked | written `7`; arrives; You pull the lever. / ARRIVED 7. | `type-unchecked` |
| `set-name` | `bright` | refused | analysis.unknown-entity | `set-word` |
| `set-name` | `the coin` | the type is not checked | written `the coin`; arrives; You pull the lever. / ARRIVED a coin. | `type-unchecked` |
| `set-name` | `coin` | the type is not checked | written `coin`; arrives; You pull the lever. / ARRIVED a coin. | `type-unchecked` |
| `set-name` | `Excalibur` | the type is not checked | written `Excalibur`; arrives; You pull the lever. / ARRIVED Excalibur. | `type-unchecked` |
| `set-name` | a counter, `tally` | the type is not checked | written `tally`; arrives; You pull the lever. / ARRIVED 5. | `type-unchecked` |
| `set-name` | a counter, `the purse's pence` | the type is not checked | written `the purse's pence`; arrives; You pull the lever. / ARRIVED 6. | `type-unchecked` |
| `set-entity` | `7` | the type is not checked | written `7`; arrives; You pull the lever. / ARRIVED the 7. | `type-unchecked` |
| `set-entity` | `"two words"` | the type is not checked | written `"two words"`; arrives; You pull the lever. / ARRIVED the two words. | `type-unchecked` |
| `set-entity` | a counter, `tally` | the type is not checked | written `tally`; arrives; You pull the lever. / ARRIVED the 5. | `type-unchecked` |
| `set-entity` | a counter, `the purse's pence` | the type is not checked | written `the purse's pence`; arrives; You pull the lever. / ARRIVED the 6. | `type-unchecked` |
| `set-counter` | a counter, `tally` | refused | analysis.set-counter-value | `written-number` |
| `set-counter` | a counter, `the purse's pence` | refused | analysis.set-counter-value | `written-number` |
| `raise` | a counter, `tally` | refused | parse.counter-amount | `written-number` |
| `raise` | a counter, `the purse's pence` | refused | parse.counter-amount | `written-number` |
| `raise` | two, joined by `and` | takes the first, drops the second | written `7 and 8`; arrives as `8`, nothing is printed; You pull the lever. / ARRIVED 8. | `one-value` |
| `raise` | two, with two `with`s | takes the first, drops the second | written `7 with 8`; arrives as `8`, nothing is printed; You pull the lever. / ARRIVED 8. | `one-value` |
| `change-to` | two, joined by `and` | takes the first, drops the second | written `bright and plain`; arrives, nothing is printed; You pull the lever. / ARRIVED bright. | `one-value` |
| `change-to` | two, with two `with`s | takes the first, drops the second | written `bright with plain`; arrives, nothing is printed; You pull the lever. / ARRIVED bright. | `one-value` |
| `refuse-action` | `7` | nothing is printed | written `first = 7`; nothing is printed; nothing printed | `refuse-silent` |
| `refuse-action` | `"two words"` | nothing is printed | written `first = "two words"`; nothing is printed; nothing printed | `refuse-silent` |
| `refuse-action` | `the coin` | nothing is printed | written `first = the coin`; nothing is printed; nothing printed | `refuse-silent` |
| `refuse-action` | `coin` | nothing is printed | written `first = coin`; nothing is printed; nothing printed | `refuse-silent` |
| `refuse-action` | `Excalibur` | nothing is printed | written `first = Excalibur`; nothing is printed; nothing printed | `refuse-silent` |
| `refuse-action` | a counter, `tally` | nothing is printed | written `first = tally`; nothing is printed; nothing printed | `refuse-silent` |
| `refuse-action` | a counter, `the purse's pence` | nothing is printed | written `first = the purse's pence`; nothing is printed; nothing printed | `refuse-silent` |
| `refuse-action` | two, joined by `and` | nothing is printed | written `first = "seven" and second = "eight"`; nothing is printed, nothing is printed; nothing printed | `refuse-silent` |
| `refuse-action` | two, with two `with`s | nothing is printed | written `first = "seven" with second = "eight"`; nothing is printed, nothing is printed; nothing printed | `refuse-silent` |

## What the compiler refuses

| How the value is passed | Tried with | Codes |
|---|---|---|
| `phrase-with` | `7`; `"two words"`; `the coin`; `coin`; `Excalibur`; a counter, `tally`; a counter, `the purse's pence`; a counter the next line raises; two, joined by `and`; two, with two `with`s | `analysis.unbound-marker` |
| `phrase-with` | `bright` | `analysis.unknown-entity`, `analysis.unbound-marker` |
| `phrase-article` | `bright` | `analysis.unknown-entity` |
| `phrase-number` | `bright` | `analysis.unknown-entity` |
| `phrase-bare` | `bright` | `analysis.unknown-entity` |
| `phrase-verbatim` | `bright` | `analysis.unknown-entity` |
| `refuse-with` | `bright` | `analysis.unknown-entity` |
| `emit-with` | `bright` | `analysis.unknown-entity` |
| `emit-with` | two, with two `with`s | `analysis.channel-return-field` |
| `field-number` | a counter, `the purse's pence` | `analysis.setting-names-no-entity` |
| `field-number` | two, with two `with`s | `parse.composition-trailing` |
| `field-name` | a counter, `the purse's pence` | `analysis.setting-names-no-entity` |
| `field-entity` | a counter, `the purse's pence`; two, with two `with`s | `analysis.setting-names-no-entity` |
| `field-one-of` | a counter, `the purse's pence` | `analysis.setting-names-no-entity` |
| `field-starts` | `the coin`; a counter, `the purse's pence`; two, joined by `and`; two, with two `with`s | `parse.trait-field-trailing` |
| `set-number` | `bright` | `analysis.unknown-entity` |
| `set-number` | two, joined by `and`; two, with two `with`s | `parse.set-trailing` |
| `set-name` | `bright` | `analysis.unknown-entity` |
| `set-name` | two, joined by `and`; two, with two `with`s | `parse.set-trailing` |
| `set-entity` | `bright` | `analysis.unknown-entity` |
| `set-entity` | two, joined by `and`; two, with two `with`s | `parse.set-trailing` |
| `set-counter` | `bright`; `"two words"`; `the coin`; `coin`; `Excalibur`; a counter, `tally`; a counter, `the purse's pence` | `analysis.set-counter-value` |
| `set-counter` | two, joined by `and`; two, with two `with`s | `parse.set-trailing` |
| `raise` | `bright`; `"two words"`; `the coin`; `coin`; `Excalibur`; a counter, `tally`; a counter, `the purse's pence` | `parse.counter-amount` |
| `counter-starts` | `bright`; `"two words"`; `coin`; `Excalibur`; a counter, `tally` | `parse.counter-starts` |
| `counter-starts` | `the coin`; a counter, `the purse's pence` | `parse.counter-starts`, `parse.counter-extra` |
| `counter-starts` | two, joined by `and`; two, with two `with`s | `parse.counter-extra` |
| `change-to` | `7`; `"two words"` | `parse.change-state` |
| `change-to` | `the coin`; `coin`; `Excalibur`; a counter, `tally`; a counter, `the purse's pence` | `analysis.undeclared-state` |
| `refuse-action` | `bright` | `analysis.unknown-entity` |

<!-- written by hand below -->

## The rules this shows

Read from the table on 2026-12-29.

1. **A field's type is not checked.** A `number` field takes `bright`, an `entity` field takes `7`, and a field declared `one of bright, plain` takes `7`, `"two words"` or `the coin`. All 40 such pairs compiled. A number field holding a word prints nothing. No friction entry was found that logs it.
2. **Two values are joined in two ways, and each way fails in the other's place.** `phrase` wants a second `with`, and with `and` the whole line is lost (K40). `emit` and a trait's settings want `and`. With a second `with` two of the four kinds of field compile and fail in play, and the rest are refused. Issue 771 has the loss on a trait line, and says there that it is silent; that was in Chord 4.0.3.
3. **`refuse … with` prints nothing.** Once the text uses the value, the act is stopped and the player is told nothing, in a clause and in a story action alike. The same refusal without a value prints. No story had met it.
4. **A counter that is passed is read after the body has run.** `phrase shown with first = tally` and then `raise tally by 1` prints the raised number. `emit` does the same. This is the other way round from a condition, which does not see the lines below it. Issue 771 has it.
5. **`{first}` cannot print a value that was passed as `first`.** It needs a word before it: `{the first}`, `{bare first}`, `{number:first}` or `{verbatim:first}`. The compiler takes `{first}` for the name of a phrase, and its message does not mention the word.
6. **`{bare first}` prints every value rightly.** `{number:first}` prints nothing for a value that is no number, and nothing says so.
7. **A counter moves only by a number written on the line.** `set total to tally` and `raise total by tally` are refused, while `set the lever's amount to tally` is taken. So a trait's number field can be set from a counter and a counter cannot.
8. **A plain word is a value in one place and not in another.** `with amount bright` works on a trait line. In `phrase … with`, `emit … with` and `set … to` the same word has to be in quotes.
9. **`raise` and `change` drop what follows their value.** `raise total by 7 and 8` adds 7, and `change the coin to bright and plain` makes it bright. Neither says anything. `set` refuses the same.

## What the guide says instead

- On rule 1: `website/src/app/chord/guide/vocabulary/define-trait/content.mdx:36` reads `is `entity`, `number`, `name`, or `one of <word>, <word>, …` for a` and `website/src/app/chord/guide/vocabulary/define-trait/content.mdx:37` reads `fixed set. `optional` before the type makes the field omittable; `,`.
- On rule 5: `website/src/app/chord/guide/world/prose-paragraphs-and-markers/content.mdx:24` reads `declares: a phrase, or — inside a phrase spoken `with` and `website/src/app/chord/guide/world/prose-paragraphs-and-markers/content.mdx:25` reads `<name> = <value>` — one of the phrase's own parameters. A parameter`.
- On rule 2 the guide shows no phrase with two values. The grammar gives both forms: `packages/chord/chord.ebnf:2322` reads `[ "with" emit-field { "and" emit-field } ]`, and `packages/chord/chord.ebnf:2554` reads `param        = "with" WORD { WORD } "=" value-expr ;`

## What was not tried

- A comma between two values, which `e030-F3` and `e042-F9` found is lost as `and` is.
- `lower`, which takes the same line as `raise`.
- The lists and nested values of `emit`, and the value on `start … heading`. They belong to Phases 16 and 19.
- An `optional` field that is left out. `e034-F22` found that asking about one breaks the rule.
