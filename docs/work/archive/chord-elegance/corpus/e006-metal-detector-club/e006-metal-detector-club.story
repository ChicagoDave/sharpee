story
  title: The Saturday Detectorists
  id: e006-metal-detector-club
  story-version: 1.0.0
  ifid: 164930E5-FF28-44D1-8E86-76A4DC9FA945
  states: one-saturday, over
  authors:
    The Corpus Writers
  description: A small club, a missing cup, and three gates to shut.
  prologue:
    The Addlestock Saturday Detectorists have found one thing worth finding
    in forty years, and it was in all the papers, or at any rate in the
    [em:Addlestock Advertiser]. It was a silver cup, no bigger than an egg.

    On Thursday night somebody took it out of its case in the village hall.
    On Friday morning there was a note under the door. Today is Saturday. You
    have been a member for nine days, you have a borrowed detector and a new
    trowel, and nobody has told you not to help.
  on every turn while the player is in Long Acre and one chance in 5
    phrase rooks-talk
  end on
  on every turn while the player is in Withy Bottom and one chance in 5
    phrase water-talks
  end on
  on every turn while gwyn-with-you and Gwyn is not here
    move Gwyn here
    phrase gwyn-follows
  end on
  on every turn while any stray-gate and Tam is watchful
    each stray-gate
      change the match to closed
    end each
    change Tam to barring
    phrase tam-bars
    move Tam to the Farmyard
    move the player to the Farmyard
  end on
  when boiling expires
    change the tea urn to off
    move the mug of tea to the Kitchen
    phrase urn-clicks-off when the player is in the Hall Building
  end when

## What counts as leaving a gate: it stands open, and you are no longer
## beside it. Once Tam trusts you he stops counting.

define condition stray-gate: it is a farm-gate and it is open and it is not here and Tam is not trusting

define condition gates-well-kept: the yard gate is shut-behind and the middle gate is shut-behind and the yard gate is closed and the middle gate is closed

define condition gwyn-with-you: Gwyn is coming or Gwyn is proud

define condition proof-against-gwyn: the player has examined Gwyn's boots and the player has examined the boot print

define condition one-room-off: the player is in the Old Oak or the player is in the Stream Bank

define condition over-the-cup: the player is in the Hummock and the detector is deep and the silver cup is buried

## Tam's patience. The second stray gate is dealt with in the header, where
## he can walk you off the land before the turn is over.

define machine permission
  starts granted

  state granted
    when any stray-gate: warned

  state warned
    on enter
      each stray-gate
        change the match to closed
      end each
      change Tam to watchful
      phrase tam-warns
    end on
    when Tam is barring: barred

  state barred
    when event sorry-said: forgiven

  state forgiven
    on enter
      change Tam to easy
    end on
    when any stray-gate: lost

  state lost, terminal
    on enter
      lose off-the-land
    end on
end machine

define timer boiling
  ticking
  muttering
  rattling
end timer

define timer bale-count for Tam
  counting
  counting-again
end timer

define sound tone-low

define sound tone-fair

define sound tone-falling

define sound tone-sings

## Things that are the same wherever they are met.

define trait farm-gate
  states, reversible: untried, shut-behind

  on the player opening
    refuse when Tam is barring: tam-reaches-over
  end on

  after the player closing
    change it to shut-behind
  end after
end trait

define trait porch-boots
  on the player taking, wearing, pushing
    refuse not-your-boots
  end on
end trait

define trait buried-signal
  data
    find: entity
  states: loaded, dug

  on the player digging
    refuse when it is dug: already-dug
    the player must have the trowel: need-trowel
    change it to dug
    move its find to the player
    phrase furrow-yields
  end on

  on the player sweeping-over
    refuse when it is dug: hole-is-quiet
    phrase signal-noise
    phrase noise-means-nothing when not the newcomer knows the tones
    phrase signal-meaning when the newcomer knows the tones
  end on
end trait

define trait suspect
  on the player accusing
    phrase accused-answer
  end on

  on the player giving
    refuse gift-refused
  end on
end trait

define trait club-kit
  on the player giving
    refuse you-will-need-it
  end on
end trait

define trait guilty
  on the player accusing
    phrase gwyn-denies when not proof-against-gwyn and gwyn-has-not-owned-up
    phrase gwyn-owned-already when not gwyn-has-not-owned-up
    phrase gwyn-owns-up when proof-against-gwyn and gwyn-has-not-owned-up
    move the iron key to the player when proof-against-gwyn and gwyn-has-not-owned-up
    change Reverend Oduya to unburdened when proof-against-gwyn and gwyn-has-not-owned-up
    change Gwyn to owned-up when proof-against-gwyn and gwyn-has-not-owned-up
  end on
end trait

## New verbs.

define action sweeping
  grammar
    sweep [here]
    sweep around
    sweep with [the] detector
    detect
  the player must have the detector: need-detector
  phrase sweep-drains when not the player is in Long Acre and not the player is in Withy Bottom
  phrase sweep-ridge when the player is in the Ridge
  phrase sweep-stubble when the player is in Long Acre and not the player is in the Ridge
  phrase too-deep when the player is in Withy Bottom and the detector is shallow
  phrase hum-is-low when the player is in the Gate End and the detector is deep
  play sound tone-low when the player is in the Gate End and the detector is deep
  phrase hum-climbs when one-room-off and the detector is deep
  play sound tone-fair when one-room-off and the detector is deep
  phrase hum-sags when the player is in the Willows and the detector is deep
  play sound tone-falling when the player is in the Willows and the detector is deep
  phrase detector-sings when over-the-cup
  play sound tone-sings when over-the-cup
  phrase hole-is-quiet when the player is in the Hummock and the silver cup is not buried

define action sweeping-over
  grammar
    sweep [over] the target
    scan the target
  the target must be reachable
  the player must have the detector: need-detector
  otherwise refuse sweep-nothing-there

define action digging-down
  grammar
    dig [here]
    dig [a] hole
    dig with [the] trowel
  the player must have the trowel: need-trowel
  refuse when the player is in Long Acre: which-furrow
  the player must be in the Withy Bottom: not-here
  refuse when the player is in the Hummock and the detector is shallow: where-to-start
  refuse when the silver cup is not buried: nothing-more
  phrase wet-hole when not the player is in the Hummock
  move the silver cup to the player when over-the-cup
  phrase you-dig-it-up when over-the-cup
  change the silver cup to found-by-you when over-the-cup

