story
  title: The Cartographer's Children
  id: e005-cartographers-children
  story-version: 1.0.0
  ifid: 7C1E0B52-94D3-4F0A-8B6D-2E5A9F3C1D05
  authors:
    The Chord Corpus
  description: A map in five pieces, and five people who no longer speak.
  states: scattered, gathered
  use scoring
    rank "Carrier's Passenger" at 0
    rank "Younger Sister" at 5
    rank "Go-Between" at 20
    rank "Surveyor" at 35
    rank "Cartographer's Child" at 50
  score came-home worth 5
  score never-looked worth 5
  score laid-over-the-town worth 5
  on every turn while the player is in the Low Town and one chance in 8
    phrase low-town-sounds
  end on
  on every turn while the player is in the Middle Town and one chance in 8
    phrase middle-town-sounds
  end on
  on every turn while the player is in the High Town and one chance in 8
    phrase high-town-sounds
  end on
  prologue:
    Varrow, October 1884.

    When your father died he left each of his five children one fifth of a
    map. That was six years ago, and it was the last thing the five of you
    did together. You are Elin, the youngest. This morning you took your
    piece out of its drawer, bought a seat on the carrier's cart, and came
    home.

remove from action attacking
  attack the target
  kill the target
  fight the target
  slay the target
  murder the target
  hit the target
  strike the target
  break the target
  smash the target
  destroy the target
  attack the target with or using the weapon
  kill the target with or using the weapon
  hit the target with or using the weapon
  strike the target with or using the weapon

## The Low Town

create the Low Town
  a region

create the Carriers' Gate
  a room
  in the Low Town
  north to the Fountain Square
  south is blocked: not-leaving

  The lowest gate in the town wall, wide enough for one cart and a man
  swearing at it. The road runs away south across the plain. North, under
  the arch, the first steps begin.

  first time
    The cart sets you down where it picked you up six years ago, at the
    lowest gate in the town wall. The arch is smaller than you remember.
    The road runs away south across the plain. North, under the arch, the
    first steps begin.

create the town wall aka arch, gate arch, wall
  a thing, singular, scenery
  in the Carriers' Gate

  Grey stone, patched in every century since it was built.

create the plain aka road, cart
  a thing, singular, scenery
  in the Carriers' Gate

  Stubble fields, a white road, and the carrier's cart already small on it.

create the Fountain Square
  a room
  in the Low Town
  west to the Mason's Yard
  east to the Chandlers' Row
  north to the Wash-house
  up to the Dyers' Steps

  A square that is not square and is not level. Water falls from a stone
  fish into a basin. The Mason's Yard is west, Chandlers' Row east and the
  wash-house north. The Dyers' Steps climb out of the top corner.

  first time
    You had forgotten the noise of the water. It falls from the mouth of a
    stone fish into the basin where all five of you were once made to wash
    your boots. Everything else has shrunk. The Mason's Yard is west,
    Chandlers' Row east and the wash-house north. The Dyers' Steps climb
    out of the top corner.

create the fountain aka basin, stone fish, water
  a thing, singular, scenery
  in the Fountain Square

  The fish has lost its nose to four hundred years of children.

create the Mason's Yard
  a room
  in the Low Town
  west to the Lodge through the lodge door

  Blocks of pale stone stand about in the order they will be wanted. A crane
  leans over them. The lodge is west, with its door on the latch, and the
  square is back to the east.

create the stone blocks aka blocks, stone
  a thing, plural, scenery
  in the Mason's Yard

  Each has a number chalked on it in your brother's square hand.

create the crane
  a thing, singular, scenery
  in the Mason's Yard

  Two poles, a wheel and a great deal of rope.

create the lodge door
  a door, singular, openable, starts open

  A plank door, propped with a broken cherub.

create the Lodge
  a room
  in the Low Town

  The workshop smells of wet stone. A headstone lies face up on the
  banker, half cut, with a row of chisels beside it. The yard is east.{ansgar-at-work}

create the headstone aka banker, chisels, chisel
  a thing, singular, scenery
  in the Lodge

  The name is finished and the dates are not. It is beautiful work. It is
  always beautiful work.

create the Chandlers' Row
  a room
  in the Low Town
  north to Brite's Shop

  A covered row of shop fronts, most of them shuttered. The one to the
  north is lit, with a hand-lettered card in its window. The square is
  back to the west.

create the shop front aka shutters, window, card
  a thing, singular, scenery
  in the Chandlers' Row

  The card says: BOUGHT AND SOLD. CIVILITY FREE, AND EXPECTED.

create Brite's Shop
  a room
  in the Low Town

  Clocks, china dogs, half a set of everything{piece-in-frame}. A counter
  runs across the back. The row is south.{brite-at-counter}

create the counter aka clocks, china dogs, china, stock
  a thing, singular, scenery
  in the Brite's Shop

  Everything has a price on it in small neat figures. Nothing has dust on it.

create the Wash-house
  a room
  in the Low Town

  Stone troughs under a tiled roof, open on one side to the square, which
  is south. Someone has left a sheet to soak.

create the stone troughs aka troughs, trough, sheet
  a thing, plural, scenery
  in the Wash-house

  The water is grey and very cold.

create the Dyers' Steps
  a room
  in the Low Town
  up to the Middle Landing

  Ninety-one steps between high walls, stained blue and madder down the
  middle where the dyers used to empty their vats. The square is below and
  a broad landing above.

create the stained steps aka stains
  a thing, plural, scenery
  in the Dyers' Steps

  Blue on the left going up. You always walked on the blue.

## The Middle Town

