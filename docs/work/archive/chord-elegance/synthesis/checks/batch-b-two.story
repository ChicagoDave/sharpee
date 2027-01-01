story
  title: Batch B Two
  id: batch-b-two
  story-version: 0.0.1
  authors:
    Test Story
  description: Small checks.
  use expanses

define action removing-flag
  grammar
    strike
  remove the flag
  remove the post
  phrase struck

define action warming
  grammar
    warm
  start the flag's gull
  phrase warmed

define action walking-lamps
  grammar
    row
  each a-lamp
    phrase row-going when the crank is going
    change the crank to stuck when the match is not bright
    phrase row-stuck when the crank is stuck
  end each

define action checking
  grammar
    check
  phrase has-letter when the player has the letter

define action asking-crank
  grammar
    crankstate
  phrase crank-is-going when the crank is going
  phrase crank-is-stuck when the crank is stuck

define action sulking
  grammar
    sulk
  change Rook to sulky
  phrase sulked

define condition a-lamp: it is a rowlamp

define trait rowlamp
  states, reversible: dull, bright
end trait

define trait noisy
  on the player pushing
    phrase bell-rings
  end on
end trait

define trait summoning
  on the player pushing, after noisy
    phrase rook-looks
    phrase rook-looks-again
  end on
end trait

define trait mover
  on the player touching
    phrase trait-on-one
    phrase trait-on-two
    change the crank to going
  end on
end trait

define trait gift
  data
    meant: entity
  on the player squeezing
    phrase for-you with who = its meant
    move its meant to the Barn
    phrase meant-moved
  end on
end trait

define action squeezing
  grammar
    squeeze the target
  the target must be reachable

create the Grounds
  a region

create the Yard
  a room
  in the Grounds
  north to the Barn
  south to the Deck

  A yard.

create the Barn
  a room
  in the Grounds
  south to the Yard

  A barn.

create the flag
  a thing, singular, scenery
  in the Grounds

  A flag.


create the post
  a thing, singular, scenery
  in the Yard

  A post.

create the crank
  a thing, singular, scenery, mover
  in the Yard
  states, reversible: going, stuck

  A crank.

  after the player touching
    phrase thing-after
    change the crank to stuck
  end after

create the red lamp
  a thing, singular, scenery, rowlamp
  in the Yard

  Red.

create the blue lamp
  a thing, singular, scenery, rowlamp
  in the Yard

  Blue.

create the bell
  a thing, singular, scenery, noisy, summoning
  in the Yard

  A bell.

create the hat
  a thing, singular
  in the Yard

  A hat.

  on the player taking
    phrase hat-held when the player has the hat
    phrase hat-free when not the player has the hat
  end on

create the bun
  a thing, singular, gift with meant Rook
  in the Yard

  A bun.

create the pouch
  a container, singular, openable, starts closed
  in the Yard

  A pouch.

create the letter
  a thing, singular
  in the pouch

  A letter.

create Rook
  a person, proper
  in the Yard
  states, reversible: gleeful, sulky
  mood calm

  Rook.

define conversation the-party for Rook, passive
  about "party"
  beat, when Rook is gleeful:
    phrase party-one
  beat, when Rook is gleeful:
    phrase party-two
  conclusion:
    phrase party-three
end conversation

create Moll
  a person, proper
  in the Barn
  mood calm

  Moll.

  on every turn while Rook is sulky, once
    move Moll to the Yard
    phrase moll-comes
  end on

create Ives
  a person, proper
  playable
  starts in the Yard

  You.

define timer gull for the flag
  first-turn
    GULL ONE.
  second-turn
    GULL TWO.
  third-turn
    GULL THREE.
  fourth-turn
    GULL FOUR.
end timer

define phrases en-US
  crank-is-going:
    CRANK IS GOING.
  crank-is-stuck:
    CRANK IS STUCK.
  struck:
    STRUCK.
  warmed:
    WARMED.
  row-going:
    GOING.
  row-stuck:
    STUCK.
  has-letter:
    HAS THE LETTER.
  sulked:
    ROOK SULKS.
  bell-rings:
    IT RINGS.
  rook-looks:
    ROOK LOOKS UP.
  rook-looks-again:
    ROOK LOOKS AGAIN.
  trait-on-one:
    TRAIT ON, ONE.
  trait-on-two:
    TRAIT ON, TWO.
  thing-after:
    THING AFTER.
  meant-moved:
    MOVED.
  for-you:
    FOR {the who}.
  hat-held:
    HAT ALREADY HELD.
  hat-free:
    HAT NOT HELD.
  party-one:
    PARTY ONE.
  party-two:
    PARTY TWO.
  party-three:
    PARTY THREE.
  moll-comes:
    MOLL COMES.

before the game starts
  change the player to Ives
end before

create the Water
  an expanse
  size: 6 by 6

  Grey water.

  landmarks
    the Quay: 2, 2
  end landmarks

create the Quay
  a room
  seen from afar: a low wall

  A quay.

create the ship
  a vehicle, singular
  in the Water at 2, 2
  movement: open
  drive: control
  aboard: the Deck
  boarded through: the Deck
  stride: 1 units
  pace: 1 turns
  sight: 1
  seen from afar: a hull

  A ship.

create the Deck
  a room
  out to outside
  west to outside

  A deck.
