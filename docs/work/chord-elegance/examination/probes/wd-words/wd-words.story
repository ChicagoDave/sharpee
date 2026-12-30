story
  title: Words
  id: wd-words
  story-version: 0.0.1
  authors:
    Test Story
  description: Phrases, text that varies, values in a sentence, books and overrides.
  states: day, night

create the Yard
  a room

  first time
    You have never seen a yard so neat.

  A yard{sky-look}. The gate is shut.

  room name while the story is night:
    The Yard, by Moonlight

create the purse
  a thing, singular
  in the Yard
  counter pence starts 5

  A purse.

  on the player touching
    phrase purse-holds with sum = the purse's pence
    phrase two-things with one = the purse with two = the bell
  end on

create the bell
  a thing, singular, scenery
  in the Yard

  A bell with [em:RING ME] on it, and [chalk:a scrawl].

  after the player touching
    phrase bell-says
    phrase bell-spoken
      Somebody shouts at you to stop.
  end after

create the lamp
  a thing, singular, scenery, pullable
  in the Yard

  A lamp.

  on the player pulling
    change the story to night
    phrase mood-line
  end on

create the notice
  a thing, singular, scenery
  in the Yard

  A notice.

  on the player examining
    phrase notice-text
  end on

create Ives
  a person, proper
  playable
  in the Yard

  You.

define browser classes
  chalk
end classes

define phrase sky-look while the story is day
  where the sun is out
end phrase

define phrase bell-says, stopping
  Clang.
or
  Clunk.
end phrase

define phrase notice-text, verbatim
  NO
     BALL
        GAMES
end phrase

define phrasebook night-book while the story is night
  mood-line:
    It is dark now.
end phrasebook

define phrasebook day-book
  mood-line:
    It is light yet.
end phrasebook

override message taking-taken
  {You} {take} {the item}, and it is heavier than it looks.
end override

define phrases en-US
  purse-holds:
    There are {number:sum} pence in it.
  two-things:
    You touch {the one} and look at {the two}.

before the game starts
  change the player to Ives
end before
