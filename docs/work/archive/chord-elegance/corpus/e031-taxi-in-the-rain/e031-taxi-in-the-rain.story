story
  title: Any More Fares
  id: e031-taxi-in-the-rain
  story-version: 1.0.0
  ifid: 7C1E0B52-93AD-4D6F-8A17-3E0C5B9F3131
  states: green-fare, professor-fare, cello-fare, quiet, baited, straight, foiled
  authors:
    The Night Rank
  description: A taxi, a wet night, and three things left on the back seat.
  prologue:
    Skerrymouth, October 1963. It has rained for nine days, and the
    town has stopped mentioning it.

    You drive cab thirty-one on the night shift. People get in, people
    get out, and what they leave behind goes to Lost Property on Friday.
    You never look. That is the whole of the job: you drive, and you
    never look.

    At eleven o'clock a woman in a green coat walks past four empty
    benches and gets into the back of your cab.

  on every turn
    raise minute by 1
    raise hour by 1 when minute is 60
    set minute to 0 when minute is 60
    set hour to 1 when hour is 13
  end on

  on every turn while collection-time
    change the story to baited when swapped
    change the story to straight when not swapped
    phrase wilf-leaves-cab when Wilf is in the cab and the player is in the cab
    phrase wilf-collects when the player is in the Band Room
    phrase wilf-passes when the player is in the Stage Door
    move Wilf offstage
    move the taped case offstage when baited
    move the light case offstage when straight
  end on

  on every turn while Constable Pugh's patience is 3
    move the cab to the Station Rank
    set Constable Pugh's patience to 0
    phrase pugh-moves-on
  end on

  on every turn while half-past-one
    change the story to foiled when in-place and baited and Constable Pugh is convinced
    win no-more-fares when foiled
    win wet-money when in-place and baited
    lose getaway-driver when in-place and straight
    lose another-cab when not in-place
  end on

define counter hour starts 11

define counter minute

define condition collection-time: hour is 1 and minute is 20

define condition half-past-one: hour is 1 and minute is 30

define condition green-aboard: the woman in green is in the cab and the player is in the cab

define condition green-paid-up: green-aboard and the cab is in the Esplanade and Exchange Street's rounds is at least 2

define condition professor-aboard: Professor Lindqvist is in the cab and the player is in the cab

define condition in-place: the player is in the cab and the cab is in Exchange Street

define condition wrong-case: not swapped

define condition swapped: the taped case is in the trolley and the luggage label is in the taped case

define condition clue-laid-out: it is a clue and it is in the trestle table

define condition whole-story: the stopwatch is in the trestle table and the survey is in the trestle table and the matchbook is in the trestle table

define condition fare-waiting: green-fare or professor-fare or cello-fare

define browser classes
  radio
  dashboard
  pencil
end classes

## Streets are where the cab goes, and where it rains.

define trait street
  on every turn while the player is in it and one chance in 5
    phrase rain-line
  end on

  on every turn while the player is in it and the cab is rolling
    phrase professor-knows when professor-aboard and Professor Lindqvist remembers it
    phrase professor-does-not when professor-aboard and not Professor Lindqvist remembers it
    change the cab to standing
  end on
end trait

## Something a fare left behind, and which means something.

define trait clue
end trait

## Things you would be a fool to hand over tonight.

define trait kept
  on the player giving
    refuse hold-on-to-it
  end on
end trait

## A fare says where, and means it.

define trait fare
  data
    destination: entity
    leaves: entity

  on the player setting-down
    refuse when it is not in the cab: not-riding
    it must be in its destination: not-here
    move its leaves to the back seat
    phrase sets-down
  end on
end trait

define action setting-down
  grammar
    let out the passenger
    let the passenger out
    set down the passenger
    drop off the passenger
    drop the passenger off
  the passenger must be reachable
  otherwise refuse not-getting-out

extend action putting
  grammar
    tie the item to the supporter
    tie the item onto the supporter
    lay the item on the supporter

override message going-vehicle-cannot-go
  Not in a cab. If there is a door that way, you will have to get out and
  walk through it.
end override

override message going-too-dark
  It is black in there, and it smells of old ice. You stop where you are
  and wish for the torch out of the cab.
end override

override message asking-too-far
  Not through the glass. The windows on thirty-one have been stuck shut
  since the spring.
end override

override message telling-too-far
  Not through the glass. The windows on thirty-one have been stuck shut
  since the spring.
end override

override message talking-too-far
  Not through the glass. The windows on thirty-one have been stuck shut
  since the spring.
end override

## The Centre

create the Centre
  a region
  admits: the cab

create the Station Rank aka rank
  a room, street
  in the Centre
  north to Exchange Street
  north is blocked while not the player is in the cab: too-wet
  east to the Tram Bridge
  east is blocked while not the player is in the cab: too-wet
  south to the Station Concourse
  west to the Cabmen's Shelter

  Six painted bays outside the station, and rain coming off the canopy
  in a sheet. The Cabmen's Shelter glows to the west, the station doors
  are south, and the road goes north to the bank and east to the bridge.

create the canopy aka bays, sheet
  a thing, singular of canopies, scenery
  in the Station Rank

  Iron and glass, and most of the glass has gone. It keeps the rain off
  in stripes.

create the Station Concourse aka station
  a room
  north to the Station Rank

  Dry, cold and nearly empty. The last train went at ten, and a man
  with a broom is pushing its tickets into a heap. The big clock hangs
  over the barrier. The rank is north.

create the station clock aka big clock, clock
  a thing, singular, scenery
  in the Station Concourse

  Four faces, and for once all of them agree.

  on the player examining
    phrase clock-hour with h = hour when minute is 0
    phrase clock-face with h = hour with m = minute when minute is at least 1
  end on

create the sweeper aka man with a broom, broom, tickets, heap
  a thing, singular, scenery
  in the Station Concourse

  He has been sweeping that heap since you came on nights. You have
  never seen him pick it up.

create the evening paper aka newspaper, paper
  a thing, singular, readable, kept
  in the Station Concourse

  The late final of the Skerrymouth Evening Packet, a little trodden
  on. There is a piece about the bank on the front.

  on the player reading
    phrase paper-says
  end on

create the Cabmen's Shelter aka shelter
  a room
  east to the Station Rank

  A green wooden hut the size of a horse box, with a stove, a counter
  and a trestle table. It smells of wet wool and strong tea. The rank
  is back east.

create the stove
  a thing, singular, scenery
  in the Cabmen's Shelter

  A pot-bellied stove with a row of gloves drying on the rail.

