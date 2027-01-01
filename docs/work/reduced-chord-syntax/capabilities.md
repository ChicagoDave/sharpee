# What an author can do

The list behind the finish line of [the plan](plan.md): "the line should be a test - a set of stories (as many as needed) that implement all the delineated capabilities" (David, 2026-12-31). Made in Phase 1, 2027-01-01, session d79eb4.

A row is one thing an author can do. The purpose of the whole work is met when every row passes.

## How to read a row

- **Part**: 1 is the reduced syntax, built by this plan. 2 is the gaps, a plan of its own that David has not asked for yet. Part 3, the faults, has no rows: a fault that stops a row passing is mended in the part the row belongs to.
- **Delivered by**: `4.5.0` for what Chord can do today, or the phase of this plan that builds it. A row of part 2 says what it waits for.
- **Shown by**: the story and the turn, or the package test for something that prints nothing. Phase 2 copies the stories to `capability-stories/` and turns each turn into a card. Until then a feature points at the story of the examination that shows it in 4.5.0. `to be written` means that no story shows it yet, and the phase that delivers it writes one.

Stories are named from `docs/work/archive/chord-elegance/corpus/`. `(opening)` is what is printed before the first command.

## The features of Chord 4.5.0

### The story, its files and its opening

| Id | What an author can do | Part | Delivered by | Shown by |
|---|---|---|---|---|
| L1 | **The story header.** Name the story and its authors, and give its id, version and description, one field to a line. | 1 | 4.5.0 | `e001-surveyors-chest/e001-surveyors-chest.story:1`, turn `(opening)` |
| L3 | **Settings for the built game.** Choose the browser client, theme and page template of the built game in the header. | 1 | 4.5.0 | `e068-breadfruit-and-radio/e068-breadfruit-and-radio.story:9`, on no turn: needs a package test |
| L4 | **Publishing the source.** Say that the story's source ships with the published game. | 1 | 4.5.0 | `e068-breadfruit-and-radio/e068-breadfruit-and-radio.story:11`, on no turn: needs a package test |
| L226 | **What a new test claims.** Say in the header what a test claims by itself the first time a command is played. | 1 | 4.5.0 | `e068-breadfruit-and-radio/e068-breadfruit-and-radio.story:12`, on no turn: needs a package test |
| L5 | **The prologue.** Write the text shown before play begins, in the header or as a named phrase. | 1 | 4.5.0 | `e001-surveyors-chest/e001-surveyors-chest.story:9`, turn `(opening)` |
| L6 | **Setting the world up before play.** Run statements on the finished world before the first turn, the player's character among them. | 1 | 4.5.0 | `e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.story:53`, turn `wait` |
| L7 | **The order of the opening.** Choose which parts of the opening print, and in what order. | 1 | 4.5.0 | `e038-the-weather-guild/e038-the-weather-guild.story:31`, turn `(opening)` |
| L8 | **Comments.** Write notes between blocks that the player never sees. | 1 | 4.5.0 | `e001-surveyors-chest/e001-surveyors-chest.story:41`, on no turn: needs a package test |
| L9 | **Several files.** Split a story over files and have each pasted in where it is named, a pasted file naming others. | 1 | 4.5.0 | `e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.story:37`, turn `(opening)` |
| L11 | **Grammar files.** Do nothing with it. The platform keeps its own typed commands in such a file, and only `repokit grammar` reads one. A story adds a verb with `define action`, and changes the commands of a standard action with `extend action` and `remove from action`. | 1 | 4.5.0 | the platform's own grammar file, and its package test |
| L12 | **Extensions.** Turn on a part of the platform that a story does not have by default, one line each. | 1 | 4.5.0 | `e022-first-contact-kitchen/e022-first-contact-kitchen.story:9`, turn `add chicory to pot` |
| L13 | **Claims about the finished story.** State, in a file the story never includes, what a player must be able to reach. | 1 | 4.5.0 | `e005-cartographers-children/e005-cartographers-children.claims.chord:6`, on no turn: needs a package test |

### Things, names and kinds

| Id | What an author can do | Part | Delivered by | Shown by |
|---|---|---|---|---|
| L15 | **Creating a thing.** Make a thing, a room or a person by name, with its lines and its description in one block. | 1 | 4.5.0 | `e001-surveyors-chest/e001-surveyors-chest.story:46`, turn `down` |
| L16 | **Other names.** List the other words a player may call a thing. | 1 | 4.5.0 | `e001-surveyors-chest/e001-surveyors-chest.story:200`, turn `enter boat` |
| L19 | **Kinds.** Say what kind of thing a block makes; the kind comes first and every block has one. | 1 | 4.5.0 | `e033-parade-day-gridlock/e033-parade-day-gridlock.story:146`, turn `get on bicycle` |
| L21 | **Trait words.** Give a thing a platform behavior with one word, with no article. | 1 | 4.5.0 | `e042-elevator-inspector/e042-elevator-inspector.story:232`, turn `push trolley north` |
| L22 | **Settings on a trait word.** Give a trait word its value after `with`, several joined by `and`. | 1 | 4.5.0 | `e004-auction-lot-forty/e004-auction-lot-forty.story:877`, turn `unlock drawer with key` |
| L24 | **A list as a setting.** Give an extension's trait word a list of places. | 1 | 4.5.0 | `e005-cartographers-children/e005-cartographers-children.story:1126`, turn `up` |
| L25 | **A trait word that holds only sometimes.** Have a thing carry a trait word only while a condition holds. | 1 | 4.5.0 | `e031-taxi-in-the-rain/e031-taxi-in-the-rain.story:611`, turn `turn on torch` |
| L26 | **One or many.** Say whether a name is singular or plural, and write its other form where the usual ending is wrong. | 1 | 4.5.0 | `e004-auction-lot-forty/e004-auction-lot-forty.story:410`, turn `open bag` |
| L27 | **Names with no article.** Say that a name is a proper name and takes no "the" or "a". | 1 | 4.5.0 | `e001-surveyors-chest/e001-surveyors-chest.story:351`, turn `south` |
| L28 | **A person's pronouns.** Say which pronouns the game uses for a person. | 1 | 4.5.0 | `e002-paper-trail-of-aunt-ida/people.chord:200`, turn `show receipts to perry` |
| L29 | **Pronoun sets of the author's own.** Name a set of pronouns and give its five forms. | 1 | 4.5.0 | `e002-paper-trail-of-aunt-ida/people.chord:28`, turn `show receipts to perry` |
| L30 | **Names that hold a possessive, an "and" or an ampersand.** Use names such as "the Weaponsmith's Stall" and "the Sandler & Sons" anywhere a name goes. | 1 | 4.5.0 | `e005-cartographers-children/e005-cartographers-children.story:166`, turn `north` |
| L31 | **Where a thing starts.** Put a thing in a room, in a container or on a surface. | 1 | 4.5.0 | `e001-surveyors-chest/e001-surveyors-chest.story:140`, turn `take coat` |
| L32 | **Where a person starts.** Say which room a person begins in. | 1 | 4.5.0 | `e001-surveyors-chest/e001-surveyors-chest.story:1084`, turn `(opening)` |
| L33 | **What a person starts with.** Have a person begin wearing one thing and carrying another. | 1 | 4.5.0 | `e004-auction-lot-forty/e004-auction-lot-forty.story:1079`, turn `examine purse` |
| L34 | **One thing in many rooms.** Put one piece of scenery in several rooms, or in every room of a region. | 1 | 4.5.0 | `e002-paper-trail-of-aunt-ida/house.chord:52`, turn `examine stairs` |
| L35 | **How a thing starts.** Start a thing locked, open, on, broken or lit. | 1 | 4.5.0 | `e006-metal-detector-club/e006-metal-detector-club.story:684`, turn `open bottom gate` |
| L36 | **The description.** Write what a player sees on looking at a thing, as plain paragraphs in its block. | 1 | 4.5.0 | `e001-surveyors-chest/e001-surveyors-chest.story:51`, turn `down` |
| L37 | **Asking what a thing is.** Test whether a thing is of a kind or has one of the story's own traits. | 1 | 4.5.0 | `e019-the-long-sleepers/traits.chord:121`, turn `join looped half with lamp` |

