story
  title: Pieces
  id: tk-pieces
  story-version: 0.0.1
  authors:
    Test Story
  description: A tale told in pieces, how it is told, and who cuts in.

create the Parlour
  a room
  east to the Hall

  A parlour.

create the Hall
  a room

  A hall.

create Wren
  a person, proper
  pronouns she
  in the Parlour
  mood calm

  An old sailor.

define conversation the-wreck for Wren, passive, high
  about "wreck", "the wreck"
  beat:
    phrase wreck-one
  beat:
    phrase wreck-two
  on parting:
    phrase wreck-parting
  on resuming:
    phrase wreck-resuming
  conclusion:
    phrase wreck-end
end conversation

define topics for Wren
  about "harbour":
    phrase harbour-after when the-wreck is concluded
    phrase harbour-before when the-wreck is not concluded
  about "boats":
    phrase harbour-talked when wreck was discussed
    phrase boats-end
end topics

define manner for Wren
  when Wren is calm:
    beat "She turns her cup."
    beat "She looks at the window."
    voice low
end manner

create Moss
  a person, proper
  pronouns he
  in the Hall
  mood calm
  interrupts Wren while Moss is in the Parlour:
    phrase moss-cuts

  A busybody.

  goal gossip, high
    active when Moss is in the Parlour
    say moss-gossip to the player
  end goal

  after hearing wreck-two
    phrase moss-heard
  end after

define initiative for Moss
  on silence, low:
    phrase moss-silence
end initiative

create the bell
  a thing, singular, scenery
  in the Parlour

  A bell.

  after the player touching
    move Moss to the Parlour
  end after

create Ives
  a person, proper
  playable
  in the Parlour

  You.

define phrases en-US
  wreck-one:
    "She went down in fog," says Wren.
  wreck-two:
    "Nine of us got off," says Wren.
  wreck-parting:
    "Another time," says Wren.
  wreck-resuming:
    "Where was I?" says Wren.
  wreck-end:
    "And that is all of it," says Wren.
  harbour-before:
    "Ask me about the wreck first," says Wren.
  harbour-talked:
    "That was after," says Wren.
  boats-end:
    "I like a boat," says Wren.
  harbour-after:
    "We rowed in at dawn," says Wren.
  moss-cuts:
    "If I may," says Moss.
  moss-gossip:
    "The vicar has left," says Moss.
  moss-heard:
    Moss counts on his fingers.
  moss-silence:
    "Quiet, isn't it?" says Moss.

before the game starts
  change the player to Ives
end before
