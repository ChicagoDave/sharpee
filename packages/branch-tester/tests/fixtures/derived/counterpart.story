story
  title: Counterpart
  authors:
    T
  id: counterpart
  story-version: 0.0.1

before the game starts
  change the player to Courier

create the Depot
  a room

  A depot.

create Courier
  a person
  playable
  starts in the Depot

  You.

create a returns bin aka bin
  a container, singular, scenery
  in the Depot

  A bin.

  on the player throwing the dead letter
    move the dead letter to the returns bin
    phrase letter-returned

create a dead letter aka letter
  a thing, singular
  in the Depot

  A letter.

create a dust ball aka ball
  a thing, singular
  in the Depot

  A ball.

  on the player throwing the dust ball at the brass gong
    change the brass gong to ringing

create a brass gong aka gong
  a thing, singular, scenery
  in the Depot
  states, reversible: still, ringing

  A gong.

create the grocer
  a person
  in the Depot
  carries the ration bar
  states, reversible: sulking, cheerful

  A grocer.

  on the player asking the grocer for the ration bar while the grocer is sulking
    refuse grocer-sulks

  on the player asking the grocer for the ration bar while the grocer is not sulking
    move the ration bar to the player
    phrase grocer-hands-bar

create a ration bar aka bar
  a thing, singular

  A bar.

create a station directory aka directory
  a thing, singular, readable with text "KEPLER STATION"
  in the Depot
  states, reversible: unread, consulted

  A directory.

define topics for the station directory
  about "vance":
    change the station directory to consulted
    phrase directory-vance

define phrase letter-returned
  The letter drops into the bin.

define phrase grocer-sulks
  The grocer turns away.

define phrase grocer-hands-bar
  The grocer hands you a bar.

define phrase directory-vance
  VANCE SHIPPING: Company Lobby.