### What the trait words do

| Id | What an author can do | Part | Delivered by | Shown by |
|---|---|---|---|---|
| L38 | **Containers and surfaces, and how much they hold.** Make a thing that holds other things, and say how many. | 1 | 4.5.0 | `e018-airless/e018-airless.story:780`, turn `put plate on hole` |
| L40 | **Containers that show what is inside.** Make a closed container whose contents can be seen. | 1 | 4.5.0 | `e005-cartographers-children/e005-cartographers-children.story:609`, turn `north` |
| L41 | **Holders whose contents are not listed.** Stop the room listing what is in or on a thing whose own text describes it. | 1 | 4.5.0 | `e031-taxi-in-the-rain/e031-taxi-in-the-rain.story:849`, on no turn: needs a package test |
| L42 | **People whose things are in reach.** Let the player take what a person or an animal carries. | 1 | 4.5.0 | `e072-ghost-of-the-galleon/e072-ghost-of-the-galleon.story:543`, turn `take glass from wat` |
| L43 | **Things that open and lock.** Make a thing the player can open, close, lock and unlock, with the key or tool it needs. | 1 | 4.5.0 | `e004-auction-lot-forty/e004-auction-lot-forty.story:877`, turn `unlock drawer with key` |
| L44 | **Things that open or close themselves.** Have a thing open when unlocked, or close when switched off. | 1 | 4.5.0 | `e053-snow-school/e053-snow-school.story:1086`, turn `unlock lock with key` |
| L45 | **Things to wear.** Make a thing that can be worn, and say which part of the body it goes on. | 1 | 4.5.0 | `e001-surveyors-chest/e001-surveyors-chest.story:139`, turn `wear coat` |
| L46 | **Food and drink.** Make a thing that can be eaten or drunk (`edible`, `drinkable`), and say how many servings it has. | 1 | 4.5.0 | `e012-death-on-the-night-shift/ground-floor.chord:37`, turn `eat sandwich` |
| L47 | **Things to read.** Give a thing words that READ prints. | 1 | 4.5.0 | `e003-desert-caravan-cache/e003-desert-caravan-cache.story:834`, turn `read slip` |
| L48 | **Things to get into and climb.** Make a thing the player can enter or climb (`enterable`, `climbable`). | 1 | 4.5.0 | `e001-surveyors-chest/e001-surveyors-chest.story:201`, turn `enter boat` |
| L49 | **Hidden things and hiding places.** Hide a thing until the player searches (`concealed`), and make a place where someone can hide (`hiding-spot`). | 1 | 4.5.0 | `e011-the-fifth-bellringer/e011-the-fifth-bellringer.story:541`, turn `search ivy` |
| L50 | **Things to cut, dig and burn.** Make a thing that can be cut, dug or burned (`cuttable`, `diggable`, `flammable`), with the tool it takes, and write what happens. | 1 | 4.5.0 | `e001-surveyors-chest/e001-surveyors-chest.story:771`, turn `dig turf` |
| L51 | **Dials.** Make a thing whose states the player can set by name. | 1 | 4.5.0 | `e009-glasshouse-nine/e009-glasshouse-nine.story:517`, turn `set clock to ten` |
| L52 | **Things for sale.** Give a thing a price in a counter the player's character carries. | 1 | 4.5.0 | `e004-auction-lot-forty/e004-auction-lot-forty.story:434`, turn `buy paddle` |
| L53 | **Things fixed to others.** Fix a thing to another, and say whether it can be pulled free. | 1 | 4.5.0 | `e004-auction-lot-forty/e004-auction-lot-forty.story:877`, turn `pull drawer` |
| L54 | **Things that break.** Make a thing that breaks when attacked, or when dropped or thrown. | 1 | 4.5.0 | `e017-feather-and-scale/regions/wrongs.chord:81`, turn `break seal` |
| L55 | **Lamps.** Make a light that can be lit, put out or run from a power cell. | 1 | 4.5.0 | `e009-glasshouse-nine/e009-glasshouse-nine.story:139`, turn `turn on torch` |
| L56 | **Things that smell or sound.** Make a thing whose smell or noise gets out of a closed container (`smelly`, `loud`). | 1 | 4.5.0 | `e053-snow-school/e053-snow-school.story:992`, turn `smell` |
| L57 | **People who see in the dark.** Let one person see in a dark room. | 1 | 4.5.0 | `e053-snow-school/e053-snow-school.story:742`, turn `call amos` |
| L58 | **Fighting.** Give people health and skill (`combatant`) and weapons damage (`weapon`), and have attacks resolved from them. | 1 | 4.5.0 | `e072-ghost-of-the-galleon/e072-ghost-of-the-galleon.story:744`, turn `attack vane` |
| L59 | **Guards, wanderers and followers.** Give a person a standing way of behaving, with one word (`guard`, `passive`, `wanderer`, `follower`, `patrol`) and its settings. | 1 | 4.5.0 | `e017-feather-and-scale/regions/wrongs.chord:205`, turn `north` |

### Rooms, exits and regions

