## The day runs on two things: who is aboard, and what the bell is doing.
## A passenger who has said yes to the detour is still aboard.

story
  title: The Forty-One
  id: e029-bus-driver-strike
  story-version: 0.1.0
  ifid: 7A1D3C52-90BE-4F16-8E27-5B6C0D4E2941
  states: routine, warned, cleared
  use scoring
    rank "Relief Driver" at 0
    rank "Driver They Remember" at 5
    rank "Forty-One Driver" at 10
  authors:
    Claude
  description: One long wet Saturday on a bus route you have never driven.
  prologue:
    Ellerby, March 1974. The bus strike finished last night, and half the
    regular drivers are still in bed. You belong to the other depot. At ten
    past one Stan in Control put a fare tin in your hands, pointed at a green
    bus and said, "Forty-One. Out to High Moor and back round by the ring
    road. Pick up everybody, put them down where they ring for, and pay in at
    my window when you're done."

    You have never driven the 41. Everybody who rides on it knows that
    already.

define condition not-yet-willing: it is a passenger and it is aboard
define condition off-the-route: the player is in the bus and the story is not cleared
define condition tin-left-behind: not (the player has the fare tin)
define condition kit-is-riding: Kit is aboard or Kit is agreed
define condition cold-aboard: the heater is off
define condition tin-is-short: the fare tin's takings is less than 25 or (the fare tin's takings is less than 30 and Kit is not waiting)

## Anybody who rides the bus. The driver opens the doors and they do the rest.

define trait passenger
  passenger states, reversible: waiting, aboard, agreed, gone

  on every turn while it is waiting and the player is in the bus and the doors is open and the bus is in its location
    change it to aboard
    move it to the bus
    raise the waybill's tickets by 1
    raise the fare tin's takings by 5 when it is not Kit
    phrase gets-on

  on every turn while (it is aboard or it is agreed) and the bell is missed
    phrase grumbles

## Somebody with a stop to get off at. The bell rings when the stop is next.

define trait bound
  data
    stop: entity

  on every turn while (it is aboard or it is agreed) and the bell is quiet and the doors is closed and the bus is in its stop
    change the bell to ringing
    phrase bell-rings

  on every turn while (it is aboard or it is agreed) and the doors is open and the bus is in its stop
    change it to gone
    move it offstage
    change the bell to quiet
    phrase gets-off

## This trait comes last, so that everybody has had their say about a missed
## stop before the bell goes quiet again.

define trait soon-forgotten
  on every turn while the bell is missed
    change the bell to quiet

## The route, in the order the bus takes it.

create the Depot Yard
  a room
  admits: the bus
  north to Gasworks Lane
  east to the Canteen
  west to the Paying-In Office

  Wet cobbles, a diesel smell, and a row of green buses with nobody to
  drive them. The road out is north. The canteen is east and the paying-in
  office is west, both on foot.

create some parked buses
  a thing, plural of parked bus, scenery
  in the Depot Yard

  Nine of them, standing in the wet. The one that matters is yours.

create the Canteen
  a room

  Steam on the windows and yesterday's strike notice still on the wall.
  The yard is back to the west.

create a strike notice aka notice
  a thing, singular, scenery, readable with text "ALL OUT. And underneath, in another hand: all back in Saturday, mind the puddles."
  in the Canteen

  [strong:ALL OUT], it says, and underneath, in another hand, [em:all back
  in Saturday, mind the puddles].

create a tea urn aka urn
  a thing, singular, scenery
  in the Canteen

  Cold. The canteen staff came out as well, and they are not back yet.

create a cheese sandwich aka sandwich
  a thing, singular of cheese sandwiches, edible
  in the Canteen

  White bread, orange cheese, and a corner bitten off by somebody who
  thought better of it.

create the Paying-In Office
  a room

  A narrow room with a brass-barred window. Behind the bars are a radio
  set, a ledger and Stan. The yard is east.

create a brass window aka window, bars
  a thing, singular, scenery
  in the Paying-In Office

  The bars are worn bright at the height of a man's hand.

create a ledger
  a thing, singular, scenery
  in the Paying-In Office

  Every tin that ever came back short is in there, with a name beside it.

create Gasworks Lane
  a room
  admits: the bus
  north to Market Cross

  A long brick wall, with the tops of two gasholders behind it. The stop is
  a pole and a puddle. The road goes north to the market and south to the
  depot.

create some gasholders aka gasholder
  a thing, plural, scenery
  in the Gasworks Lane

  They stand low today. Everybody has the fire on.

create Market Cross
  a room
  admits: the bus
  north to Station Approach
  east to the Arcade

  The market is packing up in the rain round the stump of an old stone
  cross. The road runs north to the station and south to the gasworks.
  There is a covered arcade to the east, for people on foot.

create a stone cross aka stump
  a thing, singular of stone crosses, scenery
  in the Market Cross

  It lost its arms before anybody's grandmother was born.

create the Arcade
  a room

  Glass overhead, most of it whole, and one flower stall already shut for
  the day. Market Cross is west.

