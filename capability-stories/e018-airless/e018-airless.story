story
  title: Eleven Minutes of Air
  id: e018-airless
  story-version: 0.1.0
  ifid: 05022D15-1391-45FF-BDE4-A86480387896
  states, reversible: tumbling, steady
  authors:
    The Chord Corpus
  description: A holed ship, a shut tank, and the most junior engineer aboard.
  prologue:
    The stone was no bigger than a grape. It came in through the Survey Lab
    and went out through the Battery Room, and between the two it broke
    nearly everything.

    Every door aboard has slammed. The main oxygen tank has shut itself off,
    out on the hull where nobody can reach the valve. The captain is hurt,
    the pilot is fighting the tumble, and the ship is counting what is left.

    You are the most junior engineer on the Kittiwake. You are also the only
    one on your feet.

  on every turn
    raise ticks by 1
    lower air by 1 when ticks is at least 12
    set ticks to 0 when ticks is at least 12
    phrase bell-counts-calm with left = air when ticks is 0 and indoors and air is more than 6
    phrase bell-counts-clipped with left = air when ticks is 0 and indoors and air is at most 6 and air is more than 3
    phrase bell-counts-frightened with left = air when ticks is 0 and indoors and air is at most 3 and air is more than 1
    phrase bell-counts-last when ticks is 0 and indoors and air is 1
    phrase helmet-counts with left = air when ticks is 0 and not indoors
    lose air-gone when air is less than 1

  on every turn while leaking
    lower pressure by 1
    phrase leak-worse when pressure is 10 and the player is in the Aft Section
    phrase leak-last when pressure is 4 and the player is in the Aft Section
    phrase leak-empties when pressure is 0 and the player is in the Aft Section
    phrase bulkhead-slams when pressure is 0 and the player is not in the Aft Section
    change the bulkhead door to closed when pressure is 0
    change the Aft Section to airless when pressure is 0

  on every turn
    set port-load to 0
    set starboard-load to 0
    each threes-to-port
      raise port-load by 3
    each twos-to-port
      raise port-load by 2
    each ones-to-port
      raise port-load by 1
    each threes-to-starboard
      raise starboard-load by 3
    each twos-to-starboard
      raise starboard-load by 2
    each ones-to-starboard
      raise starboard-load by 1
    phrase tumble-stops when tumbling and level
    change the story to steady when tumbling and level
    phrase tumble-returns when steady and not level
    change the story to tumbling when steady and not level

  on every turn
    move the ship's voice to the player's location when indoors
    move the ship's voice offstage when not indoors

  on every turn while in-vacuum and not suited
    kill the player no-air-here

define counter air starts 11

define counter ticks

define counter pressure

define counter fillings

define condition suited: the player wears the cooling liner and the player wears the captain's suit and the player wears the heated gloves and the player wears the helmet

define condition indoors: the player is not in the Hull

define condition leaking: the Aft Section is filled and the hole is whistling

define condition in-vacuum: (the player is in the Aft Section and the Aft Section is airless) or in-the-open

define condition in-the-open: the player is in the Hull or (the player is in the Airlock and the outer door is open)

define counter port-load

define counter starboard-load starts 8

define condition threes-to-port: it is a three-hundred and it is in the Port Hold and not the player has it

define condition twos-to-port: it is a two-hundred and it is in the Port Hold and not the player has it

define condition ones-to-port: it is a one-hundred and it is in the Port Hold and not the player has it

define condition threes-to-starboard: it is a three-hundred and it is in the Starboard Hold and not the player has it

define condition twos-to-starboard: it is a two-hundred and it is in the Starboard Hold and not the player has it

define condition ones-to-starboard: it is a one-hundred and it is in the Starboard Hold and not the player has it

define condition level: no carried-store and ((port-load is 4 and starboard-load is 4) or (port-load is 3 and starboard-load is 3) or (port-load is 2 and starboard-load is 2) or (port-load is 1 and starboard-load is 1))

define condition carried-store: it is a store and the player has it

## Aboard ship there is no north. Fore, aft, port and starboard are the ways,
## and the compass words are taken out of the player's mouth.

remove from action going
  north
  n
  south
  s
  east
  e
  west
  w

remove from action steering
  port
  starboard

extend action going
  grammar
    fore
      means direction north
    go fore
      means direction north
    aft
      means direction south
    go aft
      means direction south
    port
      means direction west
    go port
      means direction west
    starboard
      means direction east
    go starboard
      means direction east

define trait store
  on the player taking while any carried-store
    refuse one-at-a-time

  on the player taking while no carried-store
    phrase store-taken with load = it

define trait three-hundred

define trait two-hundred

define trait one-hundred

define action sealing
  grammar
    seal the target
    seal the target with the tool
    spray the target
    spray the target with the tool
  the tool is an instrument
  the target must be reachable
  default responses
    no answer:
      phrase nothing-to-seal

define trait leaky
  on the player sealing while not the player has the sealant gun
    refuse no-sealant

  on the player sealing while it is not whistling
    refuse already-sealed

  on the player sealing while the patch plate is not on the hole
    refuse sealant-sucked-out

  on the player sealing while the patch plate is on the hole
    change it to sealed
    phrase hole-is-sealed

define action keying
  grammar
    type the code
    type the code on [the] keypad
    key the code
  the code takes the rest of the line

  on the player keying while the player is not in the Suit Locker
    refuse no-keypad-here

  on the player keying while the keypad is released
    refuse keypad-already-green

  on the player keying while the keypad is not released
    raise wrong-codes by 1 when the code is not "296"
    phrase code-refused when the code is not "296" and wrong-codes is less than 3
    phrase code-costs-air when the code is not "296" and wrong-codes is at least 3
    lower air by 1 when the code is not "296" and wrong-codes is at least 3
    set wrong-codes to 0 when wrong-codes is at least 3
    phrase code-accepted when the code is "296"
    change the keypad to released when the code is "296"

