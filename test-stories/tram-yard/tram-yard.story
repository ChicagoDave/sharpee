## A test story: time and words. A ferry's final call in three stages, a bell
## that goes round by itself, a purse whose pence a text names, a clock a trait
## winds, and a harbour with two descriptions by its lamp. A ferry with two ways
## out, a tram placed by its points, a sky over two regions, and the number
## nine, which halts at the gate. Five rooms. Written to be tested and nothing else;
## `tram-yard.test-set.md` lists what it must let the tests prove.

story
  title: The Tram Yard
  authors:
    Test Story
  id: tram-yard
  ifid: 7E4D0B92-1C6A-4F35-A8D7-90B3E5C2F618
  story-version: 0.0.1

  when final-call expires
    phrase ferry-gone

define counter minute starts 40

define trait windable
  data
    winds-needed: number

  on the player turning
    phrase needs-winding

  phrases en-US
    needs-winding:
      It wants {winds-needed} turns of the key, and has had {number:winds-had words}.

define timer final-call
  waiting for 3 turns
  ten-minutes for 2 turns
    "Ten minutes," says the loudspeaker.
  last-call
    "Last call for the ferry."

define timer chimes for the harbour bell
  humming for 2 turns
  striking
    The harbour bell strikes.

define action counting
  grammar
    count the target
  the target must be reachable

create the Riverside
  a region

create the Rails
  a region

create the Near Bank
  a room
  in the Riverside
  north to the Yard
  in to the Ferry while the ferry rope is slack

  phrase description while the harbour lamp is not lit:
    Black water, and not a light on it.

  phrase description while the harbour lamp is lit:
    The boats have shadows now. By the harbour clock it is {minute} past.

  phrase detail while the harbour lamp is lit:
    There is light enough to count {the purse's pence} pence.

create the Ferry
  a room
  out to the Near Bank while the ferry rope is slack
  out to the Far Bank through the iron gate while the ferry rope is hauled

  A flat deck and a rail.

create the Far Bank
  a room
  in the Riverside

  Reeds, and a landing stage.

create the Yard
  a room
  in the Rails
  south to the Near Bank
  north to the Gate

  Rails, going nowhere just now.

create the Gate
  a room
  in the Rails
  south to the Yard

  Two stone posts.

create a ferry rope
  a thing, singular, scenery, pullable
  in the Ferry
  states, reversible: slack, hauled, adrift

  A wet rope, bank to bank.

  on the player pulling while the ferry rope is slack
    change the ferry rope to hauled
    phrase ferry-crosses

  on the player pulling while the ferry rope is hauled
    change the ferry rope to adrift
    phrase ferry-drifts

create an iron gate
  a door, singular, openable
  starts closed

create a sky
  a thing, singular, scenery
  in the Riverside and the Rails and the Ferry

  Low cloud, and a smell of rain.

create some points
  a thing, plural, scenery
  in the Yard
  states, reversible: unset, set-north, set-south

  Two blades and a lever.

create a lever
  a thing, singular, scenery, pullable
  in the Yard

  It works the points.

  on the player pulling while the points are unset
    change the points to set-north
    phrase points-thrown

  on the player pulling while the points are set-north
    change the points to set-south
    phrase points-thrown

  on the player pulling while the points are set-south
    change the points to unset
    phrase points-thrown

create a works tram
  a vehicle, singular
  in the Yard
  movement: line
  carries: in
  drive: state
  stops: the Yard, the Gate
  direction: both

  A flat truck with a cab.

  position
    when the points are set-north: the Gate
    when the points are set-south: the Yard

create the number nine
  a vehicle, singular
  in the Yard
  movement: line
  carries: in
  drive: control
  stops: the Yard, the Gate
  direction: both
  pace: 1 turn

  A tram with a nine on the front.

  on the player touching
    start the number nine
    phrase nine-starts

  when the number nine arrives at the Gate while the harbour lamp is lit
    phrase nine-in-light

  when the number nine arrives at the Gate while the harbour lamp is not lit
    phrase nine-in-dark

create a harbour lamp
  a thing, singular, light-source, switchable
  in the Near Bank

  A lamp on a bracket.

create a purse
  a thing, singular
  in the Near Bank
  counter pence starts 12

  phrase description while the purse's pence is at least 12:
    A full purse.

  phrase description while the purse's pence is at most 10:
    A thin purse, with {number:the purse's pence words} pence in it.

  on the player counting
    phrase pence-left

  after the player touching
    lower the purse's pence by 1
    phrase pence-left

create a station clock
  a thing, singular, windable with winds-needed 7
  in the Near Bank
  counter winds-had starts 2

  A clock with a key in it.

  on the player touching
    phrase the-time with hours = 3 and minutes = minute

  on the player taking
    refuse no-taking with what = the station clock and where = the Near Bank

create a harbour bell
  a thing, singular
  in the Near Bank

  A bell on a post.

  on the player pushing
    start final-call
    phrase bell-rung

  on the player touching
    start chimes

  when chimes expires
    restart chimes

  on the player smelling
    select on final-call
      when waiting
        phrase crowd-waits
      when ten-minutes
        phrase crowd-gathers
      when last-call
        phrase crowd-runs

  on the player turning while the harbour bell's chimes is humming
    phrase bell-hums

  on the player turning while the harbour bell's chimes is striking
    phrase bell-struck

  phrase bell-rung while the harbour lamp is lit:
    The bell swings, and the light swings with it.

  phrase bell-rung while the harbour lamp is not lit:
    Something rings in the dark.

define phrase pence-left
  {the purse's pence} pence left.

define phrase the-time
  It is {minutes} minutes past {hours}.

define phrase no-taking
  {capitalize the what} belongs to {where}.

define phrase ferry-gone
  The ferry pulls away.

define phrase crowd-waits
  Nobody is in a hurry.

define phrase crowd-gathers
  Feet on the boards.

define phrase crowd-runs
  Running feet.

define phrase ferry-crosses
  The ferry grinds over to the far bank.

define phrase ferry-drifts
  The rope slips. The ferry swings out into the stream.

define phrase points-thrown
  The points clank over.

define phrase nine-starts
  The number nine hums.

define phrase nine-in-light
  The number nine halts at the posts, its windows bright.

define phrase nine-in-dark
  The number nine halts at the posts, all dark.

define phrase bell-hums
  It hums under your hand.

define phrase bell-struck
  It is still ringing.

create Alex
  a person
  playable
  starts in the Near Bank

  You.

before the game starts
  change the player to Alex
