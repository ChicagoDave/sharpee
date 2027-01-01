# Clauses and statements

How a story reacts to what happens. Written in Phase 11, 2026-12-29, for Chord 4.5.0, under David's rule that every feature stays and only the syntax is trimmed (R10). "What it does in play" is quoted from four probes under [`../probes/`](../probes/) or taken from the five tables under [`../rules/`](../rules/).

## In short

The area has 27 forms. 24 are kept, and 3 change by David's rulings (R15, R16, R25). No feature is dropped, and no new word is proposed.

**What works.**
- `after`, `while`, `once`, a list of acts, a person's own bare head, `each` over a named condition, `every turn`, ordinals and `select cycling`. 24 entries say that they read as meant.
- Every statement does what its page says when it stands in a clause the player's own command set off.

**What an author writes more than once.**
- One answer to SHOW and GIVE that also names the other thing. Seven stories wrote the clause twice.
- A trait for one thing, so that it can answer the story's own verb. 23 stories.

**What does not work.**
- `anything as the taker` compiles and does not load. It was never built past the compiler.
- A clause on an act the thing cannot take compiles and can never answer: opening what does not open, entering what cannot be entered, taking scenery, waking a person, talking to a raven.
- In the body of an `on` clause, a `when` reads the world after the act (K49), and changes stay when the platform then refuses it.
- A refusal of any gift beats the clause that names the right one.
- A person who walks in and speaks in their own clause is not heard (K54).

**What is missing.**
- A word in the body for the other thing: what was given, and to whom. ADR-372 D2 decided against one, since the head names it, so this is noted and not proposed.
- Several statements under one condition, which 26 stories logged. The first survey proposed a block form of `when`. It would be a new form, so under R10 it is recorded here and not proposed.
- A name for a group of statements used in two places (`e022-F40`, `e033-F44`, `e037-F13`).
- An arm for the rest in `select on`, and arms for numbers.
- A choice by chance that does not repeat the last one (`e011-F17`, `e014-F18`).

## The two trims, before and after

Before, in Chord 4.5.0. Both compile.

```chord
create Rook
  a person, proper
  in the Yard

  Rook.

  on the player showing the coin
    phrase rook-looks
  end on

  on the player giving the coin
    phrase rook-looks
  end on

define trait testable-relay
  on the player testing
    phrase relay-hums
  end on
end trait

create the relay
  a thing, singular, testable-relay
  in the Yard

  A relay.
```

After, as David ruled (R15, R16, R25, R27). Not built.

```chord
create Rook
  a person
  in the Yard

  Rook.

  on the player showing or giving the coin to Rook
    phrase rook-looks
  end on

create a relay
  a thing
  in the Yard

  A relay.

  on the player testing
    phrase relay-hums
  end on
```

## The forms

### `on-clause` — A clause that answers
- What it is for: to have a thing or a person answer when somebody does something to it.
- What the guide promises: `website/src/app/chord/guide/behavior/on-and-after/content.mdx:3` reads `` one moment: `on` runs before the action commits and may stop it; `after` ``
- What it does in play: its refusals run before the act, and the rest of its body after it (`rules/conditions.md`, K49). Its phrase stands in place of the platform's line: `probes/cl-heads` prints `It is cold.` for TOUCH and PUSH alike. Where the platform itself refuses the act, the clause's words are lost and its changes stay (`e044-F7`).
- Where it is used: 43 corpus stories, 1081 lines; 22 repository stories, 858 lines.
- Friction: e001-F4 (wrong-silently), e001-F35 (wrong-silently), e002-F17 (wrong-silently), e008-F23 (said-awkwardly), e010-F3 (wrong-silently), e012-F2 (wrong-silently), e014-F9 (wrong-silently), e014-F12 (wrong-silently), e016-F6 (wrong-silently), e017-F15 (wrong-silently), e018-F45 (wrong-silently), e019-F8 (diagnostic-misled), e019-F40 (two-ways), e020-F40 (wrong-silently), e021-F28 (wrong-silently), e024-F23 (diagnostic-misled), e024-F36 (wrong-silently), e026-F28 (wrong-silently), e037-F1 (wrong-silently), e037-F3 (diagnostic-misled), e038-F1 (wrong-silently), e039-F1 (wrong-silently), e041-F12 (wrong-silently), e042-F11 (wrong-silently), e042-F27 (wrong-silently), e042-F42 (wrong-silently), e044-F7 (wrong-silently)
- What else says the same: `after-clause`, for what is said once the thing is done.
- Verdict: reword. David ruled on 2026-12-29 (R16): a thing answers the story's own verb in its own block, as it answers a platform verb. Today that is refused (`analysis.story-action-on-clause`), and the author writes a trait for one thing. 23 stories logged it. ADR-394 D9 decided it (David, 2026-11-11, "A"), because a story action runs no thing's own `on` clause. Left to mend: a clause on an act the thing cannot take compiles and can never answer (nine entries), and the guide's sentence is true only of refusals.
- Ledger rows: L88, L118.

