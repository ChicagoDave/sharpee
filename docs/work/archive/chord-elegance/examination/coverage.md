# A story and a turn for every feature

Every feature in force in [the ledger](feature-ledger.md), with the corpus story that uses it, the line, and the turn where a player can see it work. A feature with no such turn is on one of the two lists at the end, with the story that was written to show it and what was found.

`node docs/work/chord-elegance/tools/coverage.mjs` checks this file. It plays the stories again from their stored test trees, and finds:

- a feature that is left out or written twice;
- a cited line that does not hold the feature's form;
- a cited turn that does not print what is quoted;
- a feature listed as used by no story when one uses it.

It does not check that the cited line is what made the turn print those words. That was read by eye, row by row, on 2026-12-30. For the rows of the five stories written in Phase 21, nearly every form was also taken out of a copy of the story, and the words or the values sent to the page changed. Not tested that way: the `is breaking` line of L208, and the numbered rooms of L74.

Six of those rows are shown only in part. The part with no effect is a fault, listed in [the tally](../tallies/coverage-stories.md): `template` (L3), `protects` and `except to protect` (L206), `honor` (L207), `burdened by` (L208), every personality word tried but `remorseful` (L197), and `deflect to`, which prints what a plain `phrase` would (L194).

Files are named from `docs/work/chord-elegance/corpus/`. A turn is named by what the player types, and `(opening)` is what is printed before the first command. Where the turn is `none`, the feature prints nothing by design, and the last column says how else it is seen. One turn may show several features, and one feature may be used in many stories: the row gives one place, not the best or the only one.

A row is one thing an author can do, so a row that joins several forms is shown by one of them. L49, for instance, is shown by a hidden thing and not by a hiding place.

## The table

### The story, its files and its opening

| Row | Feature | Story and line | Turn | What it prints |
|---|---|---|---|---|
| L1 | The story header | `e001-surveyors-chest/e001-surveyors-chest.story:1` | `(opening)` | `The Surveyor's Chest` |
| L3 | Settings for the built game | `e068-breadfruit-and-radio/e068-breadfruit-and-radio.story:9` | none | The page shows it. A published copy opens in the `paper` theme, and one without the line opens in `classic`. The `template` line beside it is ignored by the build, which is a fault. |
| L4 | Publishing the source | `e068-breadfruit-and-radio/e068-breadfruit-and-radio.story:11` | none | The published game holds the story and its imported files. A copy without the line holds neither. |
| L226 | What a new test claims | `e068-breadfruit-and-radio/e068-breadfruit-and-radio.story:12` | none | A recorded test shows it. With the line, a recorded `look` claims the room's description. Without it, the recording claims nothing. |
| L5 | The prologue | `e001-surveyors-chest/e001-surveyors-chest.story:9` | `(opening)` | `The Skelder reservoir drowned the village of Nether Skelder in 1923.` |
| L6 | Setting the world up before play | `e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.story:53` | `wait` | `Silas's chin sinks into his cardigan. He is asleep.` |
| L7 | The order of the opening | `e038-the-weather-guild/e038-the-weather-guild.story:31` | `(opening)` | `call the storm back and see it sent on. The Weather Guild` |
| L8 | Comments | `e001-surveyors-chest/e001-surveyors-chest.story:41` | none | No turn prints it, which is what it is for: a comment is seen only in the source. |
| L9 | Several files | `e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.story:37` | `(opening)` | `Tamarisk and sea-lavender, blown flat` |
| L12 | Extensions | `e022-first-contact-kitchen/e022-first-contact-kitchen.story:9` | `add chicory to pot` | `Your stomach makes a small enquiry.` |
| L13 | Claims about the finished story | `e005-cartographers-children/e005-cartographers-children.claims.chord:6` | none | The story never includes the file. `./sharpee test` checks what it claims. |

### Things, names and kinds

