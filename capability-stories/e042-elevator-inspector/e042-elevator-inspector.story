story
  title: Going Up
  id: e042-elevator-inspector
  story-version: 0.1.0
  ifid: 7E1B52C4-93AD-4F0E-8D66-42A1C07B9E35
  use scoring
    rank "Visitor" at 0
    rank "Trainee" at 10
    rank "Competent Person" at 30
    rank "Inspector of Lifts" at 50
  authors:
    The Chord elegance corpus
  description: A tower of forty floors, a lift that stops at a forty-first, and three hours to sign for it.
  prologue:
    The call came from Quillon Tower at ten last night. Lift four has been stopping at a floor that has no button.

    You have inspected lifts for nineteen years. Lifts stop between floors all the time. They do not, as a rule, open.

    It is twenty to five in the morning. The building opens at eight.

  on every turn
    raise minute by 1
    raise hour by 1 when minute is 60
    set minute to 0 when minute is 60
    set load to 0
    raise load by 80 when the player is in the Lift Car
    raise load by 400 when the trolley is in the Lift Car
    raise load by 120 when the trunk is in the Lift Car
    lose building-opens when hour is 8

  when dwell expires
    phrase car-stays when over-limit
    phrase car-leaves-with-you when not over-limit and the player is in the Lift Car
    phrase car-leaves-without-you when not over-limit and the player is in the Unnumbered Landing
    move lift four to the Lobby when not over-limit

define counter hour starts 4

define counter minute starts 40

define counter load

define condition fit-to-run: the controller is not tripped and the key switch is run and the inspection switch is normal and load is at most 480

define condition over-limit: load is more than 480

## The odd floor keeps its doors open for three turns, and then the car goes home.

define timer dwell
  opened
  lingering
  closing
    The lift doors twitch. They are thinking of closing.

## The building's day, told by the clock.

define phrasebook small-hours while hour is less than 6
  sky:
    The sky is black, and the rain comes out of it sideways.
  lobby-light:
    One light in three is on.

define phrasebook first-light while hour is 6
  sky:
    There is a grey line along the river. It is still raining.
  lobby-light:
    The lights are coming on in rows.

define phrasebook morning
  sky:
    It is morning, of a sort, and the rain has thinned to a drizzle.
  lobby-light:
    All the lights are on, and the marble looks expensive.

define sequence the chimes
  at turn 80
    phrase chime-six
  at turn 140
    phrase chime-seven
  at turn 185
    phrase chime-quarter-to

## Anything that asks the car to move first has to find it fit to move.

define trait wants-a-working-car
  on the player pushing while the controller is tripped, before floor-button, before last-of-the-day
    refuse brake-is-down

  on the player pushing while the key switch is test, before floor-button, before last-of-the-day
    refuse car-on-test

  on the player pushing while the inspection switch is inspection, before floor-button, before last-of-the-day
    refuse car-on-inspection

  on the player pushing while over-limit, before floor-button, before last-of-the-day
    refuse overloaded

define trait floor-button
  data
    landing: entity

  on the player pushing
    stop dwell
    move lift four to its landing
    phrase floor-called

## Nineteen is the end of the tenant's day. Done in order, it stops on the way.

define trait last-of-the-day
  score odd-floor worth 10

  on the player pushing
    stop dwell
    phrase floor-called when lift four is not dined
    phrase odd-stop-wedged when lift four is dined and the wedge is stuck
    phrase odd-stop-refused when lift four is dined and the wedge is pulled and the controller is not bypassed
    phrase odd-stop-opens when lift four is dined and doors-will-open
    move lift four to the Nineteenth Floor when not (lift four is dined and doors-will-open)
    move lift four to the Unnumbered Landing when lift four is dined and doors-will-open
    restart dwell when lift four is dined and doors-will-open
    award odd-floor when lift four is dined and doors-will-open
    change lift four to idle

## Any floor out of its turn, and the day has to begin again.

define trait out-of-turn
  after the player pushing
    change lift four to idle

## What was pushed into the car can be got out again at any landing.

define trait rolls-out
  on the player pulling while the player is not in the Lift Car
    refuse pull-only-from-car

  on the player pulling while the player is in the Lift Car
    move it to lift four's location
    phrase rolled-out
    restart dwell when lift four is at the Unnumbered Landing

extend action pulling
  grammar
    push the target out
    roll the target out
    pull the target out

define trait signable-card
  on the player signing while it is signed
    refuse card-already-signed

  on the player signing while not the player has the pen
    refuse need-pen

  on the player signing while the player has the pen
    change it to signed
    phrase card-signed

define trait signable-certificate
  on the player signing while not the player has the pen
    refuse need-pen

  on the player signing while the player is not in the Lobby
    refuse sign-in-lobby

  on the player signing while Ruthanne is not in the Lobby
    refuse sign-needs-ruthanne

  on the player signing while the controller is not sound
    refuse sign-relay-out

  on the player signing while the jumper lead is in the terminals
    refuse sign-lead-in

  on the player signing while the key switch is not run
    refuse sign-on-test

  on the player signing while the trunk is not proven
    refuse sign-landing

  on the player signing while the hose cabinet is not known
    refuse sign-one-way

  on the player signing while Ruthanne is guarded
    refuse sign-manager

  on the player signing while Ruthanne is not guarded
    win certified

define action signing
  grammar
    sign the paper
  the paper must be reachable
  default responses
    no answer:
      phrase cannot-sign

define trait condemnable
  on the player condemning
    phrase condemn-first when the certificate is blank
    lose condemned when the certificate is hovering
    change the certificate to hovering

define action condemning
  grammar
    condemn the paper
    refuse the paper
    reject the paper
  the paper must be reachable
  default responses
    no answer:
      phrase cannot-condemn

define action checking-time
  grammar
    time
    check time
    what time is it
  phrase the-time with hours = hour and minutes = minute

extend action inserting
  grammar
    bridge the container with the item
    clip the item to or onto or across the container
    connect the item to the container

create the Landings
  a region

create the Loading Bay aka bay
  a room
  north to the Lobby

  A concrete bay behind the tower, lit by one tube that cannot make up
  its mind. Rain blows in under the shutter. The lobby is north.

create a shutter aka rain, tube
  a thing, singular, scenery
  in the Loading Bay

  Half down, or half up. The rain has a view on it.

create a trolley aka test weights, weights, weight trolley
  a thing, singular, pushable, rolls-out
  in the Loading Bay

  Twenty cast-iron test weights at twenty kilos each, on a trolley. Four
  hundred kilos, certified. It rolls well once you get it going: push it
  the way you want it to go.

  pushing
    between the Loading Bay and the Lobby

create the Lobby
  a room
  in the Landings
  east to the Manager's Office
  down to the Basement Passage
  in to the Lift Car, one-way admits pushing
  in is blocked while lift four is not at the Lobby: car-elsewhere

  Marble, and a great deal of it. Lift four is in the
  north wall, the manager's office is east, the loading bay south, and a
  service stair goes down.

  after the player entering
    phrase lobby-light

create a marble aka wall, lights
  a thing, singular, scenery
  in the Lobby

  It was chosen by somebody who did not have to clean it.

create the Manager's Office aka office
  a room

  A desk, a kettle, and a framed photograph of the tower without any
  weather in it. The lobby is west.

create a desk
  a supporter, singular, scenery
  in the Manager's Office

  Everything on it is square to the edge.

create a photograph aka kettle, frame
  a thing, singular, scenery
  in the Manager's Office

  Forty rows of windows. You count them, from habit. There are forty-one.

create a leaving card aka card, envelope
  a thing, singular, signable-card
  on the desk
  states: blank, signed

  on the player examining
    phrase card-blank when the leaving card is blank
    phrase card-has-you when the leaving card is signed

