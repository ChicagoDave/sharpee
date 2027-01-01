story
  title: Asking
  id: tk-asking
  story-version: 0.0.1
  authors:
    Test Story
  description: Topics, greetings, and a question that waits for its answer.

create the Shop
  a room
  east to the Yard

  A shop.

create the Yard
  a room

  A yard.

create the scales
  a thing, plural
  in the Shop

  Brass scales.

create Rook
  a person, proper
  pronouns he
  in the Shop
  mood calm
  states: guarded, open-handed

  A shopkeeper.

define greetings for Rook
  first time:
    phrase rook-first
  on return:
    phrase rook-back
  asked again:
    phrase rook-pestered
end greetings

define topics for Rook
  about the scales:
    phrase rook-scales
  about "trade", "business":
    phrase rook-trade
    then asks the-deal
  about "weather":
    refuse when Rook is open-handed: rook-hush
    phrase rook-weather
end topics

define exchange the-deal for Rook, blocking
  answer "yes", "aye":
    change Rook to open-handed
    phrase rook-yes
  answer "no":
    phrase rook-no
    leave
  on leaving:
    phrase rook-calls
  on silence:
    phrase rook-waits
end exchange

create Ives
  a person, proper
  playable
  in the Shop

  You.

define phrases en-US
  rook-first:
    "Good day," says Rook.
  rook-back:
    "You again," says Rook.
  rook-pestered:
    "Twice in a minute," says Rook.
  rook-scales:
    "They are honest scales," says Rook.
  rook-trade:
    "Slow. Will you buy something?"
  rook-weather:
    "Wet," says Rook.
  rook-hush:
    "Never mind the weather," says Rook.
  rook-yes:
    "Good man," says Rook.
  rook-no:
    "Then good day to you," says Rook.
  rook-calls:
    "I was talking!" calls Rook.
  rook-waits:
    Rook waits.

before the game starts
  change the player to Ives
end before
