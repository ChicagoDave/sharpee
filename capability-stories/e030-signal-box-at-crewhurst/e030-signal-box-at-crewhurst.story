story
  title: Crewhurst Junction
  id: e030-signal-box-at-crewhurst
  story-version: 1.0.0
  ifid: 3C7E0A52-94BD-4F18-A6D1-0E30C5B71A9F
  states: quiet, answered, goods-taken, goods-coming, goods-in, goods-clear, branch-taken, branch-coming, branch-in, branch-away, branch-clear, express-taken
  authors:
    The Chord Elegance Corpus
  description: Three trains, eight levers, one bell, and fog.
  prologue:
    Signaller Eames went down at ten past six, between one lever and the
    next. Jessop the porter got him under the arms and took him along to
    the waiting room, and called back up the steps that you were in charge
    now, he supposed.

    You have been learning the box for eleven days. There are three trains
    waiting in the fog, and there is nobody else.

  when drawing-in expires
    change the story to goods-in
    move the goods train to the Goods Yard

  when running-in expires
    change the story to branch-in
    move the branch train to Platform Two

  when drawing-out expires
    change the story to branch-away
    move the branch train offstage
    move the horse box offstage
    move the grey mare offstage
    move Lady Trask offstage

  when runaway expires
    phrase wagon-in-the-sand when wagon-turned
    move the runaway wagon to the Sand Drag when wagon-turned
    change the runaway wagon to sanded when wagon-turned
    lose wagon-through when wagon-strikes-the-junction
    lose wagon-meets-express when wagon-strikes-the-express

define condition wagon-turned: the drag lever is reversed
define condition wagon-strikes-the-junction: the drag lever is normal and the express is held
define condition wagon-strikes-the-express: the drag lever is normal and the express is not held

define condition goods-on-the-main: answered or goods-taken
define condition goods-in-the-way: answered or goods-taken or goods-coming or goods-in
define condition branch-in-the-way: goods-clear or branch-taken or branch-coming or branch-in or branch-away
define condition gap-in-the-card: the code card is gapped or the code card is doubted
define condition express-not-given: the express is waiting or the express is held
define condition frame-lever: it is a lever

## The levers. Each lever's own block says what holds it; the trait moves it.

define trait lever
  data
    plate: number
  lever states, reversible: normal, reversed

  after the player pulling
    change it to reversed

  after the player pushing
    change it to normal

extend action pulling
  grammar
    reverse the target
    throw the target

extend action pushing
  grammar
    put back the target
    put the target back
    restore the target

extend action taking
  grammar
    draw the item
    draw out the item

## The bell. A code is answered from this table.

define action ringing
  grammar
    ring the code
    send the code
    tap out the code
  the code is a topic
  about "1", "one", "1 beat", "one beat":
    phrase marl-offers when quiet
    phrase marl-present when not quiet
    change the story to answered when quiet
  about "3", "three", "3 beats", "three beats":
    phrase wants-one-first when quiet
    phrase goods-accepted when answered
    phrase goods-already when not quiet and not answered
    change the story to goods-taken when answered
  about "1-3", "1 3", "one three", "1 pause 3":
    phrase wants-one-first when quiet
    phrase six-for-the-goods when goods-in-the-way
    phrase branch-accepted when goods-clear
    phrase branch-already when branch-taken or branch-coming or branch-in or branch-away or branch-clear or express-taken
    change the story to branch-taken when goods-clear
  about "4", "four", "4 beats", "four beats":
    phrase wants-one-first when quiet
    phrase six-for-the-goods when goods-in-the-way
    phrase six-for-the-branch when branch-in-the-way
    phrase express-already when express-taken
    phrase gap-stops-you when branch-clear and the code card is gapped
    phrase express-accepted when branch-clear and the code card is not gapped
    change the express to coming when branch-clear and the code card is not gapped
    change the runaway wagon to running when branch-clear and the code card is not gapped
    start runaway when branch-clear and the code card is not gapped
    change the story to express-taken when branch-clear and the code card is not gapped
    change the code card to doubted when the code card is gapped and branch-clear
  about "2-1", "2 1", "two one", "2 pause 1":
    phrase goods-given-clear when goods-in
    phrase branch-given-clear when branch-away
    phrase branch-still-here when branch-in
    phrase express-let-go when the runaway wagon is sanded and the express is held
    phrase nothing-to-clear when nothing-to-give-clear
    change the express to freed when the runaway wagon is sanded and the express is held
    change the story to branch-clear when branch-away
    change the story to goods-clear when goods-in
  about "6", "six", "6 beats", "six beats":
    phrase six-holds-express when the runaway wagon is running and the express is coming
    phrase six-already when the runaway wagon is running and the express is held
    phrase six-for-nothing when the runaway wagon is not running
    change the express lever to normal when the runaway wagon is running
    change the express to held when the runaway wagon is running
  about "4-5-5", "4 5 5", "four five five":
    phrase right-line-sent when the runaway wagon is running
    phrase no-runaway when the runaway wagon is not running
    change the express lever to normal when the runaway wagon is running
    change the express to held when the runaway wagon is running
    emit marl-lets-go when the runaway wagon is running
  about "2-5-5", "2 5 5", "two five five":
    phrase wrong-line-sent when the runaway wagon is running
    phrase no-runaway when the runaway wagon is not running
  about "2", "two", "3-1", "3 1", "three one":
    phrase no-such-train
  about "bell", "block bell", "tapper", "code":
    phrase how-to-ring
  default responses
    no answer:
      phrase code-silent

  on the player ringing while the player is not in the Operating Floor
    refuse no-tapper

define condition nothing-to-give-clear: not goods-in and not branch-in and not branch-away and not (the runaway wagon is sanded and the express is held)

## Trains coming and going.

define timer drawing-in
  creeping
    Somewhere below the fog a whistle answers, two short, and the goods
    begins to move. You hear every wagon take up its slack in turn.
  clearing
    The goods grinds over the points and away into the loop. The last
    wagon goes by with its tail lamp lit, and the main line is empty.

define timer running-in
  approaching
    The branch train comes down the bank with its steam shut off.
  stopping
    Brakes squeal, doors open, and somebody calls the name of the station
    to nobody. The branch train is in at platform two.

define timer drawing-out
  leaving
    A guard's whistle, and the branch train draws out of platform two with
    the horse box swaying behind it. The sound goes away into the fog.

define timer runaway
  struck
    On the shelf the quarry gong strikes, all by itself. It is worked by
    wheels going over a treadle on the quarry line. No train is booked
    from the quarry tonight.
  listening
    The gong strikes again. Nobody has whistled. Something is coming down
    the quarry bank with no engine on it.
  bank-top
  gathering
    Far off to the east there is a sound like a cart on cobbles.
  second-mile
  cutting
    It is in the cutting now, and it is not slowing down.
  still-cutting
  viaduct-near
    The rumble turns hollow. It must be coming up to the viaduct.
  viaduct-on
  viaduct-off
    The hollow note stops. Whatever it is has crossed the viaduct, and it
    is heavy, and it is loud.
  last-mile
  last-curve
    You can hear the wheels grinding on the last curve.
  siding
    The rails outside have begun to sing.
  points
    It is almost here.

## The lock on lever seven.

