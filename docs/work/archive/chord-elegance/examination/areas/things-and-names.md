# Things and names

How an author brings a thing into the story, names it and places it. Written in Phase 10, 2026-12-29, for Chord 4.5.0. The entries follow the order of `forms.json`. "What it does in play" is quoted from the six probes under [`../probes/`](../probes/) or taken from [`../rules/names.md`](../rules/names.md) and [`../rules/values.md`](../rules/values.md).

## In short

The area has 41 forms. 35 are kept and 6 reworded. The rule is David's (R10): every feature stays, and only what an author has to write to use it is trimmed. What a form does wrongly is noted as left to mend, and is no reason to change its words. The trait words mostly work and read well. The trouble is in naming.

**What works.**
- `create`, `aka`, the kinds and the bare trait words. They are in every story, and hardly an entry is against them.
- The trait words that carry a rule of their own: `powered by` (`e020-F34`), `costs` (`e004-F28`), a lock with a key (`e004-F32`), `concealed` (`e011-F28`), a dial set to a value (`e037-F24`), `patrol` (`e021-F27`), `wanderer` (`e033-F3`), and a trait that names another thing (`e024-F34`).
- Playing somebody else, read as a change of shape (`e017-F28`).

**What does not work.**
- `unlisted` does not keep the thing that has it out of a list. Eight stories wrote it for that.
- `readable` with no text prints a heading and nothing under it. 21 stories wrote it so.
- "In the Yard" is true of what the player carries there (K38), a thing in a closed pouch is still had (K58), and `move` into a closed container does nothing (K41). `probes/tn-where` shows the three together.
- A trait word takes `while` only for `dark` and for a trait that runs every turn.

**What is awkward.**
- A place whose name has no article cannot be written in a placement line as it is.
- `singular` on 2,003 blocks, and `singular of` on 266 of them, for things there is one of.
- `proper` on every person whose name already has no article.
- `is` after a plural name. The condition belongs to Phase 12; the word that causes it is examined here.

**What is missing.**
- A name that always has "the": the queen, the Constant Ellen. Eight entries.
- A name for a substance, with no article or with "some": brine, tallow, washing soda (`e016-F23`, `e022-F39`, `e026-F23`, `e041-F31`).
- A name that changes during play (`e014-F21`, `e035-F45`, `e037-F10`).
- A part of a thing that goes where the thing goes (`e002-F39`, `e003-F26`, `e004-F6`, `e016-F3`).
- A place under something (`e002-F38`, `e008-F34`), and a holder that takes both `in` and `on` (`e018-F13`, `e025-F38`, `e036-F25`).
- A person who is dead when the story starts (`e008-F21`, `e009-F39`, `e012-F19`).

## One scene, before and after

Before, in Chord 4.5.0:

```chord
create Exchange Street
  a room

  Wet cobbles.

create the queen
  a person
  in the Exchange Street

  There is only one.

create Tobias
  a person, proper
  in the Exchange Street

  Tobias, in his boots.

create the wall safe
  a thing, singular of wall safes
  in the Exchange Street

  A safe.

create Ives
  a person, proper
  playable
  starts in Exchange Street

  You.

before the game starts
  change the player to Ives
end before
```

After, as proposed. Not built, and no compiler reads it. The articles are written as R4 rules. The safe says no `singular`, because `a` says it (R5).

```chord
create Exchange Street
  a room

  Wet cobbles.

create the queen
  a person
  in Exchange Street

  There is only one.

create Tobias
  a person
  in Exchange Street

  Tobias, in his boots.

create a wall safe
  a thing
  in Exchange Street

  A safe.

create Ives
  a person
  playable
  starts in Exchange Street

  You.

before the game starts
  change the player to Ives
end before
```

## The forms

### `create` — Creating a thing
- What it is for: to put one entity into the world, under the name the story will use for it.
- What the guide promises: `website/src/app/chord/guide/world/creating-things/content.mdx:1` reads `` `create` puts one entity into the world. The name after `create` is the ``
- What it does in play: the thing is there, and the player can name it.
- Where it is used: 43 corpus stories, 3987 lines; 34 repository stories, 1070 lines.
- Friction: none that names it.
- What else says the same: `room-group` and `exit-table` write several at once; they are in another area.
- Verdict: keep. It is in every story and nothing was logged against it.
- Ledger rows: L15.

### `aka` — Other names for a thing
- What it is for: to give a thing the other words a player may type.
- What the guide promises: `website/src/app/chord/guide/world/creating-things/content.mdx:17` reads `story, resolution tries the exact name first, then an exact alias, then`
- What it does in play: `probes/tn-names` prints `Pots.` for `x crocks`. A word that is part of a name also answers, which is how `x water` found a coat (`e001-F41`).
- Where it is used: 43 corpus stories, 2354 lines; 22 repository stories, 332 lines.
- Friction: e039-F14 (said-awkwardly)
- What else says the same: nothing.
- Verdict: keep.
- Ledger rows: L16.

