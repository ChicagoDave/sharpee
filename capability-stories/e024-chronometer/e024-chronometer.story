story
  title: The Chronometer
  id: e024-chronometer
  story-version: 1.0.0
  ifid: 7C1D5A90-3B62-4F0E-8E57-0E24C1794A16
  states: standing-on, launched
  use expanses
  use sailing
  use scoring
    rank "landsman" at 0
    rank "steady hand" at 20
    rank "navigator" at 45
  authors:
    Elegance Corpus
  description: The ship's clock has stopped, and nobody has told the captain.
  prologue:
    The South Pacific, 1794. The survey ship Lodestar is running east before a westerly wind, at night, in water nobody has charted well.

    You are assistant to the astronomer, Mr Halloran. Ten minutes ago you went to wind the chronometer, the one clock in the ship that keeps Greenwich time, and found it silent. It has been silent for two days. Mr Halloran turned his face to the bulkhead when you told him. Nobody has told the captain.

    Without Greenwich time there is no way to know how far east the ship has come. The reefs are to the east.

  on every turn while standing-on
    raise bells by 1

  on every turn while one chance in 14
    phrase ship-moves when the player is not in the Reef Water and standing-on

define counter bells

## The night runs on until the captain has ordered the cutter away.

define machine the night
  starts first-watch

  state first-watch
    when bells is at least 90: middle-watch

  state middle-watch
    on enter
      change the moon to climbing
      phrase middle-watch-called
    when bells is at least 170: morning-watch

  state morning-watch
    on enter
      change the moon to westering
      phrase morning-watch-called
    when bells is at least 230: surf-heard

  state surf-heard
    on enter
      phrase surf-warning
    when bells is at least 260: white-water

  state white-water
    on enter
      phrase last-warning
    when bells is at least 285: struck

  state struck, terminal
    on enter
      lose ship-struck

define phrase ship-moves, randomly
  The ship leans, thinks about it, and comes back. Everything that hangs swings with her.
or
  A long creak runs through the timbers from forward to aft, like somebody turning over in bed.
or
  She lifts to a sea, hangs a moment, and slides down the back of it.
or
  Somewhere a block knocks against a spar, twice, and stops.

## Instruments. Each says what it measures; some can spare a part and some cannot.

define trait instrument
  data
    measures: name

  after the player examining
    phrase what-it-measures with measure = its measures

define trait spare
  data
    part: entity
  spare states: complete, robbed

  on the player stripping while not the player holds the turnscrew
    refuse need-turnscrew

  on the player stripping while not the player holds it
    refuse need-it-in-hand

  on the player stripping while it is not complete
    refuse robbed-already

  on the player stripping while it is complete
    change it to robbed
    move its part to the player
    phrase part-comes-out with prize = its part

define trait needed-whole
  on the player stripping
    refuse cannot-spare

define action stripping
  grammar
    strip the target
    dismantle the target
    unscrew the target
    take apart the target
    take the target apart
  the target must be reachable
  default responses
    no answer:
      phrase nothing-to-strip

## The chronometer.

define trait clockwork
  on the player stripping while the chronometer is not sealed
    refuse already-open

  on the player stripping while not the player holds the turnscrew
    refuse need-turnscrew

  on the player stripping while the player holds the turnscrew
    change the chronometer to open
    change the chronometer to bared
    phrase clock-bared

  on the player winding while the chronometer is sealed
    refuse wind-sealed

  on the player winding while the chronometer is bared
    refuse wind-bared

  on the player winding while the chronometer is running or the chronometer is right
    refuse wind-running

  on the player winding while not (the chronometer is running or the chronometer is right)
    select on the chronometer's state
      when sprung
        change the chronometer to bared
        move the small spring to the player
        phrase spring-jumps
      when whole
        change the chronometer to running
        award clock-mended
        raise the assistant's standing by 1
        phrase clock-runs

  score clock-mended worth 10

define action winding
  grammar
    wind [up] the target
  the target must be reachable
  default responses
    no answer:
      phrase nothing-to-wind

extend action inserting
  grammar
    fit the item in the container
    fit the item into the container
    fit the item to the container

define action setting-the-hour
  grammar
    set [the] chronometer to eight
      means hour eight
    set [the] clock to eight
      means hour eight
    set [the] hands to eight
      means hour eight
    set [the] chronometer to eleven
      means hour eleven
    set [the] clock to eleven
      means hour eleven
    set [the] hands to eleven
      means hour eleven
    set [the] chronometer to three
      means hour three
    set [the] clock to three
      means hour three
    set [the] hands to three
      means hour three
  score hour-found worth 10

  on the player setting-the-hour while not the player can reach the chronometer
    refuse no-clock-here

  on the player setting-the-hour while the chronometer is right
    refuse clock-is-right

  on the player setting-the-hour while the chronometer is not running
    refuse hands-stand

  on the player setting-the-hour while the chronometer is running
    change the chronometer to right when hour is eight and the notebook is low
    change the chronometer to right when hour is eleven and the notebook is middling
    change the chronometer to right when hour is three and the notebook is wide
    phrase set-from-sight when the chronometer is right
    phrase set-by-guess when the chronometer is running
    award hour-found when the chronometer is right
    raise the assistant's standing by 1 when the chronometer is right

## A sight of the moon.

define action taking-a-sight
  grammar
    take [a] sight
    take [a] sight of [the] moon
    shoot [the] moon
    measure [the] moon
    measure [the] moon with [the] sextant
    measure [the] angle
    use [the] sextant

  on the player taking-a-sight while not the player holds the sextant
    refuse need-sextant

  on the player taking-a-sight while the player is not in the Open Decks
    refuse need-sky

  on the player taking-a-sight while the assistant is not taught
    refuse sight-means-nothing

  on the player taking-a-sight while not the player holds the silver watch
    refuse sight-goes-stale

  on the player taking-a-sight while the chronometer is right
    refuse no-more-sights

  on the player taking-a-sight while the chronometer is not right
    select on the moon's state
      when low
        change the notebook to low
        phrase sight-low
      when climbing
        change the notebook to middling
        phrase sight-middling
      when westering
        change the notebook to wide
        phrase sight-wide

## The lock on the captain's desk.

define action dialling
  grammar
    dial the number
    set [the] lock to the number
    set [the] wheels to the number
    set [the] brass lock to the number
    turn [the] lock to the number
  the number takes the rest of the line
  score desk-opened worth 10

  on the player dialling while not the player can reach the brass lock
    refuse no-lock-here

  on the player dialling while the brass lock is freed
    refuse lock-is-freed

  on the player dialling while the brass lock is not freed
    change the brass lock to freed when the number is 1612
    award desk-opened when the number is 1612
    raise the assistant's standing by 1 when the number is 1612
    phrase lock-gives when the number is 1612
    phrase lock-clicks when the number is not 1612