create the Basement Passage aka passage, basement
  a room
  east to the Maintenance Workshop
  west to the Lift Pit

  Painted pipes and a painted floor, both green. The workshop is east,
  a low steel door stands open to the west, and the stair goes up.

create some pipes aka steel door, floor
  a thing, plural, scenery
  in the Basement Passage

  Green. Somebody had the paint.

create the Maintenance Workshop aka workshop
  a room

  A bench, a vice, and a calendar with one day ringed: tomorrow. The
  passage is west.

create a calendar aka bench, vice
  a thing, singular, scenery
  in the Maintenance Workshop

  The ring has been gone over several times.

create the Lift Pit aka pit
  a room

  The bottom of lift four's shaft: a concrete box with two buffers in it
  and forty floors of dark above. Things fall down here. The passage is
  east.

create some buffers aka shaft, dark
  a thing, plural, scenery
  in the Lift Pit

  Two fat springs, for the day everything else has failed. They have
  never been touched.

create a postcard
  a thing, singular
  in the Lift Pit

  A picture of a harbour in the sun. It is addressed to Mr Lindgren,
  Twenty-Seven and a Half, Quillon Tower. It has been trodden on by a
  lift.

create the Fourth Floor
  a room
  in the Landings
  west to the Post Room
  in to the Lift Car, one-way admits pushing
  in is blocked while lift four is not at the Fourth Floor: car-elsewhere

  Grey carpet, grey doors, and a sign pointing west to the post room.
  Lift four is in the north wall.

create the Post Room
  a room

  Forty rows of pigeonholes and a book for signing. The landing is east.

create some pigeonholes aka rows, sign
  a thing, plural, scenery
  in the Post Room

  One row to a floor. Between twenty-seven and twenty-eight someone has
  screwed up a biscuit tin. It is empty. Somebody collects.

create a post book aka book
  a thing, singular, scenery, readable
  in the Post Room

  on the player examining, reading
    phrase post-book-reads

create the Nineteenth Floor
  a room
  in the Landings
  west to the Laundry
  in to the Lift Car, one-way admits pushing
  in is blocked while lift four is not at the Nineteenth Floor: car-elsewhere

  The same grey carpet, warmer. The air smells of soap from the laundry
  to the west. Lift four is in the north wall.

create the Laundry
  a room

  Four machines for the uniforms, and a rail. The landing is east.

create a rail aka shirt, shirts, machines, socks
  a thing, singular, scenery
  in the Laundry

  Uniforms, uniforms, and at the end one man's shirts and four pairs of
  darned socks. A docket is pinned to them: IN AFTER DINNER, OUT BY
  EVENING. DAILY.

create the Twenty-Seventh Floor
  a room
  in the Landings
  up to the Service Stair
  in to the Lift Car, one-way admits pushing
  in is blocked while lift four is not at the Twenty-Seventh Floor: car-elsewhere

  Grey carpet and a view of other people's offices. The service stair
  goes up from here, and is locked below. Lift four is in the north wall.

create the Service Stair aka stair, half-landing
  a room
  up to the Twenty-Eighth Floor
  north to the Crawlway through the hose cabinet

  A concrete half-landing between twenty-seven and twenty-eight. You
  have climbed one more flight to get here than the numbers allow for. A
  red fire-hose cabinet is set in the north wall.

create a hose cabinet aka cabinet, fire-hose cabinet, hose
  a door, singular
  states: bolted, known
  score way-out worth 10

  on the player opening while the hose cabinet is bolted and the player is in the Service Stair
    refuse cabinet-fast

  after the player opening
    phrase cabinet-gives when the hose cabinet is bolted
    change the hose cabinet to known
    award way-out

  on the player examining
    phrase cabinet-outside when the player is in the Service Stair
    phrase cabinet-inside when the player is in the Crawlway

create the Twenty-Eighth Floor
  a room
  in the Landings
  in to the Lift Car, one-way admits pushing
  in is blocked while lift four is not at the Twenty-Eighth Floor: car-not-at-twenty-eight

  Grey carpet again. The service stair goes down. Lift four's landing
  doors are in the north wall, with a small round hole in the corner for
  a drop key.

create some landing doors aka doors, hole, round hole
  a thing, plural, scenery, openable, lockable with the drop key, starts locked
  in the Twenty-Eighth Floor

  Brushed steel.

  after the player opening
    phrase doors-show-roof when roof-in-reach
    phrase doors-show-nothing when not roof-in-reach

  phrase detail while the landing doors is open and roof-in-reach:
    They stand open. The roof of the car is below the sill, down a short
    ladder.

  phrase detail while the landing doors is open and not roof-in-reach:
    They stand open on the shaft. There is no car in it that you can see.

define condition doors-will-open: the wedge is pulled and the controller is bypassed

define condition roof-in-reach: lift four is at the Twenty-Seventh Floor or lift four is at the Unnumbered Landing

create a shaft aka ladder, open shaft
  a thing, singular, scenery, enterable, climbable
  in the Twenty-Eighth Floor

  on the player examining
    phrase shaft-shut when the landing doors is not open
    phrase doors-show-roof when the landing doors is open and roof-in-reach
    phrase doors-show-nothing when the landing doors is open and not roof-in-reach

  on the player entering, climbing while the landing doors is not open
    refuse shaft-shut

  on the player entering, climbing while the landing doors is open
    kill the player you-fall when not roof-in-reach
    move the player to the Car Top when roof-in-reach

create the Thirty-First Floor aka canteen
  a room
  in the Landings
  east to the Viewing Gallery
  in to the Lift Car, one-way admits pushing
  in is blocked while lift four is not at the Thirty-First Floor: car-elsewhere

  The staff canteen: forty chairs on forty tables, and a hatch with its
  blind down. A glass door leads east to the viewing gallery. Lift four
  is in the north wall.

create a hatch aka blind, chairs, tables, menu
  a thing, singular, scenery
  in the Thirty-First Floor

  A menu is taped to the blind. Under DINNER, NOON someone has added in
  pencil: Mr L., small portion, usual table.

create the Viewing Gallery aka gallery
  a room

  Glass on three sides, the river below, and the canteen to the west.

  after the player entering
    phrase sky

create a glass aka window, windows, view, river, reflection
  a thing, singular, scenery
  in the Viewing Gallery

  The office block across the river gives you back a reflection of the
  tower, dark from top to bottom, except for one lit window. You count
  up to it. It is above twenty-seven, and it is below twenty-eight.

  after the player examining
    phrase sky

create the Fortieth Floor
  a room
  in the Landings
  up to the Motor Room
  in to the Lift Car, one-way admits pushing
  in is blocked while lift four is not at the Fortieth Floor: car-elsewhere

  No carpet. A steel ladder goes up through a hatch to the motor room.
  Lift four is in the north wall.

create the Motor Room
  a room
  up to the Roof

  Four hoists in a row under a low ceiling. Lift four's is at the end,
  with its controller beside it: a grey cabinet holding a key switch, a
  pair of terminals and a relay. A hand wheel stands on the hoist. The
  ladder goes up to the roof, and down.

create a controller aka grey cabinet, hoist, hoists, brake
  a thing, singular, scenery
  in the Motor Room
  states, reversible: sound, bypassed, tripped

  A card inside the door says, in pencil: DOOR OFF LIST = BRAKE. TO WORK
  ON RELAY: TEST, THEN BRIDGE, THEN PULL. THEN BACK TO RUN. OTHERWISE:
  WHEEL.

  phrase detail while the controller is tripped:
    The brake is down. The hand wheel will wind it off.

  phrase detail while the controller is bypassed:
    The relay is out and the lead is across the terminals. The car will
    now open anywhere it stops, which is not a thing you would sign for.