### `after-clause` — A clause that reacts
- What it is for: to have something happen because a thing was done.
- What the guide promises: `website/src/app/chord/guide/behavior/on-and-after/content.mdx:4` reads `runs once it has happened and reacts.`
- What it does in play: `probes/cl-heads` prints `The bell rings.` It is said below the platform's own line.
- Where it is used: 43 corpus stories, 462 lines; 14 repository stories, 232 lines.
- Friction: e002-F45 (platform-defect), e003-F27 (diagnostic-misled), e008-F37 (wrong-silently), e013-F30 (read-well), e017-F45 (two-ways), e020-F5 (wrong-silently), e020-F28 (read-well), e023-F11 (wrong-silently), e026-F6 (diagnostic-misled), e042-F11 (wrong-silently)
- What else says the same: `on-clause` with a phrase and no refusal, which replaces the platform's line where this adds to it.
- Verdict: keep. Eight entries, here and among those that name no form, ask which of the two to write, and the guide does not say that one replaces and the other adds.
- Ledger rows: L89, L118, L119.

### `clause-actor` — Who acts, in a clause head
- What it is for: to say who acts.
- What the guide promises: `website/src/app/chord/guide/behavior/on-and-after/content.mdx:31` reads `` A clause head is *actor, then verb*: `on the player opening`. The block it ``
- What it does in play: a bare head in a person's block is their own act: `probes/cl-heads` prints `Rook helps himself.`
- Where it is used: 43 corpus stories, 1463 lines; 23 repository stories, 1063 lines.
- Friction: e011-F41 (said-awkwardly), e014-F17 (wrong-silently), e017-F29 (read-well), e022-F21 (read-well), e031-F29 (read-well)
- What else says the same: nothing.
- Verdict: keep. It reads well in three entries.
- Ledger rows: L92.

### `verb-list` — Several acts in one clause
- What it is for: to give one answer to several acts.
- What the guide promises: `website/src/app/chord/guide/behavior/on-and-after/content.mdx:91` reads `commas. The head means one clause per action, each with the same actor,`
- What it does in play: `probes/cl-heads` prints `It is cold.` for both.
- Where it is used: 31 corpus stories, 102 lines; 2 repository stories, 3 lines.
- Friction: e004-F22 (said-awkwardly), e017-F29 (read-well), e024-F24 (said-awkwardly), e029-F39 (two-ways), e032-F18 (said-awkwardly), e034-F23 (said-awkwardly), e035-F23 (said-awkwardly), e038-F12 (said-awkwardly), e039-F10 (said-awkwardly), e039-F32 (diagnostic-misled)
- What else says the same: two clauses with one body.
- Verdict: reword. David ruled on 2026-12-29 (R15): a list of acts may also name the other thing, and (R27) it is written with `or` before the last, `on the player showing or giving the coin to Rook`. Today it is refused (`parse.head-gerund`) and the message offers `showing, giving, the, coin`. Seven stories met it and wrote the clause twice. ADR-368 made the list and ADR-372 the other noun, each for a head of its own, and ADR-372 refused the two together.
- Ledger rows: L93.