define action accusing
  grammar
    accuse the person
    accuse the person of theft
  the person must be reachable
  otherwise refuse cannot-accuse

define action fitting
  grammar
    fit or screw the item
    fit or screw the item on [to] [the] detector
    fit or screw the item to [the] detector
  the item must be held
  otherwise refuse will-not-fit

define trait screw-on
  on the player fitting, tying
    the player must have the detector: need-detector
    change the detector to deep
    remove it
    phrase coil-fitted
  end on
end trait

## The village hall.

create the Hall Building
  a region

create Long Acre
  a region

create Withy Bottom
  a region

create the Hall Porch aka porch
  a room
  in the Hall Building
  north to the Village Hall
  south to the Village Green

  A tiled porch with a boot rack down one side and a notice board down the
  other. The rule about boots is older than the hall. The hall is north and
  the green is south.

create the boot rack aka rack, tape, strip of tape
  a supporter, singular, scenery
  in the Hall Porch

  Four pairs today. Each has a strip of tape with a name on it: Pauline,
  Gwyn, Nesta, and Rev. Oduya. Your own are on your feet, because nobody
  has made you a strip of tape yet.

create Pauline's boots
  a thing, plural, proper, scenery, porch-boots
  in the Hall Porch

  Lace-up walking boots, white with chalk to the third eyelet. The chalk is
  up on the downs, a long way from any gate of Tam's.

create Reverend Oduya's boots aka Reverend's boots, vicar's boots
  a thing, plural, proper, scenery, porch-boots
  in the Hall Porch

  Old army boots, black with crumbly churchyard soil. There are grass
  clippings in the laces.

create Nesta's boots aka pink wellingtons, wellies
  a thing, plural, proper, scenery, porch-boots
  in the Hall Porch

  Pink wellingtons with blue clay on them. The soles are quite smooth, and
  have been for years.

create Gwyn's boots
  a thing, plural, proper, scenery, porch-boots
  in the Hall Porch

  Green wellingtons with blue clay up to the ankle. When you tip one over,
  there is a bottle top wedged hard into the left heel, crimped edge out.

create the notice board aka board, notices, rota, tortoise
  a supporter, singular, scenery
  in the Hall Porch

  A rota for the hoover, a card about a lost tortoise, and one drawing pin
  holding up the note.

create the note
  a thing, singular, readable with text "SORRY. IT IS BACK IN THE GROUND."
  on the notice board

  Block capitals on the back of a raffle ticket: SORRY. IT IS BACK IN THE
  GROUND. One corner has a thumbprint on it in blue clay, dried hard.

create the club rules aka rules, card
  a thing, plural, readable with text "1. SHUT THE GATE. 2. FILL THE HOLE. 3. NO KEY WITHOUT SILVER. 4. BOOTS OFF."
  on the notice board

  A laminated card. One: shut the gate. Two: fill the hole. Three: no key to
  the cupboard for a member who has not found silver. Four: boots off.

create the Village Hall aka hall
  a room
  in the Hall Building
  east to the Kitchen
  west to the Committee Room

  A long room with a badminton court painted on the floor and stacking
  chairs round the walls. A glass display case stands by itself under the
  clock. The kitchen is east, the committee room west, and the porch south.

create the display case aka case, glass case
  a container, singular, scenery, transparent, openable, starts closed
  in the Village Hall
  holds 1

  A glass case with a brass plate: THE ADDLESTOCK CUP. FOUND BY THE CLUB IN
  WITHY BOTTOM.

  phrase detail while the silver cup is buried:
    On the green felt there is a round mark the size of an egg-cup, and no
    cup.

create the badminton court aka court, floor
  a thing, singular, scenery
  in the Village Hall

  The lines are worn through where people serve.

create the clock
  a thing, singular, scenery
  in the Village Hall

  It has said ten to four since the jubilee.

create the stacking chairs aka chairs
  a thing, plural, scenery
  in the Village Hall

  Orange, and every third one wobbles.

create the Kitchen
  a room
  in the Hall Building

  A narrow kitchen with a hatch, a steel sink, and a tea urn as big as a
  small boy. The hall is back to the west.

create the tea urn aka urn
  a thing, singular, scenery, switchable, starts off
  in the Kitchen

  It has a dent, a tap and a red light, and it answers to nobody but Nesta.

  on the player switching_on, switching_off
    refuse nestas-urn
  end on

create the sink aka hatch
  a thing, singular, scenery
  in the Kitchen

  Clean enough to christen somebody in.

create the mug of tea aka mug, tea
  a thing, singular of mugs of tea, drinkable

  Strong, brown, and hot. The mug says WORLD'S BEST GRANDAD.

create the Committee Room
  a room
  in the Hall Building

  A small cold room with a table, a map of the parish drains, and a steel
  cupboard with three locks, one above another. The hall is east.

create the club table aka table
  a supporter, singular, scenery
  in the Committee Room

  Someone has carved a very small detector into one corner.

create the drains map aka drains
  a thing, singular, scenery
  in the Committee Room

  The parish drains, in four colours. The club knows them well. They all
  beep.

create the steel cupboard aka cupboard
  a container, singular, scenery, openable, starts closed
  in the Committee Room

  Grey steel, with a top lock, a middle lock and a bottom lock. The club had
  a falling-out in 1994 and this was the settlement: three members, a key
  each.

  on the player opening
    the top lock must be unlocked: top-lock-holds
    the middle lock must be unlocked: middle-lock-holds
    the bottom lock must be unlocked: bottom-lock-holds
  end on

  on the player unlocking
    refuse which-lock
  end on

create the top lock
  a thing, singular, scenery, lockable with the brass key, starts locked
  in the Committee Room

  A brass lock, polished.

create the middle lock
  a thing, singular, scenery, lockable with the iron key, starts locked
  in the Committee Room

  An iron lock with a bottle-top scratch beside the keyhole.

create the bottom lock
  a thing, singular, scenery, lockable with the tin key, starts locked
  in the Committee Room

  A cheap tin lock, the sort you find on a money box.

create the deep coil aka coil
  a thing, singular, screw-on, club-kit
  in the steel cupboard

  A search coil the size of a dustbin lid, wrapped in a towel. It screws on
  to any of the club's detectors, and it hears down past three feet.

