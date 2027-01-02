story
  title: Gate Unknown Classifier
  authors:
    Nobody
  id: gate-unknown-classifier
  story-version: 0.0.1

define trait treasure
  phrases en-US
    gleams:
      It gleams.

define action appraising
  grammar
    appraise the item
  phrases en-US
    worthless:
      Worthless.
    priceless:
      Priceless.

  on the player appraising while the item is not a treasur
    refuse worthless

  on the player appraising while the item is a scenery
    refuse worthless

  on the player appraising while the item is a treasure and the item is a container
    refuse worthless

  on the player appraising while not (the item is a treasure and the item is a container)
    phrase priceless

create the Hall
  a room

  A hall.

create the guard
  a person
  in the Hall
  never harms a ghost

  A guard.

create Alex
  a person
  playable
  in the Hall

  You.

before the game starts
  change the player to Alex
