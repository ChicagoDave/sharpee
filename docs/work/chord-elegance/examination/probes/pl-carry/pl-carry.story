story
  title: Carry
  id: pl-carry
  story-version: 0.0.1
  authors:
    Test Story
  description: What carries the player, and what the player pushes.

create the Dock
  a room
  north to the Quay

  A dock.

create the Quay
  a room

  A quay.

create the Island
  a room

  An island.

create the trolley
  a thing, singular, pushable
  in the Dock

  A trolley.

  pushing
    between the Dock and the Quay
  end pushing

create the bucket
  a vehicle, singular
  in the Dock
  movement: line
  carries: in
  drive: state
  stops: the Dock, the Quay
  direction: both
  position
    when the rope is wound: the Quay
    otherwise: the Dock
  end position

  A bucket on a rope.

create the rope
  a thing, singular, scenery
  in the Dock
  states: slack, wound

  A rope.

  after the player touching
    change the rope to wound
  end after

create the ferry
  a vehicle, singular
  in the Quay
  movement: flight
  drive: control
  destinations: the Quay, the Island
  pace: 1 turn
  aboard: the Cabin
  boarded through: the Cabin

  A ferry.

create the Cabin
  a room
  out to outside

  A cabin.

create the bell
  a thing, singular, scenery
  in the Cabin

  A bell.

  after the player touching
    send the ferry to the Island
  end after

create Ives
  a person, proper
  playable
  in the Dock

  You.

define action asking
  grammar
    ask all
  phrase bucket-quay when the bucket is at the Quay
  phrase ferry-way when the ferry is under way
  phrase ferry-island when the ferry is at the Island
  phrase done

define phrases en-US
  bucket-quay:
    The bucket is at the quay.
  ferry-way:
    The ferry is under way.
  ferry-island:
    The ferry is at the island.
  done:
    That is all.

before the game starts
  change the player to Ives
end before