create the brass key
  a thing, singular, club-kit

  Polished, with a paper tag: P. CROFT, CHAIR.

create the iron key
  a thing, singular, club-kit

  It is warm, and a bit rusty, and tied to a bottle top.

create the tin key
  a thing, singular, club-kit

  A little tin key on a loop of black cotton.

## The village.

create the Village Green aka green
  a room
  west to the Bus Shelter
  east to Church Lane
  south to the Farm Track

  A triangle of grass with a pump that does not pump and a bench nobody has
  the nerve to sit on. The hall is north, the bus shelter west, Church Lane
  east, and the farm track goes off south between hedges.

create the pump
  a thing, singular, scenery
  in the Village Green

  Painted shut in 1970, and painted again every spring.

create the bench aka brass plate
  a thing, singular, scenery
  in the Village Green

  A brass plate says it is for MAUD, WHO LIKED IT QUIET.

create the Bus Shelter aka shelter
  a room

  Three brick walls and a wooden seat. The timetable has been replaced by a
  drawing of a bus. The green is east.

  on the player saying_yes while Gwyn is owned-up
    change Gwyn to coming
    phrase gwyn-comes
  end on

  on the player saying_no while Gwyn is owned-up
    phrase gwyn-stays
  end on

create the timetable aka drawing
  a thing, singular, scenery
  in the Bus Shelter

  It is quite a good bus.

create the wooden seat aka seat
  a thing, singular, scenery
  in the Bus Shelter

  Worn into one hollow, about the width of Gwyn.

create the biscuit tin aka tin, bottle tops
  a thing, singular, scenery
  in the Bus Shelter

  Four hundred and six bottle tops, sorted by brewery and then by date. Some
  of the breweries have been gone a hundred years. Whatever else this is, it
  is not careless.

create Church Lane
  a room
  north to the Churchyard

  A lane with a high flint wall on one side and hollyhocks on the other. The
  churchyard gate is north and the green is west.

create the hollyhocks aka flint wall, wall, flowers
  a thing, plural, scenery
  in the Church Lane

  They lean out to see who it is.

create the Churchyard
  a room
  east to the Church

  Leaning stones, a yew tree, and half the grass cut. The soil in the bare
  patches is black and crumbly. The church door is east and the lane is
  south.

create the yew tree aka yew, tree
  a thing, singular, scenery
  in the Churchyard

  Older than the church, and in better repair.

create the mower
  a thing, singular, scenery
  in the Churchyard

  A petrol mower, ticking as it cools. It has been stopped in the middle of
  a row.

create the gravestones aka stones, soil, grass, grass clippings
  a thing, plural, scenery
  in the Churchyard

  Crofts, Pikes and Tams, mostly, on top of one another.

create the Church
  a room
  north to the Vestry

  Whitewash, cool air and eleven pews. A hymn board still shows last
  Sunday's numbers. The vestry is north and the churchyard is west.

create the hymn board
  a thing, singular, scenery
  in the Church

  212, 40, 406. The last one has made someone laugh in church, and you can
  guess who.

create the pews
  a thing, plural, scenery
  in the Church

  Someone has embroidered a hassock with a metal detector.

create the hassock
  a thing, singular
  in the Church

  A kneeler with a metal detector worked on it in wool, and the words SEEK
  AND YE SHALL.

create the Vestry
  a room

  A cupboard of a room, smelling of candle ends. A tithe map is spread on
  the chest. The church is south.

create the parish chest aka chest
  a supporter, singular, scenery
  in the Vestry

  Oak, iron-bound, and empty since the bank opened.

create the tithe map
  a thing, singular, readable with text "A PLAN OF THE PARISH OF ADDLESTOCK, WITH THE NATURE OF ITS SOILS."
  on the parish chest

  Every field in the parish, with a note of its soil in brown ink. You could
  look up a field or a soil in it.

define topics for the tithe map
  about "blue clay", "clay", "withy bottom", "blue": phrase map-clay
  about "chalk", "downs": phrase map-chalk
  about "long acre", "loam", "ewe pasture": phrase map-loam
  about "churchyard", "black soil", "soil": phrase map-black
end topics

## The farm.

create the Farm Track aka track
  a room
  south to the Farmyard

  Two ruts and a stripe of grass. The farmyard is south and the village is
  north. A board says PLEASE SHUT THE GATE, and a second board under it says
  I MEAN IT.

create the boards aka sign, signs
  a thing, plural, scenery
  in the Farm Track

  The second board is newer, and the paint is redder.

create the Farmyard aka yard
  a room
  east to the Barn
  south to the Top of Long Acre through the yard gate

  Concrete, straw, and a quad bike with a dog-shaped dent in its seat. The
  barn is east. The yard gate, in the south wall, leads to the fields.

  on the player saying_sorry while Tam is barring
    emit sorry-said
    phrase tam-forgives
  end on

create the quad bike aka quad, bike, straw, seat
  a thing, singular, scenery
  in the Farmyard

  The engine is warm. It is always warm.

create the Barn
  a room

  Bales to the roof and light coming through the boards in stripes. The yard
  is west.

create the bales aka hay, straw
  a thing, plural, scenery
  in the Barn

  They have been stacked by someone who minds about corners.

create the yard gate
  a door, singular, openable, farm-gate

  A five-barred gate with a loop of orange twine.

create the middle gate
  a door, singular, openable, farm-gate

  A steel gate on a long hinge. It swings by itself if you let it.

create the bottom gate aka chain
  a door, singular, openable, lockable with the gate key, starts locked, farm-gate

  An oak gate, grey with age. Withy Bottom is on the other side of it.

  phrase detail while the bottom gate is locked:
    It has a chain on it, and a padlock.

create the Top of Long Acre aka top
  a room
  in the Long Acre
  south to the Ewe Pasture through the middle gate
  east to the Ridge
  west to the Dewpond

  The high end of a barley field, cut to stubble. The ridge is east and the
  dewpond west. The yard gate is north, and the middle gate is south.

create the barley stubble aka stubble, barley
  a thing, singular, scenery
  in the Long Acre

  It crunches, and it gets in your socks.

create the rooks
  a thing, plural, scenery
  in the Long Acre

  Forty or so, walking about like a jury.