## Things the player must not be able to give away.

define trait kept
  on the player giving
    refuse keep-it

## The upper deck.

create the Open Decks
  a region

create the Quarterdeck
  a room
  in the Open Decks
  north to the Waist
  south to the Great Cabin through the cabin door

  The wheel, the binnacle lamp and two helmsmen who do not look round. The captain has the weather side to himself. A slate hangs by the binnacle.

  The waist of the ship is forward, to the north. The door of the great cabin is aft, to the south.

create a ladder aka hatch, ladders
  a thing, singular, scenery
  in the Waist and the Steerage and the Berth Deck and the Orlop

  Steep, worn hollow in the middle of every step, and used by everybody at a run.

create a slate aka log-slate, noon slate, chalk, noons, initials
  a thing, singular, scenery, readable with text "Noon latitudes, south. Monday 16.12, C.R. Tuesday 16.31, J.H. Wednesday 16.40, J.H."
  in the Quarterdeck

  Three noons in chalk, each with the initials of whoever took the sight. Monday, 16 degrees 12 south, C.R. Tuesday, 16 degrees 31 south, J.H. Wednesday, 16 degrees 40 south, J.H.

create a binnacle aka lamp, compass, wheel, helmsmen
  a thing, singular, scenery
  in the Quarterdeck

  The compass card sits under its small lamp, on east. The helmsmen hold it there.

create a cabin door aka door
  a door, singular

  White paint, a brass knob, and no sentry tonight.

create the Waist
  a room
  in the Open Decks
  north to the Forecastle
  up to the Maintop
  down to the Steerage

  The broad middle of the ship, with the cutter's empty chocks along the centre and coils of rope at every pin. The quarterdeck is aft, to the south, and the forecastle forward, to the north. A ladder goes below and the main shrouds go up.

  passage to the Ship's Side
    grammar
      climb over the side
      go over the side
      over the side
      climb down the side
      board the cutter
      enter the cutter
    blocked while standing-on: no-cutter-yet

create a rope aka coils, ropes, shrouds, chocks, pins
  a thing, singular, scenery
  in the Waist

  Every rope has its pin and every pin its rope, and a boatswain who can tell in the dark if you have moved one.

create the Forecastle
  a room
  in the Open Decks

  The bow drives up and falls, and the foam goes by on both sides with a pale light in it. The deck planks are wet and warm underfoot. The waist is aft, to the south.

create some deck planks aka deck, planks, plank
  a thing, plural of plank, scenery
  in the Forecastle
  states: untried, felt

  Teak, scrubbed white, trembling a little with the way of the ship.

  on the player touching
    phrase deck-first when the deck planks is untried
    phrase deck-again when the deck planks is felt
    change the deck planks to felt

create the Maintop
  a room
  in the Open Decks

  A railed platform a third of the way up the mast, with the whole dark plate of the sea tilting round it. The lookout is higher still, a voice and a pair of feet. The shrouds go down.

create a horizon aka lookout, sea, foam
  a thing, singular, scenery
  in the Open Decks

  Black water to a black edge, all the way round. To the east it looks exactly as it does to the west, which is the trouble with it.

create a moon aka star, regulus
  a thing, singular, scenery
  in the Open Decks
  states: low, climbing, westering

  A clean half moon, with the star Regulus some way off along the line of its horns. The gap between them opens as the night goes on.

create the Great Cabin
  a room
  south to the Stern Gallery

  A wide low room that the captain keeps as bare as a sum. There is a table with nothing on it, and against the side a desk with a brass lock. The door to the quarterdeck is north, and a glazed door south gives on the stern gallery.

create a captain's table aka table
  a thing, singular, scenery
  in the Great Cabin

  Bare mahogany, waxed.

create a captain's desk aka desk, chart desk, paper, note, slip, lid
  a container, singular, scenery, openable, starts closed
  in the Great Cabin

  A chart desk with a sloping lid. The lock is let into the lid, and a slip of paper is pasted beside it in the captain's upright hand: "The last noon I took with my own hand."

  on the player opening while the brass lock is not freed
    refuse desk-is-shut

create a brass lock aka lock, wheels
  a thing, singular, scenery
  in the Great Cabin
  states: fast, freed

  Four small brass wheels, each with the figures from nought to nine. You could set the lock to any four.

create a reef chart aka chart, map
  a thing, singular
  in the captain's desk

  A Spanish pilot's sketch, seventy years old and carefully inked. A line of reefs runs across it at 149 degrees west, drawn with the short angry strokes of a man who had seen them. Beside it the captain has written: "No observation given. Not to be relied on until I have a longitude of my own."

  on the player giving while the player is not in the Quarterdeck
    refuse keep-it

create the Stern Gallery
  a room

  A narrow balcony across the stern, wet with spray. The wake runs away west, faintly lit, as straight as the captain could wish. The great cabin is north.

create a wake aka spray
  a thing, singular, scenery
  in the Stern Gallery

  It goes back toward everything you know the position of.

## Below.

create the Steerage
  a room
  north to the Berth Deck
  south to the Gunroom

  The space at the foot of the ladder, with a lamp swinging on a short chain. The gunroom is aft, to the south, and the berth deck forward, to the north. The ladder goes up to the waist.

create a hanging lamp aka lamp, chain
  a thing, singular, scenery
  in the Steerage

  It keeps still, and the ship swings round it.

create the Gunroom
  a room
  west to the Assistant's Cabin
  east to the Astronomer's Cabin
  south to the Instrument Room

  The officers' mess: a long table, two benches, and a row of hooks for hats. Your own cabin is to the west and Mr Halloran's to the east. The instrument room is south, over the rudder.

create a gunroom table aka table, benches, hooks, hats
  a thing, singular, scenery
  in the Gunroom

  Scarred by a generation of penknives.

create the Assistant's Cabin
  a room

  Six feet by five, and yours. A cot, a shelf with a bar across it to keep the books in, and the gunroom to the east.

create a cot aka shelf
  a thing, singular, scenery
  in the Assistant's Cabin

  Narrow, damp, and out of the question tonight.

create an almanac aka tables, book, nautical almanac
  a thing, singular, readable, kept
  in the Assistant's Cabin

  The Nautical Almanac for the year, much thumbed. It has the moon in it, hour by hour, and the method for getting the time from her.

  on the player reading
    change the assistant to taught
    phrase almanac-text

define topics for the almanac
  about "moon", "lunars", "time", "greenwich", "angle", "angles", "method", "star":
    change the assistant to taught
    phrase almanac-text

create a silver pencil case aka pencil case, case, pencil
  a thing, singular
  in the Assistant's Cabin

  Your mother gave it to you on the quay at Deptford, and had your name put on it so that you would have to bring it home.

  on the player giving while the player is not in the Surgeon's Cabin
    refuse keep-it