| Row | Feature | Story and line | Turn | What it prints |
|---|---|---|---|---|
| L15 | Creating a thing | `e001-surveyors-chest/e001-surveyors-chest.story:46` | `down` | `Below the old waterline the birdsong stops.` |
| L16 | Other names | `e001-surveyors-chest/e001-surveyors-chest.story:200` | `enter boat` | `"She's not a bench," says Orrin.` |
| L19 | Kinds | `e033-parade-day-gridlock/e033-parade-day-gridlock.story:146` | `get on bicycle` | `You get onto the bicycle.` |
| L21 | Trait words | `e042-elevator-inspector/e042-elevator-inspector.story:232` | `push trolley north` | `You push the trolley north.` |
| L22 | Settings on a trait word | `e004-auction-lot-forty/e004-auction-lot-forty.story:877` | `unlock drawer with key` | `You unlock the desk drawer with the brass key.` |
| L24 | A list as a setting | `e005-cartographers-children/e005-cartographers-children.story:1126` | `up` | `You can see Tilde here.` |
| L25 | A trait word that holds only sometimes | `e031-taxi-in-the-rain/e031-taxi-in-the-rain.story:611` | `turn on torch` | `The torch switches on, banishing the darkness. Ice House` |
| L26 | One or many | `e004-auction-lot-forty/e004-auction-lot-forty.story:410` | `open bag` | `In the Gladstone bag you see spectacles.` |
| L27 | Names with no article | `e001-surveyors-chest/e001-surveyors-chest.story:351` | `south` | `You can see Desmond Pike here.` |
| L28 | A person's pronouns | `e002-paper-trail-of-aunt-ida/people.chord:200` | `show receipts to perry` | `hands it back with thons best manners` |
| L29 | Pronoun sets of the author's own | `e002-paper-trail-of-aunt-ida/people.chord:28` | `show receipts to perry` | `thon hands it back with thons best manners` |
| L30 | Names that hold a possessive, an "and" or an ampersand | `e005-cartographers-children/e005-cartographers-children.story:166` | `north` | `Brite's Shop` |
| L31 | Where a thing starts | `e001-surveyors-chest/e001-surveyors-chest.story:140` | `take coat` | `You take the Water Board coat from the pegs.` |
| L32 | Where a person starts | `e001-surveyors-chest/e001-surveyors-chest.story:1084` | `(opening)` | `Overlook` |
| L33 | What a person starts with | `e004-auction-lot-forty/e004-auction-lot-forty.story:1079` | `examine purse` | `Fifty-pence pieces in the purse: 8.` |
| L34 | One thing in many rooms | `e002-paper-trail-of-aunt-ida/house.chord:52` | `examine stairs` | `Every tread has its own opinion of you.` |
| L35 | How a thing starts | `e006-metal-detector-club/e006-metal-detector-club.story:684` | `open bottom gate` | `The bottom gate is locked.` |
| L36 | The description | `e001-surveyors-chest/e001-surveyors-chest.story:51` | `down` | `Below the old waterline the birdsong stops.` |
| L37 | Asking what a thing is | `e019-the-long-sleepers/traits.chord:121` | `join looped half with lamp` | `There is nothing for that to join to.` |

### What the trait words do

| Row | Feature | Story and line | Turn | What it prints |
|---|---|---|---|---|
| L38 | Containers and surfaces, and how much they hold | `e018-airless/e018-airless.story:780` | `put plate on hole` | `There's no space on the hole.` |
| L40 | Containers that show what is inside | `e005-cartographers-children/e005-cartographers-children.story:609` | `north` | `In the shop frame you see a green piece.` |
| L41 | Holders whose contents are not listed | `e031-taxi-in-the-rain/e031-taxi-in-the-rain.story:849` | none | The word leaves something out: whoever has it is not named in the list of who is there. |
| L42 | People whose things are in reach | `e072-ghost-of-the-galleon/e072-ghost-of-the-galleon.story:543` | `take glass from wat` | `You take the half-hour glass from Wat Penrose.` |
| L43 | Things that open and lock | `e004-auction-lot-forty/e004-auction-lot-forty.story:877` | `unlock drawer with key` | `You unlock the desk drawer with the brass key.` |
| L44 | Things that open or close themselves | `e053-snow-school/e053-snow-school.story:1086` | `unlock lock with key` | `and it swings open.` |
| L45 | Things to wear | `e001-surveyors-chest/e001-surveyors-chest.story:139` | `wear coat` | `You put on the Water Board coat.` |
| L46 | Food and drink | `e012-death-on-the-night-shift/ground-floor.chord:37` | `eat sandwich` | `You eat the bacon sandwich.` |
| L47 | Things to read | `e003-desert-caravan-cache/e003-desert-caravan-cache.story:834` | `read slip` | `The paper slip reads: Of the nine, the tallest.` |
| L48 | Things to get into and climb | `e001-surveyors-chest/e001-surveyors-chest.story:201` | `enter boat` | `You get into the rowing boat.` |
| L49 | Hidden things and hiding places | `e011-the-fifth-bellringer/e011-the-fifth-bellringer.story:541` | `search ivy` | `Hidden inside the ivy, you discover: a long ladder.` |
| L50 | Things to cut, dig and burn | `e001-surveyors-chest/e001-surveyors-chest.story:771` | `dig turf` | `You need the spade to dig the turf.` |
| L51 | Dials | `e009-glasshouse-nine/e009-glasshouse-nine.story:517` | `set clock to ten` | `You set the hour clock to ten.` |
| L52 | Things for sale | `e004-auction-lot-forty/e004-auction-lot-forty.story:434` | `buy paddle` | `You buy the bidding paddle.` |
| L53 | Things fixed to others | `e004-auction-lot-forty/e004-auction-lot-forty.story:877` | `pull drawer` | `You pull the desk drawer free of the plain desk.` |
| L54 | Things that break | `e017-feather-and-scale/regions/wrongs.chord:81` | `break seal` | `The clay seal breaks!` |
| L55 | Lamps | `e009-glasshouse-nine/e009-glasshouse-nine.story:139` | `turn on torch` | `The torch switches on, banishing the darkness.` |
| L56 | Things that smell or sound | `e053-snow-school/e053-snow-school.story:992` | `smell` | `You smell food nearby.` |
| L57 | People who see in the dark | `e053-snow-school/e053-snow-school.story:742` | `call amos` | `walk straight to where the matches lie, in the pitch dark` |
| L58 | Fighting | `e072-ghost-of-the-galleon/e072-ghost-of-the-galleon.story:744` | `attack vane` | `You land a solid blow on Sergeant Vane` |
| L59 | Guards, wanderers and followers | `e017-feather-and-scale/regions/wrongs.chord:205` | `north` | `The clay servant follows you.` |

