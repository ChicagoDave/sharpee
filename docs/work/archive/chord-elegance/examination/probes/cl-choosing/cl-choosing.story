story
  title: Choosing
  id: cl-choosing
  story-version: 0.0.1
  authors:
    Test Story
  description: Choosing by a value, by a count and by turn, and doing a thing to each of a set.

create the Hall
  a room

  A hall.

create the lamp
  a thing, singular, scenery, pullable
  in the Hall
  states, reversible: red, green, blue

  A lamp.

  after the player pulling
    select on the lamp's state
      when red
        phrase lamp-was-red
        change the lamp to green
      when green
        phrase lamp-was-green
        change the lamp to blue
    end select
  end after

create the drum
  a thing, singular, scenery
  in the Hall

  A drum.

  after the player touching
    first time
      phrase drum-one
    second time
      phrase drum-two
    select stopping
      phrase drum-low
    or
      phrase drum-high
    end select
  end after

create the shelf
  a supporter, singular of shelves, scenery, pushable
  in the Hall

  A shelf.

  after the player pushing
    each on-the-shelf
      move the match to the Hall
      phrase falls with thing = the match
    end each
    phrase shelf-bare
  end after

create the cup
  a thing, singular
  on the shelf

  A cup.

create the plate
  a thing, singular
  on the shelf

  A plate.

define condition on-the-shelf: it is in the shelf

create Ives
  a person, proper
  playable
  in the Hall

  You.

define phrases en-US
  lamp-was-red:
    Red goes to green.
  lamp-was-green:
    Green goes to blue.
  drum-one:
    One.
  drum-two:
    Two.
  drum-low:
    A low note.
  drum-high:
    A high note.
  falls:
    {capitalize the thing} falls.
  shelf-bare:
    The shelf is bare.

before the game starts
  change the player to Ives
end before
