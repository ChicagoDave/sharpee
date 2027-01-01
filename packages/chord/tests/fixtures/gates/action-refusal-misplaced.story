story
  title: Gate Action Refusal Placement
  authors:
    Nobody
  id: gate-action-refusal-placement
  story-version: 0.0.1

define action valuing
  grammar
    value the item
  phrase valued
  default responses
    no answer:
      phrase cant
  refuse nope

  phrases en-US
    cant:
      You can't.
    nope:
      No.
    valued:
      Yes.

create the Hall
  a room

  A hall.

create a sword
  a thing, singular
  in the Hall

  A sword.

create Alex
  a person
  playable
  in the Hall

  You.

before the game starts
  change the player to Alex
