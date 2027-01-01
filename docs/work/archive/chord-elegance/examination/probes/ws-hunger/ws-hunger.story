story
  title: Hungry
  authors:
    Test Story
  id: ws-hunger
  story-version: 0.0.1
  description: Hunger, food and a fatal end.
  use hunger
    grows 10 each turn
    peckish at 20 says feeling-peckish
    starving at 50
    fatal at 80

create the Kitchen
  a room

  A kitchen.

create the bun
  a thing, singular, edible with nutrition 30
  in the Kitchen

  A bun.

create Ives
  a person, proper
  playable
  in the Kitchen

  You.

define phrases en-US
  feeling-peckish:
    You could eat.

before the game starts
  change the player to Ives
end before