### Rooms, exits and regions

| Row | Feature | Story and line | Turn | What it prints |
|---|---|---|---|---|
| L60 | Exits | `e001-surveyors-chest/e001-surveyors-chest.story:176` | `down` | `The old road drops over the edge of the bowl` |
| L61 | In and out as directions | `e012-death-on-the-night-shift/ground-floor.chord:26` | `in` | `The cab smells of diesel and yesterday's bread.` |
| L62 | One-way exits | `e059-ice-road-sled/e059-ice-road-sled.story:438` | `north` | `There is no road that way.` |
| L63 | All of a room's exits on one line | `e005-cartographers-children/e005-cartographers-children.story:468` | `up` | `A landing with a fish carved in the wall.` |
| L64 | Blocked exits | `e001-surveyors-chest/e001-surveyors-chest.story:152` | `north` | `The valve house is locked, and the humming inside it does not stop for you.` |
| L65 | Exits that come and go | `e014-the-false-door/e014-the-false-door.story:555` | `west` | `The innermost room.` |
| L66 | Deadly exits and rooms | `e059-ice-road-sled/e059-ice-road-sled.story:407` | `south` | `then you are in black water with the light going up away from you` |
| L67 | Exits named by a command | `e024-chronometer/e024-chronometer.story:302` | `over the side` | `Ship's Side The Lodestar's side goes up like a wall` |
| L69 | Doors | `e005-cartographers-children/e005-cartographers-children.story:114` | `west` | `Blocks of pale stone stand about` |
| L70 | Things pushed from room to room | `e042-elevator-inspector/e042-elevator-inspector.story:239` | `push trolley north` | `You push the trolley north. Lobby` |
| L71 | Regions | `e001-surveyors-chest/e001-surveyors-chest.story:44` | `east` | `A slate slides off something, a long way away` |
| L73 | Entering and leaving a region | `e005-cartographers-children/e005-cartographers-children.story:441` | `south` | `The stair lets you out into the court, where it began.` |
| L74 | Many rooms alike | `e059-ice-road-sled/e059-ice-road-sled.story:388` | `south` | `White ice, flat as a table` |
| L75 | A table of exits | `e059-ice-road-sled/e059-ice-road-sled.story:396` | `east` | `Stretch 4` |
| L76 | Landing in a region | `e059-ice-road-sled/e059-ice-road-sled.story:385` | `look` | `Stretch 1` |
| L77 | A room's heading | `e010-snowbound-chess-club/e010-snowbound-chess-club.story:719` | `down` | `The Foot of the Stair` |
| L78 | A different description on the first visit | `e001-surveyors-chest/e001-surveyors-chest.story:88` | `(opening)` | `The bus leaves you at the overlook` |
| L79 | Dark rooms | `e009-glasshouse-nine/e009-glasshouse-nine.story:454` | `down` | `It is pitch dark down here.` |

### Vehicles, open ground and sailing

