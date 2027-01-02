story
  title: The Drawbridge at Marl
  id: e039-clockmakers-bridge
  story-version: 0.1.0
  ifid: 7D1B3A52-94C6-4F0E-8E27-3B9A61C5D039
  states: stuck, ship-through, wagon-through
  authors:
    The Elegance Corpus
  description: A bridge built like a clock, and stopped like one.
  prologue:
    November 1893. The telegram reached you at breakfast and the milk train
    brought you the rest of the way: BRIDGE STUCK HALF UP STOP SEND FITTER STOP.

    You have a spanner, a box of matches, and a good opinion of clockwork.

  on every turn while engine-turning and the player is in the Works and one chance in 6
    phrase works-beat

  on every turn while the player is in the River and one chance in 6
    phrase tide-sounds

  on every turn while tarn-in-earshot and one chance in 7
    phrase tarn-calls-patient when Mr Tarn is patient
    phrase tarn-calls-short when Mr Tarn is short
    phrase tarn-calls-furious when Mr Tarn is furious

define sound bearing-knock from "audio/bearing-knock.wav"
define sound engine-beat from "audio/engine-beat.wav"
define sound ship-whistle from "audio/ship-whistle.wav"

## What the machine is doing. Each part asks about the part that drives it.

define condition engine-turning: the steam valve is open
define condition train-right: the brass wheel is on the gear frame and the small iron wheel is on the gear frame
define condition train-backward: the big iron wheel is on the gear frame
define condition train-short: (the brass wheel is on the gear frame or the small iron wheel is on the gear frame) and not train-right
define condition train-empty: not train-right and not train-backward and not train-short
define condition train-gapped: train-short or train-empty
define condition bearing-mended: the new brass is in the east bearing

define condition charge-smothers: the shovelful of slack is in the firebox
define condition charge-foams: the feed tank is brackish and not charge-smothers
define condition charge-good: the feed tank is sweet and not charge-smothers
define condition charge-missing: the shovelful of slack is not in the firebox and the shovelful of steam coal is not in the firebox

define condition carried-weight: it is a ballast and the player has it
define condition river-water-here: the player is in the Pump House or the player is in the River
define condition tarn-in-earshot: stuck and (the player can hear Mr Tarn or the player is in the Approach) and the player is not in the Landing Stage
define condition could-have-heard: the player has the stethoscope and engine-turning

## The bridge itself. The lever moves it once each way.

define machine leaf
  role lever is the great lever
  starts half-raised

  state half-raised
    when pulling the lever: raised-first
    when pushing the lever: lowered-first

  state raised-first
    on enter
      change the story to ship-through
      move Mr Tarn offstage
      move the Saint Elfrida offstage
      play sound ship-whistle
      phrase ship-goes
    when pushing the lever: all-clear

  state lowered-first
    on enter
      change the story to wagon-through
      move Dr Penrose offstage
      move the ambulance wagon offstage
      move the boy offstage
      phrase wagon-goes
    when pulling the lever: all-clear

  state all-clear, terminal
    on enter
      phrase wagon-goes-second when ship-through
      phrase ship-goes-second when wagon-through
      win bridge-honest when Mr Sallow is confessed
      win bridge-silent when Mr Sallow is not confessed

## Kinds of thing.

define trait ballast
  on the player taking while any carried-weight
    refuse one-weight-at-a-time

define trait needed
  on the player giving
    refuse still-needed

define trait hands-full
  on the player giving
    refuse no-hands-free

define trait fuel
  on the player taking while it is in the firebox and the firebox is lit
    refuse fuel-burning

define trait tunnel
  on the player listening
    phrase tunnel-roars when engine-turning

define trait shaft-bearing
  on the player listening while the steam valve is not open
    refuse shaft-still

  on the player listening while not the player has the stethoscope
    refuse bearing-roar

  on the player listening while the player has the stethoscope
    phrase bearing-mended-sound when the new brass is in it
    phrase bearing-sound when the new brass is not in it

define trait water-source

define trait pail
  on the player filling while not-at-water
    refuse no-water-here

  on the player filling while not not-at-water
    phrase pail-stays-brackish when it is brackish and the player is in the Yard
    phrase pail-sweet when it is not brackish and the player is in the Yard
    phrase pail-brackish when river-water-here
    change it to sweet when it is not brackish and the player is in the Yard
    change it to brackish when river-water-here

  on the player tipping while it is dry
    refuse pail-dry

  on the player tipping while it is not dry
    phrase pail-tipped-out when the player is not in the Boiler Room
    phrase tank-sweet when the player is in the Boiler Room and it is sweet and the feed tank is not brackish
    phrase tank-brackish when the player is in the Boiler Room and (it is brackish or the feed tank is brackish)
    change the feed tank to brackish when the player is in the Boiler Room and it is brackish
    change the feed tank to sweet when the player is in the Boiler Room and it is sweet and the feed tank is dry
    change it to dry

define condition not-at-water: not river-water-here and the player is not in the Yard

define trait hot-bottle
  on the player filling while the player is not in the Boiler Room
    refuse bottle-wants-hot

  on the player filling while the boiler is not steaming
    refuse bottle-no-hot-water

  on the player filling while it is hot
    refuse bottle-already-hot

  on the player filling while it is not hot
    change it to hot
    phrase bottle-filled

define trait tank-like
  on the player filling while not the player has the bucket
    refuse tank-needs-pail

  on the player filling while the player has the bucket
    phrase tank-pour-it

## Verbs the trade needs.

define action filling
  grammar
    fill the vessel
    fill the vessel from or with or at the source
    draw the vessel
  the vessel must be reachable
  default responses
    no answer:
      phrase cannot-fill

  on the player filling while the source is not a water-source
    refuse fill-from-what

remove from action emptying
  empty the target
  empty out the target
  empty the target into or in or onto or on the destination

define action tipping
  grammar
    empty or pour the vessel
    empty or pour out the vessel
    empty or pour the vessel into or in the place
  the vessel must be held
  default responses
    no answer:
      phrase cannot-empty

  on the player tipping while the place is not a tank-like
    refuse pour-where

define action accusing
  grammar
    accuse or blame or shame the person
  the person must be reachable
  default responses
    no answer:
      phrase cannot-accuse

define trait accusable
  on the player accusing while Mr Sallow is confessed
    refuse accuse-after

  on the player accusing while Mr Sallow is stiff
    refuse sallow-stiff

  on the player accusing while Mr Sallow is not stiff
    phrase accuse-in-company when Dr Penrose is here
    phrase accuse-alone when Dr Penrose is not here
    raise Mr Sallow's lies by 1
    restart Mr Sallow's sulk when Dr Penrose is here
    change Mr Sallow to stiff when Dr Penrose is here

extend action inserting
  grammar
    fit the item to or in or into the container
    shovel the item into the container

extend action listening
  grammar
    listen to the target with or through [the] stethoscope

extend action putting
  grammar
    fit or mount or hang the item on or onto the supporter

## The four regions.

create the Road
  a region

create the Works
  a region

  after the player entering
    play ambient engine-beat when engine-turning

  after the player leaving
    stop ambient

create the Underworks
  a region

create the River
  a region

## The road.