define counter wrong-codes

## The outer door. When it opens the lock gives up its air, and when it shuts
## the lock fills again.

define machine lock-cycle
  role outer is the outer door
  starts pressed

  state pressed
    when opening the outer: vented

  state vented
    on enter
      phrase lock-vents
    when closing the outer: pressed

    on exit
      phrase lock-fills

create the Fore Section
  a region

create the Midships
  a region

create the Aft Section
  a region
  states, reversible: airless, filled

create the Hull
  a region

create the Mid Spine
  a room
  in the Midships
  north to the Fore Spine
  south to the Aft Spine through the bulkhead door
  west to the Sick Bay
  east to the Galley
  up to the Garden Deck
  down to the Valve Station

  The corridor that runs the length of the ship is cut short here by the
  bulkhead door, aft. The Sick Bay is to port, the Galley to starboard, and
  the corridor goes on fore. A ladder runs up to the Garden Deck and down to
  the Valve Station.

create a bulkhead door aka bulkhead
  a door, singular, openable, starts closed

  A slab of grey steel with a window the size of your hand. A gauge beside
  the window shows the pressure on the far side.

  phrase detail while the Aft Section is airless:
    The needle lies on zero.

  phrase detail while the Aft Section is filled:
    The needle stands in the green.

  on the player opening while the Aft Section is not filled
    refuse bulkhead-held

create a pressure gauge aka gauge, needle, small window, window
  a thing, singular, scenery
  in the Mid Spine

  Through the window there is a dark corridor. The gauge beside it reads the
  pressure in there.

  phrase detail while the Aft Section is airless:
    It reads zero.

  phrase detail while the Aft Section is filled:
    It is in the green.

create a corridor ladder aka ladder
  a thing, singular, scenery
  in the Mid Spine, the Valve Station and the Garden Deck

  Aluminium rungs, with a strip of tape on every third one.

create the Garden Deck aka hydroponics, garden
  a room
  in the Midships

  Racks of lettuce and dwarf beans grow under violet lamps, all leaning the
  same way. This is the only place aboard that smells of anything alive. The
  ladder goes down.

create some bean racks aka racks, lettuce, beans, dwarf beans, plants
  a thing, plural, scenery
  in the Garden Deck

  They have been making air for the ship since she left port. They do not
  make it fast. A green pipe marked VALVE STATION runs out from under them.

create a green pipe
  a thing, singular, scenery
  in the Garden Deck

  It carries the garden's air below, when somebody opens the tap.

create some violet lamps aka lamps
  a thing, plural, scenery
  in the Garden Deck

  They hum.

create the Valve Station
  a room
  in the Midships

  A closet full of pipes. A lever is marked LAB HATCH, a big red wheel is
  marked AFT AIR, and a small green tap is marked GARDEN. A printed card is
  riveted above them. The ladder goes up.

create a printed card aka card
  a thing, singular, scenery, readable with text "AFT AIR. BEFORE OPENING, SEE THAT EVERY HATCH AFT IS SHUT. AIR GOES WHERE IT CAN."
  in the Valve Station

  AFT AIR. BEFORE OPENING, SEE THAT EVERY HATCH AFT IS SHUT. AIR GOES WHERE
  IT CAN.

create some pipes
  a thing, plural, scenery
  in the Valve Station

  Each is stencilled with the part of the ship it feeds.

create a hatch lever aka lever, long lever, lab lever, lamp
  a thing, singular, scenery
  in the Valve Station

  A long lever with a worn grip. Pulling it shuts the lab hatch, and pushing
  it opens the hatch.

  phrase detail while the lab hatch is open:
    It is standing up, and the lamp beside it says OPEN.

  phrase detail while the lab hatch is closed:
    It is down, and the lamp beside it says SHUT.

  on the player pulling while the lab hatch is closed
    refuse lever-already-down

  on the player pulling while the lab hatch is not closed
    change the lab hatch to closed
    phrase lever-shuts-hatch

  on the player pushing while the lab hatch is open
    refuse lever-already-up

  on the player pushing while the lab hatch is not open
    phrase lever-opens-hatch when the Aft Section is airless
    phrase lever-loses-air when the Aft Section is filled
    lower air by 1 when the Aft Section is filled
    change the bulkhead door to closed when the Aft Section is filled
    change the lab hatch to open
    change the Aft Section to airless when the Aft Section is filled

create a red wheel aka wheel, big red wheel, aft valve, iron wheel
  a thing, singular, scenery
  in the Valve Station

  A red iron wheel as wide as your chest. It lets air into the aft section.

  on the player turning while the Aft Section is filled
    refuse wheel-already-open

  on the player turning while the Aft Section is not filled
    phrase wheel-roars when the lab hatch is open
    lower air by 1 when the lab hatch is open
    raise fillings by 1 when the lab hatch is closed
    phrase wheel-fills when the lab hatch is closed and fillings is 1
    phrase wheel-fills-again when the lab hatch is closed and fillings is more than 1
    lower air by 1 when the lab hatch is closed and fillings is more than 1
    set pressure to 20 when the lab hatch is closed
    change the Aft Section to filled when the lab hatch is closed

create a green tap aka tap, small green tap, garden valve
  a thing, singular, scenery
  in the Valve Station
  states: shut, run-out

  A small green tap on the line from the Garden Deck.

  on the player turning while the green tap is run-out
    refuse tap-is-dry

  on the player turning while the green tap is not run-out
    change the green tap to run-out
    raise air by 1
    phrase tap-breathes with left = air

create the Fore Spine
  a room
  in the Fore Section
  north to the Flight Deck
  west to the Captain's Cabin
  east to the Chart Room

  The forward end of the corridor. Loose paper is sliding along the walls.
  The Flight Deck is fore, the captain's cabin is to port, the Chart Room is
  to starboard, and the corridor goes aft.