create a key switch aka switch
  a thing, singular, scenery, settable
  in the Motor Room
  states, reversible: run, test

  A switch with two positions: RUN and TEST.

  phrase detail while the key switch is run:
    It is at RUN.

  phrase detail while the key switch is test:
    It is at TEST.

  on the player setting to run
    change the key switch to run
    phrase switch-to-run

  on the player setting to test
    change the key switch to test
    phrase switch-to-test

create some terminals aka terminal
  a container, plural, scenery
  in the Motor Room
  holds 1

  Two brass posts, a hand's width apart.

  on the player inserting the jumper lead
    phrase lead-across

create a relay
  a thing, singular, scenery, pullable, pushable
  in the Motor Room
  states, reversible: seated, drawn
  score clean-pull worth 10

  A clear plastic block the size of a matchbox, in a socket.

  phrase detail while the relay is seated:
    It is in its socket.

  phrase detail while the relay is drawn:
    It hangs out of its socket on its wires. Push it to put it back.

  on the player pulling while the relay is not seated
    refuse relay-already-out

  on the player pulling while the relay is seated
    change the relay to drawn
    phrase relay-comes-out

  on the player pushing while the relay is not drawn
    refuse relay-already-in

  on the player pushing while the relay is drawn
    change the relay to seated
    phrase relay-goes-in

  after the player pulling
    award clean-pull when the key switch is test and the jumper lead is in the terminals

create a hand wheel aka wheel
  a thing, singular, scenery
  in the Motor Room

  Yellow, spoked, and worn where the hands go.

  on the player turning while the controller is not tripped
    refuse wheel-not-needed

  on the player turning while the controller is tripped
    change the relay to seated
    phrase wheel-winds

define machine the safety chain
  starts sound

  state sound
    when pulling the relay while the key switch is test and the jumper lead is in the terminals: bypassed
    when pulling the relay: tripped

  state bypassed
    on enter
      change the controller to bypassed
      phrase chain-bypassed
    on exit
      change the controller to sound
    when pushing the relay: sound
    when taking the jumper lead: tripped

  state tripped
    on enter
      change the controller to tripped
      phrase chain-tripped
    on exit
      change the controller to sound
    when turning the hand wheel: sound

create the Roof
  a room

  Gravel, aerials, and a rail that comes up to your hip. The
  ladder goes down.

  after the player entering
    phrase sky

create some aerials aka gravel, parapet
  a thing, plural, scenery
  in the Roof

  They hum. You stay on the ladder side of them.

create the Unnumbered Landing
  a room
  in the Landings
  west to the Sitting Room
  score landing-held worth 10
  in to the Lift Car, one-way admits pushing
  in is blocked while lift four is not at the Unnumbered Landing: car-gone-from-odd-floor

  A lift landing like the others, except that it has a rug, a brass
  umbrella stand, and no number on the wall. A door stands open to the
  west, and there is a smell of toast.

  on every turn while over-limit and lift four is at the Unnumbered Landing and the player is in the Unnumbered Landing, once
    change the trunk to proven
    award landing-held
    phrase landing-proven

create an umbrella stand aka rug, stand, toast
  a thing, singular, scenery
  in the Unnumbered Landing

  Two umbrellas, both dry. The rug has been swept this morning.

create a trunk aka directories
  a thing, singular, pushable, rolls-out
  in the Unnumbered Landing
  states: standing, proven

  A cabin trunk on castors, full of telephone directories, 1961 to 1994.
  A label says 120 KILOS, DO NOT LIFT. It could be pushed.



create the Sitting Room
  a room
  north to the Truss Gallery
  south to the Crawlway while the wardrobe is parted

  passage to the Crawlway
    grammar
      go through the wardrobe
      enter the wardrobe
    while the wardrobe is parted

  An armchair, a gas ring, a shelf of tide tables, and one good lamp.
  The ceiling is low, because the floor above did not know it was here.
  A wardrobe fills the south wall. The landing is east, and a glazed
  door goes north.

create an armchair aka gas ring, tide tables, shelf, lamp, ceiling
  a thing, singular, scenery
  in the Sitting Room

  Everything here has been mended at least once, by the same careful hand.

create a raincoat aka coat
  a thing, singular, wearable
  in the Sitting Room

  A long fawn raincoat on a hook by the wardrobe. It is soaking wet. You
  look at the lamp, and at the closed window, and then at the raincoat
  again. It has been raining since midnight, and nobody has called the
  lift.

create a wardrobe aka coats, clothes, draught
  a thing, singular, scenery, pushable, pullable, openable
  in the Sitting Room
  states: crowded, parted

  A big double wardrobe, older than the building.

  phrase detail while the wardrobe is crowded:
    It is crammed with coats, and the coats are moving, slightly, in a
    draught.

  phrase detail while the wardrobe is parted:
    The coats are pushed to either side. Behind them there is no back,
    only a passage going south.

  on the player pushing, pulling, searching
    phrase coats-part when the wardrobe is crowded
    phrase coats-parted-already when the wardrobe is parted
    change the wardrobe to parted

  after the player opening
    phrase coats-part when the wardrobe is crowded
    change the wardrobe to parted

create the Truss Gallery
  a room

  A long narrow space among steel beams as thick as you are. This is
  what holds up the twelve floors overhead, and somebody has put a
  geranium on it. A slot of window looks down on the river. The
  sitting room is south.

  after the player entering
    phrase sky

create some beams aka geranium, slot, steel
  a thing, plural, scenery
  in the Truss Gallery

  Riveted, painted, dusted.

create the Crawlway
  a room

  A builders' passage, just wide enough for a coat with a man in it. It
  runs from the back of the wardrobe, north, to a red steel panel in the
  south end. There are wet footprints on the boards.

create some footprints aka boards, panel
  a thing, plural, scenery
  in the Crawlway

  One pair of shoes, going out, and the same pair coming back.

create lift four aka lift, elevator
  a vehicle, singular, scenery, condemnable
  in the Lobby
  movement: flight
  drive: control
  destinations: the Lobby, the Fourth Floor, the Nineteenth Floor, the Twenty-Seventh Floor, the Unnumbered Landing, the Twenty-Eighth Floor, the Thirty-First Floor, the Fortieth Floor
  pace: 1 turns
  aboard: the Lift Car, the Car Top
  boarded through: the Lift Car
  states, reversible: idle, posted, dined

  Steel doors, open. The car inside is lit and waiting.

create the Lift Car aka car
  a room
  out to outside
  in is blocked: already-in

  A steel box with a mirror, a handrail and a panel of buttons, most of
  them dark. A gauge over the door gives the load. A plate says 480 KG,
  SIX PERSONS, NO SMOKING.

create a mirror aka handrail, rail, plate
  a thing, singular, scenery
  in the Lift Car

  You look like someone who has been up since four.

create a button panel aka panel, buttons
  a thing, singular, scenery
  in the Lift Car

  G, 4, 19, 27, 28, 31 and 40 are lit. The rest are dark until eight.
  Three of the lit ones have been worn bright by somebody's thumb: 4, 19
  and 31.

create a gauge aka load, needle
  a thing, singular, scenery
  in the Lift Car

  on the player examining
    phrase gauge-reads with total = load

create button G aka G, ground, lobby button
  a thing, singular, scenery, wants-a-working-car, floor-button with landing the Lobby, out-of-turn
  in the Lift Car

  G, for ground. It is lit.

  phrase floor-called:
    The doors close, the car drops, and the doors open. "Ground floor,"
    says the voice.

create button four aka 4, four, fourth
  a thing, singular, scenery, wants-a-working-car, floor-button with landing the Fourth Floor
  in the Lift Car

  It is worn bright.

  after the player pushing
    change lift four to posted

  phrase floor-called:
    The doors close and open again on grey carpet. "Floor four," says
    the voice.

create button nineteen aka 19, nineteen, nineteenth
  a thing, singular, scenery, wants-a-working-car, last-of-the-day
  in the Lift Car

  It is worn bright.

  phrase floor-called:
    The doors close and open again on warm air and soap. "Floor
    nineteen," says the voice.