| Row | Feature | Story and line | Turn | What it prints |
|---|---|---|---|---|
| L80 | Vehicles | `e003-desert-caravan-cache/e003-desert-caravan-cache.story:716` | `wait` | `The riding camel arrives at the Old Woman Tree.` |
| L81 | A vehicle placed by the state of things | `e072-ghost-of-the-galleon/e072-ghost-of-the-galleon.story:491` | `pull cord` | `The diving bell arrives at the After Hatch.` |
| L82 | Starting, stopping and sending a vehicle | `e026-whale-road/e026-whale-road.story:768` | `call ahead` | `The Sea-Hind arrives at the Tooth Channel.` |
| L83 | Asking where a vehicle is | `e024-chronometer/e024-chronometer.story:1174` | `exit` | `There is nothing out there to step onto.` |
| L84 | Vehicles with rooms inside, and rooms that admit vehicles | `e033-parade-day-gridlock/e033-parade-day-gridlock.story:192` | `west` | `Striped awnings, wet stone, and long tables of fish` |
| L85 | Open ground on a grid | `e003-desert-caravan-cache/e003-desert-caravan-cache.story:707` | `look` | `The Soft Crust, on the horizon, to the southeast.` |
| L86 | Seeing from a distance | `e003-desert-caravan-cache/e003-desert-caravan-cache.story:722` | `look` | `The Soft Crust, on the horizon, to the southeast.` |
| L87 | Sailing | `e023-doldrums/e023-doldrums.story:77` | `ahead` | `she stops dead. She must bear away.` |

### Reactions and what they do

| Row | Feature | Story and line | Turn | What it prints |
|---|---|---|---|---|
| L88 | Answering a command | `e001-surveyors-chest/e001-surveyors-chest.story:168` | `open valve house` | `The valve house is locked, and the humming inside it does not stop for you.` |
| L89 | Reacting to what was done | `e002-paper-trail-of-aunt-ida/house.chord:82` | `east` | `The solicitor rises, and puts a cream envelope into your hand.` |
| L91 | "It" in a trait and in a named condition | `e023-doldrums/e023-doldrums.story:468` | `strike crown cask` | `It rings, a long hollow note` |
| L92 | Saying who acts | `e001-surveyors-chest/e001-surveyors-chest.story:763` | `dig turf` | `Orrin Tull comes across the new water in a boat called Hope` |
| L93 | Several acts in one clause | `e001-surveyors-chest/e001-surveyors-chest.story:383` | `take notebook` | `Pike closes the red notebook on one finger.` |
| L94 | The other thing in the command | `e001-surveyors-chest/e001-surveyors-chest.story:231` | `give tobacco to orrin` | `Orrin breaks the seal with a thumbnail` |
| L96 | Something every turn | `e001-surveyors-chest/e001-surveyors-chest.story:19` | `east` | `A slate slides off something, a long way away` |
| L97 | A condition on a clause | `e003-desert-caravan-cache/e003-desert-caravan-cache.story:21` | `south` | `The caravan comes up behind you` |
| L98 | Once only | `e001-surveyors-chest/e001-surveyors-chest.story:49` | `down` | `Below the old waterline the birdsong stops.` |
| L99 | Order between traits | `e042-elevator-inspector/e042-elevator-inspector.story:93` | `press 4` | `Nothing moves. The brake is down on lift four` |
| L101 | Refusing | `e001-surveyors-chest/e001-surveyors-chest.story:169` | `open valve house` | `The valve house is locked` |
| L102 | Requirements | `e001-surveyors-chest/e001-surveyors-chest.story:208` | `enter boat` | `You have one foot over the side when you think better of it.` |
| L104 | A condition on one statement | `e001-surveyors-chest/e001-surveyors-chest.story:29` | `z` | `The water does not come like a wave in a painting.` |
| L105 | Choosing by a state | `e002-paper-trail-of-aunt-ida/people.chord:134` | `wait` | `Silas's chin sinks into his cardigan. He is asleep.` |
| L106 | Choosing by turn or by chance | `e014-the-false-door/e014-the-false-door.story:302` | `touch bust` | `You put a finger on the nose.` |
| L107 | The first time, the second time | `e007-dinner-at-harrow-lock/e007-dinner-at-harrow-lock.story:258` | `ask amory about edmund` | `"Poor fellow. A faint, I expect` |
| L108 | Doing something to each of a set | `e012-death-on-the-night-shift/e012-death-on-the-night-shift.story:91` | `examine docket` | `There is a tick against` |
| L109 | Moving a thing | `e001-surveyors-chest/e001-surveyors-chest.story:24` | `w` | `Desmond Pike strolls after you` |
| L110 | A random room next door | `e053-snow-school/e053-snow-school.story:29` | `wait` | `Small boots hammer out through the south doorway` |
| L111 | Taking a thing out of the game | `e008-the-understudy/e008-the-understudy.story:941` | `give coffee to archie` | `Archie drinks it down in one` |
| L112 | Changing a state | `e003-desert-caravan-cache/e003-desert-caravan-cache.story:54` | `east` | `The sun has cleared the haze. It is morning.` |
| L113 | Setting a value | `e003-desert-caravan-cache/e003-desert-caravan-cache.story:50` | `drink bowl` | `The sun stands. It is noon` |
| L114 | Dressing someone | `e053-snow-school/e053-snow-school.story:610` | `give coat to esther` | `works Katie's stiff arms into the sleeves` |
| L115 | Playing someone else | `e017-feather-and-scale/regions/reeds.chord:126` | `be heron` | `The shore drops, and the thing under you is air.` |
| L116 | Having a person act | `e004-auction-lot-forty/e004-auction-lot-forty.story:258` | `east` | `Fenella Voss drifts out, looking at nobody in particular.` |
| L117 | Raising an event | `e044-apothecarys-fire/e044-apothecarys-fire.story:296` | `turn up burner` | `The flame burns low and yellow.` |
| L118 | Verbs the platform answers | `e004-auction-lot-forty/e004-auction-lot-forty.story:275` | `no` | `"No," you say, a little too fast.` |
| L119 | Reacting to a break | `e017-feather-and-scale/regions/wrongs.chord:86` | `break seal` | `The seal of the Collector of the Grain Tax goes to crumbs` |