define machine section-lock
  role pin is the locking pin
  starts holding
  state holding
    when event marl-lets-go: slack
  state slack
    on enter
      change the lever lock to slack
      phrase lock-goes-slack
    when taking the pin: open
  state open, terminal
    on enter
      change the lever lock to open
      phrase lock-falls-open

## Sounds that carry.

define sound attention-bell
  heard: The block bell strikes once, and waits.
  heard from afar: From the signal box, thin in the fog, comes one stroke of a bell.

## Oiling, coupling, breaking seals and saying sorry.

define action oiling
  grammar
    oil or grease or lubricate the target
    oil or grease or lubricate the target with the tool
  the tool is an instrument
  the target must be reachable
  default responses
    no answer:
      phrase needs-no-oil

  on the player oiling while not the player has the oil can
    refuse nothing-to-oil-with

define trait bearing
  bearing states: dry, oiled

  on the player oiling while it is oiled
    refuse oiled-already

  on the player oiling while it is not oiled
    change it to oiled
    phrase slide-takes-oil

define trait stiff-looking
  on the player oiling
    refuse not-the-lever

define action coupling
  grammar
    couple or attach or hitch the wagon
  the wagon must be reachable
  default responses
    no answer:
      phrase not-to-be-coupled

define trait horse-wagon
  on Jessop coupling
    start drawing-out
    phrase jessop-couples

define trait porters-work
  on the player coupling
    refuse porters-work-only

define action apologising
  grammar
    apologise or apologize to the hearer
    say sorry to the hearer
  the hearer must be reachable
  default responses
    no answer:
      phrase no-offence

define trait touchy
  on the player apologising while it is not offended
    refuse no-offence

  on the player apologising while it is offended
    change it to distant
    change its mood to calm
    phrase trask-forgives

extend action attacking
  grammar
    snap the target
    snip the target

define trait sealed
  sealed states: intact, parted

  on the player attacking while it is parted
    refuse seal-gone

  on the player attacking while it is not parted
    change it to parted
    phrase seal-parts

## Things you should not give away, and people who would not take them.

define trait yours-to-keep
  on the player giving
    refuse better-keep-it

define trait takes-nothing
  on the player giving
    refuse not-for-them

## The places.

create the Lineside
  a region

create the Operating Floor aka signal box, box
  a room
  down to the Foot of the Box, audible

  The upper room of the signal box, all window on three sides and fog in
  every window. The frame runs along the front with its eight levers.
  Above it is the block shelf, with a bell and a tapper on it and a code
  card pinned beside them. The stairs go down.

create the Foot of the Box
  a room
  in the Lineside
  north to the Level Crossing
  south to Platform One, audible
  west to the Locking Room through the locking room door

  Cinders, and the bottom of the signal box stairs. A low door goes west
  into the base of the box. North is the level crossing, south is
  platform one, and the stairs go up.

create a locking room door aka low door
  a door, singular, openable, lockable with the locking room key, starts locked

  A low door with a brass lock, painted LOCKING ROOM. NO ADMITTANCE.

create the Locking Room
  a room

  The underside of the frame. Eight iron rods come down through the
  ceiling, and each one works a steel slide in a bed of others, notched so
  that one can move only when the rest allow it. At the end, under lever 7,
  is an iron box with a magnet in it. The door is east.

  phrase detail while the rusty slide is dry:
    The slide for lever 6 is red with rust.

create the Level Crossing
  a room
  in the Lineside
  east to the Crossing Garden
  southwest to the Station Yard

  The lane crosses the line here between two white gates. The signal box
  is south, its windows yellow in the fog. A garden gate stands east, and
  the lane bends southwest to the station yard.

create the Crossing Garden
  a room
  in the Lineside

  A strip of garden kept by whoever has the early turn. Sprouts stand in
  rows with fog on them, and there is a bench made of old sleepers. The
  crossing is west.

create Platform One
  a room
  in the Lineside
  west to the Booking Hall
  south to the South End
  up to the Footbridge

  The main platform, with gas lamps going away into the fog one behind
  another. The booking hall is west and the platform runs on south. An
  iron footbridge goes up and over the line, and the signal box is north.

create the South End
  a room
  in the Lineside
  west to the Waiting Room
  south to the Lamp Room

  The south end of platform one, under the last of the canopy. The waiting
  room is west, with a light in it. The lamp room is a brick hut to the
  south.

create the Waiting Room
  a room

  A small brown room with a fire in the grate, a horsehair bench and a
  picture of somewhere sunny. The platform is east.

create the Lamp Room
  a room

  Paraffin, wicks and rag. Signal lamps stand on the shelves in rows,
  each with its number. The way out is north.

create the Booking Hall
  a room
  north to the Stationmaster's Office
  south to the Refreshment Room
  west to the Station Yard

  A bare hall with a shuttered ticket window. The stationmaster's office
  is north, the refreshment room is south, the yard is west and platform
  one is east.

create the Stationmaster's Office
  a room

  A tidy office with the stationmaster not in it. It is his lodge night. A
  desk faces the door, and beside it is a notice board. The hall is south.

create the Refreshment Room
  a room

  A counter, an urn, and three tables with clean cloths and nobody at
  them. The hall is north.

create the Station Yard
  a room
  in the Lineside
  south to the Porters' Room

  A cobbled yard where the carrier's cart stands in the daytime. The
  booking hall is east and the porters' room is south. The lane goes
  northeast to the crossing.

create the Porters' Room
  a room

  Two chairs, a stove and a row of caps on pegs. The yard is north.

create the Footbridge
  a room
  in the Lineside
  east to Platform Two

  The top of the footbridge. On a clear night you can see both ways for a
  mile. Tonight you can see the handrail. Platform one is down the west
  steps, and platform two is down the east.

  west to Platform One, one-way

create Platform Two
  a room
  in the Lineside
  south to the Horse Dock
  east to the Goods Yard

  The branch platform, narrower and darker than the other. The footbridge
  is west, the horse dock is south, and a gate leads east into the goods
  yard.

  phrase detail while the branch train is in the Platform Two:
    The branch train stands at the platform, three lit coaches, breathing.

create the Horse Dock
  a room
  in the Lineside

  A short high platform with a ramp, for loading horses. Platform two is
  north.

create the Goods Yard
  a room
  in the Lineside
  north to the Goods Shed through the sliding door
  east to the Quarry Siding

  Wet setts and buffer stops. The goods shed is north, behind a sliding
  door. The quarry siding is east, and a gate goes west to platform two.

  phrase detail while the goods train is in the Goods Yard:
    The goods train stands in the loop beyond the wall, simmering.

create a sliding door
  a door, singular, openable

  Tarred planks on an iron runner.

create the Goods Shed
  a room

  A long dim shed with a crane in the roof and very little under it. The
  door is south.

create the Quarry Siding
  a room
  in the Lineside
  admits: the trolley
  north to the Sand Drag
  east to the Viaduct
  east is blocked while the player is not on the trolley: no-footway

  The place where the quarry line comes in. A dead-end track goes off
  north into a bed of sand, through a set of points. East, the line runs
  out on to the viaduct, with no path beside it. The goods yard is west.

create the Sand Drag
  a room
  in the Lineside

  A track that runs into a long bed of sand and stops. A thing that comes
  in here fast goes no further. The siding is south.

  phrase detail while the runaway wagon is sanded:
    A stone wagon lies in it up to the axles.

