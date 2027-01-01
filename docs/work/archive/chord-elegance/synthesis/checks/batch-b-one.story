story
  title: Batch B One
  id: batch-b-one
  story-version: 0.0.1
  authors:
    Test Story
  description: Small checks.
  states: calm, loud

define action readout
  grammar
    readout
  phrase one-value with a = the coin
  phrase two-and with a = the coin and b = the hat
  phrase two-with with a = the coin with b = the hat

define action shouting
  grammar
    shout
  the player must be in the Barn: not-in-barn
  refuse when the story is loud: too-loud

define action louder
  grammar
    louder
  change the story to loud
  phrase now-loud

define action stowing
  grammar
    stow
  move the hat to the crate
  phrase hat-in when the hat is in the crate
  phrase hat-out when the hat is not in the crate

define trait folk
end trait

define condition somebody: it is a folk

define phrasebook quiet-book while the story is calm
  the-air:
    THE AIR IS STILL.
end phrasebook

define phrasebook loud-book while the story is loud
  the-air:
    THE AIR RINGS.
end phrasebook

create the Yard
  a room
  north to the Barn

  A yard. {the-air}

create the Barn
  a room
  south to the Yard

  A barn.

  after the player entering
    phrase barn-entered
  end after

create the cart
  a vehicle, singular
  movement: compass
  carries: in
  drive: player
  commands: compass
  pace: 1 turns
  in the Yard

  A cart.

create the crate
  a container, singular, scenery, openable, starts closed
  in the Yard

  A crate.

create the coin
  a thing, singular
  in the Yard

  A coin.

create the hat
  a thing, singular
  in the Yard

  A hat.

create the bell
  a thing, singular, scenery
  in the Yard

  A bell.

  on the player touching
    phrase bell-first
    change feeling toward Ives to likes
    phrase bell-last
  end on

create Rook
  a person, proper, folk
  in the Yard
  mood calm

  Rook.

create Moll
  a person, proper, folk
  in the Yard
  mood calm

  Moll.

define conversation rooks-tale for Rook
  about "war"
  beat:
    phrase rook-one
  beat:
    phrase rook-two
  conclusion:
    phrase rook-three
end conversation

define conversation molls-tale for Moll
  about "fare"
  beat:
    phrase moll-one
  conclusion:
    phrase moll-two
end conversation

define topics for Moll
  about "people":
    each somebody
      phrase names with who = the match
    end each
    phrase that-is-all
  about "loan":
    then asks moll-loan
end topics

define exchange moll-loan for Moll
  answer "yes":
    refuse moll-refuses
    phrase moll-goes-on
end exchange

create Ives
  a person, proper
  playable
  starts in the Yard

  You.

define phrases en-US
  one-value:
    ONE: {the a}.
  two-and:
    TWO-AND: {the a}, {the b}.
  two-with:
    TWO-WITH: {the a}, {the b}.
  not-in-barn:
    NOT IN THE BARN.
  too-loud:
    TOO LOUD.
  now-loud:
    NOW LOUD.
  hat-in:
    HAT IN CRATE.
  hat-out:
    HAT NOT IN CRATE.
  barn-entered:
    BARN HEARD YOU ENTER.
  bell-first:
    BELL FIRST.
  bell-last:
    BELL LAST.
  rook-one:
    ROOK ONE.
  rook-two:
    ROOK TWO.
  rook-three:
    ROOK THREE.
  moll-one:
    MOLL ONE.
  moll-two:
    MOLL TWO.
  names:
    NAMES {the who}.
  that-is-all:
    THAT IS ALL.
  moll-refuses:
    MOLL REFUSES.
  moll-goes-on:
    MOLL GOES ON.

before the game starts
  change the player to Ives
end before