### `names` — Writing a name, with or without its article
- What it is for: to speak of a thing anywhere else in the story.
- What the guide promises: `website/src/app/chord/guide/world/creating-things/content.mdx:20` reads `suggestion; Chord never guesses.` It says nothing of where an article is needed.
- What it does in play: `rules/names.md` has the whole table. In most places the article does not matter. In five it does, and a name with none is refused there or read as something else.
- Where it is used: 43 corpus stories, 3987 lines; 34 repository stories, 1070 lines.
- Friction: e001-F19 (diagnostic-misled), e001-F41 (wrong-silently), e002-F19 (platform-defect), e002-F26 (diagnostic-misled), e004-F14 (diagnostic-misled), e004-F15 (diagnostic-misled), e004-F42 (said-awkwardly), e005-F19 (diagnostic-misled), e005-F45 (platform-defect), e006-F15 (diagnostic-misled), e006-F19 (wrong-silently), e007-F41 (diagnostic-misled), e007-F42 (platform-defect), e008-F15 (diagnostic-misled), e009-F18 (diagnostic-misled), e009-F19 (said-awkwardly), e010-F4 (diagnostic-misled), e010-F5 (said-awkwardly), e010-F36 (wrong-silently), e010-F38 (said-awkwardly), e011-F6 (said-awkwardly), e011-F46 (said-awkwardly), e012-F20 (diagnostic-misled), e014-F21 (cannot-be-said), e015-F19 (platform-defect), e015-F28 (diagnostic-misled), e016-F1 (said-awkwardly), e016-F5 (said-awkwardly), e016-F9 (diagnostic-misled), e016-F21 (platform-defect), e016-F22 (platform-defect), e017-F40 (cannot-be-said), e017-F44 (platform-defect), e017-F52 (said-awkwardly), e017-F53 (said-awkwardly), e018-F34 (diagnostic-misled), e019-F9 (diagnostic-misled), e020-F13 (diagnostic-misled), e021-F18 (platform-defect), e022-F39 (cannot-be-said), e022-F48 (platform-defect), e023-F57 (said-awkwardly), e024-F33 (diagnostic-misled), e025-F25 (diagnostic-misled), e025-F39 (platform-defect), e026-F46 (cannot-be-said), e028-F7 (diagnostic-misled), e029-F24 (diagnostic-misled), e030-F17 (wrong-silently), e030-F18 (diagnostic-misled), e030-F19 (said-awkwardly), e030-F43 (said-awkwardly), e032-F24 (diagnostic-misled), e032-F36 (platform-defect), e032-F40 (platform-defect), e033-F15 (said-awkwardly), e033-F17 (diagnostic-misled), e034-F1 (said-awkwardly), e034-F14 (diagnostic-misled), e035-F1 (diagnostic-misled), e035-F3 (diagnostic-misled), e035-F45 (said-awkwardly), e036-F17 (diagnostic-misled), e037-F7 (said-awkwardly), e037-F8 (diagnostic-misled), e037-F10 (cannot-be-said), e039-F14 (said-awkwardly), e039-F17 (said-awkwardly), e040-F21 (diagnostic-misled), e040-F40 (said-awkwardly), e040-F43 (platform-defect), e041-F1 (diagnostic-misled), e041-F36 (platform-defect), e044-F22 (said-awkwardly) 30 of the 43 stories met the missing article.
- What else says the same: each place reads a name by its own rule, so one name has two spellings: `Exchange Street`, and `the Exchange Street` where the line needs an article.
- Verdict: reword. David ruled on 2026-12-29 (R12): an author writes a name with its article or without it, on any line, and gets what was meant. `in Exchange Street`, `on Excalibur`, `giving Excalibur` and `Rook must be here` then all work. `on` and `in` stay readable, because what follows is either a declared name to the end of the line or it is not. It changes the note in the grammar that the article decides (ADR-369 D3).
- Ledger rows: L30.

### `kinds` — The kind of a thing
- What it is for: to say what sort of thing it is.
- What the guide promises: `website/src/app/chord/guide/world/kinds-traits-and-settings/content.mdx:3` reads `` distinguished by the article: `a room` and `a supporter` are kind nouns ``
- What it does in play: the kind decides what can be done with the thing.
- Where it is used: 43 corpus stories, 3987 lines; 34 repository stories, 1070 lines.
- Friction: e017-F40 (cannot-be-said)
- What else says the same: nothing.
- Verdict: keep. ADR-359 D1 made it explicit, and one entry names it, about something else.
- Ledger rows: L19.

### `settings` — A value given with a trait word
- What it is for: to give a trait word its value.
- What the guide promises: `website/src/app/chord/guide/world/kinds-traits-and-settings/content.mdx:51` reads `` `with` attaches settings to a trait adjective. The last token of each ``
- What it does in play: `rules/values.md` has the table. The value's type is not checked, and a capitalised name with no article is kept as words (K57).
- Where it is used: 41 corpus stories, 265 lines; 10 repository stories, 38 lines.
- Friction: e024-F34 (read-well), e024-F35 (said-awkwardly), e037-F24 (read-well)
- What else says the same: `with a = b` on a phrase, which joins two values with a second `with` where this joins them with `and`.
- Verdict: keep. There is nothing to trim. Left to mend: the value's type is not checked, and a capitalised name with no article is kept as words. How two values are joined is one question for the whole language, and Phase 15 has it.
- Ledger rows: L22.

### `list-setting` — A list as a value
- What it is for: to give a trait word several places.
- What the guide promises: nothing: no page shows a list in brackets.
- What it does in play: it is how `patrol` and `wanderer` take their rooms: `probes/tn-people` prints `Wren enters from the south.`
- Where it is used: 7 corpus stories, 7 lines; 1 repository stories, 1 lines.
- Friction: e041-F10 (wrong-silently)
- What else says the same: a list of rooms is written with commas and `and` for a backdrop, and after a colon for a vehicle's stops.
- Verdict: reword. David ruled on 2026-12-29 (R14): `with route` stays on the line, and the rooms go in an indented `route` section, one to a line, because a long route cannot be read inline. The bracketed list goes, and `allowed-rooms` and `forbidden-rooms` are written the same way. No guide page shows the form of today.
- Ledger rows: L24.

### `platform-trait` — A trait word on a thing
- What it is for: to give a thing something the platform knows how to do.
- What the guide promises: `website/src/app/chord/guide/world/kinds-traits-and-settings/content.mdx:4` reads `` (bundles of traits), while bare words like `scenery`, `wearable`, ``
- What it does in play: each word is examined below.
- Where it is used: 43 corpus stories, 2114 lines; 27 repository stories, 565 lines.
- Friction: none that names it.
- What else says the same: `own-trait-word`, which reads the same on purpose.
- Verdict: keep. It is on 2,114 corpus lines and reads as plain words.
- Ledger rows: L21.

