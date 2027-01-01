story
  title: Endings
  authors:
    Test Story
  id: ws-ending
  story-version: 0.0.1
  description: What still runs once a story has ended.
  use scoring

create the Cliff
  a room

  A cliff.

create the button
  a thing, singular, scenery
  in the Cliff
  states: unpressed-yet, ready

  A button.

  on the player touching
    change the button to ready
    phrase armed
  end on

  on the player pushing
    win well-done when the button is ready
    phrase after-win
  end on

create the edge
  a thing, singular, scenery
  in the Cliff

  The edge.

  on the player touching
    kill the player long-drop
    phrase after-death
  end on

create Moll
  a person, proper
  in the Cliff

  on every turn while the button is ready
    phrase moll-chatters
  end on

  Moll.

create Ives
  a person, proper
  playable
  in the Cliff

  You.

define phrases en-US
  armed:
    It lights.
  well-done:
    You have won the day.
  after-win:
    (The line after win.)
  long-drop:
    It is a long way down.
  after-death:
    (The line after death.)
  moll-chatters:
    "Lovely view," says Moll.

before the game starts
  change the player to Ives
end before