create the Middle Town
  a region

create the Middle Landing
  a room
  in the Middle Town
  west to the Plumb Line
  east to the Compass Lane
  up to the Lantern Stair

  Half the town crosses this landing on its way to the other half. A tavern
  called the Plumb Line is west. Compass Lane runs east. The Dyers' Steps go
  down and the Lantern Stair goes up.

create the tavern sign aka sign
  a thing, singular, scenery
  in the Middle Landing

  A brass weight on a string. It is the only vertical thing in Varrow.

create the Plumb Line
  a room
  in the Middle Town
  up to Colm's Loft

  A low room with a fire and a floor that slopes to the door. There is a
  stool in the corner where the music used to be. A ladder goes up to the
  loft, and the landing is east.

create the corner stool aka stool, fire, ladder
  a thing, singular, scenery
  in the Plumb Line

  Nobody has sat on the stool in a long time. There is a coat on it.

create Colm's Loft
  a room
  in the Middle Town

  A bed under the slope of the roof, a sea chest, and one small
  window{case-lies-open}. The ladder goes down to the bar.

create the Compass Lane
  a room
  in the Middle Town
  north to the Front Hall
  east to the Chapel Porch

  A narrow lane, level for once, with a compass rose set in the paving in
  black and white pebbles. Your father's house is north. The chapel is east
  and the landing west.

create the compass rose aka rose, pebbles, paving
  a thing, singular, scenery
  in the Compass Lane

  Your father laid it himself. North is half a degree out, and he knew it,
  and it annoyed him until he died.

create the Front Hall
  a room
  in the Middle Town
  west to the Drawing Room
  east to the Study

  Your father's hall, cold and swept. The drawing room is west and the study
  east. The lane is south. The frame of the drawing room door is covered in
  small cuts.

  first time
    Somebody has kept it swept. Apart from that nobody has touched your
    father's hall since the day of the will, and one of his hats is still on
    the peg. The drawing room is west and the study east. The lane is south.
    The frame of the drawing room door is covered in small cuts.

create the old hat aka hat, peg
  a thing, singular, scenery
  in the Front Hall

  A black felt hat, brushed. Somebody brushes it.

create the Drawing Room
  a room
  in the Middle Town

  It was called the drawing room because he drew in it. A long table stands
  under the window with a tracing lamp at one end of it. The
  hall is east.{ansgar-at-table}{brite-at-table}

create the long table aka table, chairs
  a thing, singular, scenery
  in the Drawing Room

  Seven feet of oak, ruled at the edge in inches. There are still five
  chairs.

create the Study
  a room
  in the Middle Town

  His books, his instruments' empty cases, and his desk. The hall is west.

create the empty cases aka books, instruments
  a thing, plural of empty case, scenery
  in the Study

  The biggest case is lined in green baize, with a hollow in it the shape of
  a theodolite.

create the Chapel Porch
  a room
  in the Middle Town
  north to the Burial Terrace

  A deep porch with a bench worn into two hollows. The burial terrace is
  north and the lane is west.

create the porch bench aka bench, hollows
  a thing, singular, scenery
  in the Chapel Porch

  Two people sat here every Sunday for forty years, and here is the proof.

create the Burial Terrace
  a room
  in the Middle Town

  The dead of Varrow lie in rows on a shelf of the hill, with a better view
  than most of the living. Your father's stone is at the end. The porch is
  south.

  first time
    You did not see the stone when it was new; you had already left. It
    stands at the end of the last row, on a shelf of the hill with the whole
    plain below it. The porch is south.

create the grave stone aka father's stone, grave, stone
  a thing, singular, scenery
  in the Burial Terrace

  EDVARD HOLM, SURVEYOR. Below it, smaller: HE KNEW WHERE EVERYTHING WAS.
  Ansgar cut it. Nobody else was asked.

## The High Town

create the High Town
  a region

create the Lantern Stair
  a room
  in the High Town
  up to the Rampart Walk

  A stair in a cleft of the rock, with an iron lantern at every tenth step.
  The Middle Landing is below and the ramparts above.

create the iron lanterns aka lanterns, lantern
  a thing, plural, scenery
  in the Lantern Stair

  Unlit until dusk. Someone has polished the glasses.

create the Rampart Walk
  a room
  in the High Town
  up to the Weather Tower
  east to the Cistern Court

  The top of the wall, broad enough for two to pass. A flat parapet looks
  over every roof in the town. The weather tower goes up from here, a court
  lies east, and the Lantern Stair goes down.

create the parapet aka slate, slab
  a supporter, singular, scenery
  in the Rampart Walk
  states: bare, charted

  after the player putting the finished map while the parapet is bare
    change the parapet to charted
    award laid-over-the-town
    phrase map-meets-town
  end after

  A slab of slate at the height of your ribs, with the whole town laid out
  beyond it: roofs, stairs, smoke.

create the roofs aka town, smoke
  a thing, plural, scenery
  in the Rampart Walk

  From here Varrow looks like something folded up and put away.

create the Weather Tower
  a room
  in the High Town

  A round room, all windows. A great lamp stands in the middle, with a
  logbook on the sill and a wind bell hanging outside. Steps go down to the
  ramparts.

create the great lamp aka lamp
  a thing, singular, scenery
  in the Weather Tower

  Brass and thick glass. It is lit, in broad daylight.

create the logbook aka log, book
  a thing, singular, scenery, readable
  in the Weather Tower

  Six years of wind, three readings a day. No day is missing.

