story
  title: The Year of the Low Flood
  id: e015-nile-in-flood
  story-version: 1.0.0
  ifid: A1DD87FA-E032-4B7C-B140-7045AD06892A
  states: standing, withdrawn
  use expanses
  on every turn while standing and the player is in the Town and one chance in 9
    phrase town-noise
  on every turn while standing and the player is in the Temple and one chance in 7
    phrase temple-chant
  on every turn while Ipi is willing and not ipi-frightened and not Ipi is here
    move Ipi here
  authors:
    The Sharpee Corpus
  description: The river has not risen. The priests say it has, and the tax depends on the number.
  prologue:
    The river stopped rising nine days ago. You keep its gauge, so you know. Yesterday a new mark was found on the gauge wall, cut far above the water, and by evening the whole town was saying that sixteen cubits was the number.

    The grain tax is set by the number. Today the report must go south under seal, and the report is yours to write.

define counter readings-wanted starts 3

## A gauge answers MEASURE in its own unit. Each new reading counts once.

define trait gauge
  data
    unit: one of cubits, palms, fingers
    script: one of plain, carved
  gauge states: unread, taken

  on the player measuring while its script is carved and Henu is unlettered
    refuse only-strokes

  on the player measuring while not (its script is carved and Henu is unlettered)
    lower readings-wanted by 1 when it is unread
    phrase reading
    select on its unit
      when cubits
        phrase unit-cubits
      when palms
        phrase unit-palms
      when fingers
        phrase unit-fingers
    phrase want-two-more when it is unread and readings-wanted is 2
    phrase want-one-more when it is unread and readings-wanted is 1
    phrase readings-done when it is unread and readings-wanted is 0
    change it to taken

## Sitre's pole is hers. She lends the reading when she has decided about you.

define trait lent
  on the player measuring while Sitre is guarded
    refuse pole-not-yours

define action measuring
  grammar
    measure the target
    count the target
    gauge the target
  the target must be reachable
  default responses
    no answer:
      phrase no-gauge

## A mark cut in the gauge wall. Water shows its age, and a chisel shows its maker.

define trait cut-mark
  data
    age: one of fresh, old
  cut-mark states: grimed, washed, matched

  on the player washing while it is not grimed
    refuse already-washed

  on the player washing while it is grimed
    change the water jar to drained
    change it to washed
    select on its age
      when fresh
        phrase comes-white
      when old
        phrase stays-dark

  on the player comparing while it is grimed
    refuse too-dirty

  on the player comparing while its age is old
    refuse chisel-too-narrow

  on the player comparing while its age is not old
    change it to matched
    phrase chisel-fits

define trait blade

define action comparing
  grammar
    compare the target with or to the tool
    compare the tool with or to the target
    fit the tool to or in or into or against the target
    hold the tool to or against the target
    match the tool with or to the target
  the target must be reachable
  the tool must be held
  default responses
    no answer:
      phrase nothing-to-compare

  on the player comparing while the tool is not a blade
    refuse wrong-tool

define action washing
  grammar
    wash or rinse or clean the target
    wash the target with water
    pour or throw or splash water on or over or at the target
  the target must be reachable
  default responses
    no answer:
      phrase nothing-to-wash

  on the player washing while not the player has the water jar
    refuse no-jar

  on the player washing while the water jar is not filled
    refuse jar-dry

define trait fillable
  on the player filling while not the player can reach the river
    refuse no-water-here

  on the player filling while the water jar is filled
    refuse jar-full-already

  on the player filling while the water jar is not filled
    change the water jar to filled
    phrase jar-fills

define action filling
  grammar
    fill the target
    fill the target from or in [the] river or water
  the target must be held
  default responses
    no answer:
      phrase nothing-to-fill

## The report

define trait clay-sealed
  clay-sealed states, reversible: loose, sealed

  on the player sealing while it is sealed
    refuse sealed-already

  on the player sealing while not the player has the gauge seal
    refuse no-seal

  on the player sealing while the player has the gauge seal
    change it to sealed
    phrase seal-pressed

define condition sixteen-promised: Sehetep is promised and not Henu knows seed-price

define action writing
  grammar
    write the number
    write the number on or in [the] papyrus or report or sheet
  the number is a topic
  about "twelve", "12", "twelve cubits", "12 cubits":
    phrase hand-will-not when sixteen-promised
    set the papyrus's figure to 12 when not sixteen-promised
    phrase wrote-twelve when not sixteen-promised
  about "sixteen", "16", "sixteen cubits", "16 cubits":
    set the papyrus's figure to 16
    phrase wrote-sixteen
  about "eighty-four", "84", "84 palms", "eighty-four palms", "336", "336 fingers":
    phrase wrong-unit
  default responses
    no answer:
      phrase wrong-number

  on the player writing while not the player has the papyrus
    refuse no-papyrus

  on the player writing while not the player has the reed brush
    refuse no-brush

  on the player writing while the papyrus is sealed
    refuse report-is-sealed

  on the player writing while readings-wanted > 0
    refuse too-few-readings

define action sealing
  grammar
    seal the target
    seal the target with [the] seal or beetle or scarab
  the target must be held
  default responses
    no answer:
      phrase nothing-to-seal

## The old keeper's seal can be broken. The new report's seal is not for breaking.

define trait brittle-seal
  on the player unsealing while it is not sealed
    refuse nothing-to-unseal

  on the player unsealing while it is sealed
    change it to loose
    phrase commission-opened

## The report wants a number before it wants a seal.

define trait blank-form
  on the player sealing while the papyrus's figure is 0
    refuse nothing-written

  on the player unsealing while the papyrus is not sealed
    refuse nothing-to-unseal

  on the player unsealing while the papyrus is sealed
    phrase report-is-sealed

define action unsealing
  grammar
    unseal the target
    break [the] seal on or of the target
  the target must be held
  default responses
    no answer:
      phrase nothing-to-unseal

## Hard words and soft ones

