story
  title: Matrix
  id: matrix
  story-version: 0.0.1
  authors:
    Test Story
  description: A yard with a lever, for the tests of matrix.mjs.

create the Yard
  a room

  A yard.

create the coin
  a thing, singular
  in the Yard
  states, reversible: dull, bright

  A coin.

create the lever
  a thing, singular, scenery, pullable
  in the Yard

  A lever.

%at lever%

create Ives
  a person, proper
  playable
  starts in the Yard

  You are new here.

define action reporting
  grammar
    report
%reports%

%at top%

define phrases en-US
  mark-before:
    MARKBEFORE.
  mark-after:
    MARKAFTER.
  stopped:
    STOPPED.
%at phrases%

before the game starts
  change the player to Ives
end before
