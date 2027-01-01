story
  title: Gate Noun Dispatch
  authors:
    Nobody
  id: gate-noun-dispatch
  story-version: 0.0.1

create a narrator
  a thing, singular
  states, reversible: listening, finished

create the Pawnshop
  a room

  A narrow pawnshop with a glass counter.

create a brass lamp
  a thing, singular
  in the Pawnshop
  states: shelved, priced

  A dented brass lamp.

create a silver spoon
  a thing, singular
  in the Pawnshop
  states: shelved, priced

  A tarnished silver spoon.

create a glass eye
  a thing, singular
  in the Pawnshop

  A glass eye that stares at nothing.

create a tin cup
  a thing, singular
  in the Pawnshop
  states: dull, shiny

  A dented tin cup.

  on the player polishing
    phrase polished

create a display case
  a thing, singular, scenery
  in the Pawnshop

  A locked display case.

create Alex
  a person
  playable
  starts in the Pawnshop

  You.

  after appraising
    phrase appraised

define action appraising
  grammar
    appraise the item
  phrases en-US
    fixed:
      That is part of the shop.
    worthless:
      The pawnbroker will not look at it.
    paste:
      The pawnbroker taps it with a fingernail. Paste.
    put-it-down:
      Put it on the counter first.
    appraised:
      The pawnbroker names a price.
    first-appraisal:
      The pawnbroker screws a loupe into one eye.

  on the player appraising while the item is a scenery
    refuse fixed

  on the player appraising while the item is not a treasure
    refuse worthless

  on the player appraising while the item is the glass eye
    refuse paste

  on the player appraising while the player holds the item
    refuse put-it-down

  on the player appraising while not the player holds the item
    change the brass lamp to priced when the item is the brass lamp
    select on the item
      when silver spoon
        change the silver spoon to priced
    phrase appraised
    phrase first-appraisal when the narrator is listening
    change the narrator to finished

define action polishing
  grammar
    polish the item
  phrases en-US
    cant-polish:
      That will not take a shine.
    polished:
      You rub until it shines.
    already-polished:
      It shines already.

  on the player polishing while the item is not the tin cup
    refuse cant-polish

  on the player polishing while the item is the tin cup
    change the tin cup to shiny
    phrase polished
    refuse already-polished

define action pocketing
  grammar
    take the item
  move the item to the player
  phrase pocketed

  phrases en-US
    pocketed:
      You pocket it.

before the game starts
  change the player to Alex