create the Cistern Court
  a room
  in the High Town
  north to the Heron Landing

  A paved court over the town cistern. You can hear the water under your
  feet. The ramparts are west, and to the north a stair goes in between two
  houses, under a carved heron.

create the paving aka cistern, slabs, rings
  a thing, singular, scenery
  in the Cistern Court

  Slabs with iron rings in them. The rings have not been lifted in years.

## The Folded Stair

create the Folded Stair
  a region

  after the player leaving
    phrase stair-turns-you-out
  end after

create the Heron Landing
  a room
  in the Folded Stair
  south to the Cistern Court
  exits, one-way: up to the Fish Landing, down to the Cistern Court, east to the Cistern Court, west to the Cistern Court
  up is blocked while the parapet is bare: stair-turns-you-round
  down is blocked while the parapet is bare: stair-turns-you-round
  east is blocked while the parapet is bare: stair-turns-you-round
  west is blocked while the parapet is bare: stair-turns-you-round

  A landing the size of a tablecloth, with a heron carved in the wall.
  Stairs leave it up, down, east and west. The court is south.

create the carved heron aka heron, stairs
  a thing, singular, scenery
  in the Heron Landing

  It stands on one leg and looks down its bill at you. The beak points
  nowhere in particular.

create the Fish Landing
  a room
  in the Folded Stair
  exits, one-way: up to the Cistern Court, down to the Bee Landing, east to the Cistern Court, west to the Cistern Court, south to the Cistern Court

  A landing with a fish carved in the wall. Stairs leave it up, down, east
  and west, and a passage south goes back to the court.

create the carved fish aka fish
  a thing, singular of carved fishes, scenery
  in the Fish Landing

  The same fish as the one in the square, but this one still has its nose.

create the Bee Landing
  a room
  in the Folded Stair
  exits, one-way: up to the Cistern Court, down to the Cistern Court, east to the Cistern Court, west to the Head of the Stair, south to the Cistern Court

  A landing with a bee carved in the wall. Stairs leave it up, down, east
  and west, and a passage south goes back to the court.

create the carved bee aka bee
  a thing, singular, scenery
  in the Bee Landing

  A fat stone bee. Your father kept bees, one year, and gave it up.

create the Head of the Stair
  a room
  in the Folded Stair
  east to the Bee Landing, one-way
  north to the Fifth Terrace through the Blind Gate
  score walked-the-map worth 5

  after the player entering
    award walked-the-map
  end after

  The stair stops at a wall with a gate in it. There is no name on the gate
  and no number. The Bee Landing is back to the east.

create the Fifth Terrace
  a room
  in the Folded Stair

  after the player entering
    award came-home
    win five-seats-filled
  end after

  A garden on a shelf of rock, walled on three sides and open on the fourth
  to the whole of the plain. Five stone seats stand in a half ring.

create the stone seats aka seats, seat
  a thing, plural, scenery
  in the Fifth Terrace

  Five of them, each with a letter cut in the back: A, B, C, D, E.

create the Blind Gate aka gate, iron gate, lock
  a door, singular, openable, lockable with the gate key, starts locked

  Black iron in a stone arch, and a keyhole wide enough for a finger.

create the gate key
  a thing, singular

  Brass at one end and iron at the other, and one key again.

## The five pieces. Each lies over the one drawn for the child before.

define trait overlaid
  data
    under: entity

  after the player putting
    phrase lines-cross when it is in the tracing lamp and its under is not in the tracing lamp
    each laid-piece
      move the match to the player when its under is not in the tracing lamp
    end each
  end after
end trait

define trait map-piece
end trait

define condition laid-piece: it is a map-piece and it is in the tracing lamp

define condition four-are-laid: the red piece is in the tracing lamp and the green piece is in the tracing lamp and the blue piece is in the tracing lamp and the brown piece is in the tracing lamp

create the tracing lamp aka lamp, glass
  a supporter, singular, scenery
  in the Drawing Room
  score drawn-together worth 10

  A sheet of ground glass with a lamp under it, for drawing one thing over
  another. The wick still takes. There is room on it for a piece of linen
  a foot across.

  after the player putting the black piece while four-are-laid
    each laid-piece
      move the match offstage
    end each
    move the finished map to the player
    award drawn-together
    phrase five-are-one
  end after

create the black piece aka my piece, black linen
  a thing, singular, map-piece, overlaid with under the brown piece

  A square of oiled linen you can see your hand through, covered in short
  black lines that go nowhere. In the corner, in your father's writing: E.

create the brown piece aka brown linen
  a thing, singular, map-piece, overlaid with under the blue piece
  in the Weather Tower

  Oiled linen, with brown lines that begin and stop. In the corner: D.

create the blue piece aka blue linen
  a thing, singular, map-piece, overlaid with under the green piece
  states: hidden, found

  Oiled linen, creased in four, with blue lines on it. In the corner: C.

create the green piece aka green linen
  a thing, singular, map-piece, overlaid with under the red piece
  in the shop frame

  Oiled linen, a little faded, with green lines on it. In the corner: B.

  on the player taking
    refuse when the green piece is in the shop frame: brite-not-that-way
  end on

create the red piece aka red linen
  a thing, singular, map-piece

  Oiled linen, folded so exactly that the creases are square, with red lines
  on it. In the corner: A.

create the shop frame aka frame
  a container, singular, scenery, transparent
  in the Brite's Shop

  A cheap gilt frame with a card tucked in it: ONE CROWN.

create the silver crown aka crown, coin
  a thing, singular

  Five shillings, and most of what you own.

