story
  title: Worst
  authors:
    Test Story
  id: fd-worst
  story-version: 0.0.1
  description: The faults that do most harm, in one small story.

create the Moor
  a region

  on every turn
    phrase wind-blows
  end on

create the Yard
  a room
  in the Moor

  A yard.

create the coin
  a thing, singular
  in the Yard

  A coin.

create the oar
  a thing, singular
  in the Yard

  An oar.

create the letter
  a thing, singular
  in the Yard

  A letter.

create the notice
  a thing, singular, scenery, readable
  in the Yard

  A notice.

create the cap
  a thing, singular, wearable
  in the Yard

  A cap.

  on the player taking
    refuse not-yours
  end on

create the dial
  a thing, singular, scenery, settable
  in the Yard
  states, reversible: low, middling, high

  A dial.

  phrase detail while the dial is low:
    It is low.
  phrase detail while the dial is middling:
    It is middling.
  phrase detail while the dial is high:
    It is high.

create the bell
  a thing, singular, scenery
  in the Yard

  A bell.

  on the player touching
    phrase two-numbers with first = 3 and second = 4
  end on

create Rook
  a person, proper
  in the Yard
  mood calm
  burdened by the-theft
  knows the-theft, witnessed

  A trader.

create Ives
  a person, proper
  playable
  in the Yard

  You.

define greetings for Rook
  first time:
    phrase rook-hello
end greetings

define phrases en-US
  wind-blows:
    The wind blows.
  not-yours:
    That is not yours.
  two-numbers:
    It says {number:first} and {number:second}.
  rook-hello:
    "Good day," says Rook.

before the game starts
  change the player to Ives
end before
