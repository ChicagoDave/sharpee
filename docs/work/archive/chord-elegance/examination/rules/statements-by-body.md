# Which statement works in which body

Written by `node docs/work/chord-elegance/tools/matrix.mjs --set statements`. Do not edit the tables by hand.

Each statement was put in each kind of body, between two phrases, in a story of its own, and played at seed 42. The templates are in [`../matrix/`](../matrix/). 41 bodies, 59 statements, 2419 pairs: 320 refused, 1835 ran, 10 in part, 208 silent, 46 failed. 0 with no outcome.

**R** ran, with its effect seen. **P** ran in part: its effect was seen, and a phrase beside it was lost. **S** silent: accepted, with no effect seen. **F** failed: the story did not load, or a rule failed in play. **·** refused by the compiler.

## The bodies

1. a thing's `on` clause (`thing-on`)
2. a thing's `after` clause (`thing-after`)
3. a trait's `on` clause (`trait-on`)
4. a trait's `after` clause (`trait-after`)
5. a person's `on` clause (`person-on`)
6. a person's `after` clause (`person-after`)
7. a room's `after the player entering` (`room-after`)
8. a region's `after the player entering` (`region-after`)
9. the story header's `on every turn` (`story-every-turn`)
10. a thing's `on every turn` (`thing-every-turn`)
11. a person's `on every turn` (`person-every-turn`)
12. a trait's `on every turn` (`trait-every-turn`)
13. a region's `on every turn` (`region-every-turn`)
14. `after hearing <a sound>` (`hearing-sound`)
15. `after hearing <a line>` (`hearing-line`)
16. a sequence step (`sequence-step`)
17. a timer's `meanwhile` (`timer-meanwhile`)
18. `when <timer> expires` (`timer-expires`)
19. `when <thing> moves` (`when-moves`)
20. a machine state's `on enter` (`machine-enter`)
21. a machine state's `on exit` (`machine-exit`)
22. a topic row (`topic-row`)
23. a greeting's `first time` (`greeting-first`)
24. a greeting's `on return` (`greeting-return`)
25. a greeting's `on leaving` (`greeting-leaving`)
26. an exchange's `answer` (`exchange-answer`)
27. an exchange's `on silence` (`exchange-silence`)
28. an initiative's `on silence` (`initiative-silence`)
29. a conversation's beat (`conversation-beat`)
30. a conversation's `on parting` (`conversation-parting`)
31. a conversation's `on resuming` (`conversation-resuming`)
32. a conversation's `conclusion` (`conversation-conclusion`)
33. a goal's steps (`goal-step`)
34. a story action's body (`action-body`)
35. a story action's topic row (`action-topic`)
36. `before the game starts` (`start-block`)
37. `when the game starts` (`opening-block`)
38. inside `each` (`inside-each`)
39. an arm of `select on` (`select-arm`)
40. an arm of `select cycling` (`strategy-arm`)
41. inside `first time` (`first-time-body`)

## The table