create the Ridge
  a room
  in the Long Acre

  The plough has turned up something here once: broken tile, oyster shell, a
  bit of pipe. Three furrows look worth a sweep, a left furrow, a middle
  furrow and a right furrow. The rest of the field is west.

create the broken tile aka shell, pipe, oyster shell
  a thing, singular, scenery
  in the Ridge

  People have been dropping things here for two thousand years.

create the left furrow
  a thing, singular, scenery, diggable with the trowel, buried-signal with find the horseshoe
  in the Ridge

  A furrow like the others.

  phrase furrow-yields:
    You dig, and turn up half a horseshoe. You fill in the hole.
  phrase signal-noise:
    Over the left furrow the detector grunts, low and rude.
  phrase signal-meaning:
    A grunt is iron.

create the middle furrow
  a thing, singular, scenery, diggable with the trowel, buried-signal with find the bottle top
  in the Ridge

  A furrow like the others.

  phrase furrow-yields:
    You dig, and turn up a bottle top. You begin to see how a man might get
    to four hundred and six. You fill in the hole.
  phrase signal-noise:
    Over the middle furrow the detector chirps like a cheap toy.
  phrase signal-meaning:
    A chirp is a bottle top.

create the right furrow
  a thing, singular, scenery, diggable with the trowel, buried-signal with find the silver penny
  in the Ridge

  A furrow like the others.

  phrase furrow-yields:
    You dig with your fingers for the last inch. It is a silver penny, seven
    hundred years old, and it weighs nothing. You fill in the hole twice, to
    be sure.
  phrase signal-noise:
    Over the right furrow the detector rings, small and clean.
  phrase signal-meaning:
    A clear ring is silver.

create the horseshoe
  a thing, singular

  Half of one, and mostly rust.

create the bottle top
  a thing, singular

  A crimped bottle top from a brewery you have never heard of.

create the silver penny aka penny
  a thing, singular of silver pennies

  A silver penny as thin as a leaf, with a long cross on one side and a
  startled king on the other.

create the Dewpond aka pond
  a room
  in the Long Acre

  A round pond lined with straw and chalk. There is a duck. The rest of the
  field is east.

create the duck
  a thing, singular, scenery
  in the Dewpond

  It has the pond to itself and means to keep it.

create the Ewe Pasture aka pasture
  a room
  south to the Drove
  east to the Hurdle Pen

  Short turf, and thirty ewes who all look up at once. The middle gate is
  north, a hurdle pen is east, and a green lane goes on south.

create the ewes aka sheep, ewe
  a thing, plural of ewe, scenery
  in the Ewe Pasture

  They look from you to the gate, and back to you.

create the Hurdle Pen aka pen
  a room

  A square of wattle hurdles, with a bucket. The pasture is west.

create the bucket aka hurdles
  a thing, singular, scenery
  in the Hurdle Pen

  It has been licked very clean.

create the Drove
  a room
  south to the Gate End through the bottom gate

  A sunken green lane under hazels. It goes north to the pasture. The bottom
  gate is south, and the ground in front of it is wet blue clay with one
  good boot print in it.

create the boot print aka print, footprint, blue clay, clay
  a thing, singular, scenery
  in the Drove

  A left boot, heading for Withy Bottom and in a hurry. In the heel there is
  a round mark with a crimped edge, as neat as a stamp.

create the hazels
  a thing, plural, scenery
  in the Drove

  The nuts went to the squirrels weeks ago.

create the Gate End
  a room
  in the Withy Bottom
  west to the Willows
  south to the Old Oak

  Rushes and standing water. Every step brings up blue clay. Willows are
  west, a dead oak is south, and the bottom gate is north.

create the rushes aka clay, blue clay, water
  a thing, plural of rush, scenery
  in the Withy Bottom

  Wet, all of it, and blue underneath.

create the Willows
  a room
  in the Withy Bottom
  south to the Stream Bank

  Pollard willows, like a row of fists. The gate end is east and you can
  hear the stream to the south.

create the pollard willows aka willow
  a thing, plural of pollard willow, scenery
  in the Willows

  Each has a small fern growing out of its head.

create the Stream Bank aka bank
  a room
  in the Withy Bottom
  east to the Old Oak

  A slow brown stream with cress in it. The willows are north and the oak is
  east.

create the stream aka cress
  a thing, singular, scenery
  in the Stream Bank

  It is in no hurry.

create the Old Oak
  a room
  in the Withy Bottom
  east to the Hummock

  A dead oak, white as a bone, stands on its own. The gate end is north, the
  stream bank west, and there is a hummock to the east.

create the dead oak aka oak
  a thing, singular, scenery
  in the Old Oak

  Lightning, long ago. Something lives in it now, and stops moving when you
  look.

create the Hummock
  a room
  in the Withy Bottom

  A low grassy hump, the only dry place in the field, and as long as a bus.
  From here you cannot see the village lamp. The oak is west.

create the silver cup aka cup
  a thing, singular
  states: buried, found-by-you, found-by-gwyn

  A plain silver cup, no bigger than an egg. There is a thumb-sized dent on
  one side, and when you hold it your thumb goes there.

  on the player giving to Gwyn
    refuse gwyn-and-the-cup
  end on

  after the player inserting the display case
    change the story to over
    win cup-home when the silver cup is found-by-you
    win gwyns-find when the silver cup is found-by-gwyn
  end after

create the detector aka loaner, stem, speaker, metal detector
  a thing, singular, club-kit
  states: shallow, deep

  The club's loaner: a long stem, a round coil, and a speaker mended with
  tape. SWEEP uses it where you stand, and SWEEP followed by the name of a
  thing uses it on that.

  phrase detail while the detector is deep:
    The deep coil is screwed on to the end of it, and it drags at your arm.

create the trowel
  a thing, singular

  New, and far too shiny.

  on the player giving to Gwyn
    the Gwyn must be coming: gwyn-no-trowel
    the player must be in the Hummock: gwyn-not-yet
    the detector must be deep: gwyn-not-yet
    the silver cup must be buried: nothing-more
  end on

  after the player giving to Gwyn
    change the silver cup to found-by-gwyn
    move the silver cup to the player
    change Gwyn to proud
    phrase gwyn-digs-it-up
  end after

## The members.

