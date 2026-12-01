story
  title: Family Zoo (v03 — Scenery)
  authors:
    John Googol
  id: familyzoo-v03
  ifid: B995D457-CC6C-4063-A106-4DA8B878CEFF
  story-version: 0.0.2
  description: Sharpee tutorial step 3 — things that are part of the room and cannot be taken.

create the Zoo Entrance aka entrance, gates, gate
  a room
  south to the Main Path

  first time
    Your family piles out of the car, buzzing with excitement — a
    whole day at the zoo! You stand before the wrought-iron gates of
    the Willowbrook Family Zoo. A cheerful welcome sign arches over
    the entrance, and a small ticket booth sits to one side. A
    sturdy iron fence runs along either side of the gates. The main
    path leads south into the zoo grounds.

  You stand before the wrought-iron gates of the Willowbrook Family Zoo.
  A cheerful welcome sign arches over the entrance, and a small ticket
  booth sits to one side. A sturdy iron fence runs along either side of
  the gates. The main path leads south into the zoo grounds.

create the Main Path aka path, gravel path
  a room
  east to the Petting Zoo
  west to the Aviary

  A wide gravel path winds through the heart of the zoo. Colorful
  direction signs point every which way. To the east, the petting zoo.
  To the west, the aviary. The entrance is back to the north.

create the Petting Zoo aka petting area, pen
  a room

  A cheerful open-air enclosure that smells of warm hay and fur. The
  main path is back to the west.

create the Aviary aka bird house, dome
  a room

  You step inside a soaring mesh dome. A toucan eyes you curiously from a
  branch overhead, and rope perches crisscross the space. A small
  waterfall splashes into a stone basin. The main path is back to the east.

create Alex
  a person
  playable
  starts in the Zoo Entrance

  Just an ordinary visitor to the zoo.

create the welcome sign aka sign
  a thing, singular
  scenery
  in the Zoo Entrance

  A brightly painted wooden sign reads: "WELCOME TO WILLOWBROOK FAMILY
  ZOO."

create the ticket booth aka booth
  a thing, singular
  scenery
  in the Zoo Entrance

  A small wooden booth with a "Self-Guided Tours" sign.

create the iron fence aka fence, railing
  a thing, singular
  scenery
  in the Zoo Entrance

  A tall wrought-iron fence with animal silhouettes.

create the direction signs aka signs, arrow signs
  a thing
  scenery, plural
  in the Main Path

  Arrow signs: PETTING ZOO (east), AVIARY (west), EXIT (north).

create the flower beds aka flowers
  a thing
  scenery, plural
  in the Main Path

  Tidy beds of marigolds and petunias.

create the hay bale aka hay, bale
  a thing, singular
  scenery
  in the Petting Zoo

  A large round bale of golden hay.

create the toucan aka toco toucan
  a thing, singular
  scenery
  in the Aviary

  A Toco toucan with an enormous orange-and-black bill.

create the waterfall aka water, basin
  a thing, singular
  scenery
  in the Aviary

  A gentle artificial waterfall cascading into a stone basin.

create the rope perches aka perches, ropes
  a thing
  scenery, plural of rope perch
  in the Aviary

  Thick sisal ropes strung between wooden posts.

before the game starts
  change the player to Alex
end before
