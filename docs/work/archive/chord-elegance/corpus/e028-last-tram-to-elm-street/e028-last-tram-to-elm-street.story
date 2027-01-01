story
  title: The Last Tram to Elm Street
  id: e028-last-tram-to-elm-street
  story-version: 0.1.0
  ifid: 6C1D0A52-9E3B-4F7A-8B14-5D2E7F90C3A8
  states: running, home
  authors:
    The Elegance Corpus
  description: One night, one clock, and a city putting its trams away.
  on every turn while the number nine is at the University Gate and the number nine is under way and not halt-over
    stop the number nine
    restart the university-halt
    phrase nine-halts when the player is in the Car of the Nine or the player is in the University Gate
  end on
  when midnight expires
    change the story to home
    win midnight-on-elm-street
  end when
  when university-halt expires
    start the number nine
    phrase nine-bell when the player is in the Car of the Nine or the player is in the University Gate
  end when
  when calling-out expires
    change the number twelve to called
    move Conductor Moss to the Rear Platform
    start the number twelve
  end when
  prologue:
    October 1953. At midnight the city stops its trams for good.

    For thirty years Ilse Harrow has gone to sleep by the last car going
    past the window on Elm Street. From tomorrow there will be nothing to go
    to sleep by. So her husband has mended her mother's clock, and he means
    it to strike twelve in the front room tonight.

    It is a quarter to eleven. The shop is on the harbour. Elm Street is on
    the other side of everything.

## Every car on the network asks two things of Harrow before he climbs up:
## that he has the clock, and that he has the tools he may need for it.

define trait tramcar
  on the player entering
    the player must have the clock: not-without-the-clock
    the player must have the tool roll: not-without-the-tools
  end on
end trait

## The clock's temper: it will bear being carried and nothing else.

define action tipping
  grammar
    tip or tilt or shake or upend the target
    turn the target over
  the target must be reachable
  otherwise refuse nothing-gained

define trait delicate
  on the player tipping
    refuse never-tip-it
  end on
end trait

## The harbour, zone one.

create the Harbour Side
  a region

  on every turn while one chance in 9
    phrase harbour-air
  end on

create the Workshop
  a room
  in the Harbour Side
  east to Quay Lane

  Harrow's shop is one room deep. A bench runs under the window, and every
  clock on the wall has been stopped for the night except the one that
  matters. The door to Quay Lane is east.

create the bench
  a supporter, singular of benches, scenery
  in the Workshop

  Thirty years of small tools have worn a hollow at the front edge.

create the wall clocks
  a thing, plural, scenery
  in the Workshop

  Eleven of them, all stopped at the hour he shut the shop.

create the mantel clock aka clock, timepiece
  a thing, singular, delicate
  on the bench

  A walnut mantel clock with a silvered face, made in Ilse's mother's time.
  The movement hangs on a thread of spring steel. Tip it, and it loses its
  beat.

  on the player dropping
    refuse never-tip-it
  end on

  on the player throwing
    refuse never-tip-it
  end on

  after the player putting the mantelpiece
    start the midnight
    phrase clock-home
  end after

  on every turn while the player has the mantel clock and one chance in 8
    phrase clock-ticks
  end on

create the carrying case aka case, box
  a container, singular, openable, starts open
  on the bench
  holds 2

  A square box of deal, made to measure, with a leather handle on top. The
  clock sits in the left side of it. The right side is empty, for the
  weights that went missing before the war.

  on the player dropping
    refuse when the mantel clock is in the carrying case: never-tip-it
  end on

create the tool roll aka tools, roll
  a thing, singular
  on the bench

  A roll of green baize with drivers, tweezers and a loupe in it. It weighs
  next to nothing.

create Quay Lane
  a room
  in the Harbour Side
  north to the Harbour Terminus
  south to the Net Loft Steps

  Wet cobbles and shut doors. The shop is west. The tram terminus is north,
  under its one lamp, and to the south the lane gives out at the water.

create the cobbles
  a thing, plural, scenery
  in the Quay Lane

  Fish scales shine between them.

create the Net Loft Steps
  a room
  in the Harbour Side

  Stone steps go down into black water, with nets hung to dry above them.
  There is no way on. The lane is back to the north.

create the nets
  a thing, plural, scenery
  in the Net Loft Steps

  Tarred cord, stiff as wire.

create the Harbour Terminus
  a room
  in the Harbour Side
  east is blocked: walk-the-line

  The end of the number four line. The rails come in from the east, run to a
  pair of buffers, and stop. A timetable is screwed to the lamp post. Quay
  Lane is south.

create the harbour timetable aka timetable
  a thing, singular, scenery, readable with text "NUMBER FOUR. HARBOUR TO GUILDHALL SQUARE. LAST NIGHT OF SERVICE. Cars leave at five to eleven and, for the last time, at five past."
  in the Harbour Terminus

  A square of enamel with a printed slip pasted over it.

create the rails
  a thing, plural, scenery
  in the Harbour Terminus

  Two bright lines going away under the arches.

create the handbill aka bill, leaflet
  a thing, singular, readable with text "THE CORPORATION THANKS ITS PASSENGERS. LAST TRAMS TONIGHT."
  in the Harbour Terminus

  A yellow handbill with a black border, like a funeral card.

create the number four aka four, tram, car
  a vehicle, singular, tramcar
  in the Harbour Terminus
  movement: line
  drive: control
  stops: the Harbour Terminus, Guildhall Square
  direction: both
  pace: 3 turns
  aboard: the Car of the Four
  boarded through: the Car of the Four

  A small green car with slatted seats and one brass lamp at each end.

  after the player entering
    first time
      phrase moss-hands-transfer
      move the transfer to the player
  end after

