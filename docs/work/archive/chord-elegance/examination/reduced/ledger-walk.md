# The feature ledger walked against the reduced syntax

Written in Phase 26, 2026-12-31. Every feature in force in [the ledger](../feature-ledger.md), with the form of [the draft](reduced-chord.ebnf) that carries it, or the ruling that drops it. Nothing in the draft is built.

## What the walk found

- **201 features are in force. 200 are carried and one is dropped**: how a person's mind works (L205, R58).
- **Three of the 200 lost a part by a ruling**: whom a person protects (L206, R59), honor (L207, R60), and asking whether one thing fits a named condition (L128, R82). The walk found the last of these, and David ruled on it.
- **Three features had fallen out of the draft by mistake, and are put back**:

| Row | What the draft could not say | Correction |
|---|---|---|
| L66 | `deadly: <phrase>`, for a room where doing anything kills. The parser reads it, and the 4.5.0 grammar file leaves it out | a line of `create-line` |
| L34 | One piece of scenery `in the Hall and the Yard and the Tower`. The draft's own account has such a line, under "Scenery in several regions" | `placement` takes commas, `and`, or both |
| L30 | `&` in a name, `the Sandler & Sons` | a word of `WORD` |

None of the three needed a ruling. Each is what 4.5.0 does today, in the same words.

## How to read a row

- **Carried by**: the names in the draft's grammar.
- **Difference**: what an author writes differently from 4.5.0, with the ruling. "None" leaves aside what every block shares: no `end` line (R66), and `singular` only where the article does not tell (R5).
- **Shown today**: the story line and the turn that [the coverage table](../coverage.md) gives for the feature.
- **Example**: that story's own lines written in the draft, shortened to what the row needs. Where a row covers a form the story does not use, a line is made up for it.

Rows the ledger marks removed are left out, since nothing has to carry them.

## How it was checked

- `node docs/work/chord-elegance/tools/ledger.mjs --walk docs/work/chord-elegance/examination/reduced/ledger-walk.md --grammar docs/work/chord-elegance/examination/reduced/reduced-chord.ebnf` checks that no row is left out and that every form named is in the draft.
- `node docs/work/chord-elegance/tools/draft-parse.mjs --walk docs/work/chord-elegance/examination/reduced/ledger-walk.md --grammar docs/work/chord-elegance/examination/reduced/reduced-chord.ebnf` reads every example with the draft's grammar, and checks that it uses each form its row names. It was made for this phase, and found the fault in L34. It also reads the four stories of the paper tests, 522 blocks, with no problem.
- The two grammars were compared production by production, for what the draft no longer has. That found the part of L128.

No check here plays anything. That a line would do in play what it does today is a claim of the draft, and not something that was run.

## The story, its files and its opening

### L1 — The story header
- Carried by: `story-header`, `meta-field`, `name-list-field`, `prose-field`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.story:1`, turn `(opening)`
- Example:
```chord
story
  title: The Surveyor's Chest
  authors:
    Sharpee Corpus
  id: e001-surveyors-chest
  story-version: 1.0.0
  description: A drowned village, dry for one summer.
```

### L3 — Settings for the built game
- Carried by: `client-config-field`
- Difference: `template:` waits for ADR-354 (R62).
- Shown today: `docs/work/chord-elegance/corpus/e068-breadfruit-and-radio/e068-breadfruit-and-radio.story:9`, on no turn, by design
- Example:
```chord
story
  title: Radio Free Lagoon
  theme: paper
  template: browser
```

### L4 — Publishing the source
- Carried by: `meta-field`
- Difference: The 4.5.0 grammar file leaves the line out, and the draft has it.
- Shown today: `docs/work/chord-elegance/corpus/e068-breadfruit-and-radio/e068-breadfruit-and-radio.story:11`, on no turn, by design
- Example:
```chord
story
  title: Radio Free Lagoon
  publish-source: yes
```

### L226 — What a new test claims
- Carried by: `meta-field`
- Difference: The 4.5.0 grammar file leaves the line out, and the draft has it.
- Shown today: `docs/work/chord-elegance/corpus/e068-breadfruit-and-radio/e068-breadfruit-and-radio.story:12`, on no turn, by design
- Example:
```chord
story
  title: Radio Free Lagoon
  auto-assertion: room-description
```

### L5 — The prologue
- Carried by: `prose-field`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.story:9`, turn `(opening)`
- Example:
```chord
story
  title: The Surveyor's Chest
  prologue:
    The Skelder reservoir drowned the village of Nether Skelder in 1923.
```

### L6 — Setting the world up before play
- Carried by: `start-block`
- Difference: Every story still names its player here (R6).
- Shown today: `docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.story:53`, turn `wait`
- Example:
```chord
before the game starts
  change the player to Win
  start Great-Uncle Silas's drowse
```

### L7 — The order of the opening
- Carried by: `opening-block`, `opening-routine`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e038-the-weather-guild/e038-the-weather-guild.story:31`, turn `(opening)`
- Example:
```chord
when the game starts
  show-prologue
  show-banner
  do-first-look
```

### L8 — Comments
- Carried by: `comment-line`, `comment-run`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.story:41`, on no turn, by design
- Example:
```chord
## ---- The regions ----

create the Rim
  a region
```

## Everything below is the winter voice.

### L9 — Several files
- Carried by: `import-line`
- Difference: The words are the same. The production was called `import-phrasebook`.
- Shown today: `docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.story:37`, turn `(opening)`
- Example:
```chord
import "house"
```

### L11 — Grammar files
- Carried by: `grammar-file`, `grammar-header`
- Difference: For the platform only (R54).
- Shown today: in no story: what 4.5.0 has does not work.
- Example:
```chord
grammar "standard-en-us"

define action taking
  grammar
    take the item
```

### L12 — Extensions
- Carried by: `use-line`, `use-plain-line`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e022-first-contact-kitchen/e022-first-contact-kitchen.story:9`, turn `add chicory to pot`
- Example:
```chord
story
  title: The Drowned Crew
  use combat
```

### L13 — Claims about the finished story
- Carried by: `claims-file`, `claims-block`, `claim-decl`, `claim-predicate`, `needs-line`, `verb-phrase`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e005-cartographers-children/e005-cartographers-children.claims.chord:6`, on no turn, by design
- Example:
```chord
claims
  needs rooms: Brite's Shop, the Parapet
  needs verbs: take, look under
  claim the green piece is bought
    the player has the green piece
  claim the parapet is charted
    the parapet is charted
```

## Things, names and kinds

### L15 — Creating a thing
- Carried by: `create`
- Difference: The article is printed as written (R4).
- Shown today: `docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.story:46`, turn `down`
- Example:
```chord
create the Drowned Village
  a region

  after the player entering, once
    phrase village-hush
```

### L16 — Other names
- Carried by: `aka-words`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.story:200`, turn `enter boat`
- Example:
```chord
create a rowing boat aka boat, dinghy
  a supporter, scenery, enterable
  in the Slipway
```

### L19 — Kinds
- Carried by: `composition`, `KIND-NOUN`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e033-parade-day-gridlock/e033-parade-day-gridlock.story:146`, turn `get on bicycle`
- Example:
```chord
create a bicycle aka bike, cycle
  a vehicle
  in the Forecourt
  movement: streets
  carries: on
  drive: player
```

### L21 — Trait words
- Carried by: `composition`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.story:232`, turn `push trolley north`
- Example:
```chord
create the trolley aka test weights, weights
  a thing, singular, pushable, rolls-out
  in the Loading Bay

create a cord
  a thing, scenery, pullable
```

### L22 — Settings on a trait word
- Carried by: `composition`, `setting`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e004-auction-lot-forty/e004-auction-lot-forty.story:877`, turn `unlock drawer with key`
- Example:
```chord
create a desk drawer aka drawer
  a container, openable, lockable with the brass key, starts locked
```

### L24 — A list as a setting
- Carried by: `setting`, `route-section`
- Difference: The rooms have a section of their own, and the brackets go (R14). `allowed-rooms` and `forbidden-rooms` are written the same way.
- Shown today: `docs/work/chord-elegance/corpus/e005-cartographers-children/e005-cartographers-children.story:1126`, turn `up`
- Example:
```chord
create Tilde aka sweeper
  a person, townsfolk, patrol with route and wait-turns 4
  pronouns she
  in the Fountain Square

  route
    the Fountain Square
    the Dyers' Steps
    the Middle Landing
    the Lantern Stair
```

### L25 — A trait word that holds only sometimes
- Carried by: `composition`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e031-taxi-in-the-rain/e031-taxi-in-the-rain.story:611`, turn `turn on torch`
- Example:
```chord
create the Ice House
  a room, dark while the torch is not lit
  west to the Fish Market
```

### L26 — One or many
- Carried by: `composition`
- Difference: Asked for only where the article does not tell (R5).
- Shown today: `docs/work/chord-elegance/corpus/e004-auction-lot-forty/e004-auction-lot-forty.story:410`, turn `open bag`
- Example:
```chord
create the spectacles aka glasses, specs
  a thing, plural
  in the Gladstone bag

create the loaf
  a thing, singular of loaves, edible
```

### L27 — Names with no article
- Carried by: `create`, `name`
- Difference: `proper` goes. A name created with no article prints with none (R4).
- Shown today: `docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.story:351`, turn `south`
- Example:
```chord
create Desmond Pike aka pike, collector
  a person, very vain, curious
  pronouns he
  in the Market Cross
```

### L28 — A person's pronouns
- Carried by: `create-line`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/people.chord:200`, turn `show receipts to perry`
- Example:
```chord
create Perry Quill aka Perry, Quill, lodger
  a person, curious
  pronouns thon
  in Perry's Room
```