create a loose paper aka paper
  a thing, singular, scenery
  in the Fore Spine

  Duty rosters, mostly. Your name is on the bottom of each.

create the Flight Deck
  a room
  in the Fore Section
  east to the Comms Nook

  Two seats face a wide window. The Comms Nook is to starboard, and the
  corridor is aft.

create a wide window aka window, stars
  a thing, singular, scenery
  in the Flight Deck

  It fills the whole nose of the ship.

  phrase detail while tumbling:
    The stars go past in long scratches, over and over, always the same ones.

  phrase detail while steady:
    The stars stand still.

create some pilot's controls aka controls, console, seats
  a thing, plural, scenery
  in the Flight Deck

  The left seat's half is dark. The right seat's half is frosted over, and
  Ito's side of it is all that is steering the ship.

create the Comms Nook
  a room
  in the Fore Section

  A stool, a radio, and a wall of other people's postcards. The Flight Deck
  is to port.

create a radio
  a thing, singular of radios, scenery
  in the Comms Nook

  It has sent the distress call. An answer is nine hours off.

create some postcards
  a thing, plural, scenery
  in the Comms Nook

  Beaches, chiefly.

create the Captain's Cabin
  a room
  in the Fore Section

  The bunk is made. Three framed pictures of ships hang beside the door: the
  Petrel, the Halcyon and the Fulmar. The captain's log lies open on a
  narrow desk. The corridor is to starboard.

create a bunk
  a thing, singular, scenery
  in the Captain's Cabin

  You could bounce a coin off the blanket.

create a desk
  a supporter, singular, scenery
  in the Captain's Cabin

  A shelf with ambitions.

create a helmet
  a thing, singular, wearable
  on the desk

  A pressure helmet with a gold line round the neck ring. The visor is
  narrow. Once it is on, you will not see your own hands.

  on the player wearing while not the player wears the captain's suit
    refuse helmet-needs-suit

  on the player taking off while in-the-open
    refuse not-out-here

  after the player wearing
    change the ship's voice to fooled when suited
    phrase ship-knows-captain when suited
    phrase helmet-blinds when not suited

  after the player taking off
    change the ship's voice to watchful

create a captain's log aka log, logbook
  a thing, singular, scenery, readable with text "Changed the lock code the day we sailed. No need to write it down. I say good morning to it every day on my way out."
  in the Captain's Cabin

  The last full entry reads: "Changed the lock code the day we sailed. No
  need to write it down. I say good morning to it every day on my way out."

create some three pictures aka pictures, frames
  a thing, plural, scenery
  in the Captain's Cabin

  Three survey ships, each with a number on her hull. The Petrel hangs
  highest, then the Fulmar, and the Halcyon is nearest the door. The glass
  over each number is smeared, and some more than others.

create Petrel aka petrel picture
  a thing, singular, scenery
  in the Captain's Cabin

  A stubby ship with a 6 on her hull. There is one faint fingerprint on the
  glass.

create Halcyon aka halcyon picture
  a thing, singular, scenery
  in the Captain's Cabin

  A long white ship with a 2 on her hull. The glass over the number is worn
  cloudy, as if it had been touched every day for years.

create Fulmar aka fulmar picture
  a thing, singular, scenery
  in the Captain's Cabin

  A grey ship with a 9 on her hull. The glass over the number is dull with
  handling, though not so dull as the Halcyon's.

create the Chart Room
  a room
  in the Fore Section

  A round table shows the survey course as a thread of light, and a red spark
  shows how far you have left it. The corridor is to port.

create a round table aka table, chart, course, spark
  a thing, singular, scenery
  in the Chart Room

  The spark is moving away from the thread, turning as it goes.

create the Sick Bay
  a room
  in the Midships

  Two beds and a steel cupboard. The lights have been turned down for the
  captain. The corridor is to starboard.

  after the player entering
    phrase captain-has-forgotten-you when the player has seen Captain Ruiz and not Captain Ruiz remembers the player

create a steel cupboard aka cupboard, beds
  a thing, singular, scenery
  in the Sick Bay

  Dr Bell has already had everything useful out of it.

create the Galley
  a room
  in the Midships
  east to the Berths

  A table with benches bolted round it. Somebody's breakfast has gone up the
  wall. The berths are to starboard and the corridor is to port.

create a breakfast
  a thing, singular, scenery
  in the Galley

  Porridge. It was yours.

create the Berths
  a room
  in the Midships
  south to the Washroom

  Four bunks behind four curtains. The Washroom is aft and the Galley is to
  port.

create some curtains aka bunks
  a thing, plural, scenery
  in the Berths

  Yours is the one with the reading lamp that does not work.

create a harmonica
  a thing, singular
  in the Berths

  Ito's. Nobody has ever thanked him for it.

create the Washroom
  a room
  in the Midships

  One basin, one shower, and a rail where people hang things to dry. The
  berths are fore.

create a drying rail aka rail
  a supporter, singular, scenery
  in the Washroom

  A warm steel rail.

create a cooling liner aka liner
  a thing, singular, wearable
  on the drying rail

  A thin grey undersuit with water tubes sewn through it. It goes on next to
  the skin, under everything.

  on the player wearing while the player wears the captain's suit
    refuse liner-goes-under

  on the player taking off while the player wears the captain's suit
    refuse liner-is-under

create the Aft Spine
  a room
  in the Aft Section
  south to the Stern Passage
  west to the Port Hold
  east to the Starboard Hold
  up to the Workshop
  down to the Battery Room

  It is cold here. A balance gauge is set in the wall between the two holds,
  one to port and one to starboard. A ladder runs up to the Workshop and down
  to the Battery Room. The bulkhead door is fore, and the Stern Passage is
  aft.

  after the player entering
    phrase leak-starts when leaking