create the Car of the Four
  a room
  out to outside

  The inside of the number four is slatted seats and brown varnish. The
  windows are black, with Harrow's own face in them. The way out is by the
  back step.

  phrase detail while the number four is under way:
    The harbour arches go by outside.
  phrase detail while the number four is not under way:
    The car is standing at a stop.

create the transfer aka ticket
  a thing, singular
  states: zone-one, zone-three

  A strip of pink paper, one of the last off the roll.

  phrase detail while the transfer is zone-one:
    It is printed ZONE ONE, HARBOUR ONLY.
  phrase detail while the transfer is zone-three:
    ZONE ONE is struck out. Over it, in violet ink: ZONE THREE. CRABBE.

create Conductor Moss aka conductor
  a person, proper
  pronouns he
  in the Car of the Four
  mood sad
  knows the-elm-street-wish, witnessed, certain

  A long man in a short coat, with thirty-one years of brass on his
  shoulder strap.

  goal think-aloud, medium
    active when the number four is under way and the player is in the Car of the Four
    say moss-thinks-aloud to the player
    say moss-thinks-on to the player
  end goal

create Pike aka driver
  a person, proper
  pronouns he
  in the Car of the Four
  mood calm
  interrupts Conductor Moss:
    phrase pike-cuts-in

  The driver, seen from behind: a cap and two square shoulders.

  goal call-the-curve, high
    active when the number four is under way and the player is in the Car of the Four
    say pike-calls-the-curve to the player
  end goal

define topics for Conductor Moss
  about "the old days", "the trams":
    change mood to cheerful
    phrase moss-old-days
  about "his last shift", "last shift", "tonight", "elm street":
    make Harrow know the-elm-street-wish, told
    phrase moss-wish
  about "the bridge":
    phrase moss-bridge
end topics

define greetings for Conductor Moss
  first time:
    phrase moss-hello
  on return:
    phrase moss-again when Conductor Moss is sad
    phrase moss-again-bright when not Conductor Moss is sad
  on return, again so soon:
    phrase moss-again when Conductor Moss is sad
    phrase moss-again-bright when not Conductor Moss is sad
end greetings

define manner for Conductor Moss
  when Conductor Moss is sad:
    beat "He looks at the bell cord while he says it."
    beat "He straightens a strap that was straight."
  when Conductor Moss is cheerful:
    beat "He rattles the change in his bag like a tambourine."
    beat "He leans on the rail as if it were a bar."
end manner

## The timetable of the number four. It keeps it whether Harrow is there or
## not, and it goes back to the harbour only once.

define sequence the four's timetable
  at turn 12
    start the number four
    phrase four-leaves when the player is in the Harbour Terminus
  8 turns later
    start the number four
    phrase four-leaves when the player is in Guildhall Square
  8 turns later
    start the number four
    phrase four-leaves-last when the player is in the Harbour Terminus
  2 turns later
    lose left-at-the-harbour when the player is in the Harbour Side
end sequence

## The city, zone two. The number nine runs through it.

create the City
  a region

  on every turn while one chance in 9
    phrase city-air
  end on

create Guildhall Square
  a room
  in the City
  north to the Ticket Hall
  south to the St Anne's Corner
  west to the Glass Arcade
  up to the Guildhall Steps
  east is blocked: walk-the-line

  Every line in the city used to meet here. Now there is one island
  platform, one departure board and a great deal of wet stone. The Ticket
  Hall is north, a glass arcade opens to the west, St Anne's is south, and
  the Guildhall steps go up. The number nine leaves from here.

create the departure board aka board, notice board
  a thing, singular, scenery, readable with text "NINE: University, Mill Road. Last car 11.12. TWELVE: from UNIVERSITY GATE, for Orchard Road and Elm Street. Last car before the bridge closes at 11.30."
  in the Guildhall Square

  White letters on black. Nobody has changed them for a week.

create the Ticket Hall
  a room
  in the City
  east to the Lost Property Office

  Six brass windows, all shuttered. The Square is south. A door marked LOST
  PROPERTY stands open to the east.

create the brass windows aka windows, shutters
  a thing, plural, scenery
  in the Ticket Hall

  A card in each one says POSITION CLOSED, and tonight they mean it.

create the Lost Property Office
  a room
  in the City

  Shelves to the ceiling, and most of them already cleared. The Ticket Hall
  is back to the west.

create the shelves aka shelf
  a supporter, plural of shelf, scenery
  in the Lost Property Office

  A card says: ANYTHING LEFT BY MIDNIGHT, PLEASE TAKE IT.

create the flat iron aka iron
  a thing, singular
  on the shelves

  A laundress's flat iron. It would hold down a haystack.

create the Glass Arcade
  a room
  in the City

  A covered walk of shut shops. The Square is back to the east.

create the shop windows aka shops
  a thing, plural, scenery
  in the Glass Arcade

  Gloves, umbrellas, and a model omnibus with a red ribbon round it.

create the St Anne's Corner
  a room
  in the City

  A coffee stall stands under the church wall with its lamp lit and nobody
  behind it. An honesty box is chained to the counter. The Square is north.

create the coffee stall aka stall, urn, counter
  a thing, singular, scenery
  in the St Anne's Corner

  The urn is hot. A card reads: GONE TO SEE THE LAST NINE. HALF A CROWN,
  AND KEEP THE MUG.

create the honesty box
  a container, singular of honesty boxes, scenery
  in the St Anne's Corner

  An iron box with a slot.

create the mug of coffee aka mug, coffee
  a thing, singular of mugs of coffee

  A thick white mug, too hot to hold for long.

create the Guildhall Steps
  a room
  in the City

  From the top step Harrow can see the whole of it: the harbour lamp behind
  him, the University on its hill, the black gap of the river, and beyond
  the gap a few lit windows. One of them is his. The Square is down.

create the lit windows aka windows
  a thing, plural, scenery
  in the Guildhall Steps

  The third from the left, low down. She has left the lamp on.

