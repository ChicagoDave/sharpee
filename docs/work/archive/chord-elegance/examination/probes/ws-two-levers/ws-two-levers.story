story
  title: Two Levers
  id: ws-two-levers
  story-version: 0.0.1
  authors:
    Test Story
  description: Two people pull two levers on one turn, and a hatch opens.

  on every turn while the red lever is down and the blue lever is down, once
    change the hatch to swung
    phrase hatch-opens
  end on

  on every turn while the red lever is down and the blue lever is up
    change the red lever to up
    phrase red-springs
  end on

  on every turn while the blue lever is down and the red lever is up
    change the blue lever to up
    phrase blue-springs
  end on

create the Bridge
  a room
  north to the Engine Room
  south to the Pump Room

  The bridge.

create the Engine Room
  a room
  south to the Bridge

  Pipes.

create the Pump Room
  a room
  north to the Bridge

  Tanks.

create the hatch
  a thing, singular, scenery
  in the Bridge
  states: sealed, swung

  A round hatch.

create the red lever
  a thing, singular, scenery, pullable
  in the Engine Room
  states, reversible: up, down

  A red lever.

  after Rhea pulling
    change the red lever to down
  end after

create the blue lever
  a thing, singular, scenery, pullable
  in the Pump Room
  states, reversible: up, down

  A blue lever.

  after Dov pulling
    change the blue lever to down
  end after

create the bell
  a thing, singular, scenery
  in the Bridge
  states: quiet, rung

  The ship's bell.

  on the player touching
    change the bell to rung
    phrase bell-rings
  end on

create Rhea
  a person, proper
  in the Bridge

  goal as-asked, high
    move to the Engine Room
    wait for the bell is rung
    pull the red lever
    move to the Bridge
  end goal

  The engineer.

create Dov
  a person, proper
  in the Bridge

  goal as-asked, high
    move to the Pump Room
    wait for the bell is rung
    pull the blue lever
    move to the Bridge
  end goal

  The pump man.

create Ives
  a person, proper
  playable
  in the Bridge

  You.

define phrases en-US
  hatch-opens:
    Above you the hatch unseals with a sigh.
  red-springs:
    Somewhere a lever springs back.
  blue-springs:
    Somewhere a lever springs back.
  bell-rings:
    The bell sounds through the ship.

before the game starts
  change the player to Ives
end before