| Id | What an author can do | Part | Delivered by | Shown by |
|---|---|---|---|---|
| L60 | **Exits.** Say which room lies in which direction; the way back is made for you. | 1 | 4.5.0 | `e001-surveyors-chest/e001-surveyors-chest.story:176`, turn `down` |
| L61 | **In and out as directions.** Write an exit that IN or OUT takes. | 1 | 4.5.0 | `e012-death-on-the-night-shift/ground-floor.chord:26`, turn `in` |
| L62 | **One-way exits.** Write an exit with no way back. | 1 | 4.5.0 | `e059-ice-road-sled/e059-ice-road-sled.story:438`, turn `north` |
| L63 | **All of a room's exits on one line.** List a room's exits on one line. | 1 | 4.5.0 | `e005-cartographers-children/e005-cartographers-children.story:468`, turn `up` |
| L64 | **Blocked exits.** Refuse an exit with a phrase, always or while a condition holds. | 1 | 4.5.0 | `e001-surveyors-chest/e001-surveyors-chest.story:152`, turn `north` |
| L65 | **Exits that come and go.** Have an exit exist only while a condition holds. | 1 | 4.5.0 | `e014-the-false-door/e014-the-false-door.story:555`, turn `west` |
| L66 | **Deadly exits and rooms.** Kill the player for going one way, or for doing anything in a room. | 1 | 4.5.0 | `e059-ice-road-sled/e059-ice-road-sled.story:407`, turn `south` |
| L67 | **Exits named by a command.** Make an exit the player takes by typing its own words, such as "follow the cables". | 1 | 4.5.0 | `e024-chronometer/e024-chronometer.story:302`, turn `over the side` |
| L69 | **Doors.** Put a door in an exit, so that it is seen and used from both rooms. | 1 | 4.5.0 | `e005-cartographers-children/e005-cartographers-children.story:114`, turn `west` |
| L70 | **Things pushed from room to room.** Say which ways a heavy thing can be pushed, on the way or on the thing. | 1 | 4.5.0 | `e042-elevator-inspector/e042-elevator-inspector.story:239`, turn `push trolley north` |
| L71 | **Regions.** Group rooms under one name, each room saying which region it is in. | 1 | 4.5.0 | `e001-surveyors-chest/e001-surveyors-chest.story:44`, turn `east` |
| L73 | **Entering and leaving a region.** React when the player crosses into or out of a region. | 1 | 4.5.0 | `e005-cartographers-children/e005-cartographers-children.story:441`, turn `south` |
| L74 | **Many rooms alike.** Make a run of numbered rooms that share one description. | 1 | 4.5.0 | `e059-ice-road-sled/e059-ice-road-sled.story:388`, turn `south` |
| L75 | **A table of exits.** Write the exits of a region's rooms in one table. | 1 | 4.5.0 | `e059-ice-road-sled/e059-ice-road-sled.story:396`, turn `east` |
| L76 | **Landing in a region.** Say which room someone reaches when sent to a region. | 1 | 4.5.0 | `e059-ice-road-sled/e059-ice-road-sled.story:385`, turn `look` |
| L77 | **A room's heading.** Print a heading that differs from the room's name, or changes with a condition. | 1 | 4.5.0 | `e010-snowbound-chess-club/e010-snowbound-chess-club.story:719`, turn `down` |
| L78 | **A different description on the first visit.** Write what a room says the first time and what it says after. | 1 | 4.5.0 | `e001-surveyors-chest/e001-surveyors-chest.story:88`, turn `(opening)` |
| L79 | **Dark rooms.** Make a room dark, always or while a condition holds. | 1 | 4.5.0 | `e009-glasshouse-nine/e009-glasshouse-nine.story:454`, turn `down` |

### Vehicles, open ground and sailing

| Id | What an author can do | Part | Delivered by | Shown by |
|---|---|---|---|---|
| L80 | **Vehicles.** Make something that carries the player, and say how it moves, what drives it and where it stops. | 1 | 4.5.0 | `e003-desert-caravan-cache/e003-desert-caravan-cache.story:716`, turn `wait` |
| L81 | **A vehicle placed by the state of things.** Have a vehicle stand at one stop or another by a condition. | 1 | 4.5.0 | `e072-ghost-of-the-galleon/e072-ghost-of-the-galleon.story:491`, turn `pull cord` |
| L82 | **Starting, stopping and sending a vehicle.** Start a vehicle in a direction, stop it, or send it to a place. | 1 | 4.5.0 | `e026-whale-road/e026-whale-road.story:768`, turn `call ahead` |
| L83 | **Asking where a vehicle is.** Test whether a vehicle is moving, where it stands and which way it is going. | 1 | 4.5.0 | `e024-chronometer/e024-chronometer.story:1174`, turn `exit` |
| L84 | **Vehicles with rooms inside, and rooms that admit vehicles.** Give a vehicle rooms of its own and a way aboard, and say which rooms a driven vehicle may enter. | 1 | 4.5.0 | `e033-parade-day-gridlock/e033-parade-day-gridlock.story:192`, turn `west` |
| L85 | **Open ground on a grid.** Make a wide place with coordinates and landmarks, crossed by a vehicle a step at a time. | 1 | 4.5.0 | `e003-desert-caravan-cache/e003-desert-caravan-cache.story:707`, turn `look` |
| L86 | **Seeing from a distance.** Say how far one can see and what a place looks like from far away, and ask how near it is. | 1 | 4.5.0 | `e003-desert-caravan-cache/e003-desert-caravan-cache.story:722`, turn `look` |
| L87 | **Sailing.** Give an expanse a wind and a ship its sails, and say how fast it goes at each angle to the wind. | 1 | 4.5.0 | `e023-doldrums/e023-doldrums.story:77`, turn `ahead` |

### Reactions and what they do

| Id | What an author can do | Part | Delivered by | Shown by |
|---|---|---|---|---|
| L88 | **Answering a command.** Answer a player's command on a thing, before the usual action, and refuse it or speak in its place. | 1 | 4.5.0 | `e001-surveyors-chest/e001-surveyors-chest.story:168`, turn `open valve house` |
| L89 | **Reacting to what was done.** React once an action has happened, adding to what it printed. | 1 | 4.5.0 | `e002-paper-trail-of-aunt-ida/house.chord:82`, turn `east` |
| L91 | **"It" in a trait and in a named condition.** Speak of whatever thing carries the trait, or is being tested, which has no name to write. | 1 | 4.5.0 | `e023-doldrums/e023-doldrums.story:468`, turn `strike crown cask` |
| L92 | **Saying who acts.** React to another person's act, or to the owner's own. | 1 | 4.5.0 | `e001-surveyors-chest/e001-surveyors-chest.story:763`, turn `dig turf` |
| L93 | **Several acts in one clause.** Write one answer for a list of acts. | 1 | 4.5.0 | `e001-surveyors-chest/e001-surveyors-chest.story:383`, turn `take notebook` |
| L94 | **The other thing in the command.** Answer a command only when it also names a certain second thing. | 1 | 4.5.0 | `e001-surveyors-chest/e001-surveyors-chest.story:231`, turn `give tobacco to orrin` |
| L95 | **Answering in another role.** Have a thing's trait answer when it is the actor or the tool of a command, not its object. | 1 | Phase 7 | to be written. In 4.5.0 it compiles and the story does not start. Change 10 gives it another form |
| L96 | **Something every turn.** Run a body every turn, on a thing, on a person or on the whole story. | 1 | 4.5.0 | `e001-surveyors-chest/e001-surveyors-chest.story:19`, turn `east` |
| L97 | **A condition on a clause.** Have a clause run only while a condition holds. | 1 | 4.5.0 | `e003-desert-caravan-cache/e003-desert-caravan-cache.story:21`, turn `south` |
| L98 | **Once only.** Have a clause run one time in the whole game. | 1 | 4.5.0 | `e001-surveyors-chest/e001-surveyors-chest.story:49`, turn `down` |
| L99 | **Order between traits.** Say that one trait's clause runs before or after another's on the same act. | 1 | 4.5.0 | `e042-elevator-inspector/e042-elevator-inspector.story:93`, turn `press 4` |
| L101 | **Refusing.** Stop a command with a phrase. | 1 | 4.5.0 | `e001-surveyors-chest/e001-surveyors-chest.story:169`, turn `open valve house` |
| L102 | **Requirements.** Say what must be so for a command to go on, and what is said when it is not. | 1 | 4.5.0 | `e001-surveyors-chest/e001-surveyors-chest.story:208`, turn `enter boat` |
| L104 | **A condition on one statement.** Do one thing only when a condition holds. | 1 | 4.5.0 | `e001-surveyors-chest/e001-surveyors-chest.story:29`, turn `z` |
| L105 | **Choosing by a state.** Run one of several bodies by the state a thing is in. | 1 | 4.5.0 | `e002-paper-trail-of-aunt-ida/people.chord:134`, turn `wait` |
| L106 | **Choosing by turn or by chance.** Run a different body each time, in order or at random. | 1 | 4.5.0 | `e014-the-false-door/e014-the-false-door.story:302`, turn `touch bust` |
| L107 | **The first time, the second time.** Do something on the first, second or later time a clause runs. | 1 | 4.5.0 | `e007-dinner-at-harrow-lock/e007-dinner-at-harrow-lock.story:258`, turn `ask amory about edmund` |
| L108 | **Doing something to each of a set.** Run a body for every thing that fits a named condition. | 1 | 4.5.0 | `e012-death-on-the-night-shift/e012-death-on-the-night-shift.story:91`, turn `examine docket` |
| L109 | **Moving a thing.** Put a thing in another place, where its owner is, or out of sight. | 1 | 4.5.0 | `e001-surveyors-chest/e001-surveyors-chest.story:24`, turn `w` |
| L110 | **A random room next door.** Send someone through a random open exit. | 1 | 4.5.0 | `e053-snow-school/e053-snow-school.story:29`, turn `wait` |
| L111 | **Taking a thing out of the game.** Take a thing out of the game for good. | 1 | 4.5.0 | `e008-the-understudy/e008-the-understudy.story:941`, turn `give coffee to archie` |
| L112 | **Changing a state.** Put a thing, a person or the story in another of its states, or open, lock, light or break a thing. | 1 | 4.5.0 | `e003-desert-caravan-cache/e003-desert-caravan-cache.story:54`, turn `east` |
| L113 | **Setting a value.** Give a data field or a number a value. | 1 | 4.5.0 | `e003-desert-caravan-cache/e003-desert-caravan-cache.story:50`, turn `drink bowl` |
| L114 | **Dressing someone.** Put a garment on a person or take it off, with nothing printed. | 1 | 4.5.0 | `e053-snow-school/e053-snow-school.story:610`, turn `give coat to esther` |
| L115 | **Playing someone else.** Hand the player to another person during the game. | 1 | 4.5.0 | `e017-feather-and-scale/regions/reeds.chord:126`, turn `be heron` |
| L116 | **Having a person act.** Have a person carry out an ordinary action now, with everything that follows from it. | 1 | 4.5.0 | `e004-auction-lot-forty/e004-auction-lot-forty.story:258`, turn `east` |
| L117 | **Raising an event.** Raise a named event, with values, for a channel or the page to read. | 1 | 4.5.0 | `e044-apothecarys-fire/e044-apothecarys-fire.story:296`, turn `turn up burner` |
| L118 | **Verbs the platform answers.** Answer jumping, waving, kissing, saying yes, sleeping, tying, consulting, asking for a thing, lowering and buying, with no action to define. | 1 | 4.5.0 | `e004-auction-lot-forty/e004-auction-lot-forty.story:275`, turn `no` |
| L119 | **Reacting to a break.** React when a thing breaks, whatever broke it. | 1 | 4.5.0 | `e017-feather-and-scale/regions/wrongs.chord:86`, turn `break seal` |

