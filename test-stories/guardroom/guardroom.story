## A test story: the lines that depend on how a thing was done. A bench to get
## off and a crate to get out of, a slot to insert a coin in or put one in,
## food to nibble, devour and munch, and two people to kill who are carrying
## something, one of them undead. One room. Written to be tested and nothing
## else; `guardroom.test-set.md` lists what it must let the tests prove.

story
  title: The Guardroom
  authors:
    Test Story
  id: guardroom
  ifid: 9022DA0B-56BE-4F1D-BBF0-63187297F1AD
  story-version: 0.0.1
  use combat

create the Guardroom
  a room

  A bare stone room.

create the bench
  a supporter, enterable, singular
  in the Guardroom

  A long bench.

create the crate
  a container, enterable, singular
  in the Guardroom

  A crate with no lid.

create the coin box
  a container, singular
  in the Guardroom

  A tin box.

create the copper coin
  a thing, singular
  in the Guardroom

  A copper coin.

create the silver coin
  a thing, singular
  in the Guardroom

  A silver coin.

create the apple
  a thing, singular, edible
  in the Guardroom

  A red apple.

create the pear
  a thing, singular, edible
  in the Guardroom

  A green pear.

create the plum
  a thing, singular, edible
  in the Guardroom

  A dark plum.

create the fig
  a thing, singular, edible
  in the Guardroom

  A dried fig.

create the loaf
  a thing, singular of loaves, edible
  servings 3
  in the Guardroom

  A long loaf.

create the mace
  a thing, singular, weapon with damage 30 and skill-bonus 90 and is-blessed true
  in the Guardroom

  A mace with a saint's mark on it.

create the skeleton
  a person, singular, combatant with health 60 and skill 10 and is-undead true
  in the Guardroom

  A skeleton in rusted mail.

create the tin key
  a thing, singular
  in the skeleton

  A tin key.

create the sentry
  a person, singular, combatant with health 20 and skill 10
  in the Guardroom

  A sentry.

create the whistle
  a thing, singular
  in the sentry

  A bone whistle.

create the page
  a person, singular, combatant with health 20 and skill 10
  in the Guardroom

  A page with empty hands.

create Alex
  a person, playable
  in the Guardroom

  You.

before the game starts
  change the player to Alex
end before
