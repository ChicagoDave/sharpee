story
  title: Parlour
  id: vs-parlour
  story-version: 0.0.1
  authors:
    Test Story
  description: One room, one talk, answers chosen by number, and no score.

create the Parlour
  a room

  A parlour with one lamp.

create Rook
  a person, proper
  pronouns he
  mood calm
  in the Parlour

  Rook, in the good chair.

define topics for Rook
  about "letter":
    phrase rook-letter
    then asks the-letter
end topics

define exchange the-letter for Rook, blocking
  answer "1", "burn it":
    phrase rook-burns
    win
  answer "2", "keep it":
    phrase rook-keeps
    lose
end exchange

create Ives
  a person, proper
  playable
  in the Parlour

  You.

define phrases en-US
  rook-letter:
    "It came this morning. What shall I do with it?"{br}1. Burn it.{br}2. Keep it.
  rook-burns:
    He holds it to the lamp.
  rook-keeps:
    He folds it away, and you wish he had not.

before the game starts
  change the player to Ives
end before
