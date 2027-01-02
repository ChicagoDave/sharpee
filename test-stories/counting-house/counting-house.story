## A test story: conditions and states. A clerk with two facts about him, each
## a group of states with a name, some ledgers, a press run by a machine, a
## spring that a trait winds, and things put on a shelf and in a drawer. Two
## rooms. Written to be tested and nothing else; `counting-house.test-set.md`
## lists what it must let the tests prove.

story
  title: The Counting House
  authors:
    Test Story
  id: counting-house
  ifid: 3C9A1F64-5B7E-4D28-9E0A-6F4B8D21C7A5
  story-version: 0.0.1
  hour states: morning, evening
  trade states: quiet, brisk

define trait wound-up
  spring states, reversible: slack, tight

  on the player turning while its spring is slack
    change its spring to tight
    phrase spring-wound

  on the player turning while its spring is tight
    change its spring to slack
    phrase spring-let-go

define action counting
  grammar
    count the target
  the target must be reachable

define machine the start sequence
  role starter is the starter button
  starts idle

  state idle
    when pushing the starter: flowing

  state flowing
    when pushing the starter: idle

create the Counting House
  a room
  north to the Strongroom

  A narrow office with one high window.

  phrase detail while the start sequence is flowing:
    The presses are running.

  phrase detail while the story's trade is brisk:
    Buyers crowd the door.

create the Strongroom
  a room
  south to the Counting House

  Cold iron on every side.

create a wall bracket
  a supporter, singular, scenery
  in the Counting House

  on the player examining while the clerk has not examined the wall bracket
    phrase bracket-dusty

create a drawer
  a container, singular, scenery
  in the Counting House

create a lantern
  a thing, singular
  on the wall bracket

  on the player examining while the lantern is on the wall bracket
    phrase lantern-up

  on the player examining while the lantern is not on the wall bracket
    phrase lantern-down

create a lamp
  a thing, singular
  in the Counting House

  on the player examining while the lamp is in the drawer
    phrase lamp-away

  on the player examining while the lamp is not in the drawer and the player does not have the lamp
    phrase lamp-out

  on the player examining while the player has the lamp
    phrase lamp-held

create some ledgers
  a thing, plural
  in the Counting House
  states: uncounted, counted

  on the player counting while the ledgers are uncounted
    change the ledgers to counted
    change the story's trade to brisk
    phrase ledgers-counted

  on the player counting while the ledgers are not uncounted
    phrase ledgers-known

create a brass bell
  a thing, singular, scenery
  in the Counting House
  counter rings

  on the player touching while the story's hour is morning
    raise the brass bell's rings by 1
    phrase bell-rings
    select on the story's trade
      when quiet
        phrase nobody-comes
      when brisk
        phrase somebody-comes

create a starter button
  a thing, singular, scenery, pushable
  in the Counting House

  after the player pushing
    phrase starter-clicks

create a tin mouse
  a thing, singular, wound-up
  in the Counting House
  paint states: bright, chipped

  on the player touching while the tin mouse's paint is bright
    change the tin mouse to chipped
    phrase mouse-chipped

  on the player touching while the tin mouse is chipped and the tin mouse is tight
    phrase mouse-whirrs

  on the player touching while the tin mouse is chipped and the tin mouse is slack
    phrase mouse-still

create a biscuit
  a thing, singular
  in the Counting House

create a clerk
  a person
  in the Counting House
  comfort states: unfed, fed
  honesty states: silent, confessed

  on the player giving the biscuit to the clerk while the clerk is unfed
    change the clerk to fed
    phrase clerk-eats

  on the player touching while the clerk's honesty is silent and the clerk is unfed
    phrase clerk-hungry

  on the player touching while the clerk's honesty is silent and the clerk is fed
    change the clerk's honesty to confessed
    phrase clerk-confesses

  on the player touching while the clerk is fed and the clerk is confessed
    phrase clerk-both

create Alex
  a person
  playable
  starts in the Counting House

before the game starts
  change the player to Alex

define phrase bracket-dusty
  The clerk has never looked at it. It shows.

define phrase lantern-up
  It hangs over the desk.

define phrase lantern-down
  It looks smaller down here.

define phrase lamp-away
  It lies in the drawer.

define phrase lamp-out
  It stands on the floor.

define phrase lamp-held
  It is warm in your hand.

define phrase ledgers-counted
  You count forty-one ledgers.

define phrase ledgers-known
  Forty-one, as before.

define phrase bell-rings
  The bell rings.

define phrase nobody-comes
  Nobody comes.

define phrase somebody-comes
  Three buyers look round.

define phrase starter-clicks
  The button clicks.

define phrase spring-wound
  You wind it tight.

define phrase spring-let-go
  The spring runs down.

define phrase mouse-chipped
  A flake of paint comes off.

define phrase mouse-whirrs
  It whirrs under your finger.

define phrase mouse-still
  It does not move.

define phrase clerk-eats
  The clerk eats it all.

define phrase clerk-hungry
  "Not on an empty stomach," says the clerk.

define phrase clerk-confesses
  "It was me," says the clerk.

define phrase clerk-both
  The clerk is full, and has nothing left to hide.
