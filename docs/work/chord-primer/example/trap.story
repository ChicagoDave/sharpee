story
  title: Traps
  id: traps
  ifid: 5B0C1F6E-2A4D-4E7B-9C31-7D2A8E4F6B11
  states: early, late
  authors:
    Example Author

define action waking-up
  grammar
    wake the target
  otherwise refuse nothing-wakes

define trait sleepy-light
  on the player waking-up
    change it to lit
    phrase woke
  end on
end trait

define trait sleepy-lid
  on the player waking-up
    change it to open
    phrase woke
  end on
end trait

define trait noted
  on the player examining
    phrase trait-speaks
  end on
end trait

create the Hall
  a room
  east to the Study

  A hall.

create the Study
  a room

  A study.

create the lamp
  a thing, singular, light-source, starts unlit, sleepy-light
  in the Hall

  A lamp.

  phrase detail while the lamp is lit:
    It is burning.

create the chest
  a container, singular, openable, starts closed, sleepy-lid
  in the Hall

  A chest.

create the coin
  a thing, singular
  in the chest

  A coin.

create the rope
  a thing, singular, scenery, pullable
  in the Hall

  A rope.

  on the player pulling
    phrase tug
  end on

create the lever
  a thing, singular, scenery
  in the Hall

  A lever.

  on the player pulling
    phrase lever-pulled
  end on

  on the player pushing
    phrase lever-pushed
  end on

create the ledger
  a thing, singular, noted
  in the Hall

  A ledger.

  on the player examining
    phrase own-speaks
  end on

  after the player examining
    phrase own-after
  end after

create the stone
  a thing, singular
  in the Hall

  A stone.

  when the stone moves
    phrase stone-moved
  end when

  after the player touching
    change the story to late
    phrase story-read when the story is late
  end after

create Sam
  a person, proper
  playable
  starts in the Hall

define phrases en-US
  nothing-wakes:
    Nothing wakes.
  woke:
    You say wake.
  tug:
    You tug the rope.
  lever-pulled:
    The lever comes down.
  lever-pushed:
    The lever goes up.
  trait-speaks:
    The trait's clause ran.
  own-speaks:
    The ledger's own clause ran.
  own-after:
    The ledger's after clause ran.
  stone-moved:
    The stone moved.
  story-read:
    The story is late.

before the game starts
  change the player to Sam
end before
