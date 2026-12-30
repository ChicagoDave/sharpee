story
  title: Errands
  id: il-goals
  story-version: 0.0.1
  authors:
    Test Story
  description: Goals that begin, stop, repeat and speak, and what people remember.

create the Yard
  a room
  east to the Barn

  A yard.

create the Barn
  a room
  east to the Loft

  A barn.

create the Loft
  a room

  A loft.

create the pail
  a thing, singular
  in the Barn

  A pail.

create the lamp
  a thing, singular, scenery
  in the Yard
  states, reversible: cold, burning

  A lamp.

  on the player touching
    change the lamp to burning
    phrase lamp-lit
  end on

  on the player pushing
    change the lamp to cold
    phrase lamp-out
  end on

create Moll
  a person, proper
  pronouns she
  in the Yard
  mood calm
  remembers for 3 turns

  goal fetch, high
    active when the lamp is burning
    move to the Barn
    take the pail
    move to the Yard
    give the pail to Ives
  end goal

  goal chat, medium
    active when the lamp is burning
    say to the player:
      phrase moll-warm when Moll is content
      phrase moll-plain
  end goal

  A maid.

create Ives
  a person, proper
  playable
  in the Yard

  You.

define topics for Moll
  about "the pail":
    phrase moll-pail when Moll remembers the pail
    phrase moll-forgot when not Moll remembers the pail
  about "the barn":
    phrase moll-seen when the player has seen the Barn
    phrase moll-unseen when not the player has seen the Barn
end topics

define phrases en-US
  lamp-lit:
    The lamp catches.
  lamp-out:
    The lamp goes out.
  moll-warm:
    "Lovely light," says Moll.
  moll-plain:
    "There is the lamp lit," says Moll.
  moll-pail:
    "It is about somewhere," says Moll.
  moll-forgot:
    "What pail?" says Moll.
  moll-seen:
    "You have been in there," says Moll.
  moll-unseen:
    "You should go and look," says Moll.

before the game starts
  change the player to Ives
end before