create the University Gate
  a room
  in the City
  up to the Observatory Hill
  east is blocked: walk-the-line
  west is blocked: walk-the-line

  Iron gates, locked for the night, and a tram stop. A second pair of rails
  runs up to the stop from the east. The number nine calls here, and the
  hill path goes up behind the gates.

create the second rails aka rails
  a thing, plural, scenery
  in the University Gate

  The rails of the number twelve. They are brown with a week's rust.

create the Observatory Hill
  a room
  in the City

  The path stops at a locked dome. The University stop is down.

create the dome
  a thing, singular, scenery
  in the Observatory Hill

  Green copper, shut tight. Even the stars have gone home early.

create the number nine aka nine, tram, car
  a vehicle, singular, tramcar, ticketed
  in the Guildhall Square
  states: in-service, withdrawn
  movement: line
  drive: control
  stops: Guildhall Square, the University Gate, Mill Road
  direction: both
  pace: 2 turns
  aboard: the Car of the Nine
  boarded through: the Car of the Nine

  A long brown car with frosted lamps.

  on every turn while halt-over and not the number nine is at the University Gate
    reset the university-halt
  end on

create the Car of the Nine
  a room
  out to outside

  The number nine is all plush seats and frosted lamps, and it is warm. A
  bell cord runs along the ceiling. The way out is by the back step.

  phrase detail while the number nine is under way:
    Dark streets go by outside.
  phrase detail while the number nine is not under way:
    The car is standing at a stop.

create the bell cord aka cord
  a thing, singular, scenery, pullable
  in the Car of the Nine

  A leather cord, polished by hands.

  on the player pulling
    play sound car-bell
    phrase cord-pulled
  end on

create the spirit level aka level
  a thing, singular

  Two feet of boxwood with a bubble in a glass at the middle.

  on the player examining
    phrase bubble-idle when the carrying case is not in the strap rail
    phrase bubble-level when the carrying case is in the strap rail and case-level
    phrase bubble-left when the carrying case is in the strap rail and case-light
    phrase bubble-right when the carrying case is in the strap rail and case-heavy
  end on

## At the University the number nine stands for three turns, and then goes on
## the way it was going.

define timer university-halt
  doors-open
  doors-still-open
  bell-rings
end timer

define condition halt-over: university-halt has expired

define sound car-bell

define trait ticketed
  on the player entering
    refuse when the transfer is zone-one: crabbe-bars-the-way
  end on
end trait

define sequence the nine's timetable
  at turn 24
    start the number nine
  12 turns later
    start the number nine
  12 turns later
    start the number nine
  13 turns later
    start the number nine
  11 turns later
    start the number nine
    change the number nine to withdrawn
    phrase nine-leaves-last when the player is in Guildhall Square
  12 turns later
    lose left-in-the-city when the player is in the City
end sequence

## The people of the Square.

create Rosalind aka student
  a person, proper
  pronouns she
  in the Guildhall Square
  mood calm
  feels neutral Emil Harrow
  knows the-elm-street-wish, told, certain
  carries the pocket timetable

  A student in a duffel coat, with a timetable open on her knees and a
  pencil behind each ear.

  after the player giving the handbill
    change feeling toward Emil Harrow to likes
    phrase rosalind-thanks
  end after

create the pocket timetable aka book, rosalind's timetable
  a thing, singular

  Every margin is full of pencil.

define topics for Rosalind
  about "the twelve", "the number twelve", "the last tram", "elm street":
    phrase rosalind-tests when not Rosalind feels likes Emil Harrow
    phrase rosalind-tells when Rosalind feels likes Emil Harrow
    then asks which-car
  about "the board", "the notice board":
    phrase rosalind-on-the-board
  about "moss", "the conductor":
    make Emil Harrow know the-elm-street-wish, told
    phrase rosalind-on-moss
  about "handbills", "the handbill":
    phrase rosalind-on-handbills
end topics

define greetings for Rosalind
  first time: phrase rosalind-hello
  on return: phrase rosalind-again
end greetings

define exchange which-car for Rosalind, assertive
  answer "the last car that gets there", "the last one that gets there", "the one that gets there", "gets there":
    change feeling toward Emil Harrow to likes
    phrase rosalind-tells
  answer "the last car", "the last one", "last":
    phrase rosalind-sniffs
  on silence:
    phrase rosalind-waits when not Rosalind feels likes Emil Harrow
end exchange

create Inspector Crabbe aka inspector
  a person, proper
  pronouns he
  in the Guildhall Square
  states: officious, satisfied, ashamed
  mood suspicious
  never lies
  never breaks a promise
  carries the pocket watch

  A grey moustache, a grey coat, and a ticket punch in a holster. He wears
  a pocket watch on a chain and looks at it often.

  goal see-the-ticket, high
    active when Inspector Crabbe is officious and the player is in Guildhall Square
    act crabbe-demands
  end goal

  on every turn while Inspector Crabbe is officious and the player is in the Guildhall Square and one chance in 4
    phrase crabbe-insists
  end on

  on the player giving the half-crown
    refuse crabbe-no-gifts
  end on

  after the player showing the transfer
    change Inspector Crabbe to satisfied when Inspector Crabbe is officious
    phrase crabbe-wrong-zone when the transfer is zone-one
    phrase crabbe-right-zone when the transfer is zone-three
  end after

  after the player showing the mantel clock
    phrase crabbe-ashamed when the pocket watch is slow
    change Inspector Crabbe to ashamed when the pocket watch is slow
  end after

create the pocket watch aka watch, inspector's watch
  a thing, singular of pocket watches, mendable
  states: slow, right

  A steel pocket watch, stamped with the Corporation's arms.

  phrase detail while the pocket watch is slow:
    It is four minutes behind the clock Harrow is carrying.
  phrase detail while the pocket watch is right:
    It agrees with the clock to the second.

  after the player giving the Inspector Crabbe
    phrase crabbe-still-slow when the pocket watch is slow
    change the transfer to zone-three when the pocket watch is right
    phrase crabbe-stamps when the pocket watch is right
  end after