create button twenty-seven aka 27, twenty-seven, twenty-seventh
  a thing, singular, scenery, wants-a-working-car, floor-button with landing the Twenty-Seventh Floor, out-of-turn
  in the Lift Car

  It is lit.

  phrase floor-called:
    The doors close. The car runs, and settles. "Floor twenty-seven,"
    says the voice.

create button twenty-eight aka 28, twenty-eight, twenty-eighth
  a thing, singular, scenery, wants-a-working-car, floor-button with landing the Twenty-Eighth Floor, out-of-turn
  in the Lift Car

  It is lit.

  phrase floor-called:
    The doors close. The car runs, and settles. "Floor twenty-eight,"
    says the voice.

create button thirty-one aka 31, thirty-one, thirty-first
  a thing, singular, scenery, wants-a-working-car, floor-button with landing the Thirty-First Floor
  in the Lift Car

  It is worn bright.

  after the player pushing
    change lift four to idle when lift four is dined
    change lift four to dined when lift four is posted

  phrase floor-called:
    The doors close, your ears pop, and the doors open on chairs. "Floor
    thirty-one," says the voice.

create button forty aka 40, forty, fortieth
  a thing, singular, scenery, wants-a-working-car, floor-button with landing the Fortieth Floor, out-of-turn
  in the Lift Car

  It is lit.

  phrase floor-called:
    The doors close and the car goes up for some time. "Floor forty,"
    says the voice.

create some dark buttons aka 1, 2, 3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 20, 21, 22, 23, 24, 25, 26, 29, 30, 32, 33, 34, 35, 36, 37, 38, 39
  a thing, plural, scenery
  in the Lift Car

  Dark until eight, when the tenants arrive.

  on the player pushing
    refuse button-dark

create a call button
  a thing, singular, scenery, wants-a-working-car
  in the Landings

  A round button in a steel plate.

  on the player pushing
    phrase car-already-here when lift four is here
    phrase car-comes when lift four is not here
    stop dwell
    move lift four here

create the Car Top
  a room
  out to the Twenty-Eighth Floor, one-way
  out is blocked while not roof-in-reach: no-way-off
  up is blocked: use-the-box
  down is blocked: use-the-box

  The roof of the car: a greasy steel deck the size of a dining table,
  with a control box on a post and the ropes going up into the dark. On
  every side there is a gap you could post a person through.

create some ropes aka gap, deck, dark
  a thing, plural, scenery
  in the Car Top

  Six steel ropes, any one of which would do. You were told that on your
  first day, and you have thought about it on every day since.

create an inspection switch aka control box, box, switch
  a thing, singular, scenery, settable
  in the Car Top
  states, reversible: normal, inspection

  A yellow box with an UP button, a DOWN button, and a switch: NORMAL or
  INSPECTION.

  phrase detail while the inspection switch is normal:
    It is at NORMAL.

  phrase detail while the inspection switch is inspection:
    It is at INSPECTION. The car now belongs to you.

  on the player setting to normal
    change the inspection switch to normal
    phrase inspection-off

  on the player setting to inspection
    change the inspection switch to inspection
    phrase inspection-on

create some odd doors aka doors, unnumbered doors, number
  a thing, plural, scenery
  in the Car Top

  on the player examining
    phrase odd-doors-above when lift four is at the Twenty-Seventh Floor
    phrase odd-doors-level when lift four is at the Unnumbered Landing and the wedge is stuck
    phrase odd-doors-free when lift four is at the Unnumbered Landing and the wedge is pulled
    phrase other-doors when not roof-in-reach

create a wedge
  a thing, singular
  states: stuck, pulled
  score wedge-out worth 10

  on the player examining
    phrase wedge-near when the wedge is stuck
    phrase wedge-out-now when the wedge is pulled

  after the player taking, once
    change the wedge to pulled
    award wedge-out
    phrase wedge-comes-out

create an up button aka up
  a thing, singular, scenery
  in the Car Top
  states: fresh, warned

  Marked with an arrow, in case.

  on the player pushing while the inspection switch is not inspection
    refuse box-dead

  on the player pushing while the controller is tripped
    refuse brake-is-down

  on the player pushing while the controller is not tripped
    kill the player shaft-ceiling when lift four is at the Fortieth Floor and the up button is warned
    phrase ceiling-warning when lift four is at the Fortieth Floor and the up button is fresh
    change the up button to warned when lift four is at the Fortieth Floor
    phrase creeping-up when lift four is not at the Fortieth Floor
    select on lift four's location
      when lobby
        move lift four to the Fourth Floor
      when fourth-floor
        move lift four to the Nineteenth Floor
      when nineteenth-floor
        move lift four to the Twenty-Seventh Floor
      when twenty-seventh-floor
        move lift four to the Unnumbered Landing
      when unnumbered-landing
        move lift four to the Twenty-Eighth Floor
      when twenty-eighth-floor
        move lift four to the Thirty-First Floor
      when thirty-first-floor
        move lift four to the Fortieth Floor
    move the wedge here when the wedge is stuck and lift four is at the Unnumbered Landing
    move the wedge offstage when the wedge is stuck and lift four is not at the Unnumbered Landing

create a down button aka down
  a thing, singular, scenery
  in the Car Top

  Marked with an arrow, the other way.

  on the player pushing while the inspection switch is not inspection
    refuse box-dead

  on the player pushing while the controller is tripped
    refuse brake-is-down

  on the player pushing while lift four is at the Lobby
    refuse at-the-bottom

  on the player pushing while lift four is not at the Lobby
    select on lift four's location
      when fourth-floor
        move lift four to the Lobby
      when nineteenth-floor
        move lift four to the Fourth Floor
      when twenty-seventh-floor
        move lift four to the Nineteenth Floor
      when unnumbered-landing
        move lift four to the Twenty-Seventh Floor
      when twenty-eighth-floor
        move lift four to the Unnumbered Landing
      when thirty-first-floor
        move lift four to the Twenty-Eighth Floor
      when fortieth-floor
        move lift four to the Thirty-First Floor
    move the wedge here when the wedge is stuck and lift four is at the Unnumbered Landing
    move the wedge offstage when the wedge is stuck and lift four is not at the Unnumbered Landing
    phrase creeping-down

create a pen
  a thing, singular

  Black ink. The form is particular about it.

create an inspection sheet aka sheet
  a thing, singular, readable

  on the player examining, reading
    phrase sheet-head
    phrase sheet-landing-done when the trunk is proven
    phrase sheet-landing-not when the trunk is standing
    phrase sheet-way-done when the hose cabinet is known
    phrase sheet-way-not when the hose cabinet is bolted
    phrase sheet-relay-done when the controller is sound and the jumper lead is not in the terminals
    phrase sheet-relay-not when the controller is not sound or the jumper lead is in the terminals
    phrase sheet-manager-done when Ruthanne is plain
    phrase sheet-manager-not when Ruthanne is guarded

create a certificate
  a thing, singular, signable-certificate, condemnable
  states: blank, hovering

  A certificate of thorough examination for lift four. You can sign it,
  in the lobby, with the manager there to witness it. Or you can condemn
  the lift, anywhere, on your own.

create a wristwatch aka watch
  a thing, singular of watches, wearable

  on the player examining
    phrase the-time with hours = hour and minutes = minute

create a drop key
  a thing, singular

  A steel rod with a triangular end. It opens landing doors from the
  wrong side. That is all it does, and it is enough.

create a jumper lead aka lead, jumper
  a thing, singular

  A foot of red cable with a clip at each end.

