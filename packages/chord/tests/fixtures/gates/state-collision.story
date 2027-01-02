story
  title: Gate: state collision
  authors:
    Nobody
  id: gate-state-collision
  story-version: 0.0.1

define trait feedable
  feedable states, reversible: hungry, content

define trait moody
  moody states, reversible: content, grumpy

create a llama
  a thing, singular, scenery
  feedable
  moody

create Alex
  a person
  playable

  You.

before the game starts
  change the player to Alex