define topics for Inspector Crabbe
  about "the watch", "his watch", "the time", "the pocket watch":
    phrase crabbe-ashamed-asks when watch-shames-him
    phrase crabbe-right-by-the-watch when not watch-shames-him and Inspector Crabbe has the pocket watch
    phrase crabbe-well when not watch-shames-him and not Inspector Crabbe has the pocket watch
    then asks can-you-mend-it
  about "the ticket", "the transfer", "zone three", "a stamp":
    phrase crabbe-on-tickets
end topics

define exchange can-you-mend-it for Inspector Crabbe, passive
  answer "yes", "aye", "i can":
    phrase crabbe-hands-watch when watch-shames-him
    move the pocket watch to the player when watch-shames-him
  answer "no":
    phrase crabbe-sighs
  on silence:
    phrase crabbe-waits when watch-shames-him
end exchange

define action mending
  grammar
    mend or repair or fix or regulate the target
  the target must be visible
  the player must have the tool roll: no-tools
  otherwise refuse not-broken

define trait mendable
  on the player mending
    the player must have it: in-his-hands-first
    refuse when it is right: not-broken
    change it to right
    phrase watch-mended
  end on
end trait

define condition watch-shames-him: Inspector Crabbe is ashamed and Inspector Crabbe has the pocket watch and the pocket watch is slow

define condition case-light: the mantel clock is in the carrying case and not the bag of sand is in the carrying case and not the flat iron is in the carrying case
define condition case-heavy: the mantel clock is in the carrying case and the flat iron is in the carrying case
define condition case-level: the mantel clock is in the carrying case and the bag of sand is in the carrying case

## Wilf, who lives on the number nine.

create Wilf aka sleeper, old man
  a person, proper, listener
  pronouns he
  in the Car of the Nine
  states: asleep, awake, warmed
  mood content

  An old man in two overcoats, along the back seat.

  phrase detail while Wilf is asleep:
    He is fast asleep, and has been since about 1949.

  on the player talking while Wilf is asleep
    refuse wilf-snores
  end on

  on the player asking while Wilf is asleep
    refuse wilf-snores
  end on

  after hearing the car-bell
    phrase wilf-wakes when Wilf is asleep
    change Wilf to awake when Wilf is asleep
  end after

  after the player giving the mug of coffee
    phrase wilf-coffee
    change Wilf to warmed
  end after

define greetings for Wilf
  first time:
    phrase wilf-hello
  on return:
    phrase wilf-again when Wilf is not warmed
    phrase wilf-again-warm when Wilf is warmed
end greetings

define conversation the-bricks for Wilf, passive
  about "the bridge", "the bricks", "his story"
  opens when Wilf is not asleep
  beat:
    phrase wilf-bricks-one
  beat:
    phrase wilf-bricks-two
  beat:
    phrase wilf-bricks-three
  conclusion:
    move the spirit level to the player
    phrase wilf-gives-level
end conversation

## The far end of zone two, where the number nine turns and the twelve comes
## out of its barn.

create the Mill Quarter
  a region

  on every turn while one chance in 9
    phrase city-air
  end on

create the Mill Road
  a room
  in the Mill Quarter
  north to the Depot Yard
  east to the Bridge Foot
  west is blocked: walk-the-line

  A stop under a railway arch, with a bench nobody has sat on since the war.
  A telephone hangs in an iron box on the wall. The depot is north, and the
  street runs east to the river.

create the telephone aka phone, receiver, iron box
  a thing, singular, scenery
  in the Mill Road
  states, reversible: hung-up, connected

  The Corporation's own line. The card says STAFF ONLY.

  on every turn while the telephone is connected and the player is not in the Mill Road
    change the telephone to hung-up
    move Dispatcher Oyelaran to the Control Room
  end on

create the Bridge Foot
  a room
  in the Mill Quarter
  east is blocked: no-footway

  The river goes by in the dark, forty feet down. The bridge is an iron
  swing bridge, with rails and nothing else. Mill Road is west.

create the bridge aka swing bridge
  a thing, singular, scenery
  in the Bridge Foot

  Iron above and brick below. The bricks are very level.

create the Depot Yard
  a room
  in the Mill Quarter
  north to the Car Barn
  east to the Canteen
  west to the Sand House

  Rails fan out across the setts like the ribs of a hand. The car barn is
  north, a canteen window is dark to the east, and a low brick shed stands
  to the west. Mill Road is south.

create the setts
  a thing, plural, scenery
  in the Depot Yard

  Granite, greasy with sixty years of drips.

create the Car Barn
  a room
  in the Mill Quarter

  Trams stand in rows with their poles down. Chalk crosses are marked on
  the ones that go for scrap in the morning, and that is all but one. The
  yard is south.

create the scrapped cars aka chalk crosses
  a thing, plural of scrapped car, scenery
  in the Car Barn

  They look like cattle asleep.

create the Canteen
  a room
  in the Mill Quarter

  Upturned chairs, a cold urn, and a photograph of a football team from
  1931. The yard is west.

create the photograph
  a thing, singular, scenery
  in the Canteen

  MOTORMEN AND CONDUCTORS XI. The tall one at the back is Moss.

create the Sand House
  a room
  in the Mill Quarter

  Every tram carries sand, to throw under the wheels on a wet hill. This is
  where they dried it. A few filled bags are left. The yard is east.

create the bag of sand aka sandbag, sand
  a thing, singular of bags of sand
  in the Sand House

  A canvas bag the size of a loaf, stencilled 7 LB. It weighs what a mantel
  clock weighs.

## Dispatcher Oyelaran sits in the control room all night. She can be spoken
## to only through the box on the wall at Mill Road.