create Pauline aka chair, chairwoman
  a person, proper, suspect
  pronouns she
  in the Village Hall
  mood calm
  never lies
  temperament duty over fear
  feels dislikes toward Gwyn
  states: brisk, impressed

  Pauline Croft, in the chair for nineteen years. She has a clipboard, and
  the clipboard has a pencil on a string.

  after the player showing the silver penny while Pauline is brisk
    change Pauline to impressed
    move the brass key to the player
    phrase pauline-hands-key
  end after

  after the player showing the horseshoe
    phrase pauline-iron
  end after

  after the player showing the bottle top
    phrase pauline-bottle-top
  end after

  phrase gift-refused:
    "It's yours," says Pauline. "I only need to be shown things."

  phrase accused-answer:
    "I chair the committee that owns it," says Pauline. "I should have had to
    fill in a form." She writes your name on the clipboard, and underlines
    it.

create the clipboard aka pencil
  a thing, singular, scenery
  in the Village Hall

  Members, dates, finds. Beside Gwyn's name the word TOP is written four
  hundred and six times.

define manner for Pauline
  when Pauline is calm:
    beat "She ticks something."
    beat "She looks at you over the clipboard."
    beat "She straightens a chair that was straight."
end manner

define greetings for Pauline
  first time: phrase pauline-hello
  on return:
    phrase pauline-again when Pauline is brisk
    phrase pauline-again-warmly when Pauline is impressed
end greetings

define initiative for Pauline
  on silence:
    phrase pauline-remarks
end initiative

define topics for Pauline
  about "note", "cup", "silver cup", "theft", "thief": phrase pauline-cup
  about "key", "keys", "brass key", "cupboard":
    phrase pauline-key-no when Pauline is brisk
    phrase pauline-key-yes when Pauline is impressed
  about "gwyn": phrase pauline-gwyn
  about "tam", "gates": phrase pauline-tam
  about "rules", "club rules": phrase pauline-rules
  about "nesta": phrase pauline-nesta
  about "reverend", "reverend oduya": phrase pauline-reverend
end topics

create Nesta
  a person, proper, suspect
  pronouns she
  in the Kitchen
  mood cheerful
  states: offering, brewing

  The treasurer, in an apron with a map of Wales on it. She walks her
  terrier through the bottom fields every morning, mud or no mud.

  goal offer-tea, high
    active when the player is in the Kitchen
    say nesta-offers to the player
  end goal

  on the player saying_yes while Nesta is offering
    change Nesta to brewing
    change the tea urn to on
    restart boiling
    phrase nesta-brews
  end on

  on the player saying_no while Nesta is offering
    phrase nesta-no-tea
  end on

  on the player talking while Nesta is offering
    phrase nesta-tea-offer
  end on

  phrase accused-answer:
    "Me?" says Nesta, delighted. "Oh, I wish I had the energy." She tells you
    that whoever it was, they had better wipe their feet.

define initiative for Nesta
  on silence, when Nesta is brewing:
    phrase nesta-remarks
end initiative

define exchange tea-offer for Nesta
  answer "yes", "please", "yes please":
    phrase nesta-brews when Nesta is offering
    phrase nesta-tea-done when Nesta is brewing
    restart boiling when Nesta is offering
    change the tea urn to on when Nesta is offering
    change Nesta to brewing when Nesta is offering
  answer "no", "no thanks":
    phrase nesta-no-tea
end exchange

define greetings for Nesta
  on return: phrase nesta-again
end greetings

define topics for Nesta
  about "tea", "mug":
    phrase nesta-tea-offer when Nesta is offering
    phrase nesta-tea-done when Nesta is brewing
    then asks tea-offer
  about "cup", "silver cup", "thief": phrase nesta-cup
  about "boots", "her boots", "mud", "blue clay", "clay": phrase nesta-boots
  about "gwyn": phrase nesta-gwyn
  about "key", "keys": phrase nesta-keys
end topics

create Gwyn
  a person, proper, guilty, listener
  pronouns he
  in the Bus Shelter
  mood sad
  feels wary of Pauline
  feels trusts toward Reverend Oduya
  states, reversible: glum, hurt, cheered, owned-up, coming, proud

  Thirty-one years a member. He has a flat cap, a good coat, and the face of
  a man waiting for a bus that he knows about.

  on the player giving the mug of tea
    remove the mug of tea
    phrase gwyn-tea
  end on

  after hearing the tone-sings
    phrase gwyn-hears
  end after

define condition gwyn-has-not-owned-up: Gwyn is glum or Gwyn is hurt or Gwyn is cheered

define initiative for Gwyn
  on silence, when gwyn-low:
    hold their tongue
  on silence, when not gwyn-low:
    phrase gwyn-remarks
end initiative

define exchange bottle-tops for Gwyn
  answer "no", "not at all", "of course not":
    change Gwyn to cheered
    make the newcomer know the tones
    phrase gwyn-teaches
  answer "yes", "a bit":
    change Gwyn to hurt
    phrase gwyn-is-hurt
end exchange

define exchange come-along for Gwyn
  answer "yes", "of course", "come on":
    phrase gwyn-comes when Gwyn is owned-up
    phrase gwyn-says-little when Gwyn is not owned-up
    change Gwyn to coming when Gwyn is owned-up
  answer "no":
    phrase gwyn-stays when Gwyn is owned-up
    phrase gwyn-says-little when Gwyn is not owned-up
end exchange

define greetings for Gwyn
  first time:
    phrase gwyn-hello
    then asks bottle-tops
  on return: phrase gwyn-again
end greetings

define topics for Gwyn
  about "bottle tops", "bottle top", "collection", "his collection", "biscuit tin", "tin":
    phrase gwyn-teaches when gwyn-low
    phrase gwyn-tops when not gwyn-low
    make the newcomer know the tones when gwyn-low
    change Gwyn to cheered when gwyn-low
  about "detector", "noises", "noise", "tones", "signals", "sounds":
    phrase gwyn-tones-no when gwyn-low
    phrase gwyn-tones-yes when not gwyn-low
  about "cup", "silver cup", "thief":
    phrase gwyn-cup-shifty when gwyn-has-not-owned-up
    phrase gwyn-cup-sorry when not gwyn-has-not-owned-up
  about "boots", "his boots", "mud", "blue clay", "clay": phrase gwyn-boots
  about "coming", "coming along", "withy bottom":
    phrase gwyn-asks when Gwyn is owned-up
    phrase gwyn-withy when not Gwyn is owned-up
    then asks come-along
  about "pauline": phrase gwyn-pauline
