story
  title: Matrix
  id: matrix
  story-version: 0.0.1
  authors:
    Test Story
  description: One yard, for trying when a condition is read.
%at story%

create the Yard
  a room

  YARDTEXT.

%at yard%

create the Barn
  a room%barn words%

  BARNTEXT.

%at barn%

create the Loft
  a room

  A loft with no way up to it.

create the coin
  a thing, singular
  in the Loft
  states, reversible: dull, bright

  A coin.

create the mark
  a thing, singular
  in the Loft
  states, reversible: clear, marked

  A mark.

create the hat
  a thing, singular, wearable%hat words%
  in the Yard

  A hat.

%at hat%

create the lever
  a thing, singular, scenery, pullable
  in the Yard

  A lever%lever words%.

%at lever%

create the crate
  a thing, singular
  in the Loft

  A crate.

%at crate%

create the stone
  a thing, singular%stone words%
  in the Yard

  A stone.

create Rook
  a person, proper
  in the Yard
  mood calm

  Rook keeps the yard.

%at rook%

create Nell
  a person, proper
  in the Yard
  mood calm

  Nell mends fences.

%at nell%

create Ives
  a person, proper
  playable
  starts in the Yard

  You are new here.

define action brightening
  grammar
    brighten
  change the coin to bright

define action dulling
  grammar
    darken
  change the coin to dull

define action checking
  grammar
    check
  phrase yes-text when the mark is marked

define action cleaning
  grammar
    clean
  change the mark to clear

define action homing
  grammar
    home
  move the player to the Yard

define action shoving
  grammar
    shove
  move the crate to the Barn

define action unshoving
  grammar
    unshove
  move the crate to the Loft

%at top%

define phrases en-US
  yes-text:
    YESTEXT.
  no-text:
    NOTEXT.
%at phrases%

before the game starts
  change the player to Ives
%at start%
end before
