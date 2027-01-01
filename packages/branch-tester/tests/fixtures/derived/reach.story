## A dedicated fixture for the derived runner's implicit arrangement: a
## scroll inside a locked chest (the runner unlocks and opens the chest to
## reach it), a door the player must unlock and open (its `after opening`
## needs the door closed and unlocked, the key held), a rope that needs its
## tool held to cut, a cook in another room with a text topic (the runner
## walks the player to her) and an entity topic about the rope in the Hall
## (the runner brings the rope to her too), and a room whose `after entering`
## fires on movement, not on a typed verb. Not story content.

story
  title: Derived Reach
  authors:
    Sharpee
  id: derived-reach
  story-version: 0.0.1

create the Hall
  a room
  north to the Pantry through the cellar door

  A hall.

  after the player entering
    phrase hall-entered

create the Pantry
  a room

  A pantry.

create a chest
  a container, singular, openable, lockable with the brass key, starts locked
  in the Hall

  A chest.

create a brass key
  a thing, singular
  in the Pantry

  A key.

create a scroll
  a thing, singular, readable
  in the chest

  A scroll.

  on the player reading
    phrase scroll-text

create a cellar door
  a door, singular, lockable with the iron key
  states: shut, swung

  A cellar door.

  after the player opening
    change the cellar door to swung

create an iron key
  a thing, singular
  in the Pantry

  An iron key.

create a rope
  a thing, singular, cuttable with the knife
  in the Hall
  states: whole, cut

  A rope.

  on the player cutting
    change the rope to cut

create a knife
  a thing, singular of knives
  in the Pantry

  A knife.

create the cook
  a person
  in the Pantry

  The cook.

define topics for the cook
  about "the weather": phrase weather-talk
  about the rope: phrase rope-talk

create Alex
  a person
  playable
  starts in the Hall

define phrase hall-entered
  You enter the hall.
define phrase scroll-text
  The scroll reads.
define phrase weather-talk
  Fine weather.
define phrase rope-talk
  Mind that rope.

before the game starts
  change the player to Alex