create Ruthanne aka manager
  a person
  pronouns she
  in the Lobby
  mood nervous
  states: guarded, plain

  A tidy woman with a lanyard and a clipboard. She is standing exactly
  between you and the lift.

  goal the-paperwork, low
    active when minute is less than 10 and hour is less than 8
    act ruthanne-goes-to-the-office
    move to the Manager's Office
    act ruthanne-files
    wait for minute is at least 10
    act ruthanne-goes-back
    move to the Lobby
    act ruthanne-returns

create Ozzie
  a person
  pronouns he
  in the Maintenance Workshop
  mood sad
  states: gloomy, cheered
  carries the drop key
  carries the jumper lead

  Forty-one years in the same boiler suit, or a series of them.

  on the player asking Ozzie for the drop key
    phrase ozzie-lends-key when Ozzie has the drop key
    phrase ozzie-key-lent when not Ozzie has the drop key
    move the drop key to the player when Ozzie has the drop key

  on the player asking Ozzie for the jumper lead
    phrase ozzie-no-lead when Ozzie is gloomy
    phrase ozzie-lends-lead when Ozzie is cheered and Ozzie has the jumper lead
    phrase ozzie-lead-lent when Ozzie is cheered and not Ozzie has the jumper lead
    move the jumper lead to the player when Ozzie is cheered and Ozzie has the jumper lead

  after the player giving the leaving card
    phrase ozzie-gets-card when the leaving card is signed
    phrase ozzie-blank-card when the leaving card is blank
    change Ozzie to cheered when the leaving card is signed
    move the leaving card to the player when the leaving card is blank

create the lift voice aka voice
  a person, scenery
  pronouns it
  in the Lift Car
  mood calm

  It comes from a grille over the door. It has a pleasant manner and one
  subject.

  default responses
    no answer:
      phrase voice-anything

create Mr Lindgren aka lindgren, tenant
  a person
  pronouns he
  in the Sitting Room
  mood calm
  states: alone, cautious, at-ease, trusting

  A thin old man in a cardigan and polished shoes. He has the look of
  someone who has been expecting an inspector since about 1994.

  on every turn while Mr Lindgren is alone and Mr Lindgren is here
    phrase lindgren-looks-up
    change Mr Lindgren to cautious

  after the player giving the postcard
    change Mr Lindgren to trusting
    phrase lindgren-postcard

  goal the-morning, low
    active when minute is less than 40
    act lindgren-fills-the-kettle
    act lindgren-goes-to-the-gallery
    move to the Truss Gallery
    act lindgren-looks-at-the-river
    act lindgren-goes-to-sit
    move to the Sitting Room
    act lindgren-sits

create Dilys aka cleaner
  a person, patrol with wait-turns 6
  route
    the Basement Passage
    the Lobby
    the Manager's Office
    the Lobby
  pronouns she
  in the Basement Passage
  mood content

  The night cleaner. She has a mop, a bucket, and opinions.

  when Dilys moves
    phrase dilys-comes when Dilys is here and hour is less than 8

create Inspector aka me
  a person
  playable
  starts in the Loading Bay
  carries the pen
  carries the inspection sheet
  carries the certificate
  wears the wristwatch

  Hard hat, tidy boots, eighty kilos. You know the figure because it is
  part of the job.

define topics for Ruthanne
  about "lindgren", "mr lindgren", "the tenant", "the hidden floor", "the odd floor", "the floor with no button", "the floor", "twenty-seven and a half":
    raise ruthanne-weight by 1 when Mr Lindgren is alone
    phrase ruthanne-turns-aside when Mr Lindgren is alone and ruthanne-weight is less than 3
    phrase ruthanne-nearly when Mr Lindgren is alone and ruthanne-weight is at least 3
    phrase ruthanne-tells when Mr Lindgren is not alone and Ruthanne is guarded
    phrase ruthanne-told when Mr Lindgren is not alone and Ruthanne is plain
    change Ruthanne to plain when Mr Lindgren is not alone
  about "lift four", "the lift", "the certificate":
    phrase ruthanne-lift
  about "ozzie", "the card", "the leaving card":
    phrase ruthanne-ozzie
  about "dilys", "the cleaner":
    phrase ruthanne-dilys
  about "the wardrobe", "the crawlway", "the hose cabinet", "the way out", "the second way":
    phrase ruthanne-way-secret when the hose cabinet is bolted
    phrase ruthanne-way when not the hose cabinet is bolted

define counter ruthanne-weight

define greetings for Ruthanne
  first time: phrase ruthanne-hello
  on return: phrase ruthanne-again

define manner for Ruthanne
  when Ruthanne is guarded:
    beat "She squares the papers on her clipboard."
    beat "She looks at the clock over your shoulder."
    beat "She smiles with the front of her face."
  when Ruthanne is plain:
    beat "She has put the clipboard down."
    beat "She looks at you while she says it."

define topics for Ozzie
  about "the drop key", "key", "the landing doors", "the doors":
    phrase ozzie-lends-key when Ozzie has the drop key
    phrase ozzie-key-lent when not Ozzie has the drop key
    move the drop key to the player when Ozzie has the drop key
  about "the jumper lead", "lead", "jumper", "the cable":
    phrase ozzie-no-lead when Ozzie is gloomy
    phrase ozzie-lends-lead when Ozzie is cheered and Ozzie has the jumper lead
    phrase ozzie-lead-lent when Ozzie is cheered and not Ozzie has the jumper lead
    move the jumper lead to the player when Ozzie is cheered and Ozzie has the jumper lead
  about "the hidden floor", "the odd floor", "the floor", "the floor with no button", "the wedge":
    phrase ozzie-floor-gloomy when Ozzie is gloomy
    phrase ozzie-floor when Ozzie is cheered
  about "lindgren", "mr lindgren", "the tenant":
    phrase ozzie-who when Mr Lindgren is alone
    phrase ozzie-lindgren when Mr Lindgren is not alone
  about "the relay", "the controller", "the brake", "the motor room":
    phrase ozzie-relay
  about "retirement", "tomorrow", "the cake", "the card", "the leaving card":
    phrase ozzie-retires when Ozzie is gloomy
    phrase ozzie-cheered-card when Ozzie is cheered
  about "ruthanne", "the manager": phrase ozzie-ruthanne

define greetings for Ozzie
  first time:
    phrase ozzie-hello
    Ozzie asks the-cake
  on return: phrase ozzie-again

define exchange the-cake for Ozzie
  answer "yes", "of course", "i will":
    phrase ozzie-cake-yes
  answer "no", "sorry", "i can't":
    phrase ozzie-cake-no
  on leaving:
    phrase ozzie-cake-left
  on silence:
    phrase ozzie-cake-silence

define manner for Ozzie
  when Ozzie is gloomy:
    beat "He wipes a spanner that is already clean."
    beat "He looks at the calendar."
  when Ozzie is cheered:
    beat "The card is propped up against the vice."
    beat "He is nearly humming."

define conversation the-day for the lift voice
  about "the tenant", "lindgren", "mr lindgren", "the pattern", "the buttons"
  beat:
    phrase voice-four
  beat:
    phrase voice-thirty-one
  beat:
    phrase voice-nineteen
  conclusion:
    phrase voice-silent

define topics for the lift voice
  about "the hidden floor", "the odd floor", "the floor with no button", "the floor": phrase voice-between
  about "post", "the postcard", "letters": phrase voice-four
  about "dinner", "food", "lunch", "the canteen": phrase voice-thirty-one
  about "washing", "the laundry": phrase voice-nineteen
  about "the relay", "the brake", "the controller", "the motor room": phrase voice-forty
  about "the wedge": phrase voice-twenty-seven
  about "ruthanne", "the certificate", "eight o'clock", "the cake": phrase voice-ground
  about "ozzie", "dilys": phrase voice-below

define greetings for the lift voice
  first time:
    phrase voice-which
    the lift voice asks which-floor
  on return:
    phrase voice-which
    the lift voice asks which-floor