end topics

define condition gwyn-low: Gwyn is glum or Gwyn is hurt

create Reverend Oduya aka vicar, rev, oduya
  a person, proper, suspect
  pronouns he
  in the Churchyard
  mood anxious
  temperament duty over fear
  never betrays a confidence
  feels likes Gwyn
  knows the-confession, told, certain
  burdened by the-confession
  states: troubled, trusting, unburdened

  Reverend Oduya, in his shirt sleeves and a clerical collar, with grass on
  his trousers. He keeps starting to say something.

  phrase accused-answer:
    "No," says the Reverend, "though I see why you would ask." He looks
    relieved to have been asked something he can answer.

define initiative for Reverend Oduya
  on silence, when Reverend Oduya is troubled:
    phrase reverend-nearly-speaks
end initiative

define exchange break-his-word for Reverend Oduya
  answer "no", "never", "of course not":
    phrase reverend-hands-key when Reverend Oduya is troubled
    phrase reverend-nods when Reverend Oduya is not troubled
    move the tin key to the player when Reverend Oduya is troubled
    change Reverend Oduya to trusting when Reverend Oduya is troubled
  answer "yes":
    phrase reverend-disappointed when Reverend Oduya is troubled
    phrase reverend-nods when Reverend Oduya is not troubled
end exchange

define greetings for Reverend Oduya
  first time: phrase reverend-hello
  on return: phrase reverend-again
end greetings

define topics for Reverend Oduya
  about "cup", "silver cup", "thief", "theft", "confession", "his word":
    phrase reverend-asks when Reverend Oduya is troubled
    phrase reverend-will-not when Reverend Oduya is trusting
    phrase reverend-free when Reverend Oduya is unburdened
    then asks break-his-word
  about "key", "keys", "tin key", "cupboard":
    phrase reverend-key
  about "gwyn": phrase reverend-gwyn
  about "boots", "mud", "his boots": phrase reverend-boots
end topics

create Tam aka farmer
  a person, proper, suspect
  pronouns he
  in the Farmyard
  mood suspicious
  states, reversible: easy, watchful, barring, trusting
  carries the gate key

  A square man in a square coat. He looks past you at the gate before he
  looks at you.

  on every turn while Tam is in the Farmyard and Tam is not barring and one chance in 8
    phrase tam-goes-to-the-barn
    Tam goes east
    restart bale-count
  end on

  when bale-count expires, while Tam is in the Barn
    phrase tam-goes-to-the-yard
    Tam goes west
  end when

  on the player saying_sorry while Tam is barring
    emit sorry-said
    phrase tam-forgives
  end on

  phrase accused-answer:
    "What'd I do with a cup that size?" says Tam. He seems to be thinking it
    over in case there is an answer.

create the gate key
  a thing, singular

  A padlock key on a bit of twine.

define initiative for Tam
  on silence:
    phrase tam-remarks
end initiative

define topics for Tam
  about "gate", "gates", "bottom gate", "withy bottom", "chain":
    phrase tam-already when Tam is trusting
    phrase tam-unchains when gates-well-kept and not Tam is trusting
    phrase tam-not-yet when not gates-well-kept and not Tam is trusting
    change the bottom gate to unlocked when gates-well-kept
    change Tam to trusting when gates-well-kept
  about "cup", "silver cup", "thief": phrase tam-cup
  about "gwyn": phrase tam-gwyn
  about "dog", "quad bike": phrase tam-dog
end topics

define greetings for Tam
  first time: phrase tam-hello
  on return: phrase tam-again
end greetings

create the newcomer
  a person
  playable
  mood calm
  starts in the Hall Porch
  carries the detector
  carries the trowel

  You are the newest member, and you have dressed for it.

define phrase pauline-remarks, cycling
  "Some people," says Pauline to the clipboard, "do not shut gates."
or
  "Ten to four," says Pauline, looking at the clock. It is not.
or
  "We were in the papers, you know," says Pauline.
end phrase

define phrase nesta-remarks, cycling
  "I've had that urn longer than I had my husband," says Nesta.
or
  Nesta hums something in four-four and dries a cup that is dry.
end phrase

define phrase gwyn-remarks, cycling
  "Bus is late," says Gwyn. There has been no bus since March.
or
  "You want to go slow," says Gwyn. "Slow as a cow."
or
  "It's a nice noise, a chirp," says Gwyn. "If you don't hope."
end phrase

define phrase reverend-nearly-speaks, cycling
  "The thing is—" says the Reverend. "No. Nothing."
or
  "If a person were to—" says the Reverend, and looks hard at the mower.
end phrase

define phrase tam-remarks, cycling
  "Forty gates on this farm," says Tam. "Thirty-seven are none of your
  business."
or
  "Sheep can count, you know," says Tam. "They count gates."
end phrase

define phrase rooks-talk, cycling
  The rooks discuss you.
or
  A rook says one word, and all the others agree with it.
or
  Forty rooks get up, go round once, and sit down again.
end phrase

define phrase water-talks, cycling
  Water trickles somewhere under the rushes.
or
  Something small plops into something deep.
or
  The mud lets go of your boot with a kissing noise.
end phrase

define phrase sweep-drains, cycling
  The detector beeps at a drain.
or
  The detector beeps at a different drain.
or
  The detector finds the first drain again, and is just as pleased.
end phrase

define phrase wet-hole, cycling
  You dig a hole. It fills with water. You fill it with clay instead, as the
  rule requires.
or
  Another hole, and more water. You put it all back.
end phrase

define phrase gwyn-follows, cycling
  Gwyn comes squelching after you.
or
  Gwyn arrives a moment later, holding his cap on.
or
  Gwyn catches you up, and says nothing about it.
end phrase