define trait timid
  on the player threatening
    raise its fright by 1
    phrase ipi-freezes

  on the player comforting while Ipi's fright is 0
    refuse ipi-calm-enough

  on the player comforting while Ipi's fright is not 0
    lower its fright by 1
    phrase ipi-breathes

define trait proud
  on the player insulting
    raise its chill by 1
    phrase sehetep-goes-cold

  on the player making-amends while Sehetep's chill is 0
    refuse no-offence-taken

  on the player making-amends while Sehetep's chill is not 0
    lower its chill by 1
    phrase sehetep-thaws

define action threatening
  grammar
    threaten or frighten or accuse the target
  the target must be visible
  default responses
    no answer:
      phrase threat-is-empty

define action comforting
  grammar
    comfort or calm or reassure or soothe the target
  the target must be visible
  default responses
    no answer:
      phrase no-comfort-needed

define action insulting
  grammar
    insult or mock the target
  the target must be visible
  default responses
    no answer:
      phrase keep-your-tongue

define action making-amends
  grammar
    apologize or apologise to the target
  the target must be visible
  default responses
    no answer:
      phrase no-offence-taken

define action crossing
  grammar
    cross
    cross [the] river or water

  on the player crossing while the player is not in the ferry
    refuse not-in-the-ferry

  on the player crossing while the ferry is under way
    refuse already-crossing

  on the player crossing while the ferry is not under way
    phrase sitre-pushes-off
    send the ferry to the Far Bank when the ferry is at the Ferry Landing
    send the ferry to the Ferry Landing when the ferry is at the Far Bank

extend action exiting
  grammar
    out
    go ashore
    step or climb out
    leave [the] ferry or boat

extend action showing
  grammar
    confront the recipient with the item

define condition ipi-frightened: Ipi's fright > 0
define condition hall-is-cold: Sehetep's chill > 0

create Henu
  a person
  playable
  starts in the Gauge House
  states: unlettered, numerate, sky-read
  mood calm
  wears the sandals

  The keeper of the flood gauge, in your first year of it. You write the running hand of the offices. The carved signs of the temple were never part of your schooling.

create some sandals
  a thing, plural, wearable

  Plaited reed, worn thin at the heel.

## The gauge

create the Gauge
  a region

create the Gauge House
  a room
  in the Gauge
  north to the Quay
  down to the Gauge Stair

  One mud-brick room with its back to the river. A writing mat lies under the window, and an old chest stands beside it. The quay is north, and steps go down to the gauge.

create a writing mat aka mat, window
  a supporter, singular, scenery
  in the Gauge House

  Your place of work. The window gives light until the evening.

create a papyrus aka report, sheet
  a thing, singular of papyri, blank-form, clay-sealed
  counter figure
  on the writing mat

  One sheet of good papyrus, addressed to the Office of the Fields in the south.

  phrase detail while the papyrus's figure is 0:
    The space for the number is empty.
  phrase detail while the papyrus's figure is 12:
    In the space for the number you have written twelve cubits.
  phrase detail while the papyrus's figure is 16:
    In the space for the number you have written sixteen cubits.
  phrase detail while the papyrus is sealed:
    It is tied and sealed with the beetle of your office.

create a reed brush aka brush, pen
  a thing, singular
  on the writing mat

  A rush with a chewed end, tucked into a palette with two cakes of ink.

create a cubit rod aka rod, measure
  a thing, singular
  on the writing mat

  A royal cubit in dark wood. It is notched into seven palms, and each palm into four fingers.

create an old chest aka chest
  a container, singular, scenery, openable, starts closed
  in the Gauge House
  holds 4

  Your old master's chest. He died in the harvest season and nobody has asked for it.

create a commission aka roll
  a thing, singular, clay-sealed, brittle-seal, readable with text "The keeper of the gauge shall have his seal whenever the river is to be counted."
  in the old chest

  A narrow roll of papyrus, tied with thread. The thread runs through a narrow band of clay. On the outside someone has written: for my successor, to show and not to open.

  on the player reading
    first time
      phrase commission-warning
    second time
      change the commission to loose
      phrase commission-opened

  phrase detail while the commission is sealed:
    The seal is whole.
  phrase detail while the commission is loose:
    The seal is broken.

create a water jar aka jar
  a thing, singular, fillable
  in the Gauge House
  states, reversible: drained, filled

  A round-bottomed clay jar with a rope handle.

  phrase detail while the water jar is filled:
    It is full of river water.

create the Gauge Stair
  a room
  in the Gauge
  up to the Gauge House
  down to the Stair Foot

  A narrow stair cut down into the river bank, roofed with stone. The wall beside it carries the cubit lines and the marks of past floods. Two marks stand out: an upper mark, far above the water, and a lower mark near the level of your knee. Light and the smell of mud come up from below.

create a stair aka steps, cubit lines
  a thing, singular, scenery, gauge with unit cubits and script plain
  counter fall
  in the Gauge Stair

  Twenty stone steps, and each one is a cubit high. That was the builder's intention, so that a keeper could count.

  phrase detail while the stair's fall is 1:
    A damp line one finger wide has appeared above the water. The river has begun to go down.

  phrase reading:
    You count twice. Eight steps are dry and twelve are under water.

create a gauge wall aka wall
  a thing, singular, scenery
  in the Gauge Stair

  Every keeper has cut his floods here, high years and low. Most are worn almost flat. The upper mark and the lower mark can still be read, by those who can read them.

create an upper mark aka new mark, high mark, false mark
  a thing, singular, scenery, cut-mark with age fresh
  in the Gauge Stair

  A long cut, a good four steps above the water.

  phrase detail while the upper mark is grimed:
    It is brown with mud, like all the rest.
  phrase detail while the upper mark is not grimed:
    Under the mud it is as white as salt.

  phrase detail while Henu is unlettered:
    There are temple signs beside it, a hoop and six strokes, and a line of smaller signs under those. You cannot read them.
  phrase detail while Henu is numerate:
    A hoop is ten, and six strokes are six. It says sixteen. The small signs under it name a season and a day, and you cannot read those yet.
  phrase detail while Henu is sky-read:
    It says sixteen cubits, in the third month of the flood, on day ten. By last night's star this is the second month, day twenty. The mark is dated three weeks from now.