define exchange which-floor for the lift voice
  answer "ground", "g", "ground floor":
    phrase voice-ground when fit-to-run
    phrase voice-will-not when not fit-to-run
    change lift four to idle
    stop dwell
    move lift four to the Lobby when fit-to-run
  answer "four", "4", "floor four":
    phrase voice-four when fit-to-run
    phrase voice-will-not when not fit-to-run
    change lift four to idle
    stop dwell
    move lift four to the Fourth Floor when fit-to-run
  answer "nineteen", "19", "floor nineteen":
    phrase voice-nineteen when fit-to-run
    phrase voice-will-not when not fit-to-run
    change lift four to idle
    stop dwell
    move lift four to the Nineteenth Floor when fit-to-run
  answer "twenty-seven", "27", "floor twenty-seven":
    phrase voice-twenty-seven when fit-to-run
    phrase voice-will-not when not fit-to-run
    change lift four to idle
    stop dwell
    move lift four to the Twenty-Seventh Floor when fit-to-run
  answer "twenty-eight", "28", "floor twenty-eight":
    phrase voice-twenty-eight when fit-to-run
    phrase voice-will-not when not fit-to-run
    change lift four to idle
    stop dwell
    move lift four to the Twenty-Eighth Floor when fit-to-run
  answer "thirty-one", "31", "floor thirty-one":
    phrase voice-thirty-one when fit-to-run
    phrase voice-will-not when not fit-to-run
    change lift four to idle
    stop dwell
    move lift four to the Thirty-First Floor when fit-to-run
  answer "forty", "40", "floor forty":
    phrase voice-forty when fit-to-run
    phrase voice-will-not when not fit-to-run
    change lift four to idle
    stop dwell
    move lift four to the Fortieth Floor when fit-to-run

define topics for Mr Lindgren
  about "the lift voice", "the voice":
    phrase lindgren-voice
    change Mr Lindgren to trusting
  about "the way out", "the wardrobe", "the raincoat", "the coat", "going out", "the stairs", "the draught":
    phrase lindgren-way-wary when Mr Lindgren is cautious
    phrase lindgren-way-at-ease when Mr Lindgren is at-ease
    phrase lindgren-way when Mr Lindgren is trusting and the hose cabinet is bolted
    phrase lindgren-way-found when Mr Lindgren is trusting and not the hose cabinet is bolted
  about "the lift", "lift four", "the car", "the key":
    phrase lindgren-lift-here when lift four is at the Unnumbered Landing
    phrase lindgren-calls when lift four is not at the Unnumbered Landing and the controller is bypassed
    phrase lindgren-cannot-call when lift four is not at the Unnumbered Landing and the controller is not bypassed
    restart dwell when lift four is not at the Unnumbered Landing and the controller is bypassed
    move lift four to the Unnumbered Landing when lift four is not at the Unnumbered Landing and the controller is bypassed
  about "ruthanne", "the manager", "the lease", "the house": phrase lindgren-lease
  about "the trunk", "the directories": phrase lindgren-trunk
  about "the wedge", "ozzie": phrase lindgren-wedge
  about "the tea", "the river": phrase lindgren-tea

define greetings for Mr Lindgren
  first time:
    phrase lindgren-hello
    change Mr Lindgren to at-ease when Mr Lindgren is cautious
  on return: phrase lindgren-again

define topics for Dilys
  about "the tenant", "lindgren", "mr lindgren", "the hidden floor", "the odd floor", "the post", "dinner", "washing", "the pattern", "the buttons": phrase dilys-order
  about "ruthanne", "the manager": phrase dilys-ruthanne
  about "ozzie", "the card", "the leaving card": phrase dilys-ozzie
  about "the lift", "lift four": phrase dilys-lift

define greetings for Dilys
  first time: phrase dilys-hello
  on return: phrase dilys-again

define phrase voice-anything, cycling
  "Floor nineteen," says the voice, after some thought.
or
  "Floor forty," says the voice. It does not seem sure.
or
  "Ground floor," says the voice, firmly.