### L29 — Pronoun sets of the author's own
- Carried by: `define-pronouns`, `PRONOUN-CASE`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/people.chord:28`, turn `show receipts to perry`
- Example:
```chord
define pronouns thon
  subject thon
  object thon
  possessive thons
  possessive-pronoun thons
  reflexive thonself
```

### L30 — Names that hold a possessive, an "and" or an ampersand
- Carried by: `name`
- Difference: Corrected by this row: the draft had no `&` in a name.
- Shown today: `docs/work/chord-elegance/corpus/e005-cartographers-children/e005-cartographers-children.story:166`, turn `north`
- Example:
```chord
create Brite's Shop
  a room
  in the Low Town

create the Sandler & Sons
  a thing, plural, scenery
  in Brite's Shop

create the Rope and Anchor
  a room
  west to Brite's Shop
```

### L31 — Where a thing starts
- Carried by: `placement`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.story:140`, turn `take coat`
- Example:
```chord
create the Water Board coat aka coat, oilskin
  a thing, singular, wearable
  on the pegs
```

### L32 — Where a person starts
- Carried by: `placement`
- Difference: `in` does the same, and both stay (R13).
- Shown today: `docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.story:1084`, turn `(opening)`
- Example:
```chord
create a museum clerk
  a person
  playable
  starts in the Overlook
```

### L33 — What a person starts with
- Carried by: `create-line`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e004-auction-lot-forty/e004-auction-lot-forty.story:1079`, turn `examine purse`
- Example:
```chord
create Nell Harker
  a person
  counter coins starts 8
  wears the best coat
  carries the purse
```

### L34 — One thing in many rooms
- Carried by: `placement`
- Difference: A region may stand in the list (R32). Corrected by this row: the draft could not read a list joined with `and` throughout, which the 4.5.0 parser reads and 14 lines of the corpus use.
- Shown today: `docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/house.chord:52`, turn `examine stairs`
- Example:
```chord
create the stairs aka stair, staircase, steps
  a thing, plural of stair, scenery
  in the Hall, the First Landing and the Upper Landing

create the sun
  a thing, singular, scenery
  in the Guild House and the Yard and the Tower
```

### L35 — How a thing starts
- Carried by: `composition`, `STATE-INIT`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e006-metal-detector-club/e006-metal-detector-club.story:684`, turn `open bottom gate`
- Example:
```chord
create the bottom gate aka chain
  a door, singular, openable, lockable with the gate key, starts locked

create a hatch
  a door, openable, starts closed

create a cracked jar
  a container, breakable, starts broken

create a candle
  a thing, light-source, starts unlit
```

### L36 — The description
- Carried by: `create-line`, `prose-paragraph`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.story:51`, turn `down`
- Example:
```chord
create a brass hook aka hook, peg
  a supporter, scenery
  in the Cloakroom

  It's just a small brass hook, screwed to the wall.
```

### L37 — Asking what a thing is
- Carried by: `predicate`
- Difference: A requirement becomes a clause (R18, R19).
- Shown today: `docs/work/chord-elegance/corpus/e019-the-long-sleepers/traits.chord:121`, turn `join looped half with lamp`
- Example:
```chord
define action joining
  grammar
    join the item with the partner

  on the player joining while the item is not a key-half
    refuse nothing-to-join
```

## What the trait words do

### L38 — Containers and surfaces, and how much they hold
- Carried by: `KIND-NOUN`, `holds-line`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e018-airless/e018-airless.story:780`, turn `put plate on hole`
- Example:
```chord
create a hole
  a supporter, scenery
  in the Battery Room
  holds 1
```

### L40 — Containers that show what is inside
- Carried by: `composition`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e005-cartographers-children/e005-cartographers-children.story:609`, turn `north`
- Example:
```chord
create the shop frame aka frame
  a container, singular, scenery, transparent
  in Brite's Shop
```

### L41 — Holders whose contents are not listed
- Carried by: `composition`
- Difference: The word keeps its meaning (R7).
- Shown today: `docs/work/chord-elegance/corpus/e031-taxi-in-the-rain/e031-taxi-in-the-rain.story:849`, on no turn, by design
- Example:
```chord
create Sal
  a person, unlisted
  pronouns she
  in the cab
```

### L42 — People whose things are in reach
- Carried by: `composition`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e072-ghost-of-the-galleon/e072-ghost-of-the-galleon.story:543`, turn `take glass from wat`
- Example:
```chord
create Wat Penrose aka wat, boy
  a person, open-inventory, curious
  in the Forecastle
  carries the half-hour glass
```

### L43 — Things that open and lock
- Carried by: `composition`, `setting`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e004-auction-lot-forty/e004-auction-lot-forty.story:877`, turn `unlock drawer with key`
- Example:
```chord
create a desk drawer aka drawer
  a container, openable, lockable with the brass key, starts locked
```

### L44 — Things that open or close themselves
- Carried by: `opens-when-line`, `closes-when-line`
- Difference: Both lines stay (R8).
- Shown today: `docs/work/chord-elegance/corpus/e053-snow-school/e053-snow-school.story:1086`, turn `unlock lock with key`
- Example:
```chord
create the coal door aka coal store door
  a door, singular, openable, lockable with the store key, starts locked
  opens when unlocked

create a specimen drawer
  a container, openable, switchable
  closes when switched off
```

### L45 — Things to wear
- Carried by: `composition`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.story:139`, turn `wear coat`
- Example:
```chord
create the Water Board coat aka coat
  a thing, singular, wearable
  on the pegs

create a straw hat
  a thing, wearable on the head
```

### L46 — Food and drink
- Carried by: `composition`, `servings-line`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e012-death-on-the-night-shift/ground-floor.chord:37`, turn `eat sandwich`
- Example:
```chord
create a bacon sandwich aka sandwich
  a thing, edible
  in the Cab

create a flask of tea
  a thing, drinkable
  servings 3
```

### L47 — Things to read
- Carried by: `composition`, `setting`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e003-desert-caravan-cache/e003-desert-caravan-cache.story:834`, turn `read slip`
- Example:
```chord
create a paper slip aka slip
  a thing, readable with text "Of the nine, the tallest."
```

### L48 — Things to get into and climb
- Carried by: `composition`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.story:201`, turn `enter boat`
- Example:
```chord
create a rowing boat aka boat
  a supporter, scenery, enterable
  in the Slipway

create a crane mast
  a thing, scenery, climbable
```

### L49 — Hidden things and hiding places
- Carried by: `composition`, `setting`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e011-the-fifth-bellringer/e011-the-fifth-bellringer.story:541`, turn `search ivy`
- Example:
```chord
create a long ladder aka ladder
  a thing, concealed
  in the ivy

create the settle
  a thing, singular, scenery, hiding-spot with position behind
```

### L50 — Things to cut, dig and burn
- Carried by: `composition`, `setting`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.story:771`, turn `dig turf`
- Example:
```chord
create the turf aka ground, grass
  a thing, singular, scenery, diggable with the spade
  in the Heron Knoll

create a cord
  a thing, cuttable with the rusty knife

create the brushwood
  a thing, singular, flammable with the fire pot
```

### L51 — Dials
- Carried by: `composition`, `clause-form`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.story:517`, turn `set clock to ten`
- Example:
```chord
create the hour clock aka clock
  a thing, singular, scenery, settable
  in the Plant Room
  states, reversible: noon, six, eight, nine, ten, three

  after the player setting to ten
    phrase clock-at-ten
```

### L52 — Things for sale
- Carried by: `composition`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e004-auction-lot-forty/e004-auction-lot-forty.story:434`, turn `buy paddle`
- Example:
```chord
create a bidding paddle aka paddle
  a thing, costs 1 coins
  in the Office
```

### L53 — Things fixed to others
- Carried by: `composition`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e004-auction-lot-forty/e004-auction-lot-forty.story:877`, turn `pull drawer`
- Example:
```chord
create a desk drawer aka drawer
  a container, openable, attached to the plain desk, detachable
```

### L54 — Things that break
- Carried by: `composition`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e017-feather-and-scale/regions/wrongs.chord:81`, turn `break seal`
- Example:
```chord
create a clay seal aka seal
  a thing, scenery, breakable, fragile
  in the Granary
```

### L55 — Lamps
- Carried by: `composition`, `STATE-INIT`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.story:139`, turn `turn on torch`
- Example:
```chord
create a torch aka flashlight
  a thing, light-source, switchable, starts off
  on the desk

create a miner's lamp
  a container, light-source, switchable, powered by the power cell
```

### L56 — Things that smell or sound
- Carried by: `composition`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e053-snow-school/e053-snow-school.story:992`, turn `smell`
- Example:
```chord
create a ginger cake aka cake
  a thing, edible, smelly
  in the dinner hamper

create a tin alarm
  a thing, loud
```

### L57 — People who see in the dark
- Carried by: `composition`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e053-snow-school/e053-snow-school.story:742`, turn `call amos`
- Example:
```chord
create Amos
  a person, scholar, night-vision
  in the Schoolroom
```

### L58 — Fighting
- Carried by: `composition`, `setting`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e072-ghost-of-the-galleon/e072-ghost-of-the-galleon.story:744`, turn `attack vane`
- Example:
```chord
create Sergeant Vane aka sergeant, vane
  a person, guard, combatant with health 14 and skill 45 and hostile true
  in the Magazine Passage

create the marine's hanger
  a thing, singular, weapon with damage 6
```

### L59 — Guards, wanderers and followers
- Carried by: `composition`, `setting`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e017-feather-and-scale/regions/wrongs.chord:205`, turn `north`
- Example:
```chord
create a clay servant aka servant, shabti
  a person, follower with immediate true
  pronouns it
  in the Burial Chamber

create a cat
  a person, wanderer

create a doorkeeper
  a person, guard

create a monk
  a person, passive
```

## Rooms, exits and regions

