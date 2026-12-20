story
  title: Forms
  id: forms
  ifid: 5B0C1F6E-2A4D-4E7B-9C31-7D2A8E4F6B24
  states: calm, alarmed
  authors:
    Example Author
  prologue:
    First line.{br}Second line, with [strong:strong words] in it.

define browser classes
  shiny
end classes

define timer drip for the tap
  plink
    The tap drips.
  plonk
    The tap drips again.
end timer

define action rapping
  grammar
    rap on the target
  the target must be reachable
  otherwise refuse no-answer

define trait rappable
  on the player rapping
    change it to unlocked
    change it to open
    phrase door-gives
  end on
end trait

create the Hall
  a room
  north to the Den through the oak door
  east to the Study

  A hall. A note reads \[sic: as written\], a label reads [fragile], and the
  floor is [shiny:polished].

create the Den
  a room

  A den.

create the Study
  a room

  A study.

create the oak door
  a door, singular, openable, lockable with the iron key, starts locked, rappable

  An oak door.

create the iron key
  a thing, singular
  in the Den

  A key.

create the clay pot aka jar
  a thing, singular
  in the Hall

  A pot.

create the knife
  a thing, singular of knives
  in the Hall

  A knife.

create the glasses
  a thing, plural of glass
  in the Hall

  A pair of glasses.

create the map of the cellar
  a thing, singular of maps of the cellar
  in the Hall

  A map.

create the lamp
  a thing, singular, light-source, switchable, starts unlit
  in the Hall

  A lamp.

  phrase detail while the lamp is lit:
    It is burning.

  phrase detail while the lamp is on:
    Its switch is down.

  after the player touching
    change the lamp to lit
    change the lamp to on
    phrase lamp-touched
  end after

  after the player pushing
    change the lamp to unlit
    change the lamp to off
  end after

create the tap
  a thing, singular, scenery
  in the Hall

  A tap.

  after the player touching
    start drip
    phrase tap-touched
  end after

create the idol
  a thing, singular
  in the Study

  An idol.

  after the player taking
    lose cursed when calm
    phrase idol-after
  end after

create Edda aka the knitter, auntie
  a person, proper
  in the Hall
  mood calm

  A woman knitting.

create Morgan
  a person
  in the Hall

  A person.

create the dog
  a person, follower
  in the Hall

  A dog.

create Sam
  a person, proper
  playable
  starts in the Hall

  when Sam moves
    phrase sam-moved
  end when

define phrases en-US
  no-answer:
    Nothing answers.
  door-gives:
    The door gives.
  lamp-touched:
    First line.{br}Second line.
  tap-touched:
    The tap starts to drip.
  cursed:
    The idol was cursed.
  idol-after:
    This line ran after the lose line.
  sam-moved:
    Sam moved.

before the game starts
  change the player to Sam
end before

when the game starts
  show-banner
  do-first-look
  show-prologue
end when