### Conditions

| Row | Feature | Story and line | Turn | What it prints |
|---|---|---|---|---|
| L120 | Comparing | `e004-auction-lot-forty/e004-auction-lot-forty.story:127` | `bid` | `You feel in your purse, and count` |
| L121 | Asking where a thing is | `e002-paper-trail-of-aunt-ida/hunt.chord:296` | `take key` | `Bertram slaps your wrist, quite lightly.` |
| L122 | Asking who has what | `e004-auction-lot-forty/e004-auction-lot-forty.story:782` | `yes` | `Then don't stand there describing it. Give it here.` |
| L124 | Asking what someone can see or reach | `e014-the-false-door/e014-the-false-door.story:727` | `wait` | `Lamplight comes along the wall, and stops.` |
| L125 | And, or, not | `e002-paper-trail-of-aunt-ida/house.chord:103` | `west` | `Silas gives you the polite smile` |
| L126 | Chance | `e001-surveyors-chest/e001-surveyors-chest.story:19` | `east` | `A slate slides off something, a long way away` |
| L127 | Conditions with a name | `e002-paper-trail-of-aunt-ida/hunt.chord:32` | `pin grey card under mirror` | `The last clip closes.` |
| L128 | Any and none | `e002-paper-trail-of-aunt-ida/house.chord:251` | `pin grey card under mirror` | `The last clip closes.` |
| L131 | What belongs to a thing | `e002-paper-trail-of-aunt-ida/hunt.chord:25` | `pin red card under black frame` | `You know what the rhyme means, and this is not the face for it.` |

### States, numbers and time

| Row | Feature | Story and line | Turn | What it prints |
|---|---|---|---|---|
| L132 | States | `e017-feather-and-scale/regions/wrongs.chord:208` | `examine clay servant` | `Its eyes are shut.` |
| L133 | States that go back | `e009-glasshouse-nine/e009-glasshouse-nine.story:707` | `type blue vanda` | `NOT IN THAT ORDER, says the screen, and wipes itself clean.` |
| L134 | States of the whole story | `e032-metro-ghost-station/people/colette.chord:53` | `swing lantern` | `It has done its work.` |
| L135 | States that come with a trait | `e007-dinner-at-harrow-lock/e007-dinner-at-harrow-lock.story:38` | `notes` | `Hester Vane: heard.` |
| L137 | Counters | `e002-paper-trail-of-aunt-ida/hunt.chord:253` | `ring gong` | `The whole house is humming now` |
| L138 | A timeline | `e008-the-understudy/e008-the-understudy.story:31` | `take change slip` | `The bell shrills in every room at once` |
| L139 | Timers | `e001-surveyors-chest/e001-surveyors-chest.story:28` | `z` | `The water does not come like a wave in a painting.` |
| L140 | Reacting when someone moves | `e007-dinner-at-harrow-lock/e007-dinner-at-harrow-lock.story:294` | `north` | `Nan comes in with something in her hands.` |
| L141 | State machines | `e006-metal-detector-club/e006-metal-detector-club.story:62` | `east` | `A quad bike roars up out of nowhere.` |
| L142 | Chapters | `e026-whale-road/e026-whale-road.story:1407` | `ask ketil about geese` | `"You were cold and it was dark," says Ketil.` |
| L143 | Winning and losing | `e001-surveyors-chest/e001-surveyors-chest.story:29` | `z` | `The water does not come like a wave in a painting.` |
| L144 | Killing the player | `e003-desert-caravan-cache/e003-desert-caravan-cache.story:42` | `z` | `You sit down to rest, only for a moment, and do not get up.` |
| L145 | Scores | `e042-elevator-inspector/e042-elevator-inspector.story:115` | `score` | `You have achieved a perfect score of 50 points!` |
| L147 | Ranks | `e001-surveyors-chest/e001-surveyors-chest.story:15` | `scrape doorstep with scraper` | `You have risen to the rank of Mudlark.` |
| L148 | Hunger | `e022-first-contact-kitchen/e022-first-contact-kitchen.story:9` | `smell` | `You are properly hungry now, and starting to season things too much.` |

