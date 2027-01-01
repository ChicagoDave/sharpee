# What authors of different kinds of story cannot write

Written in Phase 23, 2026-12-30, for Chord 4.5.0. "Variant stories" is read as David confirmed it on 2026-12-29 (R1): stories of many different kinds and shapes. It is not one story with several versions, and not text that varies from one playing to the next.

The evidence is the 211 entries marked "cannot be said" in the logs of the 48 stories, 180 from the first 43 and 31 from the five of Phase 21, with the ten area reports and two new probes, `probes/vs-parlour` and `probes/vs-two-leads`. Each entry is under one gap below, and each gap says which kinds of story it bears on. A gap was looked up in the platform's code only where a line of code is cited. Elsewhere the mark is a judgement from the logs and the area reports.

## In short

- **Every genre David named can be written today.** All fourteen have at least one finished story. None is stopped by Chord, and all of them have awkward places.
- **Most of what is missing belongs to any story.** It is about people, questions, counting and names, and not about a genre.
- **David's rulings already answer 60 of the 211 entries, and 8 more in part.** None of those rulings is built.
- **Seven shapes of story have no form, or only part of one:** the first or third person, choices in place of typing, a flashback with a world of its own, a page the author lays out, another language, a clock, and a scene on foot in open country.
- **Two shapes work today:** a whole story in one room and one talk, which no story had tried, and a story with several player characters, which `e017` did. The second has a fault in its words.

## How a gap is marked

| Mark | What it means |
|---|---|
| ruled | David has ruled on the form in this examination. Not built |
| missing form | the platform does it, or has what it needs, and Chord has no words for it |
| missing capability | the platform would have to change as well. Under ADR-361 it is a platform request |
| decided, not built | an open ADR or an issue already holds it |
| fault | Chord has the words, and they do not work |
| parked | David has set it aside |

## The gaps, by what an author means

### People

- **G1. Somebody is seen to lose face, or to own up.** Ruled (R43). `e003-F17`, `e005-F5`, `e013-F16`, `e022-F5`, `e033-F10`, `e037-F6`, `e039-F24`, `e041-F5`, `e044-F19`, `e068-F24`. Two entries want more than the ruling gives: a bystander who speaks up at the moment it happens (`e030-F7`), and a demand, a compliment and an apology told apart (`e040-F16`). Any story.
- **G2. A feeling or a mood changes during play.** Ruled (R38, R39). `e001-F15`, `e011-F12`, `e019-F16`, `e026-F16`. Any story.
- **G3. A goal comes round again, stops, or changes something.** Ruled (R40, R41, R49). `e012-F7`, `e035-F14`, `e040-F11`, `e053-F35`. Any story.
- **G4. An influence holds only while something is so.** Ruled (R42). `e017-F23`, `e027-F9`, `e056-F15`, `e068-F42`. Any story.
- **G5. The player asks a person to do something.** Ruled (R46 to R48). `e017-F19`, `e030-F41`, `e036-F40`. Any story; most of all magic, ships and crews.
- **G6. A principle of the author's own.** Missing capability: the seven acts a principle can name are fixed. `e001-F16`, `e013-F2`, `e015-F21`, `e018-F17`, `e024-F14`, `e027-F10`, `e028-F21`, `e030-F11`, `e035-F20`, `e040-F15`, `e044-F20`, `e056-F24`. Twelve stories, more than any other gap with no ruling. Any story; most of all the religious and the historical ones, where custom is the plot.
- **G7. What a person believes, or is like, can be asked about and changed.** Missing form. `e014-F36`, `e025-F23`, `e056-F8`. Any story; most of all mysteries.
- **G8. One goal for several people.** Missing form: a goal cannot stand in a trait. `e026-F40`. Crews, crowds and communities.
- **G9. An influence aimed at one person, or one that moves the player's own hand.** The first is a missing form (`e039-F3`), the second a missing capability (`e015-F22`). Magic, court and pirate stories.
- **G10. A burden taken up during play.** Missing form. `e034-F8`. Any story.
- **G11. A follower only while willing.** Missing form. `e006-F6`, `e015-F13`. Any story.
- **G12. A person who is dead when the story starts, or is beaten during it.** Missing form: the platform knows who is alive, `packages/world-model/src/traits/health/healthBehavior.ts:30` reads `static isAlive`. `e009-F39`, `e072-F1`. Mysteries, war and pirates.
- **G13. Lines of character that compile and do nothing.** Faults: the conscience that never fills (`e021-F15`, `e023-F23`, `e037-F25`, `e042-F13`, `e044-F17`, `e072-F25`), the active influence (`e041-F6`), and people who come and go with no line printed (`e002-F32`, `e012-F46`). Any story.

