# Traits and actions

How a story adds verbs and shared behaviour. Written in Phase 14, 2026-12-29, for Chord 4.5.0, by David's rules: every feature stays (R10), and a form is judged by whether it is friendly to the author, then clear, then tight (R18). It starts from R16, R18 and R19. "What it does in play" is quoted from two probes under [`../probes/`](../probes/).

## In short

The area has 16 forms. 12 are kept, 2 become default responses in the action's definition by R19, `define action` changes by R16, R18, R19 and R25, and a trait's states are named by R26. No feature is dropped.

**What works.**
- A trait that several things share, with a value for each (`e023-F8`, `e042-F2`, `e029-F1`).
- Grammar lines, `means`, `about` rows in an action, new wordings for platform verbs, and taking wordings away.

**What David's rulings have already settled.**
- A thing answers the story's own verb in its own block (R16).
- What a verb needs is a clause for each situation, and what it says by default is in its definition (R18, R19).

**What an author means and does not get.**
- The other thing in the command to answer. Nine stories.
- The room to answer a verb that names nothing. Three stories.
- A trait's fact to hold beside the thing's own (K1).

**What is missing.**
- An order given to a person. Five stories.
- A field that holds several things, and asking about the thing a field names.
- Liquids, and pouring them (ADR-219, decided and not built).
- A slot for a number, and for a sort of thing.
- Whether the two things named are one and the same (`e010-F39`, `e012-F14`).

## The forms

### `define-trait` — The story's own traits
- What it is for: to give several things the same behaviour, data and states.
- What the guide promises: `website/src/app/chord/guide/vocabulary/define-trait/content.mdx:1` reads `A trait is a reusable bundle of data, states, scores, phrases, and`
- What it does in play: `probes/tr-traits` prints `It takes 3 turns.` for the clock and `probes/tr-traits` prints `It takes 9 turns.` for the toy, from one clause.
- Where it is used: 43 corpus stories, 307 lines; 10 repository stories, 76 lines.
- Friction: e003-F4 (wrong-silently), e003-F39 (wrong-silently), e006-F18 (wrong-silently), e007-F5 (wrong-silently), e008-F3 (read-well), e010-F25 (read-well), e010-F32 (said-awkwardly), e011-F43 (said-awkwardly), e013-F1 (cannot-be-said), e013-F7 (wrong-silently), e013-F38 (wrong-silently), e013-F41 (said-awkwardly), e014-F10 (wrong-silently), e014-F39 (said-awkwardly), e017-F7 (two-ways), e017-F18 (diagnostic-misled), e017-F31 (wrong-silently), e017-F35 (read-well), e018-F36 (wrong-silently), e019-F7 (wrong-silently), e019-F42 (said-awkwardly), e020-F2 (wrong-silently), e022-F11 (said-awkwardly), e023-F8 (read-well), e025-F18 (said-awkwardly), e026-F13 (cannot-be-said), e027-F18 (wrong-silently), e028-F43 (diagnostic-misled), e029-F1 (read-well), e030-F2 (cannot-be-said), e030-F14 (wrong-silently), e030-F40 (said-awkwardly), e032-F39 (said-awkwardly), e033-F28 (diagnostic-misled), e034-F22 (wrong-silently), e034-F31 (wrong-silently), e035-F2 (wrong-silently), e035-F35 (wrong-silently), e036-F43 (said-awkwardly), e038-F6 (wrong-silently), e038-F9 (said-awkwardly), e038-F39 (two-ways), e040-F1 (cannot-be-said), e040-F13 (said-awkwardly), e042-F2 (read-well), e044-F45 (said-awkwardly)
- What else says the same: a clause in the thing's own block, for one thing.
- Verdict: reword. David ruled on 2026-12-29 (R26): a trait's `states` line always has a name, `spring states: slack, tight`, so that it holds beside the thing's own. The trait itself is as it was: it is for what several things share. By R16 it is no longer needed for one thing, which is what 20 of its and the actions' entries are about. Left to mend: a trait's clause about entering a room never runs (`e003-F4`, `e017-F31`); one trait cannot answer two different people for one verb, and says so only when the story loads (`e030-F14`, `e033-F28`).
- Ledger rows: L149.

