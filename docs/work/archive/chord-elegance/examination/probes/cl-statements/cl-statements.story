story
  title: Statements
  id: cl-statements
  story-version: 0.0.1
  authors:
    Test Story
  description: What each statement does, one at a time.

create the Hall
  a room

  A hall.

create the Attic
  a room

  An attic.

create the coin
  a thing, singular
  in the Hall
  states, reversible: dull, bright

  A coin.

create the moth
  a thing, singular
  in the Hall

  A moth.

create the cap
  a thing, singular, wearable
  in the Attic

  A cap.

create the dial
  a thing, singular, scenery, pullable, marked with level 1
  in the Hall

  A dial.

  after the player pulling
    change the coin to bright
    set the dial's level to 4
    phrase dial-reads with level = the dial's level
    remove the moth
    make the player wear the cap
    make Rook wear the scarf
    Rook takes the coin
    start warning
    emit dial-pulled
  end after

  after the player touching
    make the player take off the cap
    stop warning
    change the player to Rook
  end after

define trait marked
  data
    level: number
end trait

define timer warning
  first-turn
  second-turn
    A bell rings below.
  third-turn
end timer

define machine listener-box
  starts deaf
  state deaf
    when event dial-pulled: awake
  state awake, terminal
    on enter
      phrase box-wakes
    end on
end machine

create the scarf
  a thing, singular of scarves, wearable
  in the Attic

  A scarf.

create Rook
  a person, proper
  playable
  in the Hall

  Rook, in person.

create Ives
  a person, proper
  playable
  in the Hall

  You are Ives.

define phrases en-US
  dial-reads:
    The dial reads {number:level}.
  box-wakes:
    The box wakes.

when the game starts
  do-first-look
  show-banner
end when

before the game starts
  change the player to Ives
end before
