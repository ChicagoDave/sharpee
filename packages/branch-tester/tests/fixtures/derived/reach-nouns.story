## A dedicated fixture for the derived runner's reach of every noun a
## command names (GH #549 Phase 2): a clerk who carries an apron and dough
## (wearing needs the apron held; touching needs the dough in the room), two
## clauses on the clerk as the viewer and recipient (the item slot is
## unnamed — the coin the player carries fills it for showing; for giving
## the coin has a clause of its own, so the button fills it), a locket whose viewer is
## unnamed with the clerk already present, a medal in a room with nobody in
## it (the first declared person is brought in), a guard in the Pantry
## receiving the coin, a plank whose inserting clause needs a container the
## clause never names (the closed crate in the Hall fills the `in` slot and
## is opened for it), and a
## ghost in no room at all (SKIPPED subject-offstage, as before). Not story
## content.

story
  title: Derived Reach Nouns
  authors:
    Sharpee
  id: derived-reach-nouns
  story-version: 0.0.1

create the Hall
  a room
  north to the Pantry
  east to the Attic

  A hall.

create the Pantry
  a room

  A pantry.

create the Attic
  a room

  An attic.

create the clerk
  a person
  in the Hall
  carries the apron
  carries the dough

  A clerk.

  on the player showing
    refuse clerk-shrug

  on the player giving
    refuse clerk-shrug

create the apron
  a thing, singular, wearable

  An apron.

  on the player wearing
    refuse apron-no

create the dough
  a thing, singular

  Dough.

  on the player touching
    refuse dough-no

create the locket
  a thing, singular
  in the Hall

  A locket.

  on the player showing
    refuse locket-glint

create the medal
  a thing, singular
  in the Attic

  A medal.

  on the player showing
    refuse medal-shine

create the guard
  a person
  in the Pantry

  A guard.

  on the player giving
    refuse guard-no

create the ghost
  a person

  A ghost.

  on the player showing
    refuse ghost-fade

create the coin
  a thing, singular

  A coin.

  on the player giving
    refuse coin-keep

create the button
  a thing, singular

  A button.

create the crate
  a container, singular, openable
  in the Hall

  A crate.

create the plank
  a thing, singular
  in the Hall

  A plank.

  on the player inserting
    refuse plank-no

define phrase clerk-shrug
  The clerk shrugs.
define phrase apron-no
  Not that apron.
define phrase dough-no
  Keep off the dough.
define phrase locket-glint
  The locket glints.
define phrase medal-shine
  The medal shines.
define phrase guard-no
  The guard declines.
define phrase ghost-fade
  The ghost fades.
define phrase plank-no
  The plank will not fit.
define phrase coin-keep
  You keep the coin.

create Alex
  a person, proper
  playable
  starts in the Hall
  carries the coin
  carries the button

before the game starts
  change the player to Alex
