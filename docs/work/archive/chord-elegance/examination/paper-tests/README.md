# The paper tests

Phase 25. Four finished stories were rewritten whole in the draft by four agents, each given only the draft and its story (R68). Nothing was compiled or played.

| Story | Kind | 4.5.0 | First pass | Second pass | Last |
|---|---|---|---|---|---|
| [`e009-glasshouse-nine`](e009-glasshouse-nine/) | a murder mystery | 997 | 932 | 943 | 944 |
| [`e020-salvage-rights`](e020-salvage-rights/) | machines on a wreck | 1,195 | 1,135 | 1,144 | 1,146 |
| [`e025-mail-ship-to-tristan`](e025-mail-ship-to-tristan/) | a voyage | 1,278 | 1,222 | 1,223 | 1,227 |
| [`e042-elevator-inspector`](e042-elevator-inspector/) | against the clock | 1,650 | 1,576 | 1,584 | 1,605 |

Non-blank lines. The second pass followed R69 to R75, and the third R76 to R78. Afterwards the main session put R81 into `e020` and `e042`, and took six repeated conditions off the hour clock in `e009`.

[`intents.md`](intents.md) sets each of the 175 items of the four intent files beside the lines that carry it. Two small things in `e020` are not carried, and 4.5.0 does not carry them either: pushing the beacon switch without power, and the state of that switch when it is looked at.

## The findings of the first pass

92 findings, none of them open. "Corrected" means that the draft now says it, and that it is what 4.5.0 does or what a ruling already said.

