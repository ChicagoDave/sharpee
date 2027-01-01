## A dedicated fixture for a later firing of a clause whose head is not
## unique. The clock carries two `on every turn` clauses that differ only by
## a guard, so the compiler numbers them 1 and 2 in source order and the
## runner has to say which one's counter it wrote. The clock's examining
## clause is the control: a head that is unique on its owner carries no
## number. The lamp composes a trait whose clause has a later firing too,
## which the runner names by the lamp and the trait together. Not story
## content.

story
  title: Derived Identical Heads
  authors:
    Sharpee
  id: derived-identical-heads
  story-version: 0.0.1

define trait glowing
  on the player examining
    first time
      phrase glow-once
    second time
      phrase glow-twice

create the Hall
  a room

  The hall.

create the clock
  a thing, singular, scenery
  in the Hall
  states: stopped, wound

  A tall clock.

  on every turn
    first time
      phrase tick-one
    second time
      phrase tick-two

  on every turn while the clock is wound
    first time
      phrase chime-one
    second time
      phrase chime-two

  on the player examining
    first time
      phrase face-once
    second time
      phrase face-twice

create the lamp
  a thing, singular, glowing
  in the Hall

  A small lamp.

define phrase tick-one
  The clock ticks.
define phrase tick-two
  The clock ticks again.
define phrase chime-one
  The clock chimes.
define phrase chime-two
  The clock chimes again.
define phrase face-once
  The face is blank.
define phrase face-twice
  Still blank.
define phrase glow-once
  It glows faintly.
define phrase glow-twice
  It glows a little brighter.

create Alex
  a person, proper
  playable
  starts in the Hall

before the game starts
  change the player to Alex
