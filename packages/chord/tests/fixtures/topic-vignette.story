story
  title: The Gamekeeper
  authors:
    Test
  id: gamekeeper
  story-version: 0.0.1

create the Gate
  a room

  Wrought iron, hanging open on one hinge.

create the gamekeeper
  a person
  in the Gate
  states: guarded, unsettled

  Weathered, watchful, in no hurry to help.

  default responses
    no answer:
      phrase keeper-shrug

create a locket
  a thing, singular
  in the Gate

  A tarnished silver locket, the clasp long broken.

define phrase locket-reply
  "Found that by the boathouse, the morning after."

define phrase fire-reply
  "The fire? Before my time. Ask her ladyship — or better, don't."

define phrase ladyship-reply
  The gamekeeper looks away. "She doesn't take visitors. Not since."

define phrase keeper-shrug
  "Couldn't say," the gamekeeper mutters, and spits.

define topics for the gamekeeper
  about the locket: phrase locket-reply
  about "the fire", "the old fire": phrase fire-reply
  about "her ladyship":
    phrase ladyship-reply
    change the gamekeeper to unsettled

create Alex
  a person
  playable
  starts in the Gate

  You.

before the game starts
  change the player to Alex