create the Viaduct
  a room
  in the Lineside
  admits: the trolley
  east to the Cutting

  Two rails on eleven brick arches. There is no footway and no wall, and
  the fog comes up from underneath. The line goes on east to a cutting and
  west to the siding.

create the Cutting
  a room
  in the Lineside
  admits: the trolley
  north to the Platelayers' Hut
  west is blocked while the player is not on the trolley: no-footway

  The line goes east between chalk walls towards the quarry. A path of
  old sleepers leads north to a hut with a stovepipe. The viaduct is west.

create the Platelayers' Hut
  a room

  A hut made of sleepers, with a cold stove, a plank to sit on and a shelf.
  The cutting is south.

## The box.

create a frame aka lever frame, levers, plates
  a thing, singular, scenery
  in the Operating Floor
  states: puzzling, explained

  Eight levers in a row, each with a number and a brass plate. Upright is
  normal, and pulled over is reversed.

  on the player examining
    phrase frame-looks
    each frame-lever
      phrase lever-stands-normal with plate = the match's plate and lever = the match when the match is normal
      phrase lever-stands-reversed with plate = the match's plate and lever = the match when the match is reversed

create an express lever aka lever 1, 1, lever one, express signal
  a thing, singular, scenery, pullable, pushable, lever with plate 1
  in the Operating Floor

  Painted red. The plate says: 1, EXPRESS SIGNAL. 8 TO BE PULLED. 4 AND 6
  TO BE NORMAL.

  on the player pulling while the express lever is reversed
    refuse already-reversed

  on the player pulling while express-not-given
    refuse no-train-given

  on the player pulling while the gate lever is not reversed
    refuse held-by-the-gates

  on the player pulling while the loop lever is not normal
    refuse held-by-the-loop

  on the player pulling while the junction lever is not normal
    refuse held-by-the-junction

  after the player pulling
    phrase express-pulled-off-early when the express is coming
    win the-road-is-clear when the express is freed

  on the player pushing while the express lever is normal
    refuse already-normal

create a goods lever aka lever 2, 2, lever two of levers two, goods signal
  a thing, singular, scenery, pullable, pushable, lever with plate 2
  in the Operating Floor

  Painted red. The plate says: 2, GOODS SIGNAL. 8 AND 5 TO BE PULLED.

  on the player pulling while the goods lever is reversed
    refuse already-reversed

  on the player pulling while the gate lever is not reversed
    refuse held-by-the-gates

  on the player pulling while the bolt lever is not reversed
    refuse held-for-want-of-the-bolt

  on the player pulling while the story is not goods-taken
    refuse no-train-given

  after the player pulling
    change the story to goods-coming
    start drawing-in

  on the player pushing while the goods lever is normal
    refuse already-normal

create a branch lever aka lever 3, 3, lever three, branch signal
  a thing, singular, scenery, pullable, pushable, lever with plate 3
  in the Operating Floor

  Painted red. The plate says: 3, BRANCH SIGNAL. 6 TO BE PULLED.

  on the player pulling while the branch lever is reversed
    refuse already-reversed

  on the player pulling while the junction lever is not reversed
    refuse held-for-want-of-the-junction

  on the player pulling while the story is not branch-taken
    refuse no-train-given

  after the player pulling
    change the story to branch-coming
    start running-in

  on the player pushing while the branch lever is normal
    refuse already-normal

create a loop lever aka lever 4, 4, lever four, loop points
  a thing, singular, scenery, pullable, pushable, lever with plate 4
  in the Operating Floor

  Painted black. The plate says: 4, LOOP POINTS. 5 AND 1 TO BE NORMAL.

  on the player pulling while the loop lever is reversed
    refuse already-reversed

  on the player pulling while the express lever is not normal
    refuse held-by-the-express

  on the player pushing while the loop lever is normal
    refuse already-normal

  on the player pushing while the bolt lever is not normal
    refuse held-by-the-bolt

create a bolt lever aka lever 5, 5, lever five, loop bolt
  a thing, singular, scenery, pullable, pushable, lever with plate 5
  in the Operating Floor

  Painted blue. The plate says: 5, LOOP BOLT. 4 TO BE PULLED.

  on the player pulling while the bolt lever is reversed
    refuse already-reversed

  on the player pulling while the loop lever is not reversed
    refuse held-for-want-of-the-loop

  on the player pushing while the bolt lever is normal
    refuse already-normal

  on the player pushing while the goods lever is not normal
    refuse held-by-the-goods

  on the player pushing while goods-coming
    refuse train-on-the-points

create a junction lever aka lever 6, 6, lever six of levers six, junction points
  a thing, singular, scenery, pullable, pushable, stiff-looking, lever with plate 6
  in the Operating Floor

  Painted black. The plate says: 6, JUNCTION POINTS. 1 AND 3 TO BE NORMAL.

  on the player pulling while the junction lever is reversed
    refuse already-reversed

  on the player pulling while the express lever is not normal
    refuse held-by-the-express

  on the player pulling while the rusty slide is dry
    refuse junction-stiff

  on the player pushing while the junction lever is normal
    refuse already-normal

  on the player pushing while the branch lever is not normal
    refuse held-by-the-branch

  on the player pushing while branch-coming
    refuse train-on-the-points

create a drag lever aka lever 7, 7, lever seven, sand drag points
  a thing, singular, scenery, pullable, pushable, lever with plate 7
  in the Operating Floor

  Painted black, with a white band. The plate says: 7, SAND DRAG POINTS.
  LOCKED BY THE QUARRY LINE.

  on the player pulling while the drag lever is reversed
    refuse already-reversed

  on the player pulling while the lever lock is not open
    refuse held-by-the-quarry-line

  after the player pulling
    phrase drag-set

  on the player pushing while the drag lever is normal
    refuse already-normal

  on the player pushing while the runaway wagon is running
    refuse leave-the-drag

create a gate lever aka lever 8, 8, lever eight, crossing gates lever
  a thing, singular, scenery, pullable, pushable, lever with plate 8
  in the Operating Floor

  Painted brown. The plate says: 8, CROSSING GATES. 1 AND 2 TO BE NORMAL.

  on the player pulling while the gate lever is reversed
    refuse already-reversed

  on the player pushing while the gate lever is normal
    refuse already-normal

  on the player pushing while the express lever is not normal
    refuse held-by-the-express

  on the player pushing while the goods lever is not normal
    refuse held-by-the-goods

  on the player pushing while goods-coming
    refuse train-on-the-points

create a block bell aka bell
  a thing, singular, scenery
  in the Operating Floor
  states: puzzling, explained

  A brass bell on a wooden case. Marl Cross rings it from four miles off,
  and it is the only voice he has.

  on every turn while quiet and one chance in 2
    play sound attention-bell

create a tapper aka key tapper, bell tapper
  a thing, singular, scenery, pushable
  in the Operating Floor

  A brass key like a telegraphist's. What you tap here rings at Marl
  Cross. You could ring 1, or ring 3, or ring 2-1, or any code on the card.

  on the player pushing, touching
    phrase how-to-ring

create a block shelf aka shelf
  a thing, singular of shelves, scenery
  in the Operating Floor

  Polished by thirty years of elbows. The bell, the tapper and the quarry
  gong stand on it.

create a quarry gong aka gong
  a thing, singular, scenery
  in the Operating Floor

  It strikes when wheels go over a treadle at the top of the quarry line.
  In eleven days you have heard it only when the stone train ran.

