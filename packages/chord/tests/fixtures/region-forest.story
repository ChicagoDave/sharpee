story
  title: Forest Weather
  authors:
    Test
  id: region-forest
  story-version: 0.0.1

create the Forest
  a region

  on every turn while one chance in 3
    phrase forest-birdsong

  after the player entering
    phrase forest-gloom

  after the player leaving
    phrase open-sky

create the Clearing
  a room
  in the Forest
  east to the Forest Path

  A sunlit clearing in the forest.

create the Forest Path
  a room
  in the Forest
  west to the Clearing
  east to the Canyon View

  A winding path between old growth trees.

create the Canyon View
  a room
  in the Forest
  west to the Forest Path
  east to the White House

  A rocky ledge overlooking the canyon.

create the White House
  a room
  west to the Canyon View

  A boarded colonial house in an open field.

create Alex
  a person
  playable
  starts in the White House

  You.

define phrase forest-birdsong, randomly
  You hear in the distance the chirping of a song bird.
or
  A large songbird flies past overhead.

define phrase forest-gloom
  The forest closes in around you.

define phrase open-sky
  The trees thin and the sky opens up.

before the game starts
  change the player to Alex
