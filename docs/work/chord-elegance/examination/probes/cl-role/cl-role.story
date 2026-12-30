story
  title: Role
  id: cl-role
  story-version: 0.0.1
  authors:
    Test Story
  description: A trait that answers for the one who takes.
  on every turn while the bell is rung, once
    phrase bell-fades
  end on

create the Hall
  a room
  north to the Porch

  A hall.

create the Porch
  a room

  A porch.

  after the player entering while the player has the coin
    phrase porch-coin
  end after

create the coin
  a thing, singular
  in the Hall

  A coin.

  on the player touching, pushing, pulling
    phrase coin-cold
  end on

create the ring
  a thing, singular
  in the Hall

  A ring.

create the bell
  a thing, singular, scenery
  in the Hall
  states: quiet, rung

  A bell.

  after the player touching, once
    change the bell to rung
    phrase bell-rings
  end after

create Rook
  a person, proper, wary
  in the Hall

  Rook.

  on the player giving the coin
    phrase rook-coin
  end on

  on the player giving
    refuse rook-no
  end on

  on the player showing the coin
    phrase rook-coin
  end on

  on taking
    phrase rook-takes
  end on

define trait wary
  on the player taking anything as the taker
    phrase taker-seen
  end on
end trait

create the lever
  a thing, singular, scenery, pullable, creaky, stiff
  in the Hall

  A lever.

  after the player pulling
    Rook takes the ring
  end after

define trait stiff
  on the player pulling
    phrase lever-stiff
  end on
end trait

define trait creaky
  on the player pulling, before stiff
    phrase lever-creaks
  end on
end trait

create Ives
  a person, proper
  playable
  in the Hall

  You.

define phrases en-US
  bell-fades:
    The last of the bell dies away.
  porch-coin:
    The coin is warm in your hand.
  coin-cold:
    It is cold.
  bell-rings:
    The bell rings.
  rook-coin:
    Rook looks at the coin.
  rook-no:
    Rook shakes his head.
  rook-takes:
    Rook helps himself.
  taker-seen:
    Rook sees you take it.
  lever-stiff:
    The lever is stiff.
  lever-creaks:
    The lever creaks.

before the game starts
  change the player to Ives
end before