create a balance gauge aka gauge
  a thing, singular, scenery
  in the Aft Spine

  A brass tilt gauge with a figure for each hold.

  on the player examining
    phrase gauge-reads with port-side = port-load with starboard-side = starboard-load when tumbling
    phrase gauge-level when steady

create an aft ladder
  a thing, singular, scenery
  in the Aft Spine, the Workshop and the Battery Room

  The rungs are cold enough to stick to.

create the Port Hold
  a room
  in the Aft Section

  Empty floor, and torn cargo netting. Everything that was stowed here has
  gone. The corridor is to starboard.

create a cargo netting aka netting
  a thing, singular, scenery
  in the Port Hold and the Starboard Hold

  It would hold a store in place well enough, if you put one down behind it.

create the Starboard Hold
  a room
  in the Aft Section

  The strike threw the stores from both holds into this one, and they have
  fetched up in a heap against the netting. The corridor is to port.

create a water drum aka drum
  a thing, singular, store, three-hundred
  in the Starboard Hold

  A blue drum of water, stencilled 300 KG. With this little gravity you can
  lift it. Stopping it again is the hard part.

create a seed crate aka crate
  a thing, singular, store, two-hundred
  in the Starboard Hold

  A sealed crate of seed, stencilled 200 KG.

create a tool chest aka chest
  a thing, singular, store, two-hundred
  in the Starboard Hold

  A steel chest, stencilled 200 KG.

create a core box
  a thing, singular of core boxes, store, one-hundred
  in the Starboard Hold

  Rock samples in a long box, stencilled 100 KG.

create the Workshop
  a room
  in the Aft Section

  Benches, a vice, and a silhouette on the wall for every tool. The hatch in
  the floor is sprung and will not seal again. The ladder goes down.

create some benches aka vice, silhouettes
  a thing, plural of bench, scenery
  in the Workshop

  Every tool is in its place. Okafor has been here an hour with nothing else
  to do.

create a patch plate aka plate, patch
  a thing, singular
  in the Workshop

  A disc of hull steel as big as a saucer, with a soft grey rim.

  on the player taking while the hole is sealed
    refuse plate-is-part-of-hull

create Okafor aka geologist
  a person, curious
  pronouns she
  in the Workshop
  mood nervous
  carries the sealant gun

  The geologist, in a jacket with too many pockets, all of them full of
  stones.

  goal get-out, high
    active when the player is in the Workshop
    say okafor-relief to the player
    give the sealant gun to the player
    move to the Galley

create a sealant gun aka gun, sealant
  a thing, singular

  It squirts a grey foam that sets like iron, so long as it has something to
  set on.

create the Battery Room
  a room
  in the Aft Section

  Racks of batteries, a third of them dark. The stone went out through the
  wall here, and left a hole. The ladder goes up.

create some batteries
  a thing, plural of battery, scenery
  in the Battery Room

  The dark ones have been shot through as neatly as buttons.

create a hole
  a supporter, singular, scenery, leaky
  in the Battery Room
  holds 1
  states: whistling, sealed

  A hole the size of a coin, with bright edges.

  phrase detail while leaking:
    Air is screaming out of it.

  phrase detail while the hole is sealed:
    A steel plate covers it, under a collar of grey foam.

  after the player putting the patch plate
    phrase plate-claps-on

create the Stern Passage
  a room
  in the Aft Section
  south to the Engine Room
  west to the Survey Lab through the lab hatch
  east to the Suit Locker

  The passage ends here. The lab hatch is to port, the Suit Locker is to
  starboard, and the Engine Room is aft. The Aft Spine is fore.

create a lab hatch
  a door, singular, openable, starts open

  A round steel hatch with no handle on this side or the other. It is worked
  from the Valve Station.

  on the player opening
    refuse hatch-by-lever

  on the player closing
    refuse hatch-by-lever

create the Engine Room
  a room
  in the Aft Section

  The engine is whole, and quiet. It needs air to start, as you do. The way
  out is fore.

create an engine
  a thing, singular, scenery
  in the Engine Room

  You have cleaned every part of it. You have never been allowed to start it.

create the Suit Locker
  a room
  in the Aft Section
  south to the Airlock through the inner door

  A row of hooks, all empty but one. Your own suit was in the lab. A keypad
  is set beside the inner door of the airlock, aft, and the passage is to
  port.

create some hooks
  a supporter, plural, scenery
  in the Suit Locker

  Each has a name over it. Yours is written on tape.

create a captain's suit aka suit, pressure suit
  a thing, singular, wearable
  on the hooks

  A white pressure suit with RUIZ across the chest and a gold line down each
  arm. The ship reads the name through a chip in the collar.

  on the player wearing while not the player wears the cooling liner
    refuse suit-needs-liner

  on the player taking off while in-the-open
    refuse not-out-here

  on the player taking off while the player wears the heated gloves
    refuse gloves-first

  on the player taking off while the player wears the helmet
    refuse helmet-first

create a keypad
  a thing, singular, scenery
  in the Suit Locker
  states: holding, released

  Ten keys and a lamp. You type a code on it.

  phrase detail while the keypad is holding:
    The lamp is red. OUTER DOOR HELD AFTER HULL STRIKE. CAPTAIN'S CODE.

  phrase detail while the keypad is released:
    The lamp is green.

create an inner door
  a door, singular, openable, starts closed

  A thick door with an eye over it. The eye looks at what you are wearing.

  on the player opening while the outer door is open
    refuse other-door-open

  on the player opening while not the player wears the captain's suit
    refuse lock-refuses-junior

  on the player opening while not the player wears the heated gloves
    refuse lock-wants-gloves

  on the player opening while not the player wears the helmet
    refuse lock-wants-helmet

