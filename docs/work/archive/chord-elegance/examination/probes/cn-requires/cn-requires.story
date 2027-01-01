story
  title: Requires
  id: cn-requires
  story-version: 0.0.1
  authors:
    Test Story
  description: What must be so, and what may not be.

create the Yard
  a room
  north to the Shed

  A yard.

create the Shed
  a room

  A shed.

create the coin
  a thing, singular
  in the Yard
  states, reversible: dull, bright

  A coin.

create the hat
  a thing, singular, wearable
  in the Yard

  A hat.

create the mitten
  a thing, singular, wearable
  in the Yard

  A mitten.

create the gong
  a thing, singular, scenery
  in the Yard

  A gong.

  on the player touching
    the player must have the coin: needs-coin
    the player must wear the hat: needs-hat
    refuse when the player wears the mitten: no-mitten
    change the coin to bright
    phrase gong-first when the coin is bright
    phrase gong-second when not the coin is bright
  end on

create the jug
  a thing, singular
  in the Yard

  A jug.

  on the player taking
    refuse jug-stays
  end on

create Ives
  a person, proper
  playable
  in the Yard

  You.

define action calling
  grammar
    call
  the player must be in the Shed: not-here
  refuse when the coin is dull: too-dull
  phrase called

define action searching-both
  grammar
    survey
  the player must be in the Yard or in the Shed: not-surveyed
  phrase surveyed

define phrases en-US
  needs-coin:
    You need the coin.
  needs-hat:
    You need the hat.
  no-mitten:
    Not in mittens.
  gong-first:
    The gong shines.
  gong-second:
    The gong is dull.
  jug-stays:
    The jug stays.
  not-here:
    Not from here.
  too-dull:
    Too dull.
  called:
    You call.
  not-surveyed:
    Nothing to survey here.
  surveyed:
    You survey the place.

before the game starts
  change the player to Ives
end before
