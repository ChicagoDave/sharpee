story
  title: Owner Dispatch
  authors:
    Nobody
  id: owner-dispatch
  story-version: 0.0.1

define trait treasure

define trait polishable

define trait counterfeit
  phrases en-US
    paste:
      The pawnbroker taps it with a fingernail. Paste.

  on the player appraising
    refuse paste

create the Pawnshop
  a room

  A narrow pawnshop with a glass counter.

create the pawnbroker
  a person
  in the Pawnshop
  states: watchful, chatty

  A pawnbroker with a jeweller's loupe on a string.

create a brass lamp
  a thing, singular
  treasure
  in the Pawnshop
  states: shelved, priced

  A dented brass lamp.

  after the player appraising
    change the brass lamp to priced

create a silver spoon
  a thing, singular
  treasure
  in the Pawnshop
  states: shelved, priced

  A tarnished silver spoon.

  after the player appraising
    change the silver spoon to priced

create a glass eye
  a thing, singular
  treasure, counterfeit
  in the Pawnshop

  A glass eye that stares at nothing.

create a tin cup
  a thing, singular
  polishable
  in the Pawnshop
  states: dull, shiny

  A dented tin cup.

  after the player polishing
    change the tin cup to shiny

create a display case
  a thing, singular, scenery
  in the Pawnshop

  A locked display case.

create Alex
  a person
  playable
  starts in the Pawnshop

  You.

define action appraising
  grammar
    appraise the item
  phrases en-US
    fixed:
      That is part of the shop.
    worthless:
      The pawnbroker will not look at it.
    put-it-down:
      Put it on the counter first.
    appraised:
      The pawnbroker names a price.
    first-appraisal:
      The pawnbroker screws a loupe into one eye.

  on the player appraising while the item is scenery
    refuse fixed

  on the player appraising while the item is not a treasure
    refuse worthless

  on the player appraising while the player holds the item
    refuse put-it-down

  on the player appraising while not the player holds the item
    phrase appraised
    phrase first-appraisal when the pawnbroker is watchful
    change the pawnbroker to chatty

define action polishing
  grammar
    polish the item
  phrases en-US
    cant-polish:
      That will not take a shine.
    polished:
      You rub until it shines.

  on the player polishing while the item is not a polishable
    refuse cant-polish

  on the player polishing while the item is a polishable
    phrase polished

before the game starts
  change the player to Alex
