story
  title: Physical State
  authors:
    T
  id: physical-state
  story-version: 0.0.1

before the game starts
  change the player to Courier

create the Specimen Room
  a room

  A room.

create Courier
  a person
  playable
  starts in the Specimen Room

  You.

create a sorting machine aka machine
  a thing, singular, scenery
  in the Specimen Room

  A machine.

create a specimen jar aka jar
  a thing, singular, breakable, fragile
  in the Specimen Room
  states, reversible: shelved, swept

  A jar.

  after the player breaking
    change the specimen jar to swept
    phrase shards

create a mooring line aka line
  a thing, singular
  in the Specimen Room
  states, reversible: slack, fast

  A line.

  on the player tying the mooring line to the sorting machine
    change the mooring line to fast
    phrase line-made-fast

create a call button aka button
  a thing, singular, scenery, pushable
  in the Specimen Room

  A button.

  after the player pushing
    play sound bell

create the Back Room
  a room
  west to the Specimen Room

  A back room.

create the porter aka porter
  a person, listener
  in the Specimen Room

  A porter.

  after hearing the bell
    move the porter to the Back Room
    move the porter to the Specimen Room
    phrase porter-answers

define sound bell

define phrase porter-answers
  The porter looks in and out again.

define phrase shards
  Shards.

define phrase line-made-fast
  Fast.
