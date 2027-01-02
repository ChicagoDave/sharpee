story
  title: Each Package Parse Fixture
  authors:
    Sharpee Platform
  id: each-package-parse
  story-version: 0.0.1
  description: E1 any / E2 no / E3 each + the match binder (ratchet 2026-07-12) in every approved host position.

define condition hungry-neighbor: it is hungry
define condition stray-treasure: it is a treasure and it is not in the Trophy Barn
define condition alarm-trigger: it is a treasure and the player holds it

define trait skittish
  skittish states: calm, spooked

  phrases en-US
    all-clear:
      Nothing stirs.
    scatter:
      Everything scatters.

  on the player prodding while any alarm-trigger and no stray-treasure
    refuse all-clear

  on the player prodding while any alarm-trigger and any stray-treasure
    each hungry-neighbor
      change the match to spooked
    phrase scatter

define action tallying
  grammar
    tally

  phrases en-US
    nothing-stray:
      Every treasure is home.
    tally-note:
      One more for the ledger.

  on the player tallying while no stray-treasure
    refuse nothing-stray

  on the player tallying while any stray-treasure
    each stray-treasure
      move the match to the Trophy Barn
    phrase tally-note when any stray-treasure

create the Trophy Barn
  a room
  north is blocked while any alarm-trigger: sealed-up

  A barn with a ledger and strong opinions.

create Alex
  a person
  playable
  starts in the Trophy Barn

create a pygmy goat
  a thing, singular, skittish
  in the Trophy Barn
  states: hungry, content

  after the player feeding while no alarm-trigger
    each hungry-neighbor
      change the match to content
      phrase fed-note with animal = the match
      phrase hungry-note when the match is hungry
      each stray-treasure
        move the match to the Trophy Barn

define sequence closing sweep
  at turn 3
    phrase sweep-note when any alarm-trigger
    phrase guard-note when no smoking sign is spooked
    each hungry-neighbor
      change the match to content

define phrases en-US
  sealed-up:
    The doors are sealed while treasure walks.
  fed-note:
    Chewing sounds from {animal}.
  hungry-note:
    Still peckish.
  sweep-note:
    The keeper sweeps the yard.
  guard-note:
    The sign hangs steady.

before the game starts
  change the player to Alex

define trait treasure
