story
  title: Jump
  id: ws-goal-jump
  story-version: 0.0.1
  authors:
    Test Story
  description: A goal that tries to jump rooms.

create the Yard
  a room

  A yard.

create the Den
  a room

  A den.

create Sly
  a person, proper
  in the Yard

  goal vanish, high
    move Sly to the Den
  end goal

  A thief.

  on every turn
    phrase sly-yard when Sly is in the Yard
    phrase sly-den when Sly is in the Den
  end on

define phrases en-US
  sly-yard:
    (Sly is in the Yard.)
  sly-den:
    (Sly is in the Den.)

create Ives
  a person, proper
  playable
  in the Yard

  You.

before the game starts
  change the player to Ives
end before
