# When a condition is read

Written by `node docs/work/chord-elegance/tools/matrix.mjs --set conditions`. Do not edit the tables by hand.

A condition was put in every place one may be written, and what it asks about was changed at four moments: by the act the place answers, by a line above or below it in the same body, and on another turn. Each was played at seed 42 with the condition and with its opposite. The templates are in [`../matrix/conditions.txt`](../matrix/conditions.txt). 59 places, 4 moments, 142 pairs tried: 43 each time, 25 before that line, 24 after the act, 19 after that line, 9 before the act, 9 when it is reached, 7 refused, 5 not read: as if true, 1 until it holds, then not again. 94 do not apply. 14 are not what the words say. 0 with no outcome.

A cell in **bold** is not what the words say. **—** means that the pair does not apply.

## The table

| Where the condition is | Changed by the act itself | Changed by a line above | Changed by a line below | Changed on another turn |
|---|---|---|---|---|
| `phrase … when`, in an `on` clause | **after the act** | after that line | before that line | each time |
| `change … when`, in an `on` clause | **after the act** | after that line | before that line | each time |
| `phrase … when`, in an `after` clause | after the act | after that line | before that line | each time |
| `change … when`, in an `after` clause | after the act | after that line | before that line | each time |
| `phrase … when`, in a trait's `on` clause | **after the act** | after that line | before that line | each time |
| `phrase … when`, in a trait's `after` clause | after the act | after that line | before that line | each time |
| `phrase … when`, inside `each` | after the act | after that line | **after that line** | each time |
| `phrase … when`, in `on every turn` | after the act | after that line | before that line | each time |
| `phrase … when`, in a story action's body | — | after that line | before that line | each time |
| `change … when`, in a story action's body | — | after that line | before that line | each time |
| `phrase … when`, in a topic row | — | after that line | before that line | each time |
| a named condition, asked in an `on` clause | **after the act** | after that line | before that line | each time |
| a named condition, asked in an `after` clause | after the act | after that line | before that line | each time |
| an arm of `select on`, in an `on` clause | — | after that line | before that line | each time |
| an arm of `select on`, in an `after` clause | — | after that line | before that line | each time |
| `refuse when`, in an `on` clause | before the act | refused | before that line | each time |
| `must`, in an `on` clause | — | refused | before that line | each time |
| `must`, of what the act itself changes | before the act | — | — | — |
| `refuse when`, in a story action | — | — | before that line | each time |
| `must`, in a story action | — | — | before that line | each time |
| `while` on an `on` head | before the act | — | before that line | each time |
| `while` on an `after` head | **before the act** | — | before that line | each time |
| `while` on a trait's `after` head | **before the act** | — | before that line | each time |
| `while` on a thing's `on every turn` | after the act | — | before that line | each time |
| `while` on the story's `on every turn` | after the act | — | before that line | each time |
| `while` on a room's `after the player entering` | after the act | — | before that line | each time |
| `phrase … when`, in a room's `after the player entering` | after the act | after that line | before that line | each time |
| `while` on an exit | before the act | — | — | each time |
| `is blocked while` | before the act | — | — | each time |
| `while` in a passage | before the act | — | — | each time |
| `blocked while` in a passage | before the act | — | — | each time |
| `dark while`, on entering the room | after the act | — | — | each time |
| a trait word with `while` | refused | — | — | refused |
| a story trait with `while` | refused | — | — | refused |
| a story trait with `while`, whose only clause is `on every turn` | after the act | — | — | each time |
| `phrase detail while`, in a room's description | after the act | — | — | each time |
| `phrase detail while`, on a thing | — | — | — | each time |
| `room name while` | after the act | — | — | each time |
| `define phrase … while` | **not read: as if true** | **not read: as if true** | **not read: as if true** | **not read: as if true** |
| `define phrase … while`, as a marker in a description | — | — | — | each time |
| `define phrasebook … while` | after the act | after that line | **after that line** | each time |
| `define action … while` | — | — | — | each time |
| `when <timer> expires while` | after the act | — | — | each time |
| `when <thing> moves while` | after the act | — | — | each time |
| a machine that waits for a condition | after the act | — | — | when it is reached |
| a machine that waits for a condition with `not` in front | — | — | — | refused |
| `while` on what moves a machine | after the act | — | — | each time |
| a row of a `position` block | after the act | — | — | each time |
| a row of `define manner` | — | — | — | each time |
| a row of `define initiative` | — | — | — | when it is reached |
| a conversation's `opens when` | — | — | — | when it is reached |
| `opens when`, beside `about`, when the player asks | — | — | — | **not read: as if true** |
| a conversation's `beat, when` | — | — | — | when it is reached |
| a goal's `active when` | — | — | — | **until it holds, then not again** |
| a goal's `wait for` | — | — | — | when it is reached |
| `when` in a goal's list of things to say | — | — | — | when it is reached |
| `interrupts … while` | — | — | — | when it is reached |
| a sequence step's `when … becomes` | — | — | — | when it is reached |
| a chapter's `begins when … becomes` | — | — | — | when it is reached |