### `counterpart` — The other noun in a clause head
- What it is for: to name the other thing in a command.
- What the guide promises: `website/src/app/chord/guide/behavior/on-and-after/content.mdx:169` reads `Throwing, giving, showing, putting, inserting, tying and asking for a`
- What it does in play: `probes/cl-heads` prints `Rook looks at the coin.` for SHOW COIN TO ROOK. A clause that refuses any gift wins over the one that names the coin: `probes/cl-heads` prints `Rook shakes his head.`
- Where it is used: 42 corpus stories, 256 lines; 2 repository stories, 5 lines.
- Friction: e001-F6 (wrong-silently), e002-F16 (said-awkwardly), e004-F22 (said-awkwardly), e005-F44 (wrong-silently), e006-F39 (diagnostic-misled), e007-F33 (wrong-silently), e008-F37 (wrong-silently), e009-F21 (said-awkwardly), e010-F37 (diagnostic-misled), e011-F15 (diagnostic-misled), e012-F26 (said-awkwardly), e012-F43 (two-ways), e013-F9 (wrong-silently), e014-F16 (platform-defect), e017-F27 (wrong-silently), e018-F14 (wrong-silently), e021-F4 (wrong-silently), e021-F7 (said-awkwardly), e022-F17 (diagnostic-misled), e025-F37 (diagnostic-misled), e027-F3 (diagnostic-misled), e028-F8 (diagnostic-misled), e031-F31 (cannot-be-said), e034-F15 (said-awkwardly), e034-F23 (said-awkwardly), e034-F32 (diagnostic-misled), e034-F35 (said-awkwardly), e035-F23 (said-awkwardly), e038-F12 (said-awkwardly), e039-F32 (diagnostic-misled), e039-F39 (two-ways), e040-F8 (cannot-be-said)
- What else says the same: nothing.
- Verdict: reword. David ruled on 2026-12-29 (R25): the clause is written as the player types it, `after the player putting the brass cog in the orrery`. R12 already lets a name stand here with no article, which most of the nine entries about a misleading message come from. Left to mend: the general refusal beats the named one, and a trait does not read the name (K5). Missing: a word in the body for the other thing (six entries).
- Ledger rows: L94, L187.

### `role-tail` — Answering in another role
- What it is for: to have a trait answer for the one who acts, or for the tool.
- What the guide promises: the page shows the old spelling, `on taking anything as the taker`, which no longer compiles; `website/src/app/chord/guide/behavior/what-a-clause-can-bind/content.mdx:6` reads `The second form listens to a verb aimed at anything, and names the role`
- What it does in play: it compiles and the story does not load: `probes/cl-role` prints `are not wired yet`
- Where it is used: 0 corpus stories, 0 lines; 0 repository stories, 0 lines.
- Friction: e030-F10 (said-awkwardly), e037-F12 (said-awkwardly)
- What else says the same: a clause on the person given to, which works for `giving` and is on no page.
- Verdict: keep. It has never been built past the compiler, so no story can use it, and none does. It goes to David as a fault for Phase 20, not as a cut.
- Ledger rows: L95.

### `every-turn` — Something every turn
- What it is for: to have something happen each turn.
- What the guide promises: `website/src/app/chord/guide/behavior/what-a-clause-can-bind/content.mdx:9` reads `` garden. The third form, `every turn`, ticks with the clock rather than ``
- What it does in play: it runs wherever its owner is. A phrase after the owner has moved to the player is lost (K54).
- Where it is used: 42 corpus stories, 228 lines; 12 repository stories, 68 lines.
- Friction: e001-F21 (wrong-silently), e002-F35 (read-well), e003-F41 (wrong-silently), e006-F9 (wrong-silently), e011-F29 (read-well), e012-F5 (said-awkwardly), e012-F6 (wrong-silently), e013-F29 (read-well), e015-F14 (wrong-silently), e015-F44 (wrong-silently), e020-F5 (wrong-silently), e023-F29 (said-awkwardly), e027-F1 (wrong-silently), e029-F25 (wrong-silently), e031-F2 (read-well), e036-F27 (wrong-silently), e037-F19 (read-well), e040-F26 (read-well)
- What else says the same: `story-every-turn`, `define sequence`.
- Verdict: keep. Six entries read well. Left to mend: the lost phrase, which ten stories met, and the order the clauses run in, which no page gives.
- Ledger rows: L96.