### Traits and actions

| Row | Feature | Story and line | Turn | What it prints |
|---|---|---|---|---|
| L149 | The story's own traits | `e002-paper-trail-of-aunt-ida/hunt.chord:4` | `give white card to lottie` | `"Oh, I couldn't," is the general effect.` |
| L150 | Data on a trait | `e006-metal-detector-club/e006-metal-detector-club.story:133` | `dig left furrow` | `You dig, and turn up half a horseshoe.` |
| L151 | The story's own actions | `e004-auction-lot-forty/e004-auction-lot-forty.story:118` | `bid` | `"The bid's with you," says Mr Lusk.` |
| L152 | What the player types | `e001-surveyors-chest/e001-surveyors-chest.story:837` | `scrape doorstep` | `It wants a blade.` |
| L155 | What a slot takes | `e001-surveyors-chest/e001-surveyors-chest.story:846` | `scrape doorstep with map` | `That would only move the silt about.` |
| L156 | What a slot can reach | `e006-metal-detector-club/e006-metal-detector-club.story:230` | `accuse tam` | `You can't see any tam here.` |
| L157 | What one wording means | `e024-chronometer/e024-chronometer.story:171` | `set clock to eight` | `That is the hour at Greenwich` |
| L158 | Directions of the author's own | `e026-whale-road/e026-whale-road.story:753` | `steerboard` | `You call it as loud as you can.` |
| L159 | When an action does not apply | `e002-paper-trail-of-aunt-ida/hunt.chord:44` | `pin receipts under black frame` | `The clips were made for Ida's rhymes, and for nothing else.` |
| L160 | An action that takes a topic | `e009-glasshouse-nine/e009-glasshouse-nine.story:725` | `type fan palm` | `The screen thinks about it, and draws a line under the name.` |
| L162 | New wordings for the platform's actions | `e001-surveyors-chest/e001-surveyors-chest.story:921` | `lay hurdle` | `Dropped.` |
| L163 | Taking wordings away | `e005-cartographers-children/e005-cartographers-children.story:37` | `attack wall` | `I don't understand that.` |

### Words

| Row | Feature | Story and line | Turn | What it prints |
|---|---|---|---|---|
| L165 | Phrases | `e001-surveyors-chest/e001-surveyors-chest.story:20` | `east` | `A slate slides off something, a long way away` |
| L167 | Many phrases in one block | `e001-surveyors-chest/e001-surveyors-chest.story:1148` | `open valve house` | `The valve house is locked, and the humming inside it does not stop for you.` |
| L168 | Text where it is spoken | `e001-surveyors-chest/e001-surveyors-chest.story:145` | `take coat` | `Nobody asks what you are doing.` |
| L169 | Text that varies | `e001-surveyors-chest/e001-surveyors-chest.story:1102` | `east` | `A slate slides off something, a long way away` |
| L171 | A phrase that speaks only sometimes | `e001-surveyors-chest/e001-surveyors-chest.story:1112` | `s` | `South of it the mud is wet, brown and shining.` |
| L172 | Words filled in as the text is printed | `e007-dinner-at-harrow-lock/e007-dinner-at-harrow-lock.story:511` | `notes` | `Hester Vane: heard.` |
| L173 | Passing a value to a phrase | `e004-auction-lot-forty/e004-auction-lot-forty.story:1091` | `examine purse` | `Fifty-pence pieces in the purse: 8.` |
| L174 | Changing part of a description | `e001-surveyors-chest/e001-surveyors-chest.story:666` | `s` | `The cracked ground ends in a line as neat as a pavement. South of it the mud is wet, brown and shining.` |
| L175 | Line breaks and paragraphs | `e002-paper-trail-of-aunt-ida/hunt.chord:52` | `read white card` | `White, in Ida's upright hand:` |
| L176 | Styled words | `e001-surveyors-chest/e001-surveyors-chest.story:160` | `x siren` | `SIX MINUTES FROM SIREN. CLEAR THE FLAT.` |
| L177 | Styles of the author's own | `e016-archaeologists-cipher/e016-archaeologists-cipher.story:36` | none | The page draws the style: `x king column` prints the words, and the game's own page has to say how `hieroglyph` looks. |
| L178 | Text kept exactly as typed | `e068-breadfruit-and-radio/regions/station.chord:258` | `read log sheet` | `15.00 Granny Fetu telephone talked 40 min` |
| L179 | A thing's own words | `e005-cartographers-children/e005-cartographers-children.story:759` | `praise ansgar` | `"It's a stone," says Ansgar.` |
| L180 | Coming, going and being there | `e035-hedge-witch-exam/e035-hedge-witch-exam.story:950` | `north` | `A cart is stuck fast across the tor road.` |
| L181 | Details that come and go | `e001-surveyors-chest/e001-surveyors-chest.story:225` | `x orrin` | `He is caulking the seams of a boat with nothing under it.` |
| L182 | Changing what the platform says | `e002-paper-trail-of-aunt-ida/words.chord:365` | `south` | `There is only wall that way, and it looks offended.` |
| L183 | Phrasebooks | `e004-auction-lot-forty/e004-auction-lot-forty.story:75` | `sit` | `Lot thirty-seven, stuffed pike, glazed, one eye, who'll start me at two?` |