## What is not as the words say, by cause

"Met by" names the confirmed failure and the friction entries that met it. **New** means that no story met it.

| Cause | What happens | Cells | Met by |
|---|---|---|---|
| `on-body-late` | A `when` in the body of an `on` clause is asked after the act, though the clause is said to run before it. | 4 | K49, e041-F12 |
| `after-head-early` | A `while` on a thing's `after` head is asked before the act, though the clause runs after it. | 2 | K33, e005-F1, e012-F35, e021-F3 |
| `each-late` | Inside `each`, a phrase's `when` is asked after every change the loop makes. | 1 | K52, e026-F11, e040-F2 |
| `gate-ignored` | A `while` on `define phrase` is not read when a statement speaks the phrase. It is read when a description holds the phrase as a marker. | 4 | K31, e005-F32, e008-F33, e020-F10 |
| `book-late` | The book is chosen when the turn is printed, so a change made after the phrase picks its words. | 1 | e004-F2 |
| `about-opens` | Asking about the conversation's topic opens it, whatever `opens when` says. | 1 | K22, e008-F6, e011-F33, e014-F5, e019-F2 |
| `goal-runs-on` | Once a goal has begun, its `active when` is not asked again. | 1 | K15, e023-F46, e039-F36 |

## Every such cell

| Where the condition is | Tried with | Outcome | What was seen | Cause |
|---|---|---|---|---|
| `on-phrase` | Changed by the act itself | after the act | read as true | `on-body-late` |
| `on-change` | Changed by the act itself | after the act | read as true | `on-body-late` |
| `trait-on-phrase` | Changed by the act itself | after the act | read as true | `on-body-late` |
| `each-phrase` | Changed by a line below | after that line | read as true | `each-late` |
| `named-on` | Changed by the act itself | after the act | read as true | `on-body-late` |
| `while-after` | Changed by the act itself | before the act | read as false | `after-head-early` |
| `while-trait-after` | Changed by the act itself | before the act | read as false | `after-head-early` |
| `define-phrase-while` | Changed by the act itself | not read: as if true | read as as if true | `gate-ignored` |
| `define-phrase-while` | Changed by a line above | not read: as if true | read as as if true | `gate-ignored` |
| `define-phrase-while` | Changed by a line below | not read: as if true | read as as if true | `gate-ignored` |
| `define-phrase-while` | Changed on another turn | not read: as if true | read as as if true, as if true, as if true | `gate-ignored` |
| `phrasebook-while` | Changed by a line below | after that line | read as true | `book-late` |
| `opens-when-about` | Changed on another turn | not read: as if true | read as as if true, as if true | `about-opens` |
| `goal-active` | Changed on another turn | until it holds, then not again | read as false, as if true, as if true | `goal-runs-on` |

## What the compiler refuses

| Where the condition is | Tried with | Codes |
|---|---|---|
| `refuse-when-on` | Changed by a line above | `analysis.refusal-after-mutation` |
| `must-on` | Changed by a line above | `analysis.refusal-after-mutation` |
| `trait-while` | Changed by the act itself; Changed on another turn | `analysis.conditional-composition-unsupported` |
| `own-trait-while` | Changed by the act itself; Changed on another turn | `analysis.conditional-composition-unsupported` |
| `machine-not` | Changed on another turn | `analysis.unknown-entity` |

