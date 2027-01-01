story
  title: Sea
  id: pl-sea
  story-version: 0.0.1
  authors:
    Test Story
  description: Open water, what is seen across it, and sails.
  use expanses
  use sailing

create the Sound
  an expanse
  size: 10 by 10
  drift: 1 unit every 20 turns
  wind: from north
  landmarks
    the Harbour: 1, 1
    the Lighthouse: 1, 6
  end landmarks

  Grey water.

create the Harbour
  a room
  sight: 8
  seen from afar: a line of low roofs

  A harbour.

create the Lighthouse
  a room
  sight: 8
  seen from afar: a white tower

  A lighthouse.

create the cask
  a thing, singular, floats
  in the Sound at 2, 2

  A cask.

create the skiff
  a vehicle, singular of skiffs
  in the Sound at 1, 2
  movement: open
  carries: in
  drive: player
  commands: naval, compass
  stride: 1 unit
  sight: 8
  seen from afar: a small sail
  sailing
    0 to 44 degrees: stopped
    45 to 180 degrees: 1 turn
    calm: stopped
  end sailing

  A skiff.

create Ives
  a person, proper
  playable
  in the skiff

  You.

define action asking
  grammar
    ask all
  phrase see-tower when the Lighthouse is in sight
  phrase near-harbour when the skiff is within 2 of the Harbour
  phrase in-irons when the skiff is in irons
  phrase done

define phrases en-US
  see-tower:
    The lighthouse is in sight.
  near-harbour:
    The harbour is near.
  in-irons:
    She lies still.
  done:
    That is all.

before the game starts
  change the player to Ives
end before
