## A dedicated fixture for GH #714 and GH #715. A `define action` carries a
## two refusing clauses of its own, and a trait's clause
## answers the action: the derived test for that clause must arrange the
## action's guards as well as the clause's. The clause body plays an ambient
## bed unconditionally, which the story spells `media-ambient-play` and the
## platform emits as `media.ambient.play`. Not story content.

story
  title: Derived Action Guards
  authors:
    Sharpee
  id: derived-action-guards
  story-version: 0.0.1

define sound lapping from "audio/lapping.mp3"

define action hushing
  grammar
    hush the target
  default responses
    no answer:
      phrase nothing-to-hush

  on the player hushing while the hush page is not learned
    refuse no-such-word

  on the player hushing while the wind is howling
    refuse too-loud

define trait hushable
  on the player hushing while it is not tolling
    refuse already-quiet

  on the player hushing while it is tolling
    change it to still
    play ambient lapping
    phrase bell-hushed

create the Hall
  a room

  A hall.

create a hush page
  a thing, singular
  in the Hall
  states: legible, learned

  A page.

create a wind
  a thing, singular, scenery
  in the Hall
  states, reversible: calm, howling

  The wind.

create a bell
  a thing, singular, scenery, hushable
  in the Hall
  states: unrung, tolling, still

  A bell.

define phrase no-such-word
  You know no such word.
define phrase too-loud
  The wind takes the word away.
define phrase nothing-to-hush
  That makes no noise.
define phrase already-quiet
  It is quiet already.
define phrase bell-hushed
  The bell stills.

create Alex
  a person
  playable
  starts in the Hall

before the game starts
  change the player to Alex
