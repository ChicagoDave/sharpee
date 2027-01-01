## A story in two files.

story
  title: Files
  authors:
    Test Story
  id: ws-files
  story-version: 0.0.1
  description: A room in a file of its own, and a note in the wrong place.

create the Hall
  a room
  east to the Barn

  A hall.

create the bench
  a thing, singular, scenery
  in the Hall

  ## The bench hides the key in chapter two.
  A bench.

create Ives
  a person, proper
  playable
  in the Hall

  You.

import "rooms/barn"

before the game starts
  change the player to Ives
end before
