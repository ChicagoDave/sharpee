story
  title: People
  id: tn-people
  story-version: 0.0.1
  authors:
    Test Story
  description: People who move, people who hold things, and who may be played.

create the Hall
  a room
  north to the Porch
  east to the Cellar

  A hall.

create the Porch
  a room

  A porch.

create the Cellar
  a room, dark

  A cellar.

create Moss
  a person, proper, follower
  pronouns he
  in the Hall

  Moss.

create Wren
  a person, proper, patrol with route [the Hall, the Porch] and wait-turns 2 and announces-movement true
  in the Hall

  Wren.

create the porter
  a person, guard
  in the Porch

  A porter.

create the pack horse
  a person, open-inventory
  in the Hall
  carries the saddlebag

  A horse.

create the saddlebag
  a thing, singular

  A bag.

create Oona
  a person, proper
  in the Hall
  carries the comb

  Oona.

create the comb
  a thing, singular

  A comb.

create the robot
  a person, night-vision
  playable
  in the Hall

  A robot.

  on every turn
    phrase robot-hums
  end on

create Ives
  a person, proper
  playable
  starts in the Hall

  You.

  on every turn
    phrase ives-thinks
  end on

create the mirror
  a thing, singular, scenery
  in the Hall

  A mirror.

  after the player touching
    change the player to the robot
  end after

define phrases en-US
  robot-hums:
    The robot hums.
  ives-thinks:
    Ives thinks.

before the game starts
  change the player to Ives
end before