create the counter aka bar
  a supporter, singular, scenery
  in the Cabmen's Shelter

  Scrubbed deal, with an urn at one end and a slate behind it. Your
  name is on the slate, with a good many strokes after it.

create the urn aka slate
  a thing, singular, scenery
  in the Cabmen's Shelter

  The urn has not been cold since the war. The slate has not been clean.

create the trestle table aka table
  a supporter, singular, scenery
  in the Cabmen's Shelter

  Long enough for six drivers and their elbows. Nobody else is in, so
  there is room on it to lay things out.

  after the player putting
    each clue-laid-out
      phrase dot-counts with thing = the match when not whole-story
    end each
    change Dot to certain when whole-story
    phrase dot-sees-it when whole-story
    phrase dot-not-yet when not whole-story
  end after

create the bun aka currant bun
  a thing, singular
  on the counter

  A currant bun the size of a fist, sticky on top.

  after the player taking
    phrase bun-slate
  end after

  on the player eating
    refuse bun-not-yours
  end on

create the mug of tea aka mug, tea
  a thing, singular of mugs of tea, drinkable, kept
  servings 4
  on the counter

  Orange, and nearly solid.

create Exchange Street aka bank, street
  a room, street
  in the Centre
  counter rounds
  north to Cornmarket
  north is blocked while not the player is in the cab: too-wet
  south is blocked while not the player is in the cab: too-wet
  east to Bank Alley
  west to the Telephone Kiosk

  Insurance offices, shut, and the Harbour and Counties Bank, shut
  harder. A lamp burns over its steps. There is a telephone kiosk on
  the west side and an alley down the east side of the bank. The street
  runs from the rank, south, to Cornmarket, north.

create the bank steps aka steps, lamp, doors, bank doors
  a thing, plural of bank step, scenery
  in the Exchange Street

  Seven steps, two bronze doors, and a brass plate polished by a man
  who does nothing else. The dock wages are paid on Fridays. This is
  Thursday night.

create the no-waiting sign aka sign, notice
  a thing, singular, scenery
  in the Exchange Street

  NO WAITING AT ANY TIME. Constable Pugh regards it as his.

create the Telephone Kiosk aka kiosk
  a room
  east to Exchange Street

  Four panes are missing and somebody has mended them with a poster for
  a circus. It is dry, if you stand on one leg. The street is east.

create the telephone aka phone, poster
  a thing, singular, scenery
  in the Telephone Kiosk

  The receiver has been cut off, very neatly, and today: the ends of the
  wire are still bright. Nobody is going to ring for help from here
  tonight.

create Bank Alley aka alley
  a room
  west to Exchange Street

  A slot between the bank and the seed merchant, with a side door into
  the bank and an iron grating in the paving. Water runs down the
  middle of it and away through the grating. The street is west.

create the grating aka grate, hinges
  a thing, singular, scenery
  in the Bank Alley

  It covers the old culvert, which runs right under the bank. The iron
  is brown with rust and the hinges are black with fresh oil.

create the side door aka bank door
  a thing, singular, scenery
  in the Bank Alley

  Steel, with no handle on this side. Whoever comes out of it will have
  to be let out from within.

create Cornmarket
  a room, street
  in the Centre
  south is blocked while not the player is in the cab: too-wet
  east to the University Gate
  east is blocked while not the player is in the cab: too-wet
  west to the Station Rank, one-way
  west is blocked while not the player is in the cab: too-wet
  north to the Stage Door

  The concert hall takes up the whole north side, pillars and all, with
  its stage door round the corner under a blue bulb. Traffic goes
  south past the bank, east up to the University, or west by the back
  lane to the station rank.

create the concert hall aka hall, pillars
  a thing, singular, scenery
  in the Cornmarket

  TONIGHT, say the bills, THE SKERRYMOUTH PHILHARMONIC. It was. They
  went home at half past ten.

create the Stage Door
  a room
  south to Cornmarket
  north to the Band Room

  A passage with a bench, a fire bucket and a cubbyhole where the
  doorkeeper would be if he were not asleep in it. The band room is
  north and the street is south.

create the doorkeeper aka cubbyhole
  a thing, singular, scenery
  in the Stage Door

  All you can see is a cap, going up and down.

create the bench aka fire bucket, bucket
  a thing, singular, scenery
  in the Stage Door

  A bench for waiting on. The bucket is for cigarettes.

create the Band Room
  a room

  Bentwood chairs, a smell of rosin, and the big instruments left for
  the morning. A luggage trolley stands inside the door, which is south.

create the chairs aka chair, instruments, rosin
  a thing, plural of chair, scenery
  in the Band Room

  Forty chairs and one cardigan.

create the trolley aka luggage trolley
  a supporter, singular, scenery
  in the Band Room
  holds 1

  A flat trolley with room for one large case. Chalked on it: LEAVE FOR
  COLLECTION.

  after the player putting
    phrase trolley-heavy when the heavy case is in the trolley
    phrase trolley-light when the light case is in the trolley
    phrase trolley-no-label when the taped case is in the trolley and the luggage label is not in the taped case
    phrase trolley-swapped when swapped
  end after

create the heavy case aka cello case, heavy cello case
  a supporter, singular, kept
  in the Band Room
  holds 1

  A black cello case with a cello in it. You can tell without looking,
  because lifting one end of it makes you say a word.

create the taped case aka cello case, taped cello case, tape
  a supporter, singular, kept
  in the Band Room
  holds 1

  A black cello case, the twin of any other from three feet off. The
  damp has got at the bottom of it, which is held on by one long strip
  of sticking tape. Somebody has written on the tape: DO NOT USE.

## The Hill

create the Hill
  a region
  admits: the cab

create the University Gate
  a room, street
  in the Hill
  west is blocked while not the player is in the cab: too-wet
  north to Candle Hill
  north is blocked while not the player is in the cab: too-wet
  east to the Porter's Lodge

  Two stone owls and an arch. The gates are shut, but the lodge has a
  light in it, to the east. The road climbs north to Candle Hill and
  drops west to Cornmarket.

create the stone owls aka owls, owl, arch, gates
  a thing, plural of stone owl, scenery
  in the University Gate

  One of them has been given a scarf.

create the Porter's Lodge aka lodge
  a room
  west to the University Gate

  Pigeonholes, a gas fire, and a chair for people who are waiting to be
  dealt with. The porter is on his rounds. The gate is west.

  after the player entering
    phrase professor-gets-in when Professor Lindqvist is here
    move Professor Lindqvist to the cab when Professor Lindqvist is here
  end after

create the pigeonholes aka pigeonhole, gas fire
  a thing, plural of pigeonhole, scenery
  in the Porter's Lodge

  The one marked LINDQVIST is stuffed with letters, all of them telling
  him that he has retired.