create the Causeway Road
  a room
  in the Road
  south to the Toll House
  east to the Approach

  The road into Marl runs along the top of a flood bank, with wet fields on
  both sides. The bridge approach is east, and a toll house stands just to
  the south.

  phrase detail while not wagon-through:
    An ambulance wagon is drawn up on the verge, its horse steaming in the cold.

create an ambulance wagon aka ambulance, wagon, tailboard
  a supporter, singular, scenery
  in the Causeway Road

  A black wagon with a white cross on the canvas. Its tailboard is down, and
  a boy lies inside under a rug.

create a horse
  a thing, singular, scenery
  in the Causeway Road

  A patient grey, blowing smoke like everything else in Marl.

create the boy aka patient, wilf, child
  a person, scenery, hands-full
  pronouns he
  in the Causeway Road

  He is about nine, and the colour of candle wax. He looks at your spanner
  with interest.

create a stone bottle aka hot-water bottle, bottle
  a thing, singular, hot-bottle
  on the ambulance wagon
  states, reversible: cold, hot

  A brown stoneware bottle with a screw stopper, made to be filled with hot
  water and put in a bed.

  phrase detail while the stone bottle is cold:
    It is as cold as a doorstep.

  phrase detail while the stone bottle is hot:
    It is almost too hot to hold.

create the Toll House
  a room
  in the Road

  One small room with a hatch on the road. The clerk has gone home, and left
  a shelf of ledgers, a stool, and a bill spike on the counter.

create a counter aka shelf, stool, ledgers, ledger
  a thing, singular, scenery
  in the Toll House

  Tolls, mostly. Nothing has crossed since six this morning, and the last line
  in the ledger says so.

create a bill spike aka spike
  a supporter, singular, scenery
  in the Toll House

  An iron spike on a wooden foot, for paid bills.

create a scrap ticket aka ticket, receipt, weighbridge ticket
  a thing, singular, readable
  on the bill spike

  A pink weighbridge ticket from a scrap yard.

  on the player reading
    phrase ticket-text

  on the player giving
    refuse ticket-worth-keeping

create a grey blanket aka blanket
  a thing, singular
  in the Toll House

  The toll clerk's own, by the smell of pipe smoke.

create a kerbstone aka kerb, stone, doorstop
  a thing, singular, ballast, needed
  in the Toll House

  A short length of granite kerb, used to prop the door. Somebody has painted
  30 LB on it.

create the Approach
  a room
  in the Road
  north to the Master's Office
  south to the Yard
  east to the Bridge Walk, audible

  The road rises on a brick ramp to the drawbridge. The master's office is a
  neat brick house to the north, the engine yard lies down a slope to the
  south, and the bridge itself is east.

  after the player entering, once
    change Mr Sallow to guarded
    phrase sallow-is-here

create the Master's Office
  a room
  in the Road
  up to the Master's Parlour

  A tidy desk, a barometer, and a wall of framed certificates. A narrow stair
  goes up to the master's own rooms. The approach is south.

create some certificates aka desk, barometer, certificate
  a thing, plural, scenery
  in the Master's Office

  Thirty years of inspections, all signed J. Sallow, all satisfactory. The
  newest is dated last week.

create the Master's Parlour
  a room
  in the Road

  A single armchair faces a cold grate. The only fine thing in the room is a
  tall clock against the wall, and it has stopped at ten past six.

create an armchair aka chair, grate
  a thing, singular, scenery
  in the Master's Parlour

  One chair, one cup, one plate.

create a tall clock aka clock, case, longcase clock, clock case
  a container, singular, scenery, openable, starts closed
  in the Master's Parlour

  The man who built the bridge built this too, and his name is on the dial.
  There is a black, greasy thumbprint on the door of the case.

  after the player opening
    phrase clock-opened when the brass wheel is in the tall clock

create a thumbprint aka grease, print
  a thing, singular, scenery
  in the Master's Parlour

  Gear grease. You have the same on your own cuffs.

create a brass wheel aka brass gear, clock weight
  a thing, singular, needed
  in the tall clock

  A brass gear wheel as wide as a dinner plate, thirty teeth, cut by hand. The
  grease on it is fresh.

  on the player putting the gear frame while engine-turning
    refuse wheels-moving

  on the player putting the gear frame while the big iron wheel is on the gear frame
    refuse no-room-for-small

  after the player putting the gear frame
    phrase small-wheel-on when train-short
    phrase train-complete when train-right

create the Bridge Walk
  a room
  in the Road
  up to the Control Cabin
  down to the River Steps, audible

  The planks of the approach end here, at the hinge of the bridge. An iron
  ladder goes up to the control cabin, and wet steps lead down to the river.

  phrase detail while stuck:
    Ahead of you the leaf hangs at half its height, like a hand that forgot
    what it was raised to ask.

  phrase detail while ship-through:
    The leaf stands straight up against the sky.

  phrase detail while wagon-through:
    The leaf lies flat, and the road runs on across the river.

create a leaf aka bridge, drawbridge, span
  a thing, singular of leaves, scenery
  in the Bridge Walk

  Forty tons of oak and iron.

  phrase detail while stuck:
    It is too high for a wagon and too low for a mast.

create the Control Cabin
  a room
  in the Road

  A glass box above the river, with room for one person and one great lever.
  From here you can see both ends of the trouble at once. The ladder goes
  down.

create a brass label aka label, brass plate
  a thing, singular, scenery
  in the Control Cabin

  [center:PULL to raise][center:PUSH to lower]

create a great lever aka lever, handle, quadrant
  a thing, singular, scenery
  in the Control Cabin

  An ash handle worn to a shine, on an iron quadrant. A brass label is
  screwed beneath it.

  on the player pulling, pushing while the boiler is not steaming
    refuse lever-no-steam

  on the player pulling, pushing while the steam valve is not open
    refuse lever-no-engine

  on the player pulling, pushing while train-gapped
    refuse lever-no-train

  on the player pulling, pushing while train-backward
    refuse lever-backward

  on the player pulling, pushing while the new brass is not in the east bearing
    refuse lever-knock

  on the player pulling, pushing while the trimming box's load is less than 100
    refuse lever-light

  on the player pulling, pushing while the trimming box's load is more than 100
    refuse lever-heavy

  on the player pulling, pushing while not the trimming box's load is more than 100
    phrase lever-over

  after the player pulling
    phrase leaf-already-up when ship-through

  after the player pushing
    phrase leaf-already-down when wagon-through

create a river water aka river, tide, grey water
  a thing, singular of river waters, scenery
  in the River Steps and the Landing Stage and the Towpath and the Bridge Walk and the Control Cabin

  Brown and quick, and half of it salt.

create an iron ladder aka ladder, ladders
  a thing, singular, scenery
  in the Bridge Walk and the Control Cabin and the Engine Room and the Gear Loft and the Pit Gallery and the Counterweight Pit

  Iron rungs, worn bright in the middle.

create a flood bank aka bank, fields, wet fields, verge
  a thing, singular, scenery
  in the Causeway Road

  The road is the only dry thing in sight.

create a hatch
  a thing, singular of hatches, scenery
  in the Toll House

  Shut, with a card in it that says CLOSED.

create a brick ramp aka ramp, slope, brick house
  a thing, singular, scenery
  in the Approach

  Swept that morning, like everything of Mr Sallow's that can be seen from the
  road.

create a narrow stair aka stair, stairs
  a thing, singular, scenery
  in the Master's Office

  Twelve steps, and a strip of carpet.

