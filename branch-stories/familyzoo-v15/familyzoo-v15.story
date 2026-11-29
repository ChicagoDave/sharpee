story
  title: Family Zoo (v15 — Scoring & Endgame)
  authors:
    John Googol
  id: familyzoo-v15
  ifid: E4BD4DCE-693D-4068-A3BB-EC203A25B83C
  story-version: 0.0.2
  description: Sharpee tutorial step 15 — `use scoring`, `score ... worth`, and `award`.
  use scoring

create the Zoo Entrance aka entrance, gates, gate
  a room
  south to the Main Path

  first time
    Your family piles out of the car, buzzing with excitement — a
    whole day at the zoo! You straighten the strap of your backpack
    and take it all in. You stand before the wrought-iron gates of
    the Willowbrook Family Zoo. A cheerful welcome sign arches over
    the entrance, and a small ticket booth sits to one side. A
    sturdy iron fence runs along either side of the gates. The main
    path leads south into the zoo grounds.

  You stand before the wrought-iron gates of the Willowbrook Family Zoo.
  A cheerful welcome sign arches over the entrance, and a small ticket
  booth sits to one side. A sturdy iron fence runs along either side of
  the gates. The main path leads south into the zoo grounds.

create the Main Path aka path, gravel path
  a room
  east to the Petting Zoo
  west to the Aviary
  south to the Supply Room
  south is blocked while the staff gate is closed: staff-gate-blocked

  A wide gravel path winds through the heart of the zoo. Colorful
  direction signs point every which way. A park bench sits beside the
  path. To the east, the petting zoo. To the west, the aviary. A staff
  gate blocks the path to the south. The entrance is back to the north.

create the Petting Zoo aka petting area, pen
  a room
  score visit worth 5

  A cheerful open-air enclosure that smells of warm hay and fur. A feed
  dispenser is mounted on a post, and an info plaque is posted by the
  gate. The main path is back to the west.

  after the player entering
    award visit
  end after

create the Aviary aka bird house, dome
  a room
  west to the Gift Shop
  score visit worth 5

  You step inside a soaring mesh dome. A toucan eyes you curiously from a
  branch overhead, and rope perches crisscross the space. A small
  waterfall splashes into a stone basin. A plaque hangs near the
  entrance. The gift shop is to the west. The main path is back to the east.

  after the player entering
    award visit
  end after

create the Supply Room aka storage room, storeroom
  a room
  south to the Nocturnal Animals Exhibit
  north is blocked while the staff gate is closed: staff-gate-blocked
  score visit worth 5

  A cluttered storage room behind the staff gate. Metal shelves line the
  walls. A cork board on the wall is covered with staff schedules. A
  battered radio sits on one of the shelves. The staff gate leads back
  north.

  after the player entering
    award visit
  end after

create the Nocturnal Animals Exhibit aka nocturnal exhibit, nocturnal animals, exhibit
  a room
  dark
  score visit worth 5

  A cool, dimly lit cavern designed to simulate nighttime. Glass
  enclosures line both walls with soft red lights. You can see sugar
  gliders, bush babies, and a barn owl. A warning sign is posted near
  the entrance. The exit leads back north to the supply room.

  after the player entering
    award visit
  end after

create the Gift Shop aka shop, store
  a room
  score visit worth 5

  A small zoo gift shop crammed with stuffed animals and
  postcards{pins}. A large souvenir penny press machine stands near the
  door. A disposable camera sits on the counter. The aviary is back to
  the east.

  after the player entering
    award visit
  end after

create the Staff Parking Lot
  a room

  A small staff parking lot beyond the zoo fence. Off limits to
  visitors.

create Alex
  a person
  playable
  starts in the Zoo Entrance

  Just an ordinary visitor to the zoo.

create the staff keycard aka keycard, key card, card, key
  a thing, singular
  in the Zoo Entrance

  A white plastic keycard with "WILLOWBROOK ZOO — STAFF ONLY" printed in
  blue.

