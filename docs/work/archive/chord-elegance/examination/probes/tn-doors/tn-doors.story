story
  title: Doors
  id: tn-doors
  story-version: 0.0.1
  authors:
    Test Story
  description: A door that opens and a grinder that closes, each by a clause.

create the Shop
  a room
  north to the Back Room through the shutter

  A shop.

create the Back Room
  a room

  A back room.

create the shutter
  a door, singular, openable, lockable with the brass key, starts locked

  A shutter.

  after the player unlocking
    change the shutter to open
  end after

create the brass key
  a thing, singular
  in the Shop

  A key.

create the grinder
  a container, singular, openable, switchable, starts open, starts on
  in the Shop

  A grinder.

  after the player switching_off
    change the grinder to closed
  end after

create Ives
  a person, proper
  playable
  in the Shop

  You.

before the game starts
  change the player to Ives
end before
