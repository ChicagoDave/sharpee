story
  title: Prints
  id: pt-prints
  story-version: 0.0.1
  authors:
    Test Story
  description: What an article prints, and a few things the paper tests asked.

create the Gatehouse
  a room
  north to Glass Lane

  A gatehouse.

create Glass Lane
  a room

  A lane.

create the brass urn
  a container, singular
  in the Gatehouse

  An urn.

create the queen
  a person, proper
  in the Gatehouse

  The queen.

create the satchel
  a container, singular, openable, starts open
  in the Gatehouse

  A satchel.

create the pen
  a thing, singular
  in the satchel

  A pen.

create the lamp
  a thing, singular, switchable, starts off
  in the Gatehouse

  phrase detail while the lamp is off:
    The lamp is dark.
  phrase detail while the lamp is in the Gatehouse:
    It stands by the door.

create the bell
  a thing, singular, scenery
  in the Gatehouse

  A bell.

  on the player touching
    phrase has-pen when the player has the pen
    phrase no-pen when not the player has the pen
    phrase mood-line
  end on

define phrasebook first-book while the lamp is off
  mood-line:
    From the first book.
end phrasebook

define phrasebook second-book while the lamp is off
  mood-line:
    From the second book.
end phrasebook

create Ives
  a person, proper
  playable
  in the Gatehouse

  You.

define phrases en-US
  has-pen:
    You have the pen.
  no-pen:
    You do not have the pen.

before the game starts
  change the player to Ives
end before