create some wet steps aka steps, rail
  a thing, plural of wet step, scenery
  in the Bridge Walk and the River Steps and the Landing Stage

  Green with weed below the tide mark.

## The works.

create a chimney aka cinders, smoke
  a thing, singular, scenery
  in the Yard

  A square brick chimney.

  phrase detail while the firebox is lit:
    Smoke is pouring out of it.

  phrase detail while the firebox is not lit:
    There is no smoke.

create a tin roof aka roof, leak
  a thing, singular of tin roofs, scenery
  in the Coal Store

  A slow drip falls from it, straight on to the slack.

create a sooty window aka window
  a thing, singular, scenery
  in the Workshop

  You could write your name on it.

create a brass cock aka cock, tap
  a thing, singular, scenery
  in the Boiler Room

  It draws hot water, when there is any.

create a rake
  a thing, singular, scenery
  in the Boiler Room

  It is Edie Crank's, and nobody else's.

create a brickwork aka niche, drips
  a thing, singular of brickworks, scenery
  in the Middle Tunnel

  Old, wet, and well laid.

create a daylight aka brick well, well
  a thing, singular, scenery
  in the Chain Well

  A coin of grey sky, a long way up.

create the Yard
  a room
  in the Works
  east to the Boiler Room
  west to the Workshop
  south to the Coal Store
  southwest to the Pump House

  Cinders crunch underfoot. The boiler room is east under its chimney, the
  workshop west, the coal store south, and a pump house squats by the river
  wall to the southwest. A rain butt stands under a downpipe. The road is
  up the slope to the north.

create a rain butt aka butt, rainwater, downpipe
  a thing, singular, scenery, water-source
  in the Yard

  An oak barrel, brim full of sweet, soft rainwater.

create the Coal Store
  a room
  in the Works

  Two bays of coal under a tin roof. The dry bay is heaped with hard black
  steam coal. The other has a leak above it, and holds nothing but slack.

create a coal heap aka heap, bay, bays, heaps
  a thing, singular, scenery
  in the Coal Store

  There is enough here for the winter. A shovelful is all the fire needs.

create a shovelful of steam coal aka steam coal, coal
  a thing, singular of shovelfuls of steam coal, fuel, needed
  in the Coal Store

  Hard, bright lumps that would burn hot and clean.

create a shovelful of slack aka slack, wet slack, coal dust
  a thing, singular of shovelfuls of slack, fuel, needed
  in the Coal Store

  Wet black dust, half of it on its way to being mud.

create an iron block aka block
  a thing, singular, ballast, needed
  in the Coal Store

  A rough iron block that keeps the store door from banging. It has 40 LB cast
  into the top.

create the Pump House
  a room
  in the Works

  A brick hut over a well shaft. A long-handled pump draws straight from the
  river, and the floor is white with dried salt.

create a river pump aka pump, salt
  a thing, singular, scenery, water-source
  in the Pump House

  It brings up river water, and at Marl the river is half sea.

create a bucket aka pail, water
  a thing, singular, pail, needed
  in the Pump House
  states, reversible: dry, sweet, brackish

  A galvanised bucket.

  phrase detail while the bucket is dry:
    It is empty.

  phrase detail while the bucket is sweet:
    It is full of rainwater.

  phrase detail while the bucket is brackish:
    It is full of brackish water, with a line of salt around the rim.

create the Workshop
  a room
  in the Works
  north to the Pattern Store

  A bench, a vice, and a window grey with soot. Everything has a painted
  outline on the wall where it ought to hang, and most things are elsewhere.
  A door leads north to the pattern store.

create a workbench aka bench, vice, outlines, outline
  a supporter, singular, scenery
  in the Workshop

  The bench is scarred, but swept. Someone here cares about it.

create a lantern aka lamp
  a thing, singular, light-source with the matches, starts unlit, needed
  on the workbench

  A tin hand lantern with a full reservoir.

create a small iron wheel aka small wheel, iron gear
  a thing, singular, needed
  on the workbench

  An iron gear wheel as wide as a dinner plate, thirty teeth, newly cleaned.

  on the player putting the gear frame while engine-turning
    refuse wheels-moving

  on the player putting the gear frame while the big iron wheel is on the gear frame
    refuse no-room-for-small

  after the player putting the gear frame
    phrase small-wheel-on when train-short
    phrase train-complete when train-right

create an anvil
  a thing, singular, ballast, needed
  in the Workshop

  A small bench anvil stamped 70 LB. Small is not the same as light.

create the Pattern Store
  a room
  in the Works

  Shelves of wooden patterns, one for every part of the bridge, each with the
  clockmaker's number on it. Most of the spares they were cast from have been
  used.

create some wooden patterns aka patterns, pattern, shelves, shelf
  a thing, plural of wooden pattern, scenery
  in the Pattern Store

  A bridge in kit form, carved in yellow pine.

create a new brass aka spare brass, shell, spare
  a thing, singular of new brasses, needed
  in the Pattern Store

  The spare lining for a shaft bearing: a half-pipe of bright metal, wrapped in
  oiled paper. There is only one.

  on the player inserting while engine-turning
    refuse shaft-moving

  on the player inserting while not the player has the spanner
    refuse needs-spanner

  on the player taking while bearing-mended
    refuse brass-bolted-in

  after the player inserting the east bearing
    phrase bearing-repaired

  after the player inserting the west bearing
    phrase old-brass-perfect
    move the new brass to the player

  after the player inserting the middle bearing
    phrase old-brass-perfect
    move the new brass to the player

create the Boiler Room
  a room
  in the Works
  east to the Engine Room

  The boiler fills the room like an animal in a stall. It has a firebox door
  at knee height, a feed tank with an open top, and a brass pressure gauge.
  The engine room is east and the yard west.

create a boiler aka steam
  a thing, singular, scenery
  in the Boiler Room
  states, reversible: idle, raising, steaming, smothered, foaming

  Riveted plate, twelve feet long, with a brass cock on the side for drawing hot
  water.

  when climb expires
    change the boiler to steaming
    change Edie Crank to trusting
    phrase steam-is-up

  when raking expires
    change the boiler to idle
    change the firebox to unlit
    change the feed tank to dry
    move the shovelful of steam coal to the Coal Store when the shovelful of steam coal is in the firebox
    move the shovelful of slack to the Coal Store when the shovelful of slack is in the firebox
    phrase edie-rakes-out

define timer climb for the boiler
  ticking
    The boiler ticks as the plates warm. The gauge stirs off its pin.
  singing
    The boiler begins to sing. The gauge reads thirty.
  trembling
    The pipes tremble. The gauge reads sixty, and climbing.

define timer raking for the boiler
  sulking
    The gauge goes nowhere useful. Edie Crank reaches for her rake.

create a pressure gauge aka gauge
  a thing, singular, scenery
  in the Boiler Room

  A brass dial, marked in pounds, with a red line at eighty.

  on the player examining
    select on the boiler's state
      when idle
        phrase gauge-idle
      when raising
        phrase gauge-raising
      when steaming
        phrase gauge-steaming
      when smothered
        phrase gauge-smothered
      when foaming
        phrase gauge-foaming

