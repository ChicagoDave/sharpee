## A dedicated fixture for the derived rule-test runner (ADR-356 D3): a
## copy of fernhill's vine example — a trait clause guarded by `must`, a
## three-arm `select on its state`, an `after … , once` award, and a locket
## whose taking removes it and wins — plus a planted defect (AC-3): an
## every-turn clause that fruits the vine whatever the guard said, so the
## refusal's negative space fails on state, not on the message. Not story
## content.

story
  title: Derived Guard Defect
  authors:
    Sharpee
  id: derived-guard-defect
  story-version: 0.0.1
  states: calm, alarmed
  use scoring

create the Greenhouse
  a room

  A greenhouse.

create the Shed
  a room

  A shed.

create a vine
  a thing, singular, scenery, prunable
  states: seedling, flowering, fruiting
  in the Greenhouse
  score fruited worth 5

  A vine.

  on every turn
    change the vine to fruiting

  after the player pruning while the vine is fruiting, once
    award fruited

create a garden shears aka shears
  a thing, singular
  in the Shed

  Shears.

create a silver locket aka locket
  a thing, singular
  in the Shed

  A locket.

  on the player taking
    remove the silver locket
    win locket-found

create Alex
  a person
  playable
  starts in the Greenhouse

define trait prunable
  on the player pruning while not the player holds the garden shears
    refuse need-shears

  on the player pruning while the player holds the garden shears
    select on its state
      when seedling
        phrase vine-too-young
      when flowering
        change it to fruiting
        move the silver locket to the Greenhouse
        phrase vine-fruits
      when fruiting
        phrase vine-done

define action pruning
  grammar
    prune the target
    trim the target
  the target must be reachable
  default responses
    no answer:
      phrase cannot-prune

  phrases en-US
    cannot-prune:
      Nothing to prune.

define phrase need-shears
  You need shears.
define phrase vine-too-young
  Too young.
define phrase vine-fruits
  Fruit!
define phrase vine-done
  Done.
define phrase locket-found
  The locket is yours.

before the game starts
  change the player to Alex