### `own-trait-word` — A story trait on a thing
- What it is for: to give a thing a trait of the story's own.
- What the guide promises: `website/src/app/chord/guide/vocabulary/define-trait/content.mdx:48` reads `An entity picks the trait up on a composition line, passing its data`
- What it does in play: as above.
- Where it is used: 43 corpus stories, 740 lines; 10 repository stories, 181 lines.
- Friction: e013-F41 (said-awkwardly), e014-F39 (said-awkwardly)
- What else says the same: nothing.
- Verdict: keep. Two stories wrote an empty trait only to name one thing in an action, which R16 makes needless.
- Ledger rows: L149.

### `trait-data` — Data on a trait
- What it is for: to give each carrier its own value.
- What the guide promises: `website/src/app/chord/guide/vocabulary/define-trait/content.mdx:35` reads `` - **`data`** declares fields. Each is `<name>: <type>`, where the type ``
- What it does in play: `probes/tr-traits` prints `It takes 9 turns.`
- Where it is used: 22 corpus stories, 30 lines; 4 repository stories, 4 lines.
- Friction: e005-F36 (wrong-silently), e013-F1 (cannot-be-said), e015-F4 (cannot-be-said), e026-F13 (cannot-be-said), e030-F33 (wrong-silently), e034-F18 (wrong-silently), e034-F22 (wrong-silently), e035-F2 (wrong-silently), e035-F35 (wrong-silently), e040-F1 (cannot-be-said), e042-F2 (read-well)
- What else says the same: nothing.
- Verdict: keep. Left to mend: the type is not checked (`rules/values.md`), a field left out breaks the rule that reads it (four stories), and `starts` is not given to the carrier (`e040-F4`, issue 771). Missing: a field that holds several things (issue 997), and asking the state of the thing a field names.
- Ledger rows: L150.

### `define-action` — The story's own actions
- What it is for: to make a verb of the story's own.
- What the guide promises: `website/src/app/chord/guide/vocabulary/define-action/content.mdx:1` reads `` `define action <name> … end` (dedent-terminated) declares a brand-new ``
- What it does in play: `probes/tr-verbs` prints `The jar gives up its water.` The first thing named is asked, and no other: POUR ROOK INTO BOWL gives `probes/tr-verbs` prints `You can't pour that.` though the bowl answers pouring. HOOT asks nobody, though the yard answers it: `probes/tr-verbs` prints `You hoot. Nothing.`
- Where it is used: 42 corpus stories, 242 lines; 11 repository stories, 43 lines.
- Friction: e001-F1 (wrong-silently), e001-F44 (said-awkwardly), e003-F43 (said-awkwardly), e006-F1 (wrong-silently), e007-F38 (said-awkwardly), e007-F44 (said-awkwardly), e008-F36 (said-awkwardly), e009-F44 (said-awkwardly), e010-F31 (said-awkwardly), e011-F43 (said-awkwardly), e011-F49 (said-awkwardly), e012-F40 (said-awkwardly), e014-F10 (wrong-silently), e015-F5 (said-awkwardly), e015-F37 (read-well), e015-F47 (said-awkwardly), e016-F34 (said-awkwardly), e017-F16 (wrong-silently), e017-F35 (read-well), e017-F56 (platform-defect), e019-F7 (wrong-silently), e019-F43 (said-awkwardly), e022-F10 (read-well), e022-F44 (said-awkwardly), e023-F27 (wrong-silently), e027-F18 (wrong-silently), e029-F5 (diagnostic-misled), e030-F14 (wrong-silently), e033-F45 (said-awkwardly), e034-F33 (two-ways), e034-F34 (said-awkwardly), e035-F42 (said-awkwardly), e036-F43 (said-awkwardly), e037-F14 (wrong-silently), e037-F34 (said-awkwardly), e038-F6 (wrong-silently), e038-F35 (said-awkwardly), e040-F13 (said-awkwardly), e040-F34 (said-awkwardly), e040-F35 (two-ways), e041-F3 (said-awkwardly), e041-F16 (said-awkwardly), e041-F24 (platform-defect), e044-F45 (said-awkwardly)
- What else says the same: a clause on a platform verb.
- Verdict: reword. By R16 a thing answers in its own block, and by R19 the action holds its needs in clauses and its default responses in its definition. And by R25 whichever thing the command names may answer, in a clause written as the player types it, `on the player putting anything in the orrery`, and the room answers a verb that names nothing. Twelve stories met that, with no message. The guide says it of every verb. Left to mend: an action with no body and no answer never reaches a thing's `after` clause (`e017-F16`, `e023-F27`, `e037-F14`).
- Ledger rows: L151, L159.