create a firebox aka fire, grate, firebox door
  a container, singular, scenery, light-source with the matches, starts unlit
  in the Boiler Room
  holds 2

  An iron door, a grate, and a good deal of old ash.

  on the player lighting while the boiler is raising
    refuse fire-already

  on the player lighting while the boiler is steaming
    refuse fire-already

  on the player lighting while the boiler is smothered
    refuse fire-raking

  on the player lighting while the boiler is foaming
    refuse fire-raking

  on the player lighting while charge-missing
    refuse fire-no-fuel

  on the player lighting while the feed tank is dry
    refuse fire-no-water

  on the player lighting while not the player has the matches
    refuse fire-no-match

  on the player lighting while the player has the matches
    phrase fire-smothers when charge-smothers
    phrase fire-foams when charge-foams
    phrase fire-catches when charge-good
    change the boiler to smothered when charge-smothers
    change the boiler to foaming when charge-foams
    change the boiler to raising when charge-good
    restart the boiler's climb when charge-good
    restart the boiler's raking when not charge-good

create a feed tank aka tank
  a thing, singular, scenery, tank-like
  in the Boiler Room
  states, reversible: dry, sweet, brackish

  An open iron tank that feeds the boiler.

  phrase detail while the feed tank is dry:
    It is dry.

  phrase detail while the feed tank is sweet:
    It is full of clear water.

  phrase detail while the feed tank is brackish:
    It is full, and there is a salty scum on it.

create the Engine Room
  a room
  in the Works
  up to the Gear Loft
  down to the Pit Gallery

  A single great cylinder, a flywheel taller than you are, and a shaft that
  goes away through the floor. A brass plate is bolted to the wall. Ladders
  go up to the gear loft and down to the pit.

  phrase detail while engine-turning:
    The flywheel is a grey blur, and the floor beats like a heart.

  phrase detail while not engine-turning:
    Nothing here is moving.

create an engine aka cylinder, flywheel
  a thing, singular, scenery
  in the Engine Room

  Forty horsepower and a coat of green paint. A steam valve on its flank lets
  the steam in.

create a shaft
  a thing, singular, scenery
  in the Engine Room and the Pit Gallery and the West Tunnel and the Middle Tunnel and the East Tunnel

  A steel shaft as thick as your thigh. It carries the turning from the engine
  through three bearings, and up again to the loft.

create a steam valve aka valve
  a thing, singular, scenery, openable, starts closed
  in the Engine Room

  A red iron handwheel. Open, it lets steam to the engine, and closed, it
  stops it.

  on the player opening while the boiler is not steaming
    refuse valve-no-steam

  after the player opening
    play ambient engine-beat
    phrase engine-starts

  after the player closing
    stop ambient
    phrase engine-stops

create a clockmaker's plate aka plate
  a thing, singular, scenery, readable
  in the Engine Room

  A brass plate, engraved in a clockmaker's fine hand.

  on the player reading
    phrase plate-text

  on the player examining
    phrase plate-text

create the Gear Loft
  a room
  in the Works

  A gear train fills the loft, tooth against tooth, from the engine's wheel at
  one end to the drum's wheel at the other. In the middle is an iron
  frame with two studs. A hand crank sticks out of the side. The ladder goes
  down.

  phrase detail while engine-turning:
    The engine's wheel is spinning so fast that you cannot see its teeth.

create an engine's wheel aka drum's wheel, end wheels, gear train, train, gap
  a thing, singular, scenery
  in the Gear Loft

  The two end wheels are iron, and sound. The frame stands
  between them.

create a gear frame aka frame, studs, stud
  a supporter, singular, scenery
  in the Gear Loft
  holds 2

  An iron frame with two studs, where wheels can be hung between the engine's
  wheel and the drum's.

  after the player examining
    phrase frame-empty when train-empty
    phrase frame-short when train-short
    phrase frame-backward when train-backward
    phrase frame-right when train-right

create a big iron wheel aka big wheel, large wheel
  a thing, singular, needed
  in the Gear Loft

  A sixty-tooth iron wheel, a yard across. It is leaning on the wall beside the
  gap as if someone had just tried it.

  on the player putting the gear frame while engine-turning
    refuse wheels-moving

  on the player putting the gear frame while train-short
    refuse no-room-for-big

  on the player putting the gear frame while train-right
    refuse no-room-for-big

  after the player putting the gear frame
    phrase big-wheel-on

create a hand crank aka crank
  a thing, singular, scenery
  in the Gear Loft

  A cranked handle for turning the train by hand, a tooth at a time.

  on the player turning while engine-turning
    refuse crank-spinning

  on the player turning while not engine-turning
    phrase crank-empty when train-empty
    phrase crank-short when train-short
    phrase crank-backward when train-backward
    phrase crank-right when train-right

## The underworks.

create the Pit Gallery
  a room, dark
  in the Underworks
  down to the Counterweight Pit
  east to the West Tunnel

  An iron gallery runs around the top of the counterweight pit. A long needle
  on a painted scale shows how the span is balanced. The shaft goes off east
  into a tunnel, and a ladder goes down.

create a balance needle aka needle, scale
  a thing, singular, scenery
  in the Pit Gallery

  A needle as long as your arm, on a scale marked LIGHT, LEVEL and HEAVY.

  after the player examining
    phrase needle-light with pounds = the trimming box's load when the trimming box's load is less than 100
    phrase needle-level when the trimming box's load is 100
    phrase needle-heavy when the trimming box's load is more than 100

create the Counterweight Pit
  a room, dark
  in the Underworks

  The great iron box that balances the bridge hangs beside you, black and
  sweating. Bolted to it is a smaller, open trimming box. The ladder goes up.

create a counterweight aka great weight
  a thing, singular, scenery
  in the Counterweight Pit

  Thirty-nine tons, and the last ton makes all the difference.

create a trimming box
  a container, singular, scenery
  in the Counterweight Pit
  counter load

  An open iron box for the last few weights. A plate on it says TRIM: 100 LB.
  Two clean squares in the rust show where two blocks have sat for years.

  on every turn
    set the trimming box's load to 0
    raise the trimming box's load by 60 when the lead pig is in the trimming box
    raise the trimming box's load by 40 when the iron block is in the trimming box
    raise the trimming box's load by 70 when the anvil is in the trimming box
    raise the trimming box's load by 30 when the kerbstone is in the trimming box

create some clean squares aka squares, rust
  a thing, plural of clean square, scenery
  in the Counterweight Pit

  Bright iron, not a day old. Whatever sat there was lifted out this week.

create the West Tunnel
  a room, dark, tunnel
  in the Underworks
  east to the Middle Tunnel

  The shaft runs along the wall at shoulder height and passes through the
  west bearing. {shaft-spinning} The gallery is west and the tunnel goes on east.

create a west bearing
  a container, singular, scenery, shaft-bearing
  in the West Tunnel
  holds 1

  An iron block, split and bolted, with the shaft passing through it.

  phrase bearing-sound:
    Through the stethoscope it gives one low, even hum, like a cat that has
    been fed.

create the Middle Tunnel
  a room, dark, tunnel
  in the Underworks
  east to the East Tunnel

  Water drips on the shaft here, and on you. The middle bearing sits in a niche
  in the brickwork. {shaft-spinning} The tunnel runs west and east.

create a middle bearing
  a container, singular, scenery, shaft-bearing
  in the Middle Tunnel
  holds 1

  An iron block like the others, with a dry oil cup on top.

  phrase bearing-sound:
    Through the stethoscope it squeals, high and thin, on every turn. Under the
    squeal the metal runs smooth.