create a lower mark aka old mark, low mark
  a thing, singular, scenery, cut-mark with age old
  in the Gauge Stair

  A long cut, about two steps above the water.

  phrase detail while the lower mark is grimed:
    It is brown with mud.
  phrase detail while the lower mark is not grimed:
    It is clean, and still dark to the bottom.

  phrase detail while Henu is unlettered:
    There are temple signs beside it, a hoop and four strokes. You cannot read them.
  phrase detail while Henu is not unlettered:
    It says fourteen. That was last year, and last year was thin.

create the Stair Foot
  a room
  in the Gauge
  up to the Gauge Stair

  The last dry step. The river lies against the stone, brown and flat, and does not climb. Something pale has settled in the corner of the step.

create a stone dust aka dust, something pale
  a thing, singular, scenery
  in the Stair Foot

  Fine white dust, dry and clean. The river has not been over it, and it has not been here long.

create a river aka water, nile
  a thing, singular, scenery
  in the Stair Foot and the Quay and the Ferry Landing and the Far Bank

  The river in its flood season, brown with the mud of other countries. It should be over the lower fields by now. It is lying in its bed.

## The town

create the Town
  a region

create the Quay
  a room
  in the Town
  south to the Gauge House
  north to the Market Square
  east to the Ferry Landing

  Mooring stakes stand in a row in dry mud, a good way from the water. The gauge house is south, the market is north, and the ferry landing is east along the bank.

create some mooring stakes aka stakes, mud
  a thing, plural, scenery
  in the Quay

  In a good year these stand in the water to their necks.

create the Market Square
  a room
  in the Town
  north to the Governor's Gate
  east to Potters' Street
  west to the Grain Office

  Mats are spread on the ground with onions, beer and dried fish. Everyone is talking about sixteen. The governor's gate is north, Potters' Street is east, and the grain office is west.

create some market mats aka mats, onions, beer, fish, dried fish
  a thing, plural, scenery
  in the Market Square

  Prices are down. People who expect a high flood do not hoard.

create Potters' Street
  a room
  in the Town
  north to the Well Court
  east to the Temple Forecourt

  Pots stand drying along both walls, and the kilns behind them breathe heat. The street runs from the market in the west to the temple in the east, and a gap leads north to the well.

create some drying pots aka pots, kilns
  a thing, plural, scenery
  in the Potters' Street

  Grain jars, by the hundred. Somebody has ordered for a rich year.

create the Well Court
  a room
  in the Town

  A square of shade with the town well in the middle. When the river is high the well is high. Women wait here longer than they used to. The way out is south.

create a town well aka well, rope
  a thing, singular, scenery
  in the Well Court

  The rope is wet for the last few hands of its length and no more. The well is as low as the river.

create some waiting women aka women
  a thing, plural of waiting woman, scenery
  in the Well Court

  Five of them, with jars. Each lets down more rope than she did last year and says nothing about it to the next.

create the Grain Office
  a room
  in the Town
  south to the Granary

  Shelves of dockets rise to the roof, every one of them tied and sealed. The market is east, and the granary is south.

create some dockets aka shelves, docket
  a thing, plural, scenery
  in the Grain Office

  Each one carries a small clay seal. They are arranged by seal and not by subject.

create the Granary
  a room
  in the Town

  Round bins stand in the half dark with ladders against them. The floor has been swept to make room. The office is north.

create some grain bins aka bins, ladders
  a thing, plural, scenery
  in the Granary

  Four are full. Eleven are empty and have been freshly plastered, ready for a tax at sixteen cubits.

create the Governor's Gate
  a room
  in the Town
  north to the Audience Hall

  Two painted posts and a doorkeeper's bench with no doorkeeper on it. The hall is open to petitioners all day. It lies north, and the market is south.

create some painted posts aka posts, bench
  a thing, plural, scenery
  in the Governor's Gate

  Blue water signs run up both posts, a compliment to the river that it has not returned.

create the Audience Hall
  a room
  in the Town
  east to the Seal Room through the seal-room door

  Four wooden columns hold up a painted ceiling. Petitioners sit along the walls and hear everything that is said. The gate is south, and a barred door is in the east wall.

create some petitioners aka townspeople, columns, ceiling
  a thing, plural, scenery
  in the Audience Hall

  Farmers, two widows, a boatman with a complaint. What is said here is all over town by dark.

create a seal-room door aka door, barred door
  a door, singular, openable, lockable with the bolt-hook, starts locked

  Heavy planks with a hole at the height of your hand. The bar is on the inside. It is drawn through the hole with a bronze hook.

create the Seal Room
  a room
  in the Town

  A closet with one shelf and no window. The hall is west.

create a seal shelf aka shelf
  a supporter, singular of seal shelves, scenery
  in the Seal Room

  A cedar shelf with a row of pegs, one for each office of the district.

create a bolt-hook aka hook, bronze hook
  a thing, singular of bolt-hooks

  A bronze rod with an L at the end, made to reach through a door and draw the bar behind it.

create a gauge seal aka seal, scarab
  a thing, singular
  on the seal shelf

  A green stone beetle no longer than your thumb joint. The flat side is cut with the name of your office.

## The temple

create the Temple
  a region

create the Temple Forecourt
  a room
  in the Temple
  north to the Pillared Court
  north is blocked while the player wears the sandals: bare-feet

  An open court of beaten earth in front of the temple of the river god. A row of sandals waits beside the inner gate, which is north. Potters' Street is west.

create a row of sandals aka gate, inner gate
  a thing, singular of rows of sandals, scenery
  in the Temple Forecourt

  Priests' sandals, left in pairs. The ground past the gate is for bare feet.

create the Pillared Court
  a room
  in the Temple
  west to the House of Scrolls
  east to the Basin Court
  north to the Priests' Workshop

  Stone papyrus stems hold the roof up, and the light comes down between them in bars. The scroll house is west, the basin is east, a workshop is north, and the forecourt is south.