### `action-while` — An action that exists only sometimes
- What it is for: to have a verb exist only somewhere, or only sometimes.
- What the guide promises: `website/src/app/chord/guide/vocabulary/define-action/content.mdx:248` reads `When a story action should exist only somewhere, or only sometimes, the`
- What it does in play: `probes/tr-verbs` prints `I don't know the verb "whistle".` in the yard, and `probes/tr-verbs` prints `You whistle.` in the shed.
- Where it is used: 4 corpus stories, 4 lines; 0 repository stories, 0 lines.
- Friction: none that names it.
- What else says the same: nothing.
- Verdict: keep.
- Ledger rows: L151.

### `grammar-lines` — What the player types
- What it is for: to say what the player types.
- What the guide promises: `website/src/app/chord/guide/vocabulary/define-action/content.mdx:35` reads `` - **`grammar`** lists the surface patterns. `the <word>` marks a slot, ``
- What it does in play: `probes/tr-verbs` prints `You lurk behind it.`
- Where it is used: 42 corpus stories, 242 lines; 11 repository stories, 43 lines.
- Friction: e004-F23 (diagnostic-misled), e004-F39 (said-awkwardly), e005-F33 (wrong-silently), e010-F33 (two-ways), e012-F16 (platform-defect), e013-F7 (wrong-silently), e014-F11 (cannot-be-said), e017-F7 (two-ways), e019-F20 (said-awkwardly), e021-F35 (said-awkwardly), e024-F25 (said-awkwardly), e024-F28 (read-well), e030-F1 (two-ways), e030-F41 (cannot-be-said), e036-F29 (read-well), e036-F30 (read-well), e036-F40 (cannot-be-said), e037-F35 (said-awkwardly), e040-F14 (said-awkwardly)
- What else says the same: `extend-action`, for a platform verb.
- Verdict: keep. Left to mend: which line comes first decides which thing is asked (`e013-F7`), and lines that begin alike are tried in order (`e005-F33`). Missing: an order given to a person, `tom, open the gate`, which five stories wanted (ADR-225, decided and not built).
- Ledger rows: L152.

### `means` — What one wording means
- What it is for: to tell one wording from another in the same verb.
- What the guide promises: the page shows `means position behind` under a line.
- What it does in play: `probes/tr-verbs` prints `You lurk behind it.`
- Where it is used: 4 corpus stories, 29 lines; 0 repository stories, 0 lines.
- Friction: e018-F4 (read-well), e024-F25 (said-awkwardly), e024-F26 (read-well), e025-F1 (read-well), e037-F35 (said-awkwardly)
- What else says the same: nothing.
- Verdict: keep. Three of its five entries read well.
- Ledger rows: L157.

### `slot-type` — What a slot takes
- What it is for: to say that a word in the line is a tool, some free words, or the rest of what was typed.
- What the guide promises: the page shows `is an instrument`, `is a topic` and `takes the rest of the line`.
- What it does in play: `probes/tr-verbs` prints `Click.` for the free words `1234`.
- Where it is used: 12 corpus stories, 16 lines; 2 repository stories, 6 lines.
- Friction: e018-F29 (read-well)
- What else says the same: nothing.
- Verdict: keep. Missing: a slot for a number (`e015-F5`), and one for a sort of thing (issue 934).
- Ledger rows: L155.

