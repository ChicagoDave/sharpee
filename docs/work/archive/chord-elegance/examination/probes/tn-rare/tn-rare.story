story
  title: Rare
  id: tn-rare
  story-version: 0.0.1
  authors:
    Test Story
  description: The trait words that hardly any story has tried.
  use combat

create the Shop
  a room
  north to the Back Room through the shutter

  A shop.

create the Back Room
  a room

  A back room.

create the shutter
  a door, singular, openable, lockable with the brass key, starts locked
  opens when unlocked

  A shutter.

create the brass key
  a thing, singular
  in the Shop

  A key.

create the grinder
  a container, singular, openable, switchable, starts open, starts on
  closes when switched off
  in the Shop

  A grinder.

create the ration bar
  a thing, singular, costs 3 credits
  in the Shop

  A bar.

create the golden bar
  a thing, singular, costs 9 credits
  in the Shop

  Another bar.

create the counter top
  a thing, singular, scenery
  in the Shop

  A counter top.

create the placard
  a thing, singular, attached to the counter top, detachable
  in the Shop

  A placard.

create the plaque
  a thing, singular, attached to the counter top
  in the Shop

  A plaque.

create the tag
  a thing, singular, attached to the brass key

  A tag.

create the sample jar
  a container, singular, transparent, breakable, fragile
  in the Shop

  A jar.

  after the player breaking
    phrase jar-breaks
  end after

create the old vase
  a thing, singular, breakable, starts broken
  in the Shop

  A vase.

create the cheese
  a thing, singular, smelly
  in the Shop

  A cheese.

create the clock
  a thing, singular, loud
  in the Shop

  A clock.

create the mace
  a thing, singular, weapon with damage 30 and skill-bonus 90
  in the Shop

  A mace.

create the sentry
  a person, combatant with health 20 and skill 10
  in the Shop

  A sentry.

create Ives
  a person, proper
  playable
  counter credits starts 5
  starts in the Shop

  You.

define phrases en-US
  jar-breaks:
    The jar is in pieces.

before the game starts
  change the player to Ives
end before