### `trait-while` — A trait word that holds only sometimes
- What it is for: to have a trait word hold only sometimes.
- What the guide promises: `website/src/app/chord/guide/world/kinds-traits-and-settings/content.mdx:200` reads `` A trait can be conditional: `while` puts it under the control of a ``
- What it does in play: it is taken for `dark` on a room and for a story trait whose only clauses are `on every turn`. For every other word the compiler refuses it and gives advice that cannot be followed for a platform word.
- Where it is used: 10 corpus stories, 14 lines; 3 repository stories, 5 lines.
- Friction: none that names it.
- What else says the same: a story writes the trait always, and tests in a clause.
- Verdict: keep. There is nothing to trim. Left to mend: the guide promises `while` for any trait word, and the compiler takes it for two sorts. Six stories wanted it on `follower`.
- Ledger rows: L25.

### `singular-plural` — One or many
- What it is for: to say whether a name is written in the singular or the plural.
- What the guide promises: `website/src/app/chord/guide/world/creating-things/content.mdx:47` reads `` Every thing and every door says whether its name is written `singular` or ``
- What it does in play: `probes/tn-names` prints `clay pots, field mice, and a wall safe here.` The word also lets TAKE POT find the pots.
- Where it is used: 43 corpus stories, 2537 lines; 31 repository stories, 510 lines.
- Friction: e002-F5 (said-awkwardly), e002-F48 (said-awkwardly), e003-F2 (diagnostic-misled), e004-F42 (said-awkwardly), e009-F19 (said-awkwardly), e011-F6 (said-awkwardly), e015-F50 (said-awkwardly), e016-F23 (cannot-be-said), e017-F52 (said-awkwardly), e019-F36 (said-awkwardly), e020-F44 (said-awkwardly), e023-F57 (said-awkwardly), e027-F19 (said-awkwardly), e027-F44 (said-awkwardly), e030-F43 (said-awkwardly), e037-F7 (said-awkwardly), e037-F17 (platform-defect), e040-F40 (said-awkwardly)
- What else says the same: the kind line says it, and then every condition writes `is` whatever it said (`are` is refused).
- Verdict: reword. David ruled on 2026-12-29 (R5): `a` or `an` on the `create` line means one, and a thing created with `the`, `some` or no article says `singular` or `plural`, or the compiler asks. The corpus has 2,003 blocks that say `singular` and 534 that say `plural`. Every one of the 18 entries is a complaint, and none reads well. It changes ADR-409, by which every thing declares one of the two. A forgotten `plural` is still caught, which matters more after R4: `create the clay pots` left unmarked would be listed as "the clay pots", and only a line such as "The clay pots is fixed in place." would show the mistake.
- Ledger rows: L26.

### `singular-plural-of` — The other form of a name
- What it is for: to write the other form of a name when the rule cannot work it out.
- What the guide promises: `website/src/app/chord/guide/world/creating-things/content.mdx:66` reads `Where the rule cannot tell the other form, the compiler says so and asks`
- What it does in play: `probes/tn-names` prints `field mice`, and TAKE MOUSE takes them.
- Where it is used: 43 corpus stories, 455 lines; 13 repository stories, 25 lines.
- Friction: e002-F48 (said-awkwardly), e004-F42 (said-awkwardly), e015-F50 (said-awkwardly), e017-F52 (said-awkwardly), e020-F44 (said-awkwardly), e027-F44 (said-awkwardly), e040-F40 (said-awkwardly) A safe, a shelf and a knife each stop the compile until it is written.
- What else says the same: nothing.
- Verdict: reword. Keep it for an author who wants the other form, and stop asking for it. 266 blocks write `singular of`, nearly all for a thing there is only one of. A plural thing still needs it (`plural of field mouse`), because a player may type the singular.
- Ledger rows: L26.

### `proper` — A name that takes no article
- What it is for: to say that a name takes no article.
- What the guide promises: `website/src/app/chord/guide/world/people/content.mdx:5` reads `much as a person is. The create-line article is never read for`
- What it does in play: `probes/tn-names` prints `You can see a queen, harbour master, Tobias, a brine, clay pots, field mice, and a wall safe here.` `create the harbour master` with `proper` loses its article, and `create the queen` without it is "a queen". Neither says "the".
- Where it is used: 43 corpus stories, 267 lines; 12 repository stories, 66 lines.
- Friction: e012-F20 (diagnostic-misled), e016-F9 (diagnostic-misled), e025-F39 (platform-defect), e032-F23 (platform-defect), e044-F22 (said-awkwardly) Entries under `names` met the same want: `e003-F48`, `e017-F40`, `e025-F39`, `e026-F46`, `e028-F35`, `e032-F36`, `e033-F37`, `e036-F22`.
- What else says the same: the article on the `create` line. All 225 corpus people created with no article are `proper`, and none is not. Of the 51 created with one, 47 are not.
- Verdict: reword. Let the `create` line say it: `create Tobias` prints "Tobias", and `create the queen` prints with an article. What is missing is a name that always has "the". 15 corpus blocks are written with an article and marked `proper`, `the Constant Ellen` among them, and print with none. David ruled on 2026-12-29 (R4) that the article on the `create` line is printed as written, so `create the Constant Ellen` prints "the Constant Ellen" and `create some brine` prints "some brine". It changes David's ruling of 2026-07-18 in ADR-242, that the article is never read.
- Ledger rows: L27.