| Finding | What it says | What became of it |
|---|---|---|
| e009 P1 | A default response has no phrase name and no language | settled by R71 |
| e009 P2 | Lionel's honor | follows from R58 to R60 |
| e009 P3 | One requirement for a dial is repeated for each mark on it | settled by R69 |
| e009 P4 | Two refusals and the rest of an action | settled by R69 |
| e009 P5 | A topic row in an action cannot state its situation | settled by R70 |
| e009 P6 | Two things shown to one person make four clauses | noted: things cannot be joined with `or`; two clauses |
| e009 P7 | The heading of a default response can say the opposite of its text | settled by R71 |
| e009 P8 | A long negative at the head of a clause | settled by R72 |
| e009 P9 | The author now chooses between `a` and `an`, and loses `the` | follows from R4 and R5; noted |
| e009 P10 | Which default response a word that is not listed gets | settled by R71 |
| e009 P11 | Whether an action's clauses are read before its topic rows | corrected: the action's clauses first |
| e009 P12 | How `setting to noon` ranks against `setting` | corrected: the value is part of the act |
| e009 P13 | How the act `asking_for` is written with two things | settled by R75 |
| e009 P14 | Whether `some` is an article | corrected: `some` is an article |
| e009 P15 | `singular of` is both gone and present | corrected: may be written, never asked for |
| e009 P16 | What the article on a room or region prints | as in 4.5.0, a heading prints no article: `probes/pt-prints` prints `Gatehouse` |
| e009 P17 | How often a goal runs when it does not say | corrected: once each time, as in 4.5.0 |
| e009 P18 | What `content` is in a marker | noted: every marker of 4.5.0 |
| e009 P19 | Whether a second `award` pays again | it pays once: `packages/world-model/src/world/ScoreLedger.ts:61` reads `Award points for an achievement. Returns false if already awarded.` |
| e020 P1 | A clause whose two things are joined by two words | corrected: several joining words |
| e020 P2 | A temperament that weighs honor | follows from R58 to R60 |
| e020 P3 | A clause with several refusals repeats the ones before it | settled by R69 |
| e020 P4 | A forgotten case is silent | less by R69; a check for Chord Ava |
| e020 P5 | Three controls repeat the same two situations | settled by R69 |
| e020 P6 | A topic row has nowhere to put the situation of a refusal | settled by R70 |
| e020 P7 | A default response is text, so one sentence is written three times | settled by R71 |
| e020 P8 | A name with a joining word in it | settled by R75 |
| e020 P9 | "Does not have" is awkward on a blocked exit | settled by R72 |
| e020 P10 | What to call the thing that `anything` stood for | gap G51, for a later plan (R56) |
| e020 P11 | Whether one thing can be asked to be another | gap G52, for a later plan (R56) |
| e020 P12 | What word follows `cannot be` | settled by R71 |
| e020 P13 | Whether `must be visible` has a default response | settled by R71 |
| e020 P14 | `content` is used and never defined | noted: every marker of 4.5.0 |
| e020 P15 | Whether `select on` can take a machine | corrected by R23: whatever can be asked its state can be selected on |
| e020 P16 | When a machine is asked, on the turn that moves it | corrected: asked before the act |
| e020 P17 | Which word joins the two things of a platform action | corrected: any joining word of the action's grammar |
| e020 P18 | What `the` and no article print, outside a list | corrected: "the" in a sentence, none in a heading, none for a name with none |
| e020 P19 | `some` on a `create` line | corrected: `some` is an article |
| e020 P20 | `singular of` and `plural of` | corrected: may be written, never asked for |
| e020 P21 | Whether the first-from-the-top rule covers traits and exits | corrected: ADR-118 stands between blocks |
| e020 P22 | A clause on asking with no `while` | done again in the third pass, by R77 |
| e020 P23 | Whether `about` answers a look-up in a book | yes, as in 4.5.0 (`website/src/app/chord/guide/behavior/topic-tables/content.mdx:28`) |
| e025 P1 | A topic that is refused only in some situations | settled by R70 |
| e025 P2 | "Anyone but him" as the other thing in a clause | settled by R69: the person named first, then `anything` |
| e025 P3 | A temperament that weighs honor | follows from R58 to R60 |
| e025 P4 | Six refusals in a row, in the story's main action | settled by R69 |
| e025 P5 | The same with the radio, where the conditions are not exclusive | settled by R69 |
| e025 P6 | A row whose lines all repeat one condition, in an order that matters | settled by R70 |
| e025 P7 | A thing repeats the requirement of the action it answers | corrected: the action's clauses first |
| e025 P8 | Requirements turned round | settled by R72 |
| e025 P9 | Long heads | less by R69 |
| e025 P10 | Which clause is asked first when they stand in different blocks | corrected: ADR-118 stands between blocks |
| e025 P11 | Whether only one `on every turn` or `after` clause answers | corrected: all that hold run |
| e025 P12 | When an `after` clause asks its `while` | as in 4.5.0 (`rules/conditions.md`, 2 and 3) |
| e025 P13 | When a clock moves, and what can be asked of it | settled by R73 and R74 |
| e025 P14 | A number in a text with a word before it | noted: every marker of 4.5.0 |
| e025 P15 | What a clause inside an action looks like, and where the act itself goes | corrected: clauses, and bare lines for what the act does |
| e025 P16 | The owner's name in a trait, and the joining word | corrected: `it`, and any joining word of the act |
| e025 P17 | `some` | corrected: `some` is an article |
| e025 P18 | `singular of` | corrected: may be written, never asked for |
| e025 P19 | Which kinds need `singular`, and what the article does for a place | corrected: every kind but a person, a room and a region |
| e025 P20 | Whether `arrives at` works for a ship on open water | yes, wherever `is at` holds; a reading of R33 |
| e025 P21 | How near `holding` is | as in 4.5.0, a thing in a carried container counts: `probes/pt-prints` prints `You have the pen.` |
| e025 P22 | Which failures the default responses cover | settled by R71 |
| e025 P23 | Whether "no clause is a fallback" reaches the lists inside a goal | done again in the third pass, by R77 |
| e025 P24 | A counter named with its article | corrected: an article may stand there |
| e042 P1 | An answer to any question that no topic covers | done again in the third pass, by R77 |
| e042 P2 | A thing whose other name is a number | corrected: a number may be an `aka` name |
| e042 P3 | A long list of requirements repeats itself at every step | settled by R69 |
| e042 P4 | A guard in one trait is now written in every clause it guards | settled by R69 |
| e042 P5 | The two buttons on the car top | settled by R69 |
| e042 P6 | Work that several situations share is copied into each | noted: work shared by several situations is written in each |
| e042 P7 | A gap between clauses is silent | less by R69; a check for Chord Ava |
| e042 P8 | "During the hour of six" takes two conditions, and the short form is a trap | settled by R73 and R74 |
| e042 P9 | The minute alone is longer to ask for | settled by R73 and R74 |
| e042 P10 | When in a turn the clock moves | corrected: before the `on every turn` clauses |
| e042 P11 | What `at` means, for a clock | settled by R73: the moment |
| e042 P12 | How the figures of a clock are named, and where they may stand | settled by R73 and R74 |
| e042 P13 | A value and a thing with the same name, inside a text | the name of a value comes before a thing's other names; a reading of R28 |
| e042 P14 | The joining word of a clause with two things | corrected: any joining word of the action's grammar |
| e042 P15 | Asking a person for a thing | settled by R75 |
| e042 P16 | "The first from the top", when the clauses are in different blocks | corrected: ADR-118 stands between blocks |
| e042 P17 | When a `when` in a body is asked | corrected: a line sees the lines above it |
| e042 P18 | Whether a machine's lines may lean on each other | done again in the third pass, by R77 |
| e042 P19 | Whether phrasebooks may lean on each other | as in 4.5.0, the first in the file: `probes/pt-prints` prints `From the first book.` |
| e042 P20 | How often a goal runs when its line does not say | corrected: once each time, as in 4.5.0 |
| e042 P21 | What asks for `singular`, and what became of `singular of` | corrected: every kind but a person, a room and a region |
| e042 P22 | Which article everything else prints | corrected: "the" in a sentence, none in a heading, none for a name with none |
| e042 P23 | The text of a default response has no name | settled by R71 |
| e042 P24 | A thing with no description except the ones that have a `while` | yes; with none that holds, the platform's own line: `probes/pt-prints` prints `The lamp is just a lamp.` |
| e042 P25 | When the `while` of a moving, expiring or arriving clause is asked | asked as in 4.5.0; a `move` to the place is an arrival, a reading of R33 |
| e042 P26 | Rooms as the arms of a `select on` | a fault already known (`rules/names.md`, 5) |