create Candle Hill
  a room, street
  in the Hill
  south is blocked while not the player is in the cab: too-wet

  Tall brick houses with their backs to the sea and a tram stop at the
  gate. The last tram has left its smell of hot brakes. The front doors
  are brown, every one. The road goes back down, south.

create the brown doors aka houses, front doors, tram stop
  a thing, plural of brown door, scenery
  in the Candle Hill

  Respectable brown. From here you cannot see the sea, the harbour, or
  the lighthouse, which is what the people on Candle Hill pay for.

## The Docks

create the Docks
  a region
  admits: the cab

  after the player entering
    phrase docks-smell
  end after

create the Tram Bridge aka bridge
  a room, street
  in the Docks
  west is blocked while not the player is in the cab: too-wet
  east to Quay Road
  east is blocked while not the player is in the cab: too-wet
  south to the Fish Market
  south is blocked while not the player is in the cab: too-wet

  An iron bridge with tramlines down the middle, which cabs learn to
  respect in the wet. The lines swing off south to the Fish Market.
  Quay Road is east and the station is west.

create the tramlines aka tramline, lines, rails
  a thing, plural of tramline, scenery
  in the Tram Bridge

  They run south, towards the Fish Market and Chandler's Row, and west
  and up to Candle Hill. None go to the Esplanade. The hotels objected.

create Quay Road
  a room, street
  in the Docks
  west is blocked while not the player is in the cab: too-wet
  north to the Esplanade
  north is blocked while not the player is in the cab: too-wet
  east to Pier Nine
  south to the Customs Steps

  Cranes on one side, warehouses on the other, and cobbles between that
  play a tune on the springs. Pier Nine is east, the Customs Steps go
  down south, the bridge is west and the Esplanade is north.

create the cranes aka crane, warehouses, cobbles
  a thing, plural of crane, scenery
  in the Quay Road

  The cranes have their heads down like everybody else.

create Pier Nine aka pier
  a room
  west to Quay Road

  A long tin shed, open at the far end to the water. Crates are stacked
  under a single bulb. The road is west.

  after the player entering
    phrase wilf-gets-in when Wilf is here
    move the light case to the cab when Wilf is here
    move Wilf to the cab when Wilf is here
  end after

create the crates aka crate, bulb
  a thing, plural of crate, scenery
  in the Pier Nine

  Tinned pears, according to the stencils.

create the Customs Steps
  a room
  north to Quay Road

  A stone stair under an arch, going down into black water. A brass
  tide gauge is let into the wall. The road is back up, north.

create the tide gauge aka gauge, water
  a thing, singular, scenery
  in the Customs Steps

  Low water at half past one, it says, more or less. At low water the
  old culverts drain, and a man could walk up one in gumboots.

create the Fish Market
  a room, street
  in the Docks
  north is blocked while not the player is in the cab: too-wet
  south to Chandler's Row
  south is blocked while not the player is in the cab: too-wet
  east to the Ice House

  Shuttered stalls and a gutter full of scales, all of it shining. The
  ice house is on the east side. The tramlines come in from the bridge,
  north, and go on south into Chandler's Row.

create the stalls aka stall, gutter, scales
  a thing, plural of stall, scenery
  in the Fish Market

  At four in the morning you will not be able to hear yourself think
  here. At this hour you can.

create the Ice House
  a room, dark while not the torch is lit
  west to the Fish Market

  Brick vaults, a floor of wet straw, and the low mouth of a culvert in
  the back wall. The market is west.

create the culvert mouth aka culvert, mouth, straw, boots
  a thing, singular, scenery
  in the Ice House

  High enough for a man who stoops. Two pairs of gumboots stand beside
  it, one large and one enormous, with a sack of candle ends.

create Chandler's Row aka row
  a room, street
  in the Docks
  north is blocked while not the player is in the cab: too-wet
  east to the Professor's Hall
  east is blocked while Professor Lindqvist is lost: door-shut

  A crooked terrace with an iron pump on the corner and tramlines a yard
  from the front steps. Every so often the lighthouse beam comes over
  the roofs and goes through all the bedrooms. The road goes north. On
  the east side one of the doors is blue.

  phrase professor-knows, stopping:
    "Stop. Stop the car," says Professor Lindqvist, sitting up. "That is
    my pump. I have been late for dinner past that pump for thirty
    years."
  or
    "My pump," says Professor Lindqvist happily.

create the blue door aka door
  a thing, singular, scenery
  in the Chandler's Row

  Blue, and painted by somebody who loved the colour more than the job.
  There is some on the bricks.

create the pump aka iron pump
  a thing, singular, scenery
  in the Chandler's Row

  An iron pump with a lion's face, worn smooth where children hold on.

create the Professor's Hall
  a room
  west to Chandler's Row

  A narrow hall lined with rock samples, each with a label in tiny
  writing. A photograph hangs by the stairs. The front door is west.

create the photograph aka photo, rock samples, samples
  a thing, singular, scenery
  in the Professor's Hall

  Four young men in waders at the mouth of a tunnel, all delighted. One
  of them is the professor. Somebody has written underneath: UNDER THE
  BANK, 1921.

## The Front

create the Front
  a region
  admits: the cab

create the Esplanade
  a room, street
  in the Front
  south is blocked while not the player is in the cab: too-wet
  north to Lighthouse Terrace
  north is blocked while not the player is in the cab: too-wet
  east to the Hotel Lobby

  Boarding houses, a bandstand full of puddles, and the Hotel Miramar
  with half its letters lit. The lobby is east. Lighthouse Terrace is
  north and Quay Road is south.

create the hotel front aka hotel, miramar, letters, bandstand
  a thing, singular, scenery
  in the Esplanade

  HO EL MIRA AR. The bandstand opposite has been closed for the season
  since about 1950.

create the Hotel Lobby aka lobby
  a room
  west to the Esplanade

  A potted palm, a carpet with a path worn in it, and a desk with a bell
  that has no clapper. The visitors' book lies open. The street is west.

create the visitors' book aka book, register, desk
  a thing, singular, scenery, readable with text "The last three guests are a commercial traveller, a Mr and Mrs Brown, and another Mr and Mrs Brown. Nobody signed in tonight."
  in the Hotel Lobby

  Nobody has signed it since Tuesday. Whoever the woman in green is,
  she did not take a room.

create the palm aka potted palm, carpet, bell
  a thing, singular, scenery
  in the Hotel Lobby

  It has been watered with gin, by the smell.

create Lighthouse Terrace aka terrace
  a room, street
  in the Front
  south is blocked while not the player is in the cab: too-wet

  A white crescent at the end of the land, with the lighthouse standing
  over it like a policeman. The beam goes across every window in turn.
  It is very quiet: no trams come within a mile. The road goes south.