### Talking

| Row | Feature | Story and line | Turn | What it prints |
|---|---|---|---|---|
| L185 | Topics | `e002-paper-trail-of-aunt-ida/people.chord:216` | `ask tansley about rules` | `Five rhymes, each on a coloured card` |
| L186 | Books to look things up in | `e006-metal-detector-club/e006-metal-detector-club.story:619` | `look up blue clay in map` | `WITHY BOTTOM. Blue clay, wet at all seasons.` |
| L187 | Asking a person for a thing | `e003-desert-caravan-cache/e003-desert-caravan-cache.story:475` | `ask zaynab for water` | `"There is water in the bowl in front of you," says Zaynab.` |
| L188 | Greetings | `e002-paper-trail-of-aunt-ida/people.chord:211` | `talk to tansley` | `You are the last, and she said you would be.` |
| L189 | A question that waits for its answer | `e002-paper-trail-of-aunt-ida/people.chord:271` | `win` | `"Win! Of course you are. The one with the opinions."` |
| L190 | A person who speaks first | `e001-surveyors-chest/e001-surveyors-chest.story:1037` | `z` | `"I find people always run out of conversation just before I do," says Pike.` |
| L191 | A conversation with a course | `e003-desert-caravan-cache/e003-desert-caravan-cache.story:529` | `ask yusuf about the song` | `Yusuf lifts his chin and sings.` |
| L192 | A person's manner | `e001-surveyors-chest/e001-surveyors-chest.story:1072` | `talk to wren` | `He makes a note of it, and of the time.` |
| L193 | What has been talked about | `e019-the-long-sleepers/people/marguerite.chord:31` | `ask marguerite about the list` | `She has just told you that` |
| L194 | Steering a conversation | `e072-ghost-of-the-galleon/e072-ghost-of-the-galleon.story:1033` | `ask salazar about the captain` | `He turns his back on you.` |
| L195 | Interrupting | `e008-the-understudy/e008-the-understudy.story:894` | `east` | `"Not now, Mr Dell," says Mr Pomfret.` |
| L196 | Overhearing | `e005-cartographers-children/e005-cartographers-children.story:866` | `wait` | `You sold his theodolite` |

### A person's inner life

| Row | Feature | Story and line | Turn | What it prints |
|---|---|---|---|---|
| L197 | Personality | `e056-hospital-in-the-church/e056-hospital-in-the-church.story:499` | `ask dunn about name` | `He cannot look at you.` |
| L198 | What wins in a person | `e056-hospital-in-the-church/e056-hospital-in-the-church.story:667` | `ask poole about secret` | `He took his coat from a corpse` |
| L199 | Mood | `e028-last-tram-to-elm-street/e028-last-tram-to-elm-street.story:241` | `talk to moss` | `He looks at the bell cord while he says it.` |
| L200 | Feelings for others | `e012-death-on-the-night-shift/curtis.chord:26` | `examine curtis` | `He nods when he sees you.` |
| L201 | What a person knows | `e006-metal-detector-club/e006-metal-detector-club.story:148` | `sweep left furrow` | `Nobody has told you what the noises` |
| L202 | Learning something in play | `e006-metal-detector-club/e006-metal-detector-club.story:1129` | `sweep left furrow` | `A grunt is iron.` |
| L203 | What a person believes | `e056-hospital-in-the-church/e056-hospital-in-the-church.story:504` | `ask dunn about name` | `It's Laird. Jesse Laird` |
| L227 | A line that states a fact | `e056-hospital-in-the-church/e056-hospital-in-the-church.story:1315` | `ask dunn about name` | `He cannot look at you.` |
| L204 | Gossip | `e056-hospital-in-the-church/e056-hospital-in-the-church.story:310` | `ask poole about army` | `Your orderly tells me it is to be left standing` |
| L206 | What a person will not do | `e056-hospital-in-the-church/e056-hospital-in-the-church.story:834` | `ask hester about secret` | `Hester Cole gives a small shake of the head` |
| L207 | Codes and honor | `e056-hospital-in-the-church/e056-hospital-in-the-church.story:79` | `ask agathe about dunn's secret` | `Sister Agathe gives a small shake of the head` |
| L208 | Conscience | `e056-hospital-in-the-church/e056-hospital-in-the-church.story:1344` | `ask dunn about name` | `and stops. It will not come out again.` |
| L209 | Influence | `e008-the-understudy/e008-the-understudy.story:963` | `west` | `You can feel Vivian Lace being unhappy from the far side of` |
| L210 | Goals | `e001-surveyors-chest/e001-surveyors-chest.story:246` | `x packets` | `"Get what you came for and get in," says Orrin.` |
| L211 | Choosing what a goal says | `e029-bus-driver-strike/e029-bus-driver-strike.story:708` | `north` | `"I was saying," says Mrs Abara.` |
| L212 | Memory | `e002-paper-trail-of-aunt-ida/house.chord:103` | `west` | `Silas gives you the polite smile` |

