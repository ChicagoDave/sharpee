## A test story: one place for every line the platform prints that is no
## action's. Two things with one name, a drawer to open, a cap to put on, a
## lever whose rule fails, two people passing something on, a line said next
## door, and an ending. Two rooms. Written to be tested and nothing else;
## `typesetter.test-set.md` lists what it must let the tests prove.

story
  title: The Type Shop
  authors:
    Test Story
  id: typesetter
  story-version: 0.0.1

define condition idle-neighbor: it is idle

define trait inked
  inked states: dry, wet

create the Press Room
  a room
  east to the Paper Store, audible

  A press fills most of the room.

create the Paper Store
  a room

  Paper, floor to ceiling.

create a red case aka case
  a thing, singular
  in the Press Room

  A case of capitals.

create a blue case aka case
  a thing, singular
  in the Press Room

  A case of small letters.

create a drawer
  a container, openable, singular
  in the Press Room

  A shallow drawer.

create a letter
  a thing, singular
  in the drawer

  A lead letter Q.

create a cap
  a thing, wearable, singular
  in the Press Room

  A paper cap.

create a roller
  a thing, singular, inked
  in the Press Room
  motion states: idle, turning

  A roller.

create a brush
  a thing, singular
  in the Press Room
  states: idle, busy

  A brush.

create a lever
  a thing, singular, scenery
  in the Press Room

  A long lever.

  on the player touching
    each idle-neighbor
      change the match to wet

create a bell
  a thing, singular, scenery
  in the Press Room

  A brass bell for closing time.

  on the player touching
    win

create Cara
  a person
  in the Press Room
  mood calm
  knows the fire, witnessed, certain
  spreads chatty to anyone

  A compositor.

create Dora
  a person
  in the Press Room
  mood calm
  spreads nothing

  An apprentice.

create Vey
  a person
  in the Paper Store
  mood calm

  The owner.

  goal name-the-price, high
    say vey-names-price to Orrin

create Orrin
  a person
  in the Paper Store
  mood calm

  A paper merchant.

create Alex
  a person, playable
  in the Press Room

  You.

before the game starts
  change the player to Alex

define phrase vey-names-price
  "Forty a ream," says Vey.

override message taking-taken
  Yours now.

override message waiting-time-passes, cycling
  Tick.
or
  Tock.

override messages en-US
  dropping-dropped:
    Down it goes.
  opening-opened:
    Open.

override messages fr-FR
  closing-closed:
    Fini.