### `person-pronouns` — The pronouns of a person
- What it is for: to say which pronouns the story uses for a person.
- What the guide promises: `website/src/app/chord/guide/world/people/content.mdx:8` reads `` names the narration's pronoun set: one of `he`, `she`, `it`, `they`, ``
- What it does in play: the narration follows it. EXAMINE HER does not find the queen a turn after she was named: `probes/tn-names` prints `You can't see any such thing.`
- Where it is used: 43 corpus stories, 239 lines; 3 repository stories, 44 lines.
- Friction: none that names it. `e002-F19` is about it, under `names`.
- What else says the same: nothing.
- Verdict: keep. An unset person is "they", and nothing is guessed.
- Ledger rows: L28.

### `placement` — Placing a thing
- What it is for: to say where a thing is when the story begins.
- What the guide promises: `website/src/app/chord/guide/world/placing-and-wearing/content.mdx:1` reads `` Three placement forms position an entity when the story starts: `in` ``
- What it does in play: `probes/tn-where` prints `You can see a coin, a tin, a pouch, a crumb, a voice, and Dagny here.` In play a thing moved into a closed container stays where it was (K41), and "in the Yard" holds for a coin in the player's hand (K38).
- Where it is used: 43 corpus stories, 3161 lines; 33 repository stories, 737 lines.
- Friction: e001-F19 (diagnostic-misled), e002-F26 (diagnostic-misled), e002-F38 (cannot-be-said), e004-F15 (diagnostic-misled), e005-F19 (diagnostic-misled), e006-F15 (diagnostic-misled), e008-F34 (cannot-be-said), e010-F5 (said-awkwardly), e012-F20 (diagnostic-misled), e013-F42 (diagnostic-misled), e015-F28 (diagnostic-misled), e016-F9 (diagnostic-misled), e018-F34 (diagnostic-misled), e019-F9 (diagnostic-misled), e020-F13 (diagnostic-misled), e024-F33 (diagnostic-misled), e026-F21 (diagnostic-misled), e028-F7 (diagnostic-misled), e030-F18 (diagnostic-misled), e033-F17 (diagnostic-misled), e034-F14 (diagnostic-misled), e035-F1 (diagnostic-misled), e037-F8 (diagnostic-misled), e041-F1 (diagnostic-misled), e044-F22 (said-awkwardly)
- What else says the same: `starts in`, and `carries` from the holder's side.
- Verdict: reword. `in` and `on` take any declared name, as `names` says. `in Moss` should name the line it wants, which is `carries` on him.
- Ledger rows: L31.

### `placement-many` — One thing in many rooms
- What it is for: to have one piece of scenery in several rooms.
- What the guide promises: `website/src/app/chord/guide/world/placing-and-wearing/content.mdx:43` reads `A piece of scenery can be in several rooms at once: a ceiling that runs`
- What it does in play: `probes/tn-where` prints `Ivy, everywhere.` in both rooms.
- Where it is used: 27 corpus stories, 66 lines; 2 repository stories, 3 lines.
- Friction: e018-F5 (cannot-be-said)
- What else says the same: nothing.
- Verdict: keep.
- Ledger rows: L34.

### `starts-in` — Where a person starts
- What it is for: to say where a person starts.
- What the guide promises: `website/src/app/chord/guide/world/placing-and-wearing/content.mdx:2` reads `` puts it inside a room or container, `on` puts it on a supporter, and ``
- What it does in play: it does what `in` does. `probes/tn-doors` places its player with `in the Shop`, and the story begins there.
- Where it is used: 43 corpus stories, 44 lines; 30 repository stories, 43 lines.
- Friction: none that names it.
- What else says the same: `in <room>`, which 228 corpus people use against 44 who `starts in`. All 44 are playable.
- Verdict: keep. It and `in` do the same, and David ruled on 2026-12-29 that both are fine (R13).
- Ledger rows: L32.

### `wears-carries` — What a person starts with
- What it is for: to give a person what they start with.
- What the guide promises: `website/src/app/chord/guide/world/placing-and-wearing/content.mdx:30` reads `` What a character `carries` is visible to the player but not reachable: ``
- What it does in play: `probes/tn-people` prints `You can't reach the comb.` A thing can also be placed by its own `in` line, and then the carrying wins without a word.
- Where it is used: 36 corpus stories, 106 lines; 7 repository stories, 30 lines.
- Friction: e005-F38 (wrong-silently)
- What else says the same: `in <room>` on the thing.
- Verdict: keep. The compiler should refuse a thing placed twice.
- Ledger rows: L33.

### `starts-state` — How a thing starts
- What it is for: to start a thing open, locked, on or lit.
- What the guide promises: `website/src/app/chord/guide/world/starting-state/content.mdx:18` reads `Nine state words are accepted, each paired with the trait it`
- What it does in play: `probes/tn-rare` prints `The grinder switches off and closes.` It started on and open.
- Where it is used: 37 corpus stories, 119 lines; 6 repository stories, 13 lines.
- Friction: e016-F2 (said-awkwardly)
- What else says the same: a story's own states start at the first word of the list, and cannot be started elsewhere.
- Verdict: keep. There is nothing to trim. A thing's own states cannot be started elsewhere than at the first word; ADR-359 D8 proposes that and is not built.
- Ledger rows: L35.

### `scenery` — Scenery
- What it is for: to mark what belongs to the place and cannot be taken.
- What the guide promises: the word is used in the examples and never described.
- What it does in play: in a room it is not listed. On a supporter it is: `probes/tn-where` prints `On the bench you see a dish.`
- Where it is used: 43 corpus stories, 1857 lines; 21 repository stories, 425 lines.
- Friction: e002-F48 (said-awkwardly), e005-F15 (platform-defect), e011-F28 (read-well), e016-F4 (wrong-silently), e016-F36 (two-ways), e038-F33 (wrong-silently), e039-F47 (cannot-be-said)
- What else says the same: `unlisted`, which sounds as if it did that and does not.
- Verdict: keep. There is nothing to trim. Left to mend: scenery on a supporter or in a container is listed, and four entries expected it not to be.
- Ledger rows: L21.