### L60 — Exits
- Carried by: `exit`, `exit-marks`
- Difference: A direction may be written twice when each line has its own `while` (R31).
- Shown today: `docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.story:176`, turn `down`
- Example:
```chord
create the Old Road
  a room
  west to the Slipway
  down to the Foot of the Street
```

### L61 — In and out as directions
- Carried by: `DIRECTION`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e012-death-on-the-night-shift/ground-floor.chord:26`, turn `in`
- Example:
```chord
create the Cab
  a room
  out to the Loading Bay
```

### L62 — One-way exits
- Carried by: `exit-marks`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e059-ice-road-sled/e059-ice-road-sled.story:438`, turn `north`
- Example:
```chord
create the Ridge Top
  a room
  east to the Ridge Hut
  south to the Glass, one-way
```

### L63 — All of a room's exits on one line
- Carried by: `exits-line`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e005-cartographers-children/e005-cartographers-children.story:468`, turn `up`
- Example:
```chord
create the Fish Landing
  a room
  in the Folded Stair
  exits, one-way: up to the Cistern Court, down to the Bee Landing, east to the Cistern Court
```

### L64 — Blocked exits
- Carried by: `create-line`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.story:152`, turn `north`
- Example:
```chord
create the Dam Walk
  a room
  north is blocked: valve-house-locked
  east is blocked while the player has the basket: too-wide
```

### L65 — Exits that come and go
- Carried by: `create-line`, `exit`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e014-the-false-door/e014-the-false-door.story:555`, turn `west`
- Example:
```chord
create the Offering Chamber
  a room
  west to the Statue Cellar while the west wall is parted
```

### L66 — Deadly exits and rooms
- Carried by: `create-line`
- Difference: Corrected by this row: the draft had left out a room's own line, `deadly: <phrase>`. The 4.5.0 parser reads it (`packages/chord/src/parser.ts:3143`), its grammar file leaves it out, and `docs/work/chord-elegance/corpus/e059-ice-road-sled/e059-ice-road-sled.story:657` uses it.
- Shown today: `docs/work/chord-elegance/corpus/e059-ice-road-sled/e059-ice-road-sled.story:407`, turn `south`
- Example:
```chord
create the Stretch 3
  a room
  south is deadly: through-the-ice

create the Tilting Floe
  a room
  deadly: floe-turns
```

### L67 — Exits named by a command
- Carried by: `passage-block`, `passage-pattern`, `passage-elem`, `passage-line`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e024-chronometer/e024-chronometer.story:302`, turn `over the side`
- Example:
```chord
create the Waist
  a room

  passage to the Ship's Side
    grammar
      climb over the side
      go over the side
      over the side
    while the rope is rigged
```

### L69 — Doors
- Carried by: `exit`, `KIND-NOUN`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e005-cartographers-children/e005-cartographers-children.story:114`, turn `west`
- Example:
```chord
create the Mason's Yard
  a room
  in the Low Town
  west to the Lodge through the lodge door

create the lodge door
  a door, singular
```

### L70 — Things pushed from room to room
- Carried by: `admits-line`, `admits-list`, `admits-word`, `pushing-block`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.story:239`, turn `push trolley north`
- Example:
```chord
create the trolley aka test weights
  a thing, singular, pushable

  pushing
    between the Loading Bay and the Lobby

create the Lobby
  a room
  admits: pushing
```

### L71 — Regions
- Carried by: `KIND-NOUN`, `placement`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.story:44`, turn `east`
- Example:
```chord
create the Rim
  a region

create the Dam Walk
  a room
  in the Rim
```

### L73 — Entering and leaving a region
- Carried by: `on-clause`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e005-cartographers-children/e005-cartographers-children.story:441`, turn `south`
- Example:
```chord
create the Folded Stair
  a region

  after the player leaving
    phrase stair-turns-you-out
```

### L74 — Many rooms alike
- Carried by: `room-group`, `group-line`, `stem`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e059-ice-road-sled/e059-ice-road-sled.story:388`, turn `south`
- Example:
```chord
create the Long Pan
  a region

  rooms Stretch 1 to 2
    {pan-ice}

  rooms Stretch 4 to 6
    a room, dark
```

### L75 — A table of exits
- Carried by: `exit-table`, `exit-row`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e059-ice-road-sled/e059-ice-road-sled.story:396`, turn `east`
- Example:
```chord
create the Long Pan
  a region

  exits
    the Stretch 1: south to the Stretch 2
    the Stretch 2: south to the Stretch 3
    the Stretch 3: east to the Stretch 4, west to the Stretch 1
```

### L76 — Landing in a region
- Carried by: `landing-line`, `LANDING-STRATEGY`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e059-ice-road-sled/e059-ice-road-sled.story:385`, turn `look`
- Example:
```chord
create the Long Pan
  a region
  landing the Stretch 1

create the Market
  a region
  landing, cycling: the East Gate, the Hat Stall
```

### L77 — A room's heading
- Carried by: `room-name-block`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e010-snowbound-chess-club/e010-snowbound-chess-club.story:719`, turn `down`
- Example:
```chord
create Vault d1 aka foot of the stair, vault
  a room

  room name while the cellar plan is framed:
    The Foot of the Stair

  A square vault with an arch in every wall.
```

### L78 — A different description on the first visit
- Carried by: `create-line`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.story:88`, turn `(opening)`
- Example:
```chord
create the Overlook
  a room

  first time
    The bus leaves you at the overlook.

  The dam walk runs north.
```

### L79 — Dark rooms
- Carried by: `composition`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.story:454`, turn `down`
- Example:
```chord
create the Cloakroom
  a room, dark
  in the Science Wing
```

## Vehicles, open ground and sailing

### L80 — Vehicles
- Carried by: `vehicle-line`, `KIND-NOUN`
- Difference: `pace:` takes turns or time (R65).
- Shown today: `docs/work/chord-elegance/corpus/e003-desert-caravan-cache/e003-desert-caravan-cache.story:716`, turn `wait`
- Example:
```chord
create the riding camel aka white camel
  a vehicle, singular
  in the White Pan at 5, 3
  movement: open
  carries: on
  drive: player
  commands: compass, coordinates
  pace: 1 turn
```

### L81 — A vehicle placed by the state of things
- Carried by: `position-block`
- Difference: Each row says when, and the `otherwise` row goes (R30).
- Shown today: `docs/work/chord-elegance/corpus/e072-ghost-of-the-galleon/e072-ghost-of-the-galleon.story:491`, turn `pull cord`
- Example:
```chord
create the diving bell aka brass bell
  a vehicle, singular

  position
    when the winch is aft: the After Hatch
    when the winch is not aft: the Fore Hatch
```

### L82 — Starting, stopping and sending a vehicle
- Carried by: `statement`, `timer-verb`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e026-whale-road/e026-whale-road.story:768`, turn `call ahead`
- Example:
```chord
define action calling
  grammar
    call the direction

  on the player calling while the Sea-Hind is at the Gap Mouth and the direction is ahead
    send the Sea-Hind to the Tooth Channel

  on the player calling while the Sea-Hind is at the Kelp Street
    start the Sea-Hind heading north
    stop the Marigold
```

### L83 — Asking where a vehicle is
- Carried by: `predicate`, `step-anchor`
- Difference: `when <vehicle> arrives at <place>` is added beside these (R33).
- Shown today: `docs/work/chord-elegance/corpus/e024-chronometer/e024-chronometer.story:1174`, turn `exit`
- Example:
```chord
create the cutter aka boat
  a vehicle, singular

  on the player exiting while the cutter is not at the Ship's Side
    refuse no-swimming

define sequence the crossing
  when the cutter becomes under way
    phrase crossing-begins
```

### L84 — Vehicles with rooms inside, and rooms that admit vehicles
- Carried by: `vehicle-line`, `admits-line`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e033-parade-day-gridlock/e033-parade-day-gridlock.story:192`, turn `west`
- Example:
```chord
create the Fish Market
  a room
  in the North Bank
  admits: the bicycle

create the Marigold
  a vehicle, singular
  movement: line
  aboard: the Waist, the Hold
  boarded through: the Waist
```

### L85 — Open ground on a grid
- Carried by: `expanse-line`, `landmarks-block`, `placement`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e003-desert-caravan-cache/e003-desert-caravan-cache.story:707`, turn `look`
- Example:
```chord
story
  title: The Desert Caravan
  use expanses

create the White Pan
  an expanse
  size: 9 by 9

  landmarks
    the Two Sisters: 5, 3
    the Old Woman Tree: 1, 0
    the Soft Crust: 7, 0

create the riding camel
  a vehicle, singular
  in the White Pan at 5, 3
```

### L86 — Seeing from a distance
- Carried by: `sight-line`, `seen-from-afar-line`, `predicate`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e003-desert-caravan-cache/e003-desert-caravan-cache.story:722`, turn `look`
- Example:
```chord
create the riding camel aka white camel
  a vehicle, singular
  stride: 1 unit
  sight: 3
  seen from afar: a white camel with an empty saddle

  phrase detail while the Soft Crust is on the horizon:
    The camel does not like the look of the south-east.
```

### L87 — Sailing
- Carried by: `sailing-block`, `sailing-cells`, `sailing-pace`, `vehicle-line`, `expanse-line`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e023-doldrums/e023-doldrums.story:77`, turn `ahead`
- Example:
```chord
story
  title: Doldrums
  use sailing

create the Constance aka ship, barque
  a vehicle, singular
  movement: open
  sails: furled, full
  sails start: furled

  sailing
    0 to 44 degrees: stopped
    45 to 180 degrees: furled 6 turns, full 1 turn
    calm: stopped

create the Doldrums
  an expanse
  size: 20 by 20
  wind: from west
  drift: 1 unit every 4 turns
```

## Reactions and what they do

### L88 — Answering a command
- Carried by: `on-clause`, `clause-form`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.story:168`, turn `open valve house`
- Example:
```chord
create the valve house aka iron door
  a thing, singular, scenery, openable

  on the player opening
    refuse valve-house-locked
```