create the white doors aka lighthouse, beam, crescent, windows
  a thing, plural of white door, scenery
  in the Lighthouse Terrace

  White houses, white doors, by order of the landlord.

## The cab and what is in it

create the cab aka taxi, car, thirty-one
  a vehicle, singular, unlisted
  in the Station Rank
  movement: streets
  carries: in
  drive: player
  commands: compass
  states, reversible: standing, rolling

  Cab thirty-one, black, with a hundred thousand miles on her and a
  back seat that has heard everything. There is a radio under the
  dashboard, a clock above it, and a torch in a clip by the door.

  phrase detail while the woman in green is in the cab:
    The woman in green is in the back.
  phrase detail while Professor Lindqvist is in the cab:
    Professor Lindqvist is in the back, looking out of both windows.
  phrase detail while Wilf is in the cab:
    Wilf is in the back with one arm round a cello case.

  on the player entering
    phrase cab-in
  end on

  on the player exiting
    phrase cab-out
  end on

create the back seat aka seat
  a supporter, singular, scenery
  in the cab

  Cracked brown leather, shaped by twelve years of other people.

create the dashboard clock aka clock, dashboard
  a thing, singular, scenery
  in the cab

  The one part of the cab that has never gone wrong.

  on the player examining
    phrase clock-hour with h = hour when minute is 0
    phrase clock-face with h = hour with m = minute when minute is at least 1
  end on

create the radio
  a thing, singular of radios, scenery
  in the cab

  A grey box with a wire mesh front. Sal lives in it.

create the torch
  a thing, singular, light-source, switchable, kept
  in the cab

  A rubber torch, for reading house numbers.

create the stopwatch aka watch
  a thing, singular of stopwatches, clue, kept

  A steel stopwatch, stopped. The hand stands at four minutes exactly.
  Scratched on the back, very small: PUGH, ROUND THE CORNER AND BACK.

  after the player putting the trestle table
    phrase watch-means
  end after

create the survey aka map, roll, paper roll
  a thing, singular, clue, kept

  A linen roll covered in fine ink. It is a survey of the old culvert:
  in at the ice house, under the Fish Market, under Exchange Street, and
  up through a grating beside the Harbour and Counties Bank. Somebody
  has added an arrow in green pencil.

  after the player putting the trestle table
    phrase survey-means
  end after

create the matchbook aka matches, book of matches, note
  a thing, singular, clue, kept

  A book of matches from the Hotel Miramar. Inside the flap, in green
  pencil: [pencil:HALF ONE. SIDE DOOR. CAB 31 OUT FRONT. DRIVER DOES NOT
  KNOW YET.]

  after the player putting the trestle table
    phrase matches-mean
  end after

create the light case aka cello case, light cello case
  a supporter, singular, kept
  holds 1

  A black cello case. Lift it with one finger and it comes. There is no
  cello in it, and the lining has been cut out to make more room for
  whatever there is going to be instead.

  on the player taking
    refuse when Wilf is in the cab: wilf-holds-on
  end on

create the luggage label aka label
  a thing, singular, kept
  on the light case

  A brown label on a string: W. TO COLLECT, 1.20. DO NOT OPEN.

  after the player putting the taped case
    phrase label-tied
    phrase trolley-swapped when swapped
  end after

## The people

create Sal
  a person, proper, unlisted
  pronouns she
  in the cab
  mood cheerful
  interrupts the woman in green:
    phrase sal-cuts-in
  interrupts Professor Lindqvist:
    phrase sal-cuts-in
  interrupts Wilf:
    phrase sal-cuts-in

  A voice, some static, and a noise that is either gears or toffee. Sal
  drives number twelve. In four years you have never seen her get out
  of it.

  on the player asking
    phrase sal-shrugs
  end on

  goal traffic-report, medium
    active when Exchange Street's rounds is 1
    say sal-traffic to the player
  end goal

  goal call-the-professor, high
    active when professor-fare
    say sal-calls-professor to the player
  end goal

  goal call-the-boy, high
    active when cello-fare
    say sal-calls-boy to the player
  end goal

  goal call-it-quiet, high
    active when quiet
    say sal-calls-quiet to the player
  end goal

  goal call-the-booking, critical
    active when baited or straight
    say sal-calls-booking to the player
  end goal

create the woman in green aka woman, green, lady
  a person
  pronouns she
  in the cab
  mood calm
  states, reversible: guarded, warm, chilled

  A green coat, a green hat, and grey eyes that have already counted
  your change. She sits in the exact middle of the back seat.

create Professor Lindqvist aka professor, lindqvist
  a person, proper, fare with destination the Chandler's Row and leaves the survey
  pronouns he
  mood content
  states: lost, home
  remembers for 10 turns
  remembers Chandler's Row

  Seventy-odd, in a good overcoat buttoned one button wrong. He looks at
  everything as if it had just been invented.

  phrase detail while Professor Lindqvist is lost:
    There is a roll of linen under his arm, which he has forgotten.

  on every turn while Professor Lindqvist is in the cab and the player is in the cab
    start Professor Lindqvist's muddle
  end on

  when muddle expires
    phrase professor-forgets-you when the player is in the cab and Professor Lindqvist is in the cab
    restart muddle
  end when

  phrase not-here, cycling:
    He gets out, thanks you, and tries his key in the nearest door. It
    does not fit. A window goes up, and somebody describes him from
    above. He gets back in. "Not that one," he says.
  or
    He gets out and tries his key again. A dog explains the position.
    He gets back in, quite cheerful. "They seem to have changed the
    lock and the family."

  phrase sets-down:
    The key turns. "There," says Professor Lindqvist, as if it had never
    been in doubt, and goes in under the blue lintel. The linen roll he
    was carrying is still on your back seat.

  on the player talking while Professor Lindqvist is home
    phrase professor-at-home
  end on

  after the player setting-down
    move Professor Lindqvist to the Professor's Hall
    change Professor Lindqvist to home
    change the story to cello-fare
    move Wilf to Pier Nine
    move the light case to Pier Nine
  end after

define timer muddle for Professor Lindqvist
  attending
  nodding
  gazing
  humming
  wandering
  drifting
  frowning
end timer