### Conditions

| Id | What an author can do | Part | Delivered by | Shown by |
|---|---|---|---|---|
| L120 | **Comparing.** Test whether a thing is, or is not, in a state or equal to a value. | 1 | 4.5.0 | `e004-auction-lot-forty/e004-auction-lot-forty.story:127`, turn `bid` |
| L121 | **Asking where a thing is.** Test whether a thing is in a place or a region, or here with the player. | 1 | 4.5.0 | `e002-paper-trail-of-aunt-ida/hunt.chord:296`, turn `take key` |
| L122 | **Asking who has what.** Test whether someone holds, has or wears a thing. | 1 | 4.5.0 | `e004-auction-lot-forty/e004-auction-lot-forty.story:782`, turn `yes` |
| L124 | **Asking what someone can see or reach.** Test whether a person can see or reach a thing, by light, walls and containers. | 1 | 4.5.0 | `e014-the-false-door/e014-the-false-door.story:727`, turn `wait` |
| L125 | **And, or, not.** Join conditions with and, or, not and brackets. | 1 | 4.5.0 | `e002-paper-trail-of-aunt-ida/house.chord:103`, turn `west` |
| L126 | **Chance.** Have something happen one time in so many. | 1 | 4.5.0 | `e001-surveyors-chest/e001-surveyors-chest.story:19`, turn `east` |
| L127 | **Conditions with a name.** Name a condition once and use it anywhere, about the world or about any thing. | 1 | 4.5.0 | `e002-paper-trail-of-aunt-ida/hunt.chord:32`, turn `pin grey card under mirror` |
| L128 | **Any and none.** Test whether some thing, or no thing, fits a named condition. | 1 | 4.5.0 | `e002-paper-trail-of-aunt-ida/house.chord:251`, turn `pin grey card under mirror` Phase 5 takes out `must be any` (R82). The rest of the row stays. |
| L131 | **What belongs to a thing.** Read a thing's own state, number, field or location. | 1 | 4.5.0 | `e002-paper-trail-of-aunt-ida/hunt.chord:25`, turn `pin red card under black frame` |

### States, numbers and time

| Id | What an author can do | Part | Delivered by | Shown by |
|---|---|---|---|---|
| L132 | **States.** Give a thing its states in order, the first being where it starts. | 1 | 4.5.0 | `e017-feather-and-scale/regions/wrongs.chord:208`, turn `examine clay servant` |
| L133 | **States that go back.** Let a thing return to an earlier state. | 1 | 4.5.0 | `e009-glasshouse-nine/e009-glasshouse-nine.story:707`, turn `type blue vanda` |
| L134 | **States of the whole story.** Give the story its phases, change them and test them. | 1 | 4.5.0 | `e032-metro-ghost-station/people/colette.chord:53`, turn `swing lantern` |
| L135 | **States that come with a trait.** Give every thing with a trait the same states. | 1 | 4.5.0 | `e007-dinner-at-harrow-lock/e007-dinner-at-harrow-lock.story:38`, turn `notes` |
| L137 | **Counters.** Keep a number for the story or for a thing, raise and lower it, and test it. | 1 | 4.5.0 | `e002-paper-trail-of-aunt-ida/hunt.chord:253`, turn `ring gong` |
| L138 | **A timeline.** Have things happen at a turn, so many turns later, or when something changes state. | 1 | 4.5.0 | `e008-the-understudy/e008-the-understudy.story:31`, turn `take change slip` |
| L139 | **Timers.** Run a countdown whose turns have names, start and stop it, and react when it runs out. | 1 | 4.5.0 | `e001-surveyors-chest/e001-surveyors-chest.story:28`, turn `z` |
| L140 | **Reacting when someone moves.** React whenever a person or a thing goes from one place to another. | 1 | 4.5.0 | `e007-dinner-at-harrow-lock/e007-dinner-at-harrow-lock.story:294`, turn `north` |
| L141 | **State machines.** Describe a mechanism by its states and what moves it from one to the next. | 1 | 4.5.0 | `e006-metal-detector-club/e006-metal-detector-club.story:62`, turn `east` |
| L142 | **Chapters.** Divide the story into chapters with titles, each beginning at an event, and test which one it is. | 1 | 4.5.0 | `e026-whale-road/e026-whale-road.story:1407`, turn `ask ketil about geese` |
| L143 | **Winning and losing.** End the story in victory or defeat, with a phrase. | 1 | 4.5.0 | `e001-surveyors-chest/e001-surveyors-chest.story:29`, turn `z` |
| L144 | **Killing the player.** Kill the player with a phrase. | 1 | 4.5.0 | `e003-desert-caravan-cache/e003-desert-caravan-cache.story:42`, turn `z` |
| L145 | **Scores.** Give points for what is done, each kept by the thing that earns them. | 1 | 4.5.0 | `e042-elevator-inspector/e042-elevator-inspector.story:115`, turn `score` |
| L147 | **Ranks.** Name the ranks a player reaches and what is said at each. | 1 | 4.5.0 | `e001-surveyors-chest/e001-surveyors-chest.story:15`, turn `scrape doorstep with scraper` |
| L148 | **Hunger.** Have the player grow hungry turn by turn, with a warning at each stage. | 1 | 4.5.0 | `e022-first-contact-kitchen/e022-first-contact-kitchen.story:9`, turn `smell` |