create the door frame aka cuts, small cuts, heights
  a thing, singular, scenery
  in the Front Hall

  Five columns of cuts, with a name and a year of birth over each one.{br}
  ANSGAR 1849{br}
  BRITE 1851{br}
  COLM 1854{br}
  DAGNY 1857{br}
  ELIN 1861

create the desk aka father's desk
  a container, singular, scenery, openable, starts closed
  in the Study

  A plain desk with a sloping lid. Ansgar has the house key and must come
  here to sweep, and has plainly never lifted that lid.

create the doctor's receipt aka receipt, paper
  a thing, singular, readable with text "Received of Miss B. Holm, for forty-one visits to her father, the sum in full: being the price had for one theodolite. With my respect. A. Lind, physician."
  in the desk

  A doctor's receipt, six years old, for the last month of your father's
  life. It was paid in full, by Brite, with what she got for the theodolite.

create the finished map aka map
  a thing, singular

  on the player examining
    phrase map-is-a-knot when the parapet is bare
    phrase map-shows-stair when the parapet is charted
  end on

create the brass handle aka handle, bow, brass half
  a thing, singular, half-key

  The end of a key that you hold: a brass ring, and a slot where the rest
  of it should be.

create the iron shank aka shank, bit, iron half
  a thing, singular, half-key
  in the Weather Tower

  The end of a key that does the work: an iron stem with teeth like a town
  wall, and a tongue where the handle should be.

define action fitting
  grammar
    fit or join the piece to or with or into the other
    fit or join the piece
  the piece must be reachable
  the other must be reachable
  otherwise refuse nothing-to-fit

define trait half-key
  on the player fitting
    the player must have the brass handle: only-half-a-key
    the player must have the iron shank: only-half-a-key
    remove the brass handle
    remove the iron shank
    move the gate key to the player
    phrase one-key-again
  end on
end trait

## What can be said to anybody in Varrow. Each person answers in their own words.

define action praising
  grammar
    praise or compliment or flatter the person
  the person must be reachable
  otherwise refuse not-a-person

define action scolding
  grammar
    scold or shame or insult or blame the person
  the person must be reachable
  otherwise refuse not-a-person

define action thanking
  grammar
    thank the person
  the person must be reachable
  otherwise refuse not-a-person

define action inviting
  grammar
    invite the person
    ask the person to come
    ask the person to come home
    ask the person to come to [the] table
  the person must be reachable
  otherwise refuse not-a-person

define trait townsfolk
  on the player praising
    phrase praised
  end on

  on the player scolding
    phrase scolded
  end on

  on the player thanking
    phrase thanked
  end on

  on the player inviting
    phrase invited
  end on
end trait

define condition at-the-table: Ansgar is in the Drawing Room and Brite is in the Drawing Room and the player is in the Drawing Room

create Ansgar aka brother
  a person, proper, scenery, stubborn, townsfolk
  pronouns he
  in the Lodge
  carries the red piece
  carries the brass handle
  answers honestly
  temperament duty over love
  mood angry
  states: unforgiving, indebted, reconciled
  interrupts Brite:
    phrase ansgar-cuts-in

  Your eldest brother, stone dust to the elbows. He has your father's
  jaw and does not like to be told so.


  on the player talking
    phrase ansgar-greets
  end on

  influence disapproval, passive, room
    makes mood nervous
    phrase ansgar-disapproves on witnessed
  end influence

  phrase praised:
    "It's a stone," says Ansgar. "It's meant to be straight." But he turns
    it a little toward the light so that you can see.
  phrase scolded:
    Ansgar's face shuts like a door. "You were seventeen," he says. "You
    don't know what I know."
  phrase thanked:
    "No need," says Ansgar.
  phrase invited:
    "I'll not sit down with a thief," says Ansgar, "and I'll not be asked
    twice."

  on every turn while Ansgar is in the Lodge and Ansgar is here and Ansgar is unforgiving and one chance in 3
    phrase ansgar-works
  end on

  after the player showing the doctor's receipt while Ansgar is unforgiving
    make Ansgar know the debt
    change Ansgar to indebted
    phrase ansgar-reads
  end after

  goal settle-the-debt, high
    active when Ansgar knows the debt
    move to the Drawing Room
    wait for at-the-table
    say ansgar-owns-up to Brite
  end goal

define topics for Ansgar
  about "the map", "his piece", "the red piece", "the pieces":
    phrase ansgar-map
  about "brite", "the theodolite", "money":
    phrase ansgar-brite when Ansgar is unforgiving
    phrase ansgar-brite-after when Ansgar is not unforgiving
  about "father", "the headstone", "the grave": phrase ansgar-father
  about "colm", "dagny": phrase ansgar-others
  about "the key", "the handle", "the gate": phrase ansgar-key
end topics