create the East Tunnel
  a room, dark, tunnel
  in the Underworks
  north to the Chain Well

  The shaft ends here in a pair of bevel wheels that send its turning up to
  the loft. The east bearing carries the last of it. {shaft-spinning} The tunnel goes back
  west, and an opening leads north.

create some bevel wheels aka bevel
  a thing, plural, scenery
  in the East Tunnel

  Two cones of teeth, meeting at a corner.

create an east bearing
  a container, singular, scenery, shaft-bearing
  in the East Tunnel
  holds 1

  An iron block, split and bolted, with the shaft passing through it.

  after the player listening
    play sound bearing-knock when could-have-heard and not bearing-mended

  phrase bearing-sound:
    Through the stethoscope it knocks: a dull double knock, like a visitor who
    knows you are at home.

create the Chain Well
  a room, dark
  in the Underworks

  A tall brick well with daylight a long way up. The lifting chain hangs down
  it from the drum, each link as long as your forearm. The tunnel is south.

  phrase detail while engine-turning and train-right:
    The chain is trembling, ready to lift.

create a lifting chain aka chain, drum, links
  a thing, singular, scenery
  in the Chain Well

  The chain is slack on one side. It has been wound by something that was
  pulling too hard.

## The river.

create the River Steps
  a room
  in the River
  east to the Landing Stage, audible
  south to the Towpath, audible

  Green steps, and a rail polished by wet hands. The landing stage is east and
  the towpath south. The bridge walk is back up the steps.

create the Landing Stage
  a room
  in the River

  Planks on piles, with the river sliding under them. The steps are west.

  phrase detail while not ship-through:
    The hospital ship Saint Elfrida lies alongside, her mast a yard too tall for
    the bridge.

create Saint Elfrida aka ship, hospital ship, mast, elfrida, funnel, portholes
  a thing, singular, scenery
  in the Landing Stage

  A small white steamer with a red cross on her funnel. There are faces at every
  porthole.

create the Towpath
  a room
  in the River
  south to the Boathouse

  A cinder path between the river wall and the reeds. The steps are north, and
  a boathouse stands to the south.

create some reeds aka river wall, reed
  a thing, plural of reed, scenery
  in the Towpath

  They lean the way the tide is going.

create the Boathouse
  a room
  in the River

  An upturned punt, a rack of oars, and a smell of varnish. The towpath is
  north.

create a punt aka oars, rack, oar
  a thing, singular, scenery
  in the Boathouse

  Laid up for the winter.

create a lead pig aka lead
  a thing, singular, ballast, needed
  in the Boathouse

  A bar of lead that the punt used for ballast. It is stamped 60 LB.

## The people.

create the fitter aka me, myself
  a person
  playable
  starts in the Causeway Road
  carries the spanner
  carries the matches
  carries the telegram

  A travelling fitter in a good coat with bad cuffs.

create a spanner
  a thing, singular, needed

  Two feet of drop-forged steel. It has never let you down.

create some matches
  a thing, plural of match, needed

  A box of matches, nearly full.

create a telegram
  a thing, singular, readable

  It says: BRIDGE STUCK HALF UP STOP SHIP BELOW STOP AMBULANCE ABOVE STOP SEND
  FITTER STOP SALLOW BRIDGE MASTER MARL.

create Mr Sallow aka sallow, master, bridge master
  a person, accusable, hands-full
  pronouns he
  in the Approach
  mood calm
  knows the-missing-iron, witnessed, certain
  states, reversible: unmet, guarded, stiff, softened, confessed
  counter lies

  A narrow man in a very clean collar.

  phrase detail while Mr Sallow is interrupted:
    His mouth is still open, with the next word in it.

  phrase detail while Mr Sallow's lies is at least 2 and Mr Sallow is not confessed:
    He is turning a cuff button round and round, and it is nearly off.

  phrase detail while Mr Sallow is confessed:
    He looks tired, and ten years younger.

  goal receive-the-fitter, medium
    active when Mr Sallow is not unmet
    say sallow-welcomes to the player
    say sallow-blames-wheels to the player
    say sallow-praises-himself to the player
    say sallow-warns-off to the player
    say sallow-blames-weather to the player
    act sallow-goes-in
    move to the Master's Office

  on the player talking
    phrase sallow-stiff when Mr Sallow is stiff
    phrase sallow-waits when Mr Sallow is not stiff and Mr Sallow is not interrupted

  on the player showing the scrap ticket while Mr Sallow is stiff
    refuse sallow-stiff

  on the player showing the scrap ticket while Mr Sallow is confessed
    refuse sallow-ticket-again

  on the player showing the scrap ticket while Mr Sallow is not confessed
    change Mr Sallow to confessed
    phrase sallow-confesses

  when sulk expires
    change Mr Sallow to guarded

define timer sulk for Mr Sallow
  first
  second
  third
  fourth
  fifth

define topics for Mr Sallow
  about "bridge", "leaf", "drawbridge":
    phrase sallow-bridge
  about "pit", "counterweight", "iron", "weights", "counterweight pit":
    raise Mr Sallow's lies by 1 when Mr Sallow is not confessed
    phrase sallow-stiff when Mr Sallow is stiff
    phrase sallow-pit-lie when Mr Sallow is guarded
    phrase sallow-pit-soft when Mr Sallow is softened
    phrase sallow-pit-truth when Mr Sallow is confessed
    Mr Sallow asks the-report
  about "wheel", "brass wheel", "gear train", "train", "wheels", "gears":
    raise Mr Sallow's lies by 1 when Mr Sallow is not confessed
    phrase sallow-stiff when Mr Sallow is stiff
    phrase sallow-wheel-lie when Mr Sallow is guarded
    phrase sallow-wheel-yields when Mr Sallow is softened
    phrase sallow-wheel-truth when Mr Sallow is confessed
    change Mr Sallow to confessed when Mr Sallow is softened
  about "clock", "parlour", "tall clock":
    phrase sallow-clock-lie when Mr Sallow is not confessed
    phrase sallow-wheel-truth when Mr Sallow is confessed
  about "edie", "edie crank", "crank":
    phrase sallow-edie
  about "report":
    phrase sallow-report
    Mr Sallow asks the-report

define exchange the-report for Mr Sallow
  answer "truth", "what i find", "everything":
    phrase report-truth
  answer "that you helped", "that you helped me", "you helped", "you helped me", "helped", "help", "yes":
    change Mr Sallow to softened when Mr Sallow is guarded
    phrase report-helped when Mr Sallow is not confessed
    phrase report-helped-after when Mr Sallow is confessed
  answer "old wheels", "bad brass", "nothing", "wheels":
    phrase report-wheels

create Edie Crank aka edie, crank, stoker
  a person, stubborn, hands-full
  pronouns she
  in the Boiler Room
  mood calm
  feels wary of the player
  states, reversible: doubting, trusting

  A broad woman with soot to the elbows and a rake over her shoulder. She is
  listening to something, and it is not you.

  on the player talking
    phrase edie-hello when the boiler is not steaming
    phrase edie-boiler-up when the boiler is steaming

  on the player showing the scrap ticket
    make Edie Crank know the-missing-iron, told, certain
    phrase edie-sees-ticket

