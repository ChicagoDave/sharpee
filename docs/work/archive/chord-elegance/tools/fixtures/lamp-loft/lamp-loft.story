story
  title: The Lamp Loft
  id: lamp-loft
  story-version: 0.0.1
  authors:
    Test Story
  description: A loft, a lamp and somebody waiting for light.

create the Yard
  a room
  up to the Loft

  A cobbled yard below a loft ladder.

create the Loft
  a room

  A bare loft under the slates.

create the lamp
  a thing, singular, light-source, starts unlit
  in the Yard

  A tin lamp with a clean wick.

  on the player lighting
    the lamp must be in the Loft: too-windy
  end on

  after the player lighting
    win loft-lit
  end after

create Marta
  a person, proper
  in the Loft

  Marta waits by the window.

create Ives
  a person, proper
  playable
  starts in the Yard

  You, with soot on your hands.

define phrases en-US
  too-windy:
    The wind takes the flame. Somewhere out of it would do better.
  loft-lit:
    The loft fills with yellow light, and Marta laughs.

before the game starts
  change the player to Ives
end before