create Wilf aka boy, lad
  a person, proper, fare with destination the Cornmarket and leaves the matchbook
  pronouns he
  mood nervous
  states: hungry, confessed
  knows the-job, told, certain

  About thirteen, all wrists, in a man's raincoat with the sleeves
  turned back twice.

  phrase detail while Wilf is in the cab:
    He holds the cello case the way you would hold somebody else's baby.
  phrase detail while Wilf is hungry:
    You can hear his stomach from here.

  phrase not-here:
    "This isn't it, mister," says Wilf. "It's the stage door I want. At
    the concert hall, in Cornmarket."

  phrase sets-down:
    "Ta, mister." Wilf gets out, case first, and it nearly takes off in
    the wind. You watch him carry it in at the stage door. There is a
    book of matches where he was sitting.

  on the player talking while Wilf is in the Stage Door
    phrase wilf-waits
  end on

  after the player setting-down
    move Wilf to the Stage Door
    move the light case to the trolley
    change the story to quiet
  end after

  after the player giving the bun
    change Wilf to confessed
    move the bun to the counter
    phrase wilf-tells
  end after

create Dot
  a person, proper
  pronouns she
  in the Cabmen's Shelter
  mood content
  states: puzzled, certain

  Small, square, and wrapped in two cardigans. Dot does the crossword in
  ink. People tell her things because she never looks up.

  on the player asking
    phrase dot-shrugs
  end on

create Constable Pugh aka pugh, constable, policeman
  a person, proper
  pronouns he
  in the Exchange Street
  mood calm
  states: doubting, convinced
  counter paces
  counter patience

  Six foot two of wet cape. He walks at the regulation two and a half
  miles an hour, and always has.

  on every turn
    raise Constable Pugh's paces by 1
    set Constable Pugh's paces to 0 when Constable Pugh's paces is 10
    phrase pugh-turns-corner when Constable Pugh's paces is 6 and the player is in Exchange Street
    move Constable Pugh to Cornmarket when Constable Pugh's paces is 6
    move Constable Pugh to the Station Rank when Constable Pugh's paces is 8
    move Constable Pugh to Exchange Street when Constable Pugh's paces is 0
    phrase pugh-arrives when Constable Pugh's paces is 0 and the player is in Exchange Street
    phrase pugh-plods-in when Constable Pugh's paces is 6 and the player is in Cornmarket
    phrase pugh-plods-in when Constable Pugh's paces is 8 and the player is in the Station Rank
  end on

  on every turn while in-place and Constable Pugh is in Exchange Street
    raise Constable Pugh's patience by 1
    phrase pugh-warns when Constable Pugh's patience is 2
  end on

  on every turn while not in-place
    set Constable Pugh's patience to 0
  end on

  on the player asking
    phrase pugh-shrugs
  end on

  on the player showing
    phrase pugh-doubts when Dot is not certain
    phrase pugh-believes when Dot is certain
    change Constable Pugh to convinced when Dot is certain
  end on

create the Driver aka me, myself, self
  a person, proper
  playable
  starts in the Station Rank

  Twelve years of nights, one good coat, and a professional lack of
  curiosity that is starting to wear thin.

  after going
    change the cab to rolling
    raise Exchange Street's rounds by 1 when green-aboard and in-place
    phrase green-first-pass when green-aboard and in-place and Exchange Street's rounds is 1
    phrase green-second-pass when green-aboard and in-place and Exchange Street's rounds is 2
    phrase green-too-soon when green-aboard and the cab is in the Esplanade and Exchange Street's rounds is less than 2
    phrase green-gets-out when green-paid-up
    move the stopwatch to the back seat when green-paid-up
    move Professor Lindqvist to the Porter's Lodge when green-paid-up
    change the story to professor-fare when green-paid-up
    move the woman in green offstage when professor-fare
    phrase wilf-arrives when Wilf is in the cab and the cab is in Cornmarket
  end after

  on sleeping
    the player must be in the cab: doze-where
    refuse when fare-waiting: doze-fare
    the story must be quiet: doze-late
    refuse when wrong-case: doze-case
    refuse when Dot is puzzled: doze-table
    set hour to 1
    set minute to 19
    set Constable Pugh's paces to 9
    phrase doze-off
  end on

## What people have to say

define exchange always-nights for the woman in green
  answer "yes", "always", "every night", "i do":
    phrase green-likes-nights
  answer "no", "not always", "sometimes":
    phrase green-pities-days
  answer "why", "why do you ask", "who wants to know":
    change the woman in green to chilled
    phrase green-nosy
end exchange

define exchange faces for the woman in green
  answer "no", "never", "i never look":
    change the woman in green to warm
    phrase green-approves
  answer "yes", "always", "sometimes":
    change the woman in green to chilled
    phrase green-disapproves
end exchange

define conversation the-ride for the woman in green
  opens when the player is in the cab
  beat:
    phrase green-wants-twice
  beat:
    phrase green-asks-nights
    then asks always-nights
  beat:
    phrase green-asks-faces
    then asks faces
  conclusion:
    phrase green-settles
end conversation

define manner for the woman in green
  when the woman in green is warm:
    beat "She very nearly smiles in the mirror."
    beat "She takes off one glove."
  when the woman in green is chilled:
    beat "She is looking at the back of your neck."
    beat "She moves an inch further from the door."
end manner

define topics for the woman in green
  about "the hotel", "the miramar", "hotel miramar": phrase green-on-hotel
  about "the bank", "exchange street", "twice": phrase green-on-bank
  about "her name", "name", "herself", "her": phrase green-on-name
  about "the weather", "the rain": phrase green-on-rain
end topics

define exchange the-light for Professor Lindqvist
  answer "go on", "tell me more", "continue", "yes", "goes where", "where":
    phrase light-rest
end exchange

define exchange the-sound for Professor Lindqvist
  answer "go on", "tell me more", "continue", "yes", "a sort of what", "what":
    phrase bell-rest
end exchange

define exchange the-door for Professor Lindqvist
  answer "go on", "tell me more", "continue", "yes", "it is what", "what":
    phrase door-rest
end exchange

define conversation the-way-home for Professor Lindqvist
  opens when Professor Lindqvist is in the cab and the player is in the cab
  beat:
    phrase light-begins
    then asks the-light
  beat:
    phrase bell-begins
    then asks the-sound
  beat:
    phrase door-begins
    then asks the-door
  conclusion:
    phrase professor-that-is-all
end conversation

define topics for Professor Lindqvist
  about "home", "his house", "address", "where he lives": phrase professor-on-home
  about "the light", "the ceiling", "the lighthouse", "beam": phrase light-rest
  about "the bell", "the trams", "the tram": phrase bell-rest
  about "the door", "his wife", "wife", "blue door": phrase door-rest
  about "the culvert", "the survey", "the roll", "the tunnel": phrase professor-on-survey
  about "the woman in green", "young lady", "the lady": phrase professor-on-green
end topics

define initiative for Wilf
  on silence, when Wilf is hungry:
    phrase wilf-worries
