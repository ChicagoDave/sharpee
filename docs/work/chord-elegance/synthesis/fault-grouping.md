# The faults, grouped over every story

Every entry of the 48 friction logs that is marked "wrong silently" or "platform defect" and does not name a confirmed failure, 653 in all, sorted by hand into distinct faults by the main session on 2026-12-31 (Phase 27). The pilot's logs and Batch A's are sorted entry by entry here for the first time. Batch B's rows come from [`batch-b-grouping.md`](batch-b-grouping.md), some of them joined. K1 to K59 each have a row. The last rows are faults that no story met and the examination's tables and probes found.

- **Stories** counts every story that logged the fault, the repeats marked with its K included.
- **Known gap** is an open issue or an ADR in [`known-gaps.md`](known-gaps.md). "Is near" means that the issue is about something beside it and does not state it. "New" means that no open issue was found, by reading the titles of all 407 and searching their texts for about fifty words on 2026-12-31. Closed issues were not searched.
- **In the draft** names the rulings that change the form in the reduced syntax. It does not say that the fault is mended: nothing is built.
- **Order**: by stories, then by harm (what stops a story or breaks a rule, then what is lost or wrong, then wording alone).

`node docs/work/chord-elegance/tools/faults.mjs` checks that every entry is in one row and that the counts are right. It cannot check that two entries in a row are one fault. That is one reader's judgement.