create Brite aka shopkeeper, sister
  a person, proper, scenery, generous, townsfolk
  pronouns she
  in the Brite's Shop
  mood suspicious
  states, reversible: cool, warm, bidden, seated
  score fairly-bought worth 5
  score same-table worth 10

  Your elder sister, in grey silk with a pencil through her hair.

  phrase detail while Brite is cool:
    She is looking at you the way she looks at a cracked plate.
  phrase detail while Brite is warm:
    She has nearly smiled twice.

  phrase praised:
    "Well," says Brite, and straightens a china dog. "Somebody brought you
    up."
  phrase scolded:
    "The door is where you left it," says Brite.
  phrase thanked:
    "You're welcome," says Brite, and means it.
  phrase invited, cycling:
    nothing

  on the player talking
    phrase brite-greets
    change Brite to warm when Brite is cool
  end on

  after the player praising, thanking
    change Brite to warm when Brite is cool
  end after

  after the player scolding
    change Brite to cool when Brite is warm
  end after

  on the player saying_sorry
    change Brite to warm when Brite is cool
    phrase brite-forgives
  end on

  on the player giving the silver crown
    refuse when Brite is cool: brite-pushes-it-back
  end on

  after the player giving the silver crown
    phrase brite-sells when Brite is in the Brite's Shop
    phrase brite-sells-away when Brite is not in the Brite's Shop
    move the green piece to the player
    award fairly-bought
  end after

  after the player showing the doctor's receipt
    phrase brite-receipt
  end after

  after the player inviting
    phrase brite-wont when Brite is cool
    phrase brite-comes when Brite is warm
    phrase brite-already when Brite is bidden or Brite is seated
    move the green piece to Brite when Brite is warm and the green piece is in the shop frame
    change Brite to bidden when Brite is warm
  end after

  after hearing ansgar-owns-up
    move the red piece to the player
    move the brass handle to the player
    change Ansgar to reconciled
    change Brite to seated
    change the story to gathered
    award same-table
  end after

  goal go-home, high
    active when Brite is bidden
    move to the Drawing Room
    wait for at-the-table
    say brite-begins to Ansgar
  end goal

define topics for Brite
  about "the map", "her piece", "the green piece", "the frame":
    phrase brite-asks-manners
    then asks the-manners
  about "the theodolite", "money", "father": phrase brite-theodolite
  about "ansgar": phrase brite-ansgar
  about "colm", "the fiddle": phrase brite-colm
  about "dagny": phrase brite-dagny
end topics

define exchange the-manners for Brite, assertive
  answer "please", "please may i", "thank you":
    change Brite to warm when Brite is cool
    phrase brite-pleased
  answer "no", "nothing":
    change Brite to cool when Brite is warm
    phrase brite-not-pleased
end exchange

create Colm
  a person, proper, very remorseful, townsfolk
  pronouns he
  in the Plumb Line
  mood nervous
  feels devoted to Elin
  knows the-lost-piece, witnessed, certain
  burdened by the-lost-piece
  states: guarded, owned-up, relieved

  Your middle brother, thinner, with an empty glass in front of him and his
  hands where they can do no harm.

  phrase praised:
    "Don't," says Colm. "Not you."
  phrase scolded:
    "That's fair," says Colm, much too quickly.
  phrase thanked:
    "What for?" says Colm, and seems to want to know.
  phrase invited:
    "I'd only be in the way," says Colm. "Ask the ones who aren't speaking."

  on the player talking
    phrase colm-greets
  end on

  after the player showing the black piece while Colm is guarded
    change Colm to owned-up
    phrase colm-owns-up
  end after

  after the player showing the blue piece
    change Colm to relieved
    phrase colm-relieved
  end after

define topics for Colm
  about "the map", "his piece", "the blue piece", "the pieces":
    first time
      phrase colm-safe
    second time
      phrase colm-very-safe
    third time
      phrase colm-stop-asking
  about "the fiddle", "music", "the case": phrase colm-fiddle
  about "ansgar", "brite": phrase colm-others
  about "father": phrase colm-father
  about "dagny": phrase colm-dagny
end topics

define conversation the-bad-night for Colm
  opens when Colm is owned-up
  beat:
    phrase colm-bad-night
  beat:
    phrase colm-in-the-morning
  conclusion:
    phrase colm-never-look
end conversation

define trait lined
  on the player searching, looking_under, touching
    the fiddle case must be open: case-is-shut
    refuse when the blue piece is found: lining-empty
    change the blue piece to found
    move the blue piece to the player
    award never-looked
    phrase blue-found
  end on
end trait

create the green plush aka plush, lining
  a thing, singular of green plushes, scenery, lined
  in the Colm's Loft

  Green plush, coming away along one side.

create the fiddle case aka case
  a container, singular, openable, starts closed, lined
  in the Colm's Loft

  A black case under a year of dust for every year it has been shut. The
  lining is green plush.

  on the player taking
    refuse case-stays
  end on

  on the player opening
    refuse when Colm is guarded: case-is-his-grief
  end on

create the fiddle
  a thing, singular
  in the fiddle case

  Four strings, three of them gone.

  on the player taking
    refuse fiddle-stays
  end on

create the bed aka blankets
  a thing, singular, scenery
  in the Colm's Loft

  Not made.

  on the player searching, looking_under
    phrase bed-searched
  end on

create the small window aka window
  a thing, singular, scenery
  in the Colm's Loft

  It looks straight up the hill at the lamp in the weather tower.

create the sea chest aka chest
  a container, singular, scenery, openable, starts closed
  in the Colm's Loft

  A sailor's chest that belonged to somebody else.

create the coil of gut aka gut, strings, fiddle strings
  a thing, singular of coils of gut
  in the sea chest

  New fiddle strings, still in their paper.

create Dagny
  a person, proper, loyal, townsfolk
  pronouns she
  in the Weather Tower
  carries the brown piece
  carries the iron shank
  never breaks a promise
  mood calm
  states: watching, persuaded
  score told-the-truth worth 5

  Your sister, four years older, brown from the wind. She looks at you and
  then at the sky behind you, and seems to give them the same weight.

  phrase praised:
    "It's only looking," says Dagny. "Anybody could look."
  phrase scolded:
    "I said I'd stay, and I stayed," says Dagny. "You're cross with the
    wrong one."
  phrase thanked:
    Dagny nods, and writes it down. You think she writes it down.
  phrase invited:
    "When all five are home," says Dagny. "That's what I told him. Not
    before."

  on the player talking
    phrase dagny-greets
  end on

  on every turn while Dagny is here and not reading-the-wind and one chance in 3
    phrase dagny-keeps-watch
  end on