### Talk

- **G14. A question asked only when it matters, or after an act.** Ruled (R34). `e004-F37`, `e023-F17`, `e035-F38`, `e037-F5`, `e040-F30`. Any story.
- **G15. A tale that waits to be asked for its next piece.** Ruled (R35). `e003-F14`, `e005-F4`, `e017-F12`, `e019-F15`, `e028-F38`, `e030-F26`, `e040-F28`. Any story.
- **G16. Being told, as against being asked.** Ruled (R36). `e008-F27`, `e012-F39`, `e014-F35`, `e016-F39`, `e023-F48`, `e032-F35`. Any story; most of all mysteries.
- **G17. Talking to somebody who is elsewhere.** Ruled (R50). `e018-F5`, `e026-F26`, `e068-F1`. A voice that can cut in from another room was not part of the ruling (`e022-F7`). Space, ships and transport.
- **G18. An answer the author did not list.** Missing form: a question has no row for whatever else is said, and no clause means "speaks at all". `e017-F48`, `e023-F49`, `e031-F26`, `e033-F22`. Any story; most of all one told in conversation.
- **G19. Breaking in on the player's own talk.** Missing capability: only a line that a person says unasked can be held back. `e004-F20`, `e005-F3`, `e008-F35`, `e032-F11`. Any story; most of all one told in conversation.
- **G20. How far a tale has got, and losing the place in it.** Missing form for asking; the platform keeps a tale's status, `packages/character/src/conversation/thread-runtime.ts:339` reads `state.status = 'concluded'`. `e017-F13`, `e022-F42`, `e053-F39`. Any story.
- **G21. Saying the thing you offer and handing it over at once.** Missing form: an answer cannot make the player give. `e001-F12`. Trading stories.
- **G22. Speaking first at a moment the author names.** Missing form. `e033-F11`. Any story.
- **G23. One answer made of several lines, each with its own condition.** Missing form in a topic row. `e017-F4`. Mysteries and inspections.
- **G24. A question the player walks away from, or leaves in silence.** Fault. `e015-F55`, `e042-F31`, `e042-F32`. Any story.

### Things and their names