### The player

| Row | Feature | Story and line | Turn | What it prints |
|---|---|---|---|---|
| L214 | Who may be played | `e020-salvage-rights/e020-salvage-rights.story:1162` | `examine me` | `Forty-one, solvent once, briefly.` |

### Sound, pictures and the page

| Row | Feature | Story and line | Turn | What it prints |
|---|---|---|---|---|
| L215 | Sounds, music and pictures | `e009-glasshouse-nine/e009-glasshouse-nine.story:34` | none | The page plays it. A run in text prints nothing for a sound file. |
| L216 | Playing and showing | `e038-the-weather-guild/e038-the-weather-guild.story:45` | none | The page shows it. A run in text prints nothing for a picture. |
| L217 | Background sounds and picture layers | `e068-breadfruit-and-radio/e068-breadfruit-and-radio.story:36` | none | The page plays it. With the line, the page is sent the hum after the first command; without it, nothing. The map layers are sent in the same way. |
| L218 | Sounds that people hear | `e023-doldrums/e023-doldrums.story:828` | `z` | `"There," says Pratt.` |
| L219 | What a sound says | `e009-glasshouse-nine/e009-glasshouse-nine.story:67` | `east` | `Through the glass I can hear the misters running.` |
| L220 | Sound through an exit | `e009-glasshouse-nine/e009-glasshouse-nine.story:334` | `east` | `Through the glass I can hear the misters running.` |
| L221 | People who hear far off | `e053-snow-school/e053-snow-school.story:802` | `wait` | `I heard it all the way from the road.` |
| L222 | The noise of doing things | `e053-snow-school/e053-snow-school.story:10` | `ask esther about katie` | `You hear a faint creak.` |
| L223 | Asking what someone can hear | `e039-clockmakers-bridge/e039-clockmakers-bridge.story:51` | `up` | `like a hand that forgot what it was raised to ask. "Take your time, but not all of it!" calls a voice from the ship below.` |
| L224 | Data for the page | `e068-breadfruit-and-radio/e068-breadfruit-and-radio.story:43` | none | The page is sent 30 when the lever is thrown, then 60 and 95. Without the `emit` lines it is sent nothing. |
| L225 | Asking what the player's screen can do | `e009-glasshouse-nine/e009-glasshouse-nine.story:43` | none | It decides whether the page plays the sound. The test run has a screen with no sound, and prints nothing either way. |

## Features no story uses

- L95 — Answering in another role. For `e059-ice-road-sled`: it does not work. In a trait it compiles and the story will not start ("not wired yet"). In a thing's own block the role is ignored. The guide's own example, `on taking anything as the taker`, is a compile error. The story puts the rule on the driver instead.

## Features a story uses and nothing in play shows

- L205 — How a person's mind works. `e056-hospital-in-the-church/e056-hospital-in-the-church.story:536`. For `e056-hospital-in-the-church`: Rudd has a profile, and taking it out changes no turn. The reader tried all fifteen words a profile can hold and the eight ready-made profiles, in a story of 98 turns, and none changed a word.

## The five premises

One from each genre that has no story, chosen because its own puzzles have a use for the features it is given. What each was given to show is in the table and the two lists above.

| Premise | Title | Why it suits what it is given |
|---|---|---|
| `e053-snow-school` | The One-Room School | a dark night, a bell to be heard, children to be dressed and a coal store to be got into |
| `e056-hospital-in-the-church` | The Church at Bethel | a man under a false name, so there is a secret to keep, a lie to tell and a conscience to break |
| `e059-ice-road-sled` | The Ice Road | miles of ice that look alike, places that kill, and a load that is carried |
| `e068-breadfruit-and-radio` | Radio Free Lagoon | sounds, pictures and a transmitter whose strength belongs on a dial |
| `e072-ghost-of-the-galleon` | The Drowned Crew | a diving bell that moves between hatches, and dead men who may fight, or turn a question aside |
