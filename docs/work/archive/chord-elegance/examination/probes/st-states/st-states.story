story
  title: States
  id: st-states
  story-version: 0.0.1
  authors:
    Test Story
  description: States, two facts on one person, counters, a machine, and who moves.
  states: calm, stormy

create the Yard
  a room
  north to the Shed

  A yard.

create the Shed
  a room

  A shed.

create the lamp
  a thing, singular, pullable, scenery
  in the Yard
  states, reversible: red, green

  A lamp.

  after the player pulling
    change the lamp to green when the lamp is red
    change the story to stormy
  end after

create Rook
  a person, proper
  in the Yard
  states, reversible: easy, angry
  states, reversible: unsure, convinced
  counter cross starts 0 between 0 and 2

  Rook.

  on the player touching
    change Rook to convinced
    raise Rook's cross by 5
  end on

  when Rook moves
    phrase rook-moved
  end when

create the bell
  a thing, singular, scenery
  in the Yard

  A bell.

  after the player touching
    move Rook to the Shed
  end after

create Ives
  a person, proper
  playable
  in the Yard

  You.

define machine signal-box
  starts idle
  state idle
    when pulling the lamp: busy
  state busy
    on enter
      phrase box-busy
    end on
end machine

define action asking
  grammar
    ask all
  phrase is-easy when Rook is easy
  phrase is-angry when Rook is angry
  phrase is-unsure when Rook is unsure
  phrase is-convinced when Rook is convinced
  phrase cross-two when Rook's cross is 2
  phrase is-green when the lamp is green
  phrase is-stormy when the story is stormy
  phrase done

define phrases en-US
  rook-moved:
    Rook is on the move.
  box-busy:
    The box is busy.
  is-easy:
    Rook is easy.
  is-angry:
    Rook is angry.
  is-unsure:
    Rook is unsure.
  is-convinced:
    Rook is convinced.
  cross-two:
    Rook is as cross as he gets.
  is-green:
    The lamp is green.
  is-stormy:
    It is stormy.
  done:
    That is all.

before the game starts
  change the player to Ives
end before