| Statement | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 | 21 | 22 | 23 | 24 | 25 | 26 | 27 | 28 | 29 | 30 | 31 | 32 | 33 | 34 | 35 | 36 | 37 | 38 | 39 | 40 | 41 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `refuse <phrase>` | R | · | R | · | R | · | · | · | S | S | S | S | S | · | · | S | S | · | · | S | S | R | S | S | S | S | S | S | S | S | S | S | · | R | R | S | · | · | · | · | · |
| `refuse when <condition>` | R | · | R | · | R | · | · | · | S | S | S | S | S | · | · | S | S | · | · | S | S | R | S | S | S | S | S | S | S | S | S | S | · | R | R | S | · | · | · | · | · |
| `<thing> must be …` | R | · | R | · | R | · | · | · | S | S | S | S | S | · | · | S | S | · | · | S | S | R | S | S | S | S | S | S | S | S | S | S | · | R | R | S | · | · | · | · | · |
| `phrase <name>` | R | R | R | R | R | R | R | R | R | R | R | R | S | R | R | R | R | R | R | R | R | R | R | R | R | R | S | R | R | R | R | R | · | R | R | · | · | R | R | R | R |
| `phrase <name>` with its text under it | R | R | R | R | R | R | R | R | R | R | R | R | S | R | R | R | · | R | R | R | R | R | R | R | R | R | S | R | R | R | R | R | · | R | · | · | · | R | R | R | R |
| `emit <event>`, heard by a machine | R | R | R | R | R | R | R | R | S | S | S | S | S | S | R | S | S | S | R | S | S | R | R | R | R | R | S | S | R | R | R | R | · | R | R | · | · | R | R | R | R |
| `emit <event>`, raised | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | S | R | R | R | R | R | · | R | R | · | · | R | R | R | R |
| `set <thing>'s <field> to …` | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | S | R | R | R | R | R | · | R | R | R | · | R | R | R | R |
| `set <counter> to …` | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | S | R | R | R | R | R | · | R | R | R | · | R | R | R | R |
| `change mood to …` | F | F | F | F | R | R | F | F | S | S | R | S | S | R | R | S | S | S | F | S | S | R | R | R | R | R | S | R | R | R | R | R | · | F | F | · | · | F | F | F | F |
| `change mood to …`, a turn later | F | F | F | F | S | S | F | F | S | S | S | S | S | S | S | S | S | S | F | S | S | S | S | S | S | S | S | R | S | S | S | S | · | F | F | F | · | F | F | F | F |
| `change feeling toward …` | F | F | F | F | R | R | F | F | S | S | R | S | S | R | R | S | S | S | F | S | S | R | R | R | R | R | S | R | R | R | R | R | · | F | F | F | · | F | F | F | F |
| `change the player to …` | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | S | R | R | R | R | R | · | R | R | R | · | R | R | R | R |
| `change <thing> to <state>` | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | S | R | R | R | R | R | · | R | R | R | · | R | R | R | R |
| `change the story to <state>` | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | S | R | R | R | R | R | · | R | R | R | · | R | R | R | R |
| `move <thing> to <place>` | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | S | R | R | R | R | R | S | R | R | R | · | R | R | R | R |
| `move <thing> here` | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | S | R | R | R | R | R | · | R | R | R | · | R | R | R | R |
| `move <thing> offstage` | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | S | R | R | R | R | R | · | R | R | R | · | R | R | R | R |
| `move <thing> to a random adjacent room` | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | S | R | R | R | R | R | · | R | R | R | · | R | R | R | R |
| `make <person> know <topic>` | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | S | R | R | R | R | R | · | R | R | F | · | R | R | R | R |
| `make <person> remember <thing>` | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | S | R | R | R | R | R | · | R | R | R | · | R | R | R | R |
| `make <person> forget <thing>` | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | S | R | R | R | R | R | · | R | R | R | · | R | R | R | R |
| `make <person> remember for <n> turns` | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | S | R | R | R | R | R | · | R | R | R | · | R | R | R | R |
| `make <person> stop remembering` | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | S | R | R | R | R | R | · | R | R | R | · | R | R | R | R |
| `make <person> wear <thing>` | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | S | R | R | R | R | R | · | R | R | R | · | R | R | R | R |
| `make <person> take off <thing>` | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | S | R | R | R | R | R | · | R | R | R | · | R | R | R | R |
| `start <timer>` | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | S | R | R | R | R | R | · | R | R | R | · | R | R | R | R |
| `restart <timer>` | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | S | R | R | R | R | R | · | R | R | R | · | R | R | R | R |
| `stop <timer>` | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | S | R | R | R | R | R | · | R | R | R | · | R | R | R | R |
| `reset <timer>` | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | S | R | R | R | R | R | · | R | R | R | · | R | R | R | R |
| `interrupt <timer>` | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | S | R | R | R | R | R | · | R | R | R | · | R | R | R | R |
| `start <vehicle>` | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | S | R | R | R | R | R | S | R | R | R | · | R | R | R | R |
| `send <vehicle> to <place>` | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | S | R | R | R | R | R | · | R | R | R | · | R | R | R | R |
| `kill the player` | R | R | R | R | R | R | R | R | R | R | R | R | S | R | R | R | R | R | R | R | R | P | R | R | R | R | S | P | R | P | R | R | · | R | R | S | · | R | R | R | R |
| `<person> takes <thing>` | · | R | · | R | · | R | R | R | R | R | R | R | R | R | R | · | R | R | R | · | · | R | R | R | R | R | S | R | R | R | R | R | · | · | · | · | · | R | R | R | R |
| `remove <thing>` | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | S | R | R | R | R | R | S | R | R | R | · | R | R | R | R |
| `award <score>` | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | S | R | R | R | R | R | · | R | R | R | · | R | R | R | R |
| `raise <counter> by <n>` | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | S | R | R | R | R | R | · | R | R | R | · | R | R | R | R |
| `lower <counter> by <n>` | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | S | R | R | R | R | R | · | R | R | R | · | R | R | R | R |
| `win <phrase>` | R | R | R | R | R | R | R | R | R | R | R | R | S | R | R | R | R | R | R | R | R | P | R | R | R | R | S | P | R | P | R | R | · | R | R | S | · | R | R | R | R |
| `lose <phrase>` | R | R | R | R | R | R | R | R | R | R | R | R | S | R | R | R | R | R | R | R | R | P | R | R | R | R | S | P | R | P | R | R | · | R | R | S | · | R | R | R | R |
| `then asks <exchange>` | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | R | R | R | F | R | S | R | R | S | R | R | · | · | · | · | · | · | · | · | · |
| `then invites <exchange>` | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | R | R | R | F | R | S | R | R | S | R | R | · | · | · | · | · | · | · | · | · |
| `deflect to "<topic>"` | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | S | R | R | F | R | S | P | R | S | R | R | · | · | · | · | · | · | · | · | · |
| `leave` | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | R | R | R | F | R | S | S | R | S | R | R | · | · | · | · | · | · | · | · | · |
| `hold their tongue` | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | S | · | · | · | · | · | · | · | · | · | · | · | · | · |
| `select on <value>` | R | R | R | R | R | R | R | R | R | R | R | R | S | R | R | R | R | R | R | R | R | R | R | R | R | R | S | R | R | R | R | R | · | R | R | S | · | R | R | R | R |
| `select cycling` | R | R | R | R | R | R | R | R | R | R | R | R | S | R | R | R | R | R | R | R | R | R | R | R | R | R | S | R | R | R | R | R | · | R | R | S | · | R | R | R | R |
| `first time` | R | R | R | R | R | R | R | R | R | R | R | R | S | R | R | R | S | S | R | S | S | R | R | R | S | R | S | R | R | R | R | R | · | S | S | S | · | R | R | R | R |
| `each <condition>` | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | S | R | R | R | R | R | · | R | R | R | · | R | R | R | R |
| `play sound` | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | S | R | R | R | R | R | · | R | R | S | · | R | R | R | R |
| `play music` | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | S | R | R | R | R | R | · | R | R | S | · | R | R | R | R |
| `play ambient` | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | S | R | R | R | R | R | · | R | R | S | · | R | R | R | R |
| `stop music` | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | S | R | R | R | R | R | · | R | R | S | · | R | R | R | R |
| `stop ambient` | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | S | R | R | R | R | R | · | R | R | S | · | R | R | R | R |
| `show image` | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | S | R | R | R | R | R | · | R | R | S | · | R | R | R | R |
| `hide image` | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | S | R | R | R | R | R | · | R | R | S | · | R | R | R | R |
| `transition <name>` | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | S | R | R | R | R | R | · | R | R | S | · | R | R | R | R |
| `clear` | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | R | S | R | R | R | R | R | · | R | R | S | · | R | R | R | R |

## What is lost, by cause

"Met by" names the confirmed failure and the friction entries that met it. **New** means that no story met it.

