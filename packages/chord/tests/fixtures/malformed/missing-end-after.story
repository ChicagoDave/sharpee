story
  title: Broken After
  authors:
    Nobody
  id: broken-after
  story-version: 0.0.1

create the East Room
  a room
  after the player entering
    phrase stumble
  end after

create the West Room
  a room

  A bare room.

define phrases en-US
  stumble:
    Careful!

create Alex
  a person
  playable

before the game starts
  change the player to Alex