create a code card aka card, codes
  a thing, singular, scenery
  in the Operating Floor
  states: gapped, doubted, completed

  on the player examining
    phrase card-reads
    phrase card-gap when gap-in-the-card
    phrase card-whole when the code card is completed

  on the player reading
    phrase card-reads
    phrase card-gap when gap-in-the-card
    phrase card-whole when the code card is completed

create a day book aka train book
  a thing, singular, scenery, readable
  in the Operating Floor

  Every train that has passed the box, ruled and timed in Eames's hand. The
  last line is unfinished.

create some box stairs aka stairs
  a thing, plural of box stair, scenery
  in the Operating Floor and the Foot of the Box

  Steep, and worn in the middle.

create a stool
  a supporter, singular, scenery, enterable
  in the Operating Floor

  Eames's stool. You have never seen him sit on it with a train about.

## Trains and wagons, which are mostly heard.

create an express
  a thing, singular
  states: waiting, coming, held, freed

  The express is somewhere north, in the fog.

create a runaway wagon aka stone wagon, wagon
  a thing, singular, scenery
  states: loaded, running, sanded

  A stone wagon with half a ton of sand over its wheels. The coupling hook
  has sheared through.

create a goods train aka goods
  a thing, singular, scenery

  Forty wagons, with sheets roped over them, and the engine out of sight.

create a branch train aka coaches
  a thing, singular, scenery

  Three coaches and a small engine. Nobody has got off.

## Under the box.

create a rusty slide aka slide, slide 6
  a thing, singular, scenery, bearing
  in the Locking Room

  The slide under lever 6.

  phrase detail while the rusty slide is dry:
    It is bone dry and red with rust.

  phrase detail while the rusty slide is oiled:
    It shines with oil, and moves when you push it.

create a lever lock aka lock, iron box, magnet, electric lock
  a thing, singular, scenery
  in the Locking Room
  states: magnetised, slack, open

  An iron box under lever 7, with LEVER 7. ELECTRIC LOCK. DO NOT INTERFERE
  painted on it. When there is anything on the quarry line the magnet
  grips the pin, and the pin holds the lever.

  phrase detail while the lever lock is slack:
    The needle on its face has dropped to FREE.

  phrase detail while the lever lock is open:
    It hangs open, with nothing in it.

create a lead seal aka seal, wire, seal wire
  a thing, singular, scenery, sealed
  in the Locking Room

  A loop of wire through the head of the pin, closed with a lead seal.

  phrase detail while the lead seal is intact:
    It has never been broken.

  phrase detail while the lead seal is parted:
    The wire hangs in two ends.

create a locking pin aka pin
  a thing, singular, pullable
  in the Locking Room

  A steel pin as long as your hand, with a ring in its head.

  on the player taking while the lead seal is intact
    refuse seal-in-the-way

  on the player taking while the lever lock is magnetised
    refuse magnet-grips

  on the player pulling
    phrase draw-it-out

create some slides aka rods, iron rods, notches
  a thing, plural, scenery
  in the Locking Room
  states: puzzling, explained

  A box of steel arguments. Whoever cut these notches thought of every
  mistake a tired man could make, and made each one impossible.

## Things to carry.

create a locking room key
  a thing, singular, yours-to-keep

  A brass key on a loop of signal wire.

create an oil can aka oil
  a thing, singular, yours-to-keep
  in the Lamp Room

  A can with a long spout, half full.

create a hand lamp aka lamp
  a thing, singular, light-source, starts lit, yours-to-keep
  in the Operating Floor

  A signaller's hand lamp, with a red glass and a green one to turn round.

create a green flag aka flag
  a thing, singular, yours-to-keep
  in the Operating Floor

  Rolled round its stick. Nobody will see it tonight.

create a mug of tea aka mug, tea
  a thing, singular of mugs of tea

  Thick white china, and tea the colour of a brick, with four sugars in it.

  on the player drinking
    refuse not-your-tea

  on the player giving the mug of tea to Jessop
    refuse not-your-tea

  after the player giving the mug of tea to Eames
    phrase eames-drinks
    change Eames to rallied
    move the mug of tea offstage
    move the locking room key to the player

create a consignment label aka label, consignment
  a thing, singular
  readable with text "TRASK. ONE HORSE BOX, LOADED. TO TRAVEL BY THE BRANCH TRAIN."

  on the player giving the consignment label to Eames
    refuse not-for-eames

  after the player giving the consignment label to Jessop
    phrase jessop-has-label

  on the player examining
    phrase label-looks

create an old register aka register, old book, book
  a thing, singular, readable, yours-to-keep
  in the Platelayers' Hut
  states: forgotten, spoken-of

  A signal box register for 1921, with a boot print on the cover.

  on the player reading
    phrase register-reads
    change the code card to completed

  on the player examining
    phrase register-reads
    change the code card to completed

  on the player remembering
    phrase register-remembered when the code card is completed
    phrase register-unread when not the code card is completed

create a shunting pole aka pole
  a thing, singular, yours-to-keep
  in the Goods Shed

  An ash pole with a hook on the end. Jessop will tell you it is a skilled
  man's tool.

create a newspaper aka paper
  a thing, singular
  in the Porters' Room

  Yesterday's. Jessop has done half the crossword, in ink, wrongly.

create an enamel cup aka cup
  a thing, singular
  in the Platelayers' Hut

  Blue enamel, chipped, with a drowned moth in it.

create a trolley aka hand trolley, platelayers' trolley
  a vehicle, singular
  in the Quarry Siding
  movement: streets
  carries: on
  drive: player
  commands: compass

  Four small wheels, a deck of planks, and a see-saw handle to pump it
  along by. The platelayers cross the viaduct on it.

  on the player exiting while the player is in the Viaduct
    refuse nowhere-to-stand

## What the notice says.

create a special notice aka notice, special traffic notice
  a thing, singular, scenery
  in the Stationmaster's Office

  on the player examining
    phrase notice-reads

  on the player reading
    phrase notice-reads

## Scenery.

create a fog
  a thing, singular, scenery
  in the Lineside

  It has a taste of coal in it.

create some rails aka line, track, main line
  a thing, plural of rail, scenery
  in the Lineside

  Wet, and bright for a yard or two.

create some windows
  a thing, plural, scenery
  in the Operating Floor

  You can see yourself in them, looking worried.

create some crossing gates aka gates, white gates
  a thing, plural, scenery
  in the Level Crossing

  phrase detail while the gate lever is normal:
    They stand across the line, and the lane is open.

  phrase detail while the gate lever is reversed:
    They stand across the lane, locked, and the line is open.

create some sprouts aka rows of sprouts
  a thing, plural of sprout, scenery
  in the Crossing Garden

  Eames's sprouts. He says the smoke is good for them.

create a bench of sleepers aka bench, sleepers
  a supporter, singular of benches of sleepers, scenery, enterable
  in the Crossing Garden

  Two old sleepers on bricks.

create some gas lamps aka lamps
  a thing, plural of gas lamp, scenery
  in the Platform One

  Each has its own small ball of fog.

create a fire aka grate
  a thing, singular, scenery
  in the Waiting Room

  Jessop has built it up well.

create a picture
  a thing, singular, scenery
  in the Waiting Room

  A bay, a parasol and a very blue sea. COME TO THE COAST.

create a horsehair bench aka bench
  a supporter, singular of horsehair benches, scenery
  in the Waiting Room

  It prickles through a blanket.