| Cause | What happens | Pairs | Met by |
|---|---|---|---|
| `never-runs` | The body never runs. | 58 | K12, e013-F17, e015-F54, e020-F16, e028-F37, e040-F42, e042-F32, e044-F15 |
| `refusal-ignored-answer` | A refusal is accepted, says nothing, and the body carries on. | 3 | K44, e032-F13 |
| `refusal-ignored` | A refusal is accepted, says nothing, and the body carries on. | 54 | **New** |
| `mood-drifts` | The mood is changed, and is gone a turn later. | 14 | K2, e001-F25, e003-F31, e005-F27, e008-F12, e009-F12, e010-F21, e011-F20, e015-F32, e016-F12, e018-F23, e020-F15, e023-F44, e024-F17, e026-F17, e028-F17, e029-F16, e031-F11, e035-F16, e036-F45, e037-F26, e038-F20, e039-F19, e040-F18, e044-F2 |
| `no-character-start` | The story compiles and does not load. | 3 | **New** |
| `no-character-quiet` | The rule fails without a word, and every phrase of the body is lost with it. | 27 | **New** |
| `no-character` | The body has no person to change, and the rule fails. | 39 | K42, e013-F13, e022-F4, e023-F20, e026-F16, e034-F3, e036-F20 |
| `region-words` | The body runs and its words are lost. | 8 | K8, e001-F26, e005-F26, e006-F21, e007-F6, e009-F23, e011-F22, e015-F34, e017-F55, e033-F46, e037-F27, e038-F19, e039-F21, e041-F17 |
| `machine-deaf` | The event is raised, and a machine does not hear it. | 12 | e006-F3, e044-F9 |
| `first-time-action` | What is under `first time` never runs. | 2 | e011-F4, e035-F9 |
| `first-time-lost` | What is under `first time` never runs. | 5 | **New** |
| `row-ends` | The story ends, and the row's own phrase is lost. | 9 | **New** |
| `leaving-row` | The row is not part of the conversation when it runs, and the rule fails. | 4 | **New** |
| `deflect-lost` | Of the row's own phrase and what it deflects to, only one is said. | 3 | **New** |
| `parting-moves` | The conversation is over, and the statement does nothing. | 3 | **New** |
| `initiative-leave` | The statement does nothing. | 1 | **New** |
| `silence-kept` | The statement is there to say nothing, so there is nothing to see. | 1 | as meant |
| `goal-words` | The line is read as an act of the person's own: `remove` is taking clothes off, `start` is switching on, `move … to` is putting. | 3 | **New** |
| `before-play` | The story is over before the first command, and its words are lost. | 3 | **New** |
| `before-play-words` | A plain `phrase` is refused here, and one inside another block is accepted and lost. | 3 | **New** |
| `before-play-media` | Nothing is played or shown. | 9 | e038-F17 |

## Every pair that was silent, ran in part or failed