- **G25. "The factor", and not "a factor".** Ruled (R4). `e003-F48`, `e017-F40`, `e026-F46`, `e028-F35`. Any story.
- **G26. A substance: tallow, brine, washing soda.** Missing form. The platform has the word: `packages/world-model/src/traits/identity/identityTrait.ts:140` reads `'mass': Uncountable noun`. R5 lets a name be written with `some`, and still asks for `singular` or `plural`, which a substance is not. `e016-F23`, `e022-F39`, `e026-F23`, `e041-F31`. Science, cooking, ships and mills.
- **G27. One taken from a store of many.** Decided, not built (ADR-147). `e026-F47`. Cooking, trade and supplies.
- **G28. A name that changes.** Missing form for a person; a room has it. `e014-F21`, `e037-F10`, `e056-F23`. Disguise, magic and mysteries.
- **G29. A ship called she.** Missing capability: pronouns are kept on people only. `e007-F10`, `e012-F17`, `e027-F13`. Sailing, transport and machines.
- **G30. Under a thing.** Missing capability: a thing is placed in or on another. `e002-F38`, `e008-F34`. Treasure hunts and mysteries.
- **G31. A part that goes where its whole goes, and a stove that holds and supports.** Missing capability. `e002-F39`, `e053-F2`. Machines, treasure hunts and houses.
- **G32. How much a person can carry.** Missing form: `packages/world-model/src/traits/actor/actorTrait.ts:228` reads `setInventoryLimit`. `e007-F20`, `e008-F20`, `e010-F14`. Mysteries, where the evidence is carried.
- **G33. A door that two keys open.** Missing form: `packages/world-model/src/traits/lockable/lockableTrait.ts:83` reads `this.keyIds = data.keyIds`. `e007-F8`. Any story.
- **G34. A thing's own words for each situation.** Ruled (R29). `e036-F24`. Any story.
- **G35. How a thing is listed in a room.** Missing form: a carried sentence that hangs in the air (`e036-F21`), and coal on fire listed as coal (`e039-F47`). Any story.
- **G36. A sentence that every thing of one sort adds to its description.** Missing form in a trait. `e072-F17`. Any story.
- **G37. Scenery in several regions.** Ruled (R32). `e053-F20`. Any story with an outdoors.
- **G38. A thing called match.** Missing form: the word is taken by `the match`. `e053-F14`. Any story.

### Places and travel

- **G39. One direction, two places.** Ruled (R31). `e026-F3`. Ferries, lifts and ships.
- **G40. What happens when a vehicle arrives.** Ruled (R33). `e026-F12`. Transport and sailing.
- **G41. Open country and open water that are more than a grid for one vehicle.** Missing capability: walking in it, scenery on it, its place in a region, a road vehicle that drives out on it, and wind over named waters. `e003-F19`, `e003-F22`, `e003-F46`, `e015-F25`, `e023-F38`, `e059-F22`. Deserts, ice, sailing and islands.
- **G42. Steering by the word the player called.** Missing form. `e026-F14`. Sailing.
- **G43. A door on a passage named by a word.** Missing form. `e018-F2`. Ships, in water and in space.
- **G44. A room's own words for a way that is not there.** Missing form. `e059-F6`. Any story.
- **G45. A region that is dark while something is so.** Missing form: a room has it. `e020-F3`. Space, mines and tombs.
- **G46. A way that kills only at some times, and a place where even a look kills.** The first is a missing form (`e072-F16`), the second a missing capability (`e059-F5`). Ice, undersea and adventure.
- **G47. People in seats.** Missing capability: a person on a seat is out of reach of talk. `e029-F26`. Transport.

### Clauses, conditions and numbers

- **G48. Counting and adding up.** Missing form, issue 998: how many, at least two, two counters compared, a counter moved by a thing's own number, the weight in a pan. `e004-F12`, `e018-F10`, `e018-F11`, `e019-F12`, `e029-F12`, `e039-F5`, `e041-F2`, `e053-F9`. R17 lets a requirement take any condition, and no condition adds. Trade, science, machines, space and pirates.
- **G49. What happens at each number.** Missing form. `e004-F11`. Trade and machines.
- **G50. A trait's field that names a thing which can be asked about, or names several.** Missing form, issue 997. `e013-F1`, `e015-F4`, `e026-F13`, `e030-F2`, `e040-F1`, `e056-F19`. Machines with linked parts, and writing that is learned.
- **G51. What sort of thing was given, shown or put in.** Ruled in part (R25 lets either thing answer). Asking what sort it was is a missing form. `e002-F15`, `e031-F31`, `e040-F8`, `e053-F21`, `e056-F26`. Any story.
- **G52. Whether the two things named are one and the same.** Missing form. `e010-F39`, `e012-F14`. Mysteries and science.
- **G53. A refusal that also changes something.** Missing form. `e001-F14`, `e009-F7`, `e017-F46`, `e036-F4`. Any story.
- **G54. Several lines under one situation, and a choice on the story's own state.** Ruled (R18, R21). `e018-F40`, `e022-F12`. Any story.
- **G55. Asking a machine its state.** Ruled (R23). `e007-F37`, `e018-F19`, `e022-F8`. Any story with a machine.
- **G56. A wait of sixty turns.** Ruled (R22). `e033-F2`. Any story.
- **G57. Whether a thing is offstage.** Missing form. `e007-F40`. Any story.
- **G58. Handling anything at all.** Missing form: a clause lists the acts it answers. `e059-F40`. ADR-057 and ADR-127 are near it. Any story.
- **G59. Two lines overheard, answered in two ways.** Missing form. `e008-F9`. Mysteries.
- **G60. Things taken in the order the player chose.** Missing capability. `e040-F7`. Machines and music.
- **G61. Another person sets a dial.** Missing form. `e072-F15`. Machines and crews.
- **G62. Dials numbered in figures.** Missing form: a state's name cannot be a number. `e038-F8`. Machines.
- **G63. The exact words of a spell or a prayer.** Fault: the story's own line loses to the game's verb SAY. `e014-F11`. Magic, religious and Egyptian stories.
- **G64. Pouring.** Decided, not built (ADR-219). `e015-F6`. Science, cooking and magic.