end initiative

define topics for Wilf
  about "the case", "the cello", "cello case", "the job", "the bank", "the robbery":
    phrase wilf-told-you when Wilf is confessed
    phrase wilf-says-cello when Wilf is hungry
  about "the woman in green", "the lady": phrase wilf-on-green
  about "food", "supper", "the bun", "his stomach": phrase wilf-on-food
end topics

define topics for Sal
  about "the woman in green", "the woman", "my fare": phrase sal-on-green
  about "professor lindqvist", "the professor": phrase sal-on-professor
  about "wilf", "the boy", "the cello case": phrase sal-on-boy
  about "constable pugh", "pugh", "the constable": phrase sal-on-pugh
  about "dot", "the shelter": phrase sal-on-dot
  about "the centre", "exchange street", "the bank", "cornmarket": phrase sal-on-centre
  about "the hill", "candle hill", "the university": phrase sal-on-hill
  about "the docks", "the fish market", "chandler's row", "quay road", "pier nine": phrase sal-on-docks
  about "the front", "the esplanade", "lighthouse terrace", "the lighthouse": phrase sal-on-front
  about "the trams", "the tram": phrase sal-on-trams
  about "the weather", "the rain": phrase sal-on-rain
  about "herself", "sal": phrase sal-on-sal
end topics

define topics for Dot
  about "the bank", "the robbery", "the job":
    phrase dot-on-job when Dot is certain
    phrase dot-on-bank when Dot is not certain
  about "the bun", "food", "tea", "buns":
    move the bun to the counter when not the player has the bun
    phrase dot-on-buns
  about "the professor", "professor lindqvist": phrase dot-on-professor
  about "the woman in green", "the woman": phrase dot-on-green
  about "constable pugh", "pugh": phrase dot-on-pugh
  about "wilf", "the boy": phrase dot-on-boy
  about "the things", "lost property", "the stopwatch", "the survey", "the matchbook": phrase dot-on-things
end topics

define topics for Constable Pugh
  about "the robbery", "the bank", "the job", "the plan", "the woman in green":
    change Constable Pugh to convinced when Dot is certain
    phrase pugh-believes when Dot is certain
    phrase pugh-doubts when Dot is not certain
  about "his beat", "the beat", "his round", "four minutes": phrase pugh-on-beat
  about "the rain", "the weather": phrase pugh-on-rain
end topics

## Words

define phrase rain-line, cycling
  The rain comes down as if it were being paid by the drop.
or
  A gutter gives up somewhere above you.
or
  The rain eases, thinks better of it, and carries on.
or
  Rain runs down the gutters with somebody's hat in it.
or
  It is the kind of rain that has read about you and knows where you
  live.
end phrase

define phrase professor-does-not, cycling
  Professor Lindqvist looks out. "What an interesting street. I have
  never seen it in my life."
or
  "I don't know this one at all," says Professor Lindqvist, delighted.
or
  Professor Lindqvist wipes a hole in the steam on the window. "No,"
  he says. "Very nice. But no."
or
  "Is this abroad?" says Professor Lindqvist.
end phrase

define phrase docks-smell, stopping
  The smell of herring and hot tar gets in through the heater.
or
  Herring again.
or
  nothing
end phrase