### `holds` — How much a holder takes
- What it is for: to limit how much a holder takes.
- What the guide promises: `website/src/app/chord/guide/world/kinds-traits-and-settings/content.mdx:17` reads `` can hold is its own line, `holds <n>`, a whole number of things; without ``
- What it does in play: `probes/tn-common` prints `There's no room in the jar.`
- Where it is used: 26 corpus stories, 54 lines; 7 repository stories, 11 lines.
- Friction: e007-F20 (cannot-be-said), e008-F20 (cannot-be-said), e010-F14 (cannot-be-said), e041-F20 (platform-defect)
- What else says the same: nothing.
- Verdict: keep. Four stories wanted it on the player, where a limit of ten cannot be changed.
- Ledger rows: L38.

### `holder-words` — What a holder shows and lets go
- What it is for: `transparent` shows what is inside, `unlisted` keeps the contents out of the room's list, `open-inventory` lets the player take from a person.
- What the guide promises: `website/src/app/chord/guide/world/kinds-traits-and-settings/content.mdx:19` reads `` when closed is `transparent`: `` No page says what `unlisted` does.
- What it does in play: the crumb and the voice are both marked `unlisted`, and `probes/tn-where` prints `a crumb, a voice, and Dagny here.`
- Where it is used: 10 corpus stories, 11 lines; 2 repository stories, 24 lines.
- Friction: e004-F35 (wrong-silently), e016-F4 (wrong-silently), e018-F6 (wrong-silently), e019-F19 (wrong-silently), e025-F5 (read-well), e028-F16 (wrong-silently), e038-F22 (wrong-silently), e041-F30 (wrong-silently), e042-F28 (platform-defect)
- What else says the same: `scenery` does keep a thing out of the list.
- Verdict: keep. There is nothing to trim, and a second word would add to the language. `unlisted` was decided for holders on 2026-09-06, and ADR-369 confirmed on 2026-10-13 that it does nothing on a loose thing. Left to mend: it compiles there in silence, and eight stories wrote it so.
- Ledger rows: L40, L41, L42.

### `openable-lockable` — Things that open and lock
- What it is for: to make a thing that opens, or locks with a key.
- What the guide promises: `website/src/app/chord/guide/world/starting-state/content.mdx:2` reads `thing starts unlocked, a switchable thing starts off, and an openable`
- What it does in play: `probes/tn-rare` prints `You unlock the shutter with the brass key, and it swings open.`
- Where it is used: 37 corpus stories, 100 lines; 13 repository stories, 37 lines.
- Friction: e002-F40 (diagnostic-misled), e004-F32 (read-well), e005-F14 (platform-defect), e007-F8 (cannot-be-said), e007-F9 (diagnostic-misled)
- What else says the same: nothing.
- Verdict: keep. One lock takes one key, and the message for a second key should say so.
- Ledger rows: L43.

### `opens-closes-when` — Things that open or close themselves
- What it is for: to have a thing open when it is unlocked, or close when it is switched off.
- What the guide promises: nothing: no page shows either line.
- What it does in play: `probes/tn-rare` prints `The grinder switches off and closes.`
- Where it is used: 0 corpus stories, 0 lines; 1 repository stories, 2 lines.
- Friction: none that names it.
- What else says the same: an `after` clause with `change`: `probes/tn-doors` prints `The shutter is already open.` after UNLOCK alone.
- Verdict: keep. ADR-392 D4 decided it and it is fully built. The examination proposed a cut, because no corpus story used it and an `after` clause has the same effect. That proposal is withdrawn: David called the question very concerning (R8). What is left is that no guide page shows the two lines.
- Ledger rows: L44.

### `wearable` — Things to wear
- What it is for: to make a thing that can be worn, and to say where.
- What the guide promises: `website/src/app/chord/guide/world/placing-and-wearing/content.mdx:4` reads `` room. Two more lines dress and equip an actor. `wears` puts a wearable ``
- What it does in play: `probes/tn-common` prints `You're already wearing the cap on your head.`
- Where it is used: 16 corpus stories, 26 lines; 8 repository stories, 29 lines.
- Friction: none that names it.
- What else says the same: nothing.
- Verdict: keep.
- Ledger rows: L45.

### `food-drink` — Food and drink
- What it is for: to make a thing that is eaten or drunk, in one go or several.
- What the guide promises: `website/src/app/chord/guide/world/kinds-traits-and-settings/content.mdx:36` reads `` `servings <n>`, a whole number of bites or sips; without the line it has ``
- What it does in play: `probes/tn-common` prints `You eat some of the loaf.` and, a turn later, `probes/tn-common` prints `You eat the loaf.`
- Where it is used: 16 corpus stories, 28 lines; 9 repository stories, 35 lines.
- Friction: e003-F25 (wrong-silently)
- What else says the same: nothing.
- Verdict: keep. A vessel that is drunk from and filled again cannot be said: the drink takes the bowl out of the story.
- Ledger rows: L46.

### `readable` — Things to read
- What it is for: to make a thing that can be read.
- What the guide promises: nothing of the bare word; the page on topics shows `readable with text`.
- What it does in play: without its text it prints a heading and stops: `probes/tn-common` prints `The card reads:` With it, `probes/tn-common` prints `OPEN`
- Where it is used: 38 corpus stories, 149 lines; 11 repository stories, 33 lines.
- Friction: e001-F22 (wrong-silently), e002-F14 (wrong-silently), e007-F17 (platform-defect), e010-F12 (wrong-silently), e013-F8 (wrong-silently), e014-F24 (platform-defect), e015-F46 (platform-defect), e016-F24 (wrong-silently), e018-F46 (said-awkwardly), e024-F40 (said-awkwardly), e025-F13 (wrong-silently), e027-F20 (wrong-silently), e029-F31 (wrong-silently), e030-F42 (wrong-silently), e032-F16 (wrong-silently), e034-F17 (wrong-silently), e037-F17 (platform-defect)
- What else says the same: the description, which 60 of the 149 readable things were left to rely on.
- Verdict: keep. There is nothing to trim. Left to mend: with no text it prints a heading and nothing under it, and 21 of the 43 stories wrote it bare.
- Ledger rows: L47.

