story
  title: Matrix
  id: matrix
  story-version: 0.0.1
  authors:
    Test Story
  description: One story that holds everything a statement can touch.
  use scoring
  states: morning, evening
  score story-point worth 77
%at story%

define sound bell-sound from "bell.mp3"
define sound gong-sound from "gong.mp3"
define music band-music from "band.mp3"
define ambient main
define image yard-view from "yard.png"

create the Farm
  a region

%at region%

create the Yard
  a room
  in the Farm
  north to the Barn
  score yard-point worth 77

  A yard of packed earth.

%at yard%

create the Barn
  a room
  in the Farm
  east to the Cellar
  score barn-point worth 77

  A barn with a high roof.

%at barn%

create the Cellar
  a room
  in the Deep

  A cellar of cold brick.

create the Deep
  a region
  score deep-point worth 77

%at deep%

define trait strong
  data
    strength: number
end trait

define trait touchy
  score trait-point worth 77
%at trait%
end trait

create the Loft
  a room

  A loft with no way up to it.

create the lever
  a thing, singular, scenery, pullable, touchy, strong with strength 1
  in the Yard
  states, reversible: raw, cooked
  score lever-point worth 77

  An iron lever.

  when the goat moves
    raise goat-moves by 1
  end when

%at lever%

create the coin
  a thing, singular
  in the Yard
  states, reversible: dull, bright

  A coin.

create the mirror
  a thing, singular
  in the Loft
  states, reversible: glowing, faded

  A mirror.

create the window
  a thing, singular
  in the Loft
  states, reversible: glowing, faded

  A window.

create the parcel
  a thing, singular
  in the Yard

  A parcel.

create the crate
  a thing, singular
  in the Yard

  A crate.

create the jar
  a thing, singular
  in the Loft

  A jar.

create the stool
  a thing, singular
  in the Yard

  A stool.

create the goat
  a thing, singular
  in the Yard

  A goat.

create the spade
  a thing, singular
  in the Yard

  A spade.

create the brick
  a thing, singular
  in the Yard

  A brick.

create the moth
  a thing, singular
  in the Yard

  A moth.

create the newt
  a thing, singular
  in the Loft

  A newt.

create the urn
  a thing, singular
  in the Loft

  A urn.

create the hat
  a thing, singular, wearable
  in the Yard

  A hat.

create the scarf
  a thing, singular of scarves, wearable

  A scarf.

create the cart
  a vehicle, singular
  in the Yard
  movement: line
  carries: in
  drive: control
  stops: the Yard, the Barn
  direction: both
  pace: 3 turns

  A hand cart.

create the ferry
  a vehicle, singular
  in the Yard
  movement: flight
  carries: in
  drive: control
  destinations: the Yard, the Cellar
  pace: 1 turn

  A small ferry.

create Rook
  a person, proper
  playable
  in the Yard
  mood calm
  wears the scarf
  remembers the urn
  score rook-point worth 77
%at rook%

  Rook keeps the yard.

%after rook%

create Nell
  a person, proper
  in the Yard
  mood calm
  score nell-point worth 77

  Nell mends fences.

%at nell%

create Ives
  a person, proper
  playable
  starts in the Yard

  You are new here.

define counter tally starts 0
define counter upward starts 0
define counter downward starts 9
define counter bells starts 0
define counter ticks starts 0
define counter goat-moves starts 0

define timer idle-one
  beat-alpha
  beat-bravo
  beat-charlie
  beat-delta
  beat-echo
  beat-foxtrot
  beat-golf
  beat-hotel
  beat-india
  beat-juliet
  beat-kilo
  beat-lima
  beat-mike
  beat-november
  beat-oscar
  beat-papa
  beat-quebec
  beat-romeo
  beat-sierra
  beat-tango
  beat-uniform
  beat-victor
  beat-whiskey
  beat-xray
  beat-yankee
  beat-zulu
end timer

define timer idle-two
  beat-alpha
  beat-bravo
  beat-charlie
  beat-delta
  beat-echo
  beat-foxtrot
  beat-golf
  beat-hotel
  beat-india
  beat-juliet
  beat-kilo
  beat-lima
  beat-mike
  beat-november
  beat-oscar
  beat-papa
  beat-quebec
  beat-romeo
  beat-sierra
  beat-tango
  beat-uniform
  beat-victor
  beat-whiskey
  beat-xray
  beat-yankee
  beat-zulu
end timer

define timer busy-one
  beat-alpha
  beat-bravo
  beat-charlie
  beat-delta
  beat-echo
  beat-foxtrot
  beat-golf
  beat-hotel
  beat-india
  beat-juliet
  beat-kilo
  beat-lima
  beat-mike
  beat-november
  beat-oscar
  beat-papa
  beat-quebec
  beat-romeo
  beat-sierra
  beat-tango
  beat-uniform
  beat-victor
  beat-whiskey
  beat-xray
  beat-yankee
  beat-zulu
  meanwhile
    raise ticks by 1
end timer

define timer busy-two
  beat-alpha
  beat-bravo
  beat-charlie
  beat-delta
  beat-echo
  beat-foxtrot
  beat-golf
  beat-hotel
  beat-india
  beat-juliet
  beat-kilo
  beat-lima
  beat-mike
  beat-november
  beat-oscar
  beat-papa
  beat-quebec
  beat-romeo
  beat-sierra
  beat-tango
  beat-uniform
  beat-victor
  beat-whiskey
  beat-xray
  beat-yankee
  beat-zulu
end timer

define timer busy-three
  beat-alpha
  beat-bravo
  beat-charlie
  beat-delta
  beat-echo
  beat-foxtrot
  beat-golf
  beat-hotel
  beat-india
  beat-juliet
  beat-kilo
  beat-lima
  beat-mike
  beat-november
  beat-oscar
  beat-papa
  beat-quebec
  beat-romeo
  beat-sierra
  beat-tango
  beat-uniform
  beat-victor
  beat-whiskey
  beat-xray
  beat-yankee
  beat-zulu
end timer

define machine hears-bell-rung
  starts waiting
  state waiting
    when event bell-rung: heard
  state heard, terminal
    on enter
      raise bells by 1
    end on
end machine

define condition aglow: it is glowing

define action reporting
  grammar
    report
%reports%

define action vanishing
  grammar
    vanish
  move the moth offstage

define action zeroing
  grammar
    zero
  set ticks to 0

define action revealing
  grammar
    reveal
  move the newt to Rook's location

define topics for Rook
  about "weather":
    phrase weather-text
  about "gossip":
    phrase gossip-text
%at topics%
end topics

define exchange side-question for Rook
  answer "yes":
    phrase side-answer
end exchange

%at greetings%

%at top%

define phrases en-US
  mark-before:
    MARKBEFORE.
  mark-after:
    MARKAFTER.
  opened:
    OPENED.
  no-thanks:
    NOTHANKS.
  said:
    SAIDIT.
  weather-text:
    WEATHERTEXT.
  gossip-text:
    GOSSIPTEXT.
  rook-leaves:
    ROOKLEAVES.
  moody-now:
    MOODYNOW.
  side-answer:
    SIDEANSWER.
  death-text:
    DEATHTEXT.
  won-text:
    WONTEXT.
  lost-text:
    LOSTTEXT.
  picked:
    PICKED.
  cycled:
    CYCLED.
  firsted:
    FIRSTED.
%at phrases%

before the game starts
  change the player to Ives
  start busy-one
  start busy-two
  start busy-three
%at start%
end before