create the Astronomer's Cabin
  a room

  As small as yours and much fuller. Books, stockings, a flute without its case. The gunroom is west.

create a clutter aka books, stockings, flute
  a thing, singular, scenery
  in the Astronomer's Cabin

  The belongings of a man who has not tidied for two days.

create a pedometer
  a thing, singular, instrument with measures paces, spare with part the small spring, kept
  in the Astronomer's Cabin

  A brass case like a fat watch, worn on the belt. It counts a walker's paces, and in a ship it counts nothing at all. Mr Halloran is very fond of it.

  on the player taking while Halloran is not told
    refuse halloran-keeps-it

create a small spring aka spring
  a thing, singular, kept

  A blued steel spiral no wider than your thumbnail.

  on the player taking while the small spring is in the chronometer
    refuse leave-it-in

create a brass screw aka screw
  a thing, singular, kept

  A screw you could lose in a ship's biscuit.

  on the player taking while the brass screw is in the chronometer
    refuse leave-it-in

create the Instrument Room
  a room

  The driest place in the ship, which is not saying much. The chronometer's box is bolted to a shelf in the middle. Racks round it hold the other instruments. You can hear the rudder working below. The gunroom is north.

create some racks aka shelf, rack, rudder, baize, clips
  a thing, plural of rack, scenery
  in the Instrument Room

  Green baize and brass clips, with a label for everything.

create a chronometer aka clock, ship's clock, hands, box
  a container, singular, instrument with measures hours, clockwork, openable, starts closed
  in the Instrument Room
  states, reversible: sealed, bared, sprung, whole, running, right

  A clock the size of a soup plate, slung face up in a square box so that it lies level whatever the ship does.

  phrase detail while the chronometer is sealed:
    The hands stand at ten minutes past four, and there is a dent in the rim. The back is held on by one small screw head.
  phrase detail while the chronometer is bared:
    The back is off. There is an empty place where a spring should sit, and an empty hole beside it for a screw.
  phrase detail while the chronometer is sprung:
    The new spring is in its place, with nothing yet to hold it there. The screw hole beside it is empty.
  phrase detail while the chronometer is whole:
    Spring and screw are both home. It wants winding.
  phrase detail while the chronometer is running:
    It is ticking. The hands go round from wherever they were, and do not yet mean anything.
  phrase detail while the chronometer is right:
    It is ticking, and it is right.

  on the player taking, pushing, pulling
    refuse clock-is-bolted

  on the player opening while the chronometer is not sealed
    refuse already-open

  on the player opening while not the player holds the turnscrew
    refuse need-turnscrew

  on the player opening while the player holds the turnscrew
    phrase clock-bared

  after the player opening
    change the chronometer to bared

  on the player closing
    refuse leave-the-back-off

  on the player inserting the small spring while the chronometer is sealed
    refuse still-sealed

  on the player inserting the small spring while the chronometer is not sealed
    phrase spring-goes-in

  after the player inserting the small spring
    change the chronometer to sprung

  on the player inserting the brass screw while the chronometer is sealed
    refuse still-sealed

  on the player inserting the brass screw while the chronometer is bared
    refuse screw-too-soon

  on the player inserting the brass screw while the chronometer is not bared
    phrase screw-goes-in

  after the player inserting the brass screw
    change the chronometer to whole

create a sextant
  a thing, singular, instrument with measures angles, needed-whole, kept
  in the Instrument Room

  The good one, by a London maker, with its mirrors bright.

  phrase cannot-spare:
    There is one good sextant in the ship and you are looking at it. You would need it tonight even if you did not need it always. The screws stay in.

create an octant aka old octant, quadrant
  a thing, singular, instrument with measures angles, spare with part the brass screw, kept
  in the Instrument Room

  An old wooden octant, warped past use. It is kept because it was the first instrument the ship ever had. The brass fittings are still sound.

create a barometer
  a thing, singular, instrument with measures weather, needed-whole
  in the Instrument Room

  A glass tube in a long brass coat, slung from the beam.

  on the player taking
    refuse barometer-stays

  phrase cannot-spare:
    The barometer has quicksilver in it, and is the only thing aboard that knows about hurricanes. Nobody would thank you.

create the Berth Deck
  a room
  north to the Galley
  east to the Sick Bay
  west to the Sail Room
  down to the Orlop

  Sixty hammocks slung fourteen inches apart, and nearly all of them full. The galley is north, the sick bay east and the sail room west. The steerage is south, and a hatch goes down.

create some hammocks aka hammock, sleepers, men
  a thing, plural of hammock, scenery
  in the Berth Deck

  They swing all together. Nobody has told the men anything either.

create the Galley
  a room

  The iron stove is banked for the night and still gives out heat. Pans knock softly on their rail. The berth deck is south.

create a stove aka pans, rail
  a thing, singular, scenery
  in the Galley

  A great black box, chained down.

create a lantern
  a thing, singular, light-source, starts unlit, kept
  in the Galley

  A horn lantern with a stub of candle in it.

create a bread room key aka key
  a thing, singular, kept
  in the Galley

  It has a wooden tag on it, burnt with the word BREAD.

create the Sail Room
  a room

  Spare canvas in rolls to the deckhead, smelling of flax and tar. The berth deck is east.

create a canvas aka rolls, sails
  a thing, singular, scenery
  in the Sail Room

  Enough to dress the ship twice.

create the Sick Bay
  a room
  south to the Surgeon's Cabin

  Six cots behind a canvas screen, all empty, with the sheets folded square. The berth deck is west. The surgeon's own cabin is south.

create some cots aka sheets, screen
  a thing, plural of cot, scenery
  in the Sick Bay

  The people here have been unusually healthy, and the surgeon has not.

create the Surgeon's Cabin
  a room

  A neat cabin with a bucket in it. The surgeon sits as upright as the ship will let him. The sick bay is north.

create a bucket
  a thing, singular, scenery
  in the Surgeon's Cabin

  You decide not to examine it closely.

create the Orlop
  a room
  east to the Carpenter's Shop
  north to the Cable Tier
  south to the Bread Room through the bread room door

  The lowest deck, below the waterline. The sea goes past on the other side of the planking, louder than it does above. The carpenter's shop is east, the cable tier north, and the bread room is behind a door to the south. The hatch goes up.

create a planking aka timbers
  a thing, singular, scenery
  in the Orlop

  Oak, and then ocean.

create a bread room door aka door
  a door, singular, openable, lockable with the bread room key, starts locked

  Lined with tin against the rats.

create the Carpenter's Shop
  a room

  A bench, a lamp, and a smell of shavings. Every tool has its outline painted on the bulkhead behind it. The orlop is west.

create a bench aka tools, tool, shavings, outlines, outline, apron, bulkhead
  a thing, singular, scenery
  in the Carpenter's Shop

  There is one outline with nothing in it, about the size of a finger. Tansy has the turnscrew in his apron.