create the staff gate aka gate, metal gate, staff door
  a thing, singular
  scenery, openable, lockable with the staff keycard
  in the Main Path

  A sturdy metal gate with a "STAFF ONLY" sign.

  on the player examining
    phrase gate-look
      A sturdy metal gate with a "STAFF ONLY" sign.
    phrase gate-status-closed when the staff gate is closed
      The staff gate is set into the fence.
    phrase gate-status-open when the staff gate is open
      The staff gate is set into the fence, standing wide open.
  end on

create the welcome sign aka sign
  a thing, singular
  scenery
  in the Zoo Entrance

  A brightly painted wooden sign reads: "WELCOME TO WILLOWBROOK FAMILY
  ZOO."

create the ticket booth aka booth
  a thing, singular
  scenery
  in the Zoo Entrance

  A small wooden booth with a "Self-Guided Tours" sign.

create the iron fence aka fence, railing
  a thing, singular
  scenery
  in the Zoo Entrance

  A tall wrought-iron fence with animal silhouettes.

create the direction signs aka signs, arrow signs
  a thing
  scenery, plural
  in the Main Path

  Arrow signs: PETTING ZOO (east), AVIARY (west), EXIT (north).

create the flower beds aka flowers
  a thing
  scenery, plural
  in the Main Path

  Tidy beds of marigolds and petunias.

create the hay bale aka hay, bale
  a thing, singular
  scenery
  in the Petting Zoo

  A large round bale of golden hay.

create the toucan aka toco toucan
  a thing, singular
  scenery
  in the Aviary

  A Toco toucan with an enormous orange-and-black bill.

create the waterfall aka water, basin
  a thing, singular
  scenery
  in the Aviary

  A gentle artificial waterfall cascading into a stone basin.

create the rope perches aka perches, ropes
  a thing
  scenery, plural of rope perch
  in the Aviary

  Thick sisal ropes strung between wooden posts.

create the metal shelves aka shelves, shelf
  a thing
  scenery, plural of metal shelf
  in the Supply Room

  Industrial metal shelving units stacked with supplies.

create the sugar gliders aka gliders
  a thing
  scenery, plural
  in the Nocturnal Animals Exhibit

  A family of tiny sugar gliders with enormous dark eyes.

create the bush babies aka galagos
  a thing
  scenery, plural of bush baby
  in the Nocturnal Animals Exhibit

  Two bush babies with impossibly large round eyes.

create the barn owl aka owl
  a thing, singular
  scenery
  in the Nocturnal Animals Exhibit

  An enormous barn owl with a heart-shaped white face.

create the snake aka python, snake enclosure
  a thing, singular
  scenery
  in the Nocturnal Animals Exhibit
  score confession worth 5

  A thick-bodied python coiled behind glass, nearly invisible in the dim
  red light.

create the stuffed animals aka plush, toys
  a thing
  scenery, plural
  in the Gift Shop

  Shelves of plush tigers, pandas, and penguins.

create the postcards aka cards, postcard rack
  a thing
  scenery, plural
  in the Gift Shop

  A spinning rack of postcards showing the zoo's greatest hits.

create the enamel pins aka pins, pin, rack, pin rack
  a thing
  scenery, plural
  in the Gift Shop

  A spinning rack of enamel pins: parrots, pygmy goats, a grinning
  snake. Every one of them costs more than it should.

create the cork board aka board, notices
  a thing, singular
  scenery
  in the Supply Room

  A cork board with staff schedules. A note in red marker: "DON'T
  FORGET: nocturnal exhibit lights need new batteries!"

create the info plaque aka plaque, brass plaque
  a thing, singular
  scenery, readable
  in the Petting Zoo

  A brass plaque mounted on a wooden post near the petting zoo gate.

  on the player reading
    phrase plaque-text
      PYGMY GOATS — These Nigerian Dwarf goats are gentle, curious, and
      always hungry.

      HOLLAND LOP RABBITS — Known for their floppy ears. Our pair,
      Biscuit and Marmalade, were born here in 2023.
  end on

create the aviary plaque aka information board
  a thing, singular
  scenery, readable
  in the Aviary

  A colorful information board near the aviary entrance.

  on the player reading
    phrase plaque-text
      WELCOME TO THE AVIARY — Home to over 30 species!

      TOCO TOUCAN — Its bill weighs less than a smartphone.

      SCARLET MACAW — Can live over 75 years. Our oldest, Captain, is
      42.
  end on