create the Control Room
  a room

  A desk, a wall of lamps, and forty telephones.

create Dispatcher Oyelaran aka dispatcher, voice
  a person, proper, scenery
  pronouns she
  in the Control Room
  states: unmoved, persuaded
  mood calm

  There is nothing to see: only a voice, and behind it a room full of other
  telephones.

  goal clear-the-lines, medium
    wait for the telephone is connected
    say to the player:
      phrase oyelaran-nine-in when the number nine is withdrawn
      phrase oyelaran-nine-out
  end goal

define greetings for Dispatcher Oyelaran
  first time:
    phrase oyelaran-hello
  on return:
    phrase oyelaran-again
end greetings

define manner for Dispatcher Oyelaran
  when Dispatcher Oyelaran is calm:
    beat "Behind her a bell rings twice and is answered."
    beat "A pencil ticks something off."
  when Dispatcher Oyelaran is content:
    beat "The line hums, and for once nobody rings on it."
end manner

define topics for Dispatcher Oyelaran
  about "the twelve", "the number twelve", "the tram", "holding the tram", "hold the tram", "elm street":
    phrase oyelaran-refuses when Dispatcher Oyelaran is unmoved
    phrase oyelaran-has-agreed when Dispatcher Oyelaran is persuaded
  about "the clock", "the mantel clock", "ilse":
    phrase oyelaran-on-the-clock
  about "moss", "conductor moss", "his last shift":
    phrase oyelaran-what-about-him when not Emil Harrow knows the-elm-street-wish
    phrase oyelaran-holds-it when Emil Harrow knows the-elm-street-wish and Dispatcher Oyelaran is unmoved
    phrase oyelaran-has-agreed when Emil Harrow knows the-elm-street-wish and Dispatcher Oyelaran is persuaded
    change mood to content when Emil Harrow knows the-elm-street-wish
    start the calling-out when Emil Harrow knows the-elm-street-wish and Dispatcher Oyelaran is unmoved
    change Dispatcher Oyelaran to persuaded when Emil Harrow knows the-elm-street-wish
  about "the bridge":
    phrase oyelaran-on-the-bridge
end topics

define action telephoning
  grammar
    use [the] telephone or phone
    lift [the] telephone or phone or receiver
    telephone or phone or ring or call [the] dispatcher or oyelaran
  the player must be in the Mill Road: no-telephone-here
  move Dispatcher Oyelaran to the Mill Road
  change the telephone to connected
  phrase line-opens

define action hanging-up
  grammar
    hang up [the] [telephone]
  the telephone must be connected: not-on-the-line
  change the telephone to hung-up
  move Dispatcher Oyelaran to the Control Room
  phrase line-closes

## The dispatcher's word takes three turns to reach the barn.

define timer calling-out
  ringing-the-barn
  poles-up
    From the depot comes a rattle, and a blue flash on the underside of the clouds.
end timer

## The number twelve. If nobody has asked for it, it goes through Mill Road
## without stopping. If the dispatcher has been persuaded, it waits there.

create the number twelve aka twelve, tram, car
  a vehicle, singular, tramcar, last-car
  in the Car Barn
  states: shedded, called, crossing
  movement: line
  drive: control
  stops: the Car Barn, the Mill Road, Orchard Road
  direction: one-way
  pace: 4 turns
  aboard: the Rear Platform, the Lower Saloon, the Front Platform
  boarded through: the Rear Platform

  The biggest car on the system, hung end to end with paper flags.

  on every turn while the number twelve is at the Mill Road and the number twelve is called
    stop the number twelve when the number twelve is under way
  end on

define trait last-car
  on the player entering
    refuse when it is shedded and the number twelve is at the Car Barn: barn-dark
    refuse when the number twelve is under way: going-too-fast
  end on
end trait

define sequence the twelve's timetable
  at turn 100
    start the number twelve when the number twelve is shedded
  7 turns later
    lose twelve-went-through when the number twelve is shedded
end sequence

define sequence the crossing
  when the number twelve becomes crossing
    phrase crossing-ramp
  1 turns later
    phrase crossing-middle
  1 turns later
    phrase crossing-far-bank
end sequence

## St Anne's rings the quarters, and the last one closes the bridge.

define sequence the bells of St Anne's
  at turn 30
    phrase bells-eleven
  45 turns later
    phrase bells-quarter-past
  55 turns later
    phrase bells-half-past
    lose bridge-swung when not the number twelve is crossing
end sequence

create the Rear Platform
  a room
  east to the Lower Saloon
  west to outside
  west is blocked while the number twelve is at Orchard Road: rear-gate-chained

  An open platform with a brass pole and a curl of stairs, roped off. The
  saloon is east, and it is full to the doors. The street is west.

create the brass pole
  a thing, singular, scenery
  in the Rear Platform

  Bright at hand height and black above it.

create the Lower Saloon
  a room
  west to the Rear Platform
  east to the Front Platform
  east is blocked while the player has the mantel clock: shouldered-back
  east is blocked while the carrying case is not in the strap rail: not-without-the-clock
  east is blocked while not case-level: case-swings

  Half the city has come to ride the last tram. They stand three deep down
  the whole length of the saloon, singing. A strap rail runs above their
  heads from one end to the other. The front platform is east, somewhere.

  on every turn while the carrying case is in the strap rail and case-level and the number twelve is called
    phrase moss-rings-off
    change the number twelve to crossing
    start the number twelve
  end on

create the crowd aka passengers, people
  a person, singular of crowds, scenery
  in the Lower Saloon

  Overcoats, elbows, a trombone, and somebody's grandmother asleep on her
  feet.

create the strap rail aka rail, straps
  a supporter, singular, scenery
  in the Lower Saloon
  holds 1

  A brass rail with leather straps on it. Anything hung there would slide
  the length of the car, over everybody's head.