create a turnscrew aka screwdriver
  a thing, singular, kept

  A watchmaker's turnscrew with a pear-wood handle, made by Tansy for spectacles.

create the Cable Tier
  a room

  The anchor cable lies here in coils as thick as your leg, still smelling of the last harbour. The orlop is south.

create an anchor cable aka cable, coils
  a thing, singular, scenery
  in the Cable Tier

  A hundred and twenty fathoms of it, and no use at all on a reef that comes up straight out of deep water.

create the Bread Room
  a room, dark

  Tin walls, stacked bags of biscuit, and a shelf of the wardroom's private stores. The door is north.

create a biscuit aka bags, bag
  a thing, singular, scenery
  in the Bread Room

  It has been round the Horn, and looks it.

create a ginger jar aka ginger, jar, preserved ginger
  a thing, singular
  in the Bread Room

  A blue and white jar of ginger preserved in syrup.

  on the player giving while the player is not in the Surgeon's Cabin
    refuse keep-it

## The people.

create Halloran aka mr halloran, astronomer
  a person, remorseful
  pronouns he
  in the Astronomer's Cabin
  counter standing starts 6
  states: evading, wavering, spent, told, owned-up
  never lies
  knows the-fall, witnessed, certain
  burdened by the-fall

  A long man folded onto a short cot. He taught you everything you know about the sky.

  phrase detail while Halloran is evading:
    He does not meet your eye.
  phrase detail while Halloran is wavering:
    He has begun to pick at the edge of the blanket.
  phrase detail while Halloran is owned-up:
    He is standing straighter than he has for days.
  phrase detail while Halloran is told:
    He looks like a man who has put down something heavy.

  goal own-up, high
    active when Halloran is told and clock-going
    move to the Quarterdeck

  on every turn while Halloran is told and Halloran is in the Quarterdeck and the player is in the Quarterdeck
    change Halloran to owned-up
    lower Halloran's standing by 3
    phrase halloran-owns-up

define condition clock-going: the chronometer is running or the chronometer is right

define topics for Halloran
  about "clock", "chronometer", "time", "dent":
    phrase halloran-evades when Halloran is evading
    phrase halloran-uneasy when Halloran is wavering
    phrase halloran-breaks when Halloran is spent
    phrase halloran-again when Halloran is told
    phrase halloran-lighter when Halloran is owned-up
    change Halloran to spent when Halloran is wavering
    change Halloran to wavering when Halloran is evading
  about "captain", "captain reeve", "reeve":
    phrase halloran-on-reeve
  about "pedometer":
    phrase halloran-keeps-it when Halloran is not told
    phrase halloran-gives-it when Halloran is told
  about "moon", "lunars":
    phrase halloran-moon-later when Halloran is not told
    phrase halloran-moon when Halloran is told

define greetings for Halloran
  first time: phrase halloran-greets
  on return: phrase halloran-greets-again

define conversation the-confession for Halloran
  opens when Halloran is spent
  beat:
    phrase he-dropped-it
  beat:
    phrase what-broke
  on parting:
    phrase halloran-lets-it-drop
  on resuming:
    phrase halloran-takes-it-up
  conclusion:
    change Halloran to told
    change the assistant to taught
    phrase the-moon-will-tell-you

create Captain Reeve aka captain, reeve
  a person
  pronouns he
  in the Quarterdeck
  states: curt, civil
  answers honestly
  knows the-longitude, assumed, believes

  A spare man in a plain coat, with a pencil behind his ear. He looks at you as if you were a column that might not add up.

  on the player showing the reef chart
    phrase reeve-no-figure when not clock-going
    phrase reeve-bad-figure when the chronometer is running
    phrase reeve-orders-cutter when the chronometer is right and standing-on
    phrase reeve-sends-you when launched
    award captain-convinced when the chronometer is right
    raise the assistant's standing by 2 when the chronometer is right and standing-on
    change Captain Reeve to civil when the chronometer is right
    change the story to launched when the chronometer is right

  on the player giving the reef chart
    phrase reeve-wants-to-see-it

  score captain-convinced worth 10

define topics for Captain Reeve
  about "clock", "chronometer":
    phrase reeve-told-clock when not clock-going
    phrase reeve-clock-going when clock-going
  about "reef", "reefs", "course", "ship", "danger":
    phrase reeve-no-feelings
  about "swell", "tama", "pilot tama", "pilot":
    phrase reeve-on-tama
  about "longitude", "our position", "position", "figure":
    phrase reeve-on-longitude when the chronometer is not right
    phrase reeve-wants-chart when the chronometer is right and standing-on
    phrase reeve-sends-you when the chronometer is right and launched
  about "halloran", "mr halloran":
    phrase reeve-on-halloran when Halloran is not owned-up
    phrase reeve-forgives when Halloran is owned-up
  about "noon", "slate":
    phrase reeve-on-noon
  about "desk", "chart", "lock":
    phrase reeve-on-desk

define greetings for Captain Reeve
  first time: phrase reeve-greets
  on return:
    phrase reeve-greets-again when standing-on
    phrase reeve-sends-you when launched

define manner for Captain Reeve
  when Captain Reeve is curt:
    beat "He does not take his eyes off the compass."
    beat "He looks at his pencil and not at you."
  when Captain Reeve is civil:
    beat "He gives you the whole of his attention, which is new."
    beat "He has turned his back on the compass to talk to you."

create Tama aka pilot, pilot tama, navigator
  a person
  pronouns he
  in the Forecastle
  counter standing starts 3
  is wary of the player
  knows the-longitude, inferred, certain
  score swell-learned worth 5

  A broad grey-haired man from Raiatea, barefoot, standing with his weight in his heels. His eyes are shut.

define topics for Tama
  about "swell", "sea", "deck", "waves", "passage", "rules":
    make Tama trust the player when the deck planks is felt
    make Tama stop being wary of the player when the deck planks is felt
    phrase tama-put-your-hand when the deck planks is untried
    phrase tama-teaches when the deck planks is not untried
    award swell-learned when the deck planks is felt
  about "longitude", "reef", "reefs", "our position", "where we are", "ship":
    phrase tama-said-once when Tama does not trust the player
    phrase tama-east when Tama trusts the player
  about "captain", "captain reeve", "reeve":
    phrase tama-on-reeve
  about "clock", "chronometer":
    phrase tama-on-clock
  about "raiatea", "home":
    phrase tama-on-raiatea

define greetings for Tama
  first time: phrase tama-greets
  on return: phrase tama-greets-again