### `enter-climb` — Things to get into and climb
- What it is for: to make a thing the player can get into, onto or up.
- What the guide promises: the words stand in examples and are not described.
- What it does in play: `probes/tn-common` prints `You get into the stool.` It is a supporter, so the word should be "onto". SIT is not a verb.
- Where it is used: 7 corpus stories, 15 lines; 4 repository stories, 25 lines.
- Friction: e030-F44 (platform-defect)
- What else says the same: nothing.
- Verdict: keep. The wrong word is a fault of the platform's line and not of the form.
- Ledger rows: L48.

### `hiding` — Hidden things and hiding places
- What it is for: to hide a thing until it is searched for, and to make a place to hide.
- What the guide promises: `website/src/app/chord/guide/behavior/on-and-after/content.mdx:152` reads `` held. `look under <thing>` reveals the `concealed` things it holds, as ``
- What it does in play: `probes/tn-where` prints `Hidden here, you discover: a bee.` A concealed thing in a closed container is not hidden once it is opened: `probes/tn-where` prints `In the tin you see a pin.` And `probes/tn-common` prints `(You're hiding behind the curtain.)`
- Where it is used: 4 corpus stories, 5 lines; 2 repository stories, 4 lines.
- Friction: e005-F14 (platform-defect), e011-F28 (read-well), e014-F4 (platform-defect)
- What else says the same: nothing.
- Verdict: keep. A player who hides and then walks away stays hidden, which is the platform's to mend.
- Ledger rows: L49.

### `tools` — Things to cut, dig and burn
- What it is for: to make a thing that can be cut, dug or burnt, and to say with what.
- What the guide promises: `website/src/app/chord/guide/world/kinds-traits-and-settings/content.mdx:65` reads `` exactly one implementation, an `on the player cutting` clause, its own or ``
- What it does in play: `probes/tn-common` prints `You need the knife to cut the rope.` and then `probes/tn-common` prints `The rope parts.`
- Where it is used: 3 corpus stories, 7 lines; 2 repository stories, 2 lines.
- Friction: none that names it.
- What else says the same: nothing.
- Verdict: keep.
- Ledger rows: L50.

### `push-pull` — Things to push and pull
- What it is for: to make a thing the player can push or pull.
- What the guide promises: the words stand in examples and are not described.
- What it does in play: `probes/tn-common` prints `You push the crate.`
- Where it is used: 7 corpus stories, 20 lines; 8 repository stories, 17 lines.
- Friction: none that names it.
- What else says the same: nothing.
- Verdict: keep.
- Ledger rows: L21.

### `switches-power` — Things that switch on, and what powers them
- What it is for: to make a thing that switches on, and to say what powers it.
- What the guide promises: `website/src/app/chord/guide/world/kinds-traits-and-settings/content.mdx:164` reads `it runs only while every one of them is inside it, so taking the cell`
- What it does in play: `probes/tn-common` prints `The lamp switches on, banishing the darkness.`
- Where it is used: 11 corpus stories, 16 lines; 7 repository stories, 12 lines.
- Friction: e020-F19 (platform-defect), e020-F34 (read-well)
- What else says the same: nothing.
- Verdict: keep. `powered by` reads well (`e020-F34`). TAKE ALL takes the cell out of the lamp in the player's hand.
- Ledger rows: L35, L55.

### `dials` — Dials
- What it is for: to make a dial out of a thing's states.
- What the guide promises: `website/src/app/chord/guide/world/kinds-traits-and-settings/content.mdx:72` reads `` A fourth adjective makes a dial out of states. `settable` on a thing whose ``
- What it does in play: `probes/tn-common` prints `You set the dial to high.` and `probes/tn-common` prints `The dial goes to low or high.`
- Where it is used: 8 corpus stories, 15 lines; 1 repository stories, 1 lines.
- Friction: e002-F6 (said-awkwardly), e009-F1 (platform-defect), e012-F1 (platform-defect), e038-F8 (cannot-be-said), e038-F10 (platform-defect)
- What else says the same: nothing.
- Verdict: keep. K19, that it stops working after UNDO, is a platform fault. Two stories wanted figures as states.
- Ledger rows: L51.

### `prices` — Things for sale
- What it is for: to put a price on a thing.
- What the guide promises: `website/src/app/chord/guide/world/kinds-traits-and-settings/content.mdx:119` reads `` A price is a setting too. `costs 3 credits` lets the player `buy`, ``
- What it does in play: `probes/tn-rare` prints `You can't afford the golden bar.` and `probes/tn-rare` prints `You buy the ration bar.` The golden bar had just been taken for nothing.
- Where it is used: 2 corpus stories, 7 lines; 1 repository stories, 2 lines.
- Friction: e004-F28 (read-well), e016-F33 (wrong-silently)
- What else says the same: nothing.
- Verdict: keep. The page should say that a price does not stop the player taking the thing.
- Ledger rows: L52.