create the Front Platform
  a room
  east to outside
  west is blocked: not-through-that-again
  east is blocked while not the player has the mantel clock: not-without-the-clock

  The front platform is narrow and nearly empty. The driver's back is on
  the other side of a sheet of glass. The step down is east.

  after the player entering while the carrying case is in the strap rail
    move the carrying case to the player
    phrase case-slides
  end after

## Over the river, zone three.

create the Far Side
  a region

  on every turn while one chance in 7
    phrase far-side-air
  end on

create the Orchard Road
  a room
  in the Far Side
  east to the Elm Street

  The end of the last line. There are trees here, and the street lamps are
  gas. Elm Street is east.

create the trees
  a thing, plural, scenery
  in the Orchard Road

  Apple trees, let go wild.

create the Elm Street
  a room
  in the Far Side
  in to the Front Room

  A short street of brick houses with the rails running down the middle of
  it. A lamp is lit in the front window of the third house. The way in is by
  the front door.

create the front window aka window
  a thing, singular, scenery
  in the Elm Street

  The lamp is where she always leaves it.

create the Front Room
  a room
  in the Far Side

  A small room with a low fire. Ilse is asleep in the chair by the window,
  where the trams go by. There is a space on the mantelpiece.

create Ilse
  a person, proper, scenery
  pronouns she
  in the Front Room
  states: asleep, awake

  Asleep, with her book shut on one finger to keep the place.

create the mantelpiece aka mantel shelf
  a supporter, singular, scenery
  in the Front Room

  Marble, or painted to look like it. The space in the middle has been
  there eleven years.

define timer midnight
  waiting-for-it
    The clock ticks. The fire settles. Far off, on Orchard Road, a tram bell rings.
  passing
    The last tram goes by. The window hums, the cups hum on the dresser, a line of yellow lights slides across the ceiling, and then there is only the street.
end timer

## The rest is what there is to look at along the way.

create the workshop window aka window
  a thing, singular, scenery
  in the Workshop

  Black, with the bench lamp doubled in it.

create the shut doors aka doors
  a thing, plural, scenery
  in the Quay Lane

  Chandlers, sailmakers, a chapel. All dark.

create the terminus lamp aka lamp
  a thing, singular, scenery
  in the Quay Lane

  It burns at the north end of the lane, over the tram stop.

create the buffers
  a thing, plural, scenery
  in the Harbour Terminus

  Two iron plates on springs. This is as far as the city goes.

create the lamp post aka lamp, post
  a thing, singular, scenery
  in the Harbour Terminus

  Cast iron, with a mermaid on it who has been painted green too often.

create the stone steps aka steps, black water, water
  a thing, plural of stone step, scenery
  in the Net Loft Steps

  They go on down under the water, as far as anyone can see.

create the slatted seats aka seats
  a thing, plural, scenery
  in the Car of the Four

  Narrow slats, made for short journeys.

create the island platform aka platform
  a thing, singular, scenery
  in the Guildhall Square

  A kerb with ideas. A few people stand along it with nothing to carry.

create the church wall aka church, wall
  a thing, singular of church walls, scenery
  in the St Anne's Corner

  Old stone, warm on this side from thirty years of the urn.

create the plush seats aka seats, frosted lamps
  a thing, plural, scenery
  in the Car of the Nine

  Red once.

create the iron gates aka gates
  a thing, plural, scenery
  in the University Gate

  There is a Latin motto on them, and a chain round it.

create the platform bench aka bench
  a thing, singular of platform benches, scenery
  in the Mill Road

  The slats have been carved with a great many initials.

create the railway arch aka arch
  a thing, singular of railway arches, scenery
  in the Mill Road

  Soot-black brick. The big trains went over it, and now they do not either.

create the river aka water
  a thing, singular, scenery
  in the Bridge Foot

  Black, and going out fast.

create the upturned chairs aka chairs, cold urn, urn
  a thing, plural, scenery
  in the Canteen

  Somebody has swept under them, out of habit.

create the curl of stairs aka stairs
  a thing, singular of curls of stairs, scenery
  in the Rear Platform

  A rope is tied across, and a card on it says FULL.

create the trombone
  a thing, singular, scenery
  in the Lower Saloon

  It is being played by a man with his eyes shut.

create the sheet of glass aka glass, driver
  a thing, singular of sheets of glass, scenery
  in the Front Platform

  Behind it Pike has both hands on the brass, and does not look round.

create the brick houses aka rails
  a thing, plural of brick house, scenery
  in the Elm Street

  Seven on each side. The rails between them are still bright.

create the chair
  a thing, singular, scenery
  in the Front Room

  It has always been turned to face the street.

create the fire
  a thing, singular, scenery
  in the Front Room

  Banked low, to last.

create Emil Harrow aka harrow, watchmaker
  a person, proper
  pronouns he
  playable
  starts in the Workshop
  mood calm
  carries the half-crown

  A narrow man of sixty-one with a jeweller's stoop and very steady hands.

create the half-crown aka coin, money
  a thing, singular of half-crowns

  Two and six, worn smooth.

  after the player inserting the honesty box
    move the mug of coffee here
    phrase coffee-poured
  end after

define phrase harbour-air, cycling
  A halyard taps somewhere against a mast.
or
  The air smells of tar and cold rope.
or
  Out past the mole a buoy rings, and rings.
end phrase

define phrase city-air, cycling
  The wires overhead hum one note and then another.
or
  Somewhere a car takes a bend, and the rails sing about it.
or
  A policeman tries a shop door and walks on.
end phrase

define phrase far-side-air, cycling
  It is quiet enough to hear a leaf come down.
or
  A dog barks once, streets away, and thinks better of it.
end phrase

define phrase clock-ticks, cycling
  The clock ticks on, even as breathing.
or
  Harrow listens. The beat is true.