create the Airlock
  a room
  in the Aft Section
  out to the Hull Ladder through the outer door

  A white closet with a door at each end. The inner door is fore, and the
  outer door leads out.

create an outer door
  a door, singular, openable, starts closed

  A round door with a yellow edge.

  on the player opening while the keypad is not released
    refuse outer-is-held

  on the player opening while the inner door is open
    refuse other-door-open

  on the player opening while not the player wears the heated gloves
    refuse lock-wants-gloves

  on the player opening while not the player wears the helmet
    refuse lock-wants-helmet

create the Hull Ladder
  a room
  in the Hull
  north to the Torn Plating
  up to the Tank Cradle

  after the player entering
    kill the player thrown-off when tumbling

  You are holding a rung on the outside of the ship. There is no sound but
  you. The torn plating is fore, the tank cradle is up, and the lock is in.

create the Torn Plating
  a room
  in the Hull
  in to the Survey Lab

  The hull over the lab is peeled back like a tin. You could go in through
  the tear. The ladder is aft.

create a tear aka peeled hull
  a thing, singular, scenery
  in the Torn Plating

  The edges are sharp. There is just room for a suit.

create the Survey Lab
  a room
  in the Hull

  No air, no light but your helmet's, and a hundred samples hanging where
  they floated. Your own suit is on the wall, with a hole in it. A core
  drawer stands half open. The tear leads out.

create your own suit
  a thing, singular, scenery
  in the Survey Lab

  The hole is about where you would have been.

create a core drawer aka drawer, samples
  a supporter, singular, scenery
  in the Survey Lab

  It has always stuck.

create a tank handle aka handle
  a thing, singular
  on the core drawer

  A steel T as long as your forearm, with a square socket and OXYGEN stamped
  on it. It has been used as a crowbar.

create the Tank Cradle
  a room
  in the Hull

  The main tank sits in a cradle of struts, white with frost. Its valve is a
  square steel stub. The ladder goes down.

create a main tank aka tank
  a thing, singular, scenery
  in the Tank Cradle

  Three months of air, all of it on the wrong side of one valve.

create a tank valve aka valve, stub
  a supporter, singular, scenery
  in the Tank Cradle
  holds 1
  states: shut, open-wide

  A square stub where a handle ought to be.

  after the player putting the tank handle
    phrase handle-fits

  on the player turning
    phrase stub-skins-gloves when the tank handle is not on the tank valve
    change the tank valve to open-wide when the tank handle is on the tank valve
    win tank-opened when the tank handle is on the tank valve

create Captain Ruiz aka captain
  a person, very stubborn
  pronouns he
  in the Sick Bay
  states, reversible: adrift, clear-headed
  mood confused
  temperament duty over fear
  never abandons
  protects Nessa
  remembers for 12 turns

  He is propped on two pillows, with a dressing over one eye. The other eye
  is giving orders.

  when lucid expires
    change Captain Ruiz to adrift
    phrase captain-drifts when the player is in the Sick Bay

define timer lucid for Captain Ruiz
  sharp
  steady
  tiring
  fading
  slipping

define initiative for Captain Ruiz
  on silence, when Captain Ruiz is adrift:
    phrase captain-old-orders

define topics for Captain Ruiz
  about "strike", "meteor", "stone", "hole", "damage", "lab", "accident":
    change Captain Ruiz to clear-headed
    restart Captain Ruiz's lucid
    phrase captain-understands
  about "code", "override", "lock code", "keypad", "lock":
    phrase captain-wrong-code
  about "outside", "going outside", "going out", "hull", "airlock", "tank":
    phrase captain-forbids
  about "ito", "pilot":
    phrase captain-on-ito
  about "halcyon", "petrel", "fulmar", "pictures", "ships":
    phrase captain-on-ships
  about "orders", "course", "survey", "cores":
    phrase captain-old-orders when Captain Ruiz is adrift
    phrase captain-new-orders when Captain Ruiz is clear-headed

create Dr Bell aka doctor
  a person, very honest
  pronouns she
  in the Sick Bay
  states, reversible: composed, clipped, frightened
  mood calm
  answers honestly

  She has one hand on the captain's wrist and the other on the handset of the
  ship's speakers.

  goal speak-first, high
    active when the player is in the Sick Bay
    say bell-first to the player

  on every turn while air is more than 6
    change Dr Bell to composed

  on every turn while air is at most 6 and air is more than 3
    change Dr Bell to clipped

  on every turn while air is at most 3
    change Dr Bell to frightened

define manner for Dr Bell
  when Dr Bell is composed:
    beat "She writes a figure on the back of her hand."
    beat "She does not look up from the captain's wrist."
  when Dr Bell is clipped:
    voice clipped
  when Dr Bell is frightened:
    beat "Her hand is shaking, and she puts it under her arm."

define initiative for Dr Bell
  on silence, when Dr Bell is composed and Captain Ruiz is clear-headed:
    phrase bell-idle-calm
  on silence, when Dr Bell is clipped:
    phrase bell-idle-clipped
  on silence, when Dr Bell is frightened:
    phrase bell-idle-frightened

define topics for Dr Bell
  about "air", "count", "minutes", "time":
    phrase bell-air-calm with left = air when air is more than 6
    phrase bell-air-clipped with left = air when air is at most 6 and air is more than 3
    phrase bell-air-frightened with left = air when air is at most 3
  about "captain", "captain ruiz", "ruiz", "memory", "orders":
    phrase bell-on-captain
  about "ito", "pilot":
    phrase bell-on-ito
  about "okafor", "geologist":
    phrase bell-on-okafor
  about "code", "override", "lock":
    phrase bell-on-code
  about "suit", "liner", "cooling liner":
    phrase bell-on-suit