### `story-every-turn` — Something every turn, in the story header
- What it is for: to have something happen each turn that belongs to no one thing.
- What the guide promises: the page on the header lists it by example.
- What it does in play: `probes/cl-heads` prints `The last of the bell dies away.`
- Where it is used: 31 corpus stories, 87 lines; 7 repository stories, 12 lines.
- Friction: none that names it.
- What else says the same: `every-turn`, in a thing's block.
- Verdict: keep. It is the same line in the block that owns it.
- Ledger rows: L96.

### `clause-while` — A condition on a clause
- What it is for: to have a clause answer only when something is so.
- What the guide promises: `website/src/app/chord/guide/behavior/while-once-before-after/content.mdx:2` reads `each time the clause would fire. After the gate, comma modifiers may`
- What it does in play: `probes/cl-heads` prints `The coin is warm in your hand.` When it is read depends on the clause (`rules/conditions.md`).
- Where it is used: 42 corpus stories, 250 lines; 12 repository stories, 195 lines.
- Friction: e002-F35 (read-well), e013-F29 (read-well), e013-F30 (read-well), e037-F19 (read-well), e040-F26 (read-well)
- What else says the same: `when` on each line of the body.
- Verdict: keep. All five entries read well.
- Ledger rows: L97.

### `clause-once` — Once only
- What it is for: to have a clause answer once in a story.
- What the guide promises: `website/src/app/chord/guide/behavior/while-once-before-after/content.mdx:3` reads `` follow. `, once` limits the clause to a single firing for the whole ``
- What it does in play: TOUCH BELL a second time gets only the platform's line.
- Where it is used: 17 corpus stories, 44 lines; 10 repository stories, 39 lines.
- Friction: e011-F5 (wrong-silently), e011-F39 (two-ways)
- What else says the same: `first time` around the whole body.
- Verdict: keep. It says in one word what the block says in two lines. On a line of its own, where it does nothing, it is accepted (`e011-F5`).
- Ledger rows: L98.

### `clause-order` — Order between traits
- What it is for: to say which of two traits answers first.
- What the guide promises: `website/src/app/chord/guide/behavior/while-once-before-after/content.mdx:6` reads `` `, before <trait>` and `, after <trait>` order clauses when several ``
- What it does in play: `probes/cl-heads` prints `The lever creaks.` comes first as asked, and the other trait's phrase is lost (K50).
- Where it is used: 3 corpus stories, 4 lines; 1 repository stories, 3 lines.
- Friction: e015-F44 (wrong-silently), e023-F29 (said-awkwardly), e029-F25 (wrong-silently), e038-F1 (wrong-silently)
- What else says the same: nothing.
- Verdict: keep. Left to mend: K50, and that it is accepted on the story's own verb and then does not load.
- Ledger rows: L99.

### `phrase-statement` — Saying a phrase
- What it is for: to say something.
- What the guide promises: `website/src/app/chord/guide/behavior/the-statements/content.mdx:19` reads `` - **`phrase <key>`** speaks the named text. ``
- What it does in play: `probes/cl-statements` prints `The dial reads 4.`
- Where it is used: 43 corpus stories, 4330 lines; 25 repository stories, 1121 lines.
- Friction: e001-F35 (wrong-silently), e003-F41 (wrong-silently), e012-F6 (wrong-silently), e014-F12 (wrong-silently), e014-F17 (wrong-silently), e015-F14 (wrong-silently), e016-F37 (two-ways), e019-F40 (two-ways), e020-F5 (wrong-silently), e021-F28 (wrong-silently), e023-F11 (wrong-silently), e024-F36 (wrong-silently), e024-F38 (two-ways), e027-F1 (wrong-silently), e029-F36 (wrong-silently), e031-F20 (wrong-silently), e033-F29 (wrong-silently), e037-F39 (two-ways), e040-F2 (wrong-silently), e040-F10 (wrong-silently)
- What else says the same: nothing.
- Verdict: keep. It is on 4,330 lines. Where its words are lost is in `rules/statements-by-body.md`.
- Ledger rows: L165, L168.