### L89 — Reacting to what was done
- Carried by: `on-clause`, `clause-form`
- Difference: In one block, the first `after` clause that holds runs (R76).
- Shown today: `docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/house.chord:82`, turn `east`
- Example:
```chord
create the Library
  a room

  after the player entering, once
    move the envelope to the player
    phrase tansley-hands-over
```

### L91 — "It" in a trait and in a named condition
- Carried by: `define-trait`, `define-condition`, `value-expr`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e023-doldrums/e023-doldrums.story:468`, turn `strike crown cask`
- Example:
```chord
define trait water-cask
  on the player striking
    phrase it-rings when it is a hollow-cask
    phrase it-thuds when it is not a hollow-cask

define condition loose-rhyme: it is a rhyme and it is not pinned

define condition owed: its ration is owed
```

### L92 — Saying who acts
- Carried by: `actor`, `acts`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.story:763`, turn `dig turf`
- Example:
```chord
create the Heron Knoll
  a room

  after Orrin Tull entering
    move the rowing boat to the Heron Knoll
    phrase orrin-lands
```

### L93 — Several acts in one clause
- Carried by: `acts`, `gerund`
- Difference: Commas, with `or` before the last (R27).
- Shown today: `docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.story:383`, turn `take notebook`
- Example:
```chord
create a field notebook aka notebook
  a thing

  on the player taking, reading or examining
    refuse pike-shuts-the-book
```

### L94 — The other thing in the command
- Carried by: `clause-form`, `clause-thing`
- Difference: Written as the player types it, with the owner named in its place (R25).
- Shown today: `docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.story:231`, turn `give tobacco to orrin`
- Example:
```chord
create Orrin Tull aka orrin, tull, diver
  a person

  on the player giving the tobacco tin to Orrin Tull
    move the tobacco tin to Orrin Tull
    change Orrin Tull to smoking
    award paid-the-diver
    phrase orrin-pays
```

### L95 — Answering in another role
- Carried by: `define-trait`, `on-clause`, `clause-form`
- Difference: The role words go. A trait may hold a clause that names no actor, which answers for whoever carries it, and a tool answers by naming both things (R57).
- Shown today: in no story: what 4.5.0 has does not work.
- Example:
```chord
define trait short-armed
  on taking, opening or closing while holding the oil cask
    refuse arms-full

create a fire pot
  a thing

  on the player lighting anything with the fire pot
    phrase pot-catches
```

### L96 — Something every turn
- Carried by: `on-clause`, `clause-form`, `story-on-clause`
- Difference: Every one that holds runs, as before (R76).
- Shown today: `docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.story:19`, turn `east`
- Example:
```chord
story
  title: The Surveyor's Chest

  on every turn while the player is in the Drowned Village and one chance in 9
    phrase village-air
```

### L97 — A condition on a clause
- Carried by: `on-clause`
- Difference: Clauses for one act are read from the top, and each has its `while` (R69, R77).
- Shown today: `docs/work/chord-elegance/corpus/e003-desert-caravan-cache/e003-desert-caravan-cache.story:21`, turn `south`
- Example:
```chord
story
  title: The Desert Caravan

  on every turn while caravan-walks and Tariq is not here
    move Tariq here
    move Zaynab here
```

### L98 — Once only
- Carried by: `clause-modifier`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.story:49`, turn `down`
- Example:
```chord
create the Drowned Village
  a region

  after the player entering, once
    phrase village-hush
```

### L99 — Order between traits
- Carried by: `clause-modifier`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.story:93`, turn `press 4`
- Example:
```chord
define trait wants-a-working-car
  on the player pushing while the controller is tripped, before floor-button, before last-of-the-day
    refuse brake-is-down
```

### L101 — Refusing
- Carried by: `statement`
- Difference: `refuse when … : key` becomes a clause with its reason on the head (R18).
- Shown today: `docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.story:169`, turn `open valve house`
- Example:
```chord
create the valve house aka iron door
  a thing, singular, scenery, openable

  on the player opening
    refuse valve-house-locked
```

### L102 — Requirements
- Carried by: `on-clause`, `statement`, `unary`
- Difference: `must … : key` becomes a clause, and `holding` and `wearing` mean the one who acts (R18).
- Shown today: `docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.story:208`, turn `enter boat`
- Example:
```chord
create a rowing boat aka boat
  a supporter, scenery, enterable

  on the player entering while the rowing boat is in the Slipway
    refuse boat-is-high-and-dry

  on the player entering while not holding the pay chest
    refuse not-without-the-chest
```

### L104 — A condition on one statement
- Carried by: `stmt-when`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.story:29`, turn `z`
- Example:
```chord
story
  title: The Surveyor's Chest

  when sluice expires
    lose washed-away when the player is in the Mud Flat
    phrase water-comes when the player is not in the Mud Flat
```

### L105 — Choosing by a state
- Carried by: `select-on`
- Difference: A machine can be selected on as well (R23).
- Shown today: `docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/people.chord:134`, turn `wait`
- Example:
```chord
create Great-Uncle Silas aka Silas, uncle
  a person
  states, reversible: awake, napping

  when drowse expires
    select on Great-Uncle Silas's state
      when awake
        change Great-Uncle Silas to napping
        phrase silas-nods-off
      when napping
        change Great-Uncle Silas to awake
```

### L106 — Choosing by turn or by chance
- Carried by: `select-strategy`, `STRATEGY`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e014-the-false-door/e014-the-false-door.story:302`, turn `touch bust`
- Example:
```chord
create an ancestor bust aka bust, nose
  a thing, scenery

  on the player touching
    select stopping
      phrase bust-first
    or
      phrase bust-after
```

### L107 — The first time, the second time
- Carried by: `ordinal-block`, `ORDINAL`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e007-dinner-at-harrow-lock/e007-dinner-at-harrow-lock.story:258`, turn `ask amory about edmund`
- Example:
```chord
define topics for Dr Amory
  about "edmund", "mr vane", "the keeper":
    first time
      phrase amory-edmund-smooth
    second time
      phrase amory-edmund-slips
```

### L108 — Doing something to each of a set
- Carried by: `each-block`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e012-death-on-the-night-shift/e012-death-on-the-night-shift.story:91`, turn `examine docket`
- Example:
```chord
create a docket aka clipboard, list
  a thing

  after the player examining
    phrase none-ticked when no van-tray
    each van-tray
      phrase ticked-off with tray = the match
```

### L109 — Moving a thing
- Carried by: `statement`, `place`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.story:24`, turn `w`
- Example:
```chord
story
  title: The Surveyor's Chest

  on every turn while pike-is-left-behind
    move Desmond Pike here
    move the lantern to Desmond Pike's location
    move the constable offstage
```

### L110 — A random room next door
- Carried by: `place`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e053-snow-school/e053-snow-school.story:29`, turn `wait`
- Example:
```chord
story
  title: The One-Room School

  on every turn while Little Benuel is bolting
    move Little Benuel to a random adjacent room
```

### L111 — Taking a thing out of the game
- Carried by: `statement`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e008-the-understudy/e008-the-understudy.story:941`, turn `give coffee to archie`
- Example:
```chord
create Archie Dell
  a person

  after the player giving the coffee cup to Archie Dell
    remove the coffee cup
    phrase archie-drinks-coffee
```

### L112 — Changing a state
- Carried by: `statement`, `change-act`
- Difference: A named group is changed by its name, `change Rook's temper to easy` (R21).
- Shown today: `docs/work/chord-elegance/corpus/e003-desert-caravan-cache/e003-desert-caravan-cache.story:54`, turn `east`
- Example:
```chord
story
  title: The Desert Caravan

  on every turn while the sun is rising
    change the sun to climbing
    phrase watch-morning
    change the bottom gate to unlocked
```

### L113 — Setting a value
- Carried by: `statement`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e003-desert-caravan-cache/e003-desert-caravan-cache.story:50`, turn `drink bowl`
- Example:
```chord
story
  title: The Desert Caravan

  on every turn while the sun's hour is at least 5
    set the sun's hour to 0
```

### L114 — Dressing someone
- Carried by: `statement`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e053-snow-school/e053-snow-school.story:610`, turn `give coat to esther`
- Example:
```chord
create the small coat aka coat
  a thing, singular, wearable

  after the player giving the small coat to Esther
    make Katie wear the small coat
    phrase esther-dresses-katie
```

### L115 — Playing someone else
- Carried by: `statement`, `change-act`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e017-feather-and-scale/regions/reeds.chord:126`, turn `be heron`
- Example:
```chord
define action becoming
  grammar
    be the creature

  on the player becoming while the creature is a heron-shape
    move the heron here
    change the player to the heron
    phrase heron-now
```

### L116 — Having a person act
- Carried by: `statement`, `verb-words`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e004-auction-lot-forty/e004-auction-lot-forty.story:258`, turn `east`
- Example:
```chord
define timer stroll for Fenella Voss
  to-clocks
  to-china
  meanwhile
    Fenella Voss goes east when stroll is to-clocks
    Fenella Voss takes the catalogue when stroll is to-china
```

### L117 — Raising an event
- Carried by: `statement`, `emit-field`, `emit-value`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e044-apothecarys-fire/e044-apothecarys-fire.story:296`, turn `turn up burner`
- Example:
```chord
define trait gas-cock
  on the player brightening
    phrase cock-opened
    emit cock-opened with flame height 3
```

### L118 — Verbs the platform answers
- Carried by: `gerund`
- Difference: No underscore in an act's name (R75).
- Shown today: `docs/work/chord-elegance/corpus/e004-auction-lot-forty/e004-auction-lot-forty.story:275`, turn `no`
- Example:
```chord
define trait hears-your-answer
  on the player saying no while Fenella Voss is here and any noticed-decoy
    phrase no-too-fast

