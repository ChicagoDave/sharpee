story
  title: Things
  id: wd-things
  story-version: 0.0.1
  authors:
    Test Story
  description: A thing's own words.

create the Yard
  a room

  A yard.

define trait ringing
  on the player touching
    phrase ring-line
  end on

  phrases en-US
    ring-line:
      It rings.
end trait

create the bell
  a thing, singular, scenery, ringing
  in the Yard
  states, reversible: clean, muddy

  A bell.

  phrase ring-line:
    The bell gives one clear note.

  phrase detail while the bell is muddy:
    There is mud on it.

create the gong
  a thing, singular, scenery, ringing
  in the Yard

  A gong.

create the cat
  a thing, singular
  in the Yard

  A cat.

  phrase present:
    A cat is asleep on the wall.

create the lamp
  a thing, singular, scenery, pullable
  in the Yard

  A lamp.

  after the player pulling
    change the bell to muddy
  end after

create Ives
  a person, proper
  playable
  in the Yard

  You.

before the game starts
  change the player to Ives
end before