| Body | Statement | Outcome | What was seen | Cause |
|---|---|---|---|---|
| `thing-on` | `change-mood` | failed | One of the story's rules failed here: `change mood`/`change feeling` targets a character-model person. (line 79) | `no-character` |
| `thing-on` | `mood-lasts` | failed | One of the story's rules failed here: `change mood`/`change feeling` targets a character-model person. (line 79) | `no-character` |
| `thing-on` | `change-feeling` | failed | One of the story's rules failed here: `change mood`/`change feeling` targets a character-model person. (line 79) | `no-character` |
| `thing-after` | `change-mood` | failed | One of the story's rules failed here: `change mood`/`change feeling` targets a character-model person. (line 79) | `no-character` |
| `thing-after` | `mood-lasts` | failed | One of the story's rules failed here: `change mood`/`change feeling` targets a character-model person. (line 79) | `no-character` |
| `thing-after` | `change-feeling` | failed | One of the story's rules failed here: `change mood`/`change feeling` targets a character-model person. (line 79) | `no-character` |
| `trait-on` | `change-mood` | failed | One of the story's rules failed here: `change mood`/`change feeling` targets a character-model person. (line 60) | `no-character` |
| `trait-on` | `mood-lasts` | failed | One of the story's rules failed here: `change mood`/`change feeling` targets a character-model person. (line 60) | `no-character` |
| `trait-on` | `change-feeling` | failed | One of the story's rules failed here: `change mood`/`change feeling` targets a character-model person. (line 60) | `no-character` |
| `trait-after` | `change-mood` | failed | One of the story's rules failed here: `change mood`/`change feeling` targets a character-model person. (line 60) | `no-character` |
| `trait-after` | `mood-lasts` | failed | One of the story's rules failed here: `change mood`/`change feeling` targets a character-model person. (line 60) | `no-character` |
| `trait-after` | `change-feeling` | failed | One of the story's rules failed here: `change mood`/`change feeling` targets a character-model person. (line 60) | `no-character` |
| `person-on` | `mood-lasts` | silent | no effect | `mood-drifts` |
| `person-after` | `mood-lasts` | silent | no effect | `mood-drifts` |
| `room-after` | `change-mood` | failed | One of the story's rules failed here: `change mood`/`change feeling` targets a character-model person. (line 41) | `no-character` |
| `room-after` | `mood-lasts` | failed | One of the story's rules failed here: `change mood`/`change feeling` targets a character-model person. (line 41) | `no-character` |
| `room-after` | `change-feeling` | failed | One of the story's rules failed here: `change mood`/`change feeling` targets a character-model person. (line 41) | `no-character` |
| `region-after` | `change-mood` | failed | One of the story's rules failed here: `change mood`/`change feeling` targets a character-model person. (line 52) | `no-character` |
| `region-after` | `mood-lasts` | failed | One of the story's rules failed here: `change mood`/`change feeling` targets a character-model person. (line 52) | `no-character` |
| `region-after` | `change-feeling` | failed | One of the story's rules failed here: `change mood`/`change feeling` targets a character-model person. (line 52) | `no-character` |
| `story-every-turn` | `refuse` | silent | the phrase after it is still said | `refusal-ignored` |
| `story-every-turn` | `refuse-when` | silent | the phrase after it is still said | `refusal-ignored` |
| `story-every-turn` | `must` | silent | the phrase after it is still said | `refusal-ignored` |
| `story-every-turn` | `emit-to-machine` | silent | no effect | `machine-deaf` |
| `story-every-turn` | `change-mood` | silent | the phrase before it is lost too | `no-character-quiet` |
| `story-every-turn` | `mood-lasts` | silent | the phrase before it is lost too | `no-character-quiet` |
| `story-every-turn` | `change-feeling` | silent | the phrase before it is lost too | `no-character-quiet` |
| `thing-every-turn` | `refuse` | silent | the phrase after it is still said | `refusal-ignored` |
| `thing-every-turn` | `refuse-when` | silent | the phrase after it is still said | `refusal-ignored` |
| `thing-every-turn` | `must` | silent | the phrase after it is still said | `refusal-ignored` |
| `thing-every-turn` | `emit-to-machine` | silent | no effect | `machine-deaf` |
| `thing-every-turn` | `change-mood` | silent | the phrase before it is lost too | `no-character-quiet` |
| `thing-every-turn` | `mood-lasts` | silent | the phrase before it is lost too | `no-character-quiet` |
| `thing-every-turn` | `change-feeling` | silent | the phrase before it is lost too | `no-character-quiet` |
| `person-every-turn` | `refuse` | silent | the phrase after it is still said | `refusal-ignored` |
| `person-every-turn` | `refuse-when` | silent | the phrase after it is still said | `refusal-ignored` |
| `person-every-turn` | `must` | silent | the phrase after it is still said | `refusal-ignored` |
| `person-every-turn` | `emit-to-machine` | silent | no effect | `machine-deaf` |
| `person-every-turn` | `mood-lasts` | silent | no effect | `mood-drifts` |
| `trait-every-turn` | `refuse` | silent | the phrase after it is still said | `refusal-ignored` |
| `trait-every-turn` | `refuse-when` | silent | the phrase after it is still said | `refusal-ignored` |
| `trait-every-turn` | `must` | silent | the phrase after it is still said | `refusal-ignored` |
| `trait-every-turn` | `emit-to-machine` | silent | no effect | `machine-deaf` |
| `trait-every-turn` | `change-mood` | silent | the phrase before it is lost too | `no-character-quiet` |
| `trait-every-turn` | `mood-lasts` | silent | the phrase before it is lost too | `no-character-quiet` |
| `trait-every-turn` | `change-feeling` | silent | the phrase before it is lost too | `no-character-quiet` |
| `region-every-turn` | `refuse` | silent | no effect | `refusal-ignored` |
| `region-every-turn` | `refuse-when` | silent | no effect | `refusal-ignored` |
| `region-every-turn` | `must` | silent | no effect | `refusal-ignored` |
| `region-every-turn` | `phrase` | silent | no effect | `region-words` |
| `region-every-turn` | `phrase-prose` | silent | no effect | `region-words` |
| `region-every-turn` | `emit-to-machine` | silent | no effect | `machine-deaf` |
| `region-every-turn` | `change-mood` | silent | no effect | `no-character-quiet` |
| `region-every-turn` | `mood-lasts` | silent | no effect | `no-character-quiet` |
| `region-every-turn` | `change-feeling` | silent | no effect | `no-character-quiet` |
| `region-every-turn` | `kill` | silent | the story ends, and its words are lost | `region-words` |
| `region-every-turn` | `win` | silent | the story ends, and its words are lost | `region-words` |
| `region-every-turn` | `lose` | silent | the story ends, and its words are lost | `region-words` |
| `region-every-turn` | `select-on` | silent | no effect | `region-words` |
| `region-every-turn` | `select-strategy` | silent | no effect | `region-words` |
| `region-every-turn` | `first-time` | silent | no effect | `region-words` |
| `hearing-sound` | `emit-to-machine` | silent | no effect | `machine-deaf` |
| `hearing-sound` | `mood-lasts` | silent | no effect | `mood-drifts` |
| `hearing-line` | `mood-lasts` | silent | no effect | `mood-drifts` |
| `sequence-step` | `refuse` | silent | the phrase after it is still said | `refusal-ignored` |
| `sequence-step` | `refuse-when` | silent | the phrase after it is still said | `refusal-ignored` |
| `sequence-step` | `must` | silent | the phrase after it is still said | `refusal-ignored` |
| `sequence-step` | `emit-to-machine` | silent | no effect | `machine-deaf` |
| `sequence-step` | `change-mood` | silent | the phrase before it is lost too | `no-character-quiet` |
| `sequence-step` | `mood-lasts` | silent | the phrase before it is lost too | `no-character-quiet` |
| `sequence-step` | `change-feeling` | silent | the phrase before it is lost too | `no-character-quiet` |
| `timer-meanwhile` | `refuse` | silent | the phrase after it is still said | `refusal-ignored` |
| `timer-meanwhile` | `refuse-when` | silent | the phrase after it is still said | `refusal-ignored` |
| `timer-meanwhile` | `must` | silent | the phrase after it is still said | `refusal-ignored` |
| `timer-meanwhile` | `emit-to-machine` | silent | no effect | `machine-deaf` |
| `timer-meanwhile` | `change-mood` | silent | the phrase before it is lost too | `no-character-quiet` |
| `timer-meanwhile` | `mood-lasts` | silent | the phrase before it is lost too | `no-character-quiet` |
| `timer-meanwhile` | `change-feeling` | silent | the phrase before it is lost too | `no-character-quiet` |
| `timer-meanwhile` | `first-time` | silent | no effect | `first-time-lost` |
| `timer-expires` | `emit-to-machine` | silent | no effect | `machine-deaf` |
| `timer-expires` | `change-mood` | silent | the phrase before it is lost too | `no-character-quiet` |
| `timer-expires` | `mood-lasts` | silent | the phrase before it is lost too | `no-character-quiet` |
| `timer-expires` | `change-feeling` | silent | the phrase before it is lost too | `no-character-quiet` |
| `timer-expires` | `first-time` | silent | no effect | `first-time-lost` |
| `when-moves` | `change-mood` | failed | One of the story's rules failed here: `change mood`/`change feeling` targets a character-model person. (line 83) | `no-character` |
| `when-moves` | `mood-lasts` | failed | One of the story's rules failed here: `change mood`/`change feeling` targets a character-model person. (line 83) | `no-character` |
| `when-moves` | `change-feeling` | failed | One of the story's rules failed here: `change mood`/`change feeling` targets a character-model person. (line 83) | `no-character` |
| `machine-enter` | `refuse` | silent | the phrase after it is still said | `refusal-ignored` |
| `machine-enter` | `refuse-when` | silent | the phrase after it is still said | `refusal-ignored` |
| `machine-enter` | `must` | silent | the phrase after it is still said | `refusal-ignored` |
| `machine-enter` | `emit-to-machine` | silent | no effect | `machine-deaf` |
| `machine-enter` | `change-mood` | silent | the phrase before it is lost too | `no-character-quiet` |
| `machine-enter` | `mood-lasts` | silent | the phrase before it is lost too | `no-character-quiet` |
| `machine-enter` | `change-feeling` | silent | the phrase before it is lost too | `no-character-quiet` |
| `machine-enter` | `first-time` | silent | no effect | `first-time-lost` |
| `machine-exit` | `refuse` | silent | the phrase after it is still said | `refusal-ignored` |
| `machine-exit` | `refuse-when` | silent | the phrase after it is still said | `refusal-ignored` |
| `machine-exit` | `must` | silent | the phrase after it is still said | `refusal-ignored` |
| `machine-exit` | `emit-to-machine` | silent | no effect | `machine-deaf` |
| `machine-exit` | `change-mood` | silent | the phrase before it is lost too | `no-character-quiet` |
| `machine-exit` | `mood-lasts` | silent | the phrase before it is lost too | `no-character-quiet` |
| `machine-exit` | `change-feeling` | silent | the phrase before it is lost too | `no-character-quiet` |
| `machine-exit` | `first-time` | silent | no effect | `first-time-lost` |
| `topic-row` | `mood-lasts` | silent | no effect | `mood-drifts` |
| `topic-row` | `kill` | in part | the phrase after it is lost | `row-ends` |
| `topic-row` | `win` | in part | the phrase after it is lost | `row-ends` |
| `topic-row` | `lose` | in part | the phrase after it is lost | `row-ends` |
| `topic-row` | `deflect` | silent | no effect | `deflect-lost` |
| `greeting-first` | `refuse` | silent | the phrase after it is still said | `refusal-ignored` |
| `greeting-first` | `refuse-when` | silent | the phrase after it is still said | `refusal-ignored` |
| `greeting-first` | `must` | silent | the phrase after it is still said | `refusal-ignored` |
| `greeting-first` | `mood-lasts` | silent | no effect | `mood-drifts` |
| `greeting-return` | `refuse` | silent | the phrase after it is still said | `refusal-ignored` |
| `greeting-return` | `refuse-when` | silent | the phrase after it is still said | `refusal-ignored` |
| `greeting-return` | `must` | silent | the phrase after it is still said | `refusal-ignored` |
| `greeting-return` | `mood-lasts` | silent | no effect | `mood-drifts` |
| `greeting-leaving` | `refuse` | silent | the phrase after it is still said | `refusal-ignored` |
| `greeting-leaving` | `refuse-when` | silent | the phrase after it is still said | `refusal-ignored` |
| `greeting-leaving` | `must` | silent | the phrase after it is still said | `refusal-ignored` |
| `greeting-leaving` | `mood-lasts` | silent | no effect | `mood-drifts` |
| `greeting-leaving` | `then-asks` | failed | One of the story's rules failed here: Conversation statement `then-open` outside dialogue dispatch. (line 455) | `leaving-row` |
| `greeting-leaving` | `then-invites` | failed | One of the story's rules failed here: Conversation statement `then-open` outside dialogue dispatch. (line 455) | `leaving-row` |
| `greeting-leaving` | `deflect` | failed | One of the story's rules failed here: Conversation statement `deflect` outside dialogue dispatch. (line 455) | `leaving-row` |
| `greeting-leaving` | `leave` | failed | One of the story's rules failed here: Conversation statement `leave` outside dialogue dispatch. (line 455) | `leaving-row` |
| `greeting-leaving` | `first-time` | silent | no effect | `first-time-lost` |
| `exchange-answer` | `refuse` | silent | the phrase after it is still said | `refusal-ignored-answer` |
| `exchange-answer` | `refuse-when` | silent | the phrase after it is still said | `refusal-ignored-answer` |
| `exchange-answer` | `must` | silent | the phrase after it is still said | `refusal-ignored-answer` |
| `exchange-answer` | `mood-lasts` | silent | no effect | `mood-drifts` |
| `exchange-silence` | `refuse` | silent | no effect | `never-runs` |
| `exchange-silence` | `refuse-when` | silent | no effect | `never-runs` |
| `exchange-silence` | `must` | silent | no effect | `never-runs` |
| `exchange-silence` | `phrase` | silent | no effect | `never-runs` |
| `exchange-silence` | `phrase-prose` | silent | no effect | `never-runs` |
| `exchange-silence` | `emit-to-machine` | silent | no effect | `never-runs` |
| `exchange-silence` | `emit` | silent | no effect | `never-runs` |
| `exchange-silence` | `set-field` | silent | no effect | `never-runs` |
| `exchange-silence` | `set-counter` | silent | no effect | `never-runs` |
| `exchange-silence` | `change-mood` | silent | no effect | `never-runs` |
| `exchange-silence` | `mood-lasts` | silent | no effect | `never-runs` |
| `exchange-silence` | `change-feeling` | silent | no effect | `never-runs` |
| `exchange-silence` | `change-player` | silent | no effect | `never-runs` |
| `exchange-silence` | `change-state` | silent | no effect | `never-runs` |
| `exchange-silence` | `change-story` | silent | no effect | `never-runs` |
| `exchange-silence` | `move-to` | silent | no effect | `never-runs` |
| `exchange-silence` | `move-here` | silent | no effect | `never-runs` |
| `exchange-silence` | `move-offstage` | silent | no effect | `never-runs` |
| `exchange-silence` | `move-random` | silent | no effect | `never-runs` |
| `exchange-silence` | `make-know` | silent | no effect | `never-runs` |
| `exchange-silence` | `make-remember` | silent | no effect | `never-runs` |
| `exchange-silence` | `make-forget` | silent | no effect | `never-runs` |
| `exchange-silence` | `remember-for` | silent | no effect | `never-runs` |
| `exchange-silence` | `stop-remembering` | silent | no effect | `never-runs` |
| `exchange-silence` | `make-wear` | silent | no effect | `never-runs` |
| `exchange-silence` | `make-take-off` | silent | no effect | `never-runs` |
| `exchange-silence` | `start-timer` | silent | no effect | `never-runs` |
| `exchange-silence` | `restart-timer` | silent | no effect | `never-runs` |
| `exchange-silence` | `stop-timer` | silent | no effect | `never-runs` |
| `exchange-silence` | `reset-timer` | silent | no effect | `never-runs` |
| `exchange-silence` | `interrupt-timer` | silent | no effect | `never-runs` |
| `exchange-silence` | `start-vehicle` | silent | no effect | `never-runs` |
| `exchange-silence` | `send` | silent | no effect | `never-runs` |
| `exchange-silence` | `kill` | silent | no effect | `never-runs` |
| `exchange-silence` | `acting` | silent | no effect | `never-runs` |
| `exchange-silence` | `remove` | silent | no effect | `never-runs` |
| `exchange-silence` | `award` | silent | no effect | `never-runs` |
| `exchange-silence` | `raise` | silent | no effect | `never-runs` |
| `exchange-silence` | `lower` | silent | no effect | `never-runs` |
| `exchange-silence` | `win` | silent | no effect | `never-runs` |
| `exchange-silence` | `lose` | silent | no effect | `never-runs` |
| `exchange-silence` | `then-asks` | silent | no effect | `never-runs` |
| `exchange-silence` | `then-invites` | silent | no effect | `never-runs` |
| `exchange-silence` | `deflect` | silent | no effect | `never-runs` |
| `exchange-silence` | `leave` | silent | no effect | `never-runs` |
| `exchange-silence` | `select-on` | silent | no effect | `never-runs` |
| `exchange-silence` | `select-strategy` | silent | no effect | `never-runs` |
| `exchange-silence` | `first-time` | silent | no effect | `never-runs` |
| `exchange-silence` | `each` | silent | no effect | `never-runs` |
| `exchange-silence` | `play-sound` | silent | no effect | `never-runs` |
| `exchange-silence` | `play-music` | silent | no effect | `never-runs` |
| `exchange-silence` | `play-ambient` | silent | no effect | `never-runs` |
| `exchange-silence` | `stop-music` | silent | no effect | `never-runs` |
| `exchange-silence` | `stop-ambient` | silent | no effect | `never-runs` |
| `exchange-silence` | `show-image` | silent | no effect | `never-runs` |
| `exchange-silence` | `hide-image` | silent | no effect | `never-runs` |
| `exchange-silence` | `transition` | silent | no effect | `never-runs` |
| `exchange-silence` | `clear` | silent | no effect | `never-runs` |
| `initiative-silence` | `refuse` | silent | the phrase after it is still said | `refusal-ignored` |
| `initiative-silence` | `refuse-when` | silent | the phrase after it is still said | `refusal-ignored` |
| `initiative-silence` | `must` | silent | the phrase after it is still said | `refusal-ignored` |
| `initiative-silence` | `emit-to-machine` | silent | no effect | `machine-deaf` |
| `initiative-silence` | `kill` | in part | the phrase after it is lost | `row-ends` |
| `initiative-silence` | `win` | in part | the phrase after it is lost | `row-ends` |
| `initiative-silence` | `lose` | in part | the phrase after it is lost | `row-ends` |
| `initiative-silence` | `deflect` | in part | the phrase after it is lost | `deflect-lost` |
| `initiative-silence` | `leave` | silent | no effect | `initiative-leave` |
| `initiative-silence` | `hold-tongue` | silent | no effect | `silence-kept` |
| `conversation-beat` | `refuse` | silent | the phrase after it is still said | `refusal-ignored` |
| `conversation-beat` | `refuse-when` | silent | the phrase after it is still said | `refusal-ignored` |
| `conversation-beat` | `must` | silent | the phrase after it is still said | `refusal-ignored` |
| `conversation-beat` | `mood-lasts` | silent | no effect | `mood-drifts` |
| `conversation-parting` | `refuse` | silent | the phrase after it is still said | `refusal-ignored` |
| `conversation-parting` | `refuse-when` | silent | the phrase after it is still said | `refusal-ignored` |
| `conversation-parting` | `must` | silent | the phrase after it is still said | `refusal-ignored` |
| `conversation-parting` | `mood-lasts` | silent | no effect | `mood-drifts` |
| `conversation-parting` | `kill` | in part | the phrase after it is lost | `row-ends` |
| `conversation-parting` | `win` | in part | the phrase after it is lost | `row-ends` |
| `conversation-parting` | `lose` | in part | the phrase after it is lost | `row-ends` |
| `conversation-parting` | `then-asks` | silent | no effect | `parting-moves` |
| `conversation-parting` | `then-invites` | silent | no effect | `parting-moves` |
| `conversation-parting` | `deflect` | silent | no effect | `deflect-lost` |
| `conversation-parting` | `leave` | silent | no effect | `parting-moves` |
| `conversation-resuming` | `refuse` | silent | the phrase after it is still said | `refusal-ignored` |
| `conversation-resuming` | `refuse-when` | silent | the phrase after it is still said | `refusal-ignored` |
| `conversation-resuming` | `must` | silent | the phrase after it is still said | `refusal-ignored` |
| `conversation-resuming` | `mood-lasts` | silent | no effect | `mood-drifts` |
| `conversation-conclusion` | `refuse` | silent | the phrase after it is still said | `refusal-ignored` |
| `conversation-conclusion` | `refuse-when` | silent | the phrase after it is still said | `refusal-ignored` |
| `conversation-conclusion` | `must` | silent | the phrase after it is still said | `refusal-ignored` |
| `conversation-conclusion` | `mood-lasts` | silent | no effect | `mood-drifts` |
| `goal-step` | `move-to` | silent | no effect | `goal-words` |
| `goal-step` | `start-vehicle` | silent | no effect | `goal-words` |
| `goal-step` | `remove` | silent | no effect | `goal-words` |
| `action-body` | `change-mood` | failed | One of the story's rules failed here: `change mood`/`change feeling` targets a character-model person. (line 457) | `no-character` |
| `action-body` | `mood-lasts` | failed | One of the story's rules failed here: `change mood`/`change feeling` targets a character-model person. (line 457) | `no-character` |
| `action-body` | `change-feeling` | failed | One of the story's rules failed here: `change mood`/`change feeling` targets a character-model person. (line 457) | `no-character` |
| `action-body` | `first-time` | silent | no effect | `first-time-action` |
| `action-topic` | `change-mood` | failed | One of the story's rules failed here: `change mood`/`change feeling` targets a character-model person. (line 460) | `no-character` |
| `action-topic` | `mood-lasts` | failed | One of the story's rules failed here: `change mood`/`change feeling` targets a character-model person. (line 460) | `no-character` |
| `action-topic` | `change-feeling` | failed | One of the story's rules failed here: `change mood`/`change feeling` targets a character-model person. (line 460) | `no-character` |
| `action-topic` | `first-time` | silent | no effect | `first-time-action` |
| `start-block` | `refuse` | silent | no effect | `refusal-ignored` |
| `start-block` | `refuse-when` | silent | no effect | `refusal-ignored` |
| `start-block` | `must` | silent | no effect | `refusal-ignored` |
| `start-block` | `mood-lasts` | failed | does not load: Error running the tree: `change mood`/`change feeling` targets a character-model person. (line 584) | `no-character-start` |
| `start-block` | `change-feeling` | failed | does not load: Error running the tree: `change mood`/`change feeling` targets a character-model person. (line 584) | `no-character-start` |
| `start-block` | `make-know` | failed | does not load: Error running the tree: `make … know` names a character with a character line. (line 584) | `no-character-start` |
| `start-block` | `kill` | silent | no effect | `before-play` |
| `start-block` | `win` | silent | the story ends, and its words are lost | `before-play` |
| `start-block` | `lose` | silent | the story ends, and its words are lost | `before-play` |
| `start-block` | `select-on` | silent | no effect | `before-play-words` |
| `start-block` | `select-strategy` | silent | no effect | `before-play-words` |
| `start-block` | `first-time` | silent | no effect | `before-play-words` |
| `start-block` | `play-sound` | silent | no effect | `before-play-media` |
| `start-block` | `play-music` | silent | no effect | `before-play-media` |
| `start-block` | `play-ambient` | silent | no effect | `before-play-media` |
| `start-block` | `stop-music` | silent | no effect | `before-play-media` |
| `start-block` | `stop-ambient` | silent | no effect | `before-play-media` |
| `start-block` | `show-image` | silent | no effect | `before-play-media` |
| `start-block` | `hide-image` | silent | no effect | `before-play-media` |
| `start-block` | `transition` | silent | no effect | `before-play-media` |
| `start-block` | `clear` | silent | no effect | `before-play-media` |
| `inside-each` | `change-mood` | failed | One of the story's rules failed here: `change mood`/`change feeling` targets a character-model person. (line 80) | `no-character` |
| `inside-each` | `mood-lasts` | failed | One of the story's rules failed here: `change mood`/`change feeling` targets a character-model person. (line 80) | `no-character` |
| `inside-each` | `change-feeling` | failed | One of the story's rules failed here: `change mood`/`change feeling` targets a character-model person. (line 80) | `no-character` |
| `select-arm` | `change-mood` | failed | One of the story's rules failed here: `change mood`/`change feeling` targets a character-model person. (line 81) | `no-character` |
| `select-arm` | `mood-lasts` | failed | One of the story's rules failed here: `change mood`/`change feeling` targets a character-model person. (line 81) | `no-character` |
| `select-arm` | `change-feeling` | failed | One of the story's rules failed here: `change mood`/`change feeling` targets a character-model person. (line 81) | `no-character` |
| `strategy-arm` | `change-mood` | failed | One of the story's rules failed here: `change mood`/`change feeling` targets a character-model person. (line 80) | `no-character` |
| `strategy-arm` | `mood-lasts` | failed | One of the story's rules failed here: `change mood`/`change feeling` targets a character-model person. (line 80) | `no-character` |
| `strategy-arm` | `change-feeling` | failed | One of the story's rules failed here: `change mood`/`change feeling` targets a character-model person. (line 80) | `no-character` |
| `first-time-body` | `change-mood` | failed | One of the story's rules failed here: `change mood`/`change feeling` targets a character-model person. (line 80) | `no-character` |
| `first-time-body` | `mood-lasts` | failed | One of the story's rules failed here: `change mood`/`change feeling` targets a character-model person. (line 80) | `no-character` |
| `first-time-body` | `change-feeling` | failed | One of the story's rules failed here: `change mood`/`change feeling` targets a character-model person. (line 80) | `no-character` |