create a ramp
  a thing, scenery

  on the player lowering or raising
    phrase ramp-is-the-robots
```

### L119 — Reacting to a break
- Carried by: `on-clause`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e017-feather-and-scale/regions/wrongs.chord:86`, turn `break seal`
- Example:
```chord
create a clay seal aka seal
  a thing, scenery, breakable

  after the player breaking
    phrase seal-snaps
```

## Conditions

### L120 — Comparing
- Carried by: `predicate`, `condition`
- Difference: `are` works for a plural thing (R20), and `not` stands where English puts it (R72).
- Shown today: `docs/work/chord-elegance/corpus/e004-auction-lot-forty/e004-auction-lot-forty.story:127`, turn `bid`
- Example:
```chord
define action bidding
  grammar
    bid

  on the player bidding while the gavel is with-you
    refuse bid-against-yourself

  on the player bidding while the spectacles are not cleaned
    refuse bid-blind
```

### L121 — Asking where a thing is
- Carried by: `predicate`
- Difference: A surface is asked about with `on`, and a room, a region or a container with `in` (R83).
- Shown today: `docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/hunt.chord:296`, turn `take key`
- Example:
```chord
create the medal board aka board, medals
  a supporter, singular, scenery

  on the player touching, pushing or pulling while Bertram is in the Parlour
    refuse wrist-slapped

  phrase detail while Bertram is here:
    Bertram is watching it.

define condition raking-light: the lantern is lit and the lantern is on the low ledge
```

### L122 — Asking who has what
- Carried by: `predicate`
- Difference: `does not have` is added (R72).
- Shown today: `docs/work/chord-elegance/corpus/e004-auction-lot-forty/e004-auction-lot-forty.story:782`, turn `yes`
- Example:
```chord
define exchange a-favour for Alf
  answer "yes", "aye":
    phrase alf-hand-it-over when the player has the bacon sandwich
    phrase alf-cannot-smell-it when the player does not have the bacon sandwich
```

### L124 — Asking what someone can see or reach
- Carried by: `predicate`
- Difference: `cannot see` is added (R72).
- Shown today: `docs/work/chord-elegance/corpus/e014-the-false-door/e014-the-false-door.story:727`, turn `wait`
- Example:
```chord
create Hor aka guard
  a person

  when Hor moves while Hor is in the Statue Niche and Hor cannot see the player
    phrase hor-goes-by
```

### L125 — And, or, not
- Carried by: `condition`, `and-expr`, `unary`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/house.chord:103`, turn `west`
- Example:
```chord
create the Conservatory
  a room

  after the player entering
    phrase silas-looks-up when Great-Uncle Silas is awake and not (Silas remembers Win or the room-light is off)
```

### L126 — Chance
- Carried by: `unary`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.story:19`, turn `east`
- Example:
```chord
story
  title: The Surveyor's Chest

  on every turn while the player is in the Drowned Village and one chance in 9
    phrase village-air
```

### L127 — Conditions with a name
- Carried by: `define-condition`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/hunt.chord:32`, turn `pin grey card under mirror`
- Example:
```chord
define condition loose-rhyme: it is a rhyme and it is not pinned
```

### L128 — Any and none
- Carried by: `unary`
- Part dropped: asking whether one thing fits a named condition, `it must be any taught-sign`, by David's answer of 2026-12-31 in R82, "yes, write the condition out, record it". The author writes the condition out: `while the player has not examined its lesson`.
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/house.chord:251`, turn `pin grey card under mirror`
- Example:
```chord
create the Portrait Passage
  a room

  on every turn while no loose-rhyme, once
    change the story to settled
    win house-is-yours
```

### L131 — What belongs to a thing
- Carried by: `value-expr`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/hunt.chord:25`, turn `pin red card under black frame`
- Example:
```chord
define trait rhyme
  on the player pinning while the frame is not its portrait
    refuse clip-gapes

define condition in-darkness: the player's location is dark
```

## States, numbers and time

### L132 — States
- Carried by: `states-line`
- Difference: A thing may have several lines, each a fact of its own (R21). What a state is called is the author's choice (R24).
- Shown today: `docs/work/chord-elegance/corpus/e017-feather-and-scale/regions/wrongs.chord:208`, turn `examine clay servant`
- Example:
```chord
create a clay servant aka servant, shabti
  a person
  states: asleep, awake
```

### L133 — States that go back
- Carried by: `states-line`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.story:707`, turn `type blue vanda`
- Example:
```chord
create the terminal aka screen, computer
  a thing, singular
  in the Records Office
  states, reversible: locked-out, one-name, two-names, unlocked
```

### L134 — States of the whole story
- Carried by: `states-line`, `unary`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e032-metro-ghost-station/people/colette.chord:53`, turn `swing lantern`
- Example:
```chord
story
  title: Metro Ghost Station
  states: running, halted

create the red lantern aka lantern
  a thing, singular

  on the player waving while the story is halted
    refuse swung-already
```

### L135 — States that come with a trait
- Carried by: `define-trait`, `trait-line`
- Difference: The line always has a name (R26).
- Shown today: `docs/work/chord-elegance/corpus/e007-dinner-at-harrow-lock/e007-dinner-at-harrow-lock.story:38`, turn `notes`
- Example:
```chord
define trait witness
  account states: waiting, heard
```

### L137 — Counters
- Carried by: `define-counter`, `counter-line`, `counter-ref`, `compare-op`, `word-compare`, `statement`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/hunt.chord:253`, turn `ring gong`
- Example:
```chord
define counter thirst starts 0 between 0 and 40

create a gong
  a thing
  counter strokes

  after the player hitting
    raise the gong's strokes by 1
    phrase stroke-four when the gong's strokes is 4
    phrase stroke-more when the gong's strokes is more than 4
    phrase stroke-deaf when the gong's strokes >= 9
```

### L138 — A timeline
- Carried by: `define-sequence`, `sequence-step`, `step-anchor`
- Difference: A length of time, or a time on the story's clock, may stand here too (R65).
- Shown today: `docs/work/chord-elegance/corpus/e008-the-understudy/e008-the-understudy.story:31`, turn `take change slip`
- Example:
```chord
define sequence the calls
  at turn 40
    change the call bell to quarter
    phrase call-quarter
  5 turns later
    phrase call-five
  when Archie Dell becomes steady
    phrase archie-ready
```

### L139 — Timers
- Carried by: `define-timer`, `timer-line`, `timer-clause`, `timer-verb`
- Difference: A stage may say how long it lasts (R22).
- Shown today: `docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.story:28`, turn `z`
- Example:
```chord
story
  title: The Surveyor's Chest

  when sluice expires
    lose washed-away when the player is in the Mud Flat
    restart ebb when the player is not in the Mud Flat

define timer sluice
  waiting for 4 turns
  rising
    The gauge on the pole begins to tick.
  interrupted one chance in 9
```

### L140 — Reacting when someone moves
- Carried by: `move-clause`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e007-dinner-at-harrow-lock/e007-dinner-at-harrow-lock.story:294`, turn `north`
- Example:
```chord
create Nan Tockett aka nan, maid
  a person

  when Nan Tockett moves while Nan Tockett is here
    phrase nan-passes
```

### L141 — State machines
- Carried by: `define-machine`, `machine-state`, `machine-when`, `machine-trigger`, `machine-on`
- Difference: A machine can be asked its state by its name (R23).
- Shown today: `docs/work/chord-elegance/corpus/e006-metal-detector-club/e006-metal-detector-club.story:62`, turn `east`
- Example:
```chord
define machine permission
  role gate is the bottom gate
  starts granted

  state granted
    when any stray-gate: warned

  state warned
    on enter
      phrase quad-bike-comes
    when any stray-gate: withdrawn

  state withdrawn, terminal
```

### L142 — Chapters
- Carried by: `define-chapters`, `chapter-row`, `chapter-trigger`, `unary`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e026-whale-road/e026-whale-road.story:1407`, turn `ask ketil about geese`
- Example:
```chord
story
  title: The Whale Road
  use chapters

define chapters
  gap - The Gap
    begins when the game starts
  raven-water - Raven Water
    begins when the player visits the Raven Water for the first time

define topics for Ketil
  about "geese", "my sign", "dream":
    phrase ketil-on-geese when before raven-water
    phrase ketil-on-geese-now when not before raven-water
```

### L143 — Winning and losing
- Carried by: `statement`
- Difference: An ending does not stop the clause, as now (R53).
- Shown today: `docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.story:29`, turn `z`
- Example:
```chord
story
  title: The Surveyor's Chest

  when sluice expires
    lose washed-away when the player is in the Mud Flat
    win chest-goes-home when the player is in the Rim
```

### L144 — Killing the player
- Carried by: `statement`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e003-desert-caravan-cache/e003-desert-caravan-cache.story:42`, turn `z`
- Example:
```chord
story
  title: The Desert Caravan

  on every turn
    phrase thirst-worst when thirst is 32
    kill the player thirst-kills when thirst is at least 40
```

### L145 — Scores
- Carried by: `score-line`, `statement`
- Difference: The plain name works from any block (R51), and a score on a trait is one for each thing that carries it (R52).
- Shown today: `docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.story:115`, turn `score`
- Example:
```chord
define trait last-of-the-day
  score odd-floor worth 10

  on the player pushing
    award odd-floor
```

### L147 — Ranks
- Carried by: `use-scoring-line`, `rank-line`, `announce-suffix`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.story:15`, turn `scrape doorstep with scraper`
- Example:
```chord
story
  title: The Surveyor's Chest
  use scoring, announce all
    rank "Day Tripper" at 0
    rank "Mudlark" at 15 says mudlark-now
```