create some stone pillars aka pillars, stems, papyrus stems
  a thing, plural, scenery
  in the Pillared Court

  The river god is carved on each one, stout and blue, carrying a tray of everything he brings.

create the Basin Court
  a room
  in the Temple

  A square basin, fed from the river by a channel under the wall. The water in it stands as high as the river stands. A stone post rises from the middle. The pillars are west.

create a basin
  a thing, singular, scenery
  in the Basin Court

  The priests wash here four times in a day. The water is a long way down.

create a stone post aka post, basin post
  a thing, singular, scenery, gauge with unit palms and script carved
  in the Basin Court

  A square post, ruled across in palms from its foot to its head. Signs are cut beside each tenth line.

  phrase reading:
    The water touches a line marked with eight hoops, and four single strokes above it. That is eighty-four.

  phrase detail while Henu is unlettered:
    They are hoops and strokes to you, and nothing more.
  phrase detail while Henu is not unlettered:
    Every hoop is ten and every stroke is one, so it can be read like any docket.

create the House of Scrolls
  a room
  in the Temple

  Jars lie on their sides in racks, and each jar holds a roll. A school bench stands by the door for the boys who learn the signs here. The pillars are east.

create some scroll racks aka racks, jars, rolls
  a thing, plural, scenery
  in the House of Scrolls

  Hymns, mostly, and a list of floods.

create a school bench
  a supporter, singular, scenery
  in the House of Scrolls

  It is made for people half your height.

create a practice tablet aka tablet
  a thing, singular
  on the school bench

  A whitened board on which some boy has copied the number signs, one row to a sign, with the running hand beside each.

  after the player examining
    phrase signs-learned when Henu is unlettered
    change Henu to numerate when Henu is unlettered

create a flood list aka list, floods
  a thing, singular, readable with text "Year by year, the height of the river."
  in the House of Scrolls

  A long roll in the temple's own hand, one line for each year.

define topics for the flood list
  about "last year", "fourteen":
    phrase list-last-year
  about "this year", "twelve", "the number":
    phrase list-this-year
  about "sixteen", "good years", "the high years":
    phrase list-good-years

create the Priests' Workshop
  a room
  in the Temple
  up to the Temple Roof

  A bench of masons' tools and a smell of lamp oil. The temple repairs its own walls. The pillars are south, and a ladder goes up to the roof.

create a workbench aka tools
  a supporter, singular, scenery
  in the Priests' Workshop

  Mallets, cord, a pot of red ochre. The tools are hung up clean, except for one.

create a bronze chisel aka chisel
  a thing, singular, blade
  on the workbench

  A narrow bronze chisel. It has been wiped, but not well, and there is white dust in the ferrule. The edge has a nick in it near one corner.

create the Temple Roof
  a room
  in the Temple

  A flat roof with the whole valley below it. The hour-priests watch the stars from here, and their star table is painted on the parapet. The ladder goes down.

create a star table aka stars, parapet, table
  a thing, singular, scenery
  in the Temple Roof

  Columns of stars in white and red, each headed by a season sign and a number. The hour-priest has put a dab of fresh ochre beside last night's star.

  after the player examining
    phrase table-too-hard when Henu is unlettered
    phrase seasons-learned when Henu is numerate
    change Henu to sky-read when Henu is numerate

create a valley
  a thing, singular, scenery
  in the Temple Roof

  In a year of sixteen cubits this would be one sheet of water with the villages standing in it. It is black earth and dust, with a river in the middle.

## The river and the fields

create the Midstream
  an expanse
  size: 3 by 6

  Brown water on every side, moving more slowly than it should.

  landmarks
    the Ferry Landing: 1, 0
    the Far Bank: 1, 5

create a ferry aka boat
  a vehicle, singular
  in the Midstream at 1, 0
  movement: open
  carries: in
  drive: control
  pace: 1 turn
  stride: 2 units
  sight: 6
  seen from afar: Sitre's ferry, low in the water

  A broad, flat boat of old sycamore, patched with newer sycamore.

create a sounding pole aka pole
  a thing, singular, lent, gauge with unit fingers and script carved
  in the ferry

  A straight pole taller than the boat is long, ringed with small cuts from end to end.

  on the player taking
    refuse pole-is-working

  phrase reading:
    Sitre drives the pole down to the old stone sill and draws it up wet. The wet part ends at three coils, three hoops and six strokes. That is three hundred and thirty-six.

  phrase detail while Henu is unlettered:
    Some of the cuts have signs beside them, coils and hoops and strokes.
  phrase detail while Henu is not unlettered:
    The signs beside the cuts go up to four coils, which is four hundred.

create Sitre aka ferrywoman
  a person, honest, stubborn
  pronouns she
  in the ferry
  states: guarded, frank
  mood calm

  A broad woman of fifty with a burned nose. She has worked the crossing since before you could walk.

define greetings for Sitre
  first time:
    phrase sitre-first
    Sitre asks her-question
  on return, again so soon:
    phrase sitre-so-soon
  on return:
    phrase sitre-friend when Sitre is frank
    phrase sitre-stranger when Sitre is guarded

define exchange her-question for Sitre
  answer "high", "yes", "it is high", "she is high", "sixteen":
    phrase sitre-laughs
  answer "low", "no", "it is low", "she is low", "twelve":
    phrase sitre-approves when Sitre is guarded
    phrase sitre-agrees when Sitre is frank
    change Sitre to frank
  on silence:
    phrase sitre-waits

define topics for Sitre
  about "the river", "the flood", "the water", "the height", "the number":
    phrase sitre-asks when Sitre is guarded
    phrase sitre-river when Sitre is frank
    Sitre asks her-question
  about "the pole", "the sounding pole":
    phrase sitre-pole-no when Sitre is guarded
    phrase sitre-pole-yes when Sitre is frank
  about "the crossing", "the far bank", "across", "the ferry":
    phrase sitre-crossing
  about "the commission", "the roll", "the broken seal":
    phrase sitre-token when the commission is loose
    phrase sitre-old-keeper when not the commission is loose
    change the commission to sealed when the commission is loose
  about "the old keeper", "my master":
    phrase sitre-old-keeper