create Ito aka pilot
  a person, very stubborn, slightly impulsive
  pronouns he
  in the Flight Deck
  mood angry
  temperament duty over fear
  wears the heated gloves

  A small man wedged into the right-hand seat, with both hands on the stick.

  phrase detail while Ito wears the heated gloves:
    He is wearing a pair of heated gloves against the frost.

  on the player asking Ito for the heated gloves while tumbling
    refuse ito-keeps-gloves

  on the player asking Ito for the heated gloves while not tumbling
    move the heated gloves to the player
    phrase ito-gives-gloves

  goal sit-with-the-captain, high
    active when steady and Ito is not in the Sick Bay and the player has the heated gloves
    say ito-leaves
    move to the Sick Bay

define topics for Ito
  about "controls", "leaving", "stick", "rest":
    phrase ito-will-not-leave when tumbling
    phrase ito-can-leave when steady
  about "tumble", "tumbling", "spin", "stores", "holds", "balance", "ship":
    phrase ito-on-tumble when tumbling
    phrase ito-can-leave when steady
  about "gloves", "heated gloves":
    phrase ito-keeps-gloves when tumbling
    phrase ito-offers-gloves when steady
  about "captain", "ruiz", "captain ruiz":
    phrase ito-on-captain
  about "code", "override", "pictures", "lock", "habits", "halcyon", "petrel", "fulmar":
    phrase ito-on-pictures
  about "harmonica":
    phrase ito-on-harmonica

create some heated gloves aka gloves
  a thing, plural of heated glove, wearable

  Thick grey gloves with a steel ring at each wrist. The rings lock to the
  cuffs of a pressure suit.

  on the player wearing while not the player wears the captain's suit
    refuse gloves-need-suit

  on the player wearing while the player wears the helmet
    refuse helmet-hides-wrists

  on the player taking off while in-the-open
    refuse not-out-here

  after the player taking off
    change the ship's voice to watchful

define topics for Okafor
  about "handle", "tank handle", "tank", "lab", "drawer":
    phrase okafor-on-handle
  about "hiss", "hole", "whistle", "leak", "battery room", "battery", "patch":
    phrase okafor-on-hole
  about "sealant", "sealant gun", "gun", "plate":
    phrase okafor-on-sealant
  about "stones", "rocks":
    phrase okafor-on-stones

create the ship's voice aka ship, voice, kittiwake, computer
  a person, scenery
  pronouns it
  in the Mid Spine
  mood calm
  states, reversible: watchful, fooled

  It comes out of every wall, and is not in any of them.

define manner for the ship's voice
  when the ship's voice is calm:
    voice flat

define topics for the ship's voice
  about "air", "oxygen", "minutes":
    phrase voice-air with left = air with rank = "Engineer" when the ship's voice is not fooled
    phrase voice-air with left = air with rank = "Captain" when the ship's voice is fooled
  about "lock", "airlock", "outer door":
    phrase voice-lock when the keypad is holding
    phrase voice-lock-released when the keypad is not holding
  about "code", "override", "why", "captain's code", "keypad":
    phrase voice-code
  about "tumble", "tumbling", "spin":
    phrase voice-tumble when tumbling
    phrase voice-steady when steady
  about "stores", "holds", "balance", "cargo":
    phrase voice-stores
  about "tank", "main tank", "valve":
    phrase voice-tank
  about "handle", "tank handle":
    phrase voice-handle
  about "aft", "aft section", "bulkhead", "bulkhead door":
    phrase voice-aft-empty when the Aft Section is airless
    phrase voice-aft-filled when the Aft Section is not airless
  about "lab", "hatch", "lab hatch", "survey lab":
    phrase voice-hatch-open when the lab hatch is open
    phrase voice-hatch-shut when the lab hatch is not open
  about "leak", "hole", "hull":
    phrase voice-leak when the hole is whistling
    phrase voice-no-leak when the hole is not whistling
  about "suit", "suits", "crew", "rated crew":
    phrase voice-suits
  about "me", "engineer", "captain", "who i am":
    phrase voice-names-engineer when the ship's voice is not fooled
    phrase voice-names-captain when the ship's voice is fooled

create Nessa
  a person
  playable
  starts in the Mid Spine

  Overalls, a cut on one knee, and a badge that says you may not touch most of
  the ship.

define phrase bell-first, stopping
  "Mind his feet," says Dr Bell. "He'll give you orders. They were good ones
  an hour ago. He can keep a new thing in his head for a few minutes, and
  then it's gone, and you are too."
or
  "You're still up," says Dr Bell. "Good. Stay up."
or
  Dr Bell nods at you, counting.

define phrase captain-old-orders, cycling
  "Hold the survey course," says the captain. "And tell Okafor I want those
  cores in by noon."
or
  "Is the lab ready?" says the captain. "I asked for the lab an hour ago."
or
  "You there. Bring the cores in," says the captain. "And walk. Nobody runs
  on my ship."