### Words, sound and pictures

- **G65. A number written as a word.** Missing form: `packages/lang-en-us/src/number-words.ts:59` reads `numberToWords`. R28 puts a value in a sentence and does not say how it is spelled. `e004-F4`, `e018-F9`. Any story.
- **G66. By chance, and never the same twice running.** Missing capability: `packages/chord/src/parser.ts:287` reads `'randomly', 'cycling', 'stopping', 'sticky', 'first-time'`. `e014-F18`, `e026-F19`, `e044-F29`. Any story.
- **G67. Several lines in one paragraph.** Decided, not built (issue 363). `e007-F45`. Any story.
- **G68. A sound for each kind of thing, how near a sound is, a sound heard everywhere, and a lasting sound with no file.** The first two are missing forms (`e006-F31`, `e019-F6`), the last two missing capabilities (`e011-F10`, `e053-F7`, `e053-F29`). Space, bells, radio and blind-played stories.
- **G69. A picture on the first screen, and one layer taken off a map.** Missing forms. `e038-F17`, `e068-F5`. Any story with pictures.

### Memory, hunger, death, points and tests

- **G70. What was told fades, as what was seen does.** Missing capability. `e003-F15`, `e018-F15`. Stories where memory is the puzzle.
- **G71. Where a person last saw something.** Missing form: `packages/world-model/src/world/RecallBehavior.ts:103` reads `static lastPlace`. `e007-F4`. Mysteries.
- **G72. Whether something has been read.** Missing capability: a memory is not marked as read. `e009-F45`. Mysteries and letters.
- **G73. Hunger that food ends, and hunger the story can ask about.** The first is a fault (`e012-F10`), the second a missing form (`e012-F11`, `e053-F11`). Survival, ice and islands.
- **G74. Dying and coming round.** Missing form. `e022-F6`. Fables, magic and comedy.
- **G75. The author's own words when a fight kills the player.** Missing form. `e072-F30`. War and pirates.
- **G76. A lost mark.** Missing form. `e035-F7`. School, sport and trial stories.
- **G77. What a new test claims.** Missing forms: a new test cannot claim where the player is and what they carry (`e068-F8`), and a test cannot check a counter (`e017-F36`). Any story.

### Who tells it

- **G78. The first or third person.** Decided, not built (ADR-243), and tabled by David on 2026-12-29. The engine has the setting: `packages/engine/src/install/narrative/narrative-settings.ts:15` reads `perspective: '2nd'`. `e009-F25`, `e013-F24`, `e028-F1`, `e035-F28`. Any story told by somebody.

## The fourteen genres

"Awkwardly" means that finished stories exist and had to work around the gaps named. A genre's own gaps are those of the list above that bear on it, beyond what any story meets.

