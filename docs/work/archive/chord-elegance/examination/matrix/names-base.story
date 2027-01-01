story
  title: Matrix
  id: matrix
  story-version: 0.0.1
  authors:
    Test Story
  description: One hall, for trying how a name is matched.
%at story%

create the Hall
  a room

  HALLTEXT.

%at hall%

create the Loft
  a room

  LOFTTEXT.

%at loft%

create the Yard
  a room

  YARDTEXT.

%at yard%

create the Docks
  a room

  DOCKSTEXT.

%at docks%

create the Back Lane aka alley
  a room

  LANETEXT.

%at lane%

create Exchange Street
  a room, proper

  STREETTEXT.

%at street%

create the coin
  a supporter, singular
  in the Hall
  states, reversible: dull, bright

  A coin.

create the jars
  a supporter, plural
  in the Hall
  states, reversible: dull, bright

  Jars.

create the brass lamp aka lantern
  a supporter, singular
  in the Hall
  states, reversible: dull, bright

  A lamp.

create Excalibur
  a supporter, singular, proper
  in the Hall
  states, reversible: dull, bright

  A sword.

create the pebble
  a supporter, singular
  in the Hall
  states, reversible: dull, bright

  A pebble.

create the widget
  a thing, singular%widget words%
  in the Hall

  A widget.

%at widget%

create the lever
  a thing, singular, scenery, pullable%lever words%
  in the Hall

  A lever.

%at lever%

create the porter
  a person
  playable
  in the Hall
  mood calm

  A porter.

create the twins
  a person, plural
  playable
  in the Hall
  mood calm

  Twins.

create the night watchman aka guard
  a person
  playable
  in the Hall
  mood calm

  A watchman.

create Rook
  a person, proper
  playable
  in the Hall
  mood calm

  Rook.

create Nell
  a person, proper%nell words%
  in the Hall
  mood calm

  Nell.

%at nell%

create Ives
  a person, proper
  playable
  starts in the Hall

  You are new here.

define action visiting
  grammar
    visit
  move the player to %room%

define action straying
  grammar
    stray
  move the player to the Loft

%at top%

define phrases en-US
  yes-text:
    YESTEXT.
  no-text:
    NOTEXT.
%at phrases%

before the game starts
  change the player to Ives
%at start%
end before