define phrases en-US
  not-your-boots:
    The boots do not leave the porch in other people's hands. It is
    practically rule five.
  nestas-urn:
    You reach for the switch, and Nesta says, "Ah-ah," without turning
    round.
  which-lock:
    The cupboard has a top lock, a middle lock and a bottom lock. You will
    have to take them one at a time.
  top-lock-holds:
    The top lock holds.
  middle-lock-holds:
    The top edge gives a little. The middle lock holds.
  bottom-lock-holds:
    The door bows out at the top. The bottom lock holds.
  need-detector:
    You need the detector in your hands for that.
  need-trowel:
    You need the trowel in your hands for that.
  sweep-nothing-there:
    The detector has no opinion about that.
  sweep-ridge:
    There is a noise over the left furrow, a different one over the middle
    furrow, and another over the right. You could sweep each on its own.
  sweep-stubble:
    Not a sound. The barley has kept its secrets, or hasn't any.
  too-deep:
    The little coil hears nothing at all. Anything down there is deeper than
    it can reach.
  hum-is-low:
    The detector gives a low hum, like a fridge in another room.
  hum-climbs:
    The hum climbs. It is about as high as a wasp in a jar.
  hum-sags:
    The hum sags and nearly goes out.
  detector-sings:
    The detector sings, one high clear note that does not waver.
  furrow-yields:
    You dig, and turn something up. You fill in the hole.
  signal-noise:
    The detector makes a noise.
  signal-meaning:
    You know what that is.
  noise-means-nothing:
    It means nothing to you. Nobody has told you what the noises are.
  hole-is-quiet:
    It is quiet now. You have had what was there.
  which-furrow:
    Not just anywhere. You ought to pick a furrow, and sweep it first.
  not-here:
    Nobody would thank you for a hole here.
  where-to-start:
    The hummock is as long as a bus. Without something to hear with, you
    would be here until spring.
  nothing-more:
    There is nothing more down there.
  already-dug:
    You have dug that one, and filled it in again.
  you-dig-it-up:
    You cut a square of turf and dig down to the elbow, and then to the
    shoulder. Your fingers find an edge. The Addlestock Cup comes up out of
    the clay with a small wet sigh. You put back every crumb of the hole.
  cannot-accuse:
    That has an alibi.
  gift-refused:
    You are thanked, and it is put straight back in your hand.
  you-will-need-it:
    You had better keep hold of that. You are going to need it.
  accused-answer:
    That would be a hard case to prove.
  will-not-fit:
    That will not fit on to anything.
  coil-fitted:
    You unscrew the little coil and screw on the big one. The detector sinks,
    and hums down in its chest.
  map-clay:
    "WITHY BOTTOM. Blue clay, wet at all seasons." You try every other field
    on the map. There is no blue clay in any of them.
  map-chalk:
    "THE DOWNS. Chalk, white, three miles north."
  map-loam:
    "LONG ACRE and EWE PASTURE. Brown loam. Good."
  map-black:
    "CHURCHYARD. Black earth, much dug."
  urn-clicks-off:
    There is a click like a dropped spoon. The urn has boiled, and Nesta puts
    a mug of tea on the side in the kitchen.
  pauline-hello:
    "You're the new one," says Pauline. "Nine days. Subscription paid. Good."
  pauline-again:
    "Yes?" says Pauline.
  pauline-again-warmly:
    "Good afternoon," says Pauline, and very nearly smiles. "Any more?"
  pauline-cup:
    "Whoever took it had no need to break in," says Pauline. "Every member
    has a key to the hall. So it was one of us, and I do not care for that
    at all."
  pauline-key-no:
    "I have the brass key to the cupboard, and I am not going to give it to
    you," says Pauline. "Rule three. No key without silver. Show me some
    silver that you found yourself."
  pauline-key-yes:
    "You have it already," says Pauline. "Gwyn has the second. The Reverend
    has the third."
  pauline-gwyn:
    "Thirty-one years," says Pauline. "He was off with a cold the day we
    found the cup. He has never mentioned it. I wish he would."
  pauline-tam:
    "Shut every gate behind you," says Pauline, "or you will lose us the
    farm."
  pauline-rules:
    "They are in the porch," says Pauline. "They are short, so that people
    have no excuse."
  pauline-nesta:
    "Nesta does the money and the tea," says Pauline. "I would trust her with
    either."
  pauline-reverend:
    "He was perfectly cheerful until Thursday night," says Pauline.
  pauline-hands-key:
    Pauline takes off her glasses, and puts them on again. "Long cross," she
    says. "Well. Well done." She writes for some time. Then she takes a brass
    key off her own ring and puts it in your hand.
  pauline-iron:
    "Iron," says Pauline. "We have a skip."
  pauline-bottle-top:
    "Please don't start," says Pauline.
  nesta-offers:
    "You look perished," says Nesta. "Shall I put the urn on? Yes or no?"
  nesta-again:
    "Hello again, love," says Nesta.
  nesta-tea-offer:
    "Shall I put the urn on?" says Nesta. "Yes or no?"
  nesta-tea-done:
    "It's on, it's on," says Nesta. "You can't hurry it."
  nesta-brews:
    Nesta slaps the switch. A red light comes on, and the urn begins to tick.
    "It takes as long as it takes," she says.
  nesta-no-tea:
    "Suit yourself," says Nesta. "It'll be here."
  nesta-cup:
    "It'll be somebody who loved it," says Nesta. "Nobody else would bother."
  nesta-boots:
    "Withy Bottom," says Nesta. "I go by there with the dog, along the
    outside of the hedge. Those boots have no more grip than a plate."
  nesta-gwyn:
    "He's not had his tea since Thursday," says Nesta. "I don't like that."
  nesta-keys:
    "Not me," says Nesta. "Pauline, Gwyn and the Reverend. They don't let the
    treasurer near a cupboard."
  gwyn-hello:
    Gwyn moves up to make room. "Four hundred and six bottle tops," he says,
    and pats a biscuit tin. "Tell me honestly. Do you think they're rubbish?"
  gwyn-again:
    Gwyn nods to you.
  gwyn-teaches:
    Gwyn sits up. "Nor do I," he says. "Now, listen, because nobody told me
    for a year. A grunt is iron. A chirp is one of these. But if it rings,
    clear, like a glass, that's silver. I've heard it on other people's."
  gwyn-is-hurt:
    "Well," says Gwyn. "You did say honestly." He puts the lid on the tin.
  gwyn-tops:
    "There's one from a brewery that only lasted a summer," says Gwyn. "Think
    of that."
  gwyn-tones-no:
    "I wouldn't know," says Gwyn. "I only find rubbish." He looks at the
    biscuit tin.
  gwyn-tones-yes:
    "Grunt, iron. Chirp, bottle top. Clear ring, silver," says Gwyn. "In that
    order, if you're me."
  gwyn-cup-shifty:
    "It was lovely to hold," says Gwyn. "I should think. I had a cold, the
    day they found it."
  gwyn-cup-sorry:
    "I walked till I couldn't see the village lamp, and I dug," says Gwyn.
    "Deep. I've been back four times. I can't find it. Of course I can't."
  gwyn-boots:
    "They're boots," says Gwyn. "They've been in mud."
  gwyn-pauline:
    "She writes TOP in the book," says Gwyn. "She doesn't have to press so
    hard."
  gwyn-denies:
    "You can't prove that," says Gwyn. It is not quite the same as no.
  gwyn-owned-already:
    "I know," says Gwyn. "I've said."
  gwyn-owns-up:
    You tell him about the bottle top in his heel, and the print by the
    bottom gate. Gwyn looks at his feet for a long time.{br}
    "I only wanted it on the shelf for one night," he says. "I'd never found
    anything, see. And then I couldn't look at it. So I put it back, in Withy
    Bottom, in the dark." He gives you his iron key. "You'd better have this.
    Could I come along?"
  gwyn-asks:
    "Could I come along?" says Gwyn. "I'd carry things."
  gwyn-withy:
    "Wet," says Gwyn. "Very wet."
  gwyn-comes:
    Gwyn stands up so fast that his cap falls off.
  gwyn-says-little:
    "Mm," says Gwyn.
  gwyn-stays:
    "No, no," says Gwyn. "Quite right." He sits down again. "If you change
    your mind, ask me about coming along."
  gwyn-tea:
    Gwyn holds the mug in both hands and drinks it all. "Nesta sent this, did
    she?" he says. He looks a little better, and a little worse.
  gwyn-hears:
    Gwyn takes his cap off, as if someone had come into the room.
  gwyn-and-the-cup:
    Gwyn holds it in both hands for as long as it takes, and gives it back.
    "In the case," he says. "Where people can see."
  gwyn-no-trowel:
    "What would I want with that?" says Gwyn. "I've got one. It finds bottle
    tops."
  gwyn-not-yet:
    "Not here," says Gwyn. "Is it? You tell me when it sings."
  gwyn-digs-it-up:
    You hold out the trowel. Gwyn looks at it, and at you, and gets down on
    his knees in the grass. He digs for a long time, very neatly. Then he
    stops, puts in his arm to the shoulder, and brings up the Addlestock
    Cup.{br}
    He has a face like a boy's. He tries to say something, and cannot, and
    puts it in your hands instead. Then he fills in the hole.
  reverend-hello:
    "Ah," says the Reverend. "The new member. I was just—" He looks at the
    mower. "I was just not thinking about anything."
  reverend-again:
    "Yes. Hello," says the Reverend.
  reverend-asks:
    "I know who took it," says the Reverend, very fast. "They came to me, and
    I gave my word. I can't tell you. I haven't slept." He looks at you. "Would
    you have me break it?"
  reverend-will-not:
    "I won't say," says the Reverend. "But I'll tell you what I tell the
    choir. Don't listen to what people say. Look at where they've walked."
  reverend-free:
    "He's told you himself?" says the Reverend. "Oh, thank heaven." He sits
    down on somebody's grandfather.
  reverend-hands-key:
    The Reverend lets out a breath. "No. Thank you. That's what I'd hoped
    someone would say." He takes a tin key on a black thread from round his
    neck. "For the cupboard. You can be trusted with things."
  reverend-nods:
    The Reverend nods, and does not say what at.
  reverend-disappointed:
    "Ah," says the Reverend. "I can't do that, you know. I had rather hoped
    you would say so." He pulls at some grass. You could raise it again.
  reverend-key:
    "I have the tin key," says the Reverend. "I give it to people who
    understand about keeping things. We might talk about the cup, first."
  reverend-gwyn:
    "A good man," says the Reverend, and shuts his mouth so firmly that you
    hear it.
  reverend-boots:
    "That's only churchyard," says the Reverend. "I never go anywhere."
  tam-hello:
    "You can walk my land," says Tam. "Shut my gates. That's all there is to
    it."
  tam-again:
    "Gates," says Tam, by way of hello.
  tam-already:
    "It's undone," says Tam. "You're all right."
  tam-unchains:
    Tam looks out across the fields for a while. "Yard gate, shut," he says.
    "Middle gate, shut. You came back through both and you shut both." He
    gets on the quad bike, is gone two minutes, and comes back with a chain
    over his shoulder. "Bottom gate's open to you."
  tam-not-yet:
    "Bottom gate's chained," says Tam. "I'll unchain it for someone who can
    go out through the yard gate and the middle gate and shut them both. I'll
    know."
  tam-cup:
    "Found in my field," says Tam. "Nobody asked did I want it left there."
  tam-gwyn:
    "Shuts gates," says Tam. There is no higher praise. "Been out there of a
    night, this week. Shut them then, and all."
  tam-dog:
    "She's working," says Tam.
  tam-goes-to-the-barn:
    Tam tries the yard gate with his hand, and goes off east to count his
    bales.
  tam-goes-to-the-yard:
    Tam gets the same number of bales as before, and goes back west to the
    yard.
  tam-warns:
    A quad bike roars up out of nowhere. Tam leans over and slams the gate
    you left open. "That's once," he says, and roars away.
  tam-bars:
    The quad bike is there before you have gone twenty yards. Tam slams the
    gate. "That's twice," he says. "Off." He drives behind you, slowly, all
    the way to the yard.
  tam-reaches-over:
    Tam reaches over and puts his hand on the gate. He seems to be waiting
    for a particular word.
  tam-forgives:
    You say you are sorry. Tam looks at the gate until he has finished
    looking at it. "All right," he says. "Once more. There won't be another."
  off-the-land:
    Tam does not shout. He shuts the gate, walks you to the road, and takes
    down the board that says PLEASE. By Monday the whole club is off the
    farm, and somewhere in it the cup stays where it is.
  cup-home:
    You set the cup on its round mark in the green felt. Pauline writes it
    down, and turns the clipboard to show you: your name, and the word CUP.
    Nesta makes tea for everybody. In the corner Gwyn holds his mug and looks
    through the glass, and looks quite peaceful.
  gwyns-find:
    You set the cup on its round mark in the green felt. Pauline turns to the
    page with four hundred and six TOPs on it. She does not say anything.
    She writes CUP, and presses quite hard, and gives Gwyn the pencil to
    sign it.

before the game starts
  change the player to the newcomer
end before