### `attached` — Things fixed to others
- What it is for: to fix one thing to another.
- What the guide promises: `website/src/app/chord/guide/world/kinds-traits-and-settings/content.mdx:142` reads `` A thing can be fixed to another. `attached to the sorting machine` ``
- What it does in play: `probes/tn-rare` prints `The placard is fixed to the counter top.` and `probes/tn-rare` prints `You pull the placard free of the counter top.` It gives the thing no place: the tag is `attached to the brass key`, and X TAG finds nothing, even with the key in hand.
- Where it is used: 1 corpus stories, 1 lines; 1 repository stories, 2 lines.
- Friction: e003-F26 (wrong-silently), e004-F6 (wrong-silently), e004-F32 (read-well), e007-F17 (platform-defect), e016-F3 (wrong-silently), e031-F36 (two-ways), e038-F11 (said-awkwardly)
- What else says the same: `scenery` for what never comes off, and a supporter for what hangs.
- Verdict: keep, until ADR-381 is built. It decided on 2026-10-22 that this form goes, with a connections extension in its place, and this report adds nothing to that. A placard that is pulled free is a feature today, and the extension is not built. A thing that is part of another and travels with it is still wanted by four stories, and neither the form nor ADR-381's two replacements gives it to something carried and closed.
- Ledger rows: L53.

### `breakable` — Things that break
- What it is for: to make a thing that breaks when it is hit, or when it falls.
- What the guide promises: `website/src/app/chord/guide/world/kinds-traits-and-settings/content.mdx:180` reads `` A thing can break. `breakable` lets attacking break it, and it stays ``
- What it does in play: `probes/tn-rare` prints `The sample jar hits the floor and breaks.` and the clause on `breaking` then speaks. The broken jar is listed and examined as it was.
- Where it is used: 1 corpus stories, 1 lines; 2 repository stories, 2 lines.
- Friction: none that names it.
- What else says the same: nothing.
- Verdict: keep.
- Ledger rows: L54.

### `light` — Lamps
- What it is for: to make a thing that gives light.
- What the guide promises: `website/src/app/chord/guide/world/kinds-traits-and-settings/content.mdx:157` reads `` A light can be lit and put out. A plain `light-source` gives light; ``
- What it does in play: `probes/tn-common` prints `The lamp switches on, banishing the darkness.`
- Where it is used: 18 corpus stories, 24 lines; 6 repository stories, 10 lines.
- Friction: none that names it.
- What else says the same: nothing.
- Verdict: keep.
- Ledger rows: L55.

### `smell-loud` — Things that smell or sound
- What it is for: to give a thing a smell or a noise.
- What the guide promises: one page names `loud`, for sounds that carry; `smelly` is on none.
- What it does in play: `probes/tn-rare` prints `You smell a cheese.` and `probes/tn-rare` prints `You hear a clock.` The words say that there is one, and an author's own words need a clause.
- Where it is used: 0 corpus stories, 0 lines; 2 repository stories, 5 lines.
- Friction: none that names it.
- What else says the same: nothing.
- Verdict: keep.
- Ledger rows: L56.

### `senses` — What a person can see and hear
- What it is for: to say what a person can see in the dark, and hear.
- What the guide promises: `website/src/app/chord/guide/world/kinds-traits-and-settings/content.mdx:176` reads `` A person can see in the dark: `night-vision` lets them examine and take ``
- What it does in play: the robot sees the dark cellar and Ives does not: `probes/tn-people` prints `It is pitch dark. You are likely to be eaten by a grue.` and, as the robot, `probes/tn-people` prints `A cellar.`
- Where it is used: 7 corpus stories, 7 lines; 2 repository stories, 2 lines.
- Friction: none that names it.
- What else says the same: nothing.
- Verdict: keep.
- Ledger rows: L57, L221.

### `combat` — Fighting
- What it is for: to let the player fight, with health, skill and weapons.
- What the guide promises: `website/src/app/chord/guide/vocabulary/use/content.mdx:9` reads `` skill 40`, the NPC library's `guard`/`patrol`/…), `use scoring` the ranks ``
- What it does in play: `probes/tn-rare` prints `You have slain the sentry!` in one blow.
- Where it is used: 0 corpus stories, 0 lines; 2 repository stories, 7 lines.
- Friction: none that names it.
- What else says the same: nothing.
- Verdict: keep. It belongs to an extension, so an author who does not fight never meets it.
- Ledger rows: L58.

### `movers` — Guards, wanderers, patrols and followers
- What it is for: to have a person guard a way, wander, walk a round, or follow.
- What the guide promises: the people page does not name them; `website/src/app/chord/guide/vocabulary/use/content.mdx:9` reads `` skill 40`, the NPC library's `guard`/`patrol`/…), `use scoring` the ranks `` and gives none of their fields.
- What it does in play: `probes/tn-people` prints `Moss follows you.` and `probes/tn-people` prints `Wren enters from the north.` A guard only speaks in its room.
- Where it is used: 8 corpus stories, 8 lines; 3 repository stories, 8 lines.
- Friction: e001-F2 (said-awkwardly), e003-F3 (said-awkwardly), e005-F24 (platform-defect), e006-F6 (cannot-be-said), e009-F14 (diagnostic-misled), e015-F13 (cannot-be-said), e017-F17 (said-awkwardly), e017-F33 (said-awkwardly), e020-F4 (said-awkwardly), e021-F27 (read-well), e031-F5 (said-awkwardly), e033-F3 (read-well), e041-F10 (wrong-silently)
- What else says the same: a goal with `seek` or `move to`, which can wait for a condition and cannot repeat.
- Verdict: keep. There is nothing to trim. Left to mend: `follower` takes no `while`, and the fields of a patrol are on no guide page.
- Ledger rows: L59.

### `playable` — Who may be played
- What it is for: to say who may be played.
- What the guide promises: `website/src/app/chord/guide/world/the-player-role/content.mdx:25` reads `A bare composition word marking a character eligible for the role. It is`
- What it does in play: the robot takes over when the mirror is touched: `probes/tn-people` prints `You can see Moss, Wren, a pack horse, Oona, and Ives here.` The clause `on every turn` in the block of whoever is being played does not run: "Ives thinks." is printed only once the robot is played.
- Where it is used: 43 corpus stories, 44 lines; 34 repository stories, 35 lines.
- Friction: e019-F23 (wrong-silently)
- What else says the same: `before the game starts` with `change the player to`, which names the same person again.
- Verdict: keep. `playable` says who may hold the role, and the start block says who holds it first. 42 of the 43 corpus stories have one playable person, and in 32 the block holds the one line and nothing else. The examination proposed that one playable person be the player without it. David ruled against that on 2026-12-29 (R6): being playable and being the player are two facts, and the role can move to any playable actor.
- Ledger rows: L214. L6, the start block, stays with `start-block`.

