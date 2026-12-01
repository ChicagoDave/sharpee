story
  title: Family Zoo (v12 — Event Clauses)
  authors:
    John Googol
  id: familyzoo-v12
  ifid: 21B2F1D7-8CBB-4F94-B49A-3CDF83A6772F
  story-version: 0.0.2
  description: Sharpee tutorial step 12 — `on`, `before`, and `after the player entering`.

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

  A cheerful open-air enclosure that smells of warm hay and fur. A feed
  dispenser is mounted on a post. The main path is back to the west.

create the Aviary aka bird house, dome
  a room
  west to the Gift Shop

  You step inside a soaring mesh dome. A toucan eyes you curiously from a
  branch overhead, and rope perches crisscross the space. A small
  waterfall splashes into a stone basin. A plaque hangs near the
  entrance. The gift shop is to the west. The main path is back to the east.

create the Supply Room aka storage room, storeroom
  a room
  south to the Nocturnal Animals Exhibit
  north is blocked while the staff gate is closed: staff-gate-blocked

  A cluttered storage room behind the staff gate. Metal shelves line the
  walls. A cork board on the wall is covered with staff schedules. A
  battered radio sits on one of the shelves. The staff gate leads back
  north.

create the Nocturnal Animals Exhibit aka nocturnal exhibit, nocturnal animals, exhibit
  a room
  dark

  A cool, dimly lit cavern designed to simulate nighttime. Glass
  enclosures line both walls with soft red lights. You can see sugar
  gliders, bush babies, and a barn owl. A warning sign is posted near
  the entrance. The exit leads back north to the supply room.

create the Gift Shop aka shop, store
  a room

  A small zoo gift shop crammed with stuffed animals and
  postcards{pins}. A large souvenir penny press machine stands near the
  door. The aviary is back to the east.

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

  A glossy tri-fold brochure with "WILLOWBROOK FAMILY ZOO" on the cover.

  on the player reading
    phrase brochure-text
  end on

create the zoo map aka map, folding map
  a thing, singular
  in the Zoo Entrance

  A colorful folding map of the Willowbrook Family Zoo.

create the backpack aka rucksack, pack
  a container, singular
  in the Zoo Entrance

  A small red canvas backpack.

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

define phrase pins, cycling
  and a spinning rack of enamel pins wobbles by the register
or
  and the enamel-pin rack stands picked half bare
or
  nothing
end phrase

create the zookeeper aka keeper, sam
  a person
  in the Main Path

  A friendly zookeeper in khaki overalls. A name tag reads "Sam."

  phrase present:
    Sam the zookeeper is here, jingling a ring of keys.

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