define condition reading-the-wind: the wind bell's gusts is ringing

define topics for Dagny
  about "the table", "ansgar", "brite", "ansgar and brite", "the others", "the family":
    refuse when reading-the-wind: dagny-taking-reading
    phrase dagny-knows-better when not gathered
    phrase dagny-gives when gathered and Dagny is watching
    phrase dagny-content when gathered and Dagny is persuaded
    move the brown piece to the player when gathered and Dagny is watching
    move the iron shank to the player when gathered and Dagny is watching
    award told-the-truth when gathered
    change Dagny to persuaded when gathered
  about "the map", "her piece", "the brown piece", "the pieces":
    refuse when reading-the-wind: dagny-taking-reading
    phrase dagny-map
  about "colm", "the fiddle":
    refuse when reading-the-wind: dagny-taking-reading
    phrase dagny-colm
  about "the key", "the shank", "the gate":
    refuse when reading-the-wind: dagny-taking-reading
    phrase dagny-key
end topics

define conversation the-watch for Dagny
  about "the lamp", "the watch", "father", "the tower"
  beat:
    phrase dagny-watch-one
  beat, when not reading-the-wind:
    phrase dagny-watch-two
  beat, when not reading-the-wind:
    phrase dagny-watch-three
  conclusion:
    phrase dagny-watch-done
end conversation

create the wind bell aka bell
  a thing, singular, scenery
  in the Weather Tower

  A bronze bell with a vane for a clapper. It rings when the wind changes.

  on every turn while the wind bell's gusts has not started and the player is in the Weather Tower
    start the wind bell's gusts
  end on

  when gusts expires
    restart the wind bell's gusts
    phrase dagny-comes-back when the player is in the Weather Tower
  end when

define timer gusts for the wind bell
  veering
    The vane outside swings round and back.
  steady
  settling
  lull
  ringing
    The wind bell rings. "Wait," says Dagny, in the middle of a word, and
    goes to the window to take the reading.
end timer

create Tilde aka sweeper
  a person, proper, townsfolk, patrol with route [the Fountain Square, the Dyers' Steps, the Middle Landing, the Lantern Stair, the Rampart Walk, the Lantern Stair, the Middle Landing, the Dyers' Steps] and wait-turns 4
  pronouns she
  in the Fountain Square
  mood content

  The stair sweeper. She has a broom taller than she is and has been about
  to retire since you were born.

  on the player talking
    phrase tilde-greets
  end on

  phrase praised:
    "Get on with you," says Tilde.
  phrase scolded:
    "I've been shouted at by bishops," says Tilde.
  phrase thanked:
    "It's only dust, my love," says Tilde.
  phrase invited:
    "It isn't me you want at that table," says Tilde.

define topics for Tilde
  about "ansgar": phrase tilde-ansgar
  about "brite": phrase tilde-brite
  about "colm", "the fiddle": phrase tilde-colm
  about "dagny": phrase tilde-dagny
  about "the map", "the pieces", "father": phrase tilde-map
  about "the gate", "the stair", "the folded stair": phrase tilde-stair
end topics

create Elin aka me, myself
  a person, proper
  playable
  pronouns she
  starts in the Carriers' Gate
  carries the black piece
  carries the silver crown

  You are twenty-three, and travel-stained, and the youngest.

define phrase piece-in-frame while the green piece is in the shop frame
  and in a frame on the wall, a piece of a map
end phrase

define phrase ansgar-greets, stopping
  Ansgar looks up. "Elin," he says, and then, because something more seems
  to be needed, "You've grown."
or
  Ansgar nods.
end phrase

define phrase brite-greets, stopping
  "Good morning," you say, and Brite puts down her pencil. "Good morning,
  Elin," she says. "Well. Somebody still says it."
or
  Brite inclines her head.
end phrase

define phrase colm-greets, stopping
  "Elin!" Colm is half out of his chair before he remembers something, and
  sits down again. "You look well. Do I look well? Don't say."
or
  Colm lifts the empty glass to you.
end phrase

define phrase dagny-greets, stopping
  "West by south, freshening," says Dagny. "Hello, Elin. I saw the cart."
or
  "You again," says Dagny, pleased.
end phrase

define phrase tilde-greets, stopping
  "It's the little one!" says Tilde. "Mind my heap. Are they talking yet?
  No. Well. You ask me about any of them you like."
or
  "Still here, still dusty," says Tilde.
end phrase

define phrase case-lies-open while the fiddle case is open
  and a fiddle case lying open on the boards
end phrase

define phrase ansgar-at-work while Ansgar is in the Lodge
  Ansgar is bent over the stone with his back to you.
end phrase

define phrase ansgar-at-table while Ansgar is in the Drawing Room
  Ansgar sits at the long table with his hat on his knee.
end phrase

define phrase brite-at-counter while Brite is in the Brite's Shop
  Brite is behind the counter, doing her accounts.
end phrase

define phrase brite-at-table while Brite is in the Drawing Room
  Brite sits at the long table, very straight, with her gloves on.
end phrase

define phrase ansgar-disapproves while Ansgar is unforgiving
  You find that you are standing up straight.
end phrase

define phrase dagny-keeps-watch, cycling
  Dagny trims the great lamp, which does not need it.
or
  Dagny goes to the west window and looks at the weather that is coming.
or
  Dagny writes a line in the logbook and blots it.
end phrase