create the warning sign aka warning, yellow sign
  a thing, singular
  scenery, readable
  in the Supply Room

  A yellow warning sign near the nocturnal exhibit entrance.

  on the player reading
    phrase sign-text
      CAUTION: The Nocturnal Animals Exhibit is kept dark. Please use a
      flashlight. Do NOT use camera flash. (We don't talk about the
      Great Owl Incident of 2022.)
  end on

create the zoo brochure aka brochure, pamphlet, leaflet
  a thing, singular
  readable
  in the Zoo Entrance
  score read worth 5

  A glossy tri-fold brochure with "WILLOWBROOK FAMILY ZOO" on the cover.

  on the player reading
    award read
    phrase brochure-text
  end on

create the zoo map aka map, folding map
  a thing, singular
  in the Zoo Entrance
  score collected worth 5

  A colorful folding map of the Willowbrook Family Zoo.

  after the player taking
    award collected
  end after

create the backpack aka rucksack, pack
  a container, singular
  in the Zoo Entrance

  A small red canvas backpack.

create the bag of animal feed aka feed, animal feed, bag of feed, corn
  a thing, singular of bags of animal feed
  in the Petting Zoo

  A small brown paper bag filled with dried corn and pellets.

create the souvenir penny aka penny, coin
  a thing, singular
  in the Main Path

  A shiny copper penny.

create the park bench aka bench, benches, seat
  a supporter, singular
  scenery
  holds 3
  in the Main Path

  A sturdy park bench painted forest green.

create the lunchbox aka lunch box, box
  a container, singular
  openable
  in the Main Path

  A dented metal lunchbox decorated with cartoon zoo animals.

create the juice box aka juice, drink
  a thing, singular
  in the lunchbox

  A small juice box with a picture of a happy elephant.

create the feed dispenser aka dispenser
  a container, singular
  openable, scenery
  in the Petting Zoo

  A coin-operated feed dispenser mounted on a wooden post. Sign: "FREE —
  Just Turn!"

create the souvenir press aka press, penny press, machine
  a container, singular
  scenery
  in the Gift Shop

  A heavy cast-iron machine with a big crank handle. A slot on top
  accepts pennies, and the mechanism stamps them with a zoo animal
  design. A sign reads: "INSERT PENNY, TURN HANDLE, KEEP FOREVER!"

create the flashlight aka torch, light, lamp
  a thing, singular
  light-source, switchable
  in the Supply Room

  A heavy-duty yellow flashlight.

  phrase detail while the flashlight is on:
    It clicks faintly as it powers up.

  phrase detail while the flashlight is lit:
    A thin beam plays across the floor.

create the radio aka portable radio
  a thing, singular of radios
  scenery, switchable
  in the Supply Room

  A battered portable radio held together with duct tape. The antenna is
  bent at a jaunty angle. A faded sticker on the side reads "ZOO FM —
  All Animals, All The Time."

  phrase detail while the radio is on:
    It hums softly.

create the disposable camera aka camera
  a thing, singular
  in the Gift Shop

  A cheap yellow disposable camera with "ZOO MEMORIES" printed on the
  side.

define phrase pins, cycling
  and a spinning rack of enamel pins wobbles by the register
or
  and the enamel-pin rack stands picked half bare
or
  nothing
end phrase

define trait pettable
  phrases en-US
    petted:
      You pet the animal. It seems pleased.

  on the player petting
    phrase petted
  end on
end trait

define trait feedable
  data
    food: entity
  states, reversible: hungry, content

  phrases en-US
    no-feed:
      You don't have any animal feed.
    already-fed:
      You've already fed them. They look contentedly full.
    fed:
      You offer some feed. The animal eats it gratefully.

  on the player feeding
    the actor must have its food: no-feed
    it must be hungry: already-fed
    change it to content
    phrase fed
  end on
end trait

define trait chatty
  on every turn while one chance in 2
    phrase parrot-chatter
  end on
end trait

define trait restless
  phrases en-US
    bleating:
      The pygmy goats are bleating loudly and headbutting the fence.
      They seem very hungry!

  on every turn while it is hungry
    phrase bleating
  end on
