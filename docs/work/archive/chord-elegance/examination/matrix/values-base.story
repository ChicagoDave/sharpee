story
  title: Matrix
  id: matrix
  story-version: 0.0.1
  authors:
    Test Story
  description: One hall, for trying how a value is passed.

create the Hall
  a room

  HALLTEXT.

create the coin
  a thing, singular
  in the Hall
  states, reversible: dull, bright

  A coin.

create Excalibur
  a thing, singular, proper
  in the Hall

  A sword.

create the purse
  a thing, singular
  in the Hall
  counter pence starts 6

  A purse.

create the lever
  a thing, singular, scenery, pullable%lever words%
  in the Hall

  A lever.

%at lever%

create Ives
  a person, proper
  playable
  starts in the Hall

  You are new here.

define counter tally starts 5

%at top%

define phrases en-US
  shown:
    ARRIVED %marker%.
  empty:
    EMPTY.
%at phrases%

before the game starts
  change the player to Ives
end before
