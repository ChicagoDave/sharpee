story
  title: Each Package Compile Fixture
  authors:
    Sharpee Platform
  id: each-package-compile
  story-version: 0.0.1
  description: E1 any / E2 no / E3 each + the match compiling to IR (each package P3).

define condition stray-treasure: it is a treasure and it is not in the Trophy Barn
define condition alarm-trigger: it is a treasure and the player holds it
define condition barn-occupant: it is in the Trophy Barn
define condition calm-occupant: it is calm and it is in the Trophy Barn

define trait skittish
  skittish states: calm, spooked

  phrases en-US
    all-clear:
      Nothing stirs.
    scatter:
      Everything scatters.

  on the player prodding while any alarm-trigger and it is not in the Trophy Barn
    refuse all-clear

  on the player prodding while any alarm-trigger and no stray-treasure
    refuse all-clear

  on the player prodding while any alarm-trigger and any stray-treasure
    each calm-occupant
      change the match to spooked
    phrase scatter

define action tallying
  grammar
    tally

  phrases en-US
    not-here:
      You are not in the barn.
    tally-note:
      One more for the ledger.

  on the player tallying while the player is not in the Trophy Barn
    refuse not-here

  on the player tallying while the player is in the Trophy Barn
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

create a no smoking sign
  a thing, singular, skittish
  in the Trophy Barn

create a pygmy goat
  a thing, singular
  in the Trophy Barn
  states: hungry, content

  after the player feeding while no alarm-trigger
    each barn-occupant
      phrase fed-note with animal = the match
      phrase hungry-note when the match is hungry
      each stray-treasure
        move the match to the Trophy Barn

define sequence closing sweep
  at turn 3
    phrase sweep-note when no smoking sign is spooked
    each calm-occupant
      change the match to spooked

define phrases en-US
  sealed-up:
    The doors are sealed while treasure walks.
  fed-note:
    Chewing sounds nearby.
  hungry-note:
    Still peckish.
  sweep-note:
    The keeper sweeps the yard.

before the game starts
  change the player to Alex

define trait treasure