define phrase sal-cuts-in, cycling
  A click and a howl from under the dashboard, and [radio:"Thirty-one,
  thirty-one, stop talking and listen."]
or
  The radio clears its throat over the top of everybody.
end phrase

define phrase wilf-worries, cycling
  "Mister," says Wilf, "can you go to prison for carrying a box? If
  nobody told you what was in it?"
or
  "If you promise somebody something," says Wilf, "and then it turns out
  bad, is it still a promise?"
or
  "I'm not hungry," says Wilf, to nobody. "I just like looking at
  chip shops."
end phrase

define phrases en-US
  too-wet:
    It is coming down like stair rods, and you are a driver. You drive.
  clock-hour:
    [dashboard:{number:h} o'clock exactly.]
  clock-face:
    [dashboard:{number:m} past {number:h}.]
  cab-in:
    You drop into the driver's seat, and thirty-one settles on her
    springs with a sigh.
  cab-out:
    You turn your collar up and get out. The door shuts on the third
    try, as usual.
  not-riding:
    You can only let somebody out of the cab who is in it.
  not-getting-out:
    Nobody of that sort is waiting to be let out.
  not-here:
    This is not where they are going.
  sets-down:
    Your fare gets out.
  door-shut:
    The blue door is shut, and you have no business behind it.
  paper-says:
    BANK TO HOLD DOCK WAGES OVERNIGHT, says the Packet. Forty thousand
    pounds, in used notes, until Friday morning. "Perfectly safe,"
    says the manager.
  bun-slate:
    "Slate?" says Dot, and has already put a stroke on it.
  bun-not-yours:
    You get it as far as your mouth, and it occurs to you that you had
    supper. Somebody in this town didn't.
  trolley-heavy:
    The trolley groans. The boy could not lift that, and nobody who did
    would be fooled for a second.
  trolley-light:
    There it sits, just as Wilf left it, waiting to be filled.
  trolley-no-label:
    It sits there with no label on it, and anyone can see that it is not
    the case he left.
  label-tied:
    You knot the string round the handle of the taped case, and turn
    the tape to the wall.
  trolley-swapped:
    Labelled, black, and waiting to be collected. You would not know it
    from the other one, unless you put forty thousand pounds in it.
  doze-where:
    Not here. You only know how to sleep sitting up in the cab.
  doze-fare:
    There is still a fare to be driven tonight. Sal would have your ears.
  doze-late:
    It is much too late to go to sleep now.
  doze-case:
    You shut your eyes, and see a cello case with no cello in it,
    waiting on a trolley for somebody to fill it. You open them again.
  doze-table:
    You shut your eyes, and three things off the back seat go round and
    round behind them. They want laying out on a table where somebody
    sensible can look at them.
  doze-off:
    You put your cap over your face. The rain drums on the roof, and
    then it is a long way off, and then it is the radio.
  dot-counts:
    Dot puts a finger on {the thing}. "That's one of them."
  dot-not-yet:
    "But that's not a story yet," says Dot. "How long, how they get in,
    and when. I want all three on the table."
  dot-sees-it:
    Dot puts down her pencil. "Four minutes with no constable. In by the
    drain. Out by the side door at half past one, with the wages in a
    cello case. And who drives them away?" She looks at you over the
    top of her glasses. "You do, dear. Tell Pugh. He'll believe it now
    there's three of it."
  watch-means:
    The stopwatch lies there saying four minutes. "That's how long,"
    says Dot.
  survey-means:
    The survey unrolls itself as far as Exchange Street. "That's how
    they get in," says Dot.
  matches-mean:
    The matchbook falls open at the note. "That's when," says Dot, "and
    that's you."
  professor-knows:
    "We have been here before," says Professor Lindqvist. "I never
    forget a street, for about ten minutes."
  green-wants-twice:
    "The Hotel Miramar," says the woman in green. "But not directly. Go
    down Exchange Street first. Go down it twice. I like the
    architecture."
  green-asks-nights:
    "Do you always work nights?" says the woman in green.
  green-likes-nights:
    "Good," she says. "A man should be where people expect him."
  green-pities-days:
    "Tonight, though," she says. "You are working tonight until late."
    It is not quite a question.
  green-nosy:
    "I was making conversation," she says. "I shall stop."
  green-asks-faces:
    "And do you remember your passengers? Their faces?"
  green-approves:
    "No," she agrees. "Why would you."
  green-disapproves:
    "What a pity," she says.
  green-settles:
    The woman in green looks out of the window at the bank, or at where
    the bank would be.
  green-on-hotel:
    "It has a door on to the sea front and another on to the lane," she
    says. "I find that restful."
  green-on-bank:
    "Those are very fine doors," she says. "One wants to see them from
    both sides."
  green-on-name:
    "Smith," she says, "if you need one."
  green-on-rain:
    "It keeps people indoors," she says, with approval.
  green-first-pass:
    As you pass the bank there is a small click from the back seat. The
    woman in green is holding something round and steel.
  green-second-pass:
    Past the bank for the second time. Click. "Thank you," says the
    woman in green. "Now the hotel."
  green-too-soon:
    You stop at the Miramar. The woman in green does not move. "I said
    twice," she says. "Down Exchange Street. We can wait here while you
    count."
  green-gets-out:
    You stop at the Miramar. The woman in green pays in exact coins, says
    "You have never seen me," and walks straight past the hotel. On the
    back seat there is a stopwatch.
  light-begins:
    "I do know my own house," says Professor Lindqvist. "There is a
    light, at night. It comes in and it goes..." He watches a raindrop
    and loses the rest.
  light-rest:
    "...across the ceiling! From left to right, every eleven seconds. My
    wife used to count it instead of sheep."
  bell-begins:
    "And there is a sound," says Professor Lindqvist. "Under the window,
    last thing. A sort of a..." He hums, and stops.
  bell-rest:
    "...a tram bell! Two rings. It shakes the tooth glass."
  door-begins:
    "And the door," says Professor Lindqvist. "It is not like the
    others. My wife took a brush to it, and it is..."
  door-rest:
    "...blue! As blue as anything. The landlord wrote to us about it."
  professor-that-is-all:
    "And that is everything I know about it," says Professor Lindqvist.
    "The light, the bell and the blue. It is not much of an address."
  professor-on-home:
    "There was a light that went across the ceiling," says Professor
    Lindqvist, counting on his fingers. "There was a bell under the
    window. There was a door my wife painted. Ask me about any of them.
    It is only the address I have lost."
  professor-on-survey:
    "The old culvert," says Professor Lindqvist. "I drew it when I was
    twenty-eight. Nobody asked to see it for forty years, and then such
    a pleasant young lady did."
  professor-on-green:
    "In a green coat," he says. "She wanted to know whether a man could
    stand up in it. A tall one, or a short one? I said both."
  professor-forgets-you:
    Professor Lindqvist leans forward. "Forgive me. Have we been
    introduced? I forget people terribly quickly. It is only the old
    things that stay."
  professor-gets-in:
    An old man gets up from the chair. "Is it my taxi? How kind. I am
    Lindqvist. I should like to go home, please, if you know where that
    is." He goes out ahead of you and gets into the cab.
  wilf-gets-in:
    A boy steps out from behind the crates with a cello case under one
    arm, like a newspaper. "Taxi, mister? Stage door at the concert
    hall. In Cornmarket." He gets into the cab without waiting for an
    answer.
  wilf-arrives:
    "This is it, mister," says Wilf, with his hand on the door. "You can
    let me out here."
  wilf-holds-on:
    Wilf hangs on to it with both arms. "It's a cello," he says.
  wilf-says-cello:
    "It's a cello," says Wilf, and shuts his mouth, and looks out of the
    window with his ears going red. His stomach says something else.
  wilf-waits:
    "I'm all right here, mister," says Wilf. "I've only got to wait."
  hold-on-to-it:
    You think better of it. Tonight, of all nights, you had better hang
    on to things.
  professor-at-home:
    "Do I know you?" says Professor Lindqvist. "Come in, come in. I was
    just about to look for my slippers."
  wilf-tells:
    The bun lasts four seconds. Then Wilf says, all on one breath, "It's
    not a cello. It's for carrying something out of the bank. I leave it
    on the trolley in the band room, and I fetch it at twenty past one,
    and I don't look, I just go by the label. And I promised, and I wish
    I hadn't."
  wilf-told-you:
    "I told you, mister. Whichever one's got my label on, that's the one
    I take." He gives you a look with a good deal in it. "I don't look
    any closer than that. I could promise you that, if you like."
  wilf-on-green:
    "She gave me half a crown," says Wilf. "She said I had an honest
    face. It was horrible."
  wilf-on-food:
    "I had a pear on Tuesday," says Wilf. "It was out of a tin."
  wilf-leaves-cab:
    Wilf sees the clock, says "I've got to go, mister," and is out of the
    door and running, case and all.
  wilf-collects:
    Wilf comes in, sees you, and goes pink. He reads the label, puts his
    arms round the case it is tied to, and carries it out into the rain.
  wilf-passes:
    Wilf gets up, goes into the band room, and comes back past you with
    a cello case in his arms.
  sal-traffic:
    [radio:"Twelve to thirty-one,"] says Sal. [radio:"I'm behind a coal
    lorry on the Esplanade. If I'm not back by spring, tell Dot she can
    have my mug."]
  sal-calls-professor:
    [radio:"Thirty-one, there's an old gentleman at the Porter's Lodge,
    up by the University. He's rung three times and thanked us for ringing
    him. That's yours,"] says Sal.
  sal-calls-boy:
    [radio:"Thirty-one, one for Pier Nine,"] says Sal. [radio:"A boy with
    a cello. Don't ask me, I only read them out."]
  sal-calls-quiet:
    [radio:"That's all there is till late, thirty-one,"] says Sal.
    [radio:"Get yourself a tea. You've a back seat like a jumble sale, if
    I know you. Dot likes a puzzle."]
  sal-calls-booking:
    [radio:"Wake up, thirty-one. It's gone twenty past one. Booking for
    you by name: half past one, outside the bank, party of three with a
    musical instrument. And mind Pugh, he goes round the corner at
    twenty-six minutes past and he's back on the half hour."]
  sal-on-green:
    [radio:"Green coat? I had her last week,"] says Sal. [radio:"Twice
    round the bank and an exact fare. No tip. You remember that."]
  sal-on-professor:
    [radio:"Rocks,"] says Sal. [radio:"He knows everything there is to
    know about what's under this town. It's on top he gets lost."]
  sal-on-boy:
    [radio:"If he's thin, feed him,"] says Sal. [radio:"Dot's got buns.
    Nobody ever told the truth on an empty stomach."]
  sal-on-pugh:
    [radio:"You could set the town hall by him,"] says Sal. [radio:"Six
    minutes in front of the bank, four minutes round the block. If he
    ever breaks step they'll have to alter the clocks."]
  sal-on-dot:
    [radio:"Cleverest woman in Skerrymouth,"] says Sal. [radio:"Give her
    three things on a table and she'll tell you your birthday."]
  sal-on-centre:
    [radio:"Bank, insurance, more bank,"] says Sal. [radio:"The rank,
    Exchange Street, Cornmarket, and back round by the lane. It's a
    lovely block to go round if you've nothing to live for."]
  sal-on-hill:
    [radio:"Candle Hill's all brown doors and no view,"] says Sal.
    [radio:"They've got the trams, mind. You'd never see the lighthouse
    from there, not on stilts."]
  sal-on-docks:
    [radio:"Trams go right down Chandler's Row,"] says Sal. [radio:"Close
    enough to shave in. Then it's fish, then it's cranes, then it's the
    sea and you've gone too far."]
  sal-on-front:
    [radio:"White doors, white gloves, no trams,"] says Sal. [radio:"The
    lighthouse goes round all night on Lighthouse Terrace. It goes over
    half the docks as well, only they don't charge for it there."]
  sal-on-trams:
    [radio:"Candle Hill to the station, the station to the Fish Market,
    and down to Chandler's Row,"] says Sal. [radio:"Never the front."]
  sal-on-rain:
    [radio:"What rain?"] says Sal.
  sal-on-sal:
    [radio:"I'm five foot nothing and I've got a cushion,"] says Sal.
    [radio:"That's all you're getting."]
  sal-shrugs:
    [radio:"Couldn't tell you, love,"] says Sal. [radio:"Try me on
    people, or parts of town."]
  dot-on-job:
    "Pugh wants telling, that case wants swapping, and you want to be
    outside that bank at half past one," says Dot. "Not before. He'll
    only move you on."
  dot-on-bank:
    "Wages in there tonight," says Dot. "Everybody knows. That's what I
    don't like about it."
  dot-on-buns:
    "On the slate," says Dot. "Take one. Take one for somebody else."
  dot-on-professor:
    "He came in for a tea once and thanked the stove," says Dot.
  dot-on-green:
    "She doesn't take sugar and she sat facing the door," says Dot.
  dot-on-pugh:
    "He doesn't hold with stories," says Dot. "Show him how, when and how
    long, and he'll hold with that."
  dot-on-boy:
    "Is he eating?" says Dot.
  dot-on-things:
    "Put them on the table," says Dot, "and let's have a look."
  dot-shrugs:
    "Nine letters," says Dot, "and I don't think it's that."
  pugh-doubts:
    "That's a story, sir," says Constable Pugh. "I get a lot of those,
    nights. Bring me how, and when, and how long, and we'll call it
    evidence."
  pugh-believes:
    You lay it out: the four minutes, the drain, the half hour. Constable
    Pugh stops walking, which you have never seen before. "I shall go
    round my corner at twenty-six minutes past, as usual," he says,
    "and I shall come back round it early. You be out front, sir, where
    they expect you."
  pugh-on-beat:
    "Six minutes here, sir. Two in Cornmarket, two at the rank. Then
    here."
  pugh-on-rain:
    "Damp," says Constable Pugh.
  pugh-shrugs:
    "I couldn't say, sir," says Constable Pugh.
  pugh-turns-corner:
    Constable Pugh looks at his watch, turns on his heel, and goes round
    the corner into Cornmarket.
  pugh-arrives:
    Constable Pugh comes round the corner from the rank, at exactly the
    speed he always does.
  pugh-plods-in:
    Constable Pugh plods into view, streaming.
  pugh-warns:
    Constable Pugh looks at the sign, and then at you, and then at the
    sign.
  pugh-moves-on:
    A wet knuckle taps on the window. "Not here, sir," says Constable
    Pugh. "Round to the rank with you." You go round to the rank.
  no-more-fares:
    Half past one. The side door opens, and out of the alley come the
    woman in green, a large man and an enormous one, carrying a cello
    case between them at a run.{br}

    They are three yards from your door when the tape lets go. The
    bottom falls out of the case, and forty thousand pounds falls out of
    the bottom, and the wind gets it. The whole of Exchange Street fills
    up with wet banknotes.{br}

    "Drive," says the woman in green. You put your cap over your eyes.
    "I never look," you tell her.{br}

    Round the corner, two minutes early for the first time in his life,
    comes Constable Pugh, and he is running.{br}

    Later there is tea. Wilf has four buns. Professor Lindqvist is
    introduced to everyone, twice. [radio:"Any more fares,
    thirty-one?"] says the radio, and you tell Sal no. Not tonight.
  wet-money:
    Half past one. The woman in green and two large men come out of the
    alley at a run, and three yards from your cab the bottom falls out
    of the cello case. The money goes up like pigeons.{br}

    They look at it, and at you, and at the corner. There is nobody at
    the corner. They walk away into the rain in three directions, not
    even hurrying, and by the time Constable Pugh comes round on the
    half hour there is only you, and forty thousand pounds, wet.{br}

    The bank gets its money back. Nobody gets the woman in green. You
    can't help thinking that somebody might have told him.
  getaway-driver:
    Half past one. The doors open, the springs go down, and the back
    seat is full of large wet men, a woman in green, and a cello case
    with nothing at all wrong with it. "The airport," she says. "By the
    pretty way."{br}

    You are a driver. You drive. It is in all the papers.{br}

    If only it had been some other cello case.
  another-cab:
    Half past one. [radio:"Thirty-one, where are you?"] says every radio
    in Skerrymouth. [radio:"There were three people outside the bank with
    a cello, and you weren't there. They've taken number nine."]{br}

    So that is that. You had the fare of a lifetime, and you were not
    parked outside the bank in your cab at half past one.


before the game starts
  change the player to the Driver
end before