## Why the compiler refuses

| Statement | Refused in | Codes |
|---|---|---|
| `refuse <phrase>` | 15 | `parse.react-refusal`, `parse.goal-step`, `parse.opening-statement` |
| `refuse when <condition>` | 15 | `parse.react-refusal`, `parse.goal-step`, `parse.opening-statement` |
| `<thing> must be …` | 15 | `parse.react-refusal`, `parse.goal-step`, `parse.opening-statement` |
| `phrase <name>` | 3 | `parse.goal-step`, `analysis.start-block-narration`, `parse.opening-statement` |
| `phrase <name>` with its text under it | 5 | `analysis.missing-phrase`, `parse.goal-step`, `analysis.start-block-narration`, `parse.opening-statement` |
| `emit <event>`, heard by a machine | 3 | `parse.goal-step`, `analysis.start-block-narration`, `parse.opening-statement` |
| `emit <event>`, raised | 3 | `parse.goal-step`, `analysis.start-block-narration`, `parse.opening-statement` |
| `set <thing>'s <field> to …` | 2 | `analysis.unknown-entity`, `parse.opening-statement` |
| `set <counter> to …` | 2 | `analysis.unknown-entity`, `parse.opening-statement` |
| `change mood to …` | 3 | `parse.goal-step`, `analysis.start-block-narration`, `parse.opening-statement` |
| `change mood to …`, a turn later | 2 | `parse.goal-step`, `parse.opening-statement` |
| `change feeling toward …` | 2 | `parse.goal-step`, `parse.opening-statement` |
| `change the player to …` | 2 | `parse.goal-step`, `parse.opening-statement` |
| `change <thing> to <state>` | 2 | `parse.goal-step`, `parse.opening-statement` |
| `change the story to <state>` | 2 | `parse.goal-step`, `parse.opening-statement` |
| `move <thing> to <place>` | 1 | `parse.opening-statement` |
| `move <thing> here` | 2 | `analysis.unknown-entity`, `parse.opening-statement` |
| `move <thing> offstage` | 2 | `analysis.unknown-entity`, `parse.opening-statement` |
| `move <thing> to a random adjacent room` | 2 | `analysis.unknown-entity`, `parse.opening-statement` |
| `make <person> know <topic>` | 2 | `analysis.act-slot-shape`, `parse.opening-statement` |
| `make <person> remember <thing>` | 2 | `analysis.act-slot-shape`, `parse.opening-statement` |
| `make <person> forget <thing>` | 2 | `analysis.act-slot-shape`, `parse.opening-statement` |
| `make <person> remember for <n> turns` | 2 | `analysis.act-slot-shape`, `parse.opening-statement` |
| `make <person> stop remembering` | 2 | `analysis.act-slot-shape`, `parse.opening-statement` |
| `make <person> wear <thing>` | 2 | `analysis.act-slot-shape`, `parse.opening-statement` |
| `make <person> take off <thing>` | 2 | `analysis.act-slot-shape`, `parse.opening-statement` |
| `start <timer>` | 2 | `analysis.unknown-entity`, `parse.opening-statement` |
| `restart <timer>` | 2 | `parse.goal-step`, `parse.opening-statement` |
| `stop <timer>` | 2 | `analysis.unknown-entity`, `parse.opening-statement` |
| `reset <timer>` | 2 | `parse.goal-step`, `parse.opening-statement` |
| `interrupt <timer>` | 2 | `parse.goal-step`, `parse.opening-statement` |
| `start <vehicle>` | 1 | `parse.opening-statement` |
| `send <vehicle> to <place>` | 2 | `parse.goal-step`, `parse.opening-statement` |
| `kill the player` | 2 | `analysis.unknown-entity`, `parse.opening-statement` |
| `<person> takes <thing>` | 11 | `analysis.act-in-intercept`, `parse.goal-step`, `parse.opening-statement` |
| `remove <thing>` | 1 | `parse.opening-statement` |
| `award <score>` | 2 | `parse.goal-step`, `parse.opening-statement` |
| `raise <counter> by <n>` | 2 | `analysis.unknown-entity`, `parse.opening-statement` |
| `lower <counter> by <n>` | 2 | `analysis.unknown-entity`, `parse.opening-statement` |
| `win <phrase>` | 2 | `parse.goal-step`, `parse.opening-statement` |
| `lose <phrase>` | 2 | `parse.goal-step`, `parse.opening-statement` |
| `then asks <exchange>` | 30 | `parse.then-context`, `parse.goal-step`, `parse.opening-statement` |
| `then invites <exchange>` | 30 | `parse.then-context`, `parse.goal-step`, `parse.opening-statement` |
| `deflect to "<topic>"` | 30 | `parse.deflect-context`, `parse.goal-step`, `parse.opening-statement` |
| `leave` | 30 | `parse.leave-context`, `parse.goal-step`, `parse.opening-statement` |
| `hold their tongue` | 40 | `parse.hold-tongue-context`, `parse.topics-response`, `parse.greetings-response`, `parse.exchange-response`, `parse.exchange-empty`, `parse.conversation-body`, `parse.conversation-no-beat`, `parse.conversation-no-conclusion`, `parse.goal-step`, `parse.opening-statement` |
| `select on <value>` | 2 | `parse.goal-step`, `parse.opening-statement` |
| `select cycling` | 2 | `parse.goal-step`, `parse.opening-statement` |
| `first time` | 2 | `parse.goal-step`, `parse.opening-statement` |
| `each <condition>` | 2 | `parse.goal-step`, `parse.opening-statement` |
| `play sound` | 2 | `parse.goal-step`, `parse.opening-statement` |
| `play music` | 2 | `parse.goal-step`, `parse.opening-statement` |
| `play ambient` | 2 | `parse.goal-step`, `parse.opening-statement` |
| `stop music` | 2 | `analysis.unknown-entity`, `parse.opening-statement` |
| `stop ambient` | 2 | `analysis.unknown-entity`, `parse.opening-statement` |
| `show image` | 2 | `analysis.act-slot-shape`, `parse.opening-statement` |
| `hide image` | 2 | `analysis.act-slot-shape`, `parse.opening-statement` |
| `transition <name>` | 2 | `parse.goal-step`, `parse.opening-statement` |
| `clear` | 2 | `parse.goal-step`, `parse.opening-statement` |