| Kind | Stories | What it asks of Chord | What carries it today | Its own gaps | Verdict |
|---|---|---|---|---|---|
| Treasure hunt | 6 | clues in order, maps, digging, hidden things | hidden things and exits, story verbs, goals for rivals | G21, G30, G31 | carried awkwardly |
| Murder mystery | 6 | alibis, who saw what, accusing, evidence | memory, topics, `confided`, `claims`, `define condition` | G7, G12, G16, G23, G32, G52, G59, G71, G72 | carried awkwardly |
| Ancient Egypt | 5 | signs that read differently once learned | `phrase detail while`, states | G45, G50, G63 | carried awkwardly |
| Space | 5 | airlocks, air running out, ship systems | machines, timers, doors, regions | G17, G43, G45, G48, G55, G68 | carried awkwardly |
| Sailing | 5 | open water, wind, a crew at work | expanses, `sailing`, goals | G5, G8, G29, G39 to G42 | carried awkwardly |
| City transport | 6 | timetables, routes, fares | vehicles, `route`, timers | G17, G29, G40, G47, and a clock (below) | carried awkwardly |
| Magic | 5 | spells, one thing turned into another | story verbs, traits, two things with one offstage | G5, G9, G28, G63, G64, G74 | carried awkwardly |
| Mechanical engineering | 4 | linked parts, settings, power passed along | machines, levers, dials, traits with a field | G31, G48 to G50, G60 to G62 | carried awkwardly |
| Science | 1 | mixing, measuring, heating, liquids | story verbs over things in vessels | G26, G48, G52, G64 | a missing capability, for liquids |
| Amish life | 1 | custom, conscience, shared work | states, topics, goals | G6, G8, G13 | carried awkwardly |
| Civil War | 1 | divided loyalties, passes, sentries, disguise | blocked exits, wearing, topics | G6, G7, G12, G28, G75 | carried awkwardly |
| Northern ice | 1 | cold, thin ice, sleds, dark seasons | counters, deadly exits, vehicles, `dark while` | G41, G46, G73 | carried awkwardly |
| Tropical islands | 1 | tides, travel between islands, weather | exits with `while`, sequences, boats | G41, G73, and a clock (below) | carried awkwardly |
| Pirates | 1 | mutiny, bargaining, fighting | combat, sailing, exchanges | G9, G12, G21, G48, G75 | carried awkwardly |

The last six rows rest on one story each.

## The thirty other premises

None is written, so nothing here was shown in play. What each asks for was read from its premise and its puzzles in the catalogue, and set against the gaps.

| Kinds | What they ask that is their own | Gaps | Verdict |
|---|---|---|---|
| urban fantasy (`e074`), folk horror (`e100`), fable (`e090`) | a name lost and won back; a house that moves; bargains | G28, G58, G74 | carried awkwardly |
| literary (`e075`), prison drama (`e077`), spy story (`e086`) | letters read, passed and not seen to be passed | G30, G51, G72 | carried awkwardly |
| pastoral comedy (`e076`), food comedy (`e092`), family comedy (`e081`), sports comedy (`e099`) | quarrels, tallies, recipes, sides | G26, G27, G48, G76 | carried awkwardly |
| science drama (`e078`), solarpunk (`e098`), undersea (`e096`) | instruments, machines that can be talked to, pressure | G17, G29, G46, G50, G62 | carried awkwardly |
| political satire (`e079`), court intrigue (`e097`), western trial (`e083`), art history (`e094`) | who is seen to do what, and before whom | G1, G6, G7, G9, G59 | carried awkwardly, until R43 is built |
| medical (`e080`), disaster (`e089`), labour history (`e082`), adventure (`e093`) | moving people, saving some of many, sound as a tool | G5, G8, G48, G68 | carried awkwardly |
| natural history (`e085`), stage magic (`e088`), broadcast comedy (`e091`) | many alike things, tricks, cues in order | G27, G30, G60, G68 | carried awkwardly |
| absurdist (`e084`) | rules that contradict one another | none of its own | carried |
| magical realism (`e087`) | a village that forgets each day | G70 | a missing capability |
| children's story (`e095`) | toys that move only when nobody looks | none of its own | carried, by reading the premise alone |