create Bligh-Cole aka surgeon, surgeon bligh-cole, mr bligh-cole
  a person
  pronouns he
  in the Surgeon's Cabin
  mood resigned
  carries the silver watch
  states: queasy, settled

  A square, well-shaved man, the colour of a candle.

  phrase detail while Bligh-Cole is queasy:
    His lips are pressed together. A fine silver watch ticks on his waistcoat.
  phrase detail while Bligh-Cole is settled:
    There is some pink in him now.

  on the player giving the ginger jar
    phrase surgeon-eats

  after the player giving the ginger jar
    change Bligh-Cole to settled

  on the player giving the silver pencil case while Bligh-Cole is queasy
    refuse surgeon-too-sick

  on the player giving the silver pencil case while Bligh-Cole is not queasy
    phrase surgeon-trades

  after the player giving the silver pencil case
    move the silver watch to the player
    award watch-borrowed
    raise the assistant's standing by 1

  score watch-borrowed worth 10

define topics for Bligh-Cole
  about "watch", "silver watch", "his watch":
    phrase surgeon-too-sick when Bligh-Cole is queasy
    phrase surgeon-asks-pledge when Bligh-Cole is settled and Bligh-Cole has the silver watch
    phrase surgeon-has-lent when Bligh-Cole is settled and not Bligh-Cole has the silver watch
    Bligh-Cole asks the-pledge
  about "his stomach", "stomach", "seasickness", "sickness", "health", "ginger", "sea", "bucket":
    phrase surgeon-on-stomach when Bligh-Cole is queasy
    phrase surgeon-on-ginger when Bligh-Cole is settled
  about "clock", "chronometer", "captain":
    phrase surgeon-on-clock

define exchange the-pledge for Bligh-Cole, passive
  answer "silver pencil case", "pencil case", "my pencil case", "pencil":
    phrase surgeon-too-sick when Bligh-Cole is queasy
    phrase surgeon-hand-it-over when Bligh-Cole is settled and Bligh-Cole has the silver watch
    phrase surgeon-has-lent when Bligh-Cole is settled and not Bligh-Cole has the silver watch
  answer "almanac", "book":
    phrase pledge-almanac
  answer "lantern":
    phrase pledge-lantern
  answer "nothing", "no":
    phrase pledge-nothing

define greetings for Bligh-Cole
  first time: phrase surgeon-greets
  on return: phrase surgeon-greets-again

create a silver watch aka watch, surgeon's watch
  a thing, singular, kept

  A London watch with a second hand, set each noon to the ship's own time.

  phrase detail while the moon is low:
    It says a little after ten at night.
  phrase detail while the moon is climbing:
    It says one in the morning.
  phrase detail while the moon is westering:
    It says five in the morning.

create Obed Tansy aka tansy, carpenter
  a person
  pronouns he
  in the Carpenter's Shop
  mood cheerful
  carries the turnscrew

  A small bald man who planes things when he has nothing to mend.

  on the player asking Obed Tansy for the turnscrew while the player has the turnscrew
    refuse tansy-has-lent

  on the player asking Obed Tansy for the turnscrew while not the player has the turnscrew
    phrase tansy-lends
    move the turnscrew to the player

define topics for Obed Tansy
  about "turnscrew", "screwdriver", "tools", "clock":
    phrase tansy-lends when Obed Tansy has the turnscrew
    phrase tansy-has-lent when not Obed Tansy has the turnscrew
    move the turnscrew to the player when Obed Tansy has the turnscrew
  about "surgeon", "bligh-cole":
    phrase tansy-on-surgeon
  about "halloran", "mr halloran":
    phrase tansy-on-halloran
  about "tama", "pilot":
    phrase tansy-on-tama

define greetings for Obed Tansy
  first time: phrase tansy-greets
  on return: phrase tansy-greets-again

create the assistant
  a person, playable
  starts in the Gunroom
  counter standing starts 4
  states: green, taught
  carries the notebook

  Twenty-two years old, ink on both cuffs, and the only other person aboard who can work a sight.

create a notebook aka page
  a thing, singular, readable, kept
  states, reversible: blank, low, middling, wide

  Your working notebook.

  phrase detail while the notebook is blank:
    Tonight's page is empty.
  phrase detail while the notebook is low:
    Tonight's page says: moon to Regulus, 40 degrees exactly.
  phrase detail while the notebook is middling:
    Tonight's page says: moon to Regulus, 41 degrees 30.
  phrase detail while the notebook is wide:
    Tonight's page says: moon to Regulus, 43 degrees 30.

  on the player reading
    phrase page-blank when the notebook is blank
    phrase page-low when the notebook is low
    phrase page-middling when the notebook is middling
    phrase page-wide when the notebook is wide

## The passage. Every reach is one step of the cutter from the next.

create the Reef Water aka sea, water, reef
  an expanse
  size: 24 by 24
  wind: from west

  Black water, and the boat lying on her oars in it. {side-swell} {long-swell} {crossing-swell} {throat-swell} {inner-swell}

  landmarks
    the Ship's Side: 6, 6
    the Long Swell: 8, 8
    the Crossing: 8, 11
    the Throat: 6, 13
    the Inner Reach: 8, 15
    the Lagoon: 11, 15

create the Ship's Side
  a room
  seen from afar: the Lodestar's stern lamp
  up to the Waist, one-way

  The Lodestar's side goes up like a wall, with a ladder on it. She is hove to, and waiting for you. {side-swell}

create the Long Swell
  a room
  seen from afar: open black water

  Nothing in sight but the ship's stern lamp. {long-swell}

  after the player entering
    phrase long-swell

create the Crossing
  a room
  seen from afar: a patch of broken black water

  The water is confused here, and slaps at the planks. {crossing-swell}

  after the player entering
    phrase crossing-swell

create the Throat
  a room
  seen from afar: a dark gap

  You can hear surf on both sides. {throat-swell}

  after the player entering
    phrase throat-swell

create the Inner Reach
  a room
  seen from afar: smoother water

  The surf is behind you. {inner-swell}

  after the player entering
    phrase inner-swell

create the Lagoon
  a room
  seen from afar: still water

  Still water, deep and quiet, with stars in it. There is room here for ten ships. The Lodestar is out beyond the reef, waiting to be shown the way.

  after the player entering
    phrase lagoon-reached
    award passage-found
    raise the assistant's standing by 2

  score passage-found worth 10

create a cutter aka boat
  a vehicle, singular
  in the Reef Water at 6, 6
  movement: open
  carries: in
  drive: player
  commands: compass
  stride: 3 units
  sight: 1
  seen from afar: a low boat
  states: sound, scraped

  Four oars, a rag of sail, and a tiller with your hand on it.

  sailing
    0 to 44 degrees: 1 turn
    45 to 180 degrees: 1 turn
    calm: 1 turn

  on the player entering while Tama is wary of the player
    refuse no-pilot

  after the player entering
    move Tama to the cutter
    phrase cutter-boarded
    phrase side-swell

  on the player exiting while the cutter is not at the Ship's Side
    refuse no-swimming

  on the player steering while the cutter is within 0 of the Lagoon
    refuse nowhere-better

  after the player steering
    phrase coral-scrapes when not safe-course and the cutter is sound
    kill the player cutter-lost when not safe-course and the cutter is scraped
    change the cutter to scraped when not safe-course
    stop the cutter when not safe-course