### Traits and actions

| Id | What an author can do | Part | Delivered by | Shown by |
|---|---|---|---|---|
| L149 | **The story's own traits.** Define a behavior once and give it to any number of things. | 1 | 4.5.0 | `e002-paper-trail-of-aunt-ida/hunt.chord:4`, turn `give white card to lottie` |
| L150 | **Data on a trait.** Have each thing with a trait carry its own values. | 1 | 4.5.0 | `e006-metal-detector-club/e006-metal-detector-club.story:133`, turn `dig left furrow` |
| L151 | **The story's own actions.** Define a new command, what it needs, what it says and what it does. | 1 | 4.5.0 | `e004-auction-lot-forty/e004-auction-lot-forty.story:118`, turn `bid` |
| L152 | **What the player types.** Write a command as the player types it, with other words for the same thing and words that may be left out. | 1 | 4.5.0 | `e001-surveyors-chest/e001-surveyors-chest.story:837`, turn `scrape doorstep` |
| L155 | **What a slot takes.** Say that a slot is a tool, a topic or the rest of the line. | 1 | 4.5.0 | `e001-surveyors-chest/e001-surveyors-chest.story:846`, turn `scrape doorstep with map` |
| L156 | **What a slot can reach.** Say that a thing in a command must be in reach, in sight, held or remembered. | 1 | 4.5.0 | `e006-metal-detector-club/e006-metal-detector-club.story:230`, turn `accuse tam` |
| L157 | **What one wording means.** Attach a fixed meaning to one wording of a command. | 1 | 4.5.0 | `e024-chronometer/e024-chronometer.story:171`, turn `set clock to eight` |
| L158 | **Directions of the author's own.** Give an action its own set of directions, such as port and starboard. | 1 | 4.5.0 | `e026-whale-road/e026-whale-road.story:753`, turn `steerboard` |
| L159 | **When an action does not apply.** Say what is printed when a command names nothing, or names a thing that does not answer it. | 1 | 4.5.0 | `e002-paper-trail-of-aunt-ida/hunt.chord:44`, turn `pin receipts under black frame` |
| L160 | **An action that takes a topic.** Answer a command by the subject the player names. | 1 | 4.5.0 | `e009-glasshouse-nine/e009-glasshouse-nine.story:725`, turn `type fan palm` |
| L162 | **New wordings for the platform's actions.** Add wordings to an action the platform already has. | 1 | 4.5.0 | `e001-surveyors-chest/e001-surveyors-chest.story:921`, turn `lay hurdle` |
| L163 | **Taking wordings away.** Stop the platform's action answering a wording. | 1 | 4.5.0 | `e005-cartographers-children/e005-cartographers-children.story:37`, turn `attack wall` |

### Words

| Id | What an author can do | Part | Delivered by | Shown by |
|---|---|---|---|---|
| L165 | **Phrases.** Name a piece of text and say it from anywhere. | 1 | 4.5.0 | `e001-surveyors-chest/e001-surveyors-chest.story:20`, turn `east` |
| L167 | **Many phrases in one block.** List phrases by name in one block. | 1 | 4.5.0 | `e001-surveyors-chest/e001-surveyors-chest.story:1148`, turn `open valve house` |
| L168 | **Text where it is spoken.** Write a phrase's text under the statement that says it. | 1 | 4.5.0 | `e001-surveyors-chest/e001-surveyors-chest.story:145`, turn `take coat` |
| L169 | **Text that varies.** Give a phrase several texts and say how the next is chosen. | 1 | 4.5.0 | `e001-surveyors-chest/e001-surveyors-chest.story:1102`, turn `east` |
| L171 | **A phrase that speaks only sometimes.** Give a phrase a condition, and silence when it does not hold. | 1 | 4.5.0 | `e001-surveyors-chest/e001-surveyors-chest.story:1112`, turn `s` |
| L172 | **Words filled in as the text is printed.** Put a thing's name, a verb that agrees, a pronoun or another phrase into a text. | 1 | 4.5.0 | `e007-dinner-at-harrow-lock/e007-dinner-at-harrow-lock.story:511`, turn `notes` |
| L173 | **Passing a value to a phrase.** Fill a marker with a thing or a number when the phrase is said. | 1 | 4.5.0 | `e004-auction-lot-forty/e004-auction-lot-forty.story:1091`, turn `examine purse` |
| L174 | **Changing part of a description.** Put a varying phrase inside a description, with the commas added for you. | 1 | 4.5.0 | `e001-surveyors-chest/e001-surveyors-chest.story:666`, turn `s` |
| L175 | **Line breaks and paragraphs.** Break a line, or start a paragraph with a blank line. | 1 | 4.5.0 | `e002-paper-trail-of-aunt-ida/hunt.chord:52`, turn `read white card` |
| L176 | **Styled words.** Set words in italics, bold, a colour or the centre of the page. | 1 | 4.5.0 | `e001-surveyors-chest/e001-surveyors-chest.story:160`, turn `x siren` |
| L177 | **Styles of the author's own.** Register names for styles the story's own page defines. | 1 | 4.5.0 | `e016-archaeologists-cipher/e016-archaeologists-cipher.story:36`, on no turn: needs a package test |
| L178 | **Text kept exactly as typed.** Print a text with its spaces and lines as written. | 1 | 4.5.0 | `e068-breadfruit-and-radio/regions/station.chord:258`, turn `read log sheet` |
| L179 | **A thing's own words.** Have one thing say a phrase its own way. | 1 | 4.5.0 | `e005-cartographers-children/e005-cartographers-children.story:759`, turn `praise ansgar` |
| L180 | **Coming, going and being there.** Write what is said when a person is present, arrives, leaves or vanishes. | 1 | 4.5.0 | `e035-hedge-witch-exam/e035-hedge-witch-exam.story:950`, turn `north` |
| L181 | **Details that come and go.** Add a line to a thing's description while a condition holds. | 1 | 4.5.0 | `e001-surveyors-chest/e001-surveyors-chest.story:225`, turn `x orrin` |
| L182 | **Changing what the platform says.** Replace one of the platform's own messages. | 1 | 4.5.0 | `e002-paper-trail-of-aunt-ida/words.chord:365`, turn `south` |
| L183 | **Phrasebooks.** Keep whole sets of phrases and switch between them by a condition. | 1 | 4.5.0 | `e004-auction-lot-forty/e004-auction-lot-forty.story:75`, turn `sit` |

### Talking

