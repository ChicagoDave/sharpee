# Test set: stationer

**Carries**: OB-95 to OB-105
**Read by**: the phrase-use tests of the compiler, the story loader, `world-index` and Chord Ava, and Chord Ava's file map tests. None exists yet; each is added here by name when it is written.
**Seed**: 42

## Obligations

### Every way a phrase is written

- OB-95: an entry in a `define phrases` block, a `define phrase` block, a `phrase <name>:` block in a thing's body, and a `phrase <name>` line with its text under it in a clause. The last two are both under `price-note`, on the price list and on the till, beside a story-wide `price-note` and a phrasebook entry of the same name.
- OB-96: a `define phrase` block with each of the five strategy words, the `first-time` one with two texts; one with two texts and no word (`drawer-contents`); one `verbatim` (`price-card`); one gated (`late-hours`).
- OB-97: a phrase named `lamp.detail` and `yard.entered`, whose names are Chord's words and not the author's, and descriptions and a first-visit text, which have no name.
- OB-98: a `define phrases` block for a second locale that repeats one name (`need-stamp`).

### Every line that names a phrase

- OB-99: a `phrase` line, `refuse`, `refuse when`, `refuse without`, `otherwise refuse`, `must`, a blocked exit, a deadly exit, a deadly room, a topic, `win`, `lose`, `kill`, an influence's three hooks, a goal's `say` and `act`, the header's description and prologue, a rank's `says`, a hunger band's `says`, a channel's `return phrase` and a `phrase` member of a channel's `return record`.
- OB-105: a line in an `on` clause of a trait, a line in the story's own `on every turn`, and a sequence step each name a phrase. The trait is on the price list, which has its own `price-note`.
- OB-100: `till-bell` is named on six lines, more than any other phrase: the story's `on every turn`, the sequence step, the lamp's clause, the till's two clauses and the drawer's clause. `unused-note` is named on none.

### Markers

- OB-101: a room description of several lines with a marker on its second line and two markers on its third; a thing that is not a room with a marker in its description; a first-visit text with a marker; a group of rooms sharing a description with a marker; a description holding a marker beside `{You}`.

### Files

- OB-102: the story imports `back-shelf.chord` beside it, `stockroom/ledger.chord` in a folder under it, and `../stationer-outside.chord` outside its folder. `back-shelf.chord` writes `shelf-smell`, which the main file uses, and uses `dusty-label`, which the main file writes. `spare.chord` is beside the story and imported by nothing.

### The test tree

- OB-103: the tree claims `emitted price-note`, a story-wide name written bare; `emitted price-list.price-note`, a thing's own text with the thing in front; and `the lamp is on`, which names no phrase.
- OB-104: the manifest names `stationer.claims.chord`, whose one claim holds.

## What the story's parts are for

- Five rooms: the Shop, the Stockroom, the Yard and the two Bays, which are a group.
- The lamp: switching it on unbars the Yard, plays the gated phrase and pushes the `hours` channel.
- The price list and the till: the two forms of a thing's own text.
- The drawer, the ink bottle, the guillotine, the day book, the dusty box and the post slip: one kind of naming line or one file each.
- Mr Pell: the influence and goal lines.
- The `stamping` action: the refusal lines of a story action. Nothing plays it through; only its compile is used.
