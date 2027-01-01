story
  title: Far Talk
  id: ws-far-talk
  story-version: 0.0.1
  authors:
    Test Story
  description: Speaking to somebody in the next room, and a sound that sets two people going.

create the Yard
  a room
  east to the Den, audible

  A yard.

create the Den
  a room
  west to the Yard, audible

  A den.

create Tod
  a person, proper, listener
  in the Den
  states, reversible: idle, called

  goal come, high
    active when Tod is called
    move to the Yard
  end goal

  after hearing the shrill
    change Tod to called
  end after

  A turtle.

create Meg
  a person, proper, listener
  in the Den
  states, reversible: idle, called

  goal come, high
    active when Meg is called
    move to the Yard
  end goal

  after hearing the shrill
    change Meg to called
  end after

  A hare.

create Ives
  a person, proper
  playable
  in the Yard

  You.

define action whistling
  grammar
    whistle
  play sound shrill
  phrase you-whistle

define sound shrill
  heard: A shrill whistle.
end sound

define topics for Tod
  about "the den":
    phrase tod-den
end topics

define phrases en-US
  you-whistle:
    You whistle.
  tod-den:
    "It is dark," says Tod.

before the game starts
  change the player to Ives
end before