## Shapes beyond genre

| Shape | What carries it today | What is missing | Verdict |
|---|---|---|---|
| Told mostly in conversation | topics, exchanges, threads, greetings | G14 to G16 are ruled; G18 and G19 are open | carried awkwardly |
| One room | nothing is needed | nothing | carried |
| No score | leave `score` out | nothing | carried |
| Several player characters | `playable`, `change the player to` | the words of the turn when the role moves | carried, with a fault |
| First or third person | nothing | G78 | decided and not built |
| Time is the puzzle | timers and sequences | G56 is ruled, and so is a clock (R47, ADR-040). Pausing and rescheduling a timer (ADR-217) are open | decided and not built |
| Choices in place of typing | an exchange with numbers for answers | buttons, choices offered with no person asking, and any answer to a wrong one | decided and not built (ADR-103, ADR-311) |
| A laid-out page | `theme`, and `template`, which the build ignores | ADR-354, accepted | decided and not built |
| Flashbacks | another set of rooms and another player character | a past with a world of its own (ADR-319) | carried awkwardly |
| Tension and held-back lines | the author's own conditions | ADR-323, accepted as scope | decided and not built |
| Another language | the author's own words may be in any language | the platform's lines and the player's commands (issue 1044) | decided and not built |
| An act that takes several turns | a counter and a clause for each turn | ADR-316, deferred | decided and not built |
| Open country crossed on foot | rooms, one for each place | G41 | a missing capability |
| Mirrors, gates and other portals | exits with `while` | ADR-419, accepted | decided and not built |

### One room, one talk, no score

It works. The answers can be numbers, which is as near as Chord comes to a choice.

```play vs-parlour
> score
This isn't that kind of game.
> ask rook about letter
"It came this morning. What shall I do with it?"
1. Burn it.
2. Keep it.
> 3
I don't know the verb "3".
> 1
He holds it to the lamp.
```

A wrong number is taken for a command, which is G18.

### Two player characters, and a flashback made from them

The role moves, and each person keeps what they hold. `e017` uses it to turn a man into a heron and back, and says that it reads well (`e017-F28`, `e017-F29`). One clause there broke when it put the old character offstage too early (`e017-F32`). It serves for a flashback too, if the past has rooms of its own.

```play vs-two-leads
> touch diary
Ives touches the diary.
The ink is brown. It was summer.
> look
Garden
> inventory
Your hands are empty.
```

The first line is wrong. The player was Ives when they typed it, and the game speaks of Ives as somebody else, because the role had moved before the line was printed. The three logs that show `change the player to` do not report this. It is left to mend, and goes with the others in Phase 28.

### Another person, another language

Neither has a header line. For `language: fr-FR` the compiler prints "Unknown story-header field `language:`", and for `narration: first person` the same with its own name.

## Parked, and not planned here

- Stories in several worlds, until 2027.
- Active spirits as player characters (issue 1058, ADR-083). David, 2026-12-28.
- Extensions that authors write (issues 1000 and 1001). David, 2026-12-22.
- Kinds that a story declares for itself. David, 2026-12-23.

## What the reduced syntax has to leave room for

What David has ruled goes into the draft. The clock, requests and talking from afar are among the rulings, so room for them is settled. What the rulings do not cover is every gap above marked as a missing form or a missing capability. David ruled on 2026-12-30 (R56) that the draft takes none of them in. They are listed beside it, each with the block it would go in, for a later plan.

These were met by the most stories:

1. A principle of the author's own (G6), 12 stories.
2. Counting and adding up (G48), 7 stories.
3. A trait's field that can be asked about (G50), 6 stories.
4. What sort of thing was given (G51), 5 stories.
5. An answer the author did not list (G18), breaking in on the player (G19), a refusal that also changes something (G53), and a substance (G26), 4 stories each.