### `slot-reach` — What a slot can reach
- What it is for: to say how near a thing has to be.
- What the guide promises: the page gives `reachable`, `visible`, `held` and `remembered`.
- What it does in play: POUR JAR INTO BOWL needs both in reach.
- Where it is used: 41 corpus stories, 205 lines; 8 repository stories, 16 lines.
- Friction: e002-F2 (read-well), e002-F27 (diagnostic-misled), e002-F46 (platform-defect), e005-F39 (diagnostic-misled), e009-F28 (read-well), e010-F39 (cannot-be-said), e012-F14 (cannot-be-said), e012-F44 (platform-defect), e015-F5 (said-awkwardly), e015-F36 (read-well), e015-F52 (platform-defect), e017-F9 (said-awkwardly), e017-F18 (diagnostic-misled), e018-F36 (wrong-silently), e019-F7 (wrong-silently), e022-F36 (platform-defect), e028-F26 (said-awkwardly)
- What else says the same: a clause that refuses, for a reason of the author's own.
- Verdict: keep. R19 leaves this line as it is. Left to mend: `must be held` for a thing that is only near answers that there is no such thing (`e002-F46`, `e022-F36`, `e015-F52`).
- Ledger rows: L156.

### `own-directions` — Directions of the author's own
- What it is for: to give the player directions that are not on a compass.
- What the guide promises: the page shows port, starboard, fore and aft.
- What it does in play: `probes/tr-verbs` prints `You spin left.` for SPIN L.
- Where it is used: 2 corpus stories, 2 lines; 2 repository stories, 2 lines.
- Friction: none that names it.
- What else says the same: nothing.
- Verdict: keep. Two corpus stories use it.
- Ledger rows: L158.

### `refuse-without` — Refusing a command with a noun left out
- What it is for: to say something when the player leaves the thing out.
- What the guide promises: the page says it refuses when nothing was named.
- What it does in play: the platform asks first, `What do you want to test?`, unless the action has a line with the thing left out.
- Where it is used: 3 corpus stories, 3 lines; 8 repository stories, 13 lines.
- Friction: e001-F13 (said-awkwardly), e022-F37 (said-awkwardly)
- What else says the same: `otherwise-refuse`.
- Verdict: merge into `define-action`. By R19 it is a default response, `nothing named`, in the action's definition.
- Ledger rows: L159, carried by `define-action`.

### `otherwise-refuse` — What an action does when nothing answers
- What it is for: to say something when the thing named has no answer.
- What the guide promises: the page calls it the last-resort refusal.
- What it does in play: `probes/tr-verbs` prints `You can't pour that.`
- Where it is used: 41 corpus stories, 188 lines; 8 repository stories, 22 lines.
- Friction: e010-F32 (said-awkwardly)
- What else says the same: nothing.
- Verdict: merge into `define-action`. By R19 it is a default response, `cannot be poured`, in the action's definition. David ruled out every wording that is a fallback.
- Ledger rows: L159, carried by `define-action`.

### `action-topics` — An action that answers a topic
- What it is for: to have a verb answer some words and not others.
- What the guide promises: no page of its own; the action page shows one.
- What it does in play: `probes/tr-verbs` prints `Click.` for 1234 and `probes/tr-verbs` prints `Wrong.` for 9.
- Where it is used: 5 corpus stories, 20 lines; 1 repository stories, 3 lines.
- Friction: e009-F28 (read-well), e015-F37 (read-well), e030-F9 (read-well)
- What else says the same: `topics`, for a person.
- Verdict: keep. All three of its entries read well.
- Ledger rows: L160.

### `extend-action` — New wordings for the platform's actions
- What it is for: to give a platform verb another wording.
- What the guide promises: `website/src/app/chord/guide/vocabulary/extend-action/content.mdx:1` reads `` `extend action <name>` adds grammar to an action that already exists — ``
- What it does in play: `probes/tr-verbs` prints `Taken.` for SNAG JAR.
- Where it is used: 27 corpus stories, 51 lines; 4 repository stories, 17 lines.
- Friction: e015-F6 (cannot-be-said), e025-F1 (read-well), e030-F35 (read-well), e035-F26 (said-awkwardly)
- What else says the same: nothing.
- Verdict: keep. Two entries read well.
- Ledger rows: L162.

### `remove-from-action` — Taking wordings away
- What it is for: to take a wording away from a platform verb.
- What the guide promises: `website/src/app/chord/guide/vocabulary/remove-from-action/content.mdx:1` reads `` `remove from action <name>` deletes patterns from the standard ``
- What it does in play: `probes/tr-verbs` prints `I don't understand that.` for GET BOWL.
- Where it is used: 13 corpus stories, 17 lines; 5 repository stories, 7 lines.
- Friction: e018-F44 (two-ways), e033-F14 (read-well), e038-F32 (read-well)
- What else says the same: nothing.
- Verdict: keep. Two entries read well. Missing: taking a whole verb away in one line (`e005-F18`).
- Ledger rows: L163.

