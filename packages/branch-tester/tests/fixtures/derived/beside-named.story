## A general clause beside one that names a person (ADR-423 D2). The stela's
## general clause is tested on the clerk, since the clause above it names the
## warden. Every person is named above the seal's, so it has no test: SKIPPED
## object-unreachable. The scroll's stands first, so the warden may be used.
## Not story content.

story
  title: Derived Beside Named
  authors:
    Sharpee
  id: derived-beside-named
  story-version: 0.0.1

create the Museum
  a room

  A museum.

create a warden
  a person
  in the Museum

  A warden.

create a clerk
  a person
  in the Museum

  A clerk.

create Alex
  a person
  playable
  starts in the Museum
  carries the stela
  carries the seal
  carries the scroll

before the game starts
  change the player to Alex

create a stela
  a thing, singular

  A stela.

  on the player giving the stela to the warden while holding the stela
    refuse warden-no

  on the player giving while holding the stela
    refuse keep-stela

create a seal
  a thing, singular

  A seal.

  on the player giving the seal to the warden while holding the seal
    refuse warden-no

  on the player giving the seal to the clerk while holding the seal
    refuse clerk-no

  on the player giving while holding the seal
    refuse keep-seal

create a scroll
  a thing, singular
  states, reversible: rolled, open-flat

  A scroll.

  on the player giving while the scroll is rolled
    refuse keep-scroll

  on the player giving the scroll to the warden while the scroll is not rolled
    refuse warden-no

define phrase warden-no
  The warden has one.

define phrase clerk-no
  The clerk has one.

define phrase keep-stela
  You keep the stela.

define phrase keep-seal
  You keep the seal.

define phrase keep-scroll
  You keep the scroll.
