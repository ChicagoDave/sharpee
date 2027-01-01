## A test story: blocks that end where their indent does. A bell with three
## wordings, and a road whose description has a line that begins with "end".
## One room. Written to be tested and nothing else; `tollhouse.test-set.md`
## lists what it must let the tests prove.

story
  title: The Tollhouse
  authors:
    Test Story
  id: tollhouse
  ifid: 3B7B0F0C-6C0B-4B57-9D2B-6C7B8A5D4E21
  story-version: 0.0.1

create the Tollhouse
  a room

  A squat stone house beside the road. The road runs on to the
  end of the valley, where the bridge is.

create the bell
  a thing, singular
  in the Tollhouse

  A brass bell on a bracket.

  on the player touching
    select cycling
      phrase bell-hums
    or
      phrase bell-rings
    or
      phrase bell-is-still

  on the player pushing
    phrase bell-swings

create the carter
  a person, playable
  in the Tollhouse

  You.

before the game starts
  change the player to the carter

define phrase bell-hums
  The bell hums under your hand.

define phrase bell-rings
  The bell rings once.

define phrase bell-is-still
  The bell is still.

define phrase bell-swings
  The bell swings and comes to rest.