## New in the second pass

| Finding | What it says | What became of it |
|---|---|---|
| e009 P20, e020 P25, e042 P31 | The order of the clauses carries meaning that no head shows | less by R77: each clause now says when it answers |
| e009 P21, e020 P24, e025 P25, e042 P29 | A topic row with a `while` repeats its words | the price of R70; a check for Chord Ava: rows whose words have drifted apart |
| e009 P22, e042 P30 | The answers of a question, and greetings, take no `while` | settled by R78 |
| e009 P23, e020 P26 | An act of several words can be read in two ways | corrected: the longest name of an act |
| e009 P24, e020 P27 | The account pointed to changes by an old number | corrected |
| e025 P26 | Whether a clock's hours are 16 or 4 in the afternoon | settled by R79 |
| e025 P27, e042 P28 | `on` and `after` had two rules | settled by R76 |
| e025 P28, e042 P27 | Whether a trait's guard comes in time for a thing's own clause | corrected: every refusal is asked before any clause does its work |
| e042 P32 | Whether `until 7:00am` takes in seven o'clock | corrected: it does not |

## New in the third pass

| Finding | What it says | What became of it |
|---|---|---|
| e009 P25, e020 P28, e025 P31 | When two clauses stand beside each other | corrected: one act on the same things |
| e009 P26, e020 P29, e025 P30, e042 P34 | A state added later may match no clause, and nothing says so | the price of R77; a check for Chord Ava |
| e020 P22, e042 P1 | A person's answer to whatever their topics do not list | settled by R80 and R81 |
| e025 P29 | Two descriptions of Agnes that would never be said | corrected: every `phrase detail` that holds is printed, as `probes/pt-prints` shows |
| e025 P32, e042 P35 | A reason with two parts is easily turned round wrongly | the price of R77; a check for Chord Ava |
| e042 P33 | Whether an exit beside `is blocked` is a default | corrected: it is not |
| e042 P36 | A trait's phrase for things that have none of their own | noted: it is the trait's own text (`trait-phrases`), kept |
