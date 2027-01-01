## A dedicated fixture for GH #549 Phase 4: `after` clauses behind their
## `on` clause's refusals. The banana's `on taking` refuses while the story
## is calm — a three-valued state the floor cannot negate, so the `after`
## is SKIPPED negation (not arranged INTO the refusal, as it once was). The
## crate's `on opening` refuses while locked — a flag, so the `after` writes
## `unlocked` and runs. The lamp's `on examining` refuses while dark — a
## two-valued declared state, so the `after` writes `bright` and runs
## (`dark` and `lit` are reserved for the platform's own light, so the
## states are `dim` and `bright`). The
## relic's `on taking` refuses unconditionally, so its `after` can never
## fire: SKIPPED intercepted. Not story content.

story
  title: Derived Intercepting
  authors:
    Sharpee
  id: derived-intercepting
  story-version: 0.0.1
  states: calm, hunted, chase

create the Hall
  a room

  A hall.

create a banana
  a thing, singular
  in the Hall
  states: shelved, nicked

  A banana.

  on the player taking while the banana is shelved and calm
    refuse banana-blocked

  on the player taking while the banana is shelved and not calm
    phrase banana-lifted

  after the player taking while the banana is shelved
    change the banana to nicked

create a crate
  a container, singular, openable, lockable with the brass key, starts locked
  in the Hall
  states: sealed, breached

  A crate.

  on the player opening while the crate is locked
    refuse crate-stuck

  after the player opening
    change the crate to breached

create a brass key
  a thing, singular
  in the Hall

  A key.

create a lamp
  a thing, singular
  in the Hall
  states, reversible: dim, bright

  A lamp.

  on the player examining while the lamp is dim
    refuse too-dark

  after the player examining
    change the lamp to dim

create a relic
  a thing, singular
  in the Hall
  states: resting, taken

  A relic.

  on the player taking
    refuse relic-cursed

  after the player taking
    change the relic to taken

define phrase banana-blocked
  Too close to the keeper.
define phrase banana-lifted
  Palmed.
define phrase crate-stuck
  The crate is locked.
define phrase too-dark
  Too dark to see it.
define phrase relic-cursed
  The relic burns.

create Alex
  a person
  playable
  starts in the Hall

before the game starts
  change the player to Alex
