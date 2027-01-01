story
  title: Topic Basic
  authors:
    T
  id: topic-basic
  story-version: 0.0.1

create the Lodge
  a room

  A snug gatehouse lodge.

create the porter
  a person
  in the Lodge
  states: calm, nervous

  A stooped porter in a moth-eaten coat.

  on the player asking
    phrase shrug-reply

  on the player telling
    phrase nod-reply

create the sword
  a thing, singular
  in the Lodge

  Notched and old.

define phrase sword-reply
  "They brought that blade back from the folly."

define phrase treasure-reply
  "Heaps of it, all cursed."

define phrase folly-reply
  The porter's eyes dart to the window. "We don't speak of the folly."

define phrase shrug-reply
  The porter shrugs. "Couldn't say."

define phrase nod-reply
  The porter nods along politely.

define topics for the porter
  about the sword: phrase sword-reply
  about "treasure", "the hoard": phrase treasure-reply
  about "the folly":
    phrase folly-reply
    change the porter to nervous

create Alex
  a person
  playable
  starts in the Lodge

  You.

before the game starts
  change the player to Alex