### `emit` — Raising an event
- What it is for: to tell a machine, or the page, that something has happened.
- What the guide promises: `website/src/app/chord/guide/behavior/the-statements/content.mdx:36` reads `` - **`emit <word>`** raises a story event other clauses and the platform ``
- What it does in play: `probes/cl-statements` prints `The box wakes.`
- Where it is used: 6 corpus stories, 16 lines; 4 repository stories, 10 lines.
- Friction: none that names it.
- What else says the same: nothing.
- Verdict: keep.
- Ledger rows: L117.

### `set` — Setting a value
- What it is for: to put a value in a trait's field, or in a counter.
- What the guide promises: `website/src/app/chord/guide/behavior/the-statements/content.mdx:38` reads `` - **`set <thing> to <value>`** writes a trait data field, like ``
- What it does in play: `probes/cl-statements` prints `The dial reads 4.`
- Where it is used: 25 corpus stories, 81 lines; 2 repository stories, 3 lines.
- Friction: none that names it.
- What else says the same: `raise` and `lower`, for a counter.
- Verdict: keep. What it takes is in `rules/values.md`.
- Ledger rows: L113.

### `change-state` — Changing a state
- What it is for: to move a thing or the story to another of its states.
- What the guide promises: `website/src/app/chord/guide/behavior/the-statements/content.mdx:40` reads `` - **`change <name> to <state>`** moves an owner along its declared ``
- What it does in play: `probes/cl-choosing` prints `Red goes to green.` and the next pull finds it green.
- Where it is used: 43 corpus stories, 1064 lines; 15 repository stories, 260 lines.
- Friction: none that names it.
- What else says the same: nothing.
- Verdict: keep.
- Ledger rows: L112.

### `move` — Moving a thing
- What it is for: to put a thing or a person somewhere.
- What the guide promises: `website/src/app/chord/guide/behavior/the-statements/content.mdx:43` reads `` - **`move <name> to <place>`** relocates an entity. It *puts* — nothing ``
- What it does in play: `probes/cl-choosing` prints `The cup falls.` A thing moved into a closed container stays where it was (K41).
- Where it is used: 43 corpus stories, 448 lines; 11 repository stories, 317 lines.
- Friction: e012-F6 (wrong-silently), e015-F14 (wrong-silently), e015-F45 (wrong-silently), e020-F5 (wrong-silently), e022-F14 (wrong-silently), e031-F19 (platform-defect)
- What else says the same: the acting statement, which has a person go there and can be refused.
- Verdict: keep.
- Ledger rows: L109, L110.

### `make-wear` — Dressing someone
- What it is for: to dress or undress somebody.
- What the guide promises: `website/src/app/chord/guide/behavior/the-statements/content.mdx:60` reads `` - **`make <name> wear <garment>`** and **`make <name> take off ``
- What it does in play: `probes/cl-statements` prints `a cap (worn)` The cap was in another room.
- Where it is used: 0 corpus stories, 0 lines; 2 repository stories, 2 lines.
- Friction: none that names it.
- What else says the same: nothing.
- Verdict: keep. No corpus story uses it, so it is a gap for Phase 21.
- Ledger rows: L114.

### `acting` — Having a person act
- What it is for: to have a person do something as the player would.
- What the guide promises: `website/src/app/chord/guide/behavior/the-statements/content.mdx:92` reads `` - **`<character> <verb> [<object>] [<preposition> <object>]`** — the ``
- What it does in play: `probes/cl-statements` prints `In Rook you see a scarf and a coin.` The act is told as if the player had done it: `probes/cl-statements` prints `Taken.`
- Where it is used: 12 corpus stories, 67 lines; 2 repository stories, 11 lines.
- Friction: e006-F23 (wrong-silently), e013-F20 (said-awkwardly), e014-F16 (platform-defect), e040-F23 (read-well)
- What else says the same: `move`, which puts and does not do.
- Verdict: keep. The guide draws the line well. Left to mend: how it is told, which issue 779 has.
- Ledger rows: L116.

### `remove` — Taking a thing out of the game
- What it is for: to take a thing out of the story.
- What the guide promises: `website/src/app/chord/guide/behavior/the-statements/content.mdx:126` reads `` - **`remove <name>`** takes an entity out of play, permanently: there ``
- What it does in play: the moth is gone from the list on the next LOOK.
- Where it is used: 13 corpus stories, 27 lines; 2 repository stories, 10 lines.
- Friction: none that names it.
- What else says the same: `move … offstage`, which can be undone.
- Verdict: keep.
- Ledger rows: L111.

### `timer-verbs` — Starting and stopping
- What it is for: to start, stop and restart a timer or a vehicle.
- What the guide promises: `website/src/app/chord/guide/flow/timers/content.mdx:48` reads `start search        ## begins; first named state next turn`
- What it does in play: `probes/cl-statements` prints `A bell rings below.` two turns after `start warning`.
- Where it is used: 23 corpus stories, 110 lines; 5 repository stories, 90 lines.
- Friction: none that names it.
- What else says the same: nothing.
- Verdict: keep. Phase 13 has the timer itself.
- Ledger rows: L82, L139.