| No. | Stories | K | Fault | Known gap | In the draft | Entries |
|---|---|---|---|---|---|---|
| 1 | 33 | K11 | `burdened by` does nothing | #777 |  | e007-F11, e013-F14 |
| 2 | 28 | K21 | A second TALK TO while the talk is open: "doesn't respond" | #778, #665 |  | e001-F23, e003-F5, e004-F17, e008-F19, e009-F36, e012-F18, e013-F18, e015-F20, e016-F42, e019-F4, e028-F18 |
| 3 | 28 | K2 | A mood set by `change mood` does not stay | #777 |  | e007-F2, e023-F44, e028-F17, e044-F2 |
| 4 | 24 | K18 | Another person's coming or going prints no line | new |  | e007-F12, e013-F37, e023-F12 |
| 5 | 23 | K10 | An inventory list has an article on its first thing only | #594, #761, #780 |  | e007-F42, e013-F26, e023-F36, e044-F34 |
| 6 | 22 |  | The rule tests `sharpee test` makes fail through their own setup | #592, #1037 are near |  | e002-F25, e005-F25, e010-F15, e010-F16, e014-F14, e015-F11, e015-F12, e017-F1, e018-F32, e020-F20, e021-F9, e022-F30, e026-F30, e028-F11, e028-F25, e029-F28, e031-F22, e035-F30, e036-F31, e037-F20, e053-F23, e053-F4, e056-F9, e059-F17, e068-F21, e068-F22, e072-F20, e072-F21 |
| 7 | 19 |  | Personality, temperament, principles, `feels` and `knows` can be taken out and the played text does not change | #777 |  | e001-F38, e004-F36, e005-F37, e008-F24, e008-F43, e010-F2, e011-F13, e012-F37, e015-F49, e016-F43, e021-F34, e022-F31, e023-F42, e024-F41, e027-F36, e032-F19, e034-F28, e035-F39, e036-F32, e072-F36 |
| 8 | 15 | K8 | `phrase`, or a sound's `heard:` line, in a region's `on every turn` is lost | new |  | e007-F6, e035-F11 |
| 9 | 13 | K16 | Two topic lines for the two states of one other thing are refused as overlapping | new |  | only repeats, marked with its K in the logs |
| 10 | 13 |  | `readable` with no text compiles, and READ prints a heading with nothing under it | #761, #726 |  | e001-F22, e002-F14, e010-F12, e014-F24, e016-F24, e025-F13, e027-F20, e029-F31, e030-F42, e032-F16, e034-F17, e056-F22, e068-F19 |
| 11 | 12 |  | The stock line for walking into the dark is another game's joke about a grue | new |  | e007-F18, e009-F26, e011-F36, e013-F25, e019-F25, e020-F22, e023-F35, e031-F23, e032-F25, e039-F16, e053-F26, e059-F15 |
| 12 | 11 | K4 | A topic row that names a thing or person answers only while it is in sight | #242, #778 |  | e007-F3, e013-F19, e023-F21 |
| 13 | 11 | K5 | In a trait, the other noun on a clause head is read and not used | new | R25 | e007-F33, e013-F9 |
| 14 | 11 |  | "gives it to <the player's name>" in a story told to "you" | new |  | e002-F28, e005-F7, e014-F16, e015-F19, e016-F21, e018-F24, e023-F34, e034-F20, e053-F25, e059-F14, e072-F10 |
| 15 | 10 |  | The player is listed among the things in the vehicle, or on the supporter, they are in | #760 |  | e020-F7, e021-F30, e024-F6, e027-F25, e029-F27, e030-F23, e031-F18, e033-F20, e059-F13, e072-F24 |
| 16 | 10 |  | `unlisted` on a person or a loose thing does nothing, and `phrase present` does not stop the listing | new | R7 | e002-F13, e004-F35, e008-F45, e018-F6, e019-F19, e028-F16, e034-F24, e038-F22, e041-F30, e042-F28 |
| 17 | 10 |  | An `on` clause on something the standard action refuses: its words are lost, or it never runs, though its changes may stand | new |  | e013-F8, e014-F12, e015-F46, e016-F6, e017-F15, e018-F45, e021-F28, e039-F1, e042-F27, e044-F7 |
| 18 | 9 | K14 | A question left by walking away, or by waiting, cannot be answered any more | new |  | e013-F4, e044-F43 |
| 19 | 9 | K54 | A person's own clause that moves them to the player and speaks: the words are lost | new |  | e001-F21, e012-F6, e015-F14, e020-F5, e027-F1, e033-F29, e035-F13, e036-F27, e040-F10 |
| 20 | 9 |  | A sound's `heard:` line prints after everything else in the turn, so people react before it | new |  | e006-F2, e020-F24, e021-F12, e023-F32, e026-F42, e027-F15, e036-F26, e041-F21, e059-F46 |
| 21 | 8 | K24 | `then asks` and `deflect to` inside `select` or `first time`: a rule failure in play | #1041 | R34 | e001-F7, e008-F7, e009-F4, e015-F10, e028-F4, e072-F2 |
| 22 | 8 | K1 | Two `states:` lines in one block, or a thing's and its trait's, become one list | new | R21, R26 | e002-F31, e007-F1, e022-F1, e025-F33, e037-F18, e044-F1 |
| 23 | 8 |  | Goals, timers, followers and rank lines still print after the ending | new |  | e007-F16, e011-F3, e017-F41, e020-F41, e028-F42, e033-F47, e041-F14, e042-F29 |
| 24 | 8 | K13 | An `influence` set `active` runs nothing, and `makes mood` cannot be seen | #777 |  | e013-F15, e023-F24, e044-F18 |
| 25 | 7 | K40 | `phrase x with a = … and b = …` loses the second value, and the line prints nothing | #964 in part | R28 | e012-F8, e022-F13, e024-F1, e030-F3, e031-F15, e034-F27, e042-F9 |
| 26 | 7 |  | A gesture is chosen after the row's change and printed before the words it goes with | new |  | e001-F42, e014-F33, e028-F40, e035-F37, e036-F42, e038-F34, e042-F36 |
| 27 | 7 | K23 | A refusal on asking is passed over by a matching topic row, and an `after` clause too | new | R37 | e009-F5, e010-F1, e023-F45 |
| 28 | 7 | K12 | `on silence` in an exchange never runs | #778 |  | e013-F17, e028-F37, e044-F15 |
| 29 | 6 |  | A greeting's `first time:` is used up by a question, and TALK TO then says "doesn't respond" | new |  | e005-F10, e006-F12, e011-F34, e017-F26, e019-F3, e035-F18 |
| 30 | 6 | K20 | WEAR, READ, EAT and SHOW take a thing whose taking is refused | new |  | e004-F33, e008-F5, e009-F2, e016-F32 |
| 31 | 6 | K46 | A phrasebook key as a `{marker}` in a description prints its braces, or blanks the line | new |  | e014-F1, e017-F37, e022-F24, e026-F4, e037-F2, e042-F24 |
| 32 | 6 |  | A trait's clause on the second noun of a story verb never runs | #999 is near | R25 | e013-F7, e014-F10, e020-F2, e027-F18, e038-F6, e053-F24 |
| 33 | 6 |  | Every-turn clauses, machines and timers run in an order that no page gives | #741 is near |  | e006-F9, e015-F44, e029-F25, e030-F38, e044-F49, e068-F47 |
| 34 | 6 | K34 | A general refusal on giving wins over the clause that names the thing, or both run | new | R69, R76 | e001-F6, e017-F27, e018-F14, e021-F6, e053-F22 |
| 35 | 6 |  | How often a goal runs is not as authors expect, and no page says | new | R41 | e006-F7, e014-F3, e016-F14, e018-F26, e020-F36, e023-F3 |
| 36 | 6 |  | A person who is absent is "any tam", in small letters | #1059 is near |  | e006-F42, e011-F37, e012-F44, e015-F51, e017-F56, e023-F54 |
| 37 | 5 | K42 | `change mood` or `change feeling` in another thing's clause: a rule failure in play | #780 | R38, R39 | e022-F4, e024-F7, e026-F41, e036-F20, e039-F33 |
| 38 | 5 | K45 | One open conversation makes everybody else answer "I don't know anything about that." | #347 is near |  | e025-F22, e029-F15, e030-F6, e041-F19 |
| 39 | 5 |  | `voice` in a manner changes nothing | #778 |  | e003-F42, e018-F22, e029-F37, e030-F22, e033-F33 |
| 40 | 5 | K47 | In a `define action`, every `refuse when` is tried before a `must` written above it | #674 | R18, R19 | e012-F15, e014-F6, e025-F11, e029-F29 |
| 41 | 5 |  | A `when` is read again on each line, after an earlier line changed what it asks | new | as in the draft | e013-F11, e014-F38, e028-F5, e036-F38, e041-F4 |
| 42 | 5 |  | A `say` step holds back the goal's next step | new |  | e003-F13, e005-F41, e019-F37, e034-F25, e042-F37 |
| 43 | 5 |  | `is fresh`, `is recent` and `is stale` do not go by when a subject was talked of | #777 |  | e002-F7, e012-F3, e019-F1, e025-F12, e068-F2 |
| 44 | 5 |  | A marker that cannot be filled drops the whole line, and nothing says so | #564 is near |  | e009-F6, e016-F19, e018-F8, e030-F16, e040-F3 |
| 45 | 5 | K25 | `on leaving:` in an exchange never runs | #778 is near |  | e001-F8, e002-F20, e009-F38, e020-F17 |
| 46 | 4 |  | A trait's field left empty, or `optional`: a rule failure when it is read | #771 |  | e005-F36, e030-F33, e034-F22, e035-F35 |
| 47 | 4 |  | An act that takes a thing first prints a blank turn when the hands are full | new |  | e022-F26, e041-F20, e044-F32, e072-F12 |
| 48 | 4 |  | A counter read through `its` in a trait: a rule failure in play | new |  | e013-F38, e015-F17, e040-F5, e044-F30 |
| 49 | 4 | K19 | After one UNDO, SET no longer works on a `settable` thing | #1000 |  | e009-F1, e012-F1 |
| 50 | 4 |  | A place reached by vehicle is not described | new |  | e003-F23, e015-F43, e027-F42, e033-F41 |
| 51 | 4 |  | OUT is refused aboard a vehicle, where EXIT works | #604 |  | e015-F18, e027-F23, e033-F19, e072-F5 |
| 52 | 4 | K55 | A timer or every-turn clause on scenery in several rooms speaks only in the first | new |  | e003-F41, e007-F7, e027-F2, e032-F6 |
| 53 | 4 |  | `phrase` in `on going` never prints | new |  | e001-F35, e009-F15, e029-F36, e059-F38 |
| 54 | 4 |  | A conversation goes on, concludes or says its parting line by itself | new |  | e010-F23, e013-F36, e020-F35, e029-F30 |
| 55 | 4 |  | A refusal for a two-noun command takes the rest of the line as part of the name | new |  | e002-F46, e015-F52, e022-F36, e068-F17 |
| 56 | 4 |  | A story verb with no body: "You can't do that.", and the `after` clauses never run | new |  | e008-F16, e017-F16, e023-F27, e037-F14 |
| 57 | 4 | K35 | A score on a trait is paid once for all its carriers | new | R52 | e002-F3, e004-F5 |
| 58 | 4 | K27 | An arm that names a room in `select on` never matches | new |  | e003-F6, e010-F3, e015-F42 |
| 59 | 4 | K22 | `opens when` is passed over when the player asks about the subject | new |  | e008-F6, e011-F33, e014-F5, e019-F2 |
| 60 | 4 |  | An influence's line does not say whom it reached, and prints for anybody | new |  | e015-F23, e017-F24, e056-F33, e072-F22 |
| 61 | 4 | K17 | Lines under `win` or `lose` still run | #675 | R53, as meant | e007-F34 |
| 62 | 4 | K15 | A goal goes on when its reason has gone, and `wait for` is asked once | new | R49 | e013-F35, e023-F46, e028-F20 |
| 63 | 4 |  | TAKE of several things answers "a sextant: Taken." | new |  | e002-F47, e008-F44, e024-F45, e041-F37 |
| 64 | 4 |  | An act that takes a thing first says so twice | new |  | e025-F40, e028-F41, e040-F41, e044-F53 |
| 65 | 3 | K57 | A trait's `entity` field given a name without `the`: a rule failure in play | new | R12 | e029-F23, e034-F18, e035-F2 |
| 66 | 3 |  | A goal whose step cannot be done waits for ever, in silence | new |  | e006-F8, e023-F15, e039-F41 |
| 67 | 3 |  | A part `attached to` something that moves stays behind | ADR-381 |  | e003-F26, e004-F6, e016-F3 |
| 68 | 3 |  | A clause that speaks and then moves the player or the speaker away: the words are lost | new |  | e006-F32, e014-F17, e031-F20 |
| 69 | 3 |  | No way to print "the" before a person or ship known by a title | new | R4 | e025-F39, e032-F36, e036-F22 |
| 70 | 3 |  | `on the player listening` in a region never runs | new |  | e021-F29, e026-F8, e027-F16 |
| 71 | 3 |  | `refuse` in a room's `on the player entering` does nothing | new |  | e001-F4, e031-F1, e032-F8 |
| 72 | 3 | K48 | A room's `after the player entering` does not run when the player rides in | new |  | e028-F10, e031-F9, e033-F39 |
| 73 | 3 | K49 | A `when` in the body of an `on` clause is read after the act | new |  | e012-F2, e037-F1, e041-F12 |
| 74 | 3 |  | Another person's refused act prints the refusal to the player as their own | #779 |  | e031-F21, e033-F35, e053-F37 |
| 75 | 3 |  | `proper` on a room is ignored: "arrives at the Alongside" | new | R4 | e027-F40, e028-F36, e032-F23 |
| 76 | 3 |  | An inferred way back replaces a written exit, or another one | new |  | e017-F11, e026-F2, e042-F26 |
| 77 | 3 |  | A room lists people as they stand at another moment than its text does | new |  | e036-F41, e041-F33, e059-F24 |
| 78 | 3 |  | What a person does or says in their own clause is told by where they stand, not by who can perceive it | new |  | e023-F11, e039-F12, e053-F28 |
| 79 | 3 |  | `after hearing` prints above the line it reacts to | new |  | e003-F12, e005-F6, e030-F24 |
| 80 | 3 |  | `phrase`, or `nothing`, under a timer's turn is printed as words or lost | new | R22 | e004-F3, e005-F13, e032-F5 |
| 81 | 3 |  | HIM and HER are never understood | new |  | e002-F19, e012-F16, e040-F20 |
| 82 | 3 |  | Scenery on a supporter or in a container is listed | new |  | e005-F15, e016-F4, e038-F33 |
| 83 | 3 |  | `seek the player` ends once it has arrived, and a line said next can miss them | new | R41 | e011-F2, e015-F15, e025-F14 |
| 84 | 3 |  | A trait's clause about entering a room never runs | new |  | e003-F4, e017-F31, e068-F3 |
| 85 | 3 |  | Words after the part the compiler knows are dropped, or become the description | #964, #606 are near |  | e003-F9, e011-F5, e068-F10 |
| 86 | 3 | K7 | `start` on a timer that has expired does nothing | ADR-217 is near |  | e044-F42 |
| 87 | 3 | K32 | An influence that speaks a phrase with variants prints "variantses" | new |  | e005-F12, e009-F3, e023-F25 |
| 88 | 3 | K31 | `while` on a `define phrase` is ignored when a statement speaks it | #769 |  | e005-F32, e008-F33, e020-F10 |
| 89 | 3 | K26 | A room's clause for a story verb with no noun never runs | new | R25 | e001-F1, e006-F1, e019-F7 |
| 90 | 3 |  | An article is printed before a possessive, a number or a proper name | new | R4 | e006-F19, e010-F36, e068-F18 |
| 91 | 2 | K59 | `out to outside` aboard an open-water vehicle: "The undefined can't go that way." | #604 is near |  | e025-F21, e026-F1 |
| 92 | 2 |  | A trait's field read outside the trait's own clause: a rule failure in play | new |  | e007-F5, e029-F22 |
| 93 | 2 |  | "I don't know anything about that." once a conversation on the subject is concluded | new |  | e040-F19, e068-F44 |
| 94 | 2 |  | A `phrase` alone in `on giving` replaces the line and lets the gift go | new |  | e020-F40, e024-F36 |
| 95 | 2 |  | Awarding a score that another thing owns: an error whose advice is what was written, or a rule failure in play | new | R51 | e014-F8, e024-F30 |
| 96 | 2 |  | A person named You: the story does not start | new |  | e020-F8, e030-F17 |
| 97 | 2 |  | A thing eaten or drunk cannot be named afterwards: a rule failure in play | #647 |  | e003-F25, e031-F19 |
| 98 | 2 |  | The number after `nutrition` is dropped, so food fills nobody | #781 |  | e003-F8, e053-F12 |
| 99 | 2 |  | A machine does not hear an event raised on the story's own clock | new |  | e006-F3, e044-F9 |
| 100 | 2 |  | News reaches only people who have a `spreads` line of their own | #777 |  | e008-F25, e056-F32 |
| 101 | 2 |  | A patrol whose route repeats a room, or does not join up, never gets round | new |  | e009-F13, e056-F17 |
| 102 | 2 | K39 | A person with a conversation and no character line: the story does not load | #768 |  | e011-F47 |
| 103 | 2 | K6 | A machine does not hear a story's own verb | new |  | e013-F10, e044-F8 |
| 104 | 2 |  | A pronoun or counter marker in a description prints its braces | #946 |  | e002-F18, e017-F2 |
| 105 | 2 | K41 | `move` into a closed container does nothing | new |  | e022-F14, e040-F9 |
| 106 | 2 |  | `when <vehicle> moves` never runs | new | R33 | e029-F2, e033-F31 |
| 107 | 2 | K52 | `phrase … when` inside `each` is tested after the loop has made its changes | new |  | e026-F11, e040-F2 |
| 108 | 2 | K53 | A beat already said is said again when the next beat's `when` is false | new |  | e029-F14, e038-F4 |
| 109 | 2 |  | The examinable check cannot reach a room behind a conditional exit, or start aboard a vehicle | new |  | e017-F42, e020-F21 |
| 110 | 2 |  | `phrase detail while` prints stale text on a branch of a test tree | new |  | e028-F47, e044-F33 |
| 111 | 2 |  | A counter passed to a phrase is read when the turn prints | #771 |  | e041-F15, e042-F10 |
| 112 | 2 |  | The vehicle the player sits in is listed in the room as if they were outside | new |  | e020-F42, e024-F44 |
| 113 | 2 |  | `first time` in a `define action` never runs | #926 |  | e011-F4, e035-F9 |
| 114 | 2 |  | TELL ME MORE does not find a parked conversation, nor GO ON one just opened | new |  | e038-F5, e044-F13 |
| 115 | 2 |  | An illegal `change` on a forward-only list is found only in play | new |  | e011-F32, e026-F45 |
| 116 | 2 |  | A phrase override for a platform message on one thing is ignored | new |  | e016-F7, e031-F3 |
| 117 | 2 |  | An initiative row for `arrival` never runs | new |  | e020-F14, e032-F9 |
| 118 | 2 |  | A person's gestures stop when another person is in the room | new |  | e018-F21, e033-F34 |
| 119 | 2 |  | TELL on a subject with no row gives the platform's line and not the person's | new | R80, R81 | e011-F35, e016-F40 |
| 120 | 2 |  | `remembers` asked in a greeting is always true | new |  | e012-F38, e041-F7 |
| 121 | 2 | K38 | "In the Yard" is true of what the player carries there | new |  | e001-F5, e018-F12 |
| 122 | 2 |  | WAKE a person: no such standard verb, and a clause for it compiles and never runs | new | R16 | e002-F17, e014-F9 |
| 123 | 2 |  | A subject with no row is answered with a greeting | new | R80 | e002-F29, e009-F37 |
| 124 | 2 |  | `phrase detail` on a region is never printed | new |  | e003-F30, e053-F19 |
| 125 | 2 | K33 | `while` on an `after` head is read before the act | new |  | e005-F1, e021-F3 |
| 126 | 2 |  | A second noun that may be left out is never checked | new |  | e008-F38, e018-F36 |
| 127 | 2 |  | The first change of subject after an exchange opens is missed, or a silence is taken for one | #1040 |  | e014-F32, e016-F16 |
| 128 | 2 |  | GOODBYE parks a conversation and takes it up again in one turn | new |  | e019-F26, e028-F39 |
| 129 | 2 | K3 | A `define mood` with no modifier is never true | new |  | e023-F19 |
| 130 | 2 |  | A marker that does not apply leaves its space | #795 |  | e026-F5, e039-F38 |
| 131 | 2 |  | A goal's act on a thing prints the player's own line, "Taken." | #779 |  | e037-F16, e039-F40 |
| 132 | 2 |  | Examining a landmark prints a bare fragment | new |  | e015-F53, e027-F43 |
| 133 | 2 |  | "enters from the up" | new |  | e005-F24, e036-F33 |
| 134 | 2 |  | `phrase detail` on a thing with no description follows the platform's stock line | new |  | e012-F36, e018-F33 |
| 135 | 1 |  | A trait's field that nobody declared compiles, and is a rule failure in play | new |  | e006-F18 |
| 136 | 1 |  | TALK TO a person who has topics and no greetings says "doesn't respond" | new |  | e007-F43 |
| 137 | 1 | K51 | A trait's `on` clause runs after the thing's own `after`, and undoes it | #741 is near |  | e042-F11 |
| 138 | 1 |  | `select on` a timer: a rule failure in play | new |  | e032-F7 |
| 139 | 1 |  | Anyone with nothing written about giving takes the gift and keeps it | new |  | e038-F14 |
| 140 | 1 |  | One verb with two actors in a trait compiles and does not load | new |  | e030-F14 |
| 141 | 1 |  | An animal answers "I don't know anything about that." | new |  | e035-F40 |
| 142 | 1 | K37 | `set its <counter> to N` in a trait: the rest of the clause is lost | new |  | e003-F39 |
| 143 | 1 |  | `, before <trait>` on a story action compiles and does not load | #773 |  | e015-F7 |
| 144 | 1 |  | `move <person> here` to a player in a vehicle leaves them behind | new |  | e015-F45 |
| 145 | 1 |  | `here`, below `change the player`, breaks the clause half way | #618 is near |  | e017-F32 |
| 146 | 1 |  | From an enterable supporter no direction works, and no clause runs | new |  | e021-F10 |
| 147 | 1 | K9 | A paragraph that starts with the word `end` stops or hangs the compiler | new | R66 | e013-F23 |
| 148 | 1 |  | `move … to a random adjacent room` with no way out loses the whole clause | new |  | e053-F5 |
| 149 | 1 |  | `anything as the taker` in a trait compiles and does not load | new | R57 | e059-F1 |
| 150 | 1 |  | A deadly exit does not kill a player on a vehicle | new |  | e059-F2 |
| 151 | 1 |  | `protects`, `except to protect`, `honor` and `define profile` are accepted and nothing reads them | #777 | R58, R59, R60 | e056-F3, e056-F34, e056-F5 |
| 152 | 1 |  | `temperament desire over duty` never gives up a secret | #777 |  | e056-F2 |
| 153 | 1 |  | `play sound` is lost when the clause's owner moves or goes | new |  | e035-F36 |
| 154 | 1 |  | `starts` on a `one of` field is never applied | #771 |  | e040-F4 |
| 155 | 1 | K50 | Two traits with an `on` clause for one verb: the second one's first line is lost | #773 is near |  | e038-F1 |
| 156 | 1 | K43 | `each` in a topic row speaks one line only | new |  | e029-F35 |
| 157 | 1 |  | A beat cannot wait for GO ON | #780 | R35 | e024-F9 |
| 158 | 1 |  | A conversation resumed says only that it resumes | new |  | e041-F32 |
| 159 | 1 |  | GO ON, AND and TELL ME MORE as answers in an exchange do not all work | new |  | e031-F25 |
| 160 | 1 |  | A topic row on a conversation's words makes it lose its first line | new |  | e030-F15 |
| 161 | 1 |  | `after hearing` prints where the player is not | #783 |  | e030-F37 |
| 162 | 1 |  | A listener misses a line if the player talked to them last | #1015 is near |  | e025-F6 |
| 163 | 1 | K44 | `refuse` in an exchange's answer is ignored | new |  | e032-F13 |
| 164 | 1 |  | `asked once` and `asked again` in an exchange's answer are never true | new |  | e026-F10 |
| 165 | 1 |  | `on showing:` in an exchange never runs | #778 is near |  | e026-F9 |
| 166 | 1 |  | A `blocking` exchange does not block | new |  | e041-F23 |
| 167 | 1 |  | A restarted timer spends a turn in no state | new | R22 | e032-F4 |
| 168 | 1 |  | A timer's last line prints a turn before it expires | new | R22 | e030-F36 |
| 169 | 1 |  | A two-noun story verb with one thing absent: "I don't understand that." | new |  | e041-F24 |
| 170 | 1 |  | A vehicle moved to a landmark does not get its coordinates | new |  | e024-F2 |
| 171 | 1 |  | People and things moved into open country with the player are "too far away", and animals are lost | new |  | e003-F21 |
| 172 | 1 |  | `is in <expanse>` is read before the boat has moved | new |  | e024-F4 |
| 173 | 1 | K58 | `has` is true of a thing in a closed container | new |  | e025-F34 |
| 174 | 1 | K56 | `remove` on scenery in a region leaves it there | new |  | e026-F7 |
| 175 | 1 |  | `on the player talking` on a thing that is not a person never runs | new |  | e026-F28 |
| 176 | 1 |  | A person who walks several rooms in one clause is announced in each | new |  | e027-F35 |
| 177 | 1 |  | `move to` from inside a vehicle never happens | new |  | e029-F7 |
| 178 | 1 |  | Putting a person somewhere prints nothing | #779 is near |  | e029-F41 |
| 179 | 1 |  | A thing on a thing on a supporter is not listed | new |  | e031-F37 |
| 180 | 1 |  | A region's entering clause does not run where the player starts | new |  | e033-F40 |
| 181 | 1 |  | A character line on the player's own person slows other people's goals | new |  | e039-F2 |
| 182 | 1 |  | A `patrol` person is listed after setting off | new |  | e041-F10 |
| 183 | 1 |  | A clause for "ask someone for" on the thing answers whoever is asked | new | R25 | e036-F35 |
| 184 | 1 |  | No clause catches every way of speaking to a person | new | R36 | e036-F36 |
| 185 | 1 |  | `stopping` keeps one count for each phrasebook | new |  | e037-F32 |
| 186 | 1 |  | TELL does not count as having been asked, in a claim | new |  | e038-F23 |
| 187 | 1 |  | `admits pushing` on an exit to outside is ignored | new |  | e042-F22 |
| 188 | 1 |  | A thing's `pushing` clause cannot tell whether a direction was given | new |  | e042-F23 |
| 189 | 1 |  | "There are no obvious exits." where OUT works | new |  | e042-F41 |
| 190 | 1 |  | An `on` clause that moves the player away still prints the standard line | new |  | e042-F42 |
| 191 | 1 |  | Another person cannot be refused entry to a room | new |  | e001-F3 |
| 192 | 1 | K29 | `must be in the Yard or in the Barn` drops everything after `or` | new | R17, R18 | e001-F17 |
| 193 | 1 |  | A goal's act that the player cannot see leaves no trace | new |  | e001-F37 |
| 194 | 1 |  | A clause that always answers EXAMINE hides the thing's description | new |  | e001-F40 |
| 195 | 1 |  | One word inside a thing's name answers for something else | new |  | e001-F41 |
| 196 | 1 |  | `leave` in a topic row does not take the person out of the room | #778 |  | e002-F12 |
| 197 | 1 |  | Which way the second coordinate runs is not said | new |  | e003-F20 |
| 198 | 1 |  | READ on a readable thing that is attached prints nothing | new |  | e007-F17 |
| 199 | 1 | K36 | `start` on a timer that was stopped does nothing | ADR-217 is near |  | e004-F1 |
| 200 | 1 |  | A phrasebook is chosen when the turn is printed, after the change | new |  | e004-F2 |
| 201 | 1 |  | `costs` does not stop TAKE without paying | new |  | e016-F33 |
| 202 | 1 | K28 | `when red or green` in a `select` matches only the first | new |  | e004-F34 |
| 203 | 1 |  | A concealed thing is shown by opening its container | new |  | e005-F14 |
| 204 | 1 |  | Of grammar lines that begin alike, only the first works | new |  | e005-F33 |
| 205 | 1 |  | A thing placed in a room and carried by a person: carrying wins, and nothing says so | new |  | e005-F38 |
| 206 | 1 |  | The player moved by a machine: the new room is not described until the next command | new |  | e006-F4 |
| 207 | 1 |  | A verb of two things works one way round only | new | R25 | e008-F2 |
| 208 | 1 | K30 | `knows <topic>, certain` in a condition ignores how sure the person is | new |  | e008-F10 |
| 209 | 1 |  | A person in a clause's second place is any thing at all | new | R25 | e008-F37 |
| 210 | 1 |  | Putting or giving yourself prints nothing | #1032, #1056 |  | e008-F46 |
| 211 | 1 |  | ASK someone FOR a thing whose name the player also carries | new |  | e009-F48 |
| 212 | 1 |  | A patrol and a goal on one person: the goal never speaks | new |  | e011-F1 |
| 213 | 1 |  | Showing a thing to somebody does not count as their examining it | new |  | e011-F11 |
| 214 | 1 |  | A person who is dead at the start still answers questions | new |  | e012-F19 |
| 215 | 1 |  | A hidden player stays hidden after leaving the room | new |  | e014-F4 |
| 216 | 1 |  | A conversation opens to a player who is hidden | new |  | e014-F31 |
| 217 | 1 |  | `then asks` opens a question that nobody has put into words | new |  | e014-F34 |
| 218 | 1 |  | Taking what another person carries: "You can't reach", with the person beside you | new |  | e014-F41 |
| 219 | 1 |  | A supporter that conditions call `in` refuses PUT IN | new | R83 | e018-F13 |
| 220 | 1 |  | With two people in the room, `on silence` goes on for one of them only | new |  | e018-F37 |
| 221 | 1 |  | `on silence` waits until the person has been spoken to | new |  | e018-F38 |
| 222 | 1 |  | A question in ordinary words is answered "Ask it where?" | new |  | e018-F48 |
| 223 | 1 |  | `on every turn` in a playable person's own block never runs | new |  | e019-F23 |
| 224 | 1 |  | Asking about something else gets only the parting line, and the question is lost | new |  | e019-F35 |
| 225 | 1 |  | A vehicle cannot refuse its own journey | new |  | e020-F6 |
| 226 | 1 |  | TAKE ALL takes the cell out of a lit lamp in hand | new |  | e020-F19 |
| 227 | 1 |  | Asking somebody from a supporter: "too far away" | #1010 |  | e021-F11 |
| 228 | 1 |  | People remember what the player only carried past them | new |  | e007-F46 |
| 229 | 1 |  | A goal step with words added by `extend action` never happens | new |  | e023-F13 |
| 230 | 1 |  | Of two goals with equal priority, one never speaks | new |  | e023-F14 |
| 231 | 1 |  | A question asked while another person's talk is open is lost | new |  | e028-F2 |
| 232 | 1 |  | A vehicle's own clause does not speak to those in its rooms | #607 |  | e028-F9 |
| 233 | 1 |  | A vehicle on a line stays in the room until it arrives | new |  | e028-F34 |
| 234 | 1 |  | What a machine says is heard everywhere | new |  | e044-F11 |
| 235 | 1 |  | `win` in a conclusion reached by WAIT loses the last words | new |  | e044-F14 |
| 236 | 1 |  | `move … to a random adjacent room` goes through closed doors | #601 is near |  | e053-F6 |
| 237 | 1 |  | SMELL and LISTEN on a closed container give a different answer from the room's | new |  | e053-F18, e053-F36 |
| 238 | 1 |  | `never betrays a confidence` holds only against the player's questions | new |  | e056-F6 |
| 239 | 1 |  | A `claims` line spoken from an `on` clause costs the speaker nothing | new |  | e056-F10 |
| 240 | 1 |  | A thing's clause runs when the thing is only the tool | new | R57 | e059-F7 |
| 241 | 1 |  | TAKE of several things checks a limit before any of them is moved | new |  | e059-F16 |
| 242 | 1 |  | A vehicle cannot be named from its own seat in the dark | new |  | e059-F23 |
| 243 | 1 |  | `play ambient` before the game starts plays nothing | new |  | e068-F4 |
| 244 | 1 |  | A theme or template name is not checked | #749, #783 | R62 | e068-F7 |
| 245 | 1 |  | A claim cannot compare a channel that carries a number | new |  | e068-F9 |
| 246 | 1 |  | A greeting row's `when` is read after the row has moved the person | new |  | e072-F4 |
| 247 | 1 |  | The player goes on fighting after being knocked out | new |  | e072-F11 |
| 248 | 1 |  | A change of heading keeps the old speed for a step | new |  | e025-F20 |
| 249 | 1 |  | EMPTY says "onto the floor" out of doors | new |  | e026-F49 |
| 250 | 1 |  | "You take the line from the Mark Buoy", a room, from inside a vehicle | new |  | e027-F41 |
| 251 | 1 |  | SIT is unknown, and one gets "into" a stool | new |  | e030-F44 |
| 252 | 1 |  | "The notes reads:" | new |  | e037-F17 |
| 253 | 1 |  | A bracket in `readable with text` is printed as typed | #979 is near |  | e041-F34 |
| 254 | 1 |  | A container's own list of contents follows the author's sentence about opening it | new |  | e002-F45 |
| 255 | 1 |  | TAKE ALL with nothing to take is answered with a joke | new |  | e008-F47 |
| 256 | 1 |  | The player moved on arriving: the second room's heading prints twice | #815 is near |  | e010-F7 |
| 257 | 1 |  | A line heard from an unseen speaker gets quotation marks round its own | new |  | e020-F23 |
| 258 | 1 |  | "You're already in the sled", of a thing one gets on | new |  | e059-F44 |
| 259 | 1 |  | The stock line for touching scenery calls steam solid | new |  | e059-F45 |
| 260 | 1 |  | The stock line for switching on says the thing hums to life | new |  | e068-F46 |
| 261 | 0 |  | A refusal is accepted and ignored everywhere but in an `on` clause, an action and a topic row | new |  | `rules/statements-by-body.md`, 1 |
| 262 | 0 |  | `change mood` or `change feeling` on the story's own clock fails without a word, and in `before the game starts` stops the story loading | #780 is near | R38, R39 | `rules/statements-by-body.md`, 2 |
| 263 | 0 |  | `first time` never runs in a timer, a machine, an action's topic row or a greeting's `on leaving` | #926 is near |  | `rules/statements-by-body.md`, 5 |
| 264 | 0 |  | `win`, `lose` or `kill` in a topic row, an initiative row or `on parting` loses the row's own words | new |  | `rules/statements-by-body.md`, 7 |
| 265 | 0 |  | In a greeting's `on leaving` the talking statements break the rule, and in `on parting` they do nothing | #1041 is near | R34 | `rules/statements-by-body.md`, 8 |
| 266 | 0 |  | `deflect` beside a phrase: only one of the two is said | new |  | `rules/statements-by-body.md`, 8 |
| 267 | 0 |  | A goal reads `remove`, `start` and `move … to` as the person's own acts | new | R49 in part | `rules/statements-by-body.md`, 9 |
| 268 | 0 |  | `before the game starts` accepts a `phrase` inside a block and loses it, and `win` there ends the story before the first command | new |  | `rules/statements-by-body.md`, 10 |
| 269 | 0 |  | Text written under a `phrase` is not read in a timer's `meanwhile` or an action's topic row | new |  | `rules/statements-by-body.md`, 11 |
| 270 | 0 |  | `while` on an `after` head is asked before the act on a thing and after it on a room | new |  | `rules/conditions.md`, 3 |
| 271 | 0 |  | A machine cannot wait for a condition that opens with `not` | new |  | `rules/conditions.md`, 9 |
| 272 | 0 |  | A topic row that names a room never answers | #242 is near |  | `rules/names.md`, 6 |
| 273 | 0 |  | A machine's trigger reads a name with no article as a condition | new | R12 | `rules/names.md`, 2 |
| 274 | 0 |  | A hyphen in a `create` line has to be typed by the player | new |  | `rules/names.md`, 9 |
| 275 | 0 |  | `refuse … with` stops the act and prints nothing | new | R28 | `rules/values.md`, 3 |
| 276 | 0 |  | A trait's field takes a value of any type | new |  | `rules/values.md`, 1 |
| 277 | 0 |  | A second `with` on a trait line or an `emit` compiles in part and fails in play | #771 |  | `rules/values.md`, 2 |
| 278 | 0 |  | `{number:…}` prints nothing for a value that is no number | new | R28 | `rules/values.md`, 6 |
| 279 | 0 |  | `raise` and `change` drop what follows their value | #964 is near |  | `rules/values.md`, 9 |
| 280 | 0 |  | `announce combined` prints nothing | new |  | `areas/whole-story.md`, `probes/ws-scores` |
| 281 | 0 |  | The rank at 0 is announced with the first points | new |  | `areas/whole-story.md` |
| 282 | 0 |  | A comment inside a block, above its prose, is read out to the player | new |  | `areas/whole-story.md`, `probes/ws-files` |
| 283 | 0 |  | A story that imports a grammar file has its `grammar` line ignored, with no message | new | R54 | `areas/whole-story.md` |
| 284 | 0 |  | On the turn the player's role moves, the line speaks of the old player as somebody else | #618 is near |  | `variant-stories.md`, `probes/vs-two-leads` |