create some signal lamps aka lamps, shelves
  a thing, plural of signal lamp, scenery
  in the Lamp Room

  Trimmed and filled. Eames sees to it on Sundays.

create a ticket window aka shutter
  a thing, singular, scenery
  in the Booking Hall

  Shut since the ten to six.

create a desk
  a supporter, singular, scenery
  in the Stationmaster's Office

  Everything on it is square to everything else.

create a notice board aka board
  a thing, singular, scenery
  in the Stationmaster's Office

  Green baize. One notice is pinned to it, headed SPECIAL TRAFFIC.

create an urn aka counter, tea urn
  a thing, singular, scenery
  in the Refreshment Room
  states: full, poured

  It ticks to itself as it keeps hot.

create a stove
  a thing, singular, scenery
  in the Porters' Room

  Jessop's chair has been pulled as near it as a chair will go.

create some caps aka pegs
  a thing, plural of cap, scenery
  in the Porters' Room

  One for every porter there used to be.

create a grey mare aka mare, horse
  a thing, singular, scenery
  in the Horse Dock

  A grey nose at the top of the horse box door, and one calm eye.

create a horse box
  a thing, singular, scenery, horse-wagon, porters-work
  in the Horse Dock

  A railway horse box: a short maroon wagon with a padded stall, and a
  little compartment for the groom.

create a crane
  a thing, singular, scenery
  in the Goods Shed

  It has not lifted anything since the summer.

create a cold stove aka stove, stovepipe
  a thing, singular, scenery
  in the Platelayers' Hut

  Laid ready with sticks. They have been short of paper.

create some arches
  a thing, plural of arch, scenery
  in the Viaduct

  You take them on trust.

create some drag points aka points, set of points, dead-end track, siding track
  a thing, plural of drag point, scenery
  in the Quarry Siding

  They are worked from the box, by a rod that goes off into the fog. That is
  lever 7.

  phrase detail while the drag lever is normal:
    They are set for the main line.

  phrase detail while the drag lever is reversed:
    They are set for the sand.

create some brick arches of the viaduct aka viaduct
  a thing, plural of brick arch of the viaduct, scenery
  in the Quarry Siding

  You can see one arch of it, and guess the rest.

create a handrail
  a thing, singular, scenery
  in the Footbridge

  Cold and wet.

create a ramp
  a thing, singular, scenery
  in the Horse Dock

  It has bars nailed across it to give a hoof something to push against.

create some tables aka cloths, clean cloths
  a thing, plural of table, scenery
  in the Refreshment Room

  Laid for a crowd that comes on Saturdays.

create some chairs aka chair
  a thing, plural of chair, scenery
  in the Porters' Room

  One is Jessop's. Nobody has the other.

create a shed roof aka roof
  a thing, singular of shed roofs, scenery
  in the Goods Shed

  It keeps out most of the rain.

create a sand
  a thing, singular of sands, scenery
  in the Sand Drag

  Coarse, wet and deep.

## The people.

create Signaller Eames aka eames, signaller
  a person
  pronouns he
  in the Waiting Room
  states: faint, rallied
  mood resigned
  answers honestly

  A long grey man on a short bench, with Jessop's coat over him.

  phrase detail while Eames is faint:
    He has breath for about half a sentence at a time.

  phrase detail while Eames is rallied:
    There is some colour in his face, and both his hands are round the
    warm place where the mug was.

  default responses
    no answer:
      phrase eames-not-twice
      phrase eames-told-frame when the frame is explained
      phrase eames-told-bells when the block bell is explained
      phrase eames-told-card when the old register is spoken-of
      phrase eames-told-seal when the slides is explained

create Jessop aka porter
  a person
  pronouns he
  in the Porters' Room
  mood content
  never breaks a promise

  A broad man in a waistcoat, who has never been seen to run.

  on every turn while branch-in and Jessop is here and Jessop has the consignment label and Jessop is not in the Horse Dock
    phrase jessop-goes-on

  goal couple-up, high
    active when Jessop has the consignment label and branch-in
    move to the Horse Dock
    couple the horse box

  when Jessop moves, while Jessop is here
    phrase jessop-arrives

create Lady Trask aka lady, trask
  a person, touchy, takes-nothing
  pronouns she
  in the Horse Dock
  states, reversible: distant, offended, civil, satisfied
  mood calm

  A tall woman in a mackintosh, holding the horse box door as though
  somebody meant to take it from her.

  influence hauteur, passive, room
    makes mood nervous
    phrase trask-looks-you-over on witnessed

create Fireman Hobday aka fireman, hobday
  a person, takes-nothing, listener
  pronouns he
  in the Operating Floor
  mood content

  A small man, black to the eyes. The rules send him up here whenever his
  train is stopped at a signal, so that nobody can forget it.

  on every turn while goods-on-the-main and Hobday is here and one chance in 6
    phrase hobday-reminds

  after hearing the attention-bell, once
    phrase hobday-on-the-bell

  goal back-to-the-engine, high
    active when goods-in
    act hobday-goes
    move to the Goods Yard

create Miss Orchard aka orchard
  a person, takes-nothing
  pronouns she
  in the Refreshment Room
  mood cheerful

  A quick, round woman in a very white apron.

create trainee
  a person
  playable
  starts in the Operating Floor

  You are eighteen, and your collar is too big.

## What they say.

define conversation the-frame for Eames, passive
  about "the levers", "the frame", "the goods road", "the points", "the bolt"
  beat:
    phrase eames-frame-half
  on resuming:
    phrase eames-picks-it-up
  conclusion:
    phrase eames-frame-whole
    change the frame to explained

define conversation the-bells for Eames, passive
  about "the bell", "the bells", "marl cross", "the trains"
  beat:
    phrase eames-bells-half
  on resuming:
    phrase eames-picks-it-up
  conclusion:
    phrase eames-bells-whole
    change the block bell to explained

define conversation the-torn-line for Eames, passive
  about "the card", "the code", "the missing code", "the register", "the runaway"
  beat:
    phrase eames-card-half
  on resuming:
    phrase eames-picks-it-up
  conclusion:
    phrase eames-card-whole
    change the old register to spoken-of

define conversation the-seal for Eames, passive
  about "lever 7", "the sand drag", "the seal", "the pin", "the lock"
  beat:
    phrase eames-seal-half
  on resuming:
    phrase eames-picks-it-up
  conclusion:
    phrase eames-seal-whole
    change the slides to explained

define topics for Eames
  about "the locking room", "the locking room key", "the key", "lever 6", "the junction":
    phrase eames-key-half when Eames is faint
    phrase eames-key-given when Eames is rallied
  about "tea", "himself", "illness":
    phrase eames-tea-wanted when Eames is faint
    phrase eames-tea-had when Eames is rallied
  about "jessop":
    phrase eames-on-jessop
  about "lady trask", "horse box":
    phrase eames-on-trask

define greetings for Eames
  first time:
    phrase eames-hello
  on return:
    phrase eames-again

define topics for Jessop
  about "horse box", "label", "lady trask", "mare":
    phrase jessop-wants-label when not Jessop has the consignment label
    phrase jessop-has-label when Jessop has the consignment label
  about "eames", "signaller eames":
    phrase jessop-on-eames
  about "key", "locking room":
    phrase jessop-on-key
  about "oil", "oil can", "lever 6":
    phrase jessop-on-oil

