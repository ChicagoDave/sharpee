story
  title: Each Iteration Fixture
  authors:
    Sharpee Platform
  id: each-iteration
  story-version: 0.0.1
  description: E1/E2/E3 end-to-end through story-loader (each package P4).
  use scoring

define condition stray-crate: it is a container and it is not in the store room
define condition penned-crate: it is a container and it is in the pen
define condition dusty-thing: it is a supporter and it is in the pen
define condition keeper-present: it is a person and it is in the store room

define action tidying
  grammar
    tidy the target

  phrases en-US
    already-tidy:
      Nothing is loose.

  on the player tidying while no stray-crate
    refuse already-tidy

define action polishing
  grammar
    polish the target

define trait tidyable
  score tidied worth 3

  phrases en-US
    tucked:
      Tucked away.
    tidy-note:
      All tidy.
    spotted-red:
      The red one first.
    spotted-blue:
      Then the blue one.
    dust-spotted:
      A dust bunny lurks.
    dusted:
      Inspection complete.

  on the player tidying
    each stray-crate
      phrase spotted-red when the match is the red crate
      phrase spotted-blue when the match is the blue crate
      move the match to the store room
      set the match's shine to 9
      award tidied
      phrase tucked when the match is in the store room
    phrase tidy-note

  on the player reading
    each dusty-thing
      phrase dust-spotted when the match is in it
    phrase dusted

define trait polishable
  data
    shine: number, starts 1

  phrases en-US
    not-penned:
      Not in the pen.
    polished:
      Gleaming now.

  on the player polishing while it is not a container or it is not in the pen
    refuse not-penned

  on the player polishing while it is a container and it is in the pen
    change it to gleaming
    phrase polished

create the pen
  a room
  tidyable

  after the player entering
    each penned-crate
      phrase both-note when the match is in the pen
      each dusty-thing
        move the match to the store room
        phrase inner-note when the match is in the store room
    each keeper-present
      phrase keeper-note

create the store room
  a room

  after the player entering
    each penned-crate
      change the match to gleaming when one chance in 2

create Alex
  a person
  playable
  starts in the pen

create a red crate
  a container, singular
  polishable
  in the pen
  states: dull, gleaming

create a blue crate
  a container, singular
  polishable
  in the pen
  states: dull, gleaming

create a green crate
  a container, singular
  polishable
  in the store room
  states: dull, gleaming

create a dust bunny
  a supporter, singular
  in the pen

  on the player reading
    each stray-crate
      move the match to the store room
      phrase noted when the match is in the store room
    phrase ledger-note

define sequence sweep up
  at turn 2
    each dusty-thing
      move the match to the store room

define phrases en-US
  both-note:
    Still in the pen.
  keeper-note:
    The keeper looks in.
  inner-note:
    One less dust bunny here.
  noted:
    Noted in the ledger.
  ledger-note:
    The ledger is up to date.

before the game starts
  change the player to Alex