define condition course-in: (the cutter is within 0 of the Ship's Side and the cutter is heading northeast) or (the cutter is within 0 of the Long Swell and the cutter is heading north) or (the cutter is within 0 of the Crossing and the cutter is heading northwest) or (the cutter is within 0 of the Throat and the cutter is heading northeast) or (the cutter is within 0 of the Inner Reach and the cutter is heading east)

define condition course-back: (the cutter is within 0 of the Long Swell and the cutter is heading southwest) or (the cutter is within 0 of the Crossing and the cutter is heading south) or (the cutter is within 0 of the Throat and the cutter is heading southeast) or (the cutter is within 0 of the Inner Reach and the cutter is heading southwest)

define condition safe-course: course-in or course-back

create a blue light aka signal, signal light, light, flare
  a thing, singular, light-source, starts unlit
  in the cutter

  A signal light in a wooden tube. It burns blue, for as long as it takes to say one thing.

  on the player taking
    refuse blue-light-stays

  on the player lighting while the cutter is not within 0 of the Lagoon
    refuse light-too-soon

  after the player lighting
    raise Tama's standing by 5
    phrase captains-book
    phrase book-yours with figure = the assistant's standing
    phrase book-halloran with figure = Halloran's standing
    phrase book-tama with figure = Tama's standing
    win ship-is-safe

create a tiller aka oars, oar, sail
  a thing, singular, scenery
  in the cutter

  You steer by naming a direction, and the boat's crew do the rest.

define phrase long-swell while the cutter is within 0 of the Long Swell
  Tama says: "The long one is still there. But there is a short one now, quick, slapping. The short one comes out of the south."

define phrase crossing-swell while the cutter is within 0 of the Crossing
  Tama says: "The short one has stopped. The long one has bent itself round the reef: now it comes from the southeast. And to the north I feel nothing. Nothing at all."

define phrase throat-swell while the cutter is within 0 of the Throat
  Tama says: "Loud, eh? Don't listen. There is a short one again, across the long one. It comes from the southwest."

define phrase inner-swell while the cutter is within 0 of the Inner Reach
  Tama says: "One swell, tired, a long one. It comes from the west. It has nothing left to hit."

define phrase side-swell while Tama is in the cutter and the cutter is within 0 of the Ship's Side
  Tama says: "One swell, and only one. It is long. It comes from the southwest, up under your left heel, and goes away in front of you."

define phrases en-US
  barometer-stays:
    It hangs from the beam, where it can be read, and there it stays.
  what-it-measures:
    It measures {verbatim:measure}.
  need-turnscrew:
    The screw heads are too small for a fingernail, a knife or a coin. It wants a proper turnscrew.
  need-it-in-hand:
    You would have to have it in your hands to do that.
  robbed-already:
    You have had what you needed out of it.
  part-comes-out:
    You ease the back off and turn it out into your palm: {the prize}.
  cannot-spare:
    It cannot be spared.
  nothing-to-strip:
    There is nothing in that which would come apart and be useful.
  already-open:
    The back is off it already.
  clock-bared:
    One screw, a quarter turn at a time, and the back lifts away. Inside, a spring has snapped clean across and a small screw has sheared at the neck. You pick out the pieces. Everything else looks whole.
  leave-the-back-off:
    You will want to see it go. Leave the back off for now.
  clock-is-bolted:
    The box is bolted to the shelf, and the shelf to the ship.
  nothing-to-wind:
    That has nothing in it to wind.
  wind-sealed:
    The key turns without biting. Something inside is broken, and winding will not mend it.
  wind-bared:
    There is no spring in it to take the winding.
  wind-running:
    It is wound.
  spring-jumps:
    You wind. With no screw to hold it, the little spring leaps out of the clock and hits you on the chin. You find it by feel, on the floor, and it is not hurt.
  clock-runs:
    You wind, and hold your breath. The balance swings over, swings back, and goes on. The chronometer is ticking.{br}
    It goes. It does not yet know what time it is, and now you will have to tell it.
  still-sealed:
    The back of the clock is still on.
  spring-goes-in:
    The spring sits down into the empty place as if it had been made for it.
  leave-it-in:
    It is where it belongs. Leave it.
  screw-too-soon:
    The screw holds a spring down, and there is no spring there yet.
  screw-goes-in:
    Three turns and it bites. The spring cannot jump now.
  no-clock-here:
    The chronometer is in the instrument room.
  clock-is-right:
    It is right. Take your hands off it.
  hands-stand:
    You could put the hands wherever you liked. It is not going, so they would only be wrong there.
  set-from-sight:
    You add the minutes the surgeon's watch has counted since the sight, and move the hands. That is the hour at Greenwich, at this moment, half the world away.{br}
    The chronometer is right. Two lines of working on the page give you the rest: ten hours behind Greenwich, 150 degrees west. The captain thinks he is at 154.
  set-by-guess:
    You move the hands. The clock takes the hour and goes on from there without complaint. A clock will believe anything; you had better be sure of it from a sight and the table.
  need-sextant:
    You have nothing in your hands to measure an angle with. The sextant is the thing for that.
  need-sky:
    You need the open sky for that.
  sight-means-nothing:
    You could measure the angle between the moon and a star to a hair. But you have never been taught what to do with it afterwards. Mr Halloran knows, and so does the almanac.
  sight-goes-stale:
    The moon will not hold still while you go below. Without a good watch in your pocket to count the minutes from the sight to the clock, the sight would be stale before you reached the ladder. The surgeon owns the best watch in the ship.
  no-more-sights:
    The chronometer has its hour. You need nothing more from the moon tonight.
  sight-low:
    You bring the moon down to the star, rock the sextant till they kiss, and look at the watch. The angle is 40 degrees exactly. You write it in the notebook.
  sight-middling:
    You bring the moon down to the star, rock the sextant till they kiss, and look at the watch. The angle is 41 degrees 30. You write it in the notebook.
  sight-wide:
    You bring the moon down to the star, rock the sextant till they kiss, and look at the watch. The angle is 43 degrees 30. You write it in the notebook.
  no-lock-here:
    There is no lock here to set.
  lock-is-freed:
    The lock is open already.
  lock-gives:
    One, six, one, two. The four wheels settle, and something behind them lets go. The desk is unlocked.
  lock-clicks:
    The wheels turn and click. Nothing else happens.
  desk-is-shut:
    The lid does not move. The lock wants four figures.
  keep-it:
    You may need that yet, and nobody here has asked for it.
  no-cutter-yet:
    The cutter is still inboard, and only the captain can order her down.
  deck-first:
    You crouch and lay your palm flat on the planks. At first it is only wet wood. Then you begin to have it: one long slow heave, coming up under the left side of the bow, and again, and again. And once, very small, a flutter that goes across it the wrong way.
  deck-again:
    The long heave, and the little flutter across it.
  middle-watch-called:
    Eight bells. Midnight has gone and the watch changes. From the masthead the lookout calls down: "Birds! Birds passing over us, going east to roost."{br}
    Birds roost on land.
  morning-watch-called:
    Eight bells again, and the morning watch comes up yawning. The lookout calls: "I smell something. Weed, maybe."
  surf-warning:
    A sound has got into the ship, under all her other sounds: a long low grinding, a good way ahead. It is surf. If the captain has no figure soon, it will be too late for one.
  last-warning:
    "White water!" the lookout screams. "White water ahead!" There are minutes left, and the captain is still waiting for a longitude.
  ship-struck:
    The Lodestar goes onto the reef at seven knots with all her people in her. She does it exactly as she did everything else, in good order, on the course she was given.
  almanac-text:
    You find the place. "THE TIME AT GREENWICH, FROM THE MOON. Measure with a sextant, from an open deck, the angle between the moon and the star. Count the minutes by a good watch until you come to your clock. Find the angle in the table, and set the clock to the hour beside it."{br}
    Tonight's rows read:{br}
    40 degrees 0: eight o'clock{br}
    41 degrees 30: eleven o'clock{br}
    43 degrees 30: three o'clock
  page-blank:
    Tonight's page is empty.
  page-low:
    "Moon to Regulus, 40 degrees exactly."
  page-middling:
    "Moon to Regulus, 41 degrees 30."
  page-wide:
    "Moon to Regulus, 43 degrees 30."
  halloran-greets:
    "Oh," says Halloran. "It's you. Is it late?"
  halloran-greets-again:
    Halloran shifts his feet to make room for you on the end of the cot.
  halloran-evades:
    "The clock? Clocks stop," says Halloran, to the bulkhead. "It is a thing they do."
  halloran-uneasy:
    "I said that it stopped. That is true. It did stop." He hears himself. "I would sooner you did not ask me again."
  halloran-breaks:
    He opens his mouth to say something easy, and cannot. He puts his hand over his eyes.
  he-dropped-it:
    "I dropped it," Halloran says. "Two nights ago. I had it out of its box, which I should not have. She rolled, and I dropped it, and it stopped, and I put it back." He stops there, and waits for you to say something.
  what-broke:
    "I heard it go. A spring, and then a screw. Quite small ones." He holds up finger and thumb. "Any instrument has a spring or a screw like them. My pedometer. That old octant. I lay here and thought of every one, and did not get up." He stops again.
  the-moon-will-tell-you:
    "But a clock that goes is not a clock that is right," says Halloran, and sits up. "For that you ask the moon. Measure from her to the star with the sextant, on the open deck, with a good watch in your pocket. The almanac has a table: this angle, that hour at Greenwich. Set the clock to it. I have done it a hundred times. Take the pedometer. Take anything."
  halloran-lets-it-drop:
    Halloran closes his mouth, and looks relieved, and then does not.
  halloran-takes-it-up:
    "I had not finished," says Halloran.
  halloran-again:
    "A spring and a screw," says Halloran. "The pedometer and the octant. Then the moon, for the hour. Go on; you have better hands than I have."
  halloran-lighter:
    "He was civil," says Halloran, wondering at it. "He wrote it down, and he was civil."
  halloran-on-reeve:
    "Reeve wants a number. If you bring him a feeling he will look at you as if you had brought him a fish."
  halloran-keeps-it:
    "Not that, if you please," says Halloran quickly. "That is mine. Leave it be." He is looking at the pedometer as if it might say something.
  halloran-gives-it:
    "Take it. It has a better spring than I have."
  halloran-moon-later:
    "Another night," says Halloran. "I will teach you lunars another night."
  halloran-moon:
    "Moon to star with the sextant, a good watch in your pocket, and the table in the almanac. Then set the clock."
  halloran-owns-up:
    Halloran is standing by the ladder with no hat on, working up to it. When he sees you he walks straight to the captain. "I dropped the chronometer, sir. Two nights ago. I told nobody. My assistant has mended it."{br}
    Captain Reeve looks at him for some time. "Two nights," he says. "Thank you, Mr Halloran. That is a true figure." He takes out his book and writes it down.
  reeve-greets:
    "Well?" says Captain Reeve.
  reeve-greets-again:
    "Have you a figure for me?" says Captain Reeve.
  reeve-sends-you:
    "You have done your sum," says Captain Reeve. "The rest is the pilot's trade. Over the side with you, and take him with you, and burn the blue light when you are in still water."
  reeve-told-clock:
    "Stopped," Captain Reeve repeats. He thinks about it for the time it takes the ship to rise and fall. "Then I have no longitude, and no reason to alter course. I turn the ship for a figure. Mend it, and bring me one."
  reeve-clock-going:
    "I hear that it goes. Going is not the same as right. If you have a longitude, show me where it puts us on a chart."
  reeve-no-feelings:
    "I have never altered this ship's course for a feeling," says Captain Reeve, "and I have had some very strong ones. She stands on until I have a figure."
  reeve-on-tama:
    "The pilot says we are further east than I think. I asked him how far. He said, 'Far.'" The captain lets the word stand by itself for a moment. "I cannot plot 'far'."
  reeve-on-longitude:
    "One hundred and fifty-four west, by the last reckoning. If you have a better, I should like to see the clock it came from."
  reeve-wants-chart:
    "One hundred and fifty," Captain Reeve says slowly. "Against what? Show me the reef on a chart, and I will believe you both."
  reeve-on-halloran:
    "Mr Halloran keeps the clock, and has kept his cabin since Tuesday. I do not guess at reasons."
  reeve-forgives:
    "He brought me a true figure, and I have never punished a man for that. It is in the book. It is also finished."
  reeve-on-noon:
    "The noons are on the slate. Mr Halloran took the last two. I trust the one I took."
  reeve-on-desk:
    "My desk opens to a number I am sure of. If you can work out which, you are welcome to what is in it. It is a poor chart. There is no longitude to lay it against."
  reeve-no-figure:
    Captain Reeve holds the chart to the binnacle lamp. "A reef at one hundred and forty-nine. And where are we? You do not know. Nor do I. Mend me the clock and I can use this."
  reeve-bad-figure:
    Captain Reeve sends a boy down for the chronometer's time, and works the sum on his cuff. "By this clock," he says, "we are in the middle of New South Wales. It goes, but it is not right. Take the hour from the moon and set it properly, and come back."
  reeve-orders-cutter:
    Captain Reeve sends a boy down for the chronometer's time, and works the sum on his cuff. He works it again. "One hundred and fifty west. The reef at one hundred and forty-nine." He puts the pencil back behind his ear, quite gently. "Fifty-seven miles at sunset, and we have been running at it since. Thank you. That is a figure."{br}
    Then, in a voice that reaches the masthead: "Heave to! Cutter away!"{br}
    "We cannot beat back against this wind," he tells you. "So there must be a way in, and you must find it. Take the pilot, if he will go with you. The boat is over the side from the waist. When you are in still water, burn the blue light and I will follow it."
  reeve-wants-to-see-it:
    "Show me," says Captain Reeve. "Hold it to the lamp."
  tama-greets:
    "You walk like someone in a hurry," says Tama, without opening his eyes.
  tama-greets-again:
    Tama lifts his chin a little, to show that he has heard you.
  tama-put-your-hand:
    "You want me to tell you about the swell," says Tama. "I told the captain. He wanted a number. Put your hand on the deck, there, and feel it. Then come and ask me."
  tama-teaches:
    Tama opens his eyes and looks at you. "So. You felt it. Then I will tell you three things, and you keep them.{br}
    "The long swell knows the way. Go where it is going, not where it comes from.{br}
    "When a short swell crosses it, that is the sea coming back off something hard. Turn your back on where the short one comes from.{br}
    "And flat water is coral. Never go to the flat."
  tama-said-once:
    "I said it once," says Tama. "I say a thing twice to people who listen."
  tama-east:
    "We are close," says Tama. "The little swell across the big one, that is land throwing the sea back. Tonight, tomorrow. Not the day after."
  tama-on-reeve:
    "He is a careful man. He is careful about the wrong thing."
  tama-on-clock:
    "It stopped?" Tama considers this. "It was only ever telling you about another place. I will not say anything. It is yours to say."
  tama-on-raiatea:
    "My father taught me there, lying on my back in the bottom of the canoe, so that I could not look. I was angry. Then I was not."
  surgeon-greets:
    "I am perfectly well," says Bligh-Cole, before you have said anything.
  surgeon-greets-again:
    "You again," says Bligh-Cole.
  surgeon-too-sick:
    "No," says Bligh-Cole through his teeth. "Whatever it is, no. Ask me when this room is level."
  surgeon-asks-pledge:
    "My watch," says Bligh-Cole, and lays a hand over it. "I do not lend without a pledge. Something you would come back for. What will you leave with me?"
  surgeon-has-lent:
    "You have it, and I have your pencil case. Bring back the one and you shall have the other."
  surgeon-on-stomach:
    "It is not seasickness," says Bligh-Cole. "Surgeons are not seasick. It is a disorder of the stomach which takes me at sea. Ginger would answer it, and mine is finished. There may be some in the bread room."
  surgeon-on-ginger:
    "Remarkable root," says Bligh-Cole. "I shall write a paper, and leave myself out of it."
  surgeon-on-clock:
    "I know nothing of clocks. I know my own watch, which I set by the captain's noon and which has not lost ten seconds since Deptford."
  surgeon-eats:
    Bligh-Cole looks at the jar, and at you, and shuts the door. He eats three pieces one after another, very fast. You both listen to the ship for a while.{br}
    "That," he says at last, "never happened. Thank you. Was there something you wanted?"
  surgeon-trades:
    Bligh-Cole turns the pencil case to the light and reads the name on it. "From your mother? Yes. You will come back for that." He unhooks the watch from its chain and puts it in your hand. "It is set to ship's time. Do not drop it."
  surgeon-hand-it-over:
    "Then give it to me," says Bligh-Cole, and holds out his hand, "and we have a bargain."
  pledge-almanac:
    "The ship's almanac is the ship's. You cannot pledge what is not yours."
  pledge-lantern:
    "A lantern. You would leave that and buy another."
  pledge-nothing:
    "Then I shall lend you nothing, and we are square."
  tansy-greets:
    "Come in, come in," says Tansy. "Mind the shavings. Nobody ever comes down here."
  tansy-greets-again:
    "There you are," says Tansy, and puts down his plane.
  tansy-lends:
    "The little turnscrew?" Tansy fishes it out of his apron and gives it to you. "Keep it out of the wet. Iron and damp, I tell them, iron and damp, and they leave my tools about like cutlery."
  tansy-has-lent:
    "You have it, or you had it. I can see the hole on the wall where it goes."
  tansy-on-surgeon:
    "Green as a gourd since we left port. It's ginger he wants. The wardroom keeps some in the bread room, and the key hangs in the galley. Take a light: it's black as your hat in there."
  tansy-on-halloran:
    "Heard something hit the deck in the instrument room, two nights back. Then nothing. It was the nothing that I noticed."
  tansy-on-tama:
    "He came down here once and put his ear to the planking for an hour. Then he thanked me and went up."
  no-pilot:
    You have one foot on the gunwale when you see there is nobody in the bow. The boat's crew are looking at you. "Where's the pilot?" says the stroke oar. "We'll not go in there blind."{br}
    Tama will not come for somebody who has never asked him about the swell and listened to the answer.
  cutter-boarded:
    Tama drops into the bow without a sound, sits down with his back against the planks, and shuts his eyes. The crew push off and hold her on the oars. You have the tiller.
  no-swimming:
    There is nothing out there to step onto.
  lagoon-reached:
    The boat stops moving. After so many days it feels like falling. Tama opens his eyes. "Flat," he says, "but deep. This is the other kind."{br}
    Out past the surf the Lodestar's lamp is waiting for a light to follow.
  coral-scrapes:
    The sea goes quiet round the boat, and then the coral takes hold of her: a long scrape under your feet, and a plank starts. The crew back water like madmen and drag her off to where she was. Water is coming in, slowly. "Once," says Tama. "She will not do that twice."
  cutter-lost:
    This time the coral does not let go. The started plank opens from end to end, and the sea comes in all at once and is warm. Tama's hand has you by the collar for a while, and then it does not.
  blue-light-stays:
    It is clamped to the gunwale, where it can be lit and not dropped.
  nowhere-better:
    You are in the only still water for fifty miles. Stay in it, and show the ship the way.
  light-too-soon:
    If you burn it here the ship will follow it here. Not until you are in still water.
  captains-book:
    The light burns blue on the still water. Out beyond the reef a gun answers, and the Lodestar's lamp begins to move.{br}
    She comes in at first light, following you turn for turn. That evening the captain opens his book, where everybody aboard has a figure against his name, and reads out three of them.
  book-yours:
    "The astronomer's assistant: {number:figure}."
  book-halloran:
    "Mr Halloran: {number:figure}."
  book-tama:
    "The pilot: {number:figure}." The captain looks at Tama. "Tell me what the swell was doing," he says, "and I will find a way to write it down."
  ship-is-safe:
    The Lodestar is safe at anchor, in a place that is not on any chart yet. You know exactly where it is.

before the game starts
  change the player to the assistant