create a flower stall aka stall
  a thing, singular, scenery
  in the Arcade

  A green barrow under a sheet. A card says [em:Help yourself to what's
  left, it won't keep].

create a white carnation aka carnation, flower, buttonhole
  a thing, singular
  in the Arcade

  A little bruised at one side, and still very white.

create Station Approach
  a room
  admits: the bus
  north to Infirmary Steps
  east to the Station Buffet

  Taxis, pigeons and a clock that is four minutes slow. The road carries on
  north to the infirmary and south to the market. The station buffet is
  east, on foot.

create a station clock aka clock
  a thing, singular, scenery
  in the Station Approach

  Four minutes slow, and has been since the war. The railway sets its
  trains by it.

create the Station Buffet
  a room

  One long counter with its shutter down, and a row of stools. The way out
  is west.

create a counter shutter aka shutter, counter
  a thing, singular, scenery
  in the Station Buffet

  Down, and padlocked.

create an evening paper aka newspaper, paper
  a thing, singular, readable with text "BUSES BACK TODAY. Below it, smaller: WATER BOARD WARNS OF OLD PIPES."
  in the Station Buffet

  The [em:Ellerby Evening Mail], left on a stool.

create Infirmary Steps
  a room
  admits: the bus
  north to Wharf Road

  Wide stone steps with a handrail down the middle, and a lamp with a red
  cross on it. The road goes north to the wharf and south to the station.

create an infirmary lamp aka lamp
  a thing, singular, scenery
  in the Infirmary Steps

  It is lit day and night.

create Wharf Road
  a room
  admits: the bus
  north to Cooper's Dip
  north is blocked while the player is in the bus: dip-is-flooded
  west to Dray Lane
  west is blocked while off-the-route: not-without-leave

  Warehouses on one side and the canal on the other. The road drops away
  north into Cooper's Dip, where the light is coming off something that is
  not tarmac. A narrow lane goes west between two warehouses. The infirmary
  is back south.

create a canal
  a thing, singular, scenery
  in the Wharf Road

  Brown, flat and exactly where it ought to be, which is more than can be
  said for the water in the Dip.

create Cooper's Dip
  a room

  You stand where the road goes under. Water is boiling up through the
  tarmac at the bottom of the hill, and a red telephone box is standing in
  it to the waist. No bus will get through that. The road goes back up
  south.

create a flood aka water, burst main, main
  a thing, singular, scenery
  in the Cooper's Dip

  Four feet deep at the telephone box, and still coming.

create a telephone box aka phone box, box
  a thing, singular of telephone boxes, scenery
  in the Cooper's Dip

  The receiver has floated off its hook.

create Dray Lane
  a room
  admits: the bus
  north to the Low Arch
  north is blocked while the player is in the bus: arch-is-too-low
  west to Trough Corner

  A cobbled lane with mirrors on the corners, put up for horses and carts.
  A railway arch crosses the way north. The lane bends on west, and Wharf
  Road is east.

create some corner mirrors aka mirrors, mirror
  a thing, plural, scenery
  in the Dray Lane

  You can see the whole length of your bus in them, and how little is left
  over.

create the Low Arch
  a room

  Black brick, dripping. The painted sign says [strong:HEADROOM 9 FT 6 IN],
  and there is green paint along the edge from the last bus that thought it
  knew better. Dray Lane is south.

create a headroom sign aka sign, green paint
  a thing, singular, scenery, readable with text "HEADROOM 9 FT 6 IN"
  in the Low Arch

  Nine feet six inches. The paint on the brick is Corporation green.

create Trough Corner
  a room
  admits: the bus
  north to the Brewery Yard
  north is blocked while the player is in the bus and the Cooperage Cut is doubtful: cut-looks-too-narrow

  A stone horse trough stands where the lane gives up. Between the brewery
  wall and the old cooperage there is a gap to the north, with a tall
  chimney behind it. Dray Lane is back east.

create a Cooperage Cut aka cut, gap
  a thing, singular, scenery
  in the Trough Corner
  states: doubtful, trusted

  on the player examining
    phrase cut-seen-doubtful when the Cooperage Cut is doubtful
    phrase cut-seen-trusted when the Cooperage Cut is trusted

create a horse trough aka trough
  a thing, singular, scenery
  in the Trough Corner

  Full to the brim with rain.

create the Brewery Yard
  a room
  admits: the bus
  north to St Barnabas Green

  Barrels stacked three high, a warm smell of malt, and just room to turn.
  A cart gate stands open to the north, and you can see grass through it.
  The Cut is behind you to the south.

create some barrels
  a thing, plural, scenery
  in the Brewery Yard

  Full ones, by the sound of them.

create St Barnabas Green
  a room
  admits: the bus
  north to Chapel Hill
  east to the Church Porch

  A square of wet grass with a church on the east side of it. The 41 does
  not stop here, and has not since 1945. The road climbs north to Chapel
  Hill. The brewery gate is south.

create a church aka St Barnabas
  a thing, singular of churches, scenery
  in the St Barnabas Green

  Small, square and black with soot. The door is open and there are people
  in hats inside.

create the Church Porch
  a room

  A stone bench, a board of flower rotas, and a great deal of confetti
  that somebody has brought too early. The green is west.

create a confetti
  a thing, singular, scenery
  in the Church Porch

  Still in its box, mostly.

create Chapel Hill
  a room
  admits: the bus
  north to Library Corner

  The top of the hill, and a proper bus stop with a 41 on it. You are back
  on the route. The road goes north to the library, and south down to St
  Barnabas Green.

create Library Corner
  a room
  admits: the bus
  north to the Bowling Green

  A red-brick library with its lights on, and terraced houses going away
  in rows behind it. The road goes north to the bowling green and south to
  Chapel Hill.

create a library
  a thing, singular of libraries, scenery
  in the Library Corner

  Open until four on a Saturday.

create the Bowling Green
  a room
  admits: the bus
  north to High Moor

  A clipped hedge, a pavilion, and men in raincoats looking at the grass.
  The road goes on north up to the moor and back south to the library.

create a pavilion aka hedge
  a thing, singular, scenery
  in the Bowling Green

  Somebody has put the kettle on in there.

create High Moor
  a room
  admits: the bus
  west to the Ring Road
  east to the Tea Hut

  The terminus: a turning circle, a wind, and the whole of Ellerby laid out
  wet below you. The ring road goes off west and takes you home. There is
  a tea hut on the east side, and the bowling green is south.

create a view aka ellerby, city
  a thing, singular, scenery
  in the High Moor

  You can pick out the gasholders, the station, and one long silver shine
  where Cooper's Dip should be.

create the Tea Hut
  a room

  A shed with a hatch, a paraffin stove, and a woman who has seen every
  driver on the 41 for eleven years. A card says [strong:TEA 5p]. The
  turning circle is west.

create a paraffin stove aka stove, hatch, card
  a thing, singular, scenery
  in the Tea Hut

  Tea is five pence. It has been five pence since the money changed.

create the Ring Road
  a room
  admits: the bus
  south to the Depot Yard, one-way

  Two empty lanes and a long hill down. The depot is south, at the bottom.

create a road aka street, tarmac, puddle, puddles
  a thing, singular, scenery
  in the Depot Yard, the Gasworks Lane, the Market Cross, the Station Approach, the Infirmary Steps, the Wharf Road, the Dray Lane, the Chapel Hill, the Library Corner, the Bowling Green, the High Moor and the Ring Road

  Wet, black and shining, with the street lamps already on in it.

## The bus and what is bolted to it.

create a bus aka forty-one, coach
  a vehicle, singular of buses
  in the Depot Yard
  movement: streets
  carries: in
  drive: player
  commands: compass

  A green single-decker with 41 on the front. There are folding doors
  beside the cab, a heater, a bell, and a little brass plate over the
  windscreen. The seats are a front seat, a heater seat, a side seat and a
  back seat.

  on the player exiting while the doors is not open
    refuse doors-are-shut

create a dashboard aka dash, cab
  a supporter, singular, scenery
  in the bus

  A wheel the size of a cartwheel, a lever for the doors, a switch for the
  heater, and a bell by your ear. A little brass plate is screwed up over
  the windscreen.

create some rows of seats aka seats, rows
  a supporter, plural of row of seats, scenery
  in the bus

  Green leather, going brown at the edges. There is a front seat, a heater
  seat over the grille, a side seat by the doors and a long back seat.

create some doors aka door, folding doors
  a thing, plural, scenery, openable, starts open
  on the dashboard

  They fold, with a sigh. You work them from the cab.

create a brass plate aka plate, height plate
  a thing, singular, scenery, readable with text "HEIGHT 9 FT 11 IN. WIDTH 8 FT 2 IN."
  on the dashboard

  [strong:HEIGHT 9 FT 11 IN. WIDTH 8 FT 2 IN.]

create a heater
  a thing, singular, scenery, switchable, starts off
  on the dashboard

  A grille under one of the seats, with a switch in the cab.

create a front seat
  a thing, singular, scenery, seat
  on the rows of seats
  states, reversible: empty, kept, taken

  The one behind the driver, on the near side. The leather has taken the
  shape of one person.

create a heater seat
  a thing, singular, scenery, seat
  on the rows of seats

  Three rows back, over the grille.

  phrase sits-there:
    "That is my seat, young man," says Mrs Abara. Colin comes back to the
    front.

create a side seat
  a thing, singular, scenery, seat
  on the rows of seats

  It faces the doors, and nobody has to climb to get to it.

  phrase sits-there:
    "That's for folk who are poorly," says somebody. Colin does not look
    poorly, only green. He comes back to the front.

create a back seat
  a thing, singular, scenery, seat
  on the rows of seats
  score seat-put-right worth 1

  Five places wide. There are initials in the leather going back to 1951.

  phrase sits-there:
    "Sorry. Is it somebody's?" Colin goes scarlet and takes himself off to
    the back seat, beside Kit. Mr Ollerton lowers himself into the front
    seat, and the whole bus breathes out.

  after the player seating
    change the front seat to kept
    award seat-put-right

create the radio aka set, handset, radio set, stan, control
  a person
  pronouns he
  in the bus
  mood calm
  interrupts Mrs Abara:
    phrase radio-cuts-in

  A grey box with a handset on a curly wire. Stan is at the other end of
  it.

  on every turn while routine and the bus is in Wharf Road
    change the story to warned

  goal report-the-main, critical
    active when the bus is in Wharf Road
    say stan-main-burst to the player

  on the player talking
    phrase stan-go-ahead

  score everybody-agreed worth 2

create a fare tin aka tin
  a container, singular
  in the bus
  counter takings

  on the player examining
    phrase tin-count with pence = the fare tin's takings

create a waybill
  a thing, singular, readable
  in the bus
  counter tickets
  states: running, settled

  on the player examining
    phrase waybill-count with sold = the waybill's tickets

  on the player reading
    phrase waybill-count with sold = the waybill's tickets

create a route card aka card
  a thing, singular, readable with text "41. Fare 5p, any distance. A driver will not leave the route without leave from Control, and Control will not give it until every passenger aboard has been asked and has agreed."
  in the bus

  [strong:41.] Depot, Gasworks Lane, Market Cross, Station, Infirmary,
  Wharf Road, Cooper's Dip, Chapel Hill, Library, Bowling Green, High Moor.
  Return by ring road. Fare 5p, any distance.{br}
  [em:A driver will not leave the route without leave from Control, and
  Control will not give it until every passenger aboard has been asked and
  has agreed.]

create a tartan flask aka flask
  a thing, singular
  in the bus

  Left by the last relief driver. There is a mouthful of something in it
  that used to be soup.

create an odd glove aka glove
  a thing, singular
  in the bus

  A child's left glove, red, that has been riding round since Christmas.

## The people.

create Stan
  a person
  pronouns he
  in the Paying-In Office

  Fifty-odd, cardigan, pencil behind each ear. He has a radio handset in
  one hand and a mug in the other.

  on the player talking
    phrase stan-nods

create Mr Ollerton aka ollerton, old man
  a person, passenger, bound with stop the Bowling Green
  pronouns he
  in the Gasworks Lane
  mood calm

  Seventy if he is a day, in a Corporation greatcoat with the badges taken
  off.

  on the player talking while the front seat is taken
    refuse ollerton-says-nothing

  on the player talking while the front seat is not taken
    phrase ollerton-nods

  phrase gets-on:
    Mr Ollerton hauls himself up the step, drops five pence in the tin and
    looks you over. "New," he says, and goes to the front seat.

  phrase gets-off:
    "This is me," says Mr Ollerton, and goes down the steps backwards, as
    if they were a ladder. He lifts his stick to you from the hedge.

  phrase grumbles:
    "Thirty years," says Mr Ollerton, "and I never ran past a bell."

  on every turn while (Mr Ollerton is aboard or Mr Ollerton is agreed) and the front seat is empty
    change the front seat to kept

  on every turn while Mr Ollerton is gone, once
    award ollerton-home
  score ollerton-home worth 1

create Mrs Abara aka abara
  a person, passenger
  pronouns she
  in the Market Cross
  mood calm

  carries the knitting bag

  A broad woman in a good blue coat, with a knitting bag.

  phrase detail while cold-aboard:
    She has her gloves on, and her hands under her arms.

  phrase detail while the heater is on:
    She has taken her gloves off and got her knitting out.

  phrase gets-on:
    Mrs Abara pays her five pence and sits down over the heater. She holds
    one hand to the grille and takes it away again.

  phrase grumbles:
    "Somebody rang, driver," says Mrs Abara, without looking up.

  goal remember-the-dip, low
    active when the bus is in Wharf Road
    say to the player:
      phrase abara-dip-again when Mrs Abara is interrupted
      phrase abara-dip

create a knitting bag aka knitting, wool, needles
  a thing, singular

  Something long and yellow. It has been getting longer since November.

create Kit
  a person, passenger
  pronouns he
  in the Market Cross
  mood nervous

  Fourteen or so, with wet hair and a school blazer a size too small.

  on the player talking
    phrase kit-nods

  phrase gets-on, stopping:
    A boy gets on behind the others. You have run off his ticket before he
    starts patting his pockets. "I'm Kit," he says, as if that would do,
    and he is away down to the back seat.
  or
    Kit gets back on, without looking at you, and goes to the back seat. You
    run him off another ticket.

  score kit-paid-up worth 1

  phrase grumbles:
    "Mister! They rang!" shouts Kit from the back.

create Mrs Tranter aka tranter
  a person, passenger, bound with stop the Infirmary Steps
  pronouns she
  in the Market Cross
  mood calm

  carries the basket

  A small woman with a large basket covered in a tea towel.

  on the player talking
    phrase tranter-nods

  phrase gets-on:
    Mrs Tranter gets her basket up the step and then herself. "Infirmary,
    love," she says, and pays. "Visiting's at two."

  phrase gets-off:
    "Ta, love," says Mrs Tranter, and carries her basket off up the
    infirmary steps.

  phrase grumbles:
    "That was my stop!" says Mrs Tranter. "You'll have to turn round, love."

  on every turn while Mrs Tranter is gone, once
    award tranter-home
  score tranter-home worth 1

create a basket aka tea towel
  a thing, singular

  The tea towel has [em:A Present from Whitby] on it. Under it there is a
  strong smell of pork pie.

create Colin aka groom, bridegroom, young man
  a person, passenger, newcomer
  pronouns he
  in the Station Approach
  mood anxious

  About twenty-five, in a hired grey suit with the trousers let down. He
  keeps looking at his watch and then not believing it.

  on the player talking
    phrase colin-nods

  phrase gets-on:
    A young man in a hired suit jumps on, pays, and sits down in the front
    seat, right behind you.

  phrase grumbles:
    "Was that a stop?" says the young man in the suit. "Is it far?"

  on every turn while Colin is aboard and the front seat is kept, once
    change the front seat to taken
    phrase bus-goes-quiet

  goal ask-the-way, high
    active when Colin is aboard
    say colin-asks to the player
    wait for the story is warned
    say colin-frets to the player

  goal get-married, critical
    active when the bus is in St Barnabas Green and the doors is open
    get off the bus
    act colin-goes-in
    move to the Church Porch

  on every turn while Colin is in the Church Porch, once
    change Colin to gone
    award got-him-there
  score got-him-there worth 2

create Miss Dunmore aka dunmore, nurse
  a person, passenger, bound with stop the Library Corner
  pronouns she
  in the Infirmary Steps
  mood calm

  A nurse's cape, flat shoes, and eyes that have been open since yesterday.

  on the player talking
    phrase dunmore-nods

  phrase gets-on:
    A nurse gets on, pays, and lets herself down on the side seat. "Miss
    Dunmore," she says. "Library Corner. If I'm asleep, shout."

  phrase gets-off:
    "Bed," says Miss Dunmore, to nobody, and gets down.

  phrase grumbles:
    Miss Dunmore opens one eye. "Bell," she says.

  on every turn while Miss Dunmore is gone, once
    award dunmore-home
  score dunmore-home worth 1

create Frankie
  a person
  playable
  starts in the Depot Yard
  carries the five-pence piece

  You, in a relief driver's jacket that was made for somebody longer.

  on going while Frankie is in the bus and the doors is open
    refuse doors-are-open

  after going while Frankie is in the bus
    change the bell to missed when the bell is ringing

create a five-pence piece aka coin, five pence, money
  a thing, singular

  Your own. It is meant for a cup of tea at High Moor.

  on the player taking while the five-pence piece is in the fare tin
    refuse corporation-money

  after the player inserting the fare tin
    raise the fare tin's takings by 5
    phrase coin-goes-in

create a bell
  a thing, singular, scenery, soon-forgotten
  on the dashboard
  states, reversible: quiet, ringing, missed

  A red push on every other pole, and a bell by your ear.

## What people will talk about. Asking and telling are the same thing here.

define topics for the radio
  about "detour", "diversion", "leave", "permission", "going round", "leaving the route" while routine:
    refuse stan-what-detour
  about "detour", "diversion", "leave", "permission", "going round", "leaving the route" while cleared:
    refuse stan-has-said
  about "detour", "diversion", "leave", "permission", "going round", "leaving the route" while not cleared:
    each not-yet-willing
      phrase stan-names-one with who = the match
    phrase stan-gives-leave when no not-yet-willing
    award everybody-agreed when no not-yet-willing
    change the story to cleared when no not-yet-willing
  about "wedding", "colin", "groom":
    phrase stan-on-weddings
  about "way round", "way", "old route", "dray lane", "cut":
    phrase stan-on-the-way
  about "strike", "fares", "tin", "waybill":
    phrase stan-on-fares

define topics for Mr Ollerton
  about "detour", "diversion", "going round", "leaving the route" while the front seat is taken:
    refuse ollerton-says-nothing
  about "detour", "diversion", "going round", "leaving the route" while routine:
    refuse what-detour
  about "detour", "diversion", "going round", "leaving the route" while not routine:
    phrase ollerton-agrees
    change Mr Ollerton to agreed
  about "way round", "way", "old route", "war", "dray lane", "cut", "cooperage", "short cut", "arch" while the front seat is taken:
    refuse ollerton-says-nothing
  about "way round", "way", "old route", "war", "dray lane", "cut", "cooperage", "short cut", "arch" while the front seat is not taken:
    phrase ollerton-tells-the-way
    change the Cooperage Cut to trusted
  about "seat", "seats", "front seat", "rules" while the front seat is taken:
    refuse ollerton-says-nothing
  about "seat", "seats", "front seat", "rules" while the front seat is not taken:
    phrase ollerton-on-seats
  about "wedding", "colin", "groom" while the front seat is taken:
    refuse ollerton-says-nothing
  about "wedding", "colin", "groom" while the front seat is not taken:
    phrase ollerton-on-weddings
  about "strike", "job", "route" while the front seat is taken:
    refuse ollerton-says-nothing
  about "strike", "job", "route" while the front seat is not taken:
    phrase ollerton-on-the-job

define topics for Mrs Abara
  about "detour", "diversion", "going round", "leaving the route" while routine:
    refuse what-detour
  about "detour", "diversion", "going round", "leaving the route" while cold-aboard:
    refuse abara-too-cold
  about "detour", "diversion", "going round", "leaving the route" while not cold-aboard:
    phrase abara-agrees
    change Mrs Abara to agreed
  about "seat", "seats", "front seat", "rules", "who sits where", "unwritten rules", "mr ollerton":
    phrase abara-on-seats
  about "heater", "cold", "warm", "room":
    phrase abara-on-cold when cold-aboard
    phrase abara-on-warm when not cold-aboard
  about "kit", "boy", "fare", "fares":
    phrase abara-on-kit
  about "wedding", "colin", "groom":
    phrase abara-on-weddings
  about "emmanuel", "husband", "her husband", "conductor", "dip", "hill" while cold-aboard:
    refuse abara-too-cold
  about "emmanuel", "husband", "her husband", "conductor", "dip", "hill" while not cold-aboard:
    phrase abara-no-more when the-conductor is concluded
    phrase abara-later when the-conductor is not concluded

define greetings for Mrs Abara
  first time:
    phrase abara-hello

define conversation the-conductor for Mrs Abara
  about "emmanuel", "husband", "her husband", "conductor", "dip", "hill"
  beat, when the heater is on:
    phrase abara-one
  beat, when the heater is on and the bus is not in the Market Cross:
    phrase abara-two
  beat, when cleared:
    phrase abara-three
  conclusion:
    phrase abara-four

define topics for Kit
  about "detour", "diversion", "going round", "leaving the route" while routine:
    refuse what-detour
  about "detour", "diversion", "going round", "leaving the route" while not routine:
    phrase kit-goes-with-her when Mrs Abara is not agreed
    phrase kit-agrees when Mrs Abara is agreed
    change Kit to agreed when Mrs Abara is agreed
  about "school", "blazer", "home":
    phrase kit-on-home
  about "wedding", "colin", "groom":
    phrase kit-on-weddings
  about "fare", "his fare", "ticket", "money", "lie", "purse":
    phrase kit-has-paid when the-fare is concluded
    phrase kit-in-a-minute when the-fare is not concluded

define conversation the-fare for Kit
  about "fare", "his fare", "ticket", "money", "lie", "purse"
  beat:
    phrase kit-lies
    then asks put-off
  beat, when kit-is-riding:
    phrase kit-shuffles
  conclusion:
    phrase kit-pays
    raise the fare tin's takings by 5
    award kit-paid-up

define exchange put-off for Kit
  answer "yes", "yeah", "off", "get off":
    phrase kit-put-off
    change the doors to closed
    change Kit to waiting
    move Kit to the bus's location
    lower the waybill's tickets by 1
  answer "no", "stay", "you can stay", "of course not":
    phrase kit-let-be

define topics for Mrs Tranter
  about "detour", "diversion", "going round", "leaving the route" while routine:
    refuse what-detour
  about "detour", "diversion", "going round", "leaving the route" while not routine:
    phrase tranter-refuses
  about "basket", "infirmary", "visiting", "stop":
    phrase tranter-on-basket
  about "seat", "seats", "rules", "front seat":
    phrase tranter-on-seats

define topics for Colin
  about "detour", "diversion", "going round", "leaving the route" while routine:
    refuse what-detour
  about "detour", "diversion", "going round", "leaving the route" while not routine:
    phrase colin-agrees
    change Colin to agreed
  about "wedding", "bride", "church", "st barnabas", "groom":
    phrase colin-on-the-wedding
  about "seat", "front seat", "seats":
    phrase colin-on-the-seat when the front seat is taken
    phrase colin-on-the-back-seat when the front seat is not taken

define topics for Miss Dunmore
  about "detour", "diversion", "going round", "leaving the route" while routine:
    refuse what-detour
  about "detour", "diversion", "going round", "leaving the route" while not routine:
    phrase dunmore-refuses when not wedding was discussed
    phrase dunmore-agrees when wedding was discussed
    change Miss Dunmore to agreed when wedding was discussed
  about "wedding", "colin", "groom", "bridegroom" while Colin is waiting:
    refuse dunmore-what-wedding
  about "wedding", "colin", "groom", "bridegroom" while Colin is not waiting:
    phrase dunmore-on-the-wedding
  about "seat", "side seat", "seats", "rules":
    phrase dunmore-on-seats
  about "infirmary", "work", "night", "bed":
    phrase dunmore-on-nights

define topics for Stan
  about "fares", "tin", "waybill", "fare":
    phrase stan-on-fares
  about "strike":
    phrase stan-on-the-strike
  about "wedding", "colin":
    phrase stan-on-weddings
  about "detour", "water main", "main":
    phrase stan-in-person

## How they say it.

define manner for Mrs Abara
  when the heater is on:
    beat "Her needles go faster."
    beat "She finds the end of her wool."

define manner for the radio
  when warned:
    beat "The set crackles."
    beat "Somebody is shouting in the room behind him."
  when cleared:
    voice friendly

define initiative for Colin
  on silence, when Colin is aboard or Colin is agreed:
    phrase colin-fidgets

define phrase colin-fidgets, stopping
  "What time do you make it?" says Colin.
or
  Colin looks at his watch, and holds it to his ear.
or
  "She'll think I'm not coming," says Colin.

## Tea, and paying in.

define action buying-tea while the player is in the Tea Hut
  grammar
    buy or order or get tea
    buy or order or get cup of tea
    buy or order or get a cup of tea

  on the player buying-tea while not the player has the five-pence piece
    refuse no-tea-money

  on the player buying-tea while the player has the five-pence piece
    remove the five-pence piece
    move the mug of tea to the player
    phrase tea-is-served

create a mug of tea aka tea, mug
  a thing, singular of mugs of tea, drinkable

  Strong enough to stand a spoon in.

define action paying-in
  grammar
    pay in
    pay in the tin
    sign off
  score tin-agrees worth 1

  on the player paying-in while the player is not in the Paying-In Office
    refuse not-at-the-window

  on the player paying-in while tin-left-behind
    refuse no-tin

  on the player paying-in while Mrs Tranter is not gone
    refuse still-to-do-tranter

  on the player paying-in while Colin is not gone
    refuse still-to-do-colin

  on the player paying-in while Miss Dunmore is not gone
    refuse still-to-do-dunmore

  on the player paying-in while Mr Ollerton is not gone
    refuse still-to-do-ollerton

  on the player paying-in while the bus is not in the Depot Yard
    refuse where-is-the-bus

  on the player paying-in while tin-is-short
    refuse five-pence-short

  on the player paying-in while not tin-is-short
    award tin-agrees
    change the waybill to settled
    win shift-over

extend action exiting
  grammar
    out
    go out

extend action talking
  grammar
    call the target
    radio the target

## Telling somebody where to sit.

define trait seat
  on the player seating while the front seat is not taken
    refuse nobody-moves

  on the player seating while the front seat is taken
    phrase sits-there

define trait newcomer

define action seating
  grammar
    fill the place with the rider
    tell the rider to sit in or on the place
    ask the rider to sit in or on the place
    seat the rider in or on the place
  the rider must be reachable
  the place must be reachable
  default responses
    no answer:
      phrase nobody-moves

  on the player seating while the rider is not a newcomer
    refuse nobody-moves

define phrases en-US
  gets-on:
    Somebody gets on.
  gets-off:
    Somebody gets off.
  grumbles:
    Somebody grumbles.
  bell-rings:
    Ding-ding. The bell goes as you pull away: somebody wants this stop.
  doors-are-open:
    You cannot drive with the doors open. Somebody would fall out.
  doors-are-shut:
    The doors are shut. Open them first.
  dip-is-flooded:
    You get as far as the brow of the hill and stop. Cooper's Dip is full
    of water. You back up to the wharf.
  not-without-leave:
    That is Dray Lane, and it is not on the route. A driver who takes a
    bus down there without leave from Control is a driver looking for work.
  arch-is-too-low:
    Every head in the bus ducks. You stop with the roof a hand's breadth
    from the brick. The sign says nine feet six, and the plate over your
    windscreen says nine feet eleven. You back out, slowly, into Dray Lane.
  cut-looks-too-narrow:
    You line her up on the gap and look at the walls, and then at the
    mirrors. It does not look wide enough for a bus. You will not try it on
    a guess.
  cut-seen-doubtful:
    Two brick walls, not quite straight. You would not swear there is room
    for a bus.
  cut-seen-trusted:
    Eight feet nine, wall to wall, and the 41 used to do it every day.
  radio-cuts-in:
    The radio barks, and Mrs Abara stops with her mouth open.
  stan-main-burst:
    "Control to Forty-One. There's a main gone in Cooper's Dip and the
    road's under four foot of water. You'll want a detour, and you know the
    rule: ask everybody aboard about it, and when they've all said yes, ask
    me. Over."
  abara-dip:
    "My husband hated this hill," says Mrs Abara.
  abara-dip-again:
    "I was saying," says Mrs Abara. "My husband hated that hill. He was a
    conductor on this bus. Ask me about Emmanuel some time."
  tin-count:
    A dented tin with a slot and a hinged lid. You make it {number:pence} pence.
  waybill-count:
    Tickets sold today: {number:sold}, at five pence each. The tin ought to agree.
  coin-goes-in:
    You drop your own five pence in with the Corporation's.
  bus-goes-quiet:
    Nobody says a word. Knitting needles stop. The whole bus is looking at
    the front seat, and then out of the window.
  colin-asks:
    "This does go to St Barnabas, doesn't it?" says the young man behind
    you. "Only I'm Colin, and I'm getting married there at three."
  colin-frets:
    "What did he say?" says Colin. "Under water? What do you mean, under
    water?"
  colin-goes-in:
    He crosses the grass at a run, comes back, shakes your hand, and runs
    again. The church door swallows him. A moment later the organ starts.
  sits-there:
    He is sitting there now. That is the trouble.
  corporation-money:
    It is the Corporation's five pence now.
  stan-go-ahead:
    You press the switch on the handset. "Go ahead, Forty-One," says Stan.
    "Ask me what you want to ask me. Over."
  stan-what-detour:
    "What detour? You're on the route, Forty-One. Stay on it. Over."
  stan-has-said:
    "You've got your leave, Forty-One. Use it. Over."
  stan-names-one:
    "What does {the who} say? You've not had a yes there. Over."
  stan-gives-leave:
    There is a pause, and the sound of a drawer. "Everybody? Well, I never
    got that lot to agree what day it was. Right. Forty-One has leave to
    turn off at Dray Lane, one forty-eight, signed for. Don't scratch it.
    Over."
  stan-on-weddings:
    "A wedding? On the Forty-One?" says Stan. "Then get him there, and I
    never heard you say it."
  stan-on-the-way:
    "I've never driven it," says Stan. "I've only got the map. Ask
    Ollerton, he'll be sat right behind you."
  stan-on-fares:
    "Five pence a ticket," says Stan, "and the tin says what the waybill
    says. Three weeks on strike and they're counting every penny upstairs."
  stan-on-the-strike:
    "We got two pounds and a clock in the canteen," says Stan. "Ask me in a
    month if it goes."
  stan-in-person:
    "I said it all over the air," says Stan. "I don't charge for repeats."
  what-detour:
    "What detour?" You are on the route, and nobody has said otherwise.
  ollerton-says-nothing:
    Mr Ollerton looks at the front seat, and at Colin in it, and then at a
    point above your head. He says nothing at all.
  ollerton-agrees:
    "I'll go," says Mr Ollerton. "It's you wants to know where you're
    going. Do you? There's an old way round, if anybody asked me about it."
  ollerton-tells-the-way:
    "Forty-one, forty-two, this road was shut with a bomb in it," says Mr
    Ollerton, "and we went round. Down Dray Lane. Not under the arch, she's
    too tall for the arch. On to the horse trough and north through the
    Cooperage Cut. Eight foot nine, that is, and she's eight foot two. Put
    the chimney in the middle of your windscreen and don't look at the
    walls. It brings you out at St Barnabas."
  ollerton-on-seats:
    "I've no idea what you mean," says Mr Ollerton, with one hand flat on
    the leather. "It's a public vehicle."
  ollerton-on-weddings:
    "I was late for mine," says Mr Ollerton. "Drove myself. Took the
    Forty-One."
  ollerton-on-the-job:
    "Thirty years on this route," says Mr Ollerton. "They took the badges
    back. They let me keep the coat."
  abara-too-cold:
    "Driver, I cannot feel my feet," says Mrs Abara. "When I can feel my
    feet I will think about where they are going."
  abara-agrees:
    "I am warm, I have my wool, and I have nowhere to be until dark," says
    Mrs Abara. "Go round by the moon if you like. Yes."
  abara-on-seats:
    "Nobody has told you? They should put it on a card," says Mrs Abara.
    "The front is Mr Ollerton's. This one over the heater is mine. The side
    seat is for anybody poorly, or tired to death. The back is for the
    young. Nobody will ever say it to a person's face. The driver has to."
  abara-on-cold:
    "My room has a meter, and the meter has a mouth," says Mrs Abara. "So I
    ride the bus. But this heater is off, driver. The switch is by you."
  abara-on-warm:
    "Now it is a bus," says Mrs Abara. "Thank you."
  abara-on-kit:
    "That boy has not lost his fare. He has not got one," says Mrs Abara
    quietly. "Shout at him and you will hear a story. Ask him kindly, and
    ask him twice."
  abara-on-weddings:
    "He has odd socks on," says Mrs Abara. "I have not told him."
  abara-one:
    "Emmanuel was the first Nigerian conductor in this garage," says Mrs
    Abara. "Nineteen fifty-eight. On his first day a woman would not take a
    ticket from his hand. On his last day that same woman cried."
  abara-two:
    "He could tell you every person on this bus by their cough," she says.
    "He proposed to me at Cooper's Dip. The bus had stalled. He said he had
    arranged it, but the driver told me no, it was the plugs."
  abara-three:
    "He died two winters ago," says Mrs Abara. "So I am not only keeping
    warm, you understand. I like to hear the bell."
  abara-four:
    "That is all of it," says Mrs Abara, and turns her knitting round and
    starts another row.
  abara-no-more:
    "I have told you about Emmanuel," says Mrs Abara. "Drive nicely. He is
    listening."
  abara-later:
    "It is a long story and a long route," says Mrs Abara. "I tell it as we
    go."
  kit-goes-with-her:
    Kit looks down the bus at Mrs Abara. "Whatever she says," says Kit.
  kit-agrees:
    "If she's all right with it, I am," says Kit. "Is there a bridge?"
  kit-on-home:
    "Behind the depot," says Kit. "I just ride round till my mum's off
    work."
  kit-on-weddings:
    "He looks like he's going to be sick," says Kit, with interest.
  kit-lies:
    "I had it," says Kit. "I had it in my hand. I've lost it, mister. It
    went down the drain." He has gone red to the ears. "Are you putting me
    off, then?"
  kit-put-off:
    You open the doors. Kit pulls his collar up and gets down into the wet
    without a word, and you tear up his ticket and shut the doors again.
    Nobody on the bus looks at you.
  kit-let-be:
    "No?" says Kit. He sits very still. It seems to be worse than being
    shouted at.
  kit-shuffles:
    "I never lost it," says Kit to his shoes. "It's my dinner money. I was
    saving it." He does not get it out, but he does not put it away either.
  kit-pays:
    Kit comes all the way down the bus and drops five pence in the tin, so
    that everybody can hear it. "There," he says. Mrs Abara counts her
    stitches and smiles.
  kit-has-paid:
    "I paid," says Kit. "You heard it go in."
  kit-in-a-minute:
    Kit shrugs, and does not answer. He has half an ear on what everybody
    else is saying. Try him again in a minute, unless it is you who owes him
    an answer.
  kit-nods:
    "All right," says Kit. He covers his hand with his other hand.
  ollerton-nods:
    Mr Ollerton nods. He is a man who waits to be asked about something.
  tranter-nods:
    "Don't mind me, love," says Mrs Tranter. "You watch the road."
  colin-nods:
    "Is it far?" says Colin. "Sorry. I keep asking."
  dunmore-nods:
    Miss Dunmore lifts one finger off her lap and puts it down again.
  stan-nods:
    "Forty-One," says Stan. "Still in one piece. If your tin's ready, pay
    in."
  abara-hello:
    "You are new," says Mrs Abara. "Good afternoon. Somebody will have to
    tell you who sits where."
  tranter-refuses:
    "I'm not going round anywhere, love," says Mrs Tranter. "I want the
    infirmary, and it's back there."
  tranter-on-basket:
    "Our Denis has had his tonsils out," says Mrs Tranter. "He wants a pork
    pie, and he's not having one."
  tranter-on-seats:
    "Oh, I just perch," says Mrs Tranter. "Ask Mrs Abara. She knows who
    sits where."
  colin-agrees:
    "Does it go anywhere near St Barnabas?" says Colin. "Then yes. Yes!"
  colin-on-the-wedding:
    "St Barnabas, three o'clock," says Colin. "Her name's Maureen. I got
    off the train and I got on the first bus that was moving."
  colin-on-the-seat:
    "Is something the matter?" says Colin. "They're all looking at me. Am I
    sitting on something? You can tell me to sit somewhere else."
  colin-on-the-back-seat:
    "It's nice back here," says Colin. "You can see everybody."
  dunmore-refuses:
    "No," says Miss Dunmore, with her eyes shut. "Eleven hours. I want my
    bed, and I want it by the shortest road there is. Give me one good
    reason."
  dunmore-agrees:
    "Oh, go on, then," says Miss Dunmore. "I've seen people get to all sorts
    of things too late this week. Let's have one that isn't."
  dunmore-on-the-wedding:
    You tell her about Colin. Miss Dunmore opens both eyes and looks down
    the bus at the suit. "Today? Him?" she says. "Why did nobody say so?"
  dunmore-what-wedding:
    "What wedding?" says Miss Dunmore. It is a fair question. There is
    nobody getting married on this bus.
  dunmore-on-seats:
    "They leave this one for me," says Miss Dunmore. "Nobody ever said so."
  dunmore-on-nights:
    "Children's ward," says Miss Dunmore. "Eleven hours. Nobody died."
  no-tea-money:
    Tea is five pence, and you have not got five pence.
  tea-is-served:
    You put your five pence on the hatch. "Forty-One, is it?" says the woman
    in the hut. "They'll be running you ragged." She gives you a mug of tea.
  not-at-the-window:
    You pay in at Stan's window, in the paying-in office at the depot.
  no-tin:
    "Where's the tin?" says Stan. "I can't count what I can't see." It will
    be on the bus.
  still-to-do-tranter:
    "There's a Mrs Tranter still wants the infirmary," says Stan. "You're not
    done." She gets on at Market Cross and off at Infirmary Steps.
  still-to-do-colin:
    "There's a lad in a suit not got to his wedding," says Stan. "I've had
    the station on about him, and the vicar. St Barnabas Green. You're not
    done."
  still-to-do-dunmore:
    "There's a nurse wants Library Corner," says Stan. "Off nights at the
    infirmary. You're not done."
  still-to-do-ollerton:
    "Ollerton's not been put down at the bowling green," says Stan. "I'll
    never hear the end of it. You're not done."
  where-is-the-bus:
    Stan looks past you at the yard. "You've come back without something,"
    he says. "It's green, and it's thirty foot long."
  five-pence-short:
    Stan counts it twice. "You're five pence short," he says. "One ticket.
    Somebody rode for nothing. Get it out of them, or put it in yourself,
    but I can't sign for what's not there."
  shift-over:
    Stan counts the tin, and looks at the waybill, and counts the tin again.
    "Well, I'll go to the foot of our stairs," he says. "It's right." He
    takes a pencil from behind his ear and signs you off. "Vicar rang. He
    said I do at four minutes past three, and there's cake put by for the
    driver."{br}{br}
    Mrs Abara is waiting at the door in her good blue coat. "The canteen
    will have a fire," she says. "I will show you where to sit."
  nobody-moves:
    They are quite happy where they are.

before the game starts
  change the player to Frankie
