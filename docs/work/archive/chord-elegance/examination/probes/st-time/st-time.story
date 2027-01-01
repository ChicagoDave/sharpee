story
  title: Time
  id: st-time
  story-version: 0.0.1
  authors:
    Test Story
  description: A timer, a sequence and chapters.
  use chapters

define chapters
  arriving - Chapter One
    begins when the game starts
  leaving - Chapter Two
    begins when the kettle becomes hot
end chapters

create the Yard
  a room

  A yard.

create the kettle
  a thing, singular, scenery
  in the Yard
  states: cold, hot

  A kettle.

  after the player touching
    start boiling
  end after

  when boiling expires
    change the kettle to hot
    phrase kettle-boils
  end when

define timer boiling for the kettle
  first-turn
  second-turn
    The kettle mutters.
end timer

define sequence morning
  at turn 2
    phrase cock-crows
  3 turns later
    phrase bell-rings
end sequence

define sequence after-tea
  when the kettle becomes hot
    phrase tea-made
end sequence

create Ives
  a person, proper
  playable
  in the Yard

  You.

define action asking
  grammar
    ask all
  phrase in-one when during arriving
  phrase before-two when before leaving
  phrase in-two when during leaving
  phrase after-one when after arriving
  phrase muttering when the kettle's boiling is second-turn
  phrase over when the kettle's boiling has expired
  phrase done

define phrases en-US
  kettle-boils:
    The kettle boils.
  cock-crows:
    A cock crows.
  bell-rings:
    A bell rings.
  tea-made:
    There is tea.
  in-one:
    This is chapter one.
  before-two:
    Chapter two is still to come.
  in-two:
    This is chapter two.
  after-one:
    Chapter one is over.
  muttering:
    The kettle is on its second turn.
  over:
    The kettle has finished.
  done:
    That is all.

before the game starts
  change the player to Ives
end before
