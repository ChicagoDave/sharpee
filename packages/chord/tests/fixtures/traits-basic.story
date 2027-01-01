story
  title: Trait Declarations Fixture
  authors:
    Sharpee Platform
  id: traits-basic
  story-version: 0.0.1
  description: design.md 2.2/3.2 + ownership package - data types, trait states, ordering, role binding.
  states: open-hours, after-hours
  use scoring

define trait sealable
  states, reversible: sealed, ajar

  phrases en-US
    already-ajar:
      {capitalize the item} {verb:is item} already open.
    unsealed:
      {You} {open} {the item}.
    unsealed-empty:
      {You} {open} {the container}, which is empty.

  on the player opening while it is not sealed
    refuse already-ajar

  on the player opening while it is sealed
    change it to ajar
    emit unsealed
    phrase unsealed-empty when it is a container and it holds nothing

define trait barrable
  data
    key: entity

  phrases en-US
    barred:
      {capitalize the item} {verb:is item} barred shut.

  on the player opening while its key is in the Break Room, before sealable
    refuse barred

define trait carrying-limit
  data
    max items: optional number
    body part: optional name

  phrases en-US
    hands-full:
      {You're} carrying too much already.

  on the player taking anything as the taker while the taker holds the flimsy basket
    refuse hands-full

remove from action sleeping
  nap

define action snoozing
  grammar
    snooze
    nap
  score napped worth 1
  default responses
    no answer:
      phrase no-napping

  phrases en-US
    no-napping:
      There is no napping on duty.

create the Break Room
  a room
  north is blocked while after-hours: closed-up

  Lockers, a kettle, one sagging couch.

create a flimsy basket aka basket
  a thing, singular
  in the Break Room

  Woven this morning, regretted by noon.

define phrases en-US
  closed-up:
    The north door is bolted after hours.

create Alex
  a person
  playable

before the game starts
  change the player to Alex