<!-- written by hand below -->

## The rules this shows

Read from the table on 2026-12-29. Most statements work in most bodies: 1,835 of the 2,099 pairs the compiler accepts ran. The 264 that did not fall into a few plain rules.

1. **A refusal works in an `on` clause, an action's body and a topic row, and nowhere else.** The compiler refuses it where the deed is already done, such as an `after` clause. Everywhere else it accepts the line, says nothing, and carries on: `on every turn`, a sequence step, a timer's `meanwhile`, a machine's `on enter` and `on exit`, greetings, answers, initiative rows, every row of a conversation, and `before the game starts`. That is 57 pairs. Only the answer was known (K44).
2. **`change mood` and `change feeling` work only where the body belongs to a person, and how they fail depends on the body.** In a clause the player sees "One of the story's rules failed here" (K42). In `on every turn`, a sequence, a timer or a machine nothing is said at all, and every phrase of that body is lost too. In `before the game starts` the story compiles and does not load.
3. **A mood that is changed does not last.** In 14 of the 15 bodies where `change mood` worked it was gone a turn later (K2).
4. **A machine hears an event only from what the player's command sets off.** The event itself is raised in every body where it was tried. From `on every turn`, a sequence, a timer, another machine, `after hearing <a sound>` or an initiative row, no machine moves.
5. **`first time` is accepted and never runs in six kinds of body:** a story action, its topic row, a timer (`meanwhile` and `when … expires`), a machine and a greeting's `on leaving`. It runs in every clause, in a sequence, and in the other talking rows. The guide offers it in any behaviour body.
6. **A region's `on every turn` runs without its voice** (K8). Everything but words works there, sounds and pictures included. A story can be won there, and the player is not told.
7. **Ending the story in a talking row loses the row's words.** With `win`, `lose` or `kill` in a topic row, an initiative row or `on parting`, the ending is told and the row's own phrase is not. In greetings, answers, beats and conclusions both are told.
8. **The talking statements do not work in every talking row, though the compiler takes them in all of them.**
   - `on leaving` in a greeting runs when the talk is over, so `then asks`, `then invites`, `deflect` and `leave` fail there with a rule failure.
   - In `on parting` the same four do nothing.
   - `deflect` beside a phrase: a topic row says only the phrase, an initiative row says only what it deflects to, and a greeting says both.