end phrase

define phrases en-US
  not-without-the-clock:
    One foot on the step, Harrow stops. The clock is not under his arm, and without the clock there is no reason to go home early.
  not-without-the-tools:
    Harrow turns back from the step. He has not carried a clock across a city without his tool roll since he was an apprentice.
  nothing-gained:
    There is nothing to be gained by tipping that.
  never-tip-it:
    Harrow would sooner tip himself into the harbour. The clock stays level.
  walk-the-line:
    Harrow gets as far as the first arch. The rails go on over open girders, with the water showing between them, and he comes back.
  moss-hands-transfer:
    "Nobody pays tonight," says the conductor, "but everybody has a ticket." He winds one off the roll and gives it to Harrow.
  moss-thinks-aloud:
    "Thirty-one years," says Moss, to the window as much as to Harrow.
  moss-thinks-on:
    "You'd think they'd let a man keep the bell," says Moss.
  pike-cuts-in:
    Moss opens his mouth, and the driver shouts over him.
  pike-calls-the-curve:
    "Hold tight! Arches!" calls Pike, and the car leans into the curve.
  moss-old-days:
    "Old days? There was a goose had a season ticket," says Moss. "I punched it myself."
  moss-wish:
    "I began on the Elm Street line," says Moss. "I'd have liked to finish on it. They've put me down for the twelve, if there is a twelve, and she's to run straight through to the barn at Orchard Road without a stop."
  moss-bridge:
    "They swing her at half past eleven for the coal boats," says Moss, "and after that you can swim."
  moss-hello:
    "Evening," says Moss. "Mind the step. Mind it while there is one."
  moss-again:
    "Still here," says Moss. "Both of us."
  moss-again-bright:
    "Room for one more inside!" says Moss, to a car with nobody in it.
  four-leaves:
    The number four rings its bell twice. It is about to go.
  four-leaves-last:
    The number four rings its bell twice, and then, because it is the last time, twice more. It is about to go.
  left-at-the-harbour:
    The lamp at the terminus goes out. There will not be another four. Harrow carries the clock home by the long road, round the head of the river, and comes in at Elm Street with the milk. The clock is right to the second. Ilse has been awake all night.
  crabbe-bars-the-way:
    A ticket punch comes down across the step. "Zone one," says Inspector Crabbe. "This car goes to zone three. You do not."
  coffee-poured:
    The coin rattles down. Harrow fills a mug at the urn and stands it on the kerb while he gets the clock comfortable.
  cord-pulled:
    The bell goes off like a dropped tray.
  bubble-idle:
    Harrow tries it on his palm. The bubble settles in the middle.
  bubble-level:
    Laid along the top of the case, the bubble sits dead in the middle.
  bubble-left:
    Laid along the top of the case, the bubble runs to the right. The clock's side is the heavy one.
  bubble-right:
    Laid along the top of the case, the bubble runs to the left. The clock's side is now the light one.
  nine-halts:
    The number nine stops with a sigh of brakes, and its back doors fold open.
  nine-bell:
    The number nine's bell rings twice.
  nine-leaves-last:
    The number nine rings its bell for the last time in this square. A man on the platform takes off his hat to it.
  left-in-the-city:
    The lamps along the platform go out one at a time. There will not be another nine. Harrow walks the clock home by the long road and comes in at Elm Street with the milk. Ilse has been awake all night.
  rosalind-thanks:
    "The black border!" says Rosalind. "I have every one but this." She looks at Harrow as if he had just been printed.
  rosalind-tells:
    "Don't believe the board," says Rosalind. "The twelve hasn't called at the University for a week. There's one left, and it comes out of the barn past Mill Road. Stay on the nine to the end. It won't stop for you, though. You'd have to ring the dispatcher from the box there, and she'd have to want to."
  rosalind-tests:
    Rosalind puts a finger on her page. "Which do you want?" she says. "The last car, or the last car that gets there?"
  rosalind-on-the-board:
    "The board is history," says Rosalind. "I'm reading history. It isn't that."
  rosalind-on-moss:
    "Moss? He began on the Elm Street line and he wants to finish on it," says Rosalind. "Everybody knows except the people who could do something about it."
  rosalind-on-handbills:
    "I collect them. One from every terminus," says Rosalind. "I couldn't get to the harbour."
  rosalind-hello:
    "You're carrying that very carefully," says Rosalind, without looking up.
  rosalind-again:
    "Back again," says Rosalind. "You're running four minutes better than the nine."
  rosalind-sniffs:
    "Then sit here," says Rosalind, "and watch it go." She turns a page.
  rosalind-waits:
    Rosalind waits, pencil up.
  crabbe-demands:
    "Ticket," says Inspector Crabbe.
  crabbe-insists:
    "Your ticket," says Crabbe again. "I can stand here all night. So can the tram."
  crabbe-no-gifts:
    Crabbe looks at the coin until Harrow puts it away. "I have never taken a gift," he says, "and I have been offered better."
  crabbe-wrong-zone:
    Crabbe reads both sides. "Zone one. It got you here, and here it stops."
  crabbe-right-zone:
    "In order," says Crabbe. It seems to hurt him.
  crabbe-ashamed:
    Crabbe looks at the clock, and at his watch, and at the clock. The colour goes up his neck. "Four minutes," he says. "How long have I been four minutes wrong?"
  crabbe-ashamed-asks:
    "I have reported men for less than four minutes," says Crabbe. "Can you put it right?"
  crabbe-right-by-the-watch:
    "Every car in this city runs by this watch," says Crabbe, and shows it.
  crabbe-well:
    "Well?" says Crabbe. He is looking at the watch in Harrow's hand.
  crabbe-on-tickets:
    "A ticket is stamped for service given," says Crabbe. "Not for asking."
  crabbe-hands-watch:
    Crabbe unhooks the chain and puts the watch in Harrow's palm.
  crabbe-sighs:
    "No," says Crabbe. "Well. An honest answer."
  crabbe-waits:
    Crabbe holds the watch and does not look at it.
  crabbe-still-slow:
    "It is still four minutes wrong," says Crabbe.
  crabbe-stamps:
    Crabbe holds the watch to his ear for a whole minute. "That is a service," he says. "Services are paid for." He takes the pink ticket, strikes out ZONE ONE, and stamps it for zone three.
  no-tools:
    Not without the tool roll.
  in-his-hands-first:
    It would have to be in Harrow's hands first.
  not-broken:
    There is nothing wrong with that.
  watch-mended:
    Harrow opens the back with his thumbnail, moves the regulator by the width of a hair, and sets the hands by the clock under his arm.
  wilf-snores:
    Wilf snores. It has a tune to it.
  wilf-wakes:
    The old man on the back seat sits straight up. "Not the terminus!" he says. "Oh. It's only you."
  wilf-coffee:
    Wilf puts both hands round the mug and his face over it. "Well," he says, from inside the steam.
  wilf-hello:
    "Wilf," says the old man. "I live here. Mind my feet."
  wilf-again:
    "It's you," says Wilf. "It's still cold out, I suppose."
  wilf-again-warm:
    "Sit down, sit down," says Wilf. "There's room for a gentleman."
  wilf-bricks-one:
    "You know the bridge?" says Wilf. "I laid that. The brick part. East side."
  wilf-bricks-two:
    "Forty thousand bricks," says Wilf, "and every one of them level. You could put a marble down."
  wilf-bricks-three:
    "Foreman put a marble down," says Wilf. "It's still there."
  wilf-gives-level:
    Wilf feels about in the inner overcoat. "Here. I've nothing left to lay," he says, and gives Harrow a spirit level.
  no-footway:
    There is no footway. The gaps between the sleepers are wide enough for a man, or for a clock.
  no-telephone-here:
    There is no telephone here.
  not-on-the-line:
    Harrow is not on the telephone.
  line-opens:
    Harrow lifts the receiver. It clicks three times. "Dispatch," says a woman's voice. "Oyelaran. This is a staff line."
  line-closes:
    Harrow hangs up.
  oyelaran-hello:
    "State your business," says Oyelaran.
  oyelaran-again:
    "Dispatch," says Oyelaran. "Go on."
  oyelaran-nine-in:
    "Four is in. Nine is in," says Oyelaran, not to him. "That leaves one."
  oyelaran-nine-out:
    "Four is in. Nine is still out," says Oyelaran, not to him. "I want them all home by midnight."
  oyelaran-refuses:
    "I don't hold cars for passengers," says Oyelaran. "If I held one for you I'd have held ten thousand."
  oyelaran-has-agreed:
    "I've said I'll hold it," says Oyelaran, "and I've never said a thing on this line I didn't do."
  oyelaran-on-the-clock:
    "A clock," says Oyelaran. "I have forty in this room. They don't get trams either."
  oyelaran-what-about-him:
    "What about him?" says Oyelaran. Harrow finds he does not know.
  oyelaran-holds-it:
    Harrow tells her. There is a silence on the line. "Thirty-one years," says Oyelaran, "and he never put in a word about it. I'll give him the twelve now. It will stand at Mill Road until he rings it off. After that, Mr Whoever-you-are, get off this line."
  oyelaran-on-the-bridge:
    "Half past eleven, and not a minute over," says Oyelaran. "The coal boats have a tide."
  barn-dark:
    The number twelve is dark, and its gates are chained.
  going-too-fast:
    It goes under the arch at a speed nobody of sixty-one could jump for.
  twelve-went-through:
    The number twelve comes under the arch with all its lamps lit and does not slow down. Harrow watches the paper flags go over the bridge. He takes the long road home, round the head of the river, and comes in at Elm Street with the milk. Ilse has been awake all night.
  bridge-swung:
    Down the river a siren sounds, and the bridge swings away from the bank with nobody on it. Harrow takes the long road home and comes in at Elm Street with the milk. The clock is right to the second. Ilse has been awake all night.
  bells-eleven:
    The bells of St Anne's ring eleven, and the whole city hears them.
  bells-quarter-past:
    St Anne's rings the quarter past. The bridge closes at half past.
  bells-half-past:
    St Anne's rings the half hour.
  rear-gate-chained:
    The rear gate is chained. On the last night only the front doors open.
  shouldered-back:
    Harrow gets two steps in with the clock in his arms. A trombone comes round, somebody laughs, and the case is knocked half over before he can turn his back to the crowd. He retreats with his heart going faster than the clock.
  case-swings:
    Harrow slides the case one strap along. It hangs crooked, swings, and raps a man in a bowler hat. He slides it back before the clock can feel it.
  moss-rings-off:
    "That's hanging true," calls Moss from the back, and he rings the bell twice as if it were a church's. "Elm Street car!"
  crossing-ramp:
    The number twelve groans up on to the ramp.
  crossing-middle:
    In the middle of the river, without anyone asking them to, they all stop singing.
  crossing-far-bank:
    The wheels change their note. That is brick, and it is very level. Behind them a siren sounds for the bridge.
  not-through-that-again:
    Not through that again.
  case-slides:
    Harrow walks the case along the rail, strap by strap, over the hats. It rides as level as a boat in dock. "Mind the clock!" somebody says, and somebody else says it, and it goes ahead of him down the car. At the front he lifts it down.
  clock-home:
    Harrow sets the clock in the space, and it fits.
  midnight-on-elm-street:
    The clock on the mantelpiece strikes twelve. It has a small, plain voice. Ilse does not wake. She turns her head toward the sound, the way she has turned it toward the window for thirty years, and goes on sleeping.

before the game starts
  change the player to Emil Harrow
end before
