# Phase 4: the new Chord messages, for David's review

**Status**: APPROVED by David, 2026-12-25, session 8bec5d ("a": the 27 messages and the four extra checks).

**Changed in Phase 10**: message 17 read "so the story cannot tell which one to say". It was rewritten after the first language reading, and David accepted the new wording on 2026-12-25, session 75ca21 ("accepted, keep the new message wording").

The names in the messages are examples. The compiler puts in the author's own.

## The entry check

The Drawing Room listing of ADR-421, with the new words taken out, compiles with no diagnostic on Chord 4.4.0 (`./sharpee compose reduced.story --check`: "gate-clean"). Played with `north`, `look at alice`, `talk to alice`, `south`, `north`, it prints William's line and then Alice's on the first turn, "Alice doesn't respond." for `talk to alice`, and no line twice.

The full listing gives eight errors today, all on the new forms: `interrupts Alice:` and its phrase, the `say to the player:` list, and `is interrupted`.

None of the 253 Chord sources under `stories/`, `branch-stories/` and `test-stories/` uses `interrupts`, `interrupted` or `asked` in a place the new forms take. They appear in prose, comments and claim files, and once as a timer's own line, `interrupted one chance in 2` (`branch-stories/secret-letter/mercenaries.chord:107`). That form stands only inside `define timer`, so it does not clash.

## `interrupts`

| # | The author writes | Message |
|---|---|---|
| 1 | `interrupts William`, in William's block | `William` cannot interrupt `William`. Name another person. |
| 2 | `interrupts the player` | The player cannot be interrupted, because a line of the player's is never held back. Name another person. |
| 3 | `interrupts the detective`, the only playable character | `the detective` is the only playable character, so this names the player, and the player cannot be interrupted. Name another person. |
| 4 | `interrupts the lamp` | `the lamp` is not a person, so it has no lines to hold back. `interrupts` takes the name of a person. |
| 5 | A second `interrupts Alice` | `William` already has an `interrupts Alice` line, at line 41. Keep one. To cover two cases, join them with `or` after `while`. |
| 6 | `interrupts Alice and Cara` | `interrupts` takes one person. Write a line for each: `interrupts Alice`, then `interrupts Cara`. |
| 7 | `interrupts everyone` (also `everybody`, `anyone`, `anybody`, `all`) | `interrupts` takes the name of one person, not `everyone`. Write a line for each person `William` interrupts. |
| 8 | `interrupts Alice when met` | `interrupts` takes `while`, not `when`: `interrupts Alice while met`. |
| 9 | `interrupts` alone, or words left over | Expected `interrupts <person>`, with `while <condition>` after it if it applies only some of the time. |
| 10 | `interrupts Alice:` with nothing under it, or something other than one phrase | Expected one line under `interrupts Alice:`, `phrase <key>`, which is what `William` says to cut in. To cut in with no words, leave off the `:`. |

## The list under `say`

| # | The author writes | Message |
|---|---|---|
| 11 | `say alice-speaks to the player when met` | A `say` step on one line takes no `when`. Write a list: `say to the player:`, and under it `phrase alice-speaks when met`. |
| 12 | `say to the player`, with no `:` and no phrase | Expected `say <phrase> to the player`, or `say to the player:` with a list of phrases under it. |
| 13 | `say to the player:` with nothing under it | This `say` has no phrases. Add at least one line under it: `phrase <key>`, with `when <condition>` after it if it is for one case. |
| 14 | Any other line in the list | A `say` list holds `phrase <key>` and `hold their tongue` lines, each with `when <condition>` after it if it is for one case. This line is neither: `change Alice to frightened`. |
| 15 | Two entries with no `when` | This list already has an entry with no `when`: `alice-speaks`, at line 65. Give `alice-shrugs` a `when`, or remove one of them. |
| 16 | An entry after the one with no `when` | `alice-speaks` has no `when`, so it must be the last entry. Move it below `alice-tries-again`. |
| 17 | Two conditions that can both hold | `alice-answers` (line 63) and `alice-tries-again` can apply at the same time, but only one of them can be said. Change one `when` so that only one of them can be true, for example with `not`. |