### `define-pronouns` — Pronoun sets of the author's own
- What it is for: to give a person pronouns that Chord does not have.
- What the guide promises: the page asks for five rows, all of them.
- What it does in play: the story compiles with `pronouns ze`, and nothing the platform printed in the probe used one.
- Where it is used: 4 corpus stories, 4 lines; 0 repository stories, 0 lines.
- Friction: e017-F39 (two-ways), e027-F14 (said-awkwardly)
- What else says the same: nothing.
- Verdict: keep. Four corpus stories use it. Left to mend: no guide page shows a marker that prints one (`e027-F14`).
- Ledger rows: L29.

## Entries that name no form of the area

- **Verbs with a thing and without one.** `e006-F20` Sweep, and sweep the furrow; `e027-F47` Press the key, or send a signal; `e017-F8` Saying anything at all.
- **A verb of the platform's that the story wanted.** `e004-F24` Sit down; `e012-F22` Pressing is pushing; `e026-F31` The loosing words were taken; `e015-F27` Apologize to the nomarch; `e021-F33` Jump to the statue, and land on the tram.
- **An order to another person.** `e017-F19` SERVANT, MOVE THE STONE; `e020-F1` Giving a robot an order; `e025-F8` Order Hal forward.
- **One thing that answers a verb.** `e005-F21` Asking one person to come home; `e021-F32` A trait that means the bolt.
- **Either way round, and the same effects twice.** `e008-F2` Hold the glass against the stick, either way round; `e014-F30` Where the intent and the code part company; `e039-F44` Fill the tank from the bucket.
- **An action that says nothing of its own.** `e008-F16` Naming somebody, and leaving the answer to them; `e037-F15` A vote that can stop half way.
- **What reads well.** `e017-F43` Reading is looking; `e027-F33` Forward and aft.
- **The rest.** `e005-F18` No attacking in Varrow; `e008-F46` Nothing at all is said; `e010-F19` A dial that starts again; `e027-F17` Gum and tar without end; `e034-F10` Whatever is given to the wrong person comes back; `e040-F4` A coupling that starts sound; `e040-F20` Him, her and thon.

These name a form of another area, and touch this one: `e015-F51` out of scope message for a proper name: You cannot see any ipi; `e029-F23` with <field> <a name without its article>: Mrs Tranter wants Infirmary Steps; `e044-F46` the tool is a named thing: Four traits that only name four things; `e007-F10` pronouns on a thing: A boat called she; `e012-F17` pronouns on a thing: The oven is a she; `e027-F13` pronouns on a thing: The ship is she; `e023-F30` on clause behind a standard refusal: Tip out the breaker when nothing is in it but salt water; `e008-F38` a second noun that may be left out: Tea from the sink; `e016-F35` two traits on one thing that answer the same verb: The water is a chemical too; `e028-F27` two traits on one verb: Two traits with a say about boarding; `e029-F41` put or move a person somewhere: Move Colin to the back seat; `e022-F23` the player acts from an action's own body: You cook the wrong thing and read it at once; `e018-F3` remove a direction word from going: Taking north away; `e023-F54` the refusal for a person out of reach: Somebody who is not in the room; `e033-F5` about row on an action: A code typed on a keypad; `e006-F34` a person's own answer to a verb the story defines: Gwyn's confession is kept away from Gwyn; `e009-F43` a default answer for every person but one: Four people marked blameless.

## The first survey, checked

| What it said | Now |
|---|---|
| 24 stories met a thing that cannot answer the story's own verb | settled by R16 |
| 149 of 307 traits are carried by one thing | the count stands, and R16 makes most of them needless |
| 5 stories wanted to give a person an order | confirmed. It is a feature to add (ADR-225) |
| Reduction 8, one way to pass values | left to Phase 15, with `rules/values.md` |

## Questions for David

1. **Whether whatever a command names may answer it, and the room when it names nothing.** Answered: yes, in a clause written as the player types it (R25).
2. **Whether a thing's own `states` line and its trait's need names.** Answered: a trait's always has one (R26).
