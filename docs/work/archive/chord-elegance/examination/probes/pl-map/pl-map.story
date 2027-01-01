story
  title: Map
  id: pl-map
  story-version: 0.0.1
  authors:
    Test Story
  description: Rooms, the ways between them, and a region.

create the Vaults
  a region
  landing the Vault 1

  rooms Vault 1 to 2

    One vault is like the next.

  exits
    the Vault 1: east to the Vault 2
    the Vault 2: south to the Yard

  after the player entering
    phrase vaults-in
  end after

  on every turn
    phrase vaults-drip
  end on

create the Yard
  a room
  exits: up to the Loft
  west to the Shed through the shed door
  down is deadly: well-fall
  east to the Loft while the ladder is down
  south is blocked while the gate is shut: gate-shut
  south is blocked while the player has the coin: no-coins-out

  passage to the Shed
    grammar
      climb through the window
  end passage

  A yard.

create the Shed
  a room, dark while the lamp is off

  A shed.

create the Loft
  a room

  A loft.

create the shed door
  a door, singular, openable

  A shed door.

create the lamp
  a thing, singular, switchable, scenery, light-source
  in the Shed

  A lamp.

create the gate
  a thing, singular, scenery
  in the Yard
  states: shut, ajar

  A gate.

  after the player touching
    change the gate to ajar
  end after

create the ladder
  a thing, singular, scenery
  in the Yard
  states: folded, down

  A ladder.

  after the player touching
    change the ladder to down
  end after

create the coin
  a thing, singular
  in the Yard

  A coin.

create the lever
  a thing, singular, scenery, pullable
  in the Yard

  A lever.

  after the player pulling
    move the player to the Vaults
  end after

create Ives
  a person, proper
  playable
  in the Yard

  You.

define phrases en-US
  vaults-in:
    You are among the vaults.
  vaults-drip:
    Water drips somewhere.
  well-fall:
    You step into the well.
  gate-shut:
    The gate is shut.
  no-coins-out:
    Not with the coin.

before the game starts
  change the player to Ives
end before