In 15 to 17, a `hold their tongue` entry is named by those words. All three use the code topic rows already use, `analysis.phrase-overlap`; the messages topic rows print do not change.

The message for `hold their tongue` in the wrong place changes, because it now has a second place:

- Today: `hold their tongue` belongs to initiative rows only — it suppresses the seizure an initiative row would otherwise force.
- New (18): `hold their tongue` can be used only in a `define initiative` row or in a list under `say`.

## `is interrupted` and `is asked`

| # | The author writes | Message |
|---|---|---|
| 19 | `the lamp is interrupted` | `the lamp` is not a person, so it is never interrupted. |
| 20 | `Alice is asked` where no line can be held | `is asked` can be used only where a character's line is chosen: in a list under `say`, or on a `phrase` line of a `define initiative` row or of a conversation's `beat:` or `conclusion:`. |
| 21 | `William is asked` in Alice's list | `is asked` can be used only about the character who is speaking, and here that is `Alice`. |

## Priority words

| # | The author writes | Message |
|---|---|---|
| 22 | `on taking, urgent:` | `urgent` is not a priority. The priorities are `critical`, `high`, `medium` and `low`. A condition here starts with `when`. |
| 23 | `on taking, when met, critical:` | The priority goes before `when`: `on taking, critical, when met:`. |
| 24 | `on taking, critical:` on a row with no `phrase` line in it (at first only `hold their tongue`; David, 2026-12-25: "a") | This row says nothing, so a priority has no effect on it. Remove `critical`. |
| 25 | `define conversation … for William, urgent` | `urgent` is not a strength or a priority. The strengths are `passive`, `assertive` and `blocking`. The priorities are `critical`, `high`, `medium` and `low`. |
| 26 | `define conversation … for William, high, blocking` | The strength goes before the priority: `blocking, high`. |
| 27 | `define conversation … for William, blocking, urgent` | `urgent` is not a priority. The priorities are `critical`, `high`, `medium` and `low`. |

Today a mistake in a row's head gives three errors, because the row's body is then read as more rows. With 22 and 23 the body is skipped, so the author sees one.

## Four checks ADR-421 does not name

Messages 8, 10, 12 to 14, 18, 21 and 23 also go beyond the ADR's list, but only word a mistake that would be an error anyway. These four are different: without them the story compiles.

- **A. `interrupts` in the block of something that is not a person.** Message: `interrupts` is for a person, and `the Hall` is a room.
- **B. `interrupts` in the block of the only playable character.** The player never interrupts, so the line would do nothing. Message: `the detective` is the only playable character, and the player never interrupts anyone. Remove this line.
- **C. `the player is interrupted`, or the same about the only playable character.** It would never be true. Message: The player is never interrupted, so this is never true.
- **D. The overlap check on the `phrase` lines of a `define initiative` row and of a conversation's `conclusion:`.** Topic rows, exchanges and beats have it today; these two do not, and say the first phrase that applies. The ADR says a held reaction chooses "in the same way" as a `say` list. With the check, a row or a conclusion whose phrases can both apply becomes an error. The compile census would show whether any story has one.

## Added while building

Session 8bec5d, 2026-12-25. These were not in the list David approved. The first was named to him the same day, before he said to continue. **David approved all four on 2026-12-25** (session e8a778).

| The author writes | Message |
|---|---|
| `interrupts Alice` with a line under it and no `:`, or a `phrase` line after a blank line | Expected `:` at the end of this line, because there is a line under it: `interrupts Alice:`. |
| `on taking, when met, urgent:` | `urgent` is not a priority. The priorities are `critical`, `high`, `medium` and `low`. |
| `define conversation … for William,` with nothing after the comma | Expected a strength or a priority after the comma. The strengths are `passive`, `assertive` and `blocking`. The priorities are `critical`, `high`, `medium` and `low`. |
| `define conversation … for William, blocking,` with nothing after it | Expected a priority after the comma. The priorities are `critical`, `high`, `medium` and `low`. |

Any mistake in a row's head after the occasion is now one error, and the row's body is still read as its own.

Two more are for a compiled story that the compiler did not make: an `interrupts` line that names no other person, and an `initiative` row with no id of its own. An author never sees them.
