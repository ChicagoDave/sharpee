# Test set: quay

**Carries**: OB-46 to OB-53, OB-68 to OB-72
**Read by**: `packages/platform-browser/tests/opening-real-path.test.ts`; `scripts/__tests__/opening-baseline.test.ts`; `scripts/__tests__/opening-heads.test.ts` (the command line, on the bundle); `packages/story-loader/tests/opening-block.test.ts` (the story and every copy under `seeded/`, on the engine alone); `packages/platform-browser/tests/visual/prologue-shape.spec.ts` (two copies built as pages and measured in Chromium); `./sharpee test test-stories/quay` (the tree `quay.tests`)
**Seed**: 42

## Obligations

- OB-46: a story with no opening block opens with its prologue, its banner, its opening chapter card and its first room, in that order, word for word as recorded in `test-stories/quay/baseline/`.
- OB-47: a story whose opening block reorders the routines prints them in the block's order; `seeded/quay-reordered.story` (prologue, room, banner). Read on the engine; no reader in a browser page or on the command line yet.
- OB-48: a story whose opening block leaves a routine out does not print that part, then or on the first command; `seeded/quay-no-look.story`, `quay-no-banner.story`, `quay-no-prologue.story`, and `quay-empty.story`, whose block is empty and prints nothing. Read on the engine; no reader in a browser page or on the command line yet.
- OB-49: the opening chapter's card is printed once, immediately before the first room, and never a second time on the first command. With no first look in the block, the card comes with the first command instead (`seeded/quay-no-look.story`).
- OB-50: nothing has run when the first command is typed: no timer has stepped, no sequence has counted a turn and no meter has grown; `seeded/quay-clock.story`, where the tide's first line and the hunger's first rung answer the first command and the sequence's step answers the third. Read on the engine.
- OB-51: the turn count is blank before the first command and 1 after it. No reader yet.
- OB-52: the opening is printed on a first load, on a restart and when a restore fails, and not on a session restored from a save. No reader yet.
- OB-53: the story's test tree is one opening card and nothing else, and it is checked: the card claims the prologue, the banner's title, the first room's name and its first-visit paragraph, and the run passes with no command typed; `quay.tests`.
- OB-68: a prologue written in the header prints its two paragraphs as two paragraphs, and a `{br}` in it breaks the line and is not printed; `seeded/quay-prologue-literal.story`. No reader yet.
- OB-69: a prologue that names a phrase prints what that phrase prints in a turn: its two paragraphs apart, and its `{br}` line flush under the line before; `seeded/quay-prologue-paragraphs.story`, whose phrase holds the same words as the literal copy's header. No reader yet.
- OB-70: a prologue that names a `verbatim` phrase prints the phrase's four lines, one to a line, each with the spaces written before it; `seeded/quay-prologue-verse.story`. No reader yet.
- OB-71: a prologue that names a phrase with a strategy prints one of the phrase's variants, and never the strategy's own machinery; `seeded/quay-prologue-cycling.story`. No reader yet.
- OB-72: a `verbatim` phrase printed by a turn keeps the spaces written before each of its lines, in a browser as on the command line, and has the same shape there as the same phrase has in the prologue; `seeded/quay-verse-turn.story`, where reading the notice prints the prologue's verse. Read on the engine (`opening-block.test.ts`) and in Chromium (`prologue-shape.spec.ts`).

OB-68 to OB-71 have had readers since 2026-12-15: the engine (`opening-block.test.ts`), a browser page in jsdom (`opening-real-path.test.ts`) and the command line (`opening-heads.test.ts`). Since 2026-12-16 OB-69 and OB-70 are also measured in Chromium (`prologue-shape.spec.ts`). The "No reader yet" on those four lines is what was true when they were written.

## What the story's parts are for

- The header's `prologue:`: the first of the three parts of an opening, and the one no other test story has.
- `use chapters`, with one chapter on the game's start and one on a first visit: the opening card, and a later card to tell it from.
- The Quay's `first time` paragraph: an opening that reads as a first visit, so a second look can be told from the first.
- The brass key and the locker: one thing to carry and one to open, so a first command can change the world without leaving the room.
- No timer, no sequence, no meter and no every-turn clause: a story whose opening look moves a clock cannot open word for word the same once the opening stops being a turn. The clock copy is `seeded/quay-clock.story`.
- `seeded/`: whole copies of the story. Five differ from it only by an opening block added at the end; `quay-clock.story` has no block and adds a timer started before the game starts, a sequence with a step at turn 3, and a hunger meter whose first rung is its first growth. Four more, the `quay-prologue-*` copies, have no block and differ only in the header's `prologue:` and, for three of them, one phrase written under the header. One more, `quay-verse-turn.story`, is the verse copy with a notice on the quay wall whose reading prints the verse, so one page shows the phrase in the prologue and in a turn. Regenerate them from `quay.story` whenever it changes.

## Language migrations

- 2026-11-24, Chord 4.2.0 (ADR-409, session ce3248): every thing and door in the story and its seeded copies is declared `singular` or `plural`, as the language now requires. Each block keeps the number it read as before: an undeclared one is now `singular`, and one already `plural` stays `plural`. No obligation moves.