9. **A goal takes other statements for the person's own acts.** `remove the brick` has Rook try to take the brick off, and "Rook aren't wearing the brick." is printed every turn. `start the cart` is switching on, and `move the parcel to the Barn` is putting it somewhere.
10. **`before the game starts` refuses a plain `phrase` and accepts one inside `select` or `first time`,** where it is lost. `win` there ends the story before the first command.
11. **Text written under a `phrase` is not read in a timer's `meanwhile` or in an action's topic row.** The compiler says the phrase is not declared, which does not name the cause.
12. **A character may not act in a sequence, a machine or an action's body.** The compiler says so, and its message names where a character may.

## What this answers

The first survey suspected that many failures come from one rule that holds in one place and not in another. They do. Much of it follows one line: some bodies run as part of the player's command, and some run on the story's own clock. On the story's clock a refusal, the message of a rule that failed and a machine's hearing are all lost, and the author is told none of it. The talking rows and `before the game starts` have gaps of their own, which that line does not explain.

## What was not tried

- One statement with one wording was tried in each pair. A pair that ran shows that the statement works there, not that every wording of it does.
- `hold their tongue` leaves nothing to see, so its one accepted pair counts as silent.
- `on silence` in an exchange never ran here at all, so its 58 pairs say nothing about the statements.