create Nebet aka farmer
  a person, generous
  pronouns she
  in the Bean Fields
  mood sad

  A farmer in a patched dress, with earth to her elbows. She looks at the sky from habit and at the river from worry.

  when Nebet moves
    phrase nebet-comes when Nebet is here

  on every turn while not Nebet is here and one chance in 5
    select on Nebet's location
      when bean-fields
        Nebet goes south
      when threshing-floor
        Nebet goes north

define topics for Nebet
  about "the seed", "the seed grain", "the tax", "sixteen", "the grain", "the mark":
    phrase nebet-seed
    make Henu know seed-price, told
  about "the river", "the flood", "the canal", "the fields":
    phrase nebet-river

define greetings for Nebet
  first time: phrase nebet-first
  on return: phrase nebet-again

create the River Land
  a region

create the Ferry Landing
  a room
  seen from afar: the ferry landing, with the town white behind it
  in the River Land

  A strip of hard mud where the boat comes in. The path west goes back to the quay.

create the Far Bank
  a room
  seen from afar: the far bank, a line of dry reeds
  in the River Land
  west to the Dry Canal

  A landing with nobody on it. The town is small and white across the water. A path follows the bank west.

create the Dry Canal
  a room
  in the River Land
  west to the Bean Fields
  south to the Boundary Stone

  The great canal, which should be carrying the flood inland. You can walk along its bed. The river path is east, the bean fields are west, and a boundary stone stands to the south.

  phrase detail while Nebet is in the Bean Fields:
    A woman is bent over the rows in the bean fields to the west.

create a canal bed aka bed, canal
  a thing, singular, scenery
  in the Dry Canal

  Cracked mud and one very small fish, some days dead.

create the Bean Fields
  a room
  in the River Land
  south to the Threshing Floor

  Black earth, open and dry. The rows were made ready for a flood that has not reached them. The canal is east, and the threshing floor is south.

  phrase detail while Nebet is in the Threshing Floor:
    Someone is standing beside the sack on the threshing floor.

create a black earth aka earth, rows
  a thing, singular, scenery
  in the Bean Fields

  It crumbles to dust. It needs to be under water by now, and it is not.

create the Threshing Floor
  a room
  in the River Land

  A round floor of stamped clay, swept bare. One sack stands in the middle where the harvest used to be. The bean fields are north.

  phrase detail while Nebet is in the Bean Fields:
    A woman is bent over the rows in the bean fields.

create a seed sack aka sack, grain
  a thing, singular, scenery
  in the Threshing Floor

  Seed grain, tied down and sealed with a farmer's thumbprint. It is next year, all of it.

create the Boundary Stone
  a room
  in the River Land

  The fields of two villages meet at this stone. The canal is north.

create a boundary marker aka stone, marker
  a thing, singular, scenery
  in the Boundary Stone

  When the flood goes down the lines are measured again from this stone. In a year with no flood there is nothing to argue about.

## The river falls by a finger. It is not enough to change a reading in cubits.

define sequence the falling river
  at turn 60
    raise the stair's fall by 1

## The people of the town and the temple