define phrases en-US
  not-leaving:
    You came all this way to see four people. You are not leaving before you
    have seen them.
  low-town-sounds:
    Somewhere below the houses, water is running.
  middle-town-sounds:
    Feet go by on a stair you cannot see.
  high-town-sounds:
    The wind leans on the wall and lets go again.
  stair-turns-you-round:
    You take it, and it climbs, and turns, and drops, and turns again, and
    comes out under the heron. You are exactly where you were.
  stair-turns-you-out:
    The stair lets you out into the court, where it began.
  lines-cross:
    The lines cross and tangle and make nothing at all. You lift every piece
    off the glass and hold them.
  five-are-one:
    You lay your own piece down last, as you did everything last, and the
    lines stop being lines. Red runs into green, green into blue, blue into
    brown, brown into black. The linen has gone tacky in the warmth of the
    lamp, and when you lift the corner all five come up together, one map.
  brite-not-that-way:
    "That has a price," says Brite, without looking round.
  map-is-a-knot:
    All five colours meet, and they make a knot. It is a drawing of a great
    many stairs with no sign of what they are stairs in. It wants the town
    behind it.
  map-meets-town:
    You lay the map on the slate and look at the town over the top edge of
    it, and your father's joke comes clear after six years. The lines are not
    streets. They are what the streets look like from here. Every red line is
    a roof ridge, every brown one a wall. And between them runs one stair,
    in all five colours, that you have never seen. It goes in under the heron
    and [em:up]; from the fish it goes [em:down]; from the bee it goes
    [em:west].
  map-shows-stair:
    With the town behind it you can read it. One stair is drawn in all five
    colours. It goes in under the heron and [em:up]; from the fish it goes
    [em:down]; from the bee it goes [em:west].
  nothing-to-fit:
    That was never part of anything else.
  only-half-a-key:
    You have half a key. Half a key is a paperweight.
  one-key-again:
    The iron tongue goes into the brass slot and turns, and something clicks.
    It is one key.
  not-a-person:
    There would be no answer.
  praised:
    That is kindly taken.
  scolded:
    That is not kindly taken.
  thanked:
    That is kindly taken.
  invited:
    The answer is no.
  ansgar-cuts-in:
    "No, Brite," says Ansgar. "Me first. I've had six years of going first."
  ansgar-works:
    Ansgar sets the chisel, taps twice, and blows the dust away.
  ansgar-reads:
    Ansgar reads it once quickly and once slowly. Then he puts the chisel
    down in its place in the row.

    "Forty-one visits," he says. "I thought the parish paid. I never asked
    who paid." He is already looking for his hat. "I owe her, then. I'll not
    be owing. Where is she? Get her to the house, Elin. I'll be at the
    table."
  ansgar-owns-up:
    Ansgar stands up to say it. "You sold his theodolite to pay his doctor,
    and I called you a thief in front of the whole street. I was wrong, and
    I was loud, and I'm sorry for both."

    Then, because he has never known what to do after a speech, he takes a
    folded square of linen out of one pocket and half a brass key out of the
    other, and pushes them down the table to you.
  ansgar-map:
    "I have mine," says Ansgar. "It stays folded. A map wants five and we
    aren't five."
  ansgar-brite:
    "She sold his theodolite the week he was dying," says Ansgar. "It was in
    a shop window before he was in the ground. I'll not say her name in
    here."
  ansgar-brite-after:
    "I had it wrong," says Ansgar. "It's a heavy thing to have wrong."
  ansgar-father:
    "He wanted a plain stone," says Ansgar. "I gave him one. This is for
    somebody else."
  ansgar-others:
    "I pay my debts and I sweep his hall," says Ansgar. "The others may do as
    they like, and they do."
  ansgar-key:
    "Half a key," says Ansgar. "He gave me the end you hold and somebody else
    the end that works. That was his idea of a joke."
  brite-forgives:
    "Granted," says Brite.
  brite-pushes-it-back:
    Brite slides the coin back across the counter with one finger. "I am not
    a slot," she says. "We say good morning in this shop."
  brite-sells:
    Brite takes the piece out of its frame, wraps it, unwraps it, and puts it
    in your hand as it is. "I would have given it to anyone who asked me
    nicely," she says. "Six years. You are the first."
  brite-sells-away:
    "I brought it with me," says Brite, "in case anybody asked." She draws it
    out of her glove and puts it in your hand. "Six years. You are the
    first."
  brite-wont:
    "I don't believe I will," says Brite. "Not for that tone."
  brite-comes:
    Brite looks at the clocks, all of them. "To the house? With him in it?"
    She puts on her gloves. "Since you ask so nicely. But I shall not speak
    first."
  brite-already:
    "I said I would, and I have," says Brite.
  brite-begins:
    "It was never the money, Ansgar," says Brite. "You could have asked me
    any day for six years."
  brite-asks-manners:
    "My fifth is in the frame there. One crown to anyone civil." She waits,
    with her head on one side. "And what do we say?"
  brite-pleased:
    "There," says Brite. "It costs nothing, and see what it buys."
  brite-not-pleased:
    "Then we have nothing to discuss," says Brite.
  brite-receipt:
    "So somebody lifted the lid," says Brite. "Don't wave it at me, Elin. I
    know what it says."
  brite-theodolite:
    "I sold it," says Brite. "It was my affair, and I would do it again.
    There is paper on it somewhere, if anybody had ever lifted a lid to
    look."
  brite-ansgar:
    "He is an honest man," says Brite. "He would pay a debt if it killed him.
    It has never crossed his mind that he might have one."
  brite-colm:
    "He used to play till they put the chairs up," says Brite. "He hasn't
    opened that case since the funeral. He won't even look at it."
  brite-dagny:
    "Up there with her weather," says Brite. "She can see everyone's chimney.
    You can't tell her anything."
  colm-owns-up:
    Colm looks at the black lines for a long time. Then he puts his hands
    flat on the table.

    "I haven't got mine," he says. "I've been saying it's safe. I don't know
    where it is, Elin. I haven't known for six years."
  colm-relieved:
    Colm lets out a breath that he seems to have been holding since 1878.
    "Under the lining. Of course it was," he says. "Take it. Take it with
    you, before I put it somewhere."
  colm-safe:
    "It's safe," says Colm.
  colm-very-safe:
    "I said it's safe. It's somewhere very safe," says Colm, to the glass.
  colm-stop-asking:
    "Have you got yours?" says Colm. "Have you actually got it, to look at?
    No, never mind. It's safe."
  colm-fiddle:
    "I don't play now," says Colm. "It's up in the loft. I don't look at it."
  colm-others:
    "I hear about them," says Colm. "It's a tavern. You hear about everyone."
  colm-father:
    "I played for him," says Colm. "At the end. He asked for the quick ones."
  colm-dagny:
    "She waves the lamp at me, New Year's," says Colm. "I don't know if she
    knows it's me."
  colm-bad-night:
    "It was the night after we buried him," says Colm. "I had a drink. I had
    several. I thought, if I can see the thing I'll burn it, so I'd better
    put it where I can't."
  colm-in-the-morning:
    "And in the morning I couldn't remember where," he says. "I've turned
    this place over. The bed, the chest, the boards."
  colm-never-look:
    "I remember being pleased with myself," says Colm. "I remember thinking:
    that's the one place I'll never look again."
  case-stays:
    It belongs up here. So, he seems to have decided, does everything else.
  case-is-his-grief:
    Your hand is on the catch, and you take it away. Whatever Colm has shut
    up in there, he has not asked you to open it.
  fiddle-stays:
    You would not know how to carry it, and he would.
  bed-searched:
    Blankets, one sock, and a great many crumbs.
  dagny-knows-better:
    "I can see the house from here," says Dagny. "There's been one chimney
    smoking in this family at a time for six years. Don't tell me they've
    sat down together. Tell me when they have."
  dagny-gives:
    "I saw the smoke," says Dagny. "From the drawing room. I saw two hats go
    in at the door, and they were both still in there when I'd done the
    readings." She takes a square of linen out of the back of the logbook,
    and something small and iron from around her neck. "That's a family,
    near enough. Here."
  dagny-content:
    "Two hats," says Dagny again, and smiles at the window.
  dagny-map:
    "It's a map of a family," says Dagny. "I won't give it to five people who
    aren't one. Get two of them to the same table and come and tell me."
  dagny-colm:
    "He used to sit on the roof and play," says Dagny. "I'd set the readings
    by it. I miss him at ten o'clock."
  dagny-key:
    "The teeth end," says Dagny. "Ansgar has the handle. It opens something
    he built that he never put on a map."
  dagny-watch-one:
    "He asked me to keep it lit until all five of us were home," says Dagny.
    "So I do."
  dagny-watch-two:
    "He meant for the week," she says. "I expect he meant for the week. But
    nobody came to tell me it was over."
  dagny-watch-three:
    "It isn't sad," says Dagny. "It's a good lamp."
  dagny-watch-done:
    "So that's the watch," says Dagny, and rubs a thumb-mark off the brass.
  dagny-taking-reading:
    Dagny holds up one finger. She is counting gusts.
  dagny-comes-back:
    Dagny writes down a number and comes back to you. "Yes," she says. "Go on.
    Or I was."
  blue-found:
    You lift the fiddle, put a hand under the plush, and there is something
    flat there. It is a square of oiled linen, creased in four. Anybody who
    had once taken the fiddle out to play it would have found it.
  lining-empty:
    There is nothing else under the plush.
  case-is-shut:
    The case is shut.
  tilde-ansgar:
    "Can't abide a debt, that one," says Tilde. "Owed me tuppence once and
    came out in the snow with it."
  tilde-brite:
    "Say good morning to her," says Tilde. "That's all she wants. You'd be
    surprised how many can't manage it."
  tilde-colm:
    "He says it's safe, does he?" says Tilde. "Show him yours, my love. See
    what his face does. And that fiddle hasn't been out of its case since
    they buried your father."
  tilde-dagny:
    "I leave her bread on the bottom step," says Tilde. "She'll come down
    when you're all home. That's what she says. I've known worse reasons."
  tilde-map:
    "He sat up with it all that last winter," says Tilde. "One for each of
    you as you came, he said, and one on top of the other."
  tilde-stair:
    "I don't sweep that one," says Tilde. "I've gone in at the heron and come
    out at the heron, and my dustpan none the fuller."
  five-seats-filled:
    The gate swings in on a garden that is on no map.

    There is a tin box on the middle seat, and a deed in it. The terrace is
    left to Ansgar, Brite, Colm, Dagny and Elin Holm together. None of them
    may sell it or keep it without the other four. Underneath, in his own
    hand: I could not think how else to get you all in one place.

    You sit down on the seat marked E. After a while there are feet on the
    folded stair. There is a heavy pair and a brisk pair. There is a pair
    that stops, and starts, and has something with it that knocks against
    the wall like a fiddle case. And a long way behind them, coming down for
    the first time in six years, not quite sure of the steps, there is one
    pair more.

before the game starts
  change the player to Elin
end before
