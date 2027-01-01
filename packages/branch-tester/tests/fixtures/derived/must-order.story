## A dedicated fixture for GH #549 Phase 4 and fault 40: a `define action`
## with two reasons to fail. They are asked in the order they are written, so
## being in the wrong place is told before the cold stove is. Not story
## content.

story
  title: Derived Must Order
  authors:
    Sharpee
  id: derived-must-order
  story-version: 0.0.1

create the Hall
  a room

  A hall.

create the Bath
  a room

  A bath.

create a stove
  a thing, singular, scenery
  in the Bath
  states, reversible: cold, hot

  A stove.

define action bathing
  grammar
    bathe

  on the player bathing while the player is not in the Bath
    refuse nowhere-to-bathe

  on the player bathing while the stove is cold
    refuse water-cold

  on the player bathing while the stove is not cold
    phrase the-bath

define phrase nowhere-to-bathe
  Not here.
define phrase water-cold
  Freezing.
define phrase the-bath
  Lovely.

create Alex
  a person
  playable
  starts in the Hall

before the game starts
  change the player to Alex
