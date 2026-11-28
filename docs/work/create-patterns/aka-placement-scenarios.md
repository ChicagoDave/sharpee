# Where a block's aka words go: scenarios

**Status**: for David's read, to check the feel before the corpus migrates. Nothing has been migrated yet.
**Date**: 2026-11-28, session 2eb181.

**The rule** (David, 2026-11-28): "'create the jars aka crocks' on first line, kind on second, then open...but aka has to be a part of the create", then "no more kinds on first line - we restrict it to create thing aka list".
- The `create` line holds the name and, optionally, `aka` with its words, comma-separated to the end of the line. It holds nothing else.
- The kind goes on line 2, as the first composition line, and the rest of the block is in any order, as before.
- An `aka` line in the body is `parse.removed-aka-line`.
- Any comma after the name is `parse.removed-folded-kind`. That covers the kind fold (`create the Den, a room`, ADR-362 D1) and `, aka`. Whatever follows the comma is still read, so the block reports only the removal.
- A `rooms` group takes its aka words on its own line the same way: `rooms Cell 1 to 3 aka cell`.
- Both removals are entries in chord's removed-forms registry (`packages/chord/src/removed-forms.ts`).

This replaces the morning's three readings: aka second or on the head after a comma; then "a", where the comma carried the kind or the aka words; then aka on the head with the kind fold kept for blocks with no aka words.

**How these results were produced.** Each scenario was appended to a two-room world plus a player and a phrase, then compiled with the working-tree chord. The parser change is in `packages/chord/src/parser.ts`, built with `tsc -p .`. The script is `scratchpad/aka/scenarios2.js` with `scenario-blocks.js`, session-local and never committed. Each result below is what that run printed, with line numbers counted within the block.

## Accepted

### 01. A thing

```chord
create the jars aka crocks, pots
  a thing, plural
  in the Hall

  Glazed jars stopped with corks.
```

OK. jars: aka `["crocks","pots"]`.

### 02. No aka words, the kind on line 2

```chord
create the jars
  a thing, plural
  in the Hall

  Glazed jars stopped with corks.
```

OK. jars: aka `[]`.

### 04. A room

```chord
create the Larder aka pantry
  a room
  dark
  west to the Hall

  Shelves of jars in the dark.
```

OK. Larder: aka `["pantry"]`.

### 05. A plural scenery thing

```chord
create the Iron Gates aka gates, gate
  a thing, plural, scenery
  in the Grounds

  Tall iron gates, rusted open.
```

OK. Iron Gates: aka `["gates","gate"]`.

### 06. A person

```chord
create Mrs Hadley aka Hadley, housekeeper
  a person
  proper
  pronouns she
  in the Hall

  The housekeeper, keys at her belt.
```

OK. Mrs Hadley: aka `["Hadley","housekeeper"]`.

### 07. A written form beside an aka word

```chord
create the mouse aka vole
  a thing, singular of mice
  in the Hall

  A small grey mouse with one torn ear.
```

OK. mouse: aka `["vole"]`. The head line carries the other words for the thing, and the kind line carries its other number.

### 08. A door

```chord
create the oak door aka door
  a door, singular, lockable, starts unlocked

  A heavy oak door.
```

OK. oak door: aka `["door"]`.

### 09. A block with an `on` clause after its prose

```chord
create the lamp aka lantern
  a thing, singular, switchable
  in the Hall

  A brass lamp.

  on the player taking
    refuse lamp-hot
  end on
```

OK. lamp: aka `["lantern"]`.

### 10. A room group

```chord
create the Cells
  a region

  rooms Cell 1 to 3 aka cell

    A bare cell.
```

OK. Cell 1, Cell 2 and Cell 3 each get aka `["cell"]`.

### 11. A long aka list

```chord
create the jars aka crocks, stone jars, the big pots, earthenware
  a thing, plural
  in the Hall

  Glazed jars stopped with corks.
```

OK. jars: aka `["crocks","stone jars","the big pots","earthenware"]`. Every aka word now sits on the head, so a long list makes a long head line (see Feel question 3).

### 19. Placement written before the kind

```chord
create the jars aka crocks
  in the Hall
  a thing, plural

  Glazed jars stopped with corks.
```

OK. jars: aka `["crocks"]`. The kind leads the composition lines (ADR-359 D1), and an `in` line is not one, so this is "then open" as it stood before.

## Refused

Every `parse.removed-aka-line` below reads:

> An `aka` line was removed — the aka words are part of the `create` line, after the name: `create the jars aka crocks, pots`.

The exception is a room group (17), where the message names the `rooms` line. Every `parse.removed-folded-kind` reads:

> A kind on the `create` line was removed — the `create` line holds the name and its aka words (`create the jars aka crocks`), and the kind goes on the next line.

### 03. The kind folded onto the head

```chord
create the jars, a thing, plural
  in the Hall
```

`parse.removed-folded-kind` on the head line. Six corpus heads are written this way.

### 12. An aka line in the body (the corpus's 3,246 aka lines are all written this way today)

```chord
create the jars
  a thing, plural
  aka crocks
  in the Hall
```

`parse.removed-aka-line` at block line 3.

### 13. An aka line after the blank line

```chord
create the jars
  a thing, plural
  in the Hall

  aka crocks
```

`parse.removed-aka-line` at block line 5.

### 14. A comma before `aka`

```chord
create the jars, aka crocks
  a thing, plural
```

`parse.removed-folded-kind` on the head line, and `crocks` is still collected as an aka word.

### 15. Aka words on the head and an aka line

```chord
create the jars aka crocks
  a thing, plural
  aka pots
```

`parse.removed-aka-line` at block line 3.

### 16. `aka` with no word

```chord
create the jars aka
  a thing, plural
```

`parse.aka-words`: "Expected at least one word after `aka` (`create the jars aka crocks`)."

### 17. A room group's aka line

```chord
  rooms Cell 1 to 3
    aka cell
```

`parse.removed-aka-line` at the aka line: "An `aka` line was removed — the aka words are part of the `rooms` line, after the name: `rooms Cell 1 to 3 aka cell`."

## Feel questions: where the result reads wrong today

1. **The kind written on the head after the aka words (18).** In `create the jars aka crocks, a thing, plural`, every word after `aka` is an aka word, so `a thing` and `plural` become aka words. The error is `analysis.missing-kind-noun`: "`jars` names no kind." The parser could refuse an aka word that begins with `a` or `an` and names a kind, saying "the kind goes on the next line".
2. **A blank line under the head (20).**
   ```chord
   create the jars aka crocks

     a thing, plural
   ```
   The blank line makes everything after it prose, so the error is again "names no kind". This is not new, but a head that now carries words of its own may make it a little more tempting.
3. **Long heads (11).** Every aka list now sits on the head line, whatever its length. In the corpus, the longest lists are on rooms like familyzoo's Nocturnal Animals Exhibit (below).
4. **"aka" inside a name.** The name now stops at the word `aka`, so a thing named with the bare word `aka` cannot be created. The check is case-sensitive, so `Aka` in a proper name still works. No corpus name uses it.

## The corpus, before and after

The migration would join each block's aka words onto its head line, after the name, and remove the aka line. Nothing else in the block moves.

**Fernhill's Iron Gates (a room):**

```chord
create the Iron Gates                create the Iron Gates aka gates, gate
  a room                               a room
  in the Grounds                       in the Grounds
  aka gates, gate                      north to the Gravel Drive
  north to the Gravel Drive            south is blocked: long-road
  south is blocked: long-road
```

**Fernhill's doormat (aka already second):**

```chord
create the doormat                   create the doormat aka mat
  aka mat                              a supporter, singular, scenery
  a supporter, singular, scenery       in the Fountain Court
  in the Fountain Court
```

**Sailing's Marigold (a vehicle; the aka line is the block's twelfth line today):**

```chord
create the Marigold                  create the Marigold aka ship, barque
  a vehicle, singular                  a vehicle, singular
  in the Sargasso at 20, 20            in the Sargasso at 20, 20
  movement: open                       movement: open
  …                                    …
  sails start: furled                  sails start: furled
  aka ship, barque
```

**Familyzoo's Nocturnal Animals Exhibit (a long list):**

```chord
create the Nocturnal Animals Exhibit aka nocturnal exhibit, nocturnal animals, exhibit
  a room
  dark
```

## Counts

- The lister (`scratchpad/aka/list.js`, session-local) compiled all 309 `.story` files in the working tree with this chord, and every aka line in the corpus is now misplaced: 3,035 lines below line 2, plus 212 already on line 2, in 218 files.
- One UPPS seeded-defect copy, `TEST-001-L`, is tab-indented by design, and its aka line is outside the move.
- About 68 `.ts`, `.swift` and `.cs` test files carry inline story text with aka lines. They need their own scan.
- No corpus block has two aka lines, one room group has an aka line, and 6 corpus heads fold a kind, which then moves to line 2.
- chord's suite with the change and before any migration: "Tests 97 failed | 1870 passed (1967)". The failures are fixtures with aka lines, plus the ADR-362 fold tests, which now test a removed form.