define topics for Edie Crank
  about "boiler", "fire", "steam", "fuel", "coal", "water", "fuel and water":
    phrase edie-boiler when Edie Crank is doubting
    phrase edie-boiler-up when Edie Crank is trusting
  about "bearing", "bearings", "noise", "noises", "knock", "shaft", "engine":
    phrase edie-noises
    Edie Crank asks heard-or-guessed
  about "clock", "wheel", "brass wheel", "train", "gear train":
    phrase edie-clock-doubt when Edie Crank is doubting
    phrase edie-clock when Edie Crank is trusting
  about "sallow", "mr sallow", "master":
    phrase edie-sallow when not Edie Crank knows the-missing-iron
    phrase edie-sallow-angry when Edie Crank knows the-missing-iron
  about "ticket", "scrap ticket", "scrap":
    phrase edie-sees-ticket when the player has the scrap ticket
    phrase edie-no-ticket when not the player has the scrap ticket
    make Edie Crank know the-missing-iron, told, certain when the player has the scrap ticket
  about "iron", "pit", "counterweight", "missing iron":
    phrase edie-pit when not Edie Crank knows the-missing-iron
    phrase edie-sallow-angry when Edie Crank knows the-missing-iron

define exchange heard-or-guessed for Edie Crank
  answer "heard", "i heard it", "yes", "heard it":
    phrase edie-heard-true when could-have-heard
    phrase edie-heard-false when not could-have-heard
    change Edie Crank to trusting when could-have-heard
  answer "guessing", "guess", "no", "i am guessing", "guessed":
    phrase edie-guess

define initiative for Edie Crank
  on silence, when Edie Crank is trusting:
    phrase edie-silence

create Mr Tarn aka tarn, mate, ship's mate
  a person, hands-full
  pronouns he
  in the Landing Stage
  mood calm
  states, reversible: patient, short, furious
  counter waited

  The mate of the Saint Elfrida, leaning over her rail with his hands cupped
  round his mouth, ready for the next shout.

  on the player talking
    phrase tarn-hails

  on every turn while stuck
    raise Mr Tarn's waited by 1
    change Mr Tarn to short when Mr Tarn's waited is 50
    change Mr Tarn to furious when Mr Tarn's waited is 100

define topics for Mr Tarn
  about "bridge", "work", "progress", "repairs", "engine", "leaf":
    phrase tarn-told-patient when Mr Tarn is patient
    phrase tarn-told-calms when Mr Tarn is not patient
    set Mr Tarn's waited to 0
    change Mr Tarn to patient
  about "ship", "saint elfrida", "patients", "sick", "tide":
    phrase tarn-ship

create Dr Penrose aka penrose, doctor
  a person
  pronouns she
  in the Causeway Road
  mood anxious
  carries the stethoscope
  interrupts Mr Sallow:
    phrase penrose-cuts-in

  A small, quick woman in a long coat, who looks at everything as though it had
  a pulse.

  when Dr Penrose moves
    phrase penrose-arrives when Dr Penrose is here and Mr Sallow is here

  goal ask-how-long, medium
    active when Mr Sallow is not unmet
    move to the Approach
    say penrose-how-long to the player
    act penrose-leaves
    move to the Toll House
    take the grey blanket
    move to the Causeway Road
    act penrose-tucks-in

  on the player talking
    phrase penrose-boy when the player has the stethoscope
    phrase penrose-bottle when not the player has the stethoscope

  on the player giving the stone bottle while the stone bottle is not hot
    refuse bottle-still-cold

  on the player giving the stone bottle while the stone bottle is hot
    move the stone bottle to Dr Penrose
    move the stethoscope to the player
    phrase penrose-lends

create a stethoscope
  a thing, singular

  Black rubber and ivory, very new. It was made for smaller engines than yours.

define topics for Dr Penrose
  about "boy", "patient", "wilf", "bottle", "stone bottle":
    phrase penrose-boy when the player has the stethoscope
    phrase penrose-bottle when not the player has the stethoscope
  about "stethoscope":
    phrase penrose-steth-yes when the player has the stethoscope
    phrase penrose-steth-no when not the player has the stethoscope
  about "sallow", "mr sallow", "bridge":
    phrase penrose-sallow

override message going-too-dark
  It is pitch dark. {You} {take} each step by touch.

define phrase shaft-spinning while engine-turning
  The shaft is spinning, and the noise is enormous.

define phrase works-beat, cycling
  The engine beats on, steady as a clock.
or
  You can feel the engine through the soles of your boots.

define phrase tide-sounds, cycling
  The tide mutters among the piles.
or
  A gull says something short about the weather.

define phrase tarn-calls-patient, cycling
  A shout comes up from the river. "Ahoy, the bridge! Any news for us?"
or
  "Take your time, but not all of it!" calls a voice from the ship below.

define phrase tarn-calls-short, cycling
  "Bridge! We've sick people here, and the tide won't wait!" shouts the mate.
or
  "Is anybody up there doing anything?" shouts the mate from the river.

define phrase tarn-calls-furious, cycling
  "I'll take that bridge down with an axe!" roars the mate from the river.
or
  A long roar comes up from the ship. Only some of it is words.

define phrase edie-hello, stopping
  "You'll be the fitter," says Edie Crank. "The last one had cleaner hands and he
  was no use. Fire's out, tank's dry. Get me steam and we'll see."
or
  "Steam first," says Edie. "Then ask me about my noises."

define phrase edie-silence, cycling
  Edie tilts her head at the boiler. "Hear that? That's contented, that is."
or
  Edie leans on her rake and listens. She seems to have forgotten you, kindly.

