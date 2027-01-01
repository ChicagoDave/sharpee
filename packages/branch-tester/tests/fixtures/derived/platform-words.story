story
  title: Lamp Words
  authors:
    T
  id: lamp-words
  story-version: 0.0.1

## A derived-runner fixture for three constructs that play correctly and
## must also test correctly: a trait clause that writes a platform state
## word (`lit`, `whole`), a story action gated by `while`, and a standard
## action whose bare pattern the story moved to an action of its own. A
## fourth: a thing composing two traits that both answer one action, where
## one trait's requirement stands in front of the other's body.

before the game starts
  change the player to Keeper

define trait wick
  on the player kindling while it is lit
    refuse already-burning

  on the player kindling while it is not lit
    change it to lit
    phrase kindled

  on the player lighting
    refuse light-needs-the-word

define trait lens-seat
  on the player kindling while the glass lens is not in it
    refuse lantern-empty

define action kindling
  grammar
    kindle the target
  the target must be reachable
  default responses
    no answer:
      phrase nothing-to-kindle

  phrases en-US
    nothing-to-kindle:
      Nothing here takes a flame.

define action shouting while the tower bell is tolling
  grammar
    shout
  phrase shouted

define action humming while one chance in 2
  grammar
    hum
  phrase hummed

remove from action lighting
  light the target

extend action kindling
  grammar
    light the target

define phrase already-burning
  It is burning already.

define phrase kindled
  It catches.

define phrase light-needs-the-word
  A flame here wants the word, not a match.

define phrase lantern-empty
  There is no lens in it to throw the light.

define phrase shouted
  You shout. The bell tolls through the middle of it.

define phrase hummed
  You hum.

define phrase lens-mends
  The crack closes.

create the Lamp Room
  a room

  A room of lamps.

create Keeper
  a person
  playable
  starts in the Lamp Room
  carries the wax taper

  You.

create a wax taper aka taper
  a thing, singular

  A taper.

create a hand lamp aka lamp
  a thing, singular, light-source, wick, starts unlit
  in the Lamp Room

  A lamp.

create a great lantern aka lantern
  a container, singular, scenery, light-source, starts unlit, lens-seat, wick
  in the Lamp Room

  A lantern.

create a glass lens
  a thing, singular
  in the Lamp Room

  A lens for the lantern.

create a cracked lens aka lens
  a thing, singular, breakable, starts broken
  in the Lamp Room

  A lens.

  on the player pulling
    change the cracked lens to whole
    phrase lens-mends

create a tower bell aka bell
  a thing, singular, scenery
  in the Lamp Room
  states, reversible: unrung, tolling

  A bell.