define phrases en-US
  bell-counts-calm:
    "{number:left} minutes, for five of us," says Dr Bell, to the whole ship.
  bell-counts-clipped:
    "{number:left} minutes. Five people," says Dr Bell, to the whole ship. She
    lets go of the switch before she breathes out.
  bell-counts-frightened:
    "{number:left} minutes," says Dr Bell, to the whole ship. "It's
    {number:left} minutes. Is anybody doing anything?"
  bell-counts-last:
    "One," says Dr Bell, to the whole ship, and nothing else.
  helmet-counts:
    A small green figure in the corner of your visor changes to
    {number:left}.
  air-gone:
    Dr Bell does not count this one. The lights stay on, and the ship goes on
    turning its fans, and there is nothing in what they move.
  no-air-here:
    There is nothing here to breathe. You have time to be surprised at how
    quiet it is.
  thrown-off:
    You step out onto the ladder, and the ship swings away under you like a
    door. The rung goes with it. You watch the Kittiwake turn over, and
    over, and get smaller.
  tumble-stops:
    The drag in your stomach eases, and stops. All through the ship, things
    that were sliding lie still. "Whoever did that," says Ito over the
    speakers, "thank you."
  tumble-returns:
    The drag comes back into your stomach. The weight has shifted, and the
    ship has begun to turn over again.
  leak-starts:
    Somewhere under the corridor, something is whistling.
  leak-worse:
    Your ears pop. The air back here is half gone.
  leak-last:
    Your breath smokes, and there is not much of it. The aft section is
    nearly empty.
  leak-empties:
    The whistle stops, because there is nothing left to make it.
  bulkhead-slams:
    Far aft a whistle stops, and the bulkhead door slams hard enough to feel
    through the floor. The aft section is empty again.
  bulkhead-held:
    You haul on the handle. The needle beside the window lies on zero, and
    the whole corridor's air is leaning on your side of the door. It will not
    open while there is nothing behind it.
  lever-already-down:
    It is down already, and the hatch is shut.
  lever-already-up:
    It is up already, and the hatch is open.
  lever-shuts-hatch:
    The lever comes down with a clunk. A long way aft, something heavy swings
    home, and the lamp changes to SHUT.
  lever-opens-hatch:
    The lever goes up, and the lamp changes to OPEN.
  lever-loses-air:
    The lever goes up, and the aft section's air goes straight out through
    the lab. The bulkhead door slams. That was a minute of everyone's breath.
  wheel-already-open:
    The aft section has its air. There is no more to send.
  wheel-roars:
    The pipe roars. You are sending air down a corridor with a hatch standing
    open to space at the end of it. The valve snaps itself shut, a minute too
    late.
  wheel-fills:
    The wheel gives, then spins. Air goes aft down the pipe with a long sigh,
    and for once it stays where it is put.
  wheel-fills-again:
    The wheel spins and the pipe sighs. It is the ship's air you are
    spending, and that was another minute of it.
  tap-is-dry:
    The garden has given what it had.
  tap-breathes:
    The tap squeaks, and air that smells of beans comes down the line. It is
    one minute more. That makes {number:left}.
  hatch-by-lever:
    There is no handle. The hatch is worked from the Valve Station.
  one-at-a-time:
    One is all you can steer. You would have to put down what you are
    carrying.
  store-taken:
    You lean until {the load} starts to move, and then you walk along with it.
  nothing-to-seal:
    That does not want sealing.
  no-sealant:
    You have nothing to seal it with.
  already-sealed:
    It is sealed, and the foam has set.
  sealant-sucked-out:
    The foam goes into the hole and out of the other side, into space. It has
    nothing to set on.
  hole-is-sealed:
    You run a collar of foam round the plate. It swells, greys and sets. The
    whistle thins to a thread and is gone.
  plate-claps-on:
    The plate claps itself over the hole and holds there, shivering. Air still
    whistles round the rim.
  plate-is-part-of-hull:
    It is part of the hull now.
  gauge-reads:
    The needle is hard over. PORT HOLD {number:port-side},
    STARBOARD HOLD {number:starboard-side}, IN HUNDREDS OF KILOS.
  gauge-level:
    The needle stands straight up.
  no-keypad-here:
    There is no keypad here.
  keypad-already-green:
    The lamp is green already.
  code-refused:
    The lamp blinks, and stays red.
  code-costs-air:
    The lamp blinks red three times. THREE WRONG CODES. LOCK PURGED. You hear
    the airlock empty itself for safety, and fill again, out of what the rest
    of you are breathing. That is a minute gone.
  code-accepted:
    The lamp goes green. OUTER DOOR RELEASED.
  lock-vents:
    The air goes out past you in one white breath, and takes the sound with it.
  lock-fills:
    Air hisses back into the lock.
  other-door-open:
    Not while the other door is open.
  lock-refuses-junior:
    The eye over the door looks you up and down. "Engineer, junior grade,"
    says the ship. "Not rated for the lock."
  lock-wants-gloves:
    "Suit incomplete," says the ship. "Hands."
  lock-wants-helmet:
    "Suit incomplete," says the ship. "Head."
  outer-is-held:
    "The outer door is held," says the ship.
  suit-needs-liner:
    You get one leg in. The inside of the suit is bare metal rings, and they
    burn with cold. Something has to go on under it.
  gloves-need-suit:
    The steel rings want something to lock to. Bare wrists will not do.
  helmet-hides-wrists:
    With the helmet on you cannot see your wrists, and the rings will not
    find the cuffs by feel. The helmet will have to come off first.
  helmet-needs-suit:
    It wobbles on your shoulders. It needs a neck ring to sit in.
  helmet-blinds:
    The helmet locks. You can see straight ahead, and nothing below your chin.
  ship-knows-captain:
    The helmet locks, and a gold light comes on inside it. "Good morning,
    Captain Ruiz," says the ship.
  liner-goes-under:
    It goes under the suit, not over it.
  liner-is-under:
    It is under the suit.
  gloves-first:
    The gloves are locked to the cuffs. They come off first.
  helmet-first:
    The helmet is locked to the neck ring. It comes off first.
  not-out-here:
    There is no air out here. You leave it where it is.
  handle-fits:
    The socket drops over the stub as if it had never been away.
  stub-skins-gloves:
    You get both hands round the stub and heave. It skins your gloves, and
    does not move.
  tank-opened:
    You lean on the handle. Nothing, and nothing, and then the frost along the
    pipe cracks from end to end, and you feel through your boots the whole
    ship draw breath.{br}

    Dr Bell counts for a long time before anybody can make her stop.{br}

    When you come in, the captain looks at the name on your chest and then at
    you. "I gave an order about that," he says. "I don't remember what it
    was."
  captain-has-forgotten-you:
    The captain's good eye finds you. "New aboard?" he says. "Nobody told me
    we were taking on an engineer."
  captain-drifts:
    You see it go. The captain's eye loses you, wanders to the ceiling, and
    comes back an hour younger.
  captain-understands:
    "Holed," says the captain. His eye sharpens. "Then the tank will have
    shut itself, and it opens by hand and no other way. There's a handle.
    Find it. And stop the ship turning before anybody puts a foot outside."
  captain-new-orders:
    "The tank," he says. "By hand. Stop the tumble first."
  captain-wrong-code:
    "Four, one, seven," says the captain at once. "Four, one, seven. I'm not
    so far gone as that."
  captain-forbids:
    "No," says the captain. "Nobody junior goes outside. Not on my ship, not
    ever. Find me somebody with a gold line on their sleeve."
  captain-on-ito:
    "Best hands in the fleet," says the captain. "Don't tell him. He'll take
    one off the stick to wave."
  captain-on-ships:
    "Good ships," he says, and his hand comes up off the blanket and touches
    the air three times. "You love them in one order and serve in them in
    another."
  bell-idle-calm:
    "Slow breaths," says Dr Bell. "In through the nose. It's everyone's."
  bell-idle-clipped:
    "Don't stand there," says Dr Bell. "You're breathing."
  bell-idle-frightened:
    "Please go and do something," says Dr Bell. "Please."
  bell-air-calm:
    "{number:left} minutes," she says. "That is five people, sitting still."
  bell-air-clipped:
    "{number:left}. I'll say when it changes."
  bell-air-frightened:
    "{number:left}. Don't ask me again. {number:left}."
  bell-on-captain:
    "He knows his own name and the name of every ship he ever had," she says.
    "Tell him what's happened and he'll have it for five minutes. Then you
    tell him again."
  bell-on-ito:
    "His hands must be frozen to that stick. If you can stop us turning, send
    him to me."
  bell-on-okafor:
    "She was in the lab. She got out of it, because I heard the Workshop hatch
    go. Get some air back there and find her."
  bell-on-code:
    "Don't believe the first one he gives you," she says. "That was his last
    ship's. Ask Ito what he does in the mornings."
  bell-on-suit:
    "Liner first, against the skin," she says. "I have treated people who
    didn't. There's one drying in the Washroom."
  ito-keeps-gloves:
    "I take a hand off this stick and we go end over end," says Ito. "Ask me
    when she's stopped."
  ito-gives-gloves:
    Ito looks at his hands as if they were somebody else's, and peels the
    gloves off them. "They're warm," he says. "They're about all that is."
  ito-offers-gloves:
    "You want them? Ask me for them, then."
  ito-leaves:
    "She'll fly herself," says Ito. He gets up like an old man. "I'm going to
    sit with him."
  ito-will-not-leave:
    "No," says Ito.
  ito-can-leave:
    "She's sitting still," says Ito. "I'd forgotten what it was like."
  ito-on-tumble:
    "All the stores have gone over to starboard," says Ito. "She's lopsided,
    and she's fighting me. Get the two holds weighing the same and I can stop
    her. Go outside before that and she'll throw you off."
  ito-on-captain:
    "How is he?" says Ito, and does not wait to be told. "Don't tell me."
  ito-on-pictures:
    "Those three ships by his door," says Ito. "He touches them every morning
    on his way out. In the order he loved them, he says. The best one first.
    You can see which, by the glass."
  ito-on-harmonica:
    "Not now," says Ito.
  okafor-relief:
    "Air," says Okafor. "You brought air. I've been listening to it not be
    there for an hour." She stops, with her head on one side. "And now
    something's whistling, down under the corridor. Clap a plate on it before
    you squirt this at it, or you'll only be icing space."
  okafor-on-handle:
    "The tank handle? It's in the lab. I was opening a drawer with it. It makes
    a very good crowbar. Don't tell anyone."
  okafor-on-hole:
    "It'll be the Battery Room. Straight down, and down again. Plate first,
    then foam."
  okafor-on-sealant:
    "It needs something to set on. There's a patch plate on the bench up
    there."
  okafor-on-stones:
    "The one that hit us?" says Okafor. "I'd give a year's pay for it."
  voice-air:
    "{number:left} minutes, {verbatim:rank}," says the ship.
  voice-lock:
    "The outer door is locked," says the ship.
  voice-lock-released:
    "The outer door is not locked," says the ship.
  voice-code:
    "After a hull strike the outer door is held until the captain's code is
    typed," says the ship.
  voice-tumble:
    "Yes," says the ship. "The ship is tumbling."
  voice-steady:
    "The ship is not tumbling," says the ship.
  voice-stores:
    "There are four stores aboard," says the ship. "They weigh eight hundred
    kilos."
  voice-tank:
    "The main tank is shut," says the ship. "It can be opened by hand."
  voice-handle:
    "The tank handle was signed out by Okafor," says the ship.
  voice-aft-empty:
    "There is no air in the aft section," says the ship.
  voice-aft-filled:
    "There is air in the aft section," says the ship.
  voice-hatch-open:
    "The lab hatch is open," says the ship.
  voice-hatch-shut:
    "The lab hatch is shut," says the ship.
  voice-leak:
    "There are two holes in the hull," says the ship. "One is in the Survey
    Lab. One is in the Battery Room."
  voice-no-leak:
    "There is one hole in the hull," says the ship. "It is in the Survey Lab."
  voice-suits:
    "The lock admits rated crew in a complete suit," says the ship. "The
    captain is rated. The pilot is rated."
  voice-names-engineer:
    "You are the engineer," says the ship. "Junior grade."
  voice-names-captain:
    "You are Captain Ruiz," says the ship.

before the game starts
  change the player to Nessa