| Id | What an author can do | Part | Delivered by | Shown by |
|---|---|---|---|---|
| L185 | **Topics.** Write what a person says when asked or told about a subject. | 1 | 4.5.0 | `e002-paper-trail-of-aunt-ida/people.chord:216`, turn `ask tansley about rules` |
| L186 | **Books to look things up in.** Write what a book says about each subject. | 1 | 4.5.0 | `e006-metal-detector-club/e006-metal-detector-club.story:619`, turn `look up blue clay in map` |
| L187 | **Asking a person for a thing.** Answer "ask Quint for the token". | 1 | 4.5.0 | `e003-desert-caravan-cache/e003-desert-caravan-cache.story:475`, turn `ask zaynab for water` |
| L188 | **Greetings.** Write how a person greets, by how long it has been, and what they say when asked again or left. | 1 | 4.5.0 | `e002-paper-trail-of-aunt-ida/people.chord:211`, turn `talk to tansley` |
| L189 | **A question that waits for its answer.** Have a person ask something, and answer each reply, silence among them. | 1 | 4.5.0 | `e002-paper-trail-of-aunt-ida/people.chord:271`, turn `win` |
| L190 | **A person who speaks first.** Have a person speak in a silence, at a change of subject or after an event, and say what matters more. | 1 | 4.5.0 | `e001-surveyors-chest/e001-surveyors-chest.story:1037`, turn `z` |
| L191 | **A conversation with a course.** Write a conversation that opens, moves by steps, can be left and taken up again, and concludes. | 1 | 4.5.0 | `e003-desert-caravan-cache/e003-desert-caravan-cache.story:529`, turn `ask yusuf about the song` |
| L192 | **A person's manner.** Give a person gestures and a tone of voice that change with a condition. | 1 | 4.5.0 | `e001-surveyors-chest/e001-surveyors-chest.story:1072`, turn `talk to wren` |
| L193 | **What has been talked about.** Test whether a subject was talked about, and how long ago. | 1 | 4.5.0 | `e019-the-long-sleepers/people/marguerite.chord:31`, turn `ask marguerite about the list` |
| L194 | **Steering a conversation.** Turn a question aside, say nothing, leave, or lead into another question. | 1 | 4.5.0 | `e072-ghost-of-the-galleon/e072-ghost-of-the-galleon.story:1033`, turn `ask salazar about the captain` |
| L195 | **Interrupting.** Have one person cut in on another, and write what each says because of it. | 1 | 4.5.0 | `e008-the-understudy/e008-the-understudy.story:894`, turn `east` |
| L196 | **Overhearing.** Have a person react to something said in front of them. | 1 | 4.5.0 | `e005-cartographers-children/e005-cartographers-children.story:866`, turn `wait` |

### A person's inner life

| Id | What an author can do | Part | Delivered by | Shown by |
|---|---|---|---|---|
| L197 | **Personality.** Describe a person in plain words of character, stronger or weaker. | 1 | 4.5.0 | `e056-hospital-in-the-church/e056-hospital-in-the-church.story:499`, turn `ask dunn about name` |
| L198 | **What wins in a person.** Say which of duty, fear and desire is stronger in a person. | 1 | 4.5.0 | `e056-hospital-in-the-church/e056-hospital-in-the-church.story:667`, turn `ask poole about secret` |
| L199 | **Mood.** Give a person a mood, change it, and name new moods. | 1 | 4.5.0 | `e028-last-tram-to-elm-street/e028-last-tram-to-elm-street.story:241`, turn `talk to moss` |
| L200 | **Feelings for others.** Say what a person feels for another person or a thing, change it and test it. | 1 | 4.5.0 | `e012-death-on-the-night-shift/curtis.chord:26`, turn `examine curtis` |
| L201 | **What a person knows.** Say what a person knows, how they learned it and how sure they are, and test it. | 1 | 4.5.0 | `e006-metal-detector-club/e006-metal-detector-club.story:148`, turn `sweep left furrow` |
| L202 | **Learning something in play.** Give a person knowledge while the game runs. | 1 | 4.5.0 | `e006-metal-detector-club/e006-metal-detector-club.story:1129`, turn `sweep left furrow` |
| L203 | **What a person believes.** Say what a person takes to be true, right or wrong, out of a fact's possible values. | 1 | 4.5.0 | `e056-hospital-in-the-church/e056-hospital-in-the-church.story:504`, turn `ask dunn about name` |
| L227 | **A line that states a fact.** Say what a spoken line claims to be true, so that a person can lie and the lie can weigh on them. | 1 | 4.5.0 | `e056-hospital-in-the-church/e056-hospital-in-the-church.story:1315`, turn `ask dunn about name` |
| L204 | **Gossip.** Say what a person passes on, and to whom. | 1 | 4.5.0 | `e056-hospital-in-the-church/e056-hospital-in-the-church.story:310`, turn `ask poole about army` |
| L205 | **How a person's mind works.** Describe a way of perceiving and believing, and give it to a person. | 2 | waits to be finished (R58, R96) | to be written. In 4.5.0 it changes nothing in play, and Phase 13 takes its forms out of Chord |
| L206 | **What a person will not do.** Say what a person never does and whom they protect. | 1 | 4.5.0 | `e056-hospital-in-the-church/e056-hospital-in-the-church.story:834`, turn `ask hester about secret` Phase 13 takes out `protects` and `except to protect` (R59), which did nothing. The rest of the row stays. |
| L207 | **Codes and honor.** Name a set of principles, or a set of loyalties, and hold a person to it. | 1 | 4.5.0 | `e056-hospital-in-the-church/e056-hospital-in-the-church.story:79`, turn `ask agathe about dunn's secret` Phase 13 takes out `honor` (R60), which did nothing. The rest of the row stays. |
| L208 | **Conscience.** Have a secret weigh on a person until they break. | 1 | 4.5.0 | `e056-hospital-in-the-church/e056-hospital-in-the-church.story:1344`, turn `ask dunn about name` |
| L209 | **Influence.** Have a person's presence change another's mood or attention, and let some resist it. | 1 | 4.5.0 | `e008-the-understudy/e008-the-understudy.story:963`, turn `west` |
| L210 | **Goals.** Give a person something to do, step by step, and how much it matters. | 1 | 4.5.0 | `e001-surveyors-chest/e001-surveyors-chest.story:246`, turn `x packets` |
| L211 | **Choosing what a goal says.** Choose what a person says in a goal by conditions. | 1 | 4.5.0 | `e029-bus-driver-strike/e029-bus-driver-strike.story:708`, turn `north` |
| L212 | **Memory.** Say what a person remembers and for how long, change it, and test it. | 1 | 4.5.0 | `e002-paper-trail-of-aunt-ida/house.chord:103`, turn `west` |

### The player

| Id | What an author can do | Part | Delivered by | Shown by |
|---|---|---|---|---|
| L214 | **Who may be played.** Name the player's character, and mark every person the player may become. | 1 | 4.5.0 | `e020-salvage-rights/e020-salvage-rights.story:1162`, turn `examine me` |

### Sound, pictures and the page