### `select-on` — Choosing by a value
- What it is for: to do one thing for each value something may have.
- What the guide promises: `website/src/app/chord/guide/flow/select-on-a-value/content.mdx:1` reads `` `select on <value>` dispatches to the arm whose `when` matches the ``
- What it does in play: `probes/cl-choosing` prints `Green goes to blue.` With no arm for blue, the third pull says nothing.
- Where it is used: 22 corpus stories, 45 lines; 8 repository stories, 12 lines.
- Friction: e003-F6 (wrong-silently), e004-F11 (cannot-be-said), e004-F34 (wrong-silently), e005-F35 (two-ways), e008-F17 (diagnostic-misled), e010-F3 (wrong-silently), e014-F13 (diagnostic-misled), e015-F42 (wrong-silently), e022-F12 (cannot-be-said), e032-F7 (wrong-silently), e034-F37 (said-awkwardly), e035-F8 (said-awkwardly), e038-F37 (two-ways), e041-F25 (said-awkwardly), e042-F7 (wrong-silently), e044-F35 (read-well), e044-F47 (two-ways)
- What else says the same: a `when` on every line. The one-line form tests again after each change; this tests once.
- Verdict: keep. Left to mend: an arm that names a room or a second value is accepted and never matches (K27, K28), and the story's own state cannot be chosen on, though it can be asked about and changed (`e008-F17`, `e014-F13`, `e022-F12`). Missing: an arm for the rest, and arms for numbers. Neither is a trim, so neither is proposed.
- Ledger rows: L105.

### `select-strategy` — Choosing by turn or by chance
- What it is for: to do different things in turn, or by chance.
- What the guide promises: `website/src/app/chord/guide/flow/select-with-a-strategy/content.mdx:2` reads `` *how often the block has fired*. The arms are separated by `or`, exactly ``
- What it does in play: `probes/cl-choosing` prints `A high note.`
- Where it is used: 12 corpus stories, 18 lines; 3 repository stories, 9 lines.
- Friction: e011-F40 (two-ways), e040-F23 (read-well)
- What else says the same: `ordinal`, and a phrase with several texts. `e011-F40` found three ways to do a thing once.
- Verdict: keep. Each does something the others do not: this chooses statements, a phrase chooses words, and an ordinal counts.
- Ledger rows: L106.

### `ordinal` — The first time, the second time
- What it is for: to do something the first time, or the third.
- What the guide promises: `website/src/app/chord/guide/flow/ordinal-blocks/content.mdx:1` reads `An ordinal block runs its body only on the Nth time the enclosing clause`
- What it does in play: `probes/cl-choosing` prints `Two.` on the second touch only.
- Where it is used: 12 corpus stories, 32 lines; 3 repository stories, 53 lines.
- Friction: e002-F1 (said-awkwardly), e009-F32 (read-well), e011-F4 (wrong-silently), e011-F40 (two-ways), e035-F9 (wrong-silently), e035-F10 (read-well), e042-F40 (said-awkwardly)
- What else says the same: `select first-time`, and `, once` on the head.
- Verdict: keep. Left to mend: it never runs in a story action or a timer (`rules/statements-by-body.md`).
- Ledger rows: L107.

