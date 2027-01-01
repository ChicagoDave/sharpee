story
  title: Names
  id: tn-names
  story-version: 0.0.1
  authors:
    Test Story
  description: How a name is printed, and what a player may type for it.

create the Quay
  a room
  east to Potters' Row

  A stone quay.

create Potters' Row
  a room

  A row of kilns.

create the queen
  a person
  pronouns she
  in the Quay

  There is only one.

create the harbour master
  a person, proper
  in the Quay

  A man with a list.

create Tobias aka groundskeeper
  a person, proper
  pronouns he
  in the Quay

  Tobias, in his boots.

create the Constant Ellen
  a thing, singular, proper, scenery
  in the Quay

  A ship.

create the brine
  a thing, singular
  in the Quay

  Salt water.

create the clay pots aka crocks
  a thing, plural
  in the Quay

  Pots.

create the field mice
  a thing, plural of field mouse
  in the Quay

  Mice.

create the wall safe
  a thing, singular of wall safes
  in the Quay

  A safe.

create the oar
  a thing, singular
  in the Potters' Row

  An oar.

create Ives
  a person, proper
  playable
  starts in the Quay

  You.

define condition the-pots-in-hand: the player has the clay pots

define action telling-count
  grammar
    tally
  phrase pots-held when the clay pots is in the Quay
  phrase pots-gone when the clay pots is not in the Quay

define phrases en-US
  pots-held:
    The pots are on the quay.
  pots-gone:
    The pots have gone.

before the game starts
  change the player to Ives
end before