| Id | What an author can do | Part | Delivered by | Shown by |
|---|---|---|---|---|
| L215 | **Sounds, music and pictures.** Name a sound, a piece of music or a picture and the file it is in. | 1 | 4.5.0 | `e009-glasshouse-nine/e009-glasshouse-nine.story:34`, on no turn: needs a package test |
| L216 | **Playing and showing.** Play a sound or music, show or hide a picture, or clear the page. | 1 | 4.5.0 | `e038-the-weather-guild/e038-the-weather-guild.story:45`, on no turn: needs a package test |
| L217 | **Background sounds and picture layers.** Name a background sound or a picture layer, and use several at once. | 1 | 4.5.0 | `e068-breadfruit-and-radio/e068-breadfruit-and-radio.story:36`, on no turn: needs a package test |
| L218 | **Sounds that people hear.** Have a sound be heard in the world, and people react to it. | 1 | 4.5.0 | `e023-doldrums/e023-doldrums.story:828`, turn `z` |
| L219 | **What a sound says.** Write what the player reads on hearing a sound, near or from afar. | 1 | 4.5.0 | `e009-glasshouse-nine/e009-glasshouse-nine.story:67`, turn `east` |
| L220 | **Sound through an exit.** Say which exits let sound through. | 1 | 4.5.0 | `e009-glasshouse-nine/e009-glasshouse-nine.story:334`, turn `east` |
| L221 | **People who hear far off.** Let one person hear through walls and exits that carry sound to nobody else, as far as its loudness lasts: a played sound reaches one or two exits, or one closed door. | 1 | 4.5.0 | `e053-snow-school/e053-snow-school.story:802`, turn `wait` |
| L222 | **The noise of doing things.** Have ordinary actions make a sound that others hear. | 1 | 4.5.0 | `e053-snow-school/e053-snow-school.story:10`, turn `ask esther about katie` |
| L223 | **Asking what someone can hear.** Test whether a person can hear a thing. | 1 | 4.5.0 | `e039-clockmakers-bridge/e039-clockmakers-bridge.story:51`, turn `up` |
| L224 | **Data for the page.** Send named data from an event to a part of the page. | 1 | 4.5.0 | `e068-breadfruit-and-radio/e068-breadfruit-and-radio.story:43`, on no turn: needs a package test |
| L225 | **Asking what the player's screen can do.** Test whether the player's program can show pictures or play sound. | 1 | 4.5.0 | `e009-glasshouse-nine/e009-glasshouse-nine.story:43`, on no turn: needs a package test |

## The 39 changes of ADR-423

| Id | The change | Part | Delivered by | Shown by |
|---|---|---|---|---|
| C1 | The article is printed as written | 1 | Phase 4 | to be written |
| C2 | `singular` and `plural` only where the article does not tell | 1 | Phase 4 | to be written |
| C3 | A name with or without its article, on any line | 1 | Phase 4 | to be written |
| C4 | A long list of rooms has a section | 1 | Phase 4 | to be written |
| C5 | A clause with two things is written as the player types it | 1 | Phase 7 | to be written |
| C6 | An act is written as the player types it, with no underscore | 1 | Phase 7 | to be written |
| C7 | A thing answers the story's own verb in its own block | 1 | Phase 7 | to be written |
| C8 | Each reason is a clause of its own | 1 | Phase 5 | to be written |
| C9 | What a story's own action needs, and what it says by default | 1 | Phase 6 | to be written |
| C10 | A trait may answer for the person who acts | 1 | Phase 7 | to be written |
| C11 | A plural thing takes `are` | 1 | Phase 8 | to be written |
| C12 | `not` stands where English puts it | 1 | Phase 8 | to be written |
| C13 | Each `states` line is a fact of its own | 1 | Phase 8 | to be written |
| C14 | What a state is called is the author's choice | 1 | Phase 8 | to be written |
| C15 | A stage of a timer says how long it lasts | 1 | Phase 9 | to be written |
| C16 | A machine can be asked its state | 1 | Phase 8 | to be written |
| C17 | A text names a value where it stands | 1 | Phase 9 | to be written |
| C18 | A thing's own words may depend on its situation | 1 | Phase 9 | to be written |
| C19 | A vehicle placed by the state of things | 1 | Phase 10 | to be written |
| C20 | One direction, two places | 1 | Phase 10 | to be written |
| C21 | Scenery in several regions | 1 | Phase 10 | to be written |
| C22 | When a vehicle arrives | 1 | Phase 10 | to be written |
| C23 | A question asked only when it matters | 1 | Phase 11 | to be written |
| C24 | A piece of a tale that waits to be asked for | 1 | Phase 11 | to be written |
| C25 | Being told, as against being asked | 1 | Phase 11 | to be written |
| C26 | A topic refused only some of the time | 1 | Phase 11 | to be written |
| C27 | What a person says when no topic covers it | 1 | Phase 11 | to be written |
| C28 | An answer or a greeting that depends on the situation | 1 | Phase 11 | to be written |
| C29 | One situation for all of a person's topics | 1 | Phase 11 | to be written |
| C30 | Whose mood it is | 1 | Phase 12 | to be written |
| C31 | What a feeling can say | 1 | Phase 12 | to be written |
| C32 | Goals that change something, come round again, or stop | 1 | Phase 13 | to be written |
| C33 | An influence that holds only while something is so | 1 | Phase 13 | to be written |
| C34 | Losing face is a line | 1 | Phase 13 | to be written |
| C35 | The plain name of a score | 1 | Phase 7 | to be written |
| C36 | No profile, no `protects`, no `honor` | 1 | Phase 13 | to be written |
| C37 | A burden from before the story | 1 | Phase 13 | to be written |
| C38 | No block has an `end` line | 1 | Phase 3 | to be written |
| C39 | A thing is asked about where it was put | 1 | Phase 8 | to be written |

## The three forms of ADR-423 D12

| Id | The form | Part | Delivered by | Shown by |
|---|---|---|---|---|
| D12a | A feeling with a `while`, which the person has only while the condition holds | 1 | Phase 14 | to be written |
| D12b | `after seeing <person> <act>`, in the block of a person who perceives the act | 1 | Phase 14 | to be written |
| D12c | `makes them <feeling> <target>` in an influence, for as long as it is on them | 1 | Phase 14 | to be written |

## The 78 gaps the examination found

Seventeen were settled by a ruling. Fifteen of them are built by this plan. The other two, G5 and G17, were settled by the rulings on requests and voices, which ADR-424 holds, so they belong to part 2 with the remaining 61.