create Khety aka scribe
  a person, stubborn
  pronouns he
  in the Grain Office
  states: doubting, trusting
  mood calm
  feels neutral Henu
  carries the bolt-hook

  A thin, upright man with ink on one thumb and nowhere else. A bronze hook hangs from his belt.

  goal attend-the-hall, high
    active when withdrawn
    move to the Audience Hall

  on every turn while withdrawn and Khety is in the Audience Hall, once
    make Khety know the-confession, told, certain
    phrase khety-arrives

  after the player showing the commission
    phrase khety-broken-seal when the commission is loose
    phrase khety-unbends when the commission is sealed and Khety is doubting
    phrase khety-seen-it when the commission is sealed and Khety is trusting
    Khety gives the bolt-hook to the player when the commission is sealed and Khety is doubting
    change feeling toward Henu to trusts when the commission is sealed and Khety is doubting
    change Khety to trusting when the commission is sealed

  on the player giving the papyrus while the papyrus is not sealed
    refuse khety-wants-seal

  on the player giving the papyrus while the papyrus's figure is 12 and not Khety knows the-confession
    refuse khety-other-number

  on the player giving the papyrus while not (the papyrus's figure is 12 and not Khety knows the-confession)
    phrase khety-takes-it

  after the player giving the papyrus
    win twelve-sent when the papyrus's figure is 12
    lose sixteen-sent when the papyrus's figure is 16

define manner for Khety
  when Khety is doubting:
    beat "He squares the edge of a docket while he speaks."
    beat "He does not look up."
  when Khety is trusting:
    beat "He puts his brush down to answer you."
    beat "He inclines his head by the width of a finger."

define greetings for Khety
  first time: phrase khety-first
  on return:
    phrase khety-return-stiff when Khety is doubting
    phrase khety-return-warm when Khety is trusting

define topics for Khety
  about "the seal", "the gauge seal", "my seal", "the hook", "the bolt-hook", "the seal room":
    phrase khety-seal-no when Khety is doubting
    phrase khety-seal-yes when Khety is trusting
  about "the river", "the number", "the height", "the mark", "sixteen", "twelve":
    phrase khety-told when Khety knows the-confession
    phrase khety-number when not Khety knows the-confession
  about "the tax", "the report":
    phrase khety-tax

create Ipi aka priest
  a person, very remorseful, cowardly, timid
  pronouns he
  in the Priests' Workshop
  states: denying, shaken, willing, confessed
  counter fright between 0 and 1
  mood nervous
  temperament fear over duty
  knows the-carving, witnessed, certain
  burdened by the-carving

  A priest of the lowest grade, about seventeen, with a shaved head and raw hands.

  on every turn while (Ipi is denying or Ipi is shaken) and not Ipi is here and one chance in 4
    select on Ipi's location
      when priests'-workshop
        Ipi goes south
      when pillared-court
        select randomly
          Ipi goes south
        or
          Ipi goes north
      when temple-forecourt
        Ipi goes north

  when Ipi moves
    phrase ipi-comes-in when Ipi is here and not Ipi is willing
    phrase ipi-keeps-up when Ipi is here and Ipi is willing

  on every turn while standing and Ipi is here and one chance in 5
    phrase ipi-fidgets

  after the player showing the bronze chisel
    phrase ipi-looks-away when Ipi is denying and the upper mark is not matched
    phrase ipi-breaks when Ipi is denying and the upper mark is matched
    phrase ipi-knows-it when Ipi is not denying
    change Ipi to shaken when Ipi is denying and the upper mark is matched

  on every turn while Ipi is willing and Ipi is in the Audience Hall and the player is in the Audience Hall
    phrase ipi-confesses
    change Ipi to confessed
    change the story to withdrawn
    phrase sehetep-yields

define phrase ipi-fidgets, stopping
  Ipi rubs one thumb across the palm of his other hand.
or
  Ipi scrubs his hands with sand, though they are clean.
or
  Ipi scrubs his hands with sand until the skin is red.
or
  Ipi has rubbed the skin off one knuckle. He does not seem to know it.

define greetings for Ipi
  first time: phrase ipi-first
  on return: phrase ipi-again

define topics for Ipi
  about "the mark", "the upper mark", "the new mark", "the false mark", "sixteen", "the gauge", "the wall", "the chisel":
    phrase ipi-silent when ipi-frightened
    phrase ipi-denies when Ipi is denying and not ipi-frightened
    phrase ipi-ashamed when Ipi is shaken and not ipi-frightened
    phrase ipi-ready when Ipi is willing and not ipi-frightened
    phrase ipi-done when Ipi is confessed and not ipi-frightened
  about "the seed", "the seed grain", "the farmers", "nebet", "the tax":
    phrase ipi-silent when ipi-frightened
    phrase you-have-only-heard when not Henu knows seed-price and not ipi-frightened
    phrase ipi-not-mine when Ipi is denying and Henu knows seed-price and not ipi-frightened
    phrase ipi-will-come when Ipi is shaken and Henu knows seed-price and not ipi-frightened
    phrase ipi-ready when Ipi is willing and Henu knows seed-price and not ipi-frightened
    change Ipi to willing when Ipi is shaken and Henu knows seed-price and not ipi-frightened

create Sehetep aka nomarch, governor
  a person, vain, proud
  pronouns he
  in the Audience Hall
  states: courting, promised, refused
  counter chill between 0 and 1
  mood content
  temperament honor over desire
  never lies
  honor before anyone

  influence favour, passive, room
    makes mood content
    phrase favour-warms on witnessed

  The nomarch of the district, in very white linen. He has the gift of looking at one person as though the rest had gone home.

define conversation the-request for Sehetep, assertive
  opens when Sehetep is courting
  beat:
    phrase sehetep-flatters
  beat:
    phrase sehetep-leans
    Sehetep asks write-sixteen
  conclusion:
    phrase sehetep-ends

define exchange write-sixteen for Sehetep
  answer "yes", "sixteen", "i will", "agreed":
    change Sehetep to promised
    phrase sehetep-pleased
  answer "no", "twelve", "i will not", "never":
    change Sehetep to refused
    phrase sehetep-cool
  answer "later", "perhaps", "maybe", "i must measure":
    phrase sehetep-patient

define topics for Sehetep
  about "the river", "the number", "the height", "twelve", "the mark", "sixteen", "the flood":
    phrase sehetep-silent when hall-is-cold
    phrase sehetep-will-not-hear when standing and not hall-is-cold
    phrase sehetep-concedes when withdrawn and not hall-is-cold
  about "the seal", "the seal room":
    phrase sehetep-silent when hall-is-cold
    phrase sehetep-seal when not hall-is-cold

define phrases en-US
  only-strokes:
    You can see where the water comes to. The signs beside it are strokes and hoops in the temple hand, and you cannot read them.
  reading:
    You read it off.
  unit-cubits:
    A step is a cubit, so this gauge counts in cubits.
  unit-palms:
    This gauge counts in palms.
  unit-fingers:
    The cuts are a finger apart, so this gauge counts in fingers.
  want-two-more:
    You want two more gauges to agree with it before you swear to a number.
  want-one-more:
    You want one more gauge to agree before you swear to a number.
  pole-is-working:
    "That stays in the boat," says Sitre.
  no-papyrus:
    You have nothing to write on.
  no-brush:
    You have nothing to write with.
  report-is-sealed:
    The report is sealed. What it says now, it says.
  too-few-readings:
    You hold the brush over the space and put it down again. You will not swear to a number before three gauges have given it to you.
  hand-will-not:
    You wet the brush. The nomarch's smile comes back to you, and the promise you made under it, and twelve looks like a small, rude number. You find you would rather write sixteen. Perhaps you should first hear from somebody who will pay for it.
  wrote-twelve:
    Twelve cubits, you write. Eighty-four palms and three hundred and thirty-six fingers both come down to it.
  wrote-sixteen:
    Sixteen cubits, you write. It looks well. Nothing you have measured agrees with it.
  wrong-unit:
    The space on the form is for cubits.
  wrong-number:
    You write it, look at it, and hold it against your three readings. It does not agree with them. You scrape it off.
  no-seal:
    You have clay enough. You do not have the seal of your office.
  nothing-written:
    There is no number on it yet. An empty report under seal is worse than none.
  nothing-to-seal:
    It needs no seal.
  sealed-already:
    It is sealed already.
  seal-pressed:
    You tie the thread, pinch the clay round it, and press the beetle in. When you lift it your office's name stands up in the clay.
  nothing-to-unseal:
    There is no seal on it.
  commission-warning:
    You turn it to the light and get a thumbnail under the clay. Then you stop. A seal can be broken only once, and some people in this town read nothing else. If you want to read it all the same, read it again.
  commission-opened:
    The clay cracks across. Inside it says: the keeper of the gauge shall have his seal whenever the river is to be counted. It was worth more closed.
  threat-is-empty:
    You have nothing to threaten anyone with.
  no-comfort-needed:
    No comfort is wanted there.
  keep-your-tongue:
    You keep it behind your teeth.
  not-in-the-ferry:
    You would have to be in the ferry.
  already-crossing:
    You are already on the way.
  sitre-pushes-off:
    "Sit down, then," says Sitre, and leans on the pole. The boat slides out.
  sitre-first:
    "You're the new keeper," says Sitre. "I knew the old one. Tell me something, keeper. Is she high this year?"
  sitre-so-soon:
    "What did you forget?" says Sitre.
  sitre-friend:
    "There you are, keeper," says Sitre, and moves a rope so that you can sit.
  sitre-stranger:
    Sitre nods at you as she would at a sack.
  sitre-laughs:
    Sitre laughs until the boat rocks. "Go and look again. Then come and ask me about the river, and I'll ask you the same thing."
  sitre-approves:
    "Low," says Sitre. "Yes. You've got eyes." She takes her hand off the pole. "Measure her with this, if you like. It counts in fingers. I never had time for bigger things."
  sitre-agrees:
    "No," says Sitre. "Nor would I."
  sitre-waits:
    Sitre waits. She is used to waiting for people to get to the other side.
  sitre-asks:
    "You're the keeper," says Sitre. "You tell me. Is she high?"
  sitre-river:
    "I've scraped the sill every crossing for nine days," says Sitre. "In a high year I can't find it. Or would you call that high?"
  sitre-pole-no:
    "Talk about the river first," says Sitre. "Then we'll see about the pole."
  sitre-pole-yes:
    "Go on and measure," says Sitre. "The signs are the temple's. My mother bought it from a priest."
  sitre-crossing:
    "Get in and say you want to cross," says Sitre. "I go when somebody's in the boat."
  sitre-token:
    Sitre turns the roll over. "You opened it. He told me you might." She takes a clay bead from her neck, softens it in the river, and presses her own token across the break. "He gave me this to use for him. The scribe knows it."
  sitre-old-keeper:
    "He left you a roll and told you not to open it," says Sitre. "He told everyone. If you do open it, come and talk to me about the commission."
  nebet-comes:
    Nebet comes up, wiping her hands on her dress.
  nebet-first:
    "You're from the gauge," says Nebet. "Ask me about the seed, if you want to know what your number weighs."
  nebet-again:
    "Still dry," says Nebet.
  nebet-seed:
    "At twelve I pay two sacks in ten and we eat onions," says Nebet. "At sixteen they take six. I haven't got six. I've got the seed, so they'll take the seed. Then it doesn't matter what the river does next year." You will not forget the figure.
  nebet-river:
    "It came as far as the reeds and stopped," says Nebet. "I went down and looked, every morning. You must have too."
  khety-first:
    "Khety, scribe of the grain," says Khety. "State your business and show your seal. If you have no seal, state it briefly."
  khety-return-stiff:
    "Is it sealed?" says Khety.
  khety-return-warm:
    "Keeper," says Khety.
  khety-seal-no:
    "Your seal is in the seal room, where it was put when your master died," says Khety. "The hook is on my belt. You say you are entitled to it. People say things. Show me something sealed."
  khety-seal-yes:
    "The seal room is off the audience hall," says Khety. "Open the door with the hook."
  khety-number:
    "The priests have cut sixteen in stone," says Khety. "I have heard nothing under seal, or in public, that says otherwise."
  khety-told:
    "I heard what the boy said," says Khety. "I need the true number now, and I need it sealed."
  khety-tax:
    "The report comes to me, sealed," says Khety. "It goes south tonight, and the tax follows from it. What it says is your affair."
  khety-broken-seal:
    Khety looks at the broken clay and hands the roll back. "This is a piece of papyrus," he says.
  khety-unbends:
    Khety reads the seal, and reads it again, and does not ask to open the roll. "That is his," he says, in a different voice. "Then you are the keeper, and the seal is yours to fetch." He unhooks the bronze from his belt.
  khety-seen-it:
    "I have seen it," says Khety. "It was in order."
  khety-wants-seal:
    "This is not sealed," says Khety, and does not touch it.
  khety-other-number:
    Khety weighs it in his hand. "I am told this will say something other than sixteen. The priests' mark still stands. I will not send two truths south in one bag. Have theirs withdrawn, before people, and I will take yours."
  khety-takes-it:
    Khety turns the report over, finds the beetle in the clay, and puts it in the bag for the south.
  khety-arrives:
    Khety comes in with his palette under his arm. Three people tell him at once what the priest said. He listens to all three and writes down one line.
  twelve-sent:
    The boat goes south before dark with twelve cubits in the bag. Nobody thanks you. It is a poor year, and you are the one who said so. In the spring Nebet sows her own seed, and the seed comes up.
  sixteen-sent:
    The boat goes south before dark with sixteen cubits in the bag, and the nomarch sends you a goose. After the harvest the barges come for the tax on a flood that never was. They take the seed grain last.
  ipi-comes-in:
    A young priest comes in, sees you, and finds something else to look at.
  ipi-keeps-up:
    Ipi comes in close behind you.
  ipi-first:
    "I'm only Ipi," says the young priest. "I do the walls. If it's about the gauge I don't know anything about the gauge."
  ipi-again:
    Ipi looks behind you to see who else has come.
  ipi-denies:
    "The river god made it," says Ipi. "I mean he showed us where. I mean it was there already." He looks at his hands.
  ipi-ashamed:
    "They gave me the number on a potsherd," says Ipi. "Third month, day ten, so that it would look well in the record. I rubbed mud in it after. I thought it was only a mark. Who does it hurt, a mark?"
  ipi-ready:
    "I'll say it," says Ipi. "In the hall. Go in front of me, or I'll stop."
  ipi-done:
    "It's said," says Ipi. "I slept, just now, sitting up."
  ipi-silent:
    Ipi stares at the floor. His mouth is shut so tightly that it is white.
  ipi-freezes:
    You tell him what is done to people who cut lies in stone. Ipi goes grey. He backs against the nearest wall and stops hearing you.
  ipi-breathes:
    You tell him that nobody is going to beat him today, and that you have been frightened of the same people. After a while Ipi breathes.
  ipi-calm-enough:
    He is as calm as he is going to be.
  ipi-looks-away:
    "It's a chisel," says Ipi. "Everybody has chisels." He does not look at it.
  ipi-breaks:
    You tell him where the nick fits. Ipi takes the chisel from you, puts his thumb on the nick, and gives it back. "I dropped it on the step," he says. "I thought nobody would ever look so closely." He sits down on the ground.
  ipi-knows-it:
    "I know," says Ipi. "It's mine."
  you-have-only-heard:
    You start to say what sixteen would cost the farmers, and find that you do not know. You ought to ask one of them.
  ipi-not-mine:
    "The tax isn't the temple's affair," says Ipi, too fast.
  ipi-will-come:
    You tell him about six sacks in ten, and Nebet's seed. Ipi is quiet for a long time. "My mother farms," he says. "All right. I'll say it in front of everyone. I'll come with you now, before I think about it."
  ipi-confesses:
    Ipi walks to the middle of the floor. "I cut the mark," he says. His voice cracks, so he says it again, louder. "I cut the mark on the gauge. It was four days ago, and the river was at twelve, and I was told to cut sixteen. I am sorry for it." The benches are silent, and then they are not.
  sehetep-yields:
    The nomarch looks at the boy, and at all the faces along the walls. "A man who swears against himself is to be believed," he says slowly. "The mark is withdrawn. Fetch the scribe." He does not look at you.
  favour-warms:
    The nomarch's attention moves along the hall, and wherever it rests it is pleasant, like sun on a wall.
  sehetep-flatters:
    "The keeper of the gauge," says Sehetep, loudly enough for the benches. "So young, and trusted with the river. Your master often spoke of you."
  sehetep-leans:
    He lowers his voice. "Sixteen cubits. The god has been generous to this district, and the capital will hear of it. You will write sixteen, of course?"
  sehetep-ends:
    "I look forward to the report," says Sehetep.
  sehetep-pleased:
    "I knew it," says Sehetep, and the whole hall is told that you are a credit to your office. You feel taller.
  sehetep-cool:
    "I see," says Sehetep. "Then you will want to be very sure of your proof. In front of people."
  sehetep-patient:
    "Measure, by all means," says Sehetep. "I am sure the river will not disappoint us."
  sehetep-will-not-hear:
    "There is a mark in stone that says sixteen," says Sehetep. "I will not hear a priest called a liar on a keeper's word. If a priest said so himself, that would be another thing."
  sehetep-concedes:
    "Twelve," says Sehetep, as if it had a bone in it. "Send it."
  sehetep-seal:
    "Seals are Khety's affair," says Sehetep. "He sleeps with that hook."
  sehetep-silent:
    The nomarch is looking at somebody else.
  sehetep-goes-cold:
    You say it in front of the whole hall. The nomarch's face does not change. He turns it, very slightly, so that it is no longer facing you. An apology might turn it back.
  no-offence-taken:
    No offence has been taken.
  sehetep-thaws:
    You say that you are sorry, and say it loudly. The nomarch lets it hang for a while and then nods.
  readings-done:
    That is three gauges, in three units. The cubit rod will tell you whether they agree.
  pole-not-yours:
    Sitre lays her hand flat on the pole. "This is mine. I don't lend it to people I haven't talked to."
  no-gauge:
    That tells you nothing about the river.
  already-washed:
    It has been washed already.
  comes-white:
    You throw the water. Mud runs out of the cut and down the wall, and the stone inside is as white as salt. This was cut in the last few days.
  stays-dark:
    You throw the water. The mud goes, and the cut stays dark to the bottom. The river has been in and out of this one all year. It is an honest old mark.
  too-dirty:
    The cut is packed with mud. You cannot see its edges.
  chisel-too-narrow:
    The chisel is too narrow for this cut, and nothing in the stone answers the nick.
  chisel-fits:
    You lay the edge in the white cut. It fits from side to side. The nick in the bronze sits over a small ridge the whole length of the stone. This chisel made this mark.
  wrong-tool:
    That did not cut anything.
  nothing-to-compare:
    There is nothing there to compare it with.
  no-jar:
    You have nothing to carry water in.
  jar-dry:
    The jar is empty.
  nothing-to-wash:
    Washing that would show you nothing.
  no-water-here:
    There is no river here to fill it from.
  jar-full-already:
    It is full already.
  jar-fills:
    You sink the jar in the river until it stops bubbling.
  nothing-to-fill:
    That will not hold water.
  list-last-year:
    Fourteen cubits, and a note: the poor were fed from the temple.
  list-this-year:
    There is no line yet. A space has been left for it, and somebody has ruled it very neatly.
  list-good-years:
    Sixteen comes up eleven times. Each time the next line down records a gift to the temple.
  signs-learned:
    You follow the rows with a finger. One stroke is one. A hoop is ten. A coil of rope is a hundred. It is the same counting as your own, in better clothes. You can read temple numbers now.
  table-too-hard:
    Every column is headed with strokes and hoops you cannot read.
  seasons-learned:
    With the numbers to hold on to, the rest gives way. A pool with lotus stalks is the season of flood, a house plan with a sprout is the season of growing, and rippled water with a pool is the harvest. The ochre dab is beside flood, second month, day twenty. You can read a temple date now.
  town-noise:
    Somebody nearby says the word sixteen, and somebody else agrees with it.
  temple-chant:
    Behind a wall the priests begin a slow hymn of thanks for the high water.
  bare-feet:
    The inner temple is for bare feet. You are wearing your sandals.

before the game starts
  change the player to Henu
  change the commission to sealed