end trait

remove from action touching
  stroke the thing

define action petting
  grammar
    pet the animal
    stroke the animal
  the animal must be reachable
  refuse without animal: cant-pet
  otherwise refuse cant-pet

  phrases en-US
    cant-pet:
      You can't pet that.

define action feeding
  grammar
    feed the animal
  the animal must be reachable
  refuse without animal: not-an-animal
  otherwise refuse not-an-animal

  phrases en-US
    not-an-animal:
      That's not something you can feed.

define action photographing
  grammar
    photograph the target
    photo the target
    snap the target
  score snapshot worth 5
  the player must hold the disposable camera: no-camera
  award snapshot
  phrase took-photo

  phrases en-US
    no-camera:
      You don't have a camera. There's one in the gift shop.
    took-photo:
      Click! You snap a photo of {the target}. That one's going on the
      fridge.

create the zookeeper aka keeper, sam
  a person
  in the Main Path
  score farewell worth 5

  A friendly zookeeper in khaki overalls. A name tag reads "Sam."

  phrase present:
    Sam the zookeeper is here, jingling a ring of keys.

create the pygmy goats aka goats, goat
  a thing
  scenery, plural
  in the Petting Zoo
  pettable
  feedable with food the bag of animal feed
  restless
  score fed worth 10
  score confession worth 5

  Three pygmy goats hoping you have food.

  phrase petted:
    You reach down and pet the nearest goat. It leans into your hand and
    bleats happily. The others crowd around, demanding equal attention.
  phrase fed:
    You scatter some feed on the ground. The pygmy goats rush over,
    bleating excitedly, and devour the corn and pellets in seconds. The
    smallest goat looks up at you with big grateful eyes.
  phrase present:
    Three pygmy goats mill about hopefully, eyeing your pockets for
    snacks.

  after the player feeding
    award fed
  end after

create the rabbits aka rabbit, bunnies
  a thing
  scenery, plural
  in the Petting Zoo
  pettable
  feedable with food the bag of animal feed
  score fed worth 10
  score confession worth 5

  A pair of Holland Lop rabbits with floppy ears.

  phrase petted:
    You gently stroke one of the rabbits. Its fur is incredibly soft. It
    twitches its nose at you contentedly.
  phrase fed:
    You sprinkle some pellets near the rabbits. Biscuit and Marmalade
    hop over cautiously, then munch away happily.
  phrase present:
    A pair of Holland Lop rabbits lounges near the hay bale, ears
    flopped.

  after the player feeding
    award fed
  end after

define sequence feeding time
  at turn 11
    change the pygmy goats to hungry
    phrase zoo-feeding-time-announced
      *DING DONG* "It's FEEDING TIME at the Petting Zoo! Come watch our
      pygmy goats and rabbits enjoy their favorite snacks!"
  8 turns later
    change the pygmy goats to hungry
    phrase zoo-feeding-time-announced
  8 turns later
    change the pygmy goats to hungry
    phrase zoo-feeding-time-announced
  8 turns later
    change the pygmy goats to hungry
    phrase zoo-feeding-time-announced
end sequence

define phrase parrot-chatter, randomly
  Polly wants a cracker!
or
  SQUAWK! Pretty bird! Pretty bird!
or
  Pieces of eight! Pieces of eight!
or
  Who's a good bird? WHO'S A GOOD BIRD?
or
  BAWK! Welcome to the zoo!
end phrase

define phrase brochure-text, verbatim
  WILLOWBROOK FAMILY ZOO — Your Guide

  EXHIBITS:
    Petting Zoo — East from Main Path
    Aviary — West from Main Path
    Gift Shop — West from Aviary
    Nocturnal Animals — Staff Area

  "Where every visit is a wild adventure!"
end phrase

define phrases en-US
  staff-gate-blocked:
    The staff gate is closed.
  victory:
    Congratulations! You've earned your MASTER ZOOKEEPER badge! You've
    visited every exhibit, befriended the animals, collected souvenirs,
    and even stayed after hours to hear what the animals really think.
    The Willowbrook Family Zoo will never forget you!

    *** You have won ***

before the game starts
  change the player to Alex
end before