### L148 — Hunger
- Carried by: `use-hunger-line`, `hunger-grows-line`, `meter-rung-line`, `hunger-fatal-line`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e022-first-contact-kitchen/e022-first-contact-kitchen.story:9`, turn `smell`
- Example:
```chord
story
  title: First Contact Kitchen
  use hunger, announce all
    grows 1 each turn
    peckish at 45 says hunger-peckish
    hungry at 90 says hunger-hungry
    fatal at 200
```

## Traits and actions

### L149 — The story's own traits
- Carried by: `define-trait`, `trait-line`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/hunt.chord:4`, turn `give white card to lottie`
- Example:
```chord
define trait hunters-own
  on the player giving
    refuse not-for-me
```

### L150 — Data on a trait
- Carried by: `trait-field`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e006-metal-detector-club/e006-metal-detector-club.story:133`, turn `dig left furrow`
- Example:
```chord
define trait buried-signal
  data
    find: entity
    depth: optional number
    soil: one of clay, chalk, loam
  signal states: loaded, dug
```

### L151 — The story's own actions
- Carried by: `define-action`, `action-line`
- Difference: What it needs is in clauses (R19), and a thing may answer it in its own block (R16).
- Shown today: `docs/work/chord-elegance/corpus/e004-auction-lot-forty/e004-auction-lot-forty.story:118`, turn `bid`
- Example:
```chord
define action bidding
  grammar
    bid
    bid on [the] lot
    raise or wave [the] paddle

  on the player bidding while Mr Lusk is calling-pike
    phrase bid-on-pike
```

### L152 — What the player types
- Carried by: `pattern`, `pattern-elem`, `plain-elem`, `pattern-line`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.story:837`, turn `scrape doorstep`
- Example:
```chord
define action scraping
  grammar
    scrape or scour or clean or scrub the target
    scrape or scour or clean [the] mud or silt or crust off or from the target
```

### L155 — What a slot takes
- Carried by: `action-line`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.story:846`, turn `scrape doorstep with map`
- Example:
```chord
define action scraping-with
  grammar
    scrape or scour the target with the tool
  the tool is an instrument

define action praying
  grammar
    pray for the wish
  the wish takes the rest of the line
```

### L156 — What a slot can reach
- Carried by: `action-line`
- Difference: The line stays as it is (R19).
- Shown today: `docs/work/chord-elegance/corpus/e006-metal-detector-club/e006-metal-detector-club.story:230`, turn `accuse tam`
- Example:
```chord
define action accusing
  grammar
    accuse the person of theft
  the person must be reachable

define action recalling
  grammar
    picture the subject
  the subject must be remembered
```

### L157 — What one wording means
- Carried by: `pattern-line`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e024-chronometer/e024-chronometer.story:171`, turn `set clock to eight`
- Example:
```chord
define action setting-the-hour
  grammar
    set [the] chronometer to eight
      means hour eight
    set [the] clock to eight
      means hour eight
```

### L158 — Directions of the author's own
- Carried by: `action-line`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e026-whale-road/e026-whale-road.story:753`, turn `steerboard`
- Example:
```chord
define action calling while skerried
  grammar
    the direction
  directions
    ahead
    steerboard or starboard
    larboard or port
    back or astern
```

### L159 — When an action does not apply
- Carried by: `default-responses`, `response-case`
- Difference: `refuse without` and `otherwise refuse` become default responses (R19, R71).
- Shown today: `docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/hunt.chord:44`, turn `pin receipts under black frame`
- Example:
```chord
define action pinning
  grammar
    pin the card under the frame
  the card must be reachable

  default responses
    nothing named:
      Pin what?
    out of reach:
      You can't quite reach {the card}.
    no answer:
      phrase only-rhymes-pin
```

### L160 — An action that takes a topic
- Carried by: `action-line`, `topic-row`
- Difference: A row may have a `while` (R70).
- Shown today: `docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.story:725`, turn `type fan palm`
- Example:
```chord
define action typing
  grammar
    type the words
  the words is a topic

  about "fan palm", "palm":
    change the terminal to one-name
    phrase name-taken

  about "staghorn fern", "staghorn" while the terminal is one-name:
    phrase name-taken
```

### L162 — New wordings for the platform's actions
- Carried by: `extend-action`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.story:921`, turn `lay hurdle`
- Example:
```chord
extend action dropping
  grammar
    lay [down] the item
```

### L163 — Taking wordings away
- Carried by: `remove-from-action`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e005-cartographers-children/e005-cartographers-children.story:37`, turn `attack wall`
- Example:
```chord
remove from action attacking
  attack the target
  kill the target
```

## Words

### L165 — Phrases
- Carried by: `define-phrase`, `variant`, `statement`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.story:20`, turn `east`
- Example:
```chord
story
  title: The Surveyor's Chest

  on every turn
    phrase village-hush

define phrase village-hush
  Below the old waterline the birdsong stops.
```

### L167 — Many phrases in one block
- Carried by: `define-phrases`, `phrase-entry`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.story:1148`, turn `open valve house`
- Example:
```chord
define phrases en-US
  valve-house-locked:
    The valve house is locked, and the humming inside it does not stop for you.
  boot-is-orrins:
    The label says MINE, and it has a point.
```

### L168 — Text where it is spoken
- Carried by: `statement`, `inline-prose`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.story:145`, turn `take coat`
- Example:
```chord
create the Water Board coat aka coat
  a thing, singular, wearable

  after the player taking, once
    phrase coat-nobody
      Nobody asks what you are doing. The hut has a used-to-it look.
```

### L169 — Text that varies
- Carried by: `define-phrase`, `STRATEGY`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.story:1102`, turn `east`
- Example:
```chord
define phrase village-air, cycling
  A slate slides off something, a long way away, and takes its time landing.
or
  The mud ticks as it dries.
or
  nothing
```

### L171 — A phrase that speaks only sometimes
- Carried by: `define-phrase`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.story:1112`, turn `s`
- Example:
```chord
define phrase the-flat-dry while the Mud Flat is drained
  South of it the mud is wet, brown and shining.
```

### L172 — Words filled in as the text is printed
- Carried by: `prose-line`
- Difference: The markers are those of 4.5.0.
- Shown today: `docs/work/chord-elegance/corpus/e007-dinner-at-harrow-lock/e007-dinner-at-harrow-lock.story:511`, turn `notes`
- Example:
```chord
define phrases en-US
  notes-heard:
    {capitalize the person}: heard.
```

### L173 — Passing a value to a phrase
- Carried by: `params`, `param`
- Difference: A text may name the value where it stands, and then nothing is passed. Two that are passed are joined with `and` (R28).
- Shown today: `docs/work/chord-elegance/corpus/e004-auction-lot-forty/e004-auction-lot-forty.story:1091`, turn `examine purse`
- Example:
```chord
create the purse aka coins, money
  a container, singular

  on the player examining
    phrase purse-count with count = Nell Harker's coins and owner = Nell Harker

define phrases en-US
  purse-count:
    Fifty-pence pieces in the purse: {count}.
  purse-count-named:
    Fifty-pence pieces in the purse: {Nell Harker's coins}.
```

### L174 — Changing part of a description
- Carried by: `prose-line`, `define-phrase`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.story:666`, turn `s`
- Example:
```chord
create the Mud Edge
  a room

  The cracked ground ends in a line as neat as a pavement. {the-flat-dry}{the-flat-wet}

define phrase the-flat-dry while the Mud Flat is drained
  South of it the mud is wet, brown and shining.
```

### L175 — Line breaks and paragraphs
- Carried by: `prose-paragraph`, `prose-line`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/hunt.chord:52`, turn `read white card`
- Example:
```chord
create a white card aka white rhyme
  a thing

  White, in Ida's upright hand:{br}
  "I know the dark behind each door."
```

### L176 — Styled words
- Carried by: `prose-line`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.story:160`, turn `x siren`
- Example:
```chord
create a siren aka pole, horn
  a thing, scenery

  A grey trumpet the size of a dustbin. [strong:SLUICE OPENING], says the plate.
```

### L177 — Styles of the author's own
- Carried by: `define-browser-classes`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e016-archaeologists-cipher/e016-archaeologists-cipher.story:36`, on no turn, by design
- Example:
```chord
define browser classes
  hieroglyph
  recipe-card
  telegram
```

### L178 — Text kept exactly as typed
- Carried by: `define-phrase`, `phrase-mark`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e068-breadfruit-and-radio/regions/station.chord:258`, turn `read log sheet`
- Example:
```chord
define phrase log-columns, verbatim
  RADIO LAGOON     LOG SHEET     YESTERDAY
```

### L179 — A thing's own words
- Carried by: `phrase-override`
- Difference: Any of a thing's own words may take a `while` (R29).
- Shown today: `docs/work/chord-elegance/corpus/e005-cartographers-children/e005-cartographers-children.story:759`, turn `praise ansgar`
- Example:
```chord
create Ansgar aka brother
  a person

  phrase praised:
    "It's a stone," says Ansgar. "It's meant to be straight."

  phrase scolded, cycling:
    Ansgar's face shuts like a door.
  or
    Ansgar goes on sweeping.
```

### L180 — Coming, going and being there
- Carried by: `phrase-override`
- Difference: There may be one for each situation (R29).
- Shown today: `docs/work/chord-elegance/corpus/e035-hedge-witch-exam/e035-hedge-witch-exam.story:950`, turn `north`
- Example:
```chord
create a cart
  a thing, scenery

  phrase present while the cart is standing:
    A cart is stuck fast across the tor road.

  phrase present while the cart is freed:
    A cart waits at the side of the tor road.
```

### L181 — Details that come and go
- Carried by: `phrase-override`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.story:225`, turn `x orrin`
- Example:
```chord
create Orrin Tull aka orrin, tull, diver
  a person

  phrase detail while Orrin Tull is caulking:
    He is caulking the seams of a boat with nothing under it.
```

