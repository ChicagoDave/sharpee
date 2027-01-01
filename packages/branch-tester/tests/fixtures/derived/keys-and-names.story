## A dedicated fixture for GH #549 Phase 3: a cellar door whose lockable
## names a key (the runner holds the key and types `unlock cellar door with
## iron key`), a padlock whose lockable names none (the `with` slot is
## dropped), a pear whose name is also the pear display's alias (the runner
## types the alias nothing else answers to), a shadow and a figure that
## answer to each other's names (SKIPPED name-ambiguous), and a stove whose
## `closed` is the openable flag beside its declared `cold`/`hot` state (the
## flag is written, the state kept; `not closed` is written as `open`). Not
## story content.

story
  title: Derived Keys And Names
  authors:
    Sharpee
  id: derived-keys-and-names
  story-version: 0.0.1

create the Hall
  a room
  north to the Pantry through the cellar door

  A hall.

create the Pantry
  a room

  A pantry.

create a cellar door
  a door, singular, lockable with the iron key, starts locked
  states: shut, swung

  A cellar door.

  after the player unlocking
    change the cellar door to swung

create an iron key
  a thing, singular
  in the Hall

  An iron key.

create a strongbox
  a container, singular, openable, lockable with the iron key, starts locked
  in the Hall

  A strongbox.

  on the player opening while the strongbox is locked
    refuse box-locked

create a padlock
  a thing, singular, lockable, starts locked
  in the Hall

  A padlock.

  on the player unlocking
    refuse padlock-rusted

create a display of pears aka pears, pear
  a thing, singular of displays of pears, scenery
  in the Hall

  A display of pears.

create a pear aka green pear
  a thing, singular
  in the Hall

  A pear.

  on the player taking
    refuse pear-bruised

create a shadow aka figure
  a thing, singular, scenery
  in the Hall

  A shadow.

  on the player examining
    refuse shadow-shifts

create a figure aka shadow
  a thing, singular, scenery
  in the Hall

  A figure.

create a stove
  a container, singular, openable
  in the Hall
  states, reversible: cold, hot

  A stove.

  on the player examining while the stove is hot and the stove is closed
    refuse stove-hot-closed

  on the player examining while the stove is hot
    refuse stove-hot-open

define phrase box-locked
  The strongbox is locked.
define phrase padlock-rusted
  The padlock is rusted shut.
define phrase pear-bruised
  The pear is bruised.
define phrase shadow-shifts
  The shadow shifts.
define phrase stove-hot-closed
  Hot, and closed.
define phrase stove-hot-open
  Hot, and open.

create Alex
  a person
  playable
  starts in the Hall

before the game starts
  change the player to Alex
