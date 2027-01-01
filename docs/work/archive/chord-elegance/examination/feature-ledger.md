# The feature ledger

Every feature of Chord built since the design of 2026-07-10, and the form that carries it today: Chord 4.5.0, with the memory forms of 2026-12-29. The reduced syntax is measured against this list. Each row in force must have a place in it, or a ruling that drops it.

Each row gives:

- **An author can**: the feature in one sentence.
- **Source**: where it was first set down: a section of `docs/work/archive/story-language/design.md`, a row of `docs/architecture/chord-grammar-changes.md` by its date and first words, or an ADR. "No log row" means the grammar log never recorded it.
- **Form**: the names in `packages/chord/chord.ebnf` that carry it today. `none` for a removed form.
- **Example**: a few lines of it. A removed row shows the old form, which no longer compiles.
- **Guide**: the page under `website/src/app/chord/guide/` that teaches it. `none` means no page was found that does.
- **State**: `in force` (as first built), `changed` (in force, altered by the rows named), `platform` (only the platform's own files use it, so no story has to show it, and the reduced syntax still has to carry it), or `removed` (with what to use now).

A row is one thing an author can do, so the count depends on where the lines are drawn. Trait words that do one job share a row.

`node docs/work/chord-elegance/tools/ledger.mjs` checks the ledger: every row of the grammar log is accounted for, every form named is in the grammar, and every field is filled. It does not check that a sentence describes its feature well, or that an example compiles.

## The story, its files and its opening

### L1 — The story header
- An author can: name the story and its authors, and give its id, version and description, one field to a line.
- Source: design §2; ADR-298; ADR-252
- Form: `story-header`, `meta-field`, `name-list-field`, `prose-field`
- Example:
```chord
story
  title: The Walled Garden
  authors:
    Sharpee Docs
  id: walled-garden
```
- Guide: `world/the-story-header`
- State: changed: ADR-298 replaced the one-line form (L2); 2026-12-16 "The header's authors"

### L2 — The one-line story header
- An author can: open a story with its title and author on one line.
- Source: design §3.1
- Form: none
- Example:
```chord
story "Cloak of Darkness" by "Roger Firth"
```
- Guide: none
- State: removed: ADR-298. Use L1.

### L3 — Settings for the built game
- An author can: choose the browser client, theme and page template of the built game in the header.
- Source: no log row; ADR-252
- Form: `client-config-field`
- Example:
```chord
  theme: paper
```
- Guide: `world/the-story-header`
- State: in force

### L4 — Publishing the source
- An author can: say that the story's source ships with the published game.
- Source: no log row; the guide page. The compiler reads it (`packages/chord/src/parser.ts:1149`) and the grammar file does not list it
- Form: `meta-field`
- Example:
```chord
  publish-source: yes
```
- Guide: `world/the-story-header`
- State: in force

### L226 — What a new test claims
- An author can: say in the header what a test claims by itself the first time a command is played.
- Source: no log row; the guide page and ADR-306. The compiler reads it (`packages/chord/src/parser.ts:1165`) and the grammar file does not list it
- Form: `meta-field`
- Example:
```chord
  auto-assertion: room-description
```
- Guide: `tooling/sharpee-test`
- State: in force

### L5 — The prologue
- An author can: write the text shown before play begins, in the header or as a named phrase.
- Source: ADR-298; 2026-12-15 "A header prologue"
- Form: `prose-field`
- Example:
```chord
  prologue: garden-opening
```
- Guide: `world/the-story-header`
- State: changed: 2026-12-15 "A header prologue"

### L6 — Setting the world up before play
- An author can: run statements on the finished world before the first turn, the player's character among them.
- Source: 2026-08-26 "The player is a role"
- Form: `start-block`
- Example:
```chord
before the game starts
  change the player to Alex
end before
```
- Guide: `world/the-player-role`
- State: in force

### L7 — The order of the opening
- An author can: choose which parts of the opening print, and in what order.
- Source: 2026-11-18 "The opening block"
- Form: `opening-block`, `opening-routine`
- Example:
```chord
when the game starts
  show-prologue
  do-first-look
  show-banner
end when
```
- Guide: `world/the-story-header`
- State: in force

### L8 — Comments
- An author can: write notes between blocks that the player never sees.
- Source: 2026-07-20 "## comment lines"
- Form: `comment-line`, `comment-run`
- Example:
```chord
## Everything below is the winter voice.
```
- Guide: `vocabulary/comments`
- State: in force

### L9 — Several files
- An author can: split a story over files and have each pasted in where it is named, a pasted file naming others.
- Source: 2026-07-21 "Generalized import"
- Form: `import-phrasebook`
- Example:
```chord
import "voices/winter"
```
- Guide: `project/multi-file-stories`
- State: changed: 2026-08-22 "Imports nest"

### L10 — Importing a phrasebook by its own word
- An author can: import a file that holds only phrasebooks.
- Source: 2026-07-21 "Phrasebooks"
- Form: none
- Example:
```chord
import phrasebook "winter"
```
- Guide: none
- State: removed: 2026-07-21 "Generalized import". Use L9.

### L11 — Grammar files
- An author can: do nothing with it. The platform keeps its own typed commands in such a file, and only `repokit grammar` reads one. A story adds a verb with `define action`, and changes the commands of a standard action with `extend action` and `remove from action`.
- Source: 2026-07-26 "Grammar file"
- Form: `grammar-file`, `grammar-header`
- Example:
```chord
grammar "standard-en-us"

define action taking
  grammar
    take the item
```
- Guide: none
- State: platform: ADR-269

### L12 — Extensions
- An author can: turn on a part of the platform that a story does not have by default, one line each.
- Source: 2026-07-18 "use <extension>"
- Form: `use-line`, `use-plain-line`
- Example:
```chord
  use combat
```
- Guide: `vocabulary/use`
- State: changed: 2026-10-18 "State machines are core"; 2026-10-18 "use expanses"

### L13 — Claims about the finished story
- An author can: state, in a file the story never includes, what a player must be able to reach.
- Source: 2026-10-10 "The claims block"
- Form: `claims-file`, `claims-block`, `claim-decl`, `claim-predicate`, `needs-line`, `verb-phrase`
- Example:
```chord
claims
  needs rooms: the Iron Gates, the Gravel Drive
  claim the Study is reached
    the player is in the Study
end claims
```
- Guide: `tooling/claims`
- State: changed: 2026-11-14 "never is removed"

### L14 — Claims that something never happens
- An author can: claim that a state is never reached.
- Source: 2026-10-10 "The claims block"
- Form: none
- Example:
```chord
  never the Study is entered
```
- Guide: none
- State: removed: 2026-11-14 "never is removed". Nothing replaces it.

## Things, names and kinds

### L15 — Creating a thing
- An author can: make a thing, a room or a person by name, with its lines and its description in one block.
- Source: design §2.1
- Form: `create`
- Example:
```chord
create the velvet cloak aka cloak
  a thing, singular, wearable

  A handsome cloak.
```
- Guide: `world/creating-things`
- State: changed: 2026-10-09 "A create head"; 2026-10-04 "Every create block"; 2026-11-28 "The create line"

### L16 — Other names
- An author can: list the other words a player may call a thing.
- Source: design §2.1; 2026-11-28 "The create line"
- Form: `aka-words`
- Example:
```chord
create the jars aka crocks, pots
```
- Guide: `world/creating-things`
- State: changed: 2026-11-28 "The create line"

### L17 — The aka line in the body
- An author can: list a thing's other names on a line of their own.
- Source: design §2.1
- Form: none
- Example:
```chord
create the velvet cloak
  aka cloak
```
- Guide: none
- State: removed: 2026-11-28 "The create line". Use L16.

### L18 — The kind on the create line
- An author can: write the kind after the name, on one line.
- Source: 2026-10-09 "The kind line folds"; 2026-10-09 "Nothing else folds"
- Form: none
- Example:
```chord
create the Mine Entrance 24, a room
```
- Guide: none
- State: removed: 2026-11-28 "The create line". Use L19.

### L19 — Kinds
- An author can: say what kind of thing a block makes; the kind comes first and every block has one.
- Source: design §2.1; 2026-10-04 "Every create block"
- Form: `composition`, `KIND-NOUN`
- Example:
```chord
create the cracked bell
  a thing, singular, scenery
```
- Guide: `world/kinds-traits-and-settings`
- State: changed: 2026-10-04 "Every create block"

### L20 — A thing with no kind
- An author can: leave the kind out for a plain thing.
- Source: design §2.1
- Form: none
- Example:
```chord
create the velvet cloak
  wearable
```
- Guide: none
- State: removed: 2026-10-04 "Every create block". Use L19.

### L21 — Trait words
- An author can: give a thing a platform behavior with one word, with no article.
- Source: design §2.1; 2026-07-17 "Shortlist platform"
- Form: `composition`
- Example:
```chord
  a thing, singular, scenery, pushable
```
- Guide: `world/kinds-traits-and-settings`
- State: changed: 2026-07-17 "Shortlist platform" made `pushable` and `pullable` load

### L22 — Settings on a trait word
- An author can: give a trait word its value after `with`, several joined by `and`.
- Source: design §2.1; 2026-07-18 "R3 — keyless"
- Form: `composition`, `setting`
- Example:
```chord
  a container, singular, openable, lockable with the brass key
```
- Guide: `world/kinds-traits-and-settings`
- State: changed: 2026-07-18 "R3 — keyless"; 2026-07-18 "[ … ] config"

### L23 — Settings with a key word before a thing
- An author can: write `with key` or `with tool` before the thing a trait word needs.
- Source: design §2.1; 2026-07-17 "G4 — "
- Form: none
- Example:
```chord
  openable with tool the crowbar
```
- Guide: none
- State: removed: 2026-07-18 "R3 — keyless". Use L22.

### L24 — A list as a setting
- An author can: give an extension's trait word a list of places.
- Source: 2026-07-18 "[ … ] config"
- Form: `setting`, `name-list-value`
- Example:
```chord
  a person, patrol with route [the Gate, the Yard, the Shed]
```
- Guide: `vocabulary/use`
- State: in force

### L25 — A trait word that holds only sometimes
- An author can: have a thing carry a trait word only while a condition holds.
- Source: design §2.1 and §8
- Form: `composition`
- Example:
```chord
  a room, dark while the player has the velvet cloak
```
- Guide: `world/kinds-traits-and-settings`
- State: in force

### L26 — One or many
- An author can: say whether a name is singular or plural, and write its other form where the usual ending is wrong.
- Source: 2026-11-24 "A thing answers"
- Form: `composition`
- Example:
```chord
  a thing, singular of loaves, edible
```
- Guide: `world/creating-things`
- State: in force

### L27 — Names with no article
- An author can: say that a name is a proper name and takes no "the" or "a".
- Source: 2026-07-19 "H1 — "
- Form: `composition`
- Example:
```chord
create Grubber's Market
  a thing, singular, scenery, proper
```
- Guide: `world/people`
- State: changed: 2026-08-30 "proper composes"

### L28 — A person's pronouns
- An author can: say which pronouns the game uses for a person.
- Source: 2026-07-19 "H2 — "
- Form: `create-line`
- Example:
```chord
  pronouns she
```
- Guide: `world/people`
- State: in force

### L29 — Pronoun sets of the author's own
- An author can: name a set of pronouns and give its five forms.
- Source: 2026-07-19 "H3 — "
- Form: `define-pronouns`, `PRONOUN-CASE`
- Example:
```chord
define pronouns ze
  subject ze
  object zir
  possessive zir
  possessive-pronoun zirs
  reflexive zirself
end pronouns
```
- Guide: `vocabulary/define-pronouns`
- State: in force

### L30 — Names that hold a possessive, an "and" or an ampersand
- An author can: use names such as "the Weaponsmith's Stall" and "the Sandler & Sons" anywhere a name goes.
- Source: 2026-09-03 "Phase 3 of"; 2026-09-06 "Phase 4 of"
- Form: `name`
- Example:
```chord
  phrase sign-fresh when the Sandler & Sons is new
```
- Guide: none
- State: in force

### L31 — Where a thing starts
- An author can: put a thing in a room, in a container or on a surface.
- Source: design §2.1
- Form: `placement`
- Example:
```chord
  on the potting table
```
- Guide: `world/placing-and-wearing`
- State: in force

### L32 — Where a person starts
- An author can: say which room a person begins in.
- Source: design §3.1
- Form: `placement`
- Example:
```chord
  starts in the Greenhouse
```
- Guide: `world/placing-and-wearing`
- State: in force

### L33 — What a person starts with
- An author can: have a person begin wearing one thing and carrying another.
- Source: design §3.1; ADR-230
- Form: `create-line`
- Example:
```chord
  wears the straw hat
  carries the trowel
```
- Guide: `world/placing-and-wearing`
- State: in force

### L34 — One thing in many rooms
- An author can: put one piece of scenery in several rooms, or in every room of a region.
- Source: 2026-10-15 "A backdrop"
- Form: `placement`
- Example:
```chord
  in the Sorting Room and the Loading Dock
```
- Guide: `world/placing-and-wearing`
- State: in force

### L35 — How a thing starts
- An author can: start a thing locked, open, on, broken or lit.
- Source: 2026-07-17 "D5a — "
- Form: `composition`, `STATE-INIT`
- Example:
```chord
  a thing, singular, switchable, starts on
```
- Guide: `world/starting-state`
- State: changed: 2026-10-14 "breakable, fragile"; 2026-10-15 "Lamps"

### L36 — The description
- An author can: write what a player sees on looking at a thing, as plain paragraphs in its block.
- Source: design §2.1; 2026-07-10 "Blank line inside"
- Form: `create-line`, `prose-paragraph`
- Example:
```chord
create the brass hook aka hook, peg
  a supporter, singular, scenery
  in the Cloakroom

  It's just a small brass hook, screwed to the wall.
```
- Guide: `world/prose-paragraphs-and-markers`
- State: in force

### L37 — Asking what a thing is
- An author can: test whether a thing is of a kind or has one of the story's own traits.
- Source: design §2.7; 2026-11-10 "A story trait classifies"
- Form: `predicate`
- Example:
```chord
define condition loot: it is a treasure and it is not in the vault
```
- Guide: `behavior/conditions`
- State: changed: 2026-07-12 "Each package"; 2026-11-10 "A story trait classifies"

## What the trait words do

### L38 — Containers and surfaces, and how much they hold
- An author can: make a thing that holds other things, and say how many.
- Source: design §2.1; 2026-10-13 "holds <n>"
- Form: `KIND-NOUN`, `holds-line`
- Example:
```chord
create the workbench
  a supporter, singular, scenery
  holds 3
```
- Guide: `world/kinds-traits-and-settings`
- State: changed: 2026-10-13 "holds <n>"

### L39 — Capacity as a setting
- An author can: say how much a container holds with `with max items`, `with max weight` or `with capacity`.
- Source: design §2.1
- Form: none
- Example:
```chord
  scenery, a supporter with capacity 1
```
- Guide: none
- State: removed: 2026-10-13 "holds <n>". Use L38. A limit by weight has no replacement.

### L40 — Containers that show what is inside
- An author can: make a closed container whose contents can be seen.
- Source: 2026-10-13 "transparent is"
- Form: `composition`
- Example:
```chord
  a container, singular, openable, transparent
```
- Guide: `world/kinds-traits-and-settings`
- State: in force

### L41 — Holders whose contents are not listed
- An author can: stop the room listing what is in or on a thing whose own text describes it.
- Source: 2026-09-06 "unlisted marker"
- Form: `composition`
- Example:
```chord
  a supporter, plural, scenery, unlisted
```
- Guide: `world/kinds-traits-and-settings`
- State: in force

### L42 — People whose things are in reach
- An author can: let the player take what a person or an animal carries.
- Source: no log row; `packages/chord/src/catalog.ts`; ADR-273
- Form: `composition`
- Example:
```chord
create the pack horse
  a person, open-inventory
  carries the saddlebags
```
- Guide: `world/placing-and-wearing`
- State: in force

### L43 — Things that open and lock
- An author can: make a thing the player can open, close, lock and unlock, with the key or tool it needs.
- Source: design §2.1; 2026-07-17 "G4 — "
- Form: `composition`, `setting`
- Example:
```chord
  a container, singular of safes, openable, lockable with the brass key, starts locked
```
- Guide: `world/kinds-traits-and-settings`
- State: changed: 2026-07-18 "R3 — keyless"

### L44 — Things that open or close themselves
- An author can: have a thing open when unlocked, or close when switched off.
- Source: 2026-11-08 "Trait words"
- Form: `opens-when-line`, `closes-when-line`
- Example:
```chord
create the cellar door
  a door, singular, lockable with the iron key
  opens when unlocked
```
- Guide: none
- State: in force

### L45 — Things to wear
- An author can: make a thing that can be worn, and say which part of the body it goes on.
- Source: design §2.1; 2026-11-08 "Trait words"
- Form: `composition`
- Example:
```chord
  a thing, singular, wearable on the head
```
- Guide: `world/kinds-traits-and-settings`
- State: changed: 2026-11-08 "Trait words"

### L46 — Food and drink
- An author can: make a thing that can be eaten or drunk (`edible`, `drinkable`), and say how many servings it has.
- Source: 2026-07-17 "G1 — "; 2026-11-05 "servings <n>"
- Form: `composition`, `servings-line`
- Example:
```chord
  a thing, singular of loaves, edible
  servings 3
```
- Guide: `world/kinds-traits-and-settings`
- State: changed: 2026-11-05 "servings <n>"

### L47 — Things to read
- An author can: give a thing words that READ prints.
- Source: design §3.1; `packages/chord/src/catalog.ts`
- Form: `composition`, `setting`
- Example:
```chord
  a thing, singular, readable with text "UPPS COURIER FLIGHT MANUAL, REV. 9"
```
- Guide: `world/kinds-traits-and-settings`
- State: in force

### L48 — Things to get into and climb
- An author can: make a thing the player can enter or climb (`enterable`, `climbable`).
- Source: 2026-07-14 "F1 — "; 2026-07-14 "F2 — "
- Form: `composition`
- Example:
```chord
  a container, singular, enterable
```
- Guide: `world/kinds-traits-and-settings`
- State: in force

### L49 — Hidden things and hiding places
- An author can: hide a thing until the player searches (`concealed`), and make a place where someone can hide (`hiding-spot`).
- Source: 2026-07-17 "G2 — "; 2026-07-17 "G3 — "
- Form: `composition`, `setting`
- Example:
```chord
  a thing, singular, scenery, hiding-spot with position behind
```
- Guide: `world/kinds-traits-and-settings`
- State: in force

### L50 — Things to cut, dig and burn
- An author can: make a thing that can be cut, dug or burned (`cuttable`, `diggable`, `flammable`), with the tool it takes, and write what happens.
- Source: ADR-230; 2026-10-14 "flammable"
- Form: `composition`, `setting`
- Example:
```chord
  a thing, singular, cuttable with the rusty knife
```
- Guide: `world/kinds-traits-and-settings`
- State: in force

### L51 — Dials
- An author can: make a thing whose states the player can set by name.
- Source: 2026-10-14 "settable"
- Form: `composition`, `clause-form`
- Example:
```chord
  a thing, singular, scenery, settable
  in the Cockpit
  states, reversible: ceres, titan, kepler
```
- Guide: `world/kinds-traits-and-settings`
- State: in force

### L52 — Things for sale
- An author can: give a thing a price in a counter the player's character carries.
- Source: 2026-10-14 "costs <n>"
- Form: `composition`
- Example:
```chord
  a thing, singular, costs 3 credits
```
- Guide: `world/kinds-traits-and-settings`
- State: in force

### L53 — Things fixed to others
- An author can: fix a thing to another, and say whether it can be pulled free.
- Source: 2026-10-14 "attached to"; 2026-10-14 "Tying is"
- Form: `composition`
- Example:
```chord
  a thing, singular, attached to the sorting machine, detachable
```
- Guide: `world/kinds-traits-and-settings`
- State: in force

### L54 — Things that break
- An author can: make a thing that breaks when attacked, or when dropped or thrown.
- Source: 2026-10-14 "breakable, fragile"
- Form: `composition`
- Example:
```chord
  a container, singular, transparent, breakable, fragile
```
- Guide: `world/kinds-traits-and-settings`
- State: in force

### L55 — Lamps
- An author can: make a light that can be lit, put out or run from a power cell.
- Source: 2026-10-15 "Lamps"
- Form: `composition`, `STATE-INIT`
- Example:
```chord
  a container, singular, light-source, switchable, powered by the power cell
```
- Guide: `world/kinds-traits-and-settings`
- State: in force

### L56 — Things that smell or sound
- An author can: make a thing whose smell or noise gets out of a closed container (`smelly`, `loud`).
- Source: 2026-11-08 "Trait words"
- Form: `composition`
- Example:
```chord
create the ripe cheese
  a thing, singular, edible, smelly
```
- Guide: none
- State: in force

### L57 — People who see in the dark
- An author can: let one person see in a dark room.
- Source: 2026-10-15 "night-vision"
- Form: `composition`
- Example:
```chord
  a person, listener, night-vision
```
- Guide: `world/kinds-traits-and-settings`
- State: in force

### L58 — Fighting
- An author can: give people health and skill (`combatant`) and weapons damage (`weapon`), and have attacks resolved from them.
- Source: 2026-07-18 "Combat vocabulary"
- Form: `composition`, `setting`
- Example:
```chord
  a person, combatant with health 20 and skill 40
```
- Guide: `vocabulary/use`
- State: in force

### L59 — Guards, wanderers and followers
- An author can: give a person a standing way of behaving, with one word (`guard`, `passive`, `wanderer`, `follower`, `patrol`) and its settings.
- Source: 2026-07-18 "CORE NPC"
- Form: `composition`, `setting`
- Example:
```chord
  a person, proper, follower with immediate true
```
- Guide: `world/kinds-traits-and-settings`
- State: in force

## Rooms, exits and regions

### L60 — Exits
- An author can: say which room lies in which direction; the way back is made for you.
- Source: design §3.1; 2026-10-09 "A create head"; 2026-10-09 "A room has one exit"
- Form: `exit`, `exit-marks`
- Example:
```chord
  west to the Cloakroom
```
- Guide: `world/exits-and-blocked-exits`
- State: changed: 2026-10-09 "A create head"; 2026-10-09 "A room has one exit"

### L61 — In and out as directions
- An author can: write an exit that IN or OUT takes.
- Source: 2026-10-13 "in and out"
- Form: `DIRECTION`
- Example:
```chord
  out to the Landing Pad
```
- Guide: `world/exits-and-blocked-exits`
- State: in force

### L62 — One-way exits
- An author can: write an exit with no way back.
- Source: 2026-09-03 ", one-way exits"
- Form: `exit-marks`
- Example:
```chord
  southwest to the Fruit Stall, one-way
```
- Guide: `world/exits-and-blocked-exits`
- State: in force

### L63 — All of a room's exits on one line
- An author can: list a room's exits on one line.
- Source: 2026-10-09 "A room's exits on one"
- Form: `exits-line`
- Example:
```chord
  exits, one-way: northeast to the Tunnel 22, southeast to the Tunnel 21, up to the Mine 25
```
- Guide: `world/exits-and-blocked-exits`
- State: in force

### L64 — Blocked exits
- An author can: refuse an exit with a phrase, always or while a condition holds.
- Source: design §3.1; 2026-07-10 "Conditional blocked exits"
- Form: `create-line`
- Example:
```chord
  east is blocked while the player has the basket: too-wide
```
- Guide: `world/exits-and-blocked-exits`
- State: changed: 2026-07-10 "Conditional blocked exits"

### L65 — Exits that come and go
- An author can: have an exit exist only while a condition holds.
- Source: 2026-10-19 "Passages, hidden"
- Form: `create-line`
- Example:
```chord
  east to the Crypt while the bookcase is swung
```
- Guide: `world/exits-and-blocked-exits`
- State: in force

### L66 — Deadly exits and rooms
- An author can: kill the player for going one way, or for doing anything in a room.
- Source: no log row; ADR-227; 2026-10-19 "Passages, hidden" put the exit line in the grammar file. The room's own line, `deadly: <phrase>`, is not in it
- Form: `create-line`
- Example:
```chord
  south is deadly: falls-death
```
- Guide: `flow/death`
- State: in force

### L67 — Exits named by a command
- An author can: make an exit the player takes by typing its own words, such as "follow the cables".
- Source: 2026-10-19 "Passages, hidden"; 2026-10-22 "The passage block"
- Form: `passage-block`, `passage-pattern`, `passage-elem`, `passage-line`
- Example:
```chord
  passage to the Sorting Room
    grammar
      follow the cables
      crawl along the cables
    while the Cable Trench is not dark
  end passage
```
- Guide: `world/exits-and-blocked-exits`
- State: changed: 2026-10-22 "The passage block"

### L68 — The one-line passage
- An author can: write an exit named by a command on one line.
- Source: 2026-10-19 "Passages, hidden"
- Form: none
- Example:
```chord
  passage follow the cables to the Sorting Room
```
- Guide: none
- State: removed: 2026-10-22 "The passage block". Use L67.

### L69 — Doors
- An author can: put a door in an exit, so that it is seen and used from both rooms.
- Source: 2026-07-18 "R2 — through"; ADR-238
- Form: `exit`, `KIND-NOUN`
- Example:
```chord
  down to the Cellar through the cellar door
```
- Guide: `world/doors`
- State: in force

### L70 — Things pushed from room to room
- An author can: say which ways a heavy thing can be pushed, on the way or on the thing.
- Source: 2026-10-19 "Passages, hidden"; 2026-10-20 "The thing's own ways"
- Form: `admits-line`, `admits-list`, `admits-word`, `pushing-block`
- Example:
```chord
  pushing
    between the Sorting Room and the Loading Dock
  end pushing
```
- Guide: `world/exits-and-blocked-exits`
- State: in force

### L71 — Regions
- An author can: group rooms under one name, each room saying which region it is in.
- Source: 2026-07-18 "R1 — region"; 2026-10-09 "A room joins"
- Form: `KIND-NOUN`, `placement`
- Example:
```chord
create the Maze 64
  a room
  in the Maze
```
- Guide: `world/regions`
- State: changed: 2026-10-09 "A room joins"

### L72 — Listing a region's rooms, and regions inside regions
- An author can: name a region's rooms in the region, and put one region in another.
- Source: 2026-07-18 "R2 — containing"
- Form: none
- Example:
```chord
  containing the Mines, the Round Room
```
- Guide: none
- State: removed: 2026-10-09 "REMOVAL — containing". Use L71. Regions inside regions have no replacement.

### L73 — Entering and leaving a region
- An author can: react when the player crosses into or out of a region.
- Source: 2026-07-18 "R3 — crossing"
- Form: `on-clause`
- Example:
```chord
  after the player leaving
    phrase open-sky-relief
  end after
```
- Guide: `world/regions`
- State: in force

### L74 — Many rooms alike
- An author can: make a run of numbered rooms that share one description.
- Source: 2026-10-09 "A region declares"
- Form: `room-group`, `group-line`, `stem`
- Example:
```chord
  rooms Maze 61 to 71
    room name:
      Maze

    You are in a maze of twisty little passages, all alike.
```
- Guide: `world/regions`
- State: changed: 2026-11-28 "The create line"

### L75 — A table of exits
- An author can: write the exits of a region's rooms in one table.
- Source: 2026-10-09 "A region's exit table"
- Form: `exit-table`, `exit-row`
- Example:
```chord
  exits, one-way
    the Maze 61: east to the Maze 62, west to the Maze 63
```
- Guide: `world/regions`
- State: in force

### L76 — Landing in a region
- An author can: say which room someone reaches when sent to a region.
- Source: no log row; ADR-325
- Form: `landing-line`, `LANDING-STRATEGY`
- Example:
```chord
  landing, cycling: the East Gate, the Hat Stall
```
- Guide: `world/regions`
- State: in force

### L77 — A room's heading
- An author can: print a heading that differs from the room's name, or changes with a condition.
- Source: no log row; `packages/chord/chord.ebnf`, room-name-block
- Form: `room-name-block`
- Example:
```chord
    room name:
      Maze
```
- Guide: `world/regions`
- State: in force

### L78 — A different description on the first visit
- An author can: write what a room says the first time and what it says after.
- Source: 2026-07-12 "Z1 — "
- Form: `create-line`
- Example:
```chord
  first time
    Your family piles out of the car.

  You stand before the wrought-iron gates.
```
- Guide: `world/the-first-visit-description`
- State: in force

### L79 — Dark rooms
- An author can: make a room dark, always or while a condition holds.
- Source: design §2.5; 2026-10-15 "dark is reserved"
- Form: `composition`
- Example:
```chord
  a room, dark
```
- Guide: `world/kinds-traits-and-settings`
- State: changed: 2026-10-15 "dark is reserved"

## Vehicles, open ground and sailing

### L80 — Vehicles
- An author can: make something that carries the player, and say how it moves, what drives it and where it stops.
- Source: 2026-10-18 "The vehicle kind"
- Form: `vehicle-line`, `KIND-NOUN`
- Example:
```chord
create the bucket
  a vehicle, singular
  in the Well Bottom
  movement: line
  carries: in
  drive: state
  stops: the Well Bottom, the Top of the Well
  direction: both
```
- Guide: `world/vehicles`
- State: changed: 2026-10-22 "The passage block" made a flight's trip time `pace:`

### L81 — A vehicle placed by the state of things
- An author can: have a vehicle stand at one stop or another by a condition.
- Source: 2026-10-18 "The vehicle kind"
- Form: `position-block`
- Example:
```chord
  position
    when the bucket holds the water: the Top of the Well
    otherwise: the Well Bottom
  end position
```
- Guide: `world/vehicles`
- State: in force

### L82 — Starting, stopping and sending a vehicle
- An author can: start a vehicle in a direction, stop it, or send it to a place.
- Source: 2026-10-18 "The vehicle kind"; 2026-10-19 "start <vehicle>"
- Form: `statement`, `timer-verb`
- Example:
```chord
    start the Marigold heading north
```
- Guide: `world/vehicles`
- State: changed: 2026-10-19 "start <vehicle>"

### L83 — Asking where a vehicle is
- An author can: test whether a vehicle is moving, where it stands and which way it is going.
- Source: 2026-10-18 "The vehicle kind"
- Form: `predicate`, `step-anchor`
- Example:
```chord
    refuse when the ferry is under way: already-crossing
```
- Guide: `world/vehicles`
- State: in force

### L84 — Vehicles with rooms inside, and rooms that admit vehicles
- An author can: give a vehicle rooms of its own and a way aboard, and say which rooms a driven vehicle may enter.
- Source: 2026-10-18 "The vehicle kind"
- Form: `vehicle-line`, `admits-line`
- Example:
```chord
  boarded through: the Waist
```
- Guide: `world/vehicles`
- State: in force

### L85 — Open ground on a grid
- An author can: make a wide place with coordinates and landmarks, crossed by a vehicle a step at a time.
- Source: 2026-10-18 "use expanses"
- Form: `expanse-line`, `landmarks-block`, `placement`
- Example:
```chord
create the Sargasso
  an expanse
  size: 40 by 40

  landmarks
    Port Royal: 3, 4
    the Reef: 12, 30
  end landmarks
```
- Guide: `world/expanses`
- State: in force

### L86 — Seeing from a distance
- An author can: say how far one can see and what a place looks like from far away, and ask how near it is.
- Source: 2026-10-18 "use expanses"
- Form: `sight-line`, `seen-from-afar-line`, `predicate`
- Example:
```chord
  seen from afar: a smudge of smoke over a low green shore
  sight: 20
```
- Guide: `world/expanses`
- State: in force

### L87 — Sailing
- An author can: give an expanse a wind and a ship its sails, and say how fast it goes at each angle to the wind.
- Source: 2026-10-19 "use sailing"
- Form: `sailing-block`, `sailing-cells`, `sailing-pace`, `vehicle-line`, `expanse-line`
- Example:
```chord
  sailing
    0 to 44 degrees: furled stopped, reefed stopped, full stopped
    45 to 74 degrees: furled stopped, reefed 6 turns, full 4 turns
    75 to 119 degrees: furled stopped, reefed 3 turns, full 2 turns
    120 to 180 degrees: furled 6 turns, reefed 2 turns, full 1 turn
    calm: stopped
  end sailing
```
- Guide: `world/sailing`
- State: in force

## Reactions and what they do

### L88 — Answering a command
- An author can: answer a player's command on a thing, before the usual action, and refuse it or speak in its place.
- Source: design §2.2; 2026-07-11 "D3 — "; 2026-08-26 "Actor-explicit"
- Form: `on-clause`, `clause-form`, `head`
- Example:
```chord
  on the player taking
    refuse sword-not-for-you
  end on
```
- Guide: `behavior/on-and-after`
- State: changed: 2026-07-11 "D3 — "; 2026-08-26 "Actor-explicit"; 2026-11-11 "A story action runs"

### L89 — Reacting to what was done
- An author can: react once an action has happened, adding to what it printed.
- Source: design §3.1; 2026-07-11 "D3 — "
- Form: `on-clause`, `clause-form`
- Example:
```chord
  after the player taking
    award fed
  end after
```
- Guide: `behavior/on-and-after`
- State: changed: 2026-07-11 "D3 — "; 2026-08-26 "Actor-explicit"

### L90 — Clause heads that say "it", and "it" for the owner
- An author can: write `on taking it`, and call the block's own thing "it" in its body.
- Source: design §2.2; 2026-07-12 "Phase C ownership"
- Form: none
- Example:
```chord
  on reading it
    change it to open
  end on
```
- Guide: none
- State: removed: 2026-08-26 "Actor-explicit". Use L88. In a trait and in a named condition "it" stays (L91).

### L91 — "It" in a trait and in a named condition
- An author can: speak of whatever thing carries the trait, or is being tested, which has no name to write.
- Source: design §2.2; 2026-08-26 "Actor-explicit"
- Form: `define-trait`, `define-condition`, `value-expr`
- Example:
```chord
define condition gathered-tomato: it is a tomato and it is in the harvest basket
```
- Guide: `vocabulary/define-trait`
- State: in force

### L92 — Saying who acts
- An author can: react to another person's act, or to the owner's own.
- Source: 2026-08-26 "Actor-explicit"
- Form: `actor`, `head`
- Example:
```chord
  after the guards taking
    phrase they-take
  end after
```
- Guide: `behavior/on-and-after`
- State: in force

### L93 — Several acts in one clause
- An author can: write one answer for a list of acts.
- Source: 2026-10-13 "A clause head lists"
- Form: `head`, `gerund`
- Example:
```chord
  on the player taking, touching, pushing
    refuse view-too-far
  end on
```
- Guide: `behavior/on-and-after`
- State: in force

### L94 — The other thing in the command
- An author can: answer a command only when it also names a certain second thing.
- Source: 2026-10-14 "A clause head may name"; 2026-10-15 "Two tails"
- Form: `counterpart`
- Example:
```chord
  on the player throwing the dead letter
    move the dead letter to the returns bin
    phrase letter-returned
  end on
```
- Guide: `behavior/on-and-after`
- State: changed: 2026-10-15 "Two tails"

### L95 — Answering in another role
- An author can: have a thing's trait answer when it is the actor or the tool of a command, not its object.
- Source: design §2.2
- Form: `clause-form`
- Example:
```chord
  on the player taking anything as the taker
    refuse when the taker holds the flimsy basket: hands-full
  end on
```
- Guide: `behavior/what-a-clause-can-bind`
- State: in force

### L96 — Something every turn
- An author can: run a body every turn, on a thing, on a person or on the whole story.
- Source: design §3.3; 2026-07-11 "D11 — "; 2026-07-18 "R4 — "
- Form: `on-clause`, `clause-form`, `story-on-clause`
- Example:
```chord
  on every turn while one chance in 6
    phrase night-wind
  end on
```
- Guide: `behavior/on-and-after`
- State: changed: 2026-08-26 "D11's firing gate"; 2026-07-18 "R4 — "

### L97 — A condition on a clause
- An author can: have a clause run only while a condition holds.
- Source: design §2.7
- Form: `on-clause`
- Example:
```chord
  on the player saying_yes while the pad master is unconvinced
    phrase quint-takes-yes-as-the-card
  end on
```
- Guide: `behavior/while-once-before-after`
- State: in force

### L98 — Once only
- An author can: have a clause run one time in the whole game.
- Source: 2026-07-11 "D5 — "
- Form: `clause-modifier`
- Example:
```chord
  on every turn while after-hours, once
    phrase departs
  end on
```
- Guide: `behavior/while-once-before-after`
- State: in force

### L99 — Order between traits
- An author can: say that one trait's clause runs before or after another's on the same act.
- Source: design §2.2
- Form: `clause-modifier`
- Example:
```chord
  on the player opening, before openable
    refuse when the player holds the flimsy basket: hands-full
  end on
```
- Guide: `behavior/while-once-before-after`
- State: in force

### L100 — Rules that belong to nothing
- An author can: write `when`, `once` and `every N turns` rules at the top of the file.
- Source: design §2; 2026-07-11 "Given 9"
- Form: none
- Example:
```chord
when the player takes the lamp
  win
end when
```
- Guide: none
- State: removed: 2026-07-11 "Ownership-package removals". Use L89, L98, L96 and L138.

### L101 — Refusing
- An author can: stop a command with a phrase.
- Source: design §2.4; 2026-07-12 "D6 extension"
- Form: `statement`
- Example:
```chord
    refuse when the taker holds the flimsy basket: hands-full
```
- Guide: `behavior/refusals`
- State: changed: 2026-07-12 "D6 extension"

### L102 — Requirements
- An author can: say what must be so for a command to go on, and what is said when it is not.
- Source: 2026-07-11 "D6 — "
- Form: `must-line`, `must-subject`, `infinitive`
- Example:
```chord
    the player must have its food: no-food
```
- Guide: `behavior/requirements`
- State: changed: 2026-07-12 "Each package"

### L103 — If and else
- An author can: branch on a condition with `if`, `else` and `end if`.
- Source: design §2.4
- Form: none
- Example:
```chord
    if the door is locked-fast
      phrase clunk
    end if
```
- Guide: none
- State: removed: 2026-07-11 "Ownership-package removals". Use L102, L104 and L105.

### L104 — A condition on one statement
- An author can: do one thing only when a condition holds.
- Source: 2026-07-11 "D7 — "
- Form: `stmt-when`
- Example:
```chord
    award farewell when the player can see it
```
- Guide: `behavior/the-when-suffix`
- State: in force

### L105 — Choosing by a state
- An author can: run one of several bodies by the state a thing is in.
- Source: design §2.4; 2026-09-06 "Phase 4 of"
- Form: `select-on`
- Example:
```chord
    select on the gaudy chandelier
      when raised
        change the gaudy chandelier to lowered
      when lowered
        change the gaudy chandelier to raised
    end select
```
- Guide: `flow/select-on-a-value`
- State: changed: 2026-09-06 "Phase 4 of"

### L106 — Choosing by turn or by chance
- An author can: run a different body each time, in order or at random.
- Source: design §2.5; 2026-07-12 "Z5 — "
- Form: `select-strategy`, `STRATEGY`
- Example:
```chord
    select cycling
      phrase chime-bright
    or
      phrase chime-lower
    end select
```
- Guide: `flow/select-with-a-strategy`
- State: changed: 2026-07-12 "Z5 — "

### L107 — The first time, the second time
- An author can: do something on the first, second or later time a clause runs.
- Source: design §2.5
- Form: `ordinal-block`, `ORDINAL`
- Example:
```chord
    first time
      phrase knock-first
```
- Guide: `flow/ordinal-blocks`
- State: in force

### L108 — Doing something to each of a set
- An author can: run a body for every thing that fits a named condition.
- Source: design §2.4; 2026-07-12 "E3 — "
- Form: `each-block`
- Example:
```chord
    each frame-seedling
      move the match to the Nursery Bed
    end each
```
- Guide: `flow/each-blocks`
- State: changed: 2026-07-12 "E3 — "; 2026-07-12 "Each package"

### L109 — Moving a thing
- An author can: put a thing in another place, where its owner is, or out of sight.
- Source: design §2.4; ADR-325
- Form: `statement`, `place`
- Example:
```chord
    move the mail sack to the Loading Dock
```
- Guide: `behavior/the-statements`
- State: changed: ADR-325 added a thing's location and offstage

### L110 — A random room next door
- An author can: send someone through a random open exit.
- Source: 2026-08-25 "The adjacent-room"
- Form: `place`
- Example:
```chord
  move the player to a random adjacent room
```
- Guide: `behavior/the-statements`
- State: in force

### L111 — Taking a thing out of the game
- An author can: take a thing out of the game for good.
- Source: 2026-07-14 "Z6 — "
- Form: `statement`
- Example:
```chord
    remove the crumbs when the seagull is here
```
- Guide: `behavior/the-statements`
- State: in force

### L112 — Changing a state
- An author can: put a thing, a person or the story in another of its states, or open, lock, light or break a thing.
- Source: design §2.4; 2026-07-11 "D2 — "; `packages/chord/src/catalog.ts` for the platform's own states
- Form: `statement`
- Example:
```chord
    change the straw bale to loose
```
- Guide: `behavior/the-statements`
- State: changed: 2026-07-11 "D2 — "

### L113 — Setting a value
- An author can: give a data field or a number a value.
- Source: design §2.4
- Form: `statement`
- Example:
```chord
    set the pumpkin's tally to 3
```
- Guide: `behavior/the-statements`
- State: in force

### L114 — Dressing someone
- An author can: put a garment on a person or take it off, with nothing printed.
- Source: 2026-09-07 "make <actor> wear"
- Form: `statement`
- Example:
```chord
  make the player wear the woolen cap
```
- Guide: `behavior/the-statements`
- State: in force

### L115 — Playing someone else
- An author can: hand the player to another person during the game.
- Source: 2026-08-26 "The player is a role"
- Form: `statement`
- Example:
```chord
    change the player to Viola
```
- Guide: `world/the-player-role`
- State: in force

### L116 — Having a person act
- An author can: have a person carry out an ordinary action now, with everything that follows from it.
- Source: 2026-08-29 "The acting statement"
- Form: `statement`, `verb-words`
- Example:
```chord
      the guards take the sword
```
- Guide: `behavior/the-statements`
- State: changed: 2026-09-03 "Phase 6 of"; 2026-10-23 "An optional slot"

### L117 — Raising an event
- An author can: raise a named event, with values, for a channel or the page to read.
- Source: design §2.4; 2026-07-18 "Payloaded emit"
- Form: `statement`, `emit-field`, `emit-value`
- Example:
```chord
    emit pumpkin-measured
```
- Guide: `behavior/the-statements`
- State: changed: 2026-07-18 "Payloaded emit"

### L118 — Verbs the platform answers
- An author can: answer jumping, waving, kissing, saying yes, sleeping, tying, consulting, asking for a thing, lowering and buying, with no action to define.
- Source: 2026-07-17 "Shortlist platform"; 2026-09-07 "on the player sleeping"; 2026-10-13 "Six stock"; 2026-10-14 "Lowering and raising"; 2026-10-14 "ask <person> for"; 2026-10-14 "Tying is"; 2026-09-03 "Standard grammar"
- Form: `gerund`
- Example:
```chord
  on the player lowering, raising
    phrase ramp-is-the-robots
  end on
```
- Guide: `behavior/on-and-after`
- State: in force

### L119 — Reacting to a break
- An author can: react when a thing breaks, whatever broke it.
- Source: 2026-10-14 "after the player breaking"
- Form: `on-clause`
- Example:
```chord
  after the player breaking
    change the sample jar to spilled
    phrase jar-spills
  end after
```
- Guide: `world/kinds-traits-and-settings`
- State: in force

## Conditions

### L120 — Comparing
- An author can: test whether a thing is, or is not, in a state or equal to a value.
- Source: design §2.7; 2026-07-11 "D1 — "; 2026-11-10 "Every one-word"
- Form: `predicate`, `condition`
- Example:
```chord
  south is blocked while the staff gate is closed: staff-gate-blocked
```
- Guide: `behavior/conditions`
- State: changed: 2026-07-11 "D1 — "; 2026-11-10 "Every one-word"

### L121 — Asking where a thing is
- An author can: test whether a thing is in a place or a region, or here with the player.
- Source: design §2.7; 2026-07-12 "Z4 — "; 2026-08-30 "proper composes"
- Form: `predicate`
- Example:
```chord
  on every turn while the parrot is here
```
- Guide: `behavior/conditions`
- State: changed: 2026-07-12 "Z4 — "; 2026-08-30 "proper composes" for regions

### L122 — Asking who has what
- An author can: test whether someone holds, has or wears a thing.
- Source: design §2.7
- Form: `predicate`
- Example:
```chord
    phrase barrow-contents when the barrow holds the apple
```
- Guide: `behavior/conditions`
- State: in force

### L123 — How many things someone holds
- An author can: test how many things of a kind a holder has.
- Source: design §2.7
- Form: none
- Example:
```chord
    refuse when the taker holds max items or more items: container-full
```
- Guide: none
- State: removed: 2026-07-12 "E3 — ", which kept it out of the language. Nothing replaces it.

### L124 — Asking what someone can see or reach
- An author can: test whether a person can see or reach a thing, by light, walls and containers.
- Source: design §2.7; 2026-10-15 "night-vision"
- Form: `predicate`
- Example:
```chord
    phrase barrow-visible when the player can see the barrow
```
- Guide: `behavior/conditions`
- State: changed: 2026-10-15 "night-vision"

### L125 — And, or, not
- An author can: join conditions with and, or, not and brackets.
- Source: design §2.7
- Form: `condition`, `and-expr`, `unary`
- Example:
```chord
    phrase cat-glare when the cat is alert and not one chance in 4
```
- Guide: `behavior/conditions`
- State: in force

### L126 — Chance
- An author can: have something happen one time in so many.
- Source: design §2.7
- Form: `unary`
- Example:
```chord
  on every turn while one chance in 6
```
- Guide: `behavior/conditions`
- State: in force

### L127 — Conditions with a name
- An author can: name a condition once and use it anywhere, about the world or about any thing.
- Source: design §2.7; 2026-07-11 "Open conditions"
- Form: `define-condition`
- Example:
```chord
define condition frame-seedling: it is a seedling and it is in the cold frame
```
- Guide: `vocabulary/define-condition`
- State: changed: 2026-07-11 "Open conditions"

### L128 — Any and none
- An author can: test whether some thing, or no thing, fits a named condition.
- Source: design §2.7; 2026-07-12 "E1 — "; 2026-07-12 "E2 — "
- Form: `unary`, `infinitive`
- Example:
```chord
    phrase basket-empty when no gathered-tomato
```
- Guide: `behavior/conditions`
- State: changed: 2026-07-12 "E1 — "; 2026-07-12 "E2 — "; 2026-07-12 "Each package"

### L129 — Sets described where they are used
- An author can: pick things by a description written in the sentence, such as "any item where its body part is".
- Source: design §2.7
- Form: none
- Example:
```chord
    refuse when the actor wears any item where its body part is the item's body part: hands-full
```
- Guide: none
- State: removed: 2026-07-12 "E3 — ", which allows named conditions only. Use L127 and L128.

### L130 — Sums in a condition
- An author can: add and subtract values inside a condition.
- Source: design §2.7
- Form: none
- Example:
```chord
    refuse when the taker's total weight plus the item's weight is over max weight: too-heavy
```
- Guide: none
- State: removed: never built; ADR-264 gave counters in its place. Use L137.

### L131 — What belongs to a thing
- An author can: read a thing's own state, number, field or location.
- Source: design §2.7
- Form: `value-expr`
- Example:
```chord
define condition in-darkness: the player's location is dark
```
- Guide: `behavior/conditions`
- State: in force

## States, numbers and time

### L132 — States
- An author can: give a thing its states in order, the first being where it starts.
- Source: design §2.5; 2026-07-11 "D9 — "
- Form: `states-line`
- Example:
```chord
  states: intact, trampled, obliterated
```
- Guide: `world/states`
- State: changed: 2026-07-11 "D9 — "; 2026-07-11 "D4 — "

### L133 — States that go back
- An author can: let a thing return to an earlier state.
- Source: 2026-07-11 "D4 — "
- Form: `states-line`
- Example:
```chord
  states, reversible: hungry, content
```
- Guide: `world/states`
- State: in force

### L134 — States of the whole story
- An author can: give the story its phases, change them and test them.
- Source: 2026-07-11 "D2 — "; 2026-11-14 "A condition may say"
- Form: `states-line`, `unary`
- Example:
```chord
    lose night-falls when the story is not awake
```
- Guide: `world/the-story-header`
- State: changed: 2026-11-14 "A condition may say"

### L135 — States that come with a trait
- An author can: give every thing with a trait the same states.
- Source: 2026-07-11 "D8 — "
- Form: `define-trait`, `trait-line`, `states-line`
- Example:
```chord
define trait feedable
  states, reversible: hungry, content
```
- Guide: `vocabulary/define-trait`
- State: in force

### L136 — True and false flags
- An author can: keep a true or false value for the whole story, or in a trait's data.
- Source: design §2
- Form: none
- Example:
```chord
define flag after-hours starts false
```
- Guide: none
- State: removed: 2026-07-11 "define flag removed"; 2026-07-11 "Ownership-package removals". Use L134, L132 and L127.

### L137 — Counters
- An author can: keep a number for the story or for a thing, raise and lower it, and test it.
- Source: no log row; ADR-264
- Form: `define-counter`, `counter-line`, `counter-ref`, `compare-op`, `word-compare`, `statement`
- Example:
```chord
  counter credits starts 5
```
- Guide: `world/kinds-traits-and-settings`
- State: in force

### L138 — A timeline
- An author can: have things happen at a turn, so many turns later, or when something changes state.
- Source: design §2.5; 2026-07-11 "D10 — "; 2026-07-11 "D13 — "
- Form: `define-sequence`, `sequence-step`, `step-anchor`
- Example:
```chord
define sequence gathering storm
  at turn 2
    phrase storm-distant
  3 turns later
    phrase storm-near
end sequence
```
- Guide: `flow/sequences`
- State: changed: 2026-07-11 "D10 — "; 2026-07-11 "D13 — "

### L139 — Timers
- An author can: run a countdown whose turns have names, start and stop it, and react when it runs out.
- Source: no log row; ADR-325; 2026-09-06 "Phase 5 of"
- Form: `define-timer`, `timer-line`, `timer-clause`, `timer-verb`
- Example:
```chord
define timer waiting for the player
  pausing
  loitering
  interrupted one chance in 2
end timer
```
- Guide: `flow/timers`
- State: changed: 2026-09-06 "Phase 5 of"

### L140 — Reacting when someone moves
- An author can: react whenever a person or a thing goes from one place to another.
- Source: no log row; ADR-325; 2026-08-25 "The adjacent-room"
- Form: `move-clause`
- Example:
```chord
  when the player moves
    phrase footsteps-behind
  end when
```
- Guide: `behavior/the-statements`
- State: changed: 2026-08-25 "The adjacent-room"

### L141 — State machines
- An author can: describe a mechanism by its states and what moves it from one to the next.
- Source: 2026-07-18 "define machine"
- Form: `define-machine`, `machine-state`, `machine-when`, `machine-trigger`, `machine-on`
- Example:
```chord
define machine ferry
  role capstan is the capstan
  starts moored
  state moored
    when turning the capstan: casting-off
  state casting-off, terminal
end machine
```
- Guide: `flow/state-machines`
- State: changed: 2026-10-18 "State machines are core"

### L142 — Chapters
- An author can: divide the story into chapters with titles, each beginning at an event, and test which one it is.
- Source: 2026-08-29 "Chapters — "; 2026-08-29 "Chapters are readable"
- Form: `define-chapters`, `chapter-row`, `chapter-trigger`, `unary`
- Example:
```chord
define chapters
  market - Chapter I - Grubber's Market
    begins when the game starts
  commerce - Chapter II - Commerce Street
    begins when the player visits Commerce Street for the first time
end chapters
```
- Guide: `flow/chapters`
- State: in force

### L143 — Winning and losing
- An author can: end the story in victory or defeat, with a phrase.
- Source: design §2.4
- Form: `statement`
- Example:
```chord
    win garden-perfect
```
- Guide: `flow/endings`
- State: in force

### L144 — Killing the player
- An author can: kill the player with a phrase.
- Source: no log row; ADR-227; 2026-09-03 "Phase 3 of"
- Form: `statement`
- Example:
```chord
    kill the player bridge-death when the rope bridge is frayed
```
- Guide: `flow/death`
- State: changed: 2026-09-03 "Phase 3 of"

### L145 — Scores
- An author can: give points for what is done, each kept by the thing that earns them.
- Source: design §3.4; 2026-07-11 "D12 — "; ADR-261
- Form: `score-line`, `statement`
- Example:
```chord
create the damask rose aka damask
  a thing, singular, prunable
  score deadheaded worth 5
```
- Guide: `world/scores-live-on-owners`
- State: changed: 2026-07-11 "D12 — "; ADR-261 put scoring behind `use scoring`

### L146 — Scores that belong to nothing
- An author can: declare a score at the top of the file.
- Source: 2026-07-11 "D12 — "
- Form: none
- Example:
```chord
define score treasure worth 10
```
- Guide: none
- State: removed: 2026-07-11 "Ownership-package removals". Use L145.

### L147 — Ranks
- An author can: name the ranks a player reaches and what is said at each.
- Source: no log row; ADR-261; ADR-262
- Form: `use-scoring-line`, `rank-line`, `announce-suffix`
- Example:
```chord
  use scoring, announce all
    rank "Curious Visitor" at 0
    rank "Attentive Guest" at 40 says settled-in
```
- Guide: `flow/scoring`
- State: in force

### L148 — Hunger
- An author can: have the player grow hungry turn by turn, with a warning at each stage.
- Source: no log row; ADR-263; ADR-262
- Form: `use-hunger-line`, `hunger-grows-line`, `meter-rung-line`, `hunger-fatal-line`
- Example:
```chord
  use hunger, announce all
    grows 1 each turn
    peckish  at 30 says feeling-peckish
    fatal at 100
```
- Guide: `flow/hunger`
- State: in force

## Traits and actions

### L149 — The story's own traits
- An author can: define a behavior once and give it to any number of things.
- Source: design §2.2
- Form: `define-trait`, `trait-line`
- Example:
```chord
define trait prunable
  on the player pruning
    phrase pruned
  end on
end trait
```
- Guide: `vocabulary/define-trait`
- State: changed: 2026-07-11 "D8 — "; 2026-11-10 "A story trait classifies" reserved the platform's words

### L150 — Data on a trait
- An author can: have each thing with a trait carry its own values.
- Source: design §2.2
- Form: `trait-field`
- Example:
```chord
  data
    food: entity
    ration: optional number
    diet: one of hay, seed, fish
```
- Guide: `vocabulary/define-trait`
- State: changed: 2026-07-11 "Ownership-package removals" took the true-or-false field out

### L151 — The story's own actions
- An author can: define a new command, what it needs, what it says and what it does.
- Source: design §2.3
- Form: `define-action`, `action-line`
- Example:
```chord
define action composting
  grammar
    compost the stuff
  phrase composted
```
- Guide: `vocabulary/define-action`
- State: changed: 2026-10-19 "Passages, hidden" gave it a condition; 2026-11-10 "An action does not"; 2026-11-11 "A story action does"

### L152 — What the player types
- An author can: write a command as the player types it, with other words for the same thing and words that may be left out.
- Source: design §2.3; 2026-07-25 "Alternation"; 2026-07-25 "Optional pattern"; 2026-07-25 "D15 — "
- Form: `pattern`, `pattern-elem`, `plain-elem`, `pattern-line`
- Example:
```chord
  grammar
    peer in or into the target
    peer [closely] at the target
```
- Guide: `vocabulary/define-action`
- State: changed: 2026-07-25 "D15 — "; 2026-10-22 "The passage block"; 2026-10-23 "An optional slot"; 2026-10-23 "A slot name keeps"

### L153 — Slots in brackets or with a colon
- An author can: mark a slot in a command as `(something)` or `:animal`.
- Source: design §3.1
- Form: none
- Example:
```chord
    pet (something)
```
- Guide: none
- State: removed: 2026-07-25 "D15 — ". Use L152.

### L154 — A command over many things
- An author can: have one command act on each of a set, as in `take all`.
- Source: design §2.3
- Form: none
- Example:
```chord
    take all            → each reachable item not already held
```
- Guide: none
- State: removed: 2026-10-23 "→ cardinality". Nothing replaces it.

### L155 — What a slot takes
- An author can: say that a slot is a tool, a topic or the rest of the line.
- Source: 2026-07-25 "Greedy slot"; 2026-07-25 "Typed slots"
- Form: `action-line`
- Example:
```chord
  the tool is an instrument
```
- Guide: `vocabulary/define-action`
- State: in force

### L156 — What a slot can reach
- An author can: say that a thing in a command must be in reach, in sight, held or remembered.
- Source: design §2.3; 2026-12-29 "What a person"
- Form: `action-line`
- Example:
```chord
  the animal must be reachable
```
- Guide: `vocabulary/define-action`
- State: changed: 2026-12-29 "What a person" added `remembered`

### L157 — What one wording means
- An author can: attach a fixed meaning to one wording of a command.
- Source: 2026-07-25 "Semantic defaults"
- Form: `pattern-line`
- Example:
```chord
    lurk under the target
      means position under
```
- Guide: `vocabulary/define-action`
- State: in force

### L158 — Directions of the author's own
- An author can: give an action its own set of directions, such as port and starboard.
- Source: 2026-07-25 "Direction map"
- Form: `action-line`
- Example:
```chord
  directions
    port or p
    starboard or sb
```
- Guide: `vocabulary/define-action`
- State: in force

### L159 — When an action does not apply
- An author can: say what is printed when a command names nothing, or names a thing that does not answer it.
- Source: design §2.3
- Form: `action-line`
- Example:
```chord
  refuse without animal: pet-what
  otherwise refuse cant-pet
```
- Guide: `vocabulary/define-action`
- State: in force

### L160 — An action that takes a topic
- An author can: answer a command by the subject the player names.
- Source: 2026-10-24 "A define action answers"
- Form: `action-line`, `topic-row`
- Example:
```chord
  about "rain", "the crops":
    award faith, once
    phrase prayed
```
- Guide: `vocabulary/define-action`
- State: in force

### L161 — New words for an action
- An author can: map a new verb onto a pattern.
- Source: design §3.1
- Form: none
- Example:
```chord
define verb hang or hook means put the something on the something
```
- Guide: none
- State: removed: 2026-07-26 "define verb REMOVED". Use L162.

### L162 — New wordings for the platform's actions
- An author can: add wordings to an action the platform already has.
- Source: 2026-07-26 "Author alteration"
- Form: `extend-action`
- Example:
```chord
extend action taking
  grammar
    snag the item
```
- Guide: `vocabulary/extend-action`
- State: in force

### L163 — Taking wordings away
- An author can: stop the platform's action answering a wording.
- Source: 2026-07-26 "Author alteration"
- Form: `remove-from-action`
- Example:
```chord
remove from action taking
  get the item
```
- Guide: `vocabulary/remove-from-action`
- State: changed: 2026-10-23 "An optional slot"

### L164 — Reaching into TypeScript
- An author can: bind a text, an action, a behavior or an event chain to code outside the story.
- Source: design §5.6
- Form: none
- Example:
```chord
define text garbled from "./extras.ts"
```
- Guide: none
- State: removed: 2026-07-18 "REMOVAL — define behavior"; 2026-10-09 "REMOVAL — the three". Use L165, L151 and L149. Event chains have no replacement.

## Words

### L165 — Phrases
- An author can: name a piece of text and say it from anywhere.
- Source: design §2.6; 2026-07-10 "Prose block is the only"
- Form: `define-phrase`, `variant`, `statement`
- Example:
```chord
define phrase shelter-note
  Anywhere with a roof suddenly seems like a very good idea.
end phrase
```
- Guide: `vocabulary/define-phrase`
- State: changed: 2026-07-10 "Prose block is the only"

### L166 — Text in quotation marks
- An author can: write a phrase's text in quotes on the same line as its name.
- Source: design §2.2
- Form: none
- Example:
```chord
    already-fed: "{capitalize the animal} {verb:has animal} had quite enough already."
```
- Guide: none
- State: removed: 2026-07-10 "Prose block is the only". Use L165.

### L167 — Many phrases in one block
- An author can: list phrases by name in one block.
- Source: design §2.6
- Form: `define-phrases`, `phrase-entry`
- Example:
```chord
define phrases en-US
  rack-front:
    The front of every card is the same beaming flamingo.
```
- Guide: `vocabulary/define-phrases`
- State: in force

### L168 — Text where it is spoken
- An author can: write a phrase's text under the statement that says it.
- Source: design §2.6
- Form: `statement`, `inline-prose`
- Example:
```chord
    phrase apiary-hum
      The hum reaches you before the gate has even closed.
```
- Guide: `behavior/the-statements`
- State: in force

### L169 — Text that varies
- An author can: give a phrase several texts and say how the next is chosen.
- Source: design §2.6; 2026-07-12 "Z5 — "; 2026-12-16 "A variant of a phrase"
- Form: `define-phrase`, `STRATEGY`
- Example:
```chord
define phrase cat-notice, stopping
  The cat opens one eye.
or
  nothing
end phrase
```
- Guide: `vocabulary/define-phrase`
- State: changed: 2026-07-12 "Z5 — "; 2026-12-16 "A variant of a phrase"

### L170 — The words "ordered" and "once" for a phrase
- An author can: choose a phrase's texts with `ordered` or `once`.
- Source: design §2.6
- Form: none
- Example:
```chord
define phrase hint, ordered
```
- Guide: none
- State: removed: 2026-07-12 "Z5 — ". Use L169.

### L171 — A phrase that speaks only sometimes
- An author can: give a phrase a condition, and silence when it does not hold.
- Source: 2026-07-12 "Z2 — "
- Form: `define-phrase`
- Example:
```chord
define phrase keeper-note, cycling while the zookeeper is here
```
- Guide: `vocabulary/define-phrase`
- State: in force

### L172 — Words filled in as the text is printed
- An author can: put a thing's name, a verb that agrees, a pronoun or another phrase into a text.
- Source: design §2.6; 2026-09-03 "Phase 3 of"
- Form: `MARKER`
- Example:
```chord
      {capitalize the animal} really is not the sort of thing you can pet.
```
- Guide: `world/prose-paragraphs-and-markers`
- State: changed: 2026-09-03 "Phase 3 of" added `{bare …}`; 2026-12-16 "A variant of a phrase"

### L173 — Passing a value to a phrase
- An author can: fill a marker with a thing or a number when the phrase is said.
- Source: design §2.7; 2026-09-03 "Phase 3 of"
- Form: `param`
- Example:
```chord
    phrase tape-reading with girth = the pumpkin's tally
```
- Guide: `behavior/the-statements`
- State: changed: 2026-09-03 "Phase 3 of"

### L174 — Changing part of a description
- An author can: put a varying phrase inside a description, with the commas added for you.
- Source: 2026-07-12 "Z2 — "; 2026-09-06 "Phase 5 of"
- Form: `MARKER`, `define-phrase`
- Example:
```chord
  {lantern-night}The lampposts {lantern-tail}.
```
- Guide: `world/prose-paragraphs-and-markers`
- State: changed: 2026-09-06 "Phase 5 of"; 2026-12-16 "A variant of a phrase"

### L175 — Line breaks and paragraphs
- An author can: break a line, or start a paragraph with a blank line.
- Source: 2026-07-10 "{br} built-in"; 2026-07-10 "Blank line inside"
- Form: `prose-paragraph`, `MARKER`
- Example:
```chord
  Here lies the grue.{br}It could not see in daylight.
```
- Guide: `world/prose-paragraphs-and-markers`
- State: in force

### L176 — Styled words
- An author can: set words in italics, bold, a colour or the centre of the page.
- Source: 2026-12-16 "Chord prose reads"
- Form: `prose-line`
- Example:
```chord
  The shed smells of [em:creosote] and old twine.
```
- Guide: `world/brackets-in-prose`
- State: in force

### L177 — Styles of the author's own
- An author can: register names for styles the story's own page defines.
- Source: 2026-12-16 "define browser classes"
- Form: `define-browser-classes`
- Example:
```chord
define browser classes
  gilt
  chalk-hand
end classes
```
- Guide: `vocabulary/define-browser-classes`
- State: in force

### L178 — Text kept exactly as typed
- An author can: print a text with its spaces and lines as written.
- Source: 2026-07-10 "verbatim phrase modifier"
- Form: `define-phrase`
- Example:
```chord
define phrase plaque-text, verbatim
```
- Guide: `vocabulary/define-phrase`
- State: in force

### L179 — A thing's own words
- An author can: have one thing say a phrase its own way.
- Source: design §3.4
- Form: `phrase-override`
- Example:
```chord
  phrase robin-watched, cycling:
    The robin cocks its head at you, entirely unimpressed.
  or
    The robin hops once, then pretends you are not there.
```
- Guide: `world/per-entity-phrase-overrides`
- State: in force

### L180 — Coming, going and being there
- An author can: write what is said when a person is present, arrives, leaves or vanishes.
- Source: 2026-07-12 "Z3 — "
- Form: `phrase-override`
- Example:
```chord
  phrase present:
    Sam the zookeeper is here, jingling a ring of keys.
```
- Guide: `world/per-entity-phrase-overrides`
- State: in force

### L181 — Details that come and go
- An author can: add a line to a thing's description while a condition holds.
- Source: 2026-07-12 "Z3b — "
- Form: `phrase-override`
- Example:
```chord
  phrase detail while the garden robin is hopping:
    It hops from perch to perch as you watch.
```
- Guide: `world/per-entity-phrase-overrides`
- State: in force

### L182 — Changing what the platform says
- An author can: replace one of the platform's own messages.
- Source: no log row; ADR-255
- Form: `override-message`, `override-messages`, `ALIAS`
- Example:
```chord
override message taking-fixed-in-place
  It will not budge, and neither will anything else bolted to this place.
end override
```
- Guide: `vocabulary/define-phrases`
- State: in force

### L183 — Phrasebooks
- An author can: keep whole sets of phrases and switch between them by a condition.
- Source: 2026-07-21 "Phrasebooks"
- Form: `define-phrasebook`, `phrasebook-entry`, `use-phrasebook-line`
- Example:
```chord
define phrasebook midnight-book while midnight
  vane-quiet:
    The vane keeps its own counsel.
end phrasebook
```
- Guide: `vocabulary/define-phrasebook`
- State: changed: 2026-07-21 "Generalized import"

### L184 — Naming the speaker of a phrase
- An author can: say who speaks a phrase, with `from`.
- Source: design §2.6
- Form: none
- Example:
```chord
    phrase zoo-greeting from the zookeeper
```
- Guide: none
- State: removed: never built; ADR-203 names the speaker on the platform's side. Nothing in Chord replaces it.

## Talking

### L185 — Topics
- An author can: write what a person says when asked or told about a subject.
- Source: 2026-07-18 "define topics for"
- Form: `define-topics`, `topic-row`, `topic-key`
- Example:
```chord
define topics for tobias
  about the silver locket: phrase tobias-locket-reply
  about "the folly", "the fire":
    phrase tobias-folly-reply
end topics
```
- Guide: `behavior/topic-tables`
- State: changed: 2026-10-14 "A readable thing"

### L186 — Books to look things up in
- An author can: write what a book says about each subject.
- Source: 2026-10-14 "A readable thing"
- Form: `define-topics`
- Example:
```chord
define topics for the flight manual
  about "the fold", "the fold drive": phrase manual-fold
end topics
```
- Guide: `behavior/topic-tables`
- State: in force

### L187 — Asking a person for a thing
- An author can: answer "ask Quint for the token".
- Source: 2026-10-14 "ask <person> for"
- Form: `on-clause`, `counterpart`
- Example:
```chord
  on the player asking_for the tram token
    move the tram token to the player
    phrase quint-hands-token
  end on
```
- Guide: `behavior/on-and-after`
- State: in force

### L188 — Greetings
- An author can: write how a person greets, by how long it has been, and what they say when asked again or left.
- Source: no log row; ADR-320
- Form: `define-greetings`, `greeting-row`, `greeting-head`, `absence-words`, `repetition-words`
- Example:
```chord
define greetings for Will Kemp
  first time:
    phrase kemp-sizes-you-up
  on return, again so soon:
    phrase kemp-twice-in-an-hour
end greetings
```
- Guide: `characters-and-conversation/greetings`
- State: in force

### L189 — A question that waits for its answer
- An author can: have a person ask something, and answer each reply, silence among them.
- Source: no log row; ADR-320
- Form: `define-exchange`, `exchange-row`, `exchange-head`, `strength-word`, `statement`
- Example:
```chord
define exchange the-offer for Will Kemp, blocking
  answer "yes", "aye", "sworn":
    phrase kemp-sworn
  on silence:
    phrase kemp-offer-silence
end exchange
```
- Guide: `characters-and-conversation/exchanges`
- State: in force

### L190 — A person who speaks first
- An author can: have a person speak in a silence, at a change of subject or after an event, and say what matters more.
- Source: no log row; ADR-320; 2026-12-25 "A priority word on an"
- Form: `define-initiative`, `initiative-row`, `occasion-head`, `priority-word`
- Example:
```chord
define initiative for Will Kemp
  on silence, when Will Kemp is cheerful:
    phrase kemp-interjects
  on harm, high:
    phrase kemp-on-violence
end initiative
```
- Guide: `characters-and-conversation/initiative`
- State: changed: 2026-12-25 "A priority word on an"; 2026-12-25 "deflect to"

### L191 — A conversation with a course
- An author can: write a conversation that opens, moves by steps, can be left and taken up again, and concludes.
- Source: no log row; ADR-320; 2026-12-25 "A priority word on define"
- Form: `define-conversation`, `conversation-row`, `transition-word`
- Example:
```chord
define conversation the-defection for Will Kemp, blocking
  about "the rose", "the offer"
  beat:
    phrase kemp-hears-the-rose
  conclusion:
    phrase kemp-concluded-cooled
end conversation
```
- Guide: `characters-and-conversation/conversation-threads`
- State: changed: 2026-12-25 "A priority word on define"

### L192 — A person's manner
- An author can: give a person gestures and a tone of voice that change with a condition.
- Source: no log row; ADR-320
- Form: `define-manner`, `manner-row`
- Example:
```chord
define manner for Will Kemp
  when Will Kemp is stung:
    voice flat
end manner
```
- Guide: `characters-and-conversation/manner`
- State: in force

### L193 — What has been talked about
- An author can: test whether a subject was talked about, and how long ago.
- Source: no log row; ADR-320; 2026-09-06 "Phase 4 of"
- Form: `predicate`, `recency-word`, `unary`
- Example:
```chord
    phrase kemp-warms when the grievance was discussed
```
- Guide: `characters-and-conversation/topic-recency`
- State: changed: 2026-09-03 "Phase 6 of"; 2026-09-06 "Phase 4 of"

### L194 — Steering a conversation
- An author can: turn a question aside, say nothing, leave, or lead into another question.
- Source: no log row; ADR-320
- Form: `statement`
- Example:
```chord
  when the subject changes:
    deflect to "the offer"
```
- Guide: `characters-and-conversation/initiative`
- State: changed: 2026-09-03 "Phase 6 of"; 2026-12-25 "deflect to"

### L195 — Interrupting
- An author can: have one person cut in on another, and write what each says because of it.
- Source: 2026-12-25 "interrupts <person>"; 2026-12-25 "<person> is"
- Form: `interrupts-line`, `predicate`
- Example:
```chord
  interrupts Alice:
    phrase william-cuts-in
```
- Guide: `characters-and-conversation/interruptions`
- State: in force

### L196 — Overhearing
- An author can: have a person react to something said in front of them.
- Source: 2026-12-24 "after hearing"
- Form: `head`
- Example:
```chord
  after hearing vey-names-price
    make Orrin know the price, told
  end after
```
- Guide: `behavior/on-and-after`
- State: in force

## A person's inner life

### L197 — Personality
- An author can: describe a person in plain words of character, stronger or weaker.
- Source: no log row; ADR-310
- Form: `composition`, `define-personality`
- Example:
```chord
create Jonas Reed
  a person, proper, very impulsive, defensive, slightly honest
```
- Guide: `characters-and-conversation/personality-and-temperament`
- State: in force

### L198 — What wins in a person
- An author can: say which of duty, fear and desire is stronger in a person.
- Source: no log row; ADR-318
- Form: `temperament-line`, `force-pair`, `define-temperament`
- Example:
```chord
define temperament professional
  duty over fear
  duty over desire
end temperament
```
- Guide: `characters-and-conversation/personality-and-temperament`
- State: in force

### L199 — Mood
- An author can: give a person a mood, change it, and name new moods.
- Source: no log row; ADR-310
- Form: `mood-line`, `define-mood`, `statement`
- Example:
```chord
define mood fearful like anxious, but darker
```
- Guide: `characters-and-conversation/mood`
- State: in force

### L200 — Feelings for others
- An author can: say what a person feels for another person or a thing, change it and test it.
- Source: no log row; ADR-310
- Form: `feels-line`, `disposition`, `statement`, `predicate`
- Example:
```chord
  feels devoted to Marta Kell
```
- Guide: `characters-and-conversation/feelings-and-knowledge`
- State: in force

### L201 — What a person knows
- An author can: say what a person knows, how they learned it and how sure they are, and test it.
- Source: no log row; ADR-310
- Form: `knows-line`, `predicate`, `define-topic`
- Example:
```chord
  knows the-ledger-burning, witnessed, certain
```
- Guide: `characters-and-conversation/feelings-and-knowledge`
- State: in force

### L202 — Learning something in play
- An author can: give a person knowledge while the game runs.
- Source: 2026-12-24 "make <character> know"
- Form: `statement`
- Example:
```chord
    make Orrin know the price, told
```
- Guide: `behavior/the-statements`
- State: in force

### L203 — What a person believes
- An author can: say what a person takes to be true, right or wrong, out of a fact's possible values.
- Source: no log row; ADR-310
- Form: `thinks-line`, `define-fact`
- Example:
```chord
  thinks the ledger is forged, certain, witnessed
```
- Guide: `characters-and-conversation/feelings-and-knowledge`
- State: in force

### L227 — A line that states a fact
- An author can: say what a spoken line claims to be true, so that a person can lie and the lie can weigh on them.
- Source: no log row; ADR-318 D9. The grammar file names the tag only in a comment
- Form: `define-phrase`
- Example:
```chord
define phrase dunn-denies, claims the ledger is clean
  "The books balance to the penny," says Dunn.
end phrase
```
- Guide: none
- State: in force

### L204 — Gossip
- An author can: say what a person passes on, and to whom.
- Source: no log row; ADR-310
- Form: `spreads-line`, `topic-list`, `name-ref-list`
- Example:
```chord
  spreads the-ledger-burning to trusted
```
- Guide: `characters-and-conversation/feelings-and-knowledge`
- State: in force

### L205 — How a person's mind works
- An author can: describe a way of perceiving and believing, and give it to a person.
- Source: no log row; ADR-310. The person's own line, `cognitive-profile <name>`, is in the grammar file only as a comment
- Form: `define-profile`
- Example:
```chord
define profile hollowed
  perception filtered
  coherence drifting
end profile

create Iris
  a person
  cognitive-profile hollowed
```
- Guide: none
- State: in force

### L206 — What a person will not do
- An author can: say what a person never does and whom they protect.
- Source: no log row; ADR-318
- Form: `never-line`, `protects-line`, `scope-ref`
- Example:
```chord
  never betrays a confidence
  protects Chelsea Sumner
```
- Guide: `characters-and-conversation/principles`
- State: in force

### L207 — Codes and honor
- An author can: name a set of principles, or a set of loyalties, and hold a person to it.
- Source: no log row; ADR-318
- Form: `define-code`, `define-honor`, `honor-line`, `create-line`
- Example:
```chord
define code confessor
  never betrays a confidence
end code
```
- Guide: none
- State: in force

### L208 — Conscience
- An author can: have a secret weigh on a person until they break.
- Source: no log row; ADR-318
- Form: `create-line`, `predicate`
- Example:
```chord
  burdened by half-sister
```
- Guide: `characters-and-conversation/conscience`
- State: in force

### L209 — Influence
- An author can: have a person's presence change another's mood or attention, and let some resist it.
- Source: no log row; ADR-310
- Form: `influence-block`, `influence-line`, `resists-line`
- Example:
```chord
  influence intimidation, active, proximity
    makes mood fearful
    phrase jonas-looms on witnessed
  end influence
```
- Guide: `characters-and-conversation/influence-and-face-acts`
- State: in force

### L210 — Goals
- An author can: give a person something to do, step by step, and how much it matters.
- Source: no log row; ADR-310; 2026-08-29 "A goal step"
- Form: `goal-block`, `goal-line`
- Example:
```chord
  goal secure-the-key, high
    active when the player has the key
    seek the player
    take the key
    say wizard-gloats
  end goal
```
- Guide: `characters-and-conversation/goals`
- State: changed: 2026-08-29 "A goal step"; 2026-12-25 "A list under"

### L211 — Choosing what a goal says
- An author can: choose what a person says in a goal by conditions.
- Source: 2026-12-25 "A list under"
- Form: `say-entry`
- Example:
```chord
    say to the player:
      phrase mina-hints when Mina is anxious
      phrase mina-warns
```
- Guide: `characters-and-conversation/goals`
- State: in force

### L212 — Memory
- An author can: say what a person remembers and for how long, change it, and test it.
- Source: 2026-12-29 "What a person"
- Form: `remembers-line`, `statement`, `predicate`
- Example:
```chord
    phrase hobb-winks when Hobb remembers the brass key
```
- Guide: `characters-and-conversation/memory`
- State: in force

## The player

### L213 — The player's own block
- An author can: describe the player in a block called "the player".
- Source: design §3.1; 2026-07-18 "Player block"
- Form: none
- Example:
```chord
create the player
  wears the velvet cloak
```
- Guide: none
- State: removed: 2026-08-26 "The player is a role". Use L214 and L6.

### L214 — Who may be played
- An author can: name the player's character, and mark every person the player may become.
- Source: 2026-08-26 "The player is a role"
- Form: `create-line`
- Example:
```chord
create Alex
  a person
  playable
  starts in the Greenhouse
```
- Guide: `world/the-player-role`
- State: in force

## Sound, pictures and the page

### L215 — Sounds, music and pictures
- An author can: name a sound, a piece of music or a picture and the file it is in.
- Source: 2026-07-18 "Typed media"
- Form: `define-asset`
- Example:
```chord
define sound night-wind from "audio/night-wind.wav"
```
- Guide: `world/sound-music-and-images`
- State: changed: 2026-10-15 "listener"

### L216 — Playing and showing
- An author can: play a sound or music, show or hide a picture, or clear the page.
- Source: 2026-07-18 "Typed media"
- Form: `media-statement`
- Example:
```chord
    play music dawn-theme when client has music
```
- Guide: `world/sound-music-and-images`
- State: changed: 2026-10-22 "play sound"; 2026-07-18 "in <channel-word>"

### L217 — Background sounds and picture layers
- An author can: name a background sound or a picture layer, and use several at once.
- Source: 2026-07-18 "in <channel-word>"; 2026-07-18 "define ambient"
- Form: `define-family-channel`, `media-statement`
- Example:
```chord
define ambient wind
define layer floorplan
```
- Guide: `world/sound-music-and-images`
- State: in force

### L218 — Sounds that people hear
- An author can: have a sound be heard in the world, and people react to it.
- Source: 2026-10-15 "listener"
- Form: `head`, `define-asset`
- Example:
```chord
  after hearing the depot-klaxon
    move the mail sack to the Loading Dock
  end after
```
- Guide: `world/sound-music-and-images`
- State: in force

### L219 — What a sound says
- An author can: write what the player reads on hearing a sound, near or from afar.
- Source: no log row; ADR-402
- Form: `sound-line`, `define-asset`
- Example:
```chord
define sound tolling
  heard: The bell tolls, close and enormous.
end sound
```
- Guide: `world/sound-music-and-images`
- State: in force

### L220 — Sound through an exit
- An author can: say which exits let sound through.
- Source: 2026-12-24 ", audible"
- Form: `exit-marks`, `passage-line`
- Example:
```chord
  north to the Vestry, audible
```
- Guide: `world/sound-music-and-images`
- State: in force

### L221 — People who hear far off
- An author can: let one person hear through walls and exits that carry sound to nobody else, as far as its loudness lasts: a played sound reaches one or two exits, or one closed door.
- Source: 2026-12-24 "acute-hearing"
- Form: `composition`
- Example:
```chord
  a person, acute-hearing
```
- Guide: `world/sound-music-and-images`
- State: in force

### L222 — The noise of doing things
- An author can: have ordinary actions make a sound that others hear.
- Source: 2026-12-24 "use action-sounds"
- Form: `use-plain-line`
- Example:
```chord
  use action-sounds
```
- Guide: `world/sound-music-and-images`
- State: in force

### L223 — Asking what someone can hear
- An author can: test whether a person can hear a thing.
- Source: 2026-12-24 "<subject> can hear"
- Form: `predicate`
- Example:
```chord
  on every turn while Brannoc can hear the bell
```
- Guide: `behavior/conditions`
- State: in force

### L224 — Data for the page
- An author can: send named data from an event to a part of the page.
- Source: 2026-07-18 "define channel"; ADR-253
- Form: `define-channel`, `channel-return`, `channel-record-body`, `channel-record-member`
- Example:
```chord
define channel compass
  mode replace
  gated by images
  return strength from estate-weather
end channel
```
- Guide: `vocabulary/use`
- State: changed: ADR-253 replaced `from event` and `take` with `return … from`

### L225 — Asking what the player's screen can do
- An author can: test whether the player's program can show pictures or play sound.
- Source: 2026-07-18 "define channel"
- Form: `unary`
- Example:
```chord
    play music dawn-theme when client has music
```
- Guide: `world/sound-music-and-images`
- State: changed: 2026-10-22 "play sound" refuses it on `play sound`

## Log rows that change no form

Each of these only moves a version number.

- 2026-07-26 "Version consolidation": a version number.
- 2026-07-27 "Version bump": a version number.
- 2026-08-29 "Version consolidation": a version number.
- 2026-09-03 "Version bump": a version number.
- 2026-10-26 "Version bump": a version number.
- 2026-11-05 "Version bump": a version number.
- 2026-11-13 "Version bump": a version number.
- 2026-11-19 "Version bump": a version number.
- 2026-12-01 "Version cut": a version number.
- 2026-12-18 "Version cut": a version number.
- 2026-12-25 "Version cut": a version number.

## What the ledger turned up

Seen while it was made, on 2026-12-29. Each is evidence for the area it falls in.

**The grammar file does not describe the whole language.** These are in Chord and in no production:

- `publish-source:` in the story header, which the compiler reads (`packages/chord/src/parser.ts:1149`).
- `auto-assertion:` in the story header, which the compiler reads (`packages/chord/src/parser.ts:1165`). Found while the forms were mapped, and added as L226.
- `deadly: <phrase>` on a room, which the guide teaches (`flow/death`).
- `cognitive-profile <name>`, and the words before a word of character (`very honest`), which are described only in a comment.
- A person's `never` and `protects` lines. They were written into `create-line`, but a comment opened on the line above swallows them (`packages/chord/chord.ebnf:1027`).

Four names are used in it and never defined: `prose`, `alias`, `field-words` and `token`. `MARKER` is defined and nothing uses it.

**Twenty-seven features in force were never put in the grammar log or the first design.** They are the rows whose source says "no log row" and names no log row beside it. Most came with whole packages: the character model, principles, conversation, scoring, hunger and counters.

**Five features in force have no guide page that was found**: L30, L44, L56, L205 and L207. L11 has none either, and needs none, since only the platform uses it.

**An example in the grammar log no longer compiles.** `it is pettable`, in the entry of 2026-07-11 on named conditions, is refused today. A story's own trait is tested with `it is a pettable`.