define phrases en-US
  sallow-waits:
    "Ask me whatever you need," says Mr Sallow. "The bridge, the wheels. The pit, if
    you must."
  tarn-hails:
    "What's the word on the bridge?" the mate calls across. "Tell me straight."
  ticket-worth-keeping:
    You had better keep hold of that. You could show it.
  still-needed:
    You will want that yourself before the day is out.
  no-hands-free:
    It is kindly meant, but it is not wanted here.
  one-weight-at-a-time:
    One of those at a time. Your back has to last you.
  sallow-is-here:
    A man in a very clean collar comes to meet you with his hand out.
  sallow-welcomes:
    "Sallow, bridge master," he says. "Thank heaven. She stuck at ten past six."
  sallow-blames-wheels:
    "It will be the old wheels," says Sallow. "Clockmaker's brass. I have always
    said so."
  sallow-warns-off:
    "There is no need for you to trouble with the pit," says Sallow. "No need at
    all."
  sallow-praises-himself:
    "Thirty years I have kept this bridge," says Sallow. "Thirty years of inspections,
    and never a bad one."
  sallow-blames-weather:
    "Or it may be the damp," says Sallow. "Damp gets into brass."
  sallow-goes-in:
    Sallow looks at his watch, excuses himself, and turns toward his office.
  penrose-cuts-in:
    "Never mind the wheels, Mr Sallow," says a voice behind you.
  penrose-arrives:
    A small woman in a long coat hurries up, and Mr Sallow finds that he cannot meet
    her eye.
  penrose-how-long:
    "I am Dr Penrose," says the woman in the long coat, still out of breath. "I have a boy in that wagon who must be in the infirmary
    tonight. How long?" She looks at your face, and nods. "Then I'll keep him
    warm."
  penrose-leaves:
    Dr Penrose hurries away to find a blanket.
  penrose-tucks-in:
    Dr Penrose tucks a grey blanket around the boy. "His bottle's gone cold,"
    she says. "If there is hot water anywhere in this place, I would be grateful
    for it."
  sallow-stiff:
    Mr Sallow looks past you. "I have nothing to say to that," he says, and says
    it.
  accuse-in-company:
    You say it aloud, in front of the doctor. Mr Sallow goes red, then white, and
    his mouth shuts like a till.
  accuse-alone:
    Mr Sallow does not get angry. He looks at the floor. "You had better see to
    the machine," he says.
  accuse-after:
    He has accused himself already. There is nothing to add.
  cannot-accuse:
    There is no fault to find there.
  sallow-bridge:
    "Built by a clockmaker," says Sallow. "Fire, engine, shaft, wheels, drum. Every
    part drives the next one."
  sallow-pit-lie:
    "The pit? The pit is perfectly in order," says Sallow, too quickly. "What will
    you put in your report? The old wheels? The truth? That I helped you?"
  sallow-pit-soft:
    "The pit," says Sallow, and stops. "Ask me about the wheel instead. I could
    manage that. And your report: will it still say that I helped you?"
  sallow-pit-truth:
    "A hundred pounds short," says Sallow. "Anything heavy will do, if it comes to
    a hundred. And your report?"
  sallow-wheel-lie:
    "Worn out, I dare say, and fallen in the river," says Sallow. He does not say
    how a wheel falls in a river from a loft.
  sallow-wheel-yields:
    Sallow sits down. "It is in my clock," he says. "In the parlour, where the
    weight should be. I sold two blocks out of the pit, the engine strained, and
    I wanted it to be the wheel's fault." He lets out a long breath.
  sallow-wheel-truth:
    "In the case of the tall clock," says Sallow. "Upstairs. Take it, please."
  sallow-clock-lie:
    "It has stopped," says Sallow. "Clocks do."
  sallow-edie:
    "Mrs Crank hears things," says Sallow. "I used to find it a comfort."
  sallow-report:
    "Yes, your report," says Sallow. "What will you put in it? The old wheels? The truth? That I helped you?"
  sallow-confesses:
    Mr Sallow reads the ticket to the end, and then the back, which is blank. "I
    owed fourteen shillings," he says. "Two blocks. I thought the engine would
    never feel it. When she stuck I took a brass wheel out of the train and hung
    it in my clock, so that you would blame the wheel." He looks up. "It is in the
    parlour. Take it. I am glad to have it said."
  sallow-ticket-again:
    "Yes," says Sallow. "That is the one."
  report-truth:
    "Of course," says Sallow. "Of course you must." The button on his cuff goes
    round again.
  report-helped:
    "That I helped?" Sallow looks at you for a long moment. "I should like that to
    be so," he says. "Ask me about the wheel again."
  report-helped-after:
    "That I told you," says Sallow. "Late, but I told you. Put that."
  report-wheels:
    "Just so," says Sallow. He does not look as pleased as he should.
  ticket-text:
    [center:GRIST AND DAUGHTER, METAL DEALERS]Two blocks pig iron, 50 lb the
    piece, 100 lb in all.[br]Paid: fourteen shillings.[br]Received: J. Sallow.
  clock-opened:
    The door swings open. Where one of the weights should hang there is a brass
    gear wheel, on a loop of string.
  edie-boiler:
    "Hard coal in the box, a bucket in the tank, then a match," says Edie. "And mind
    what you give her. She can't abide slack, and she can't abide salt."
  edie-boiler-up:
    "She's sweet as a nut," says Edie. "Listen to that."
  edie-noises:
    "Three bearings on that shaft," says Edie. "A hum is health. A squeal is only
    thirst. A knock is a bearing on its way out. There's one going. Did you hear
    it, or are you guessing?"
  edie-heard-true:
    "Then you've better ears than most," says Edie. "Trust the knock. Stop the
    engine before you put a hand near it."
  edie-heard-false:
    "You never did," says Edie. "Not from there, and not with those ears. You'd
    want something to listen through."
  edie-guess:
    "Well, that's honest," says Edie. "Get something to listen through, and go down
    while she's turning."
  edie-clock-doubt:
    "I might have a thought about that," says Edie. "I'll tell it to somebody who
    can light a fire."
  edie-clock:
    "There was a brass wheel in that train last night," says Edie. "And here's a
    funny thing. The clock in Sallow's parlour stopped this morning. I've heard it
    through that wall for thirty years."
  edie-sallow:
    "He's a careful man," says Edie. "Lately he's been careful about something."
  edie-sallow-angry:
    "He sold her iron," says Edie. "Fourteen shillings! And let me think it was my
    fire."
  edie-pit:
    "I heard her labour, going up," says Edie. "As if she was carrying something she
    shouldn't. I'd look at that needle."
  edie-sees-ticket:
    Edie Crank reads it twice, moving her lips. "The old fool," she says, and hits
    the coal bunker with her rake.
  edie-no-ticket:
    "What ticket?" says Edie.
  tarn-told-patient:
    "Right you are," says the mate. "I'd sooner know than not."
  tarn-told-calms:
    You tell him how it stands, the bad parts too. The mate lets his breath go.
    "Well, that's straight," he says. "I'll tell them below. We'll hold on."
  tarn-ship:
    "Thirty-one sick, and two nurses," says the mate. "We want to be at the hospital
    quay before the tide turns."
  penrose-boy:
    "He's warmer," says Dr Penrose. "He wants to know what you're doing with my
    stethoscope. So do I."
  penrose-bottle:
    "His bottle is on the tailboard," says Dr Penrose, "stone cold. Bring it back to
    me hot and you may ask for anything I have."
  penrose-steth-yes:
    "Keep it as long as you need," says Dr Penrose.
  penrose-steth-no:
    "It is for listening to things that are going wrong," says Dr Penrose. "I will
    lend it to anyone who brings that boy's bottle back hot."
  penrose-sallow:
    "I have seen that look on patients," says Dr Penrose. "It means they have not
    told me something."
  bottle-still-cold:
    "It is no use to him cold," says Dr Penrose.
  penrose-lends:
    Dr Penrose slides the hot bottle in beside the boy, and he stops shivering. "What
    can I do for you?" she asks. You tell her about the shaft. She laughs, and hangs
    her stethoscope round your neck.
  no-water-here:
    There is no water to be had here.
  pail-stays-brackish:
    You top the bucket up from the butt, but there was river water in it, and it
    still tastes of salt. You would have to empty it first.
  pail-sweet:
    You fill the bucket from the butt with sweet rainwater.
  pail-brackish:
    You fill the bucket with river water. It leaves a rim of salt.
  pail-dry:
    The bucket is empty.
  pail-tipped-out:
    You tip the bucket out on the ground.
  tank-sweet:
    You pour the rainwater into the feed tank.
  tank-brackish:
    The water goes into the feed tank, and a salty scum rises to the top.
  tank-needs-pail:
    You would need a bucket.
  tank-pour-it:
    Pour the bucket into it.
  bottle-wants-hot:
    It wants hot water. A boiler would have plenty.
  bottle-no-hot-water:
    You try the brass cock. It drips, cold. There is no steam up.
  bottle-already-hot:
    It is full and hot already.
  bottle-filled:
    You hold the stone bottle under the brass cock and fill it. In a moment it is
    almost too hot to hold.
  fill-from-what:
    There is no water to be had from that.
  pour-where:
    It would only make a puddle there.
  cannot-empty:
    There is nothing in that to pour.
  cannot-fill:
    That is not for filling.
  gauge-idle:
    The needle rests on its pin. There is no fire.
  gauge-raising:
    The needle is climbing.
  gauge-steaming:
    The needle stands on the red line, at eighty pounds. Steam is up.
  gauge-smothered:
    The needle is stuck at ten.
  gauge-foaming:
    The needle leaps to sixty, drops to twenty, and leaps again.
  fire-already:
    The fire is burning well.
  fire-raking:
    Edie is about to rake that out. Give her a moment.
  fire-no-fuel:
    "With what in it?" says Edie. There is nothing in the firebox to burn.
  fire-no-water:
    "Not with a dry tank!" says Edie, and catches your wrist. "You'll have us both
    through the roof."
  fire-no-match:
    You have nothing to light it with.
  fire-smothers:
    You light the fire. The slack hisses, and thick yellow smoke rolls out of the
    door. "Slack!" says Edie, coughing. "Wet slack! She'll never burn that."
  fire-foams:
    You light the fire and the coal catches, but in a minute the boiler is spitting.
    The gauge jumps up and down. "That's salt," says Edie. "You've given her the
    river."
  fire-catches:
    You put a match to the coal. It catches along one edge, then all at once. "That's
    more like it," says Edie.
  edie-rakes-out:
    Edie Crank rakes out the fire, drains the tank on to the floor, and leans on her
    rake. "Again," she says.
  steam-is-up:
    The needle reaches the red line and stays there. "Steam!" says Edie Crank, and
    for the first time she looks at you as if you might be some use.
  valve-no-steam:
    The handwheel turns, and nothing comes. There is no steam up.
  engine-starts:
    Steam sighs into the cylinder. The flywheel leans, thinks about it, and goes
    round. Under the floor the long shaft begins to turn.
  engine-stops:
    The flywheel slows, and stops. The shaft under the floor goes quiet.
  plate-text:
    [center:ONE MACHINE][center:FIRE drives STEAM][center:STEAM drives the SHAFT][center:the SHAFT drives the TRAIN][center:the TRAIN drives the DRUM]The
    drum must turn AGAINST the engine.[br]An even number of wheels between will do
    it. An odd number will not.
  frame-empty:
    Both studs are empty.
  frame-short:
    One small wheel hangs there. It does not reach across the gap.
  frame-backward:
    The big wheel fills the gap by itself.
  frame-right:
    Two small wheels, iron and brass, fill the gap between them.
  wheels-moving:
    The engine's wheel is spinning. You would leave your fingers in it. Stop the
    engine first.
  no-room-for-small:
    The big wheel takes up the whole gap.
  no-room-for-big:
    There is a small wheel in the way.
  small-wheel-on:
    You hang the wheel on a stud. It meshes on one side, and on the other it
    reaches for something that is not there.
  train-complete:
    You hang the wheel on the other stud. Tooth finds tooth, all the way across.
  big-wheel-on:
    The big wheel drops on to the frame and fills the gap in one.
  crank-spinning:
    The crank is whipping round with the engine. You keep your hands to yourself.
  crank-empty:
    You turn the crank. The engine's wheel goes round, and the drum's wheel does not.
  crank-short:
    You turn the crank. The small wheel spins, but it does not reach the drum's wheel.
  crank-backward:
    You turn the crank and the drum's wheel turns, but the same way as the engine's.
    That would wind the bridge down when you wanted it up.
  crank-right:
    You turn the crank. The engine's wheel goes one way and the drum's wheel goes the
    other, sweet as a watch.
  needle-light:
    It is pointing to LIGHT. The pit is {bare pounds} pounds loaded, and it wants a hundred.
  needle-level:
    It is pointing exactly to LEVEL.
  needle-heavy:
    It is pointing to HEAVY.
  shaft-still:
    The shaft is not turning. There is nothing to hear.
  bearing-roar:
    With the shaft turning, the whole tunnel roars. Your bare ears cannot tell one
    noise from another.
  bearing-sound:
    It hums.
  bearing-mended-sound:
    It hums as low and even as the day it was made.
  shaft-moving:
    Not while the shaft is turning. Stop the engine first.
  brass-bolted-in:
    It is bolted in now, and doing its work.
  fuel-burning:
    It is on fire. That was the idea.
  tunnel-roars:
    The turning shaft fills the tunnel with one great roar.
  needs-spanner:
    You would need your spanner for the bolts.
  bearing-repaired:
    You slack off the bolts and lift the cap. The old brass comes out in two pieces,
    burnt blue. The new one slides in as if it had been waiting, and you bolt it down.
  old-brass-perfect:
    You slack off the bolts and lift the cap. The old brass inside is bright and whole.
    There was nothing wrong with it, so you put it back and keep the new one.
  leaf-already-up:
    The leaf is up already. There is nobody waiting for that. PUSH to lower.
  leaf-already-down:
    The leaf is down already. There is nobody waiting for that. PULL to raise.
  lever-over:
    You throw the great lever over.
  lever-no-steam:
    The lever swings over and back like a loose tooth. There is no steam in the pipes.
  lever-no-engine:
    You feel steam waiting in the pipes, but nothing below is turning. The engine is
    stopped.
  lever-no-train:
    Far below the engine turns, and turns, and nothing takes it up. There is a gap in
    the gear train.
  lever-backward:
    The leaf shudders and moves the wrong way. You haul the lever back. The drum is
    turning with the engine when it should turn against it.
  lever-knock:
    The leaf stirs, and from under the road comes a knocking you can feel in your
    teeth. You haul the lever back. One of the shaft's bearings will not take the load.
  lever-light:
    The leaf lifts an inch, and the engine groans. It is too heavy for its
    counterweight. You ease the lever back before something breaks.
  lever-heavy:
    The leaf jerks and bounces, too light on its hinge. There is more in the pit than
    there should be. You ease the lever back.
  ship-goes:
    The leaf goes up. It goes up smoothly, tooth by tooth, until it stands on end
    against the sky. Below, a whistle blows, and the Saint Elfrida slides through the
    gap with every porthole waving.

    On the road, Dr Penrose is already turning the horse. There is the other way still
    to do.
  wagon-goes:
    The leaf comes down, as gently as a lid, and meets the far bank without a sound.
    The ambulance wagon goes over it at a trot. The boy is sitting up.

    Down on the river the mate has seen it, and for once he is not shouting. There is
    the other way still to do.
  wagon-goes-second:
    The leaf comes down behind the ship, as gently as a lid, and the ambulance wagon
    goes over it at a trot. The boy is sitting up to watch the wheels.
  ship-goes-second:
    The leaf goes up behind the wagon until it stands on end against the sky. A whistle
    blows, and the Saint Elfrida slides through with every porthole waving.
  bridge-honest:
    Mr Sallow writes his own letter to the harbour board, and asks you to post it. When
    you look back from the road there is a light in his parlour, and you can hear a
    clock.
  bridge-silent:
    You write your report. Mr Sallow reads the line about the pit, signs beneath it, and
    says nothing. When you look back from the road, his parlour is dark.

before the game starts
  change the player to the fitter