### `each` — Doing something to each of a set
- What it is for: to do something to every thing that fits a condition.
- What the guide promises: `website/src/app/chord/guide/flow/each-blocks/content.mdx:1` reads `` `each <condition>` runs its body once for every entity that satisfies a ``
- What it does in play: `probes/cl-choosing` prints `The plate falls.` after the cup, and then `probes/cl-choosing` prints `The shelf is bare.`
- Where it is used: 17 corpus stories, 38 lines; 3 repository stories, 3 lines.
- Friction: e006-F29 (read-well), e007-F27 (read-well), e012-F34 (read-well), e016-F30 (read-well), e026-F11 (wrong-silently), e029-F8 (read-well), e029-F35 (wrong-silently), e031-F14 (said-awkwardly), e034-F4 (read-well), e040-F2 (wrong-silently), e040-F7 (cannot-be-said)
- What else says the same: nothing.
- Verdict: keep. Six entries read well. Left to mend: K43 and K52.
- Ledger rows: L108.

### `start-block` — Setting up before play
- What it is for: to set the world up before the first turn, and to say who the player is.
- What the guide promises: the page on the player role gives it whole.
- What it does in play: `probes/cl-statements` starts as Ives.
- Where it is used: 43 corpus stories, 43 lines; 34 repository stories, 34 lines.
- Friction: none that names it.
- What else says the same: nothing.
- Verdict: keep. David ruled on 2026-12-29 that the role stays an explicit choice (R6).
- Ledger rows: L6.

### `opening-block` — The order of the opening
- What it is for: to say what the story opens with, and in what order.
- What the guide promises: `website/src/app/chord/guide/world/the-story-header/content.mdx:150` reads `` with a `when the game starts` block, which is set out in ``
- What it does in play: `probes/cl-statements` puts the first look above the banner.
- Where it is used: 1 corpus stories, 1 lines; 1 repository stories, 1 lines.
- Friction: e002-F45 (platform-defect), e018-F45 (wrong-silently), e024-F23 (diagnostic-misled) The three entries the map puts here are about opening things and not about this block.
- What else says the same: nothing.
- Verdict: keep. One corpus story uses it.
- Ledger rows: L7.

### `change-player` — Playing someone else
- What it is for: to hand the player's part to another person.
- What the guide promises: the page on the player role gives it whole.
- What it does in play: `probes/cl-statements` prints `Rook, in person.` for X ME, after the dial is touched.
- Where it is used: 43 corpus stories, 46 lines; 34 repository stories, 36 lines.
- Friction: none that names it.
- What else says the same: nothing.
- Verdict: keep. David, 2026-12-29: "the player can be changed to any playable actor" (R6).
- Ledger rows: L115.

## Entries that name no form of the area

- **An act the thing cannot take, or a verb nothing answers.** `e001-F3` Pike will not go up the tower; `e004-F16` A verb that nothing listens to; `e021-F19` A free sample that squeaks; `e044-F31` A verb the check allows and the story will not load; `e009-F15` A person's own `on going` says nothing; `e001-F40` A description nobody can read.
- **The other thing: naming it, and asking about it.** `e002-F15` Silas takes only the right thing; `e003-F47` Your cup to a camel; `e016-F17` A gift she refuses, whatever it is; `e021-F6` Two clauses for giving, one of them for the form; `e035-F19` A present Mr Thwaite pushes back; `e036-F11` One gift is right and the rest are refused; `e038-F13` Handing the form over and getting it back; `e022-F3` A dish is a sentence made of two words.
- **Asking a person for a thing.** `e033-F32` ASK ODILE FOR ICE; `e036-F12` Ask the keeper for his bell; `e036-F35` Ask the queen for the keeper's bell; `e036-F36` Any way of speaking to anyone.
- **When a condition is read.** `e005-F1` The last piece completes the map; `e021-F3` The scales answer a slug that has just been put on them; `e017-F14` What the ferryman says about crossing; `e017-F34` Four denials in order.
- **On, or after.** `e006-F40` You give the trowel, and then you hold it out; `e040-F31` The platform's sentence before the author's; `e033-F23` A tub of ice you can help yourself from.
- **Verbs of two words, and verbs with and without a noun.** `e008-F18` Taking off, in one word; `e025-F24` Switching on the set; `e019-F41` Lying down is written twice.
- **The same statements in two places.** `e033-F44` Filling the box with ice, written four times.
- **Chance without a repeat.** `e011-F17` Never the same line twice running; `e014-F18` Two sounds, never the same twice running.
- **Sets, and their order.** `e007-F14` The first empty peg; `e008-F22` Everybody on stage; `e040-F38` Three cogs out of one pocket.
- **People and things that move.** `e002-F28` Mr Tansley hands you the envelope; `e040-F9` Hand the bird over and have it go in the case; `e041-F33` Everyone is in the Spinning Room when you come in; `e044-F6` A weight that has to remember it was on the pan; `e040-F41` Taking a pin on the way to the drum.
- **What reads well.** `e022-F32` The spice trade; `e042-F12` The same refusals for every button that moves the car.
- **The rest.** `e007-F45` Notes with a gap after every line; `e036-F23` Open the sealed instructions.