| Id | The gap | Part | Delivered by | Shown by |
|---|---|---|---|---|
| G1 | Somebody is seen to lose face, or to own up. | 1 | Phase 13 | to be written |
| G2 | A feeling or a mood changes during play. | 1 | Phase 12 | to be written |
| G3 | A goal comes round again, stops, or changes something. | 1 | Phase 13 | to be written |
| G4 | An influence holds only while something is so. | 1 | Phase 13 | to be written |
| G5 | The player asks a person to do something. | 2 | waits for ADR-424, requests | to be written |
| G6 | A principle of the author's own. | 2 | waits for David's ruling | to be written |
| G7 | What a person believes, or is like, can be asked about and changed. | 2 | waits for David's ruling | to be written |
| G8 | One goal for several people. | 2 | waits for David's ruling | to be written |
| G9 | An influence aimed at one person, or one that moves the player's own hand. | 2 | waits for David's ruling | to be written |
| G10 | A burden taken up during play. | 2 | waits for David's ruling | to be written |
| G11 | A follower only while willing. | 2 | waits for David's ruling | to be written |
| G12 | A person who is dead when the story starts, or is beaten during it. | 2 | waits for David's ruling | to be written |
| G13 | Lines of character that compile and do nothing. | 2 | a fault, filed as an issue | to be written |
| G14 | A question asked only when it matters, or after an act. | 1 | Phase 11 | to be written |
| G15 | A tale that waits to be asked for its next piece. | 1 | Phase 11 | to be written |
| G16 | Being told, as against being asked. | 1 | Phase 11 | to be written |
| G17 | Talking to somebody who is elsewhere. | 2 | waits for ADR-424, voices | to be written |
| G18 | An answer the author did not list. | 2 | waits for David's ruling | to be written |
| G19 | Breaking in on the player's own talk. | 2 | waits for David's ruling | to be written |
| G20 | How far a tale has got, and losing the place in it. | 2 | waits for David's ruling | to be written |
| G21 | Saying the thing you offer and handing it over at once. | 2 | waits for David's ruling | to be written |
| G22 | Speaking first at a moment the author names. | 2 | waits for David's ruling | to be written |
| G23 | One answer made of several lines, each with its own condition. | 2 | waits for David's ruling | to be written |
| G24 | A question the player walks away from, or leaves in silence. | 2 | a fault, filed as an issue | to be written |
| G25 | "The factor", and not "a factor". | 1 | Phase 4 | to be written |
| G26 | A substance: tallow, brine, washing soda. | 2 | waits for David's ruling | to be written |
| G27 | One taken from a store of many. | 2 | decided and not built | to be written |
| G28 | A name that changes. | 2 | waits for David's ruling | to be written |
| G29 | A ship called she. | 2 | waits for David's ruling | to be written |
| G30 | Under a thing. | 2 | waits for David's ruling | to be written |
| G31 | A part that goes where its whole goes, and a stove that holds and supports. | 2 | waits for David's ruling | to be written |
| G32 | How much a person can carry. | 2 | waits for David's ruling | to be written |
| G33 | A door that two keys open. | 2 | waits for David's ruling | to be written |
| G34 | A thing's own words for each situation. | 1 | Phase 9 | to be written |
| G35 | How a thing is listed in a room. | 2 | waits for David's ruling | to be written |
| G36 | A sentence that every thing of one sort adds to its description. | 2 | waits for David's ruling | to be written |
| G37 | Scenery in several regions. | 1 | Phase 10 | to be written |
| G38 | A thing called match. | 2 | waits for David's ruling | to be written |
| G39 | One direction, two places. | 1 | Phase 10 | to be written |
| G40 | What happens when a vehicle arrives. | 1 | Phase 10 | to be written |
| G41 | Open country and open water that are more than a grid for one vehicle. | 2 | waits for David's ruling | to be written |
| G42 | Steering by the word the player called. | 2 | waits for David's ruling | to be written |
| G43 | A door on a passage named by a word. | 2 | waits for David's ruling | to be written |
| G44 | A room's own words for a way that is not there. | 2 | waits for David's ruling | to be written |
| G45 | A region that is dark while something is so. | 2 | waits for David's ruling | to be written |
| G46 | A way that kills only at some times, and a place where even a look kills. | 2 | waits for David's ruling | to be written |
| G47 | People in seats. | 2 | waits for David's ruling | to be written |
| G48 | Counting and adding up. | 2 | waits for David's ruling | to be written |
| G49 | What happens at each number. | 2 | waits for David's ruling | to be written |
| G50 | A trait's field that names a thing which can be asked about, or names several. | 2 | waits for David's ruling | to be written |
| G51 | What sort of thing was given, shown or put in. | 2 | waits for David's ruling | to be written |
| G52 | Whether the two things named are one and the same. | 2 | waits for David's ruling | to be written |
| G53 | A refusal that also changes something. | 2 | waits for David's ruling | to be written |
| G54 | Several lines under one situation, and a choice on the story's own state. | 1 | Phases 5 and 8 | to be written |
| G55 | Asking a machine its state. | 1 | Phase 8 | to be written |
| G56 | A wait of sixty turns. | 1 | Phase 9 | to be written |
| G57 | Whether a thing is offstage. | 2 | waits for David's ruling | to be written |
| G58 | Handling anything at all. | 2 | waits for David's ruling | to be written |
| G59 | Two lines overheard, answered in two ways. | 2 | waits for David's ruling | to be written |
| G60 | Things taken in the order the player chose. | 2 | waits for David's ruling | to be written |
| G61 | Another person sets a dial. | 2 | waits for David's ruling | to be written |
| G62 | Dials numbered in figures. | 2 | waits for David's ruling | to be written |
| G63 | The exact words of a spell or a prayer. | 2 | a fault, filed as an issue | to be written |
| G64 | Pouring. | 2 | decided and not built | to be written |
| G65 | A number written as a word. | 2 | waits for David's ruling | to be written |
| G66 | By chance, and never the same twice running. | 2 | waits for David's ruling | to be written |
| G67 | Several lines in one paragraph. | 2 | decided and not built | to be written |
| G68 | A sound for each kind of thing, how near a sound is, a sound heard everywhere, and a lasting sound with no file. | 2 | waits for David's ruling | to be written |
| G69 | A picture on the first screen, and one layer taken off a map. | 2 | waits for David's ruling | to be written |
| G70 | What was told fades, as what was seen does. | 2 | waits for David's ruling | to be written |
| G71 | Where a person last saw something. | 2 | waits for David's ruling | to be written |
| G72 | Whether something has been read. | 2 | waits for David's ruling | to be written |
| G73 | Hunger that food ends, and hunger the story can ask about. | 2 | waits for David's ruling | to be written |
| G74 | Dying and coming round. | 2 | waits for David's ruling | to be written |
| G75 | The author's own words when a fight kills the player. | 2 | waits for David's ruling | to be written |
| G76 | A lost mark. | 2 | waits for David's ruling | to be written |
| G77 | What a new test claims. | 2 | waits for David's ruling | to be written |
| G78 | The first or third person. | 2 | decided and not built | to be written |

## The three features of ADR-424

| Id | The feature | Part | Delivered by | Shown by |
|---|---|---|---|---|
| A1 | A clock: a time of day that the story, its conditions and its status line can use | 2 | waits for ADR-424, which has five open questions | to be written |
| A2 | A request: the player asks a person to do something, and the person does it or refuses | 2 | waits for ADR-424, which has five open questions | to be written |
| A3 | A voice carried elsewhere: talking to somebody in another place | 2 | waits for ADR-424, which has five open questions | to be written |

## The three unfinished features of change 36

| Id | The feature | Part | Delivered by | Shown by |
|---|---|---|---|---|
| U1 | How a person's mind works (`define profile`). L205 is the same feature, as 4.5.0 wrote it | 2 | waits to be finished (R96) | to be written |
| U2 | Whom a person protects | 2 | waits to be finished (R96) | to be written |
| U3 | Honor | 2 | waits to be finished (R96) | to be written |

## The count

| | Part 1 | Part 2 | All |
|---|---|---|---|
| Features of 4.5.0 | 200 | 1 | 201 |
| Changes | 39 | 0 | 39 |
| Forms of D12 | 3 | 0 | 3 |
| Gaps | 15 | 63 | 78 |
| ADR-424 | 0 | 3 | 3 |
| Unfinished features | 0 | 3 | 3 |
| **All** | **257** | **70** | **327** |

Some rows of part 2 say one thing twice: G5 with A2, G17 with A3, and L205 with U1. They are kept so that no list loses a row, and one story can show both.