<!-- written by hand below -->

## The rules this shows

Read from the table on 2026-12-29. A condition asked about something that changed on an earlier turn is right almost everywhere: 52 of the 55 places that were accepted read it afresh, and the other three are in rules 5 and 6. The trouble is what the act itself changes.

1. **The body of an `on` clause runs after the act, all but its refusals.** `refuse when` and `must` are asked before the act. A `when` on a `phrase` or a `change` in the same body is asked after it (K49). So inside one `on` clause, "the player has the hat" is false on the refusal line and true on the next.
2. **On a thing, `while` on the head is asked before the act, for `on` and for `after` alike.** An `after` clause therefore has two answers to one question: `while` on its head reads the world as it was (K33), and `when` in its body reads the world as it is.
3. **On a room, it is the other way.** `after the player entering while …` is asked after the player has arrived. So `while` on an `after` head means one thing in a thing's block and another in a room's. No story had met this.
4. **A line sees what the lines above it did, and not what the lines below it do.** This held in every body tried, with two exceptions. Inside `each`, a phrase's `when` waits for all the loop's changes (K52). A phrasebook's words are chosen when the turn is printed.
5. **Two gates do not hold.** `while` on a `define phrase` is not read when a statement speaks the phrase (K31), though it is read when a description holds it as a marker. `opens when` on a conversation is passed by when the player asks about its topic (K22).
6. **A goal's `active when` is asked until the goal begins, and then not again** (K15).
7. **An exit is asked before the player goes, and a room is asked after.** `while` on an exit, `is blocked while` and both lines of a passage read the world before the move. `dark while`, `room name while` and `phrase detail while` read it after. That is what their words say.
8. **`while` after a trait word is refused for nearly every trait.** It is taken for `dark` on a room and for a story trait whose only clauses are `on every turn`.
9. **A machine cannot wait for a condition that opens with `not`.** `when not the coin is dull: busy` is read as a verb and a name, and the compiler says there is no entity named `coin is dull`.
10. **A refusal may not stand below a change** (`analysis.refusal-after-mutation`), which agrees with rule 1.

## What the guide says instead

- On rule 1: `website/src/app/chord/guide/behavior/on-and-after/content.mdx:3` reads ``on` runs before the action commits and may stop it`. Only its refusals do.
- On rule 2: `website/src/app/chord/guide/behavior/while-once-before-after/content.mdx:2` reads `each time the clause would fire`, which does not say that an `after` clause's gate is read before the act it reacts to.
- On rule 5: `website/src/app/chord/guide/characters-and-conversation/conversation-threads/content.mdx:8` reads `gates it from starting at all`. Of a phrase's gate, `website/src/app/chord/guide/vocabulary/define-phrase/content.mdx:58` reads `gate decides whether` and `website/src/app/chord/guide/vocabulary/define-phrase/content.mdx:59` reads `the fragment appears at all, live at render time.`.
- On rule 8: `website/src/app/chord/guide/world/kinds-traits-and-settings/content.mdx:200` reads `A trait can be conditional: `while` puts it under the control of a`, with no limit given.
- On rule 9: `website/src/app/chord/guide/flow/state-machines/content.mdx:47` reads `or any condition. `while` guards it.`

## What this answers

Two words, `when` and `while`, both mean "if this is so". Which of them is written does not tell the moment. The moment comes from the word, the kind of block and the kind of statement together, and an author has to know all three.

## What was not tried

- `during <chapter>`, which the grammar calls another way to write `while during <chapter>`.
- `while` on `use phrasebook`, which needs a phrasebook from a package. A book of the story's own was tried.
- `while <state>` on a `temperament` line. It takes a state word and not a condition, and what it changes shows only when a person's principles pull against each other. It belongs to Phase 18.
- The conditions of a `claims` block, which are asked by the testing tool and not in play.
- An `initiative` row was tried with `on silence` only. Its other heads take a condition in the same place.
- `on` clauses were tried where the platform allows the act. Where it refuses the act itself, `e042-F27` found that the clause never runs.