define greetings for Jessop
  first time:
    phrase jessop-hello
  on return:
    phrase jessop-again

define topics for Lady Trask
  about "mare", "grey mare", "horse", "her horse":
    phrase trask-cold when Lady Trask is offended
    phrase trask-on-the-mare when Lady Trask is distant
    phrase trask-still-on-the-mare when Lady Trask is civil or Lady Trask is satisfied
    change Lady Trask's mood to cheerful when Lady Trask is distant
    change Lady Trask to civil when Lady Trask is distant
  about "branch train", "horse box", "label", "consignment label":
    phrase trask-cold when Lady Trask is offended
    phrase trask-will-not-be-told when Lady Trask is distant
    phrase trask-gives-way when Lady Trask is civil
    phrase trask-has-given when Lady Trask is satisfied
    move the consignment label to the player when Lady Trask is civil
    change Lady Trask's mood to angry when Lady Trask is distant
    change Lady Trask to satisfied when Lady Trask is civil
    change Lady Trask to offended when Lady Trask is distant
  about "express":
    phrase trask-cold when Lady Trask is offended
    phrase trask-on-the-express when Lady Trask is not offended

define greetings for Lady Trask
  first time:
    phrase trask-hello
  on return:
    phrase trask-again

define manner for Lady Trask
  when Lady Trask is cheerful:
    beat "She rubs the grey nose with one knuckle."
    beat "The mare blows, and she very nearly smiles."
  when Lady Trask is angry:
    voice cold

define topics for Fireman Hobday
  about "goods", "his train", "goods train", "rule", "rules":
    phrase hobday-on-the-goods
  about "order", "trains", "branch train", "express":
    phrase hobday-on-the-order
  about "levers", "frame":
    phrase hobday-on-levers
  about "runaway", "quarry", "wagon", "gong":
    phrase hobday-on-the-quarry

define greetings for Fireman Hobday
  first time:
    phrase hobday-hello
  on return:
    phrase hobday-again

define topics for Miss Orchard
  about "eames", "signaller eames", "tea", "illness", "mug":
    phrase orchard-pours when tea-is-owed
    phrase orchard-has-poured when not tea-is-owed
    move the mug of tea to the player when tea-is-owed
    change the urn to poured when tea-is-owed
  about "lady trask":
    phrase orchard-on-trask
  about "platelayers", "hut", "ganger":
    phrase orchard-on-platelayers

define condition tea-is-owed: the urn is full

define greetings for Miss Orchard
  first time:
    phrase orchard-hello
  on return:
    phrase orchard-again

## The words.

define phrase jessop-goes-on, stopping
  Jessop goes on ahead with the label in his waistcoat pocket, at exactly
  the pace of a man who has been told to hurry before.
or
  Jessop goes on ahead.

override message pulling-pulled
  {capitalize the target} comes over with a crash, and the catch drops home.

override message pushing-pushing-does-nothing
  Nothing comes of pushing {the target}.

override message pushing-button-pushed
  You ease {the target} back, and the catch drops home.