define phrases en-US
  car-elsewhere:
    The doors are shut. The car is on another floor. There is a call
    button beside them.
  car-not-at-twenty-eight:
    There is no car at this landing to walk into. There is a call button.
    If the landing doors are open, what is behind them is the shaft.
  car-gone-from-odd-floor:
    The doors are shut and the car has gone. There is no call button,
    only a keyhole where one would be. Mr Lindgren would have the key.
  car-already-here:
    The car is here. The doors open again, patiently.
  floor-called:
    The doors close, and open again.
  car-comes:
    The button lights. After a while the car arrives and the doors open.
  already-in:
    You are in the car already. The buttons are on the panel.
  pull-only-from-car:
    It is easier to push it than to pull it. Say which way.
  rolled-out:
    You roll it out over the sill, onto the landing, and step back into
    the car.
  overloaded:
    The doors do not close. A buzzer sounds over the door, and a sign
    lights up: TOO HEAVY. Something will have to be pushed out.
  brake-is-down:
    Nothing moves. The brake is down on lift four, up in the motor room,
    and it will stay down until somebody winds it off.
  car-on-test:
    The button does not light. The controller in the motor room is still
    at TEST, and at TEST it listens to nobody.
  car-on-inspection:
    The button does not light. The switch on top of the car is still at
    INSPECTION.
  button-dark:
    Dark, and it stays dark. The other floors wake up at eight.
  gauge-reads:
    The needle stands at {bare total} kilos. There is a red line at 480.
  car-stays:
    The doors start to close, a buzzer sounds, and they open again. TOO
    HEAVY, says the sign. The car stays exactly where it is.
  car-leaves-with-you:
    The doors close and the car goes down to the lobby with you in it.
    "Ground floor," says the voice, as if nothing had happened.
  car-leaves-without-you:
    The doors close. You hear the car going down, all the way, without
    you.
  chime-six:
    Somewhere in the tower a chime sounds six times.
  chime-seven:
    A chime sounds seven times. One hour until the building opens.
  chime-quarter-to:
    A chime sounds three quarters. Fifteen minutes until the building
    opens.
  building-opens:
    At eight the shutters go up, the tenants come in, and four of them
    get into lift four before you can say anything. The certificate is
    blank. Nothing is settled, and everybody has gone to work.
  the-time:
    It is {bare minutes} minutes past {bare hours}.
  need-pen:
    You have nothing to sign it with.
  cannot-sign:
    Your signature would not improve it.
  card-blank:
    HAPPY RETIREMENT OZZIE, with a picture of a hammock. Nobody has
    signed it. He goes tomorrow.
  card-has-you:
    HAPPY RETIREMENT OZZIE. There is one signature in it, and it is
    yours.
  card-already-signed:
    You have signed it. Twice would look like a mistake.
  card-signed:
    You write that anybody who keeps four lifts running for forty-one
    years has carried more people than most railways, and you sign it.
  cannot-condemn:
    It is the certificate you would have to condemn.
  condemn-first:
    You have the power to condemn lift four. It would go out of service
    today, and nobody would ride in it again, to any floor. If that is
    what you mean, condemn it again.
  condemned:
    You write CONDEMNED across the form. By nine there are boards over
    the doors. It is a safe decision and nobody can fault it. On a floor
    that is not on the drawings, a man puts on his good shoes, stands on
    his landing, and waits for the lift.
  sign-in-lobby:
    The certificate has to be signed in the lobby, with the manager to
    witness it.
  sign-needs-ruthanne:
    Ruthanne has to witness it, and she is not here. She will be back.
  sign-relay-out:
    The door relay is out, or the brake is down. You will not sign for a
    lift in that state. Nobody should.
  sign-lead-in:
    Your jumper lead is still across the terminals. People have gone to
    prison for that. Go and take it off.
  sign-on-test:
    The controller is still at TEST. It has to go back to RUN.
  sign-landing:
    One landing on this lift has not been held under load. You have not
    finished.
  sign-one-way:
    There is a floor up there with a man living on it and, as far as you
    can show, one way out. You cannot sign for that. Find another.
  sign-manager:
    The manager is standing beside you pretending there are forty floors.
    You cannot write down forty-one until she and you have talked about
    Mr Lindgren.
  certified:
    You write it out in full. Landings served: forty-one. Means of escape
    from the additional landing: two. Then you sign, and Ruthanne signs
    under you, and her hand is steady.

    The lift doors open, although nobody called it. Mr Lindgren is
    inside in his good shoes. He is not looking at either of you. He is
    looking at the grille over the door.

    "Floor twenty-seven and a half," says the voice. "Going up."

    He asks it, very politely, to say that again. Outside, the shutters
    rise, and the building opens.
  lead-across:
    You clip the lead across the two posts. One small blue spark, and
    then nothing, which is correct.
  switch-to-run:
    The switch goes over to RUN.
  switch-to-test:
    The switch goes over to TEST. Lift four stops listening to its
    buttons.
  relay-already-out:
    It is out already.
  relay-already-in:
    It is in as far as it goes.
  relay-comes-out:
    You ease the relay out of its socket.
  relay-goes-in:
    You press the relay home. It clicks.
  chain-bypassed:
    You wait. The brake stays up. The controller has not noticed.
  chain-tripped:
    BANG. The brake comes down like a dropped piano, and the hoist
    rocks on its bolts. Lift four is not going anywhere now.
  wheel-not-needed:
    The brake is off. There is nothing to wind.
  wheel-winds:
    You wind the brake off, a quarter turn at a time, and push the relay
    back into its socket. The hoist settles.
  doors-show-roof:
    The roof of the car is below the sill, down a short ladder. That is
    a storey lower than it should be if this is twenty-eight and the car
    is at twenty-seven. There is a floor in between.
  doors-show-nothing:
    A cold draught, a ladder with nothing at the bottom of it, and the
    ropes going down into the dark. The car is not below. One step would
    be the last.
  shaft-shut:
    The landing doors are shut across it.
  you-fall:
    You step out onto a car that is not there. It is twenty-eight floors
    to the buffers, and you know to the metre how far that is. You always
    said they were for when everything else had failed.
  no-way-off:
    Shut landing doors on every side, and none of them opens from here.
    The doors you opened are at twenty-eight. Take the car back to
    twenty-seven, just below them.
  use-the-box:
    You are standing on the only thing that goes up or down. Push the UP
    button or the DOWN button on the box. OUT takes you off, where there
    is an open door.
  box-dead:
    Nothing happens. The box is dead while the switch is at NORMAL.
  inspection-on:
    You turn the switch to INSPECTION. The car now goes where this box
    says, and nowhere else.
  inspection-off:
    You turn the switch to NORMAL and give the car back to its buttons.
  creeping-up:
    The car creeps up the shaft, and stops at the next set of doors.
  creeping-down:
    The car creeps down the shaft, and stops at the next set of doors.
  ceiling-warning:
    You are at forty. The ceiling of the shaft is an arm's length above
    your hard hat, and it does not move. You take your thumb off the
    button. Pushing it again would be the last thing you did.
  shaft-ceiling:
    You push it again. The car goes up. The ceiling does not.
  at-the-bottom:
    The car is at the lobby. It goes no lower with you on it.
  odd-doors-above:
    Level with your boots are the doors of twenty-seven. In front of
    your face is another pair, with no number painted on them. High up in
    the track, out of reach, something is wedged. You would need the car
    half a storey higher.
  odd-doors-level:
    A pair of landing doors with no number. A hardwood wedge has been
    driven into the top of the track, from this side, to keep them shut.
  odd-doors-free:
    A pair of landing doors with no number, free to open.
  other-doors:
    Landing doors, seen from the side nobody is meant to see. These have
    a number on them.
  wedge-near:
    A hardwood wedge, driven in hard. It has been there long enough to
    get dusty. It would pull out.
  wedge-out-now:
    A hardwood wedge, with a clean face where the doors have been.
  wedge-comes-out:
    You work it loose, a corner at a time. It comes out all at once, and
    for a moment you and it are both thinking about the gap. Behind the
    doors, something settles.
  post-book-reads:
    Signatures, mostly illegible. One comes every single day at half past
    eight, small and upright: L., for 27 and a half.
  cabinet-fast:
    It does not open. There is no handle on this side, and no hose behind
    the glass, and the hinges have been oiled.
  cabinet-outside:
    FIRE HOSE, it says. There is no hose in it. The hinges have been
    oiled.
  cabinet-inside:
    The back of a red steel cabinet, with a handle on this side.
  coats-part:
    You push the coats aside. Behind them the wardrobe has no back. A
    narrow passage runs south between the walls, and cold air comes along
    it.
  coats-parted-already:
    The coats are out of the way. The passage goes south.
  sheet-head:
    LIFT FOUR, QUILLON TOWER. Your own handwriting, with boxes.
  sheet-landing-done:
    Every landing held under load: yes.
  sheet-landing-not:
    Every landing held under load: no. The one with no button has not
    been. The car must stand there, too heavy to leave, with you out of
    it.
  sheet-way-done:
    Two ways out of every occupied floor: yes.
  sheet-way-not:
    Two ways out of every occupied floor: not shown.
  sheet-relay-done:
    Safety relay in, no leads across it: yes.
  sheet-relay-not:
    Safety relay in, no leads across it: NO. Put it back before you sign.
  sheet-manager-done:
    Discussed with the manager: yes.
  sheet-manager-not:
    Discussed with the manager: not everything.
  ruthanne-hello:
    "You're the inspector. Good. It's a button fault. I'm sure it's a
    button fault. I need it signed by eight."
  ruthanne-again:
    "Is it signed?"
  ruthanne-turns-aside:
    "There are forty floors," says Ruthanne, "and I can show you a very
    nice brochure about them."
  ruthanne-nearly:
    "I won't tell you there's nothing there," she says, not to you. "I'd
    just rather you'd been and seen it than heard it from me."
  ruthanne-tells:
    You tell her you have met Mr Lindgren. She breathes out, and it seems
    to take some time.

    "There was a house here," she says. "He had a lease on it that said
    he should live on this site for life. So they built round him. They
    gave him half a storey, and left it off the drawings, and every
    manager since has been told on the first day and asked not to write
    it down. I'm the fifth. Write it down."
  ruthanne-told:
    "Write it down," says Ruthanne. "If it can be made right, make it
    right."
  ruthanne-lift:
    "It stops where it shouldn't, somebody complained, and I need your
    signature on it by eight."
  ruthanne-ozzie:
    "He goes tomorrow. There's a card on my desk. I've been meaning to
    get people to sign it."
  ruthanne-dilys:
    "Dilys has been here longer than the carpets. She notices things."
  ruthanne-way-secret:
    "Another way out of where?" she says.
  ruthanne-way:
    "Through the hose cabinet?" says Ruthanne. "He told me it was the
    pipes."
  ozzie-hello:
    "Forty-one years," says the man at the bench. "Tomorrow's my last.
    Nobody's said a word about it. There's to be a cake. Will you stay
    for the cake?"
  ozzie-again:
    "Still here," says Ozzie. "Until tomorrow."
  ozzie-cake-yes:
    "You will? That's one, then." He writes the number one on the
    calendar.
  ozzie-cake-no:
    "No. Well. It'll keep," says Ozzie. "It's that sort of cake."
  ozzie-cake-left:
    "I'll put you down as a maybe," he says to your back.
  ozzie-cake-silence:
    "Think about it," says Ozzie.
  ozzie-lends-key:
    "Drop key? Here. The hole's on twenty-eight, that's the only one that
    isn't painted over. Look before you step. I mean it." He gives you
    the drop key.
  ozzie-key-lent:
    "I gave you it. Don't lose it, I've to hand it in tomorrow."
  ozzie-no-lead:
    "My jumper lead? No. Forty-one years I've had that lead, and it's
    about the only thing in the place that knows I'm going."
  ozzie-lends-lead:
    "Go on, then." He takes the red lead off its hook and gives it to
    you. "Test first. Then bridge. Then pull. Then back to run. And I
    want it back."
  ozzie-lead-lent:
    "You've got it. Test, bridge, pull, run."
  ozzie-floor-gloomy:
    "I don't know anything about any floor," says Ozzie. "I only work
    here. Until tomorrow."
  ozzie-floor:
    "I put a wedge in the doors," says Ozzie. "From the shaft side, up at
    the top, so the lift wouldn't open there with some stranger in it.
    I've felt bad about it since. You can only get at it from the roof of
    the car. Send it to twenty-seven and go down on it from
    twenty-eight."
  ozzie-who:
    "Who's that, then?" says Ozzie, much too quickly.
  ozzie-lindgren:
    "You've met him?" He puts the spanner down. "Post, dinner, washing.
    Every day the same. I've set my watch by him."
  ozzie-relay:
    "Motor room, over forty. There's a relay drops the brake if a door
    opens that isn't on the list. Pull it cold and you'll hear about it.
    There's a card in the cabinet says how."
  ozzie-retires:
    "Tomorrow," he says. "You'd think there'd be a card."
  ozzie-cheered-card:
    "Carried more people than most railways," says Ozzie. "That's true,
    that is."
  ozzie-ruthanne:
    "She's all right. She's worried about something and it isn't
    buttons."
  ozzie-gets-card:
    He reads it, and then he reads it again, and props it against the
    vice where he can see it. "Well," says Ozzie. "Somebody noticed.
    What do you need? Anything on that bench. Keys, my lead, anything."
  ozzie-blank-card:
    "It's empty," says Ozzie, and gives it back to you. "They got as far
    as the envelope."
  voice-which:
    "Which floor?"
  voice-four:
    "Floor four."
  voice-thirty-one:
    "Floor thirty-one."
  voice-nineteen:
    "Floor nineteen."
  voice-silent:
    The voice takes a breath, as if there were another floor to say, and
    does not say it.
  voice-between:
    "Floor twenty-seven," says the voice. "Floor twenty-eight." There is
    a very small pause in the middle.
  voice-forty:
    "Floor forty."
  voice-twenty-seven:
    "Floor twenty-seven."
  voice-twenty-eight:
    "Floor twenty-eight."
  voice-will-not:
    The voice says nothing, and the car stays where it is.
  voice-ground:
    "Ground floor."
  voice-below:
    "Lower ground floor. This lift does not serve the lower ground
    floor."
  lindgren-hello:
    "Good morning," says the old man. "You are the inspector. I am
    Lindgren. I hope the lift did not frighten you. It is a very good
    lift."
  lindgren-again:
    "You are still inspecting," says Mr Lindgren. "Good."
  lindgren-voice:
    "She says them all," he says. "Four, thirty-one, nineteen. I ride
    with her every day. When we stop here she takes a breath, and says
    nothing. Thirty-one years I have been waiting to hear what she would
    call it." He seems to like you better for asking.
  lindgren-way-wary:
    "I go out," says Mr Lindgren. "I come back." He looks at his shoes.
  lindgren-way-at-ease:
    "I get about," says Mr Lindgren. "At my age one says that with some
    pride. I would rather talk about the voice."
  lindgren-way:
    "I do not always use the lift," says Mr Lindgren, and will not be
    drawn on it. He looks at the ceiling, the lamp, the window, and at
    everything in the room except the wardrobe.
  lindgren-way-found:
    "Ah," he says. "You have found my front door. Or my back door. I have
    never been sure."
  lindgren-lift-here:
    "It is there now," he says. "It does not wait long. It is not
    allowed. If it were too heavy to leave, that would be another
    matter."
  lindgren-calls:
    "One moment." He goes to the landing and turns a small key in the
    wall. After a while the doors open again. "Quickly," he says.
  lindgren-cannot-call:
    He turns a small key in the wall, and listens. "It is passing," he
    says. "It does not think it should open." You will have to go out the
    way he does.
  lindgren-lease:
    "I had a lease for life on the house that was here," he says. "They
    were very correct about it. They built me a floor. They were only
    embarrassed."
  lindgren-trunk:
    "Telephone directories," he says. "I know a great many people, in a
    way. You may push it about, if it is useful."
  lindgren-wedge:
    "Mr Ozzie was worried about strangers," he says. "He was kind to
    worry. But it was my door."
  lindgren-tea:
    "I make it at the same time every day," says Mr Lindgren, "and then I
    look at the river, and then I sit down."
  lindgren-postcard:
    "From my sister," he says. He wipes the footprint off with his
    sleeve. "It fell down the gap in March. I heard it go. Thank you."
  dilys-comes:
    Dilys comes in with her bucket, and mops, in overlapping arcs.
  ruthanne-goes-to-the-office:
    "Papers," says Ruthanne. "Ten minutes." She goes into her office.
  ruthanne-files:
    Ruthanne puts one sheet of paper in a drawer, and locks it.
  ruthanne-goes-back:
    Ruthanne picks up her clipboard and goes back to the lobby.
  ruthanne-returns:
    Ruthanne comes back from her office and stands by the lift.
  lindgren-fills-the-kettle:
    Mr Lindgren fills a small kettle and lights the gas under it.
  lindgren-goes-to-the-gallery:
    Mr Lindgren takes his tea north, to the gallery.
  lindgren-looks-at-the-river:
    Mr Lindgren drinks his tea and looks at the river.
  lindgren-goes-to-sit:
    Mr Lindgren turns the geranium a quarter turn and goes back to his
    chair.
  lindgren-sits:
    Mr Lindgren sits down, a section at a time.
  lindgren-looks-up:
    Mr Lindgren looks at your hard hat, and then at your shoes. "You came
    in the lift?" he says. "It opened?"
  landing-proven:
    The buzzer goes. TOO HEAVY. The car stands level with the landing,
    doors open, with you outside it. You put a tick on the sheet.
  odd-stop-wedged:
    The doors close and the car starts down. Then it stops. There is no
    number over the door. The doors strain, move a finger's width, and
    stop, as if something were jammed in them from the other side. The
    car gives up and goes on. "Floor nineteen," says the voice.
  odd-stop-refused:
    The doors close and the car starts down. Then it stops. There is no
    number over the door. The doors begin to open. A relay clacks, far
    overhead, and they shut again. The car goes on. "Floor nineteen,"
    says the voice.
  odd-stop-opens:
    The doors close and the car starts down. Then it stops, very gently.
    There is no number over the door. The voice takes a breath and says
    nothing. The doors open on a rug and a smell of toast.
  cabinet-gives:
    The red panel swings out on oiled hinges, and there is the service
    stair. So that is the other way. You put a tick on the sheet.
  dilys-hello:
    "Mind the wet," says the cleaner. "I'm Dilys. I do the floors. All
    of them." She thinks about that. "Nearly all."
  dilys-again:
    "Mind the wet," says Dilys.
  dilys-order:
    "All I know is this," says Dilys. "Somebody's post goes from four
    every morning. Then somebody has a small dinner on thirty-one. Then
    there's somebody's shirts on nineteen. Post, dinner, washing. Never
    any other order. And I've never once met him."
  dilys-ruthanne:
    "Nice woman. Sleeps badly," says Dilys.
  dilys-ozzie:
    "There's a card for him on her desk, and not a name in it. I'd sign,
    but I've no pen."
  dilys-lift:
    "It stops for him because he knows how to ask," says Dilys. "Shame
    there's no button."

before the game starts
  change the player to the Inspector