### `description` — The description
- What it is for: to say what the player sees when they look.
- What the guide promises: the examples show it; the page on prose has the rules.
- What it does in play: `probes/tn-names` prints `A stone quay.`
- Where it is used: 43 corpus stories, 5620 lines; 34 repository stories, 2614 lines.
- Friction: none that names it.
- What else says the same: `readable with text`, where the two say the same words.
- Verdict: keep. It is on 5,620 corpus lines with nothing against it.
- Ledger rows: L36.

## Entries that name no form of the area

- **The list of what is carried loses its articles (K10).** `e002-F51` What you are carrying; `e009-F24` What I am carrying; `e011-F24` Seven things in hand; `e013-F26` A list that loses its articles; `e019-F47` "a hand lamp, grey blanket, brown loaf"; `e023-F36` What you are carrying; `e027-F26` Two carried things; `e034-F39` What the page is carrying; `e037-F41` A letter, bucket, twist of corn; `e038-F25` What you are carrying; `e039-F42` What you are carrying; `e044-F34` A list that loses its articles.
- **One of its kind, and named so.** `e003-F48` The factor, not a factor; `e028-F35` The number four, not a number four; `e033-F37` The mayor listed as a mayor; `e036-F22` The queen is here.
- **A substance, or a store that does not run out.** `e041-F31` Some tallow; `e026-F47` One cake out of the bag; `e037-F38` What is in the bucket.
- **In and on.** `e018-F13` Something in a hole; `e025-F38` In the rack or on the rack; `e036-F25` Putting a bead in a notch, or on the frame.
- **A thing that is taken first is reported twice.** `e025-F40` Taking it twice; `e028-F41` Taken twice in one command; `e044-F53` Taken twice on the way to the pan; `e044-F32` Hands full, and nothing said; `e011-F50` Reading the book on the shelf.
- **What a room lists.** `e008-F45` Mr Pomfret, twice; `e021-F30` You see yourself on the line; `e031-F37` The label that LOOK leaves out; `e034-F36` Left to right along the shelf.
- **Giving and taking.** `e014-F41` Taking the band from Tia; `e024-F22` What you need cannot be given to the wrong person; `e032-F17` Whoever is given a thing hands it back.
- **Who the player is, and how the story speaks of them.** `e009-F25` I take the torch, and "You take the torch"; `e017-F30` Only a man is stopped by the reeds; `e020-F8` A player character called you.
- **A person who is a voice, or not ready.** `e028-F15` Someone who is only a voice on the telephone; `e031-F30` The professor waits in the lodge.
- **The rest.** `e002-F39` The dial on the hatbox; `e015-F41` Where the story has drifted from what I meant; `e028-F22` Both sides of the case weigh the same; `e032-F12` A number on a tag.

These name a form of another area, and touch this one: `e008-F44` taking two things at once: A black dress: Taken; `e017-F28` change the player as a change of shape: Changing into a heron; `e021-F21` change to the design: Five slugs, and one was the wrong weight; `e024-F45` label for each thing when several are taken: a sextant: Taken.; `e041-F37` `drop all`, one line for each thing: You put everything down; `e017-F32` here, below change the player: Here, after changing the player; `e006-F42` the refusal for a person who is not here: You can't see any tam here; `e026-F22` `are` in a condition: Two plural things; `e029-F19` a plural thing in a condition: The doors are open; `e026-F23` a noun that is not counted: Things that are stuff; `e031-F17` in Exchange Street: A place whose name has no article; `e008-F21` a person who is dead: A dead woman; `e009-F39` a dead person: Dr Voss is a coat; `e012-F19` a person who is dead at the start: Len is dead.

## The first survey, checked

| What it said | Now |
|---|---|
| 30 stories met placing a thing in a room whose name has no `the` | the count stands. "Is refused or never matches" becomes "is refused": the placement line is refused, and it is an arm of `select on` that never matches |
| 11 stories met `is` after a plural name | confirmed: `e002`, `e003`, `e009`, `e011`, `e019`, `e023`, `e026`, `e027`, `e029`, `e030`, `e037`. Phase 12 has the condition itself |
| 2,532 `singular` or `plural` words and 455 corrections | confirmed: 2,537 blocks, 455 of them with `of` |
| 43 copies of `before the game starts` with `change the player to` | confirmed, and sharpened: 32 of them hold nothing else |
| Reduction 7, names as written | kept. The survey did not say when `create the coin` prints "a coin" and when "the coin", which is what R4 asks |
| Reduction 9, no opening ritual | withdrawn, by David's ruling (R6) |

## Questions for David

Each is put to him alone, with its code, and his answer goes in [`../rulings.md`](../rulings.md).

1. **How a name says which article it takes.** Answered: as written (R4).
2. **When a block has to say `singular` or `plural`.** Answered: only where the article does not tell (R5).
3. **Whether the one `playable` person is the player.** Answered: no, the two stay apart (R6).
4. **What `unlisted` should mean.** Withdrawn. It keeps its meaning (R7, R10).
5. **Whether `opens when unlocked` and `closes when switched off` can go.** Withdrawn (R8).
6. **Whether a name works on any line, with or without its article.** Answered: yes (R12).
7. **Whether `starts in` folds into `in`.** Answered: both stay (R13).
8. **How a list of rooms is written on a person.** Answered: in an indented section of its own, and no longer in brackets (R14).