define phrases en-US
  no-tapper:
    The tapper is up in the signal box.
  how-to-ring:
    Three beats would be ring 3. Two beats, a pause and one more would be
    ring 2-1. The card has the rest.
  code-silent:
    You tap it out. Nothing comes back. Marl Cross does not answer what he
    does not understand.
  no-such-train:
    You tap it out. Marl Cross sends one doubtful beat. He has no such
    train, or not one that is any business of yours yet.
  marl-offers:
    You tap once. For a moment there is only fog. Then Marl Cross offers
    you everything he has, slowly, with a rest after each: three beats;
    then one, a pause, and three; then four. After that he waits for you
    to give one of them back.
  marl-present:
    You tap once, and he taps once. He is there.
  wants-one-first:
    Marl Cross answers with one beat, louder. He has been calling for
    attention and would like some first.
  goods-accepted:
    You send three beats. Marl Cross sends three back. The goods is yours,
    once you have made a road into the loop for it.
  goods-already:
    Marl Cross has no more goods for you tonight.
  six-for-the-goods:
    You send it, and six quick beats come back: obstruction danger. The
    goods train is still on the main line, across everybody's road. Nothing
    else can come until it is in the loop and you have rung 2-1 for it.
  branch-accepted:
    You send one, pause, three. Marl Cross sends one, pause, three. The
    branch train is yours, once the junction is set for it.
  branch-already:
    Marl Cross has given you the only branch train there is.
  six-for-the-branch:
    You send it, and six quick beats come back: obstruction danger. The
    branch train crosses the express's road at the junction. It has to be
    in, and out again, and rung clear with 2-1, before the express can
    come.
  gap-stops-you:
    Your hand stops over the tapper. There is still a gap in the card. If
    something runs away tonight on the right line, you will not know how to
    say so. Eames would never take an express with a code he could not
    read. You could find it first; or you could ring 4 again and hope.
  express-accepted:
    You send four beats. Marl Cross sends four back, very evenly, like a
    man putting down something heavy. The express is coming.
  express-already:
    You have already taken the express.
  goods-given-clear:
    Two beats, a pause, one. Marl Cross repeats it. The goods is off his
    mind and off your main line.
  branch-given-clear:
    Two beats, a pause, one. Marl Cross repeats it. The junction is empty.
  branch-still-here:
    Not yet. The branch train is still standing in platform two. It will
    not go until the horse box is on it.
  express-let-go:
    Two beats, a pause, one: the line is clear. Marl Cross repeats it, and
    then, after a long breath, sends you two beats more. The express has
    passed him. It wants only a signal.
  nothing-to-clear:
    There is nothing to ring clear.
  six-holds-express:
    You throw signal 1 back in case, and send six quick beats: obstruction
    danger. Six come back. The express will stop at Marl Cross. But the
    lock on lever 7 has not made a sound. Six tells him that something is
    in the way. It does not tell him what is coming, or on which line.
  six-already:
    He knows. The express is standing at Marl Cross. What he does not know
    is what is coming.
  six-for-nothing:
    You think better of it. Nothing is in the way that he does not already
    know about.
  right-line-sent:
    Four. Five. Five. You throw signal 1 back while the last beat is still
    sounding. For three seconds nothing happens. Then it comes back to you
    exactly, four, five, five: vehicles running away on the right line. The
    express will be held at Marl Cross.
  wrong-line-sent:
    You send two, five, five. Marl Cross sends it back slowly, as if he
    were frowning. Wrong line? Nothing is coming at him on the wrong line,
    and he does nothing about it.
  no-runaway:
    Nothing has run away. It is not a code to practise with.
  already-reversed:
    That lever is pulled over already.
  already-normal:
    That lever is normal already.
  no-train-given:
    The handle comes an inch and stops. A signal will not clear for a
    train you have not been given. That is a matter for the bell.
  held-by-the-gates:
    The handle comes an inch and stops. Lever 8 is holding it: the gates
    are not locked across the lane.
  held-by-the-loop:
    The handle comes an inch and stops. Lever 4 is holding it: the points
    are still set for the loop.
  held-by-the-junction:
    The handle comes an inch and stops. Lever 6 is holding it: the
    junction is still set for the branch.
  held-for-want-of-the-bolt:
    The handle comes an inch and stops. Lever 5 is holding it: the loop
    points have not been bolted.
  held-for-want-of-the-loop:
    The handle comes an inch and stops. Lever 4 is holding it. There is
    nothing to bolt until the points are over.
  held-for-want-of-the-junction:
    The handle comes an inch and stops. Lever 6 is holding it: the
    junction is not set for the branch.
  held-by-the-express:
    The handle does not stir. Lever 1 is holding it, the express signal
    being pulled off.
  held-by-the-goods:
    The handle does not stir. Lever 2 is holding it, the goods signal
    being pulled off.
  held-by-the-branch:
    The handle does not stir. Lever 3 is holding it, the branch signal
    being pulled off.
  held-by-the-bolt:
    The handle does not stir. Lever 5 is holding it: the points are bolted.
  held-by-the-quarry-line:
    You put your whole weight on it and it does not stir. The lock on 7
    is not another lever. It is in the locking room, and it holds the
    points still whenever there is something on the quarry line. That is
    quite right, except when it is quite wrong.
  train-on-the-points:
    Not with a train going over them.
  junction-stiff:
    Nothing is locking it, but it will not go. It grates and sticks. The
    trouble is under the floor, where the slides are.
  drag-set:
    Outside, a long way off, the points go over. The quarry line now leads
    into the sand.
  leave-the-drag:
    Leave it where it is. It is the only thing between that wagon and the
    main line.
  express-pulled-off-early:
    Somewhere north an arm drops, and the express has a clear road into
    whatever is coming down the quarry line.
  frame-looks:
    Eight levers in a row. A signal can be pulled only when everything
    under it is right, and nothing under it can be moved until the signal
    is put back. Each plate says what its lever needs.
  lever-stands-normal:
    {bare plate}, {the lever}: normal.
  lever-stands-reversed:
    {bare plate}, {the lever}: reversed.
  card-reads:
    CALL ATTENTION, 1. GOODS TRAIN, 3. ORDINARY PASSENGER, 3-1. BRANCH
    PASSENGER, 1-3. EXPRESS PASSENGER, 4. TRAIN ENTERING SECTION, 2. TRAIN
    OUT OF SECTION, LINE CLEAR, 2-1. OBSTRUCTION DANGER, 6. VEHICLES
    RUNNING AWAY ON WRONG LINE, 2-5-5.
  card-gap:
    The last line is VEHICLES RUNNING AWAY ON RIGHT LINE, and where its
    number should be the corner has been torn off.
  card-whole:
    On the torn line, VEHICLES RUNNING AWAY ON RIGHT LINE, you know now
    that the number is 4-5-5.
  oiled-already:
    It has had enough.
  nothing-to-oil-with:
    You have no oil.
  needs-no-oil:
    That does not need oil.
  not-the-lever:
    The lever is clean and bright. What sticks is below the floor, where
    the slide is.
  slide-takes-oil:
    You run oil along the slide and work it with your thumb until the red
    comes off. It begins to move, first a hair, then an inch.
  not-to-be-coupled:
    That does not couple to anything.
  porters-work-only:
    You would lose a finger. Coupling is Jessop's work.
  jessop-couples:
    Jessop reads the label through twice, ducks under the buffers, and
    drops the coupling over the hook with a clank.
  no-offence:
    There is nothing to be sorry about.
  seal-gone:
    It is broken already.
  seal-parts:
    You twist the wire until it parts. In thirty years Eames has never
    broken that seal.
  seal-in-the-way:
    The pin will not lift. The wire of the lead seal runs through its head.
  magnet-grips:
    You pull at the ring, and the magnet holds the pin as if it were
    welded there. Marl Cross has not let it go.
  draw-it-out:
    You could take it, if nothing were holding it.
  lock-goes-slack:
    And from under the floor, below lever 7, comes a click.
  lock-falls-open:
    The iron box drops open. Over your head, lever 7 gives a small shake,
    like a dog let off a lead.
  better-keep-it:
    You had better hang on to that.
  not-for-them:
    {capitalize the recipient} looks at it, and then at you, and does not
    take it.
  not-for-eames:
    Eames has not the strength to hold it, let alone read it. A label is
    for the porter.
  not-your-tea:
    This is for Eames.
  no-footway:
    There is no footway on the viaduct, only the rails, the edge and the
    fog. Nobody walks it. The platelayers ride.
  nowhere-to-stand:
    There is nowhere to get off that is not eighty feet up.
  register-reads:
    You turn the damp pages. 9 NOV 1921, 6.40 P.M. TWO WAGONS AWAY FROM
    QUARRY ON RIGHT LINE. SENT 4-5-5 TO MARL CROSS, WHO LET GO THE LOCK ON
    7. BROKE SEAL AND DREW PIN. TURNED WAGONS INTO SAND DRAG 6.52. NOBODY
    HURT. SEAL REPLACED. The hand is Eames's, only younger. You say the
    number over until you have it: four, five, five.
  register-remembered:
    Four, five, five. Break the seal, draw the pin, turn it into the sand.
  register-unread:
    An old register from the box. You have not read it.
  label-looks:
    TRASK. ONE HORSE BOX, LOADED. TO TRAVEL BY THE BRANCH TRAIN. She has
    crossed out EXPRESS and written over it. It is for the porter.
  notice-reads:
    TONIGHT. 1. THE GOODS TO STAND IN THE LOOP BEFORE ANYTHING ELSE IS
    TAKEN. 2. THE BRANCH TRAIN TO PLATFORM TWO, WHERE ONE HORSE BOX, LADY
    TRASK, IS TO BE ATTACHED. NO VEHICLE TO BE ATTACHED WITHOUT ITS LABEL.
    3. THE EXPRESS TO PASS WHEN THE BRANCH TRAIN HAS GONE. EACH TRAIN TO BE
    RUNG CLEAR BEFORE THE NEXT IS TAKEN.
  eames-hello:
    "Who's on the frame?" says Eames. "Nobody? Then what are you doing
    here? Ask me quick, and get back. The levers, the bells, that card
    with the torn corner."
  eames-again:
    "Still here?" says Eames. "I'm not going anywhere. The trains are."
  eames-picks-it-up:
    "Where had I got to," says Eames.
  eames-frame-half:
    "Gates first," says Eames. "Always the gates. Then for the goods road
    it's points, and after the points it's the..." His eyes close. He has
    not finished, but he might go on.
  eames-frame-whole:
    "The bolt," says Eames. "Points, bolt, signal. Eight, four, five, two.
    And when you put them back, the signal goes first and the points go
    last."
  eames-bells-half:
    "He gives you one," says Eames. "You give him one. Then he'll offer
    you what he's got, and if you want it you..." He has run out of
    breath. He might go on.
  eames-bells-whole:
    "You give it him back," says Eames. "Same beats, same gaps. And when
    it's in, and clear, two and one. He'll give you nothing more till you
    send it. I wouldn't, in his place."
  eames-card-half:
    "I ought to have inked that in," says Eames. "We had one in
    'twenty-one. Two wagons off the quarry. I wrote it all in the
    register, the code and all, and the register went to..." He looks at
    the picture of the sea. He might go on.
  eames-card-whole:
    "To the platelayers," says Eames. "Their ganger wanted something flat
    to press his cap on. It'll be in the hut yet, over the viaduct, if
    they haven't lit the stove with it."
  eames-seal-half:
    "Seven's locked by the quarry line," says Eames. "Anything on that
    line, and she won't stir. Quite right too. Only, if it's a runaway you
    want her to stir. So there's a pin, under a seal, and you can't draw
    it till..." He stops to breathe. He might go on.
  eames-seal-whole:
    "Till Marl Cross lets go of it," says Eames. "He'll do that for the
    one code and no other. Then you break the seal and draw the pin, and
    write down that you did."
  eames-not-twice:
    "One thing at a time," says Eames, "and nothing twice. The levers, the
    bells, the card, the lock on 7. That's all I know that's any use."
  eames-told-frame:
    You remember what he said about the levers: eight, four, five, two.
  eames-told-bells:
    You remember what he said about the bells: give him back what he gives
    you, and then two and one when the train is clear.
  eames-told-card:
    You remember what he said about the card: the old register, in the hut
    over the viaduct.
  eames-told-seal:
    You remember what he said about lever 7: the code, the seal, the pin,
    the lever.
  eames-key-half:
    "The locking room key," says Eames. "It's in my..." He pats the wrong
    pocket, and the other wrong pocket, and gives it up. "I'd be some use
    to you with a cup of tea in me."
  eames-key-given:
    "You've got the key," says Eames. "Mind the third step."
  eames-tea-wanted:
    "Hot," says Eames, "and sweet. Miss Orchard knows how I..."
  eames-tea-had:
    "That's better than the doctor," says Eames.
  eames-drinks:
    Eames drinks half of it straight off, too hot, and shuts his eyes, and
    opens them again as somebody more like himself. "Locking room," he
    says, and this time he finds the pocket. "Lever 6 has been sticking.
    It's the slide underneath that wants oil." He gives you a brass key.
  eames-on-jessop:
    "Best porter on the line," says Eames. "Just don't be in a hurry."
  eames-on-trask:
    "Talk to her about the mare first," says Eames. "Then about the..."
    He waves a hand. You will have to guess the rest.
  jessop-hello:
    "Evening," says Jessop. "Box all right? Good. I carried him the whole
    length of that platform, you know."
  jessop-again:
    "Evening again," says Jessop.
  jessop-wants-label:
    "I'll shift her ladyship's horse box when I've got her ladyship's
    label," says Jessop. "No label, no shift. I gave my word on that to the
    stationmaster in 1919."
  jessop-has-label:
    "Got it," says Jessop, and pats his waistcoat. "As soon as the branch
    train's in, I'll be along. I'll not be running."
  jessop-on-eames:
    "Waiting room," says Jessop. "He went grey as a dishcloth. Somebody
    ought to get him something hot."
  jessop-on-key:
    "Mr Eames has it on him," says Jessop. "He doesn't give it out."
  jessop-on-oil:
    "Lamp room," says Jessop. "Far end of platform one."
  jessop-arrives:
    Jessop comes along at his usual pace.
  trask-looks-you-over:
    Lady Trask looks at your collar.
  trask-hello:
    "At last," says Lady Trask. "I was told the express is the best train,
    and my horse box is to go on the express."
  trask-again:
    "Well?" says Lady Trask.
  trask-on-the-mare:
    "Juniper," says Lady Trask, and her voice changes completely. "She is
    nineteen, and she hates noise. I bred her myself. It is good of you to
    ask. Nobody else has."
  trask-still-on-the-mare:
    "She likes you," says Lady Trask. "She does not like many people."
  trask-will-not-be-told:
    "Am I to be told which train I shall take, by a child in somebody
    else's collar?" says Lady Trask. "I said the express." She turns her back. You
    have offended her, and it would be as well to apologise.
  trask-cold:
    Lady Trask goes on looking at the fog. She is waiting for an apology.
  trask-gives-way:
    You say that the express goes through at seventy with its whistle
    open, and that the branch train is quiet and stops at every gate. Lady
    Trask thinks about it. "For Juniper, then," she says. She crosses out
    a word on the label, writes another, and gives it to you.
  trask-has-given:
    "You have the label," says Lady Trask. "I am told the porter must have
    it."
  trask-on-the-express:
    "It is the best train," says Lady Trask. "I have always been told so.
    I have not asked the mare."
  trask-forgives:
    You say that you spoke out of turn. "Yes," says Lady Trask. "You did."
    But she turns round again.
  hobday-hello:
    "Fireman Hobday, off the goods," says the fireman. "I'm to stand here
    and remind you we're on the main line. So: we're on the main line."
  hobday-again:
    "Still on the main line," says Hobday.
  hobday-reminds:
    "Not to be a nuisance," says Hobday, "but there's forty wagons of ours
    standing on your main line."
  hobday-on-the-bell:
    Hobday lifts a black finger. "There's Marl Cross," he says. "One beat.
    He wants one back."
  hobday-on-the-goods:
    "Rule says when you're held at a signal the fireman walks up to the
    box," says Hobday, "so the signaller can't forget you. It's happened."
  hobday-on-the-order:
    "Us first," says Hobday. "We're across the lot of them. After that
    it's whoever's in the way of whoever's left."
  hobday-on-levers:
    "I shovel," says Hobday. "But I'd read the plates."
  hobday-on-the-quarry:
    "There's no engine up at the quarry tonight," says Hobday. "Nothing
    ought to come off there at all."
  hobday-goes:
    "That's us in, then," says Hobday. "Obliged to you." He goes down the
    stairs to find his engine.
  orchard-hello:
    "Come in out of that," says Miss Orchard. "Who's minding the trains?"
  orchard-again:
    "Back again," says Miss Orchard.
  orchard-pours:
    "Mr Eames ill? And nobody told me?" She has the urn going before you
    finish. "Four sugars. Don't you stop to talk to anybody." She puts a
    mug of tea into your hands.
  orchard-has-poured:
    "Has he had his tea?" says Miss Orchard. "See that he drinks it."
  orchard-on-trask:
    "She was in here at five, asking if I had carrots," says Miss Orchard.
    "For the horse. She's soft as butter about that horse."
  orchard-on-platelayers:
    "Over the viaduct," says Miss Orchard. "They go across on that
    trolley. I wouldn't."
  wagon-in-the-sand:
    It comes out of the fog with no lamp and no brake, a stone wagon, ten
    tons and more. It meets the points, and swings, and is gone to the
    left. There is one long heavy sound, like a wave going up a beach. Then
    there is no sound at all. The sand has it. Marl Cross is still holding
    the express, and will be until you ring the line clear.
  wagon-through:
    The wagon comes out of the fog and goes straight through the junction,
    the crossing and both white gates, and lies down across four sets of
    rails. The express is safe at Marl Cross. It will be there until
    Thursday. Nobody is hurt. You held the train, and the points for the
    sand were locked against you: the lock wanted 4-5-5, and the seal
    broken, and the pin drawn.
  wagon-meets-express:
    The express comes out of the fog from the north with its whistle open,
    and the wagon comes out of the fog from the east. You had six beats
    that would have stopped the one, and a lever that would have turned the
    other. In the morning they ask you for the code for vehicles running
    away on the right line. It was 4-5-5.
  the-road-is-clear:
    Lever 1 comes over, and far up the line an arm drops from red to
    green. Two minutes later the express goes through at seventy, every
    window lit, and nobody in it looks up from the soup.

    Marl Cross sends two, a pause, and one. Then he sends something that is
    not on the card: one beat, very light, and after it another. You think
    about that, and send the same back.

    Then you open the day book, and rule a line, and write down that
    you broke the seal.

before the game starts
  change the player to the trainee