### L182 — Changing what the platform says
- Carried by: `override-message`, `override-messages`, `ALIAS`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/words.chord:365`, turn `south`
- Example:
```chord
override messages en-US
  going-no-exit-that-way:
    There is only wall that way, and it looks offended.

override message taking-fixed-in-place
  It will not budge.
```

### L183 — Phrasebooks
- Carried by: `define-phrasebook`, `phrasebook-entry`, `use-phrasebook-line`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e004-auction-lot-forty/e004-auction-lot-forty.story:75`, turn `sit`
- Example:
```chord
story
  title: Auction, Lot Forty
  use phrasebook pike-patter while Mr Lusk is calling-pike

define phrasebook pike-patter while Mr Lusk is calling-pike
  lot-called:
    "Lot thirty-seven, stuffed pike, glazed, one eye."
```

## Talking

### L185 — Topics
- Carried by: `define-topics`, `topic-row`, `topic-key`
- Difference: `told about` and `asked about` may stand beside `about` (R36), and a row may have a `while` (R70).
- Shown today: `docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/people.chord:216`, turn `ask tansley about rules`
- Example:
```chord
define topics for Mr Tansley
  about "rules", "game", "hunt": phrase tansley-rules
  about the envelope:
    phrase tansley-envelope
```

### L186 — Books to look things up in
- Carried by: `define-topics`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e006-metal-detector-club/e006-metal-detector-club.story:619`, turn `look up blue clay in map`
- Example:
```chord
define topics for the tithe map
  about "blue clay", "clay", "withy bottom": phrase map-clay
  about "chalk", "downs": phrase map-chalk
```

### L187 — Asking a person for a thing
- Carried by: `on-clause`, `clause-form`
- Difference: As the player types it, with no underscore (R25, R75).
- Shown today: `docs/work/chord-elegance/corpus/e003-desert-caravan-cache/e003-desert-caravan-cache.story:475`, turn `ask zaynab for water`
- Example:
```chord
create Zaynab aka water keeper
  a person

  on the player asking Zaynab for the waterskins while the wooden bowl is full
    refuse zaynab-finish-that

  on the player asking Zaynab for the waterskins while the wooden bowl is not full
    change the wooden bowl to full
    phrase zaynab-pours
```

### L188 — Greetings
- Carried by: `define-greetings`, `greeting-row`, `greeting-head`, `absence-words`, `repetition-words`
- Difference: A row may have a `while` (R78).
- Shown today: `docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/people.chord:211`, turn `talk to tansley`
- Example:
```chord
define greetings for Mr Tansley
  first time: phrase tansley-greets
  on return: phrase tansley-again
  on return, again so soon: phrase tansley-twice
  asked many times: phrase tansley-tired
  on leaving: phrase tansley-nods
```

### L189 — A question that waits for its answer
- Carried by: `define-exchange`, `exchange-row`, `exchange-head`, `strength-word`, `statement`
- Difference: `then asks` becomes `<person> asks`, which takes a `when` (R34).
- Shown today: `docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/people.chord:271`, turn `win`
- Example:
```chord
define exchange your-name for Great-Uncle Silas, blocking
  answer "win", "winifred", "i am win":
    phrase silas-oh-win
  answer "bertram", "lottie", "ida":
    phrase silas-not-you
  on silence:
    phrase silas-dozes

define greetings for Great-Uncle Silas
  first time:
    Great-Uncle Silas asks your-name
```

### L190 — A person who speaks first
- Carried by: `define-initiative`, `initiative-row`, `occasion-head`, `priority-word`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.story:1037`, turn `z`
- Example:
```chord
define initiative for Desmond Pike
  on silence:
    phrase pike-fills-the-gap
  on harm, high:
    phrase pike-objects
  on an open floor, when Desmond Pike is trailing:
    phrase pike-begins
```

### L191 — A conversation with a course
- Carried by: `define-conversation`, `conversation-row`, `transition-word`
- Difference: `beat, when asked:` is added (R35).
- Shown today: `docs/work/chord-elegance/corpus/e003-desert-caravan-cache/e003-desert-caravan-cache.story:529`, turn `ask yusuf about the song`
- Example:
```chord
define conversation the-road-song for Old Yusuf
  about "the song", "the road song", "the well"
  opens when Old Yusuf is willing
  beat:
    phrase verse-one
    play sound the-singing
  beat:
    phrase verse-two
  on parting:
    phrase yusuf-stops
  conclusion:
    phrase yusuf-done
```

### L192 — A person's manner
- Carried by: `define-manner`, `manner-row`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.story:1072`, turn `talk to wren`
- Example:
```chord
define manner for Constable Wren
  when Constable Wren is calm:
    beat "He makes a note of it, and of the time."
    beat "He straightens his helmet, which was straight."
    voice flat
```

### L193 — What has been talked about
- Carried by: `predicate`, `recency-word`, `unary`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e019-the-long-sleepers/people/marguerite.chord:31`, turn `ask marguerite about the list`
- Example:
```chord
define topics for Marguerite
  about "the list", "names" while the list is fresh:
    refuse marguerite-just-played

  about "the list", "names" while the list is not fresh:
    phrase marguerite-warms when the crossing was discussed
    phrase marguerite-tired when asked many times
```

### L194 — Steering a conversation
- Carried by: `statement`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e072-ghost-of-the-galleon/e072-ghost-of-the-galleon.story:1033`, turn `ask salazar about the captain`
- Example:
```chord
define topics for Salazar
  about "the captain":
    phrase salazar-cornered when Salazar is not in the Gun Deck
    leave

define initiative for Salazar
  when the subject changes:
    deflect to "the offer"
  on silence:
    hold their tongue
```

### L195 — Interrupting
- Carried by: `interrupts-line`, `predicate`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e008-the-understudy/e008-the-understudy.story:894`, turn `east`
- Example:
```chord
create Mr Pomfret aka stage manager
  a person

  interrupts Archie Dell while gathered:
    phrase pomfret-cuts-in

  phrase detail while Archie Dell is interrupted:
    He is looking hard at Archie.
```

### L196 — Overhearing
- Carried by: `clause-form`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e005-cartographers-children/e005-cartographers-children.story:866`, turn `wait`
- Example:
```chord
create Brite aka shopkeeper, sister
  a person

  after hearing ansgar-owns-up
    move the red piece to the player
    change Brite to seated
```

## A person's inner life

### L197 — Personality
- Carried by: `composition`, `STRENGTH`, `define-personality`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e056-hospital-in-the-church/e056-hospital-in-the-church.story:499`, turn `ask dunn about name`
- Example:
```chord
create Amos Dunn aka dunn, private
  a person, very remorseful
  pronouns he
  in the West Aisle

define personality bookish
```

### L198 — What wins in a person
- Carried by: `temperament-line`, `force-pair`, `define-temperament`
- Difference: The forces are fear, desire, duty and love. `honor` is no longer one (R60).
- Shown today: `docs/work/chord-elegance/corpus/e056-hospital-in-the-church/e056-hospital-in-the-church.story:667`, turn `ask poole about secret`
- Example:
```chord
create Reverend Poole aka poole, reverend
  a person
  states: dreading, assured
  temperament frightened while dreading
  temperament steadied while assured

define temperament frightened
  fear over duty
```

### L199 — Mood
- Carried by: `mood-line`, `define-mood`, `statement`, `change-act`
- Difference: A mood is changed by naming whose it is (R38).
- Shown today: `docs/work/chord-elegance/corpus/e028-last-tram-to-elm-street/e028-last-tram-to-elm-street.story:241`, turn `talk to moss`
- Example:
```chord
create Conductor Moss aka conductor
  a person
  mood sad

  after the player giving the thermos to Conductor Moss
    change Conductor Moss's mood to cheerful

define mood wistful like sad, but lighter
```

### L200 — Feelings for others
- Carried by: `feeling-line`, `FEELING`, `ATTITUDE`, `feeling-act`, `statement`, `predicate`
- Difference: `feels` goes. A feeling has a strength, and a person may hold several (R39, R63). `does not` works with one (R84).
- Shown today: `docs/work/chord-elegance/corpus/e012-death-on-the-night-shift/curtis.chord:26`, turn `examine curtis`
- Example:
```chord
create Curtis
  a person
  strongly trusts the foreman
  is wary of the driver

  phrase detail while Curtis likes the driver:
    He nods when he sees you.

  phrase detail while Curtis does not trust the driver:
    He keeps one eye on you.

  after the player giving the bacon sandwich to Curtis
    make Curtis like the driver
```

### L201 — What a person knows
- Carried by: `knows-line`, `predicate`, `define-topic`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e006-metal-detector-club/e006-metal-detector-club.story:148`, turn `sweep left furrow`
- Example:
```chord
create Gwyn
  a person
  knows the-tones, witnessed, certain

define topic the-tones what the noises mean as tones

define trait buried-signal
  on the player sweeping
    phrase noise-means-nothing when the newcomer does not know the tones
    phrase signal-meaning when the newcomer knows the tones
```

### L202 — Learning something in play
- Carried by: `statement`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e006-metal-detector-club/e006-metal-detector-club.story:1129`, turn `sweep left furrow`
- Example:
```chord
define exchange bottle-tops for Gwyn
  answer "no", "not a thing":
    make the newcomer know the tones, told
    phrase gwyn-teaches
```

### L203 — What a person believes
- Carried by: `thinks-line`, `define-fact`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e056-hospital-in-the-church/e056-hospital-in-the-church.story:504`, turn `ask dunn about name`
- Example:
```chord
create Amos Dunn aka dunn
  a person
  thinks the name is laird, certain, witnessed

define fact the name
  laird, dunn
