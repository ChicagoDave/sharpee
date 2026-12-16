## A test story: how a story opens. Two rooms, a prologue in the header, two
## chapters, and nothing that keeps time. Written to be tested and nothing
## else; `quay.test-set.md` lists what it must let the tests prove.

story
  title: The Quay
  authors:
    Test Story
  id: quay
  story-version: 0.0.1
  prologue: quay-verse
  use chapters

define phrase quay-verse, verbatim
  The last ferry left
      an hour ago,
          and someone has to light
      the lamp.
end phrase

define chapters
  dusk - Chapter I: Dusk
    The light is going, and the lamp is cold.
    begins when the game starts
  lamp - Chapter II: The Lamp
    begins when the player visits the Lamp Room for the first time
end chapters

create the Quay
  a room
  north to the Lamp Room

  A stone quay under a squat lighthouse. The door of the lighthouse is
  north.

  first time
    You have not stood here since you were a child, and the quay is
    shorter than you remember.

create the Lamp Room
  a room
  south to the Quay

  A round room around a cold lamp.

create the locker
  a container, singular, openable
  in the Quay

  A tin locker bolted to the quay wall.

create the brass key
  a thing, singular
  in the Quay

  A brass key on a loop of tarred string.

create the notice
  a thing, singular, scenery, readable
  in the Quay

  A notice painted on the lighthouse wall.

  on the player reading
    phrase quay-verse
  end on

create the keeper
  a person
  playable
  starts in the Quay

  You.

before the game starts
  change the player to the keeper
end before