These name a form of another area, and touch this one: `e009-F48` asking for a thing whose name I also carry: I ask Lionel for his key and am told I have mine; `e027-F4` showing to a named person, inside a trait: Five proofs, one clause five times; `e033-F25` giving to a person with no article: Giving the box to Bao; `e036-F18` name the person given to, when the name has no article: Giving the cake to Ninian; `e037-F13` a named group of statements: The meeting breaks up; `e004-F44` adding to a description or replacing it: The purse says how many coins, and also what it is; `e012-F41` the author's line in place of the platform's, only in some cases: You take it, and then you take it; `e022-F40` one set of statements used in two places: Lund signs the pass, however he is asked; `e027-F35` a person walks several rooms in one clause: He comes in, and he is not there; `e017-F48` a clause for any speech at all: If you say anything else; `e036-F10` a data field read through `the match`: Whichever echo you hold goes to its own home; `e008-F5` refusal on taking and the implicit take: Wear takes what take refuses; `e016-F32` a first taking that skips the thing's own refusal: Showing her the chip takes it without paying; `e022-F38` a general refusal that names the thing given: What the finished story does not do that the intent says; `e023-F31` refuse together with a change: A refusal she remembers; `e025-F17` a refusal for every recipient but one: Give it to Ruth and to nobody else; `e033-F7` refuse after an effect: The mayor lifts the lid and you snatch the box back; `e012-F35` while on a clause head and when on a line, read at different moments: In the oven when it was taken; `e005-F2` trait with an entity field: Pieces laid in the order of birth; `e015-F7` before <trait> on a story action: Two traits answer one new verb, and their order on the line decides; `e038-F2` `before`/`after` a trait on a story action: `, after <trait>` on a verb of the story's own; `e009-F6` one head for several actions with {the item}: A refusal that names the thing prints an empty line under another verb; `e039-F37` examining, by on, by after, or by phrase detail: A gauge that loses its dial; `e026-F49` `emptying` out of doors: Emptying a pot onto the floor of a field; `e009-F42` asking about a thing beside asking_for: Asking about tea and asking for tea; `e038-F14` GIVE to a person with nothing written about giving: A cook who will take the form and keep it; `e036-F1` a held thing reacts to its holder talking to anyone: Speaking lets the echo slip; `e006-F33` a clause on yes, no or sorry, with and without a conversation: Saying sorry to Tam; `e022-F27` saying_sorry outside a conversation: Saying sorry with nobody named.

## The first survey, checked

| What it said | Now |
|---|---|
| 24 stories met a thing that cannot answer the story's own verb in its own block | 23 by a search of the logs, which may miss one worded another way |
| 26 stories met several statements under one condition | the count stands. It is something missing, and not a trim |
| Reduction 1, one branch: `when … otherwise … end when`, and `select on` goes | withdrawn. It adds a form, and `select on` is a feature that works |
| Reduction 2, any verb in any block | kept, as the second trim. A trait is still what several things share |

## Questions for David

1. **Whether a list of acts may also name the other thing.** Answered: yes (R15). It changes ADR-372, which refused the two together.
2. **Whether a thing may answer the story's own verb in its own block.** Answered: yes (R16). It changes ADR-394 D9.

And one fault to put in front of him: answering in another role is in the grammar and the guide, and has never worked in a story.
