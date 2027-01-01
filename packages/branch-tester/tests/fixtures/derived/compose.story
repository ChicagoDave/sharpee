## A dedicated fixture for the derived runner's condition compositions: a
## named open condition read with `it` bound to the subject, a named closed
## condition that is an `or`, an `and` that must fail (proved by whichever
## operand already fails, never by a chosen witness), an `or` that must hold
## (the leftmost mappable operand is the witness — here the second, since
## `chance` maps to nothing), a guard pair whose preconditions contradict
## (proves checks run after every write), and an `and` whose every operand
## already holds (SKIPPED as a negation, naming the `and`), and a guard on
## a thing being `here` whose subject stands in another room than the
## player (proves `here` is arranged after the player is placed). Not story
## content: the lamp's second guard is unreachable on purpose.

story
  title: Derived Compose
  authors:
    Sharpee
  id: derived-compose
  story-version: 0.0.1

create the Hall
  a room
  east to the Yard

  A hall.

create the Yard
  a room

  A yard.

create a lamp
  a thing, singular, switchable
  in the Hall
  states: cold, warm

  A lamp.

  on the player switching_on while the bell is rung
    refuse lamp-bell-first

  on the player switching_on while the bell is rung and the lamp is cold
    refuse lamp-contradiction

  on the player switching_on while one chance in 2 or the bell is still
    refuse lamp-flickers

  on the player switching_on while not (one chance in 2 or the bell is still)
    change the lamp to warm

create a bell
  a thing, singular, ringable
  in the Hall
  states: still, rung

  A bell.

  on the player examining while the bell is still and the lamp is cold
    refuse too-dark

  on the player examining while not (the bell is still and the lamp is cold)
    change the bell to rung

define trait ringable
  on the player ringing while in-the-yard
    refuse bell-outside

  on the player ringing while the lamp is warm and the bell is rung
    refuse ring-done

  on the player ringing while lit-or-rung
    refuse ring-quiet

  on the player ringing while not lit-or-rung
    change it to rung
    phrase bell-rings

create a gong
  a thing, singular
  in the Yard

  A gong.

  on the player examining while the cat is here
    refuse cat-startled

  on the player examining while the cat is not here
    phrase gong-shines

create a cat
  a thing, singular
  in the Hall

  A cat.

define condition in-the-yard: it is in the Yard
define condition lit-or-rung: the lamp is warm or the bell is rung

create Alex
  a person
  playable
  starts in the Hall

define action ringing
  grammar
    ring the target
  the target must be reachable
  default responses
    no answer:
      phrase cannot-ring

  phrases en-US
    cannot-ring:
      No.

define phrase lamp-bell-first
  The bell first.
define phrase lamp-contradiction
  Never.
define phrase lamp-flickers
  It flickers.
define phrase bell-outside
  The bell is outside.
define phrase ring-done
  Done.
define phrase ring-quiet
  Quiet.
define phrase too-dark
  Too dark.
define phrase bell-rings
  It rings.
define phrase cat-startled
  The cat bolts.
define phrase gong-shines
  It shines.

before the game starts
  change the player to Alex