```

### L227 — A line that states a fact
- Carried by: `define-phrase`, `phrase-mark`
- Difference: The 4.5.0 grammar file names the tag only in a comment (R44).
- Shown today: `docs/work/chord-elegance/corpus/e056-hospital-in-the-church/e056-hospital-in-the-church.story:1315`, turn `ask dunn about name`
- Example:
```chord
define phrase dunn-lies, claims the name is dunn
  "Dunn. Amos Dunn, private." He says it to the rafters.
```

### L204 — Gossip
- Carried by: `spreads-line`, `topic-list`, `name-ref-list`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e056-hospital-in-the-church/e056-hospital-in-the-church.story:310`, turn `ask poole about army`
- Example:
```chord
create Surgeon Pell aka pell, doctor
  a person
  spreads the-ambulances to anyone, except Reverend Poole and Hester Cole
```

### L205 — How a person's mind works
- Dropped: 2026-12-30 "a", David's answer in R58. `define profile` and `cognitive-profile` compile today and change nothing a player reads. A state chooses between the author's own phrases instead.

### L206 — What a person will not do
- Carried by: `never-line`, `scope-ref`
- Part dropped: `protects` and `except to protect`, by David's answer of 2026-12-30 in R59, "a". Both compile today and do nothing.
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e056-hospital-in-the-church/e056-hospital-in-the-church.story:834`, turn `ask hester about secret`
- Example:
```chord
create Hester Cole aka hester, laundress
  a person
  never betrays a confidence, except Josiah
  knows secret, told, certain, confided
```

### L207 — Codes and honor
- Carried by: `define-code`, `create-line`
- Part dropped: `honor before` and `define honor`, by David's answer of 2026-12-30 in R60, "a". Both compile today and change nothing. The six acts of losing face stay, as lines an author writes (R43).
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e056-hospital-in-the-church/e056-hospital-in-the-church.story:79`, turn `ask agathe about dunn's secret`
- Example:
```chord
define code the-rule
  never betrays a confidence
  never abandons anyone
  answers honestly

create Sister Agathe
  a person
  code the-rule
```

### L208 — Conscience
- Carried by: `create-line`, `predicate`
- Difference: The words are the same, and the person starts `burdened` (R61).
- Shown today: `docs/work/chord-elegance/corpus/e056-hospital-in-the-church/e056-hospital-in-the-church.story:1344`, turn `ask dunn about name`
- Example:
```chord
create Amos Dunn aka dunn
  a person
  burdened by secret

define topics for Amos Dunn
  about "name", "his name":
    phrase dunn-lies-again when Amos Dunn is burdened
    phrase dunn-breaks-alone when Amos Dunn is breaking
```

### L209 — Influence
- Carried by: `influence-block`, `influence-line`, `resists-line`
- Difference: An influence may have a `while` (R42).
- Shown today: `docs/work/chord-elegance/corpus/e008-the-understudy/e008-the-understudy.story:963`, turn `west`
- Example:
```chord
create Vivian Lace
  a person

  influence misery, passive, room
    makes mood sad
    phrase vivian-misery on witnessed

create Archie Dell
  a person
  resists misery
```

### L210 — Goals
- Carried by: `goal-block`, `goal-line`, `goal-step`
- Difference: A goal may be `repeating` or `once`, and may have a `while` (R41, R49).
- Shown today: `docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.story:246`, turn `x packets`
- Example:
```chord
create Orrin Tull aka orrin, tull, diver
  a person

  goal fetch-the-clerk, critical
    active when the Mud Flat is flooded and the player is in the Heron Knoll
    act orrin-pushes-off
    move to the Heron Knoll
    say orrin-get-in to the player
```

### L211 — Choosing what a goal says
- Carried by: `say-entry`
- Difference: With two entries or more, each has its `when` (R77).
- Shown today: `docs/work/chord-elegance/corpus/e029-bus-driver-strike/e029-bus-driver-strike.story:708`, turn `north`
- Example:
```chord
create Mrs Abara aka abara
  a person

  goal warn-of-the-dip, high
    active when the bus is in Wharf Road
    say to the player:
      phrase abara-dip-again when Mrs Abara is interrupted
      phrase abara-dip when Mrs Abara is not interrupted
```

### L212 — Memory
- Carried by: `remembers-line`, `statement`, `predicate`
- Difference: The length is in turns or in time (R65).
- Shown today: `docs/work/chord-elegance/corpus/e002-paper-trail-of-aunt-ida/house.chord:103`, turn `west`
- Example:
```chord
create Great-Uncle Silas
  a person
  remembers for 40 turns

create the Conservatory
  a room

  after the player entering
    phrase silas-looks-up when Great-Uncle Silas does not remember Win
    phrase silas-nods-to-you when Great-Uncle Silas remembers Win
    make Great-Uncle Silas remember Win
```

## The player

### L214 — Who may be played
- Carried by: `create-line`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.story:1162`, turn `examine me`
- Example:
```chord
create your reflection aka salvager
  a person
  playable
  starts in the tender
```

## Sound, pictures and the page

### L215 — Sounds, music and pictures
- Carried by: `define-asset`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.story:34`, on no turn, by design
- Example:
```chord
define sound rain-on-gravel from "audio/rain-on-gravel.wav"

define image guildhall from "images/guildhall.png"

define music dawn-theme from "audio/dawn-theme.mp3"
```

### L216 — Playing and showing
- Carried by: `media-statement`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e038-the-weather-guild/e038-the-weather-guild.story:45`, on no turn, by design
- Example:
```chord
define sequence news from Long Hallow
  at turn 1
    show image guildhall
  3 turns later
    play music dawn-theme
    hide image
```

### L217 — Background sounds and picture layers
- Carried by: `define-family-channel`, `media-statement`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e068-breadfruit-and-radio/e068-breadfruit-and-radio.story:36`, on no turn, by design
- Example:
```chord
story
  title: Radio Free Lagoon

  on every turn, once
    play ambient station-hum in station-bed
    show image lagoon-map in floorplan

define ambient station-bed

define layer floorplan
```

### L218 — Sounds that people hear
- Carried by: `clause-form`, `define-asset`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e023-doldrums/e023-doldrums.story:828`, turn `z`
- Example:
```chord
define sound whistling

create Bosun Pratt aka bosun
  a person, listener

  after hearing the whistling
    change Bosun Pratt's mood to angry
    phrase pratt-growls when Bosun Pratt is here
```

### L219 — What a sound says
- Carried by: `sound-line`, `define-asset`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.story:67`, turn `east`
- Example:
```chord
define sound mister-roar
  heard: The misters roar, and I am wet to the skin.
  heard from afar: Through the glass I can hear the misters running.
```

### L220 — Sound through an exit
- Carried by: `exit-marks`, `passage-line`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.story:334`, turn `east`
- Example:
```chord
create the Vestibule
  a room
  north to the Warm Aisle through the glass door, audible

  passage to the Plant Room
    grammar
      squeeze through the grating
    audible
```

### L221 — People who hear far off
- Carried by: `composition`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e053-snow-school/e053-snow-school.story:802`, turn `wait`
- Example:
```chord
create Little Benuel aka benuel, boy
  a person, scholar, acute-hearing
  in the Schoolroom
```

### L222 — The noise of doing things
- Carried by: `use-plain-line`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e053-snow-school/e053-snow-school.story:10`, turn `ask esther about katie`
- Example:
```chord
story
  title: The One-Room School
  use action-sounds
```

### L223 — Asking what someone can hear
- Carried by: `predicate`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e039-clockmakers-bridge/e039-clockmakers-bridge.story:51`, turn `up`
- Example:
```chord
define condition tarn-in-earshot: stuck and (the player can hear Mr Tarn or the player is in the Approach)
```

### L224 — Data for the page
- Carried by: `define-channel`, `channel-return`, `channel-record-body`, `channel-record-member`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e068-breadfruit-and-radio/e068-breadfruit-and-radio.story:43`, on no turn, by design
- Example:
```chord
define channel signal-dial
  mode replace
  return strength from signal-changed

define channel log-line
  mode append
  return record from call-logged
    caller caller
    minutes minutes
```

### L225 — Asking what the player's screen can do
- Carried by: `unary`
- Difference: none.
- Shown today: `docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.story:43`, on no turn, by design
- Example:
```chord
create the Grounds
  a room

  after the player entering
    play ambient rain-on-gravel when client has sound
```


## What the platform offers, and whether Chord still reaches it

ADR-214 says that every capability of the platform has a form in Chord. The words an author can give a thing are listed in `packages/chord/src/catalog.ts`, and those of the extensions in `packages/chord/src/manifests/`. Each was looked for in the examples above.

| Words | How many | In the draft |
|---|---|---|
| Kinds | 8, and `expanse` | all |
| Trait words | 37 | all but `proper`, whose work the `create` line does (R4) |
| Words after `starts` | 9 | all |
| Fighting, and people's ways of behaving | 7 | all |
| Extensions with a `use` line | 7 | all |

The draft closes no way to the platform that is open today, apart from what R58, R59, R60 and R82 dropped.

## Forms of the draft that no row names

They are the additions David ruled for, the parts they are made of, and the plain tokens: `define-clock`, `clock-line`, `clock-time`, `TIME`, `duration` (R47, R64, R65), `arrive-clause` (R33), `carries-voices-line` (R50), `FACE-ACT` (R43), `FEELING-VERB` and `FEELING-ENDING` (R39), and `WORD`, `NUMBER`, `STRING`, `MARKER`, `LOCALE`, `ARTICLE`, `rest-of-line`, `phrase-key`, `field-words`, `token`, `declaration` and `story-file`.

## What was put to David

The walk found three things the draft could not say well, and he ruled on each on 2026-12-31:

- whether one thing fits a named condition (L128): the author writes the condition out (R82);
- whether a thing is on a surface (L121): `is on`, and `is in` only for a room, a region or a container (R83);
- a feeling somebody does not have (L200): `does not trust` (R84).
