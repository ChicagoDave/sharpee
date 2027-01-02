story
  title: Salvage Rights
  id: e020-salvage-rights
  story-version: 1.0.0
  ifid: 7C1E5B52-6A0D-4E63-9F1B-2B5C8E0D2A20
  states: cold, powered
  use scoring
    rank "Trespasser" at 0
    rank "Claimant" at 20
    rank "Person of Interest" at 45
    rank "Salvor" at 65
    rank "Owner of Record" at 80
  score restarted worth 10
  authors:
    The Chord Elegance Corpus
  description: A dead ship, two crews, and one robot who has read the crew list.
  prologue:
    You owe the Meridian Credit Union four hundred and eleven thousand, and it has started sending you birthday cards.

    So here is the ore hauler Compound Interest, eleven years dead and broken in the middle. The law on wrecks is short. Whoever restores the beacon owns the ship. Everybody else was only visiting.

    Your partner Boz has already asked, twice, whether you could go home.

  on every turn while Unit Four is following and aboard and Unit Four is not here
    move Unit Four here
    phrase four-follows

  on every turn while powered and aboard and one chance in 7
    phrase ship-hums

define condition aboard: the player is in the Wreck
define condition ranking: the player wears the rank badge
define condition riding: the player is in the tender
define condition on-foot-outside: the player is not in the tender

## ---------------------------------------------------------------- sounds

define sound reactor-wakes

define sound beacon-call

## ---------------------------------------------------------------- traits

## Doors that run on the ship's own power.

define trait ship-powered
  on the player opening while the story is not powered
    refuse no-ship-power

## A door the robot works. Hands do nothing for it, and it asks who is giving the order.

define trait robot-opened
  on the player opening while it is closed, after ship-powered
    refuse four-opens-that

define trait obedient
  score hatch-ordered worth 5

  on the player commanding while the door is not a robot-opened
    refuse four-cannot-open-that

  on the player commanding while not the player wears the rank badge
    refuse four-not-your-order

  on the player commanding while the story is not powered
    refuse four-no-power

  on the player commanding while the mast hatch is open
    refuse hatch-already-open

  on the player commanding while the mast hatch is not open
    change the mast hatch to open
    award hatch-ordered
    phrase four-opens-hatch

  on the player summoning while not the player wears the rank badge
    refuse four-not-your-order

  on the player summoning while Unit Four is following
    refuse four-already-following

  on the player summoning while Unit Four is not following
    change Unit Four to following
    phrase four-will-follow

  on the player dismissing while not the player wears the rank badge
    refuse four-not-your-order

  on the player dismissing while Unit Four is waiting
    refuse four-already-waiting

  on the player dismissing while Unit Four is not waiting
    change Unit Four to waiting
    phrase four-will-wait

  on the player saluting
    phrase four-returns-salute when ranking
    phrase four-ignores-salute when not ranking

define trait unmoved-by-salutes
  on the player saluting
    phrase thorne-salute

define trait amused-by-salutes
  on the player saluting
    phrase boz-salute

define trait persuadable
  on the player persuading while Boz is not restless
    refuse boz-pressed

  on the player persuading while Boz is restless
    change Boz to settled
    phrase boz-stays-a-while

define trait hireable
  score hired worth 15

  on the player offering-a-share while Kesh is resigned
    refuse kesh-already-yours

  on the player offering-a-share while Kesh is loyal
    refuse kesh-tired-no

  on the player offering-a-share while Boz is not agreed
    refuse share-not-yours-to-give

  on the player offering-a-share while Boz is agreed
    change Kesh to resigned
    award hired
    phrase kesh-resigns-to-you

## ---------------------------------------------------------------- verbs

define action commanding
  grammar
    tell or order or ask the servant to open the door
  the servant must be visible
  the door must be visible
  default responses
    no answer:
      phrase nobody-obeys

define action summoning
  grammar
    tell or order or ask the servant to follow me
    tell or order or ask the servant to come
  the servant must be visible
  default responses
    no answer:
      phrase nobody-obeys

define action dismissing
  grammar
    tell or order or ask the servant to wait
    tell or order or ask the servant to stay here
  the servant must be visible
  default responses
    no answer:
      phrase nobody-obeys

define action saluting
  grammar
    salute
    salute the officer
  the officer must be visible
  default responses
    nothing named:
      phrase salute-nobody
    no answer:
      phrase salute-odd

define action persuading
  grammar
    persuade or convince or reassure the person
    ask the person to stay
    persuade or convince the person to stay
  the person must be visible
  default responses
    no answer:
      phrase cannot-persuade

define action offering-a-share
  grammar
    offer the person [a] share
    offer [a] share to the person
    hire the person
  the person must be visible
  default responses
    no answer:
      phrase cannot-hire

extend action pulling
  grammar
    release or unclamp the target
    flip the target

extend action pushing
  grammar
    set or engage the target

## ---------------------------------------------------------------- the reactor's order of starting

define machine the start sequence
  role valve is the coolant valve
  role breaker is the magnet breaker
  role igniter is the ignition button
  starts idle

  state idle
    when turning the valve: flowing

    on enter
      change the reactor to shut-down

  state flowing
    when pulling the breaker: contained
    when turning the valve: idle
    when pushing the igniter: idle

    on enter
      change the reactor to cooled

  state contained
    when pushing the igniter: burning
    when turning the valve: idle
    when pulling the breaker: idle

    on enter
      change the reactor to contained

  state burning, terminal
    on enter
      change the reactor to running
      change the story to powered
      award restarted
      phrase ship-wakes
      play sound reactor-wakes

## ---------------------------------------------------------------- Boz and the clock

define sequence the patience of Boz
  at turn 110
    phrase boz-first-warning when Boz is restless
  45 turns later
    phrase boz-last-warning when Boz is restless
  45 turns later
    lose boz-leaves when Boz is restless

## ---------------------------------------------------------------- outside

create the Wreck
  a region

  after the player leaving
    phrase four-stays-aboard when Unit Four is following
    change Unit Four to waiting

create Alongside Fore
  a room
  west to the Fore Airlock
  west is blocked while riding: get-out-first
  south to the Break
  south is blocked while on-foot-outside: need-tender
  south is blocked while riding and the tender is clamped: clamp-holds
  admits: the tender

  You are floating off the bow half of the wreck, a cliff of scraped orange plate with COMPOUND INT stencilled across it. The fore airlock is west. South, the hull stops being a hull.

create the Break
  a room
  room name:
    The Break
  south to Alongside Aft
  east is blocked: debris-field
  admits: the tender

  This is where the ship is not. Cable ends and torn decking frame a gap forty metres wide, with the bow half to the north and the stern half to the south. East of here the lost pieces turn slowly in the sun.

create Alongside Aft
  a room
  west to the Aft Airlock
  west is blocked while riding: get-out-first
  north is blocked while on-foot-outside: need-tender
  north is blocked while riding and the tender is clamped: clamp-holds
  admits: the tender

  You are floating off the stern half, under the word EREST. The aft airlock is west and the gap is north. A much newer ship is moored farther along with all its lights on, so as to be seen having lights.

create a lettering aka compound, interest, plate, hull, wreck
  a thing, singular, scenery
  in the Alongside Fore, the Break and the Alongside Aft

  Orange once. The letters are taller than you are, and the break goes through the middle of the name.

create a debris aka pieces, cable ends, decking, cables
  a thing, singular of debris fields, scenery
  in the Break

  Plate, pipe, and somebody's chair. All of it is moving, and none of it is moving together.

create Fair Market Value aka newer ship, ship, lights
  a thing, singular, scenery
  in the Alongside Aft

  Captain Thorne's ship. It has been washed.

create a tender aka small claims, boat, controls
  a vehicle, singular
  in the Alongside Fore
  movement: streets
  carries: in
  drive: player
  commands: compass
  states, reversible: clamped, adrift

  The Small Claims: two seats, one engine, and a smell of soup. A red mooring clamp holds it to whatever it is next to. It steers by the compass, once it has been let go.

  phrase detail while the tender is clamped:
    The clamp is on.

  on the player exiting while the tender is in the Break
    refuse nothing-to-step-onto

  on the player exiting while the tender is adrift
    refuse would-drift

create a mooring clamp aka clamp, red lever, lever
  a thing, singular, scenery
  in the tender
  score flown worth 10

  A red lever as long as your forearm. Pull it to let go and push it to hold on.

  on the player pulling while the tender is adrift
    refuse clamp-already-off

  on the player pulling while the tender is not adrift
    change the tender to adrift
    phrase clamp-off

  on the player pushing while the tender is clamped
    refuse clamp-already-on

  on the player pushing while the tender is in the Break
    refuse nothing-to-clamp

  on the player pushing while the tender is not in the Break
    change the tender to clamped
    award flown when the tender is in the Alongside Aft
    phrase clamp-on

## ---------------------------------------------------------------- the bow half

create the Fore Airlock
  a room
  in the Wreck
  west to the Suit Locker
  north to the Fore Passage

  The inner door has been stuck open for eleven years, and a sign beside it still asks you to close it. The suit locker is west and a passage runs north. The way out to space is east.

create an airlock sign aka sign, inner door
  a thing, singular, scenery, readable with text "WERE YOU BORN IN A VACUUM? CLOSE THE DOOR."
  in the Fore Airlock

  WERE YOU BORN IN A VACUUM? CLOSE THE DOOR.

create the Suit Locker
  a room
  in the Wreck

  Twelve hooks and eleven suits. Nobody got as far as putting one on. A shelf runs along the back wall, and the way out is east.

create some old suits aka suits, hooks
  a thing, plural, scenery
  in the Suit Locker

  Eleven suits, all with somebody's name inked on the collar. You decide not to read them.

create a shelf
  a supporter, singular of shelves, scenery
  in the Suit Locker

  A steel shelf with a lip, to keep things on it in a turn.

create a hand lamp aka lamp, light
  a container, singular, light-source, switchable, powered by the power cell
  on the shelf
  holds 1
  score lit-the-dark worth 10

  A rubber hand lamp with a square socket in its base.

  phrase detail while the power cell is not in the hand lamp:
    The socket is empty. It wants a cell.

  after the player switching on
    award lit-the-dark when the hand lamp is lit

create the Fore Passage
  a room
  in the Wreck
  west to the Mess
  east to the Sick Bay
  north to the Bridge Lobby
  down to the Ladder Well

  Emergency strips along the floor give a thin green light that will outlast everyone. The mess is west, the sick bay east and the bridge lobby north. A ladder goes down into the dark, and the airlock is south.

create some emergency strips aka strips, green light
  a thing, plural, scenery
  in the Fore Passage

  Guaranteed for thirty years. It is the only guarantee aboard that was honoured.

create a ladder
  a thing, singular, scenery
  in the Fore Passage, the Ladder Well, the Crew Deck and the Bridge

  Steel rungs, worn bright in the middle.

create the Mess
  a room
  in the Wreck
  west to the Galley

  The tables are bolted down, and so was the fun: a notice lists the hours for it. The galley is west and the passage east.

create some tables aka chairs
  a thing, plural, scenery
  in the Mess

  Somebody has scratched a calendar into one. It stops on the ninth day.

create a notice
  a thing, singular, scenery, readable with text "RECREATION 1900 TO 1915. EXCESS RECREATION WILL BE DEDUCTED."
  in the Mess

  RECREATION 1900 TO 1915. EXCESS RECREATION WILL BE DEDUCTED.

create a coffee flask aka flask, coffee
  a thing, singular
  in the Mess
  states: sealed, shared

  A vacuum flask with a company seal over the cap. Eleven years old, and coffee does not go off in any way that matters.

create the Galley
  a room
  in the Wreck

  A narrow steel kitchen where forty meals a day came out of one tap. A food warmer hangs over the counter, still very slightly warm. The mess is east.

create a food warmer aka warmer, counter, tap
  a container, singular, scenery
  in the Galley

  It has been keeping one plate warm since the wreck. Its back is open and you can see the square power cell that did it.

create a power cell aka cell
  a thing, singular
  in the food warmer

  A square cell the size of a sandwich, with most of its charge left.

  on the player taking while the hand lamp is lit and the power cell is in the hand lamp
    refuse cell-is-busy

create the Sick Bay
  a room
  in the Wreck

  Two bunks and a cabinet with nothing in it but a price list. The passage is west.

create a price list aka cabinet, list, prices
  a thing, singular, scenery, readable with text "BANDAGE, 4. SPLINT, 11. SYMPATHY, NOT STOCKED."
  in the Sick Bay

  BANDAGE, 4. SPLINT, 11. SYMPATHY, NOT STOCKED.

create some sick bunks aka bunks
  a thing, plural, scenery
  in the Sick Bay

  Made up with tight corners. No one was brought here in time to need them.

create the Bridge Lobby
  a room
  in the Wreck
  west to the Chart Room
  east to the Captain's Cabin
  north to the Bridge
  north is blocked while Unit Four is in the Bridge Lobby and the player has the rank badge and not ranking: badge-in-hand
  north is blocked while Unit Four is in the Bridge Lobby and not ranking: not-listed

  Carpet starts here, which is how you know officers did too. The bridge is north, the chart room west and the captain's cabin east. The passage is south.

create a carpet
  a thing, singular, scenery
  in the Bridge Lobby

  Grey, with the company's initials woven in so that you can stand on them.

create the Chart Room
  a room
  in the Wreck

  Charts of places nobody has made money in since, rolled and racked to the ceiling. A small shelf of regulations stands by the door. The lobby is east.

create some charts aka rack
  a thing, plural, scenery
  in the Chart Room

  Belts, claims, and one drawing of a cat.

create some regulations aka small shelf
  a supporter, plural, scenery
  in the Chart Room

  Ships must carry the regulations. Nothing in them says anyone must open them.

create a Salvage Code aka code, law, booklet
  a thing, singular, readable with text "SALVAGE CODE, SHORT FORM. Look up claims, papers, passage or the beacon."
  on the regulations

  A printed booklet, forty pages, spine uncracked. It has an index: claims, papers, passage, the beacon. You could look any of those up in it.

create the Captain's Cabin
  a room
  in the Wreck

  A wide bunk, a view of nothing, and a safe set in the wall. The lobby is west.

create a wide bunk aka bunk, view
  a thing, singular, scenery
  in the Captain's Cabin

  Wide enough for one captain and a clear conscience. It looks unslept in.

create a wall safe aka safe
  a container, singular of wall safes, scenery, openable, starts closed, ship-powered
  in the Captain's Cabin

  A powered safe with a thumb-plate. The lock has forgotten whose thumb.

create a captain's log aka log
  a thing, singular, readable with text "DAY 9. The beacon licence lapsed on the first of the month and the company turned our beacon off itself, from an office. Nobody can look for a ship that is not calling. I have given Unit Four one order: hold the bridge for a ranking officer, and let nobody else sell us. Valcourt is senior now. She is asleep. I have not told her there is no more air on the lower deck. There is none up here either."
  in the wall safe
  score learned-why worth 5

  A flat grey slate. The last entry is still on it.

  after the player reading
    award learned-why

create the Bridge
  a room
  in the Wreck
  up to the Beacon Mast through the mast hatch

  Four chairs face a window full of stars. A ladder goes up to the mast hatch, and the lobby is south.

  phrase detail while cold:
    The consoles are dark.

  phrase detail while powered:
    One by one the consoles have come back and are asking for a password.

create some consoles aka console, window, stars, four chairs
  a thing, plural, scenery
  in the Bridge

  Built to be looked at by four people at once. You feel outnumbered by the chairs.

create a mast hatch aka hatch
  a door, singular of mast hatches, openable, ship-powered, robot-opened

  A round hatch without a handle. A plate on it reads UNIT FOUR WILL OPEN THIS FOR AN OFFICER.

create the Beacon Mast
  a room
  in the Wreck

  A pipe with rungs in it, and at the top a space the size of a wardrobe. In front of your nose is the beacon switch. The hatch is below you.

create a beacon switch aka switch, beacon
  a thing, singular, scenery, switchable
  in the Beacon Mast
  score beacon-restored worth 15

  A plain switch under a wire guard. The tag on the guard says LICENCE LAPSED. A tag is only a tag.

  on the player pushing, switching on, pulling, turning
    award beacon-restored
    play sound beacon-call
    win beacon-lit

## ---------------------------------------------------------------- the lower deck

create the Ladder Well
  a room, dark while cold
  in the Wreck
  down to the Crew Deck
  down is blocked while the Ladder Well is dark: too-dark-to-climb

  The ladder goes on down through a steel shaft. The light of the passage is a small square above you.

create a shaft
  a thing, singular, scenery
  in the Ladder Well

  Somebody has painted DOWN on it, with an arrow, in case.

create the Crew Deck
  a room, dark while cold
  in the Wreck
  west to the Mate's Cabin
  east to Hydroponics
  south to the Crushed Section

  Bunks in tiers of three, each with a curtain, most of them drawn. You leave them drawn. The mate's cabin is west and hydroponics east. A corridor goes south, and the ladder goes up.

create some crew bunks aka bunks, curtains, curtain, tiers
  a thing, plural, scenery
  in the Crew Deck

  They went to bed on the ninth day, all at once. It would have been like falling asleep.

  on the player opening, searching, looking under
    refuse leave-them-be

create the Mate's Cabin
  a room, dark while cold
  in the Wreck

  A small tidy cabin. The mate, Ines Valcourt, lies in her bunk under a blanket, with her hands folded. Her uniform jacket hangs on the door. The crew deck is east.

create Ines Valcourt aka mate, ines, valcourt, body, blanket, bunk
  a thing, singular, scenery
  in the Mate's Cabin

  She looks like someone who had finished the paperwork. The cold has been kind to her.

  on the player taking, searching, touching, pushing, pulling
    refuse leave-her-be

create a uniform jacket aka jacket, uniform
  a supporter, singular, scenery
  in the Mate's Cabin

  Dark blue, brushed, with one pocket mended by hand.

create a rank badge aka badge, rank, silver bar
  a thing, singular, wearable
  on the uniform jacket
  score took-rank worth 10

  A silver bar with MATE on it, and a pin at the back. It is meant to be worn.

  after the player wearing
    award took-rank
    phrase badge-on
    phrase four-notices-badge when Unit Four is here

  after the player taking off
    change Unit Four to waiting
    phrase badge-off when the player is not in the Beacon Mast
    lose put-off-the-ship when the player is in the Beacon Mast

create Hydroponics
  a room, dark while cold
  in the Wreck

  Trays of dead lettuce, row on row, each with a neat label. The crew deck is west.

create some lettuce aka trays, labels, tray, label
  a thing, plural of dead lettuce, scenery
  in the Hydroponics

  Each label gives a name and a date. The crew were growing them for a competition.

create the Crushed Section
  a room, dark while cold
  in the Wreck

  The corridor folds shut here like a paper cup. The ship was overloaded by a third, and this is the place where it stopped putting up with it. The only way is north.

create a folded corridor aka corridor, wall, steel
  a thing, singular, scenery
  in the Crushed Section

  On the other side of it is forty metres of nothing and then the rest of the ship.

## ---------------------------------------------------------------- the stern half

create the Aft Airlock
  a room
  in the Wreck
  west to the Aft Hold

  Somebody has got this airlock working, wiped it down and put out a doormat. The aft hold is west and space is east.

create a doormat aka mat
  a thing, singular, scenery
  in the Aft Airlock

  It says BY APPOINTMENT.

create the Aft Hold
  a room
  in the Wreck
  south to the Cargo Spine
  south is blocked while Captain Thorne is confident: thorne-bars-way

  An ore hold with a folding desk in the middle of it, and a lamp on the desk, and a carpet under the desk. Nobody else's camp has ever looked so much like an office. The airlock is east and the cargo spine south.

create a folding desk aka desk, camp, office, desk lamp, carpet
  a supporter, singular, scenery
  in the Aft Hold

  Real wood. Folders are squared to the edges by someone who owns a ruler.

create some folders aka papers, folder, documents
  a thing, plural, scenery
  in the Aft Hold

  Deeds, a letter of intent, two seals and a ribbon. Your own papers are one form, and you filled it in on your knee.

  on the player taking
    refuse thorne-guards-papers

create the Cargo Spine
  a room
  in the Wreck
  west to the Assay Office
  east to the Machine Shop
  south to Engine Control

  A long gantry over the ore bins, which are full. The assay office is west, the machine shop east, engine control south and the hold north.

create some ore bins aka ore, bins, gantry
  a thing, plural, scenery
  in the Cargo Spine

  Grey gravel to the horizon. It might be worth a fortune and it might be driveway.

create the Assay Office
  a room
  in the Wreck

  A booth where the ore was graded, with a bench and a set of scales. Thorne has been using it as a filing cabinet. The spine is east.

create a bench aka scales
  a supporter, singular of benches, scenery
  in the Assay Office

  Two heaps of paper, one eleven years older than the other.

create an assay slip aka slip
  a thing, singular, readable with text "BINS 1 TO 40: PLATINUM GROUP, 31 GRAMS THE TONNE. REMARK: good grief."
  on the bench

  A grading slip in faded pencil: BINS 1 TO 40, PLATINUM GROUP, 31 GRAMS THE TONNE. REMARK: good grief.

create a payroll sheet aka payroll, sheet
  a thing, singular, readable with text "THORNE RECOVERIES, WAGES. Kesh, engineer: seven months owing. Action: defer indefinitely. She has not asked lately."
  on the bench

  A page in Thorne's beautiful hand. Kesh, engineer: seven months owing. Action: defer indefinitely. She has not asked lately.

create the Machine Shop
  a room
  in the Wreck

  Lathes under dust sheets and a wall of outlined tools, every outline filled. An engineer loved this room. The spine is west.

create some lathes aka tools, dust sheets, outlines, lathe, wall
  a thing, plural of lathe, scenery
  in the Machine Shop

  You could build a second ship in here, given a first one to do it on.

create Engine Control
  a room
  in the Wreck
  west to the Coolant Gallery
  east to the Magnet Room
  south to the Reactor Hall

  A curved desk of dead dials with a brass placard screwed above it. The coolant gallery is west, the magnet room east, the reactor hall south and the cargo spine north.

  phrase detail while powered:
    The dials have all swung up to green.

create some dials aka dial, curved desk
  a thing, plural, scenery
  in the Engine Control

  They agree with one another completely.

create a brass placard aka placard, rhyme
  a thing, singular, scenery, readable with text "FOR APPRENTICES. Water first, to keep it sweet. Magnets next, to hold the heat. Spark comes last, and stand well clear, or stay apprenticed all next year."
  in the Engine Control

  FOR APPRENTICES. Water first, to keep it sweet. Magnets next, to hold the heat. Spark comes last, and stand well clear, or stay apprenticed all next year.

create the Coolant Gallery
  a room
  in the Wreck

  Pipes as thick as barrels run along both walls and meet at one large coolant valve. Engine control is east.

create some pipes aka pipe
  a thing, plural, scenery
  in the Coolant Gallery

  Lagged in something you would rather not breathe.

  phrase detail while the reactor is not shut-down:
    They are ticking with cold.

create a coolant valve aka valve, wheel
  a thing, singular, scenery
  in the Coolant Gallery

  A blue wheel a metre across. It turns.

  on the player turning while powered
    refuse leave-it-running

  on the player turning while the start key is not in the key panel
    refuse panel-asleep

  on the player turning while the start key is in the key panel
    phrase valve-opens when the reactor is shut-down
    phrase valve-shuts when the reactor is not shut-down

  on the player opening
    refuse valve-turns

create the Magnet Room
  a room
  in the Wreck

  Rings of cable the size of a house lie on their sides behind a rail. On the rail is a breaker. Engine control is west.

create some magnets aka magnet, rings, rail
  a thing, plural, scenery
  in the Magnet Room

  They hold the fire away from the walls. It is the whole of their job.

create a magnet breaker aka breaker
  a thing, singular, scenery
  in the Magnet Room

  A two-handed breaker, for pulling.

  on the player pulling while powered
    refuse leave-it-running

  on the player pulling while the start key is not in the key panel
    refuse panel-asleep

  on the player pulling while the start key is in the key panel
    phrase breaker-too-soon when the reactor is shut-down
    phrase breaker-holds when the reactor is cooled
    phrase breaker-drops when the reactor is contained

create the Reactor Hall
  a room
  in the Wreck

  A white hall, very clean, with the reactor standing in the middle like a bell. Beside it is a key panel with one round ignition button. Engine control is north.

create a reactor aka bell
  a thing, singular, scenery
  in the Reactor Hall
  states, reversible: shut-down, cooled, contained, running

  A steel bell three storeys high.

  on the player examining
    select on the reactor's state
      when shut-down
        phrase reactor-is-shut-down
      when cooled
        phrase reactor-is-cooled
      when contained
        phrase reactor-is-contained
      when running
        phrase reactor-is-running

create a key panel aka panel, slot
  a container, singular, scenery
  in the Reactor Hall
  holds 1

  A steel panel with a slot for a key. Until it has one, nothing in this end of the ship will listen to you.

  after the player inserting the start key
    phrase panel-wakes

create an ignition button aka button, igniter
  a thing, singular, scenery
  in the Reactor Hall

  Round, red, and polished by generations of people not quite pressing it.

  on the player pushing while powered
    refuse leave-it-running

  on the player pushing while the start key is not in the key panel
    refuse panel-asleep

  on the player pushing while the start key is in the key panel
    phrase ignition-dry when the reactor is shut-down
    phrase ignition-loose when the reactor is cooled
    phrase ignition-catches when the reactor is contained

create a start key aka key
  a thing, singular

  A flat steel key with a red tag: REACTOR.

## ---------------------------------------------------------------- Boz

create Boz aka partner
  a person, loyal, slightly cowardly, persuadable, amused-by-salutes
  pronouns he
  in the tender
  temperament fear over desire
  mood anxious
  states: restless, settled, agreed

  Your partner of nine years, folded into the second seat with his arms crossed. He was happiest in the brochure.

  influence gloom, passive, proximity
    makes mood sad
    phrase boz-gloom on witnessed

  goal go-home, medium
    active when Boz is restless
    say boz-wants-home to the player

  default responses
    no answer:
      phrase boz-shrugs

  on the player showing the assay slip while Boz is agreed
    refuse boz-seen-slip

  on the player showing the assay slip while Boz is not agreed
    change Boz to settled when Boz is restless
    phrase boz-sees-slip

define greetings for Boz
  first time: phrase boz-hello
  on return: phrase boz-again

define topics for Boz
  about "home", "going home", "leaving": phrase boz-on-home
  about "staying", "patience":
    phrase boz-on-staying when Boz is restless
    phrase boz-pressed when Boz is not restless
  about "share", "kesh", "hiring kesh", "shares" while Boz is restless:
    refuse boz-no-share
  about "share", "kesh", "hiring kesh", "shares" while Boz is not restless:
    phrase boz-agrees when Boz is settled
    phrase boz-agreed-already when Boz is agreed
    change Boz to agreed
  about "debt", "money", "credit union": phrase boz-on-debt
  about "thorne", "captain thorne": phrase boz-on-thorne
  about "robot", "unit four": phrase boz-on-robot

## ---------------------------------------------------------------- Unit Four

create Unit Four aka robot, four, unit
  a person, obedient
  pronouns it
  in the Bridge Lobby
  mood calm
  never lies
  never harms
  never trespasses
  answers honestly
  states, reversible: waiting, following

  default responses
    no answer:
      phrase four-shrugs

  A bow-legged steel robot with a 4 on its chest and carpet fluff in its treads. It has been standing here for eleven years and its posture is excellent.

define greetings for Unit Four
  first time:
    phrase four-greets-mate when ranking
    phrase four-greets-stranger when not ranking
  on return:
    phrase four-nods

define phrase four-follows, stopping
  Unit Four walks in behind you and stops at a respectful distance.
or
  Unit Four follows.

define topics for Unit Four
  about "crew", "crew list", "list", "rank": phrase four-on-crew
  about "bridge": phrase four-on-bridge
  about "hatch", "mast hatch", "beacon", "mast": phrase four-on-hatch
  about "captain", "orders": phrase four-on-orders
  about "mate", "valcourt", "ines valcourt":
    phrase four-on-mate when not ranking
    phrase four-on-mate-to-mate when ranking
  about "reactor", "power": phrase four-on-power
  about "badge", "rank badge": phrase four-on-badge

## ---------------------------------------------------------------- Thorne

create Captain Thorne aka thorne, captain
  a person, vain, stubborn, cunning, unmoved-by-salutes
  pronouns she
  in the Aft Hold
  temperament honor over desire
  mood calm
  states: confident, yielding, bereft

  Pressed collar, silver hair, gloves. She looks at you the way people look at a dog in a restaurant.

  on the player showing the claim form
    refuse thorne-reads-form

  on the player showing the Salvage Code while Captain Thorne is not confident
    refuse thorne-knows-the-code

  on the player showing the Salvage Code while Captain Thorne is confident
    award passage-won
    change Captain Thorne to yielding
    phrase thorne-yields

  score passage-won worth 10

  default responses
    no answer:
      phrase thorne-shrugs

  after hearing kesh-tells-thorne
    change Captain Thorne to bereft

define conversation the-proceedings for Captain Thorne, high
  about "the proceedings"
  opens when the player is in the Aft Hold
  beat:
    phrase thorne-opens
    Captain Thorne asks will-you-withdraw
  on parting:
    phrase thorne-hears-nothing
  conclusion:
    phrase thorne-concludes

define exchange will-you-withdraw for Captain Thorne
  answer "yes", "i do", "withdraw":
    lose claim-withdrawn
  answer "no", "never", "i do not":
    phrase thorne-hears-no

define greetings for Captain Thorne
  first time:
    phrase thorne-nods
  on return:
    phrase thorne-again when Captain Thorne is not bereft
    phrase thorne-again-cold when Captain Thorne is bereft

define topics for Captain Thorne
  about "papers", "her papers", "deeds": phrase thorne-on-papers
  about "claim", "wreck", "withdrawing": phrase thorne-on-claim
  about "kesh", "wages", "engineer":
    phrase thorne-on-kesh when Captain Thorne is not bereft
    phrase thorne-on-kesh-gone when Captain Thorne is bereft
  about "robot", "unit four", "bridge": phrase thorne-on-robot
  about "law", "code", "passage": phrase thorne-on-law

## ---------------------------------------------------------------- Kesh

create Kesh aka engineer
  a person, listener, honest, stubborn, hireable
  pronouns she
  in the Engine Control
  temperament honor over desire
  never steals
  never lies
  mood sad
  carries the start key
  states: loyal, doubting, resigned

  A square woman in overalls with THORNE RECOVERIES unpicked from the back, not quite all the way. A key on a red tag hangs from her belt.

  goal resign-in-person, high
    active when Kesh is resigned
    seek Captain Thorne
    say kesh-tells-thorne to Captain Thorne
    move to the Reactor Hall
    act kesh-arrives

  default responses
    no answer:
      phrase kesh-shrugs

  on the player giving the coffee flask
    change the coffee flask to shared
    phrase kesh-drinks

  on the player showing the payroll sheet while Kesh is not loyal
    refuse kesh-has-read-it

  on the player showing the payroll sheet while Kesh is loyal
    change Kesh to doubting
    phrase kesh-reads-payroll

  on the player asking Kesh for the start key while Kesh is not resigned
    refuse kesh-will-not-steal

  after the player offering-a-share
    move the start key to the player

  after hearing the reactor-wakes
    phrase kesh-hears-it

define greetings for Kesh
  first time: phrase kesh-hello
  on return:
    phrase kesh-again when the coffee flask is sealed
    phrase kesh-again-warm when the coffee flask is shared

define manner for Kesh
  when the coffee flask is shared:
    beat "She has both hands round the cup."
    beat "She very nearly smiles."

define topics for Kesh
  about "wages", "pay", "money":
    phrase kesh-on-wages when Kesh is loyal
    phrase kesh-on-wages-after when Kesh is not loyal
  about "thorne", "captain thorne": phrase kesh-on-thorne
  about "key", "start key":
    phrase kesh-will-not-steal when Kesh is not resigned
    phrase kesh-on-key when Kesh is resigned
  about "reactor", "starting it": phrase kesh-on-reactor
  about "share", "job", "leaving", "resigning": phrase kesh-on-share
  about "robot", "unit four": phrase kesh-on-robot

## ---------------------------------------------------------------- you

create your reflection aka salvager
  a person
  playable
  starts in the tender
  wears the vacuum suit
  carries the claim form

  Forty-one, solvent once, briefly.

create a vacuum suit aka suit
  a thing, singular, wearable

  Third-hand. The previous owners are represented by patches.

  on the player taking off
    refuse suit-stays-on

create a claim form aka form, claim
  a thing, singular, readable with text "FORM 9. I, the undersigned, saw it first."
  
  Form 9, filled in on your knee. I, the undersigned, saw it first.

define topics for the Salvage Code
  about "claims", "claim", "ownership": phrase code-claims
  about "papers", "deeds": phrase code-papers
  about "passage", "section nine", "right of passage", "access": phrase code-passage
  about "beacon": phrase code-beacon

override message going-too-dark
  It is dark in there, and nothing you own is shining.

define phrases en-US
  ship-hums:
    The deck hums under your boots.
  no-ship-power:
    You press the plate. It is a very good door, and it has no power, which makes it a wall.
  four-opens-that:
    There is no handle. The plate says Unit Four will open this for an officer. You will have to tell it to.
  four-not-your-order:
    "Orders are taken from the ranking officer," says Unit Four. "You are not listed as one. You are not listed."
  four-no-power:
    "Yes, Mate," says Unit Four. It puts one steel hand flat on the hatch, and waits, and takes it down again. "The motor has no power, Mate. Unit Four regrets the motor."
  hatch-already-open:
    "It is open, Mate," says Unit Four, with great tact.
  four-opens-hatch:
    "Yes, Mate." Unit Four climbs two rungs and puts its hand flat on the hatch. For the first time in eleven years the motor turns, and the hatch rolls aside. "After you, Mate."
  four-already-following:
    "Unit Four is following, Mate."
  four-will-follow:
    "Yes, Mate." Unit Four unlocks its knees, one after the other. It sounds like cutlery.
  four-already-waiting:
    "Unit Four is waiting, Mate. Unit Four is good at it."
  four-will-wait:
    "Yes, Mate." Unit Four locks its knees.
  four-stays-aboard:
    Unit Four stops at the edge of the airlock. "Unit Four belongs to the ship," it says. "Unit Four will wait here."
  four-returns-salute:
    Unit Four returns the salute so sharply that something inside it pings.
  four-ignores-salute:
    Unit Four's arm twitches. "Salutes are for the crew," it says, a little sadly.
  thorne-salute:
    Captain Thorne waits for you to finish.
  boz-salute:
    Boz laughs until he has to hold the seat. "Do the face again," he says.
  salute-nobody:
    You salute the general idea of authority.
  salute-odd:
    You salute it. It does not outrank you, but these are hard times.
  nobody-obeys:
    That does not take orders from you. Few things do.
  four-cannot-open-that:
    "Unit Four does not open that," says Unit Four.
  boz-pressed:
    "I said I'd stay," says Boz. "Ask me again and I'll start wondering why you need to."
  boz-stays-a-while:
    You tell him the truth: that you are frightened too, and that you would rather be frightened with him than rich with anybody else. Boz looks at the clamp for a while. "All right," he says. "I'll stay. Don't make a speech."
  cannot-persuade:
    You make a good case. It is not the sort of thing that can be persuaded.
  kesh-already-yours:
    "You've hired me," says Kesh. "You can't do it twice. Believe me, I'd let you."
  kesh-tired-no:
    "A share," says Kesh. "Thorne offered me a share. Thorne says my wages are only late." She goes back to the dials. "Show me different and we'll talk."
  share-not-yours-to-give:
    "Of what you and your partner own," says Kesh. "Has he said yes? I've had a boss promise me other people's money before." You will have to ask Boz about a share.
  kesh-resigns-to-you:
    "A third," says Kesh. "And your partner knows." She unhooks the key from her belt and looks at it. "Then I've resigned. As of now. That makes this the wreck's key and not Thorne's, so I can hand it to who I like." She puts it in your glove. "I'm going to go and tell her to her face. I'll see you in the reactor hall."
  cannot-hire:
    That is not looking for work.
  ship-wakes:
    Something enormous clears its throat under the deck, and keeps on clearing it. White light runs along the ceiling, section by section, north out of the hall and on across the gap by cables that nobody had thought to cut. Fans turn. Somewhere a kettle starts. The Compound Interest is awake from end to end.
  boz-first-warning:
    Your suit radio clicks. "It's Boz. I'm not saying hurry. I'm saying I've started the checklist for going home, and it's not a long checklist. Come and talk to me."
  boz-last-warning:
    Your suit radio clicks. "Boz again. I've got the engine warm. If you want me to stay, come and give me a reason, because I'm going soon and I mean it."
  boz-leaves:
    Your suit radio clicks. "I'm sorry," says Boz. "I really am." You get to a port in time to see the Small Claims turn its one good light toward home.

    Captain Thorne gives you a lift, eventually. There is an invoice.
  get-out-first:
    The airlock takes people, not boats. You will have to get out of the tender first.
  need-tender:
    It is forty metres of nothing with sharp edges. You are not doing that without the tender.
  clamp-holds:
    The engine pushes, the clamp holds, and the Small Claims groans like a relative. Release the clamp first.
  debris-field:
    You ease the nose east. A piece of plate the size of a door goes by, edge on, and does not slow down. You ease the nose back again.
  nothing-to-step-onto:
    There is nothing here to step out onto. That is what makes it a gap.
  would-drift:
    The clamp is off. If you step out now the tender will wander away with Boz in it, and he will not come back for you. Set the clamp first.
  clamp-already-off:
    The clamp is already off.
  clamp-already-on:
    The clamp is already on.
  clamp-off:
    You haul the red lever over. The clamp lets go with a bang, and the tender is loose.
  nothing-to-clamp:
    The clamp closes on nothing and opens again.
  clamp-on:
    You shove the red lever home. The clamp bites the hull and the tender stops moving, mostly.
  badge-in-hand:
    Unit Four's arm comes down across the door. It looks at the badge in your hand. "A badge is worn," it says. "A badge that is carried is lost property."
  not-listed:
    Unit Four's arm comes down across the door, not fast. "The bridge is for officers," it says. "You are not listed."
  too-dark-to-climb:
    You feel for the next rung with your foot, and then for the one after it, and then you remember what you do for a living and stop. You are not going farther down without a light.
  leave-them-be:
    No. They have had enough visitors by having you.
  leave-her-be:
    You leave her as she is.
  badge-on:
    You pin on the silver bar. It is astonishing how much straighter you stand.
  four-notices-badge:
    Unit Four's head comes round. Its heels meet. "Mate," it says. "Welcome back."
  badge-off:
    You unpin the badge and are nobody again.
  put-off-the-ship:
    You unpin the badge. Below you the hatch goes dark with the shape of Unit Four. "Unlisted person in the mast," it says, and lifts you out by the collar, gently, because it does not harm anyone. It carries you all the way to the airlock and puts you on the outside of it.

    An hour later the beacon lights. It is Captain Thorne who lit it.
  cell-is-busy:
    The cell is what makes the lamp a lamp. Switch it off first, if you must.
  beacon-lit:
    You lift the wire guard, tear off the tag, and push. The beacon speaks: three rising notes, over and over, in every direction there is.

    On nine planets a clerk looks up. The Compound Interest is calling, and the name on the call is yours, and Boz's, and Kesh's for a third. Below you Unit Four has started, very quietly, to hum along. Captain Thorne is already dictating a letter.

    You have it entered in the log that the crew of the Compound Interest are found, all of them, and to be taken home first, at the ship's expense. She can afford it now.
  thorne-bars-way:
    Captain Thorne does not move. It is only that wherever you were going, she is standing there. "The rest of the vessel is under my papers," she says. "Unless you can show me a right of passage."
  thorne-guards-papers:
    "Those are copies," says Captain Thorne. "The real ones are somewhere you would have to wash to enter."
  panel-asleep:
    It moves, and nothing follows. The plant is locked out. There is a key panel in the reactor hall, and it wants its key.
  leave-it-running:
    The reactor is running. You have never in your life left something working alone, but today you do.
  valve-opens:
    You lean on the wheel and it comes round. Coolant bangs its way down the pipes, and settles into a rush.
  valve-shuts:
    You turn the wheel back. The rush dies in the pipes, and every safety in the plant drops with it. You are back at the beginning.
  valve-turns:
    It does not open like a door. It turns.
  breaker-too-soon:
    You throw your weight on the breaker. The magnets, with no coolant in them, get as far as a smell of hot varnish before the safeties throw it back at you.
  breaker-holds:
    The breaker goes over with a thud you feel in your teeth. The rings begin to sing, all on one note.
  breaker-drops:
    You haul the breaker again and it drops out. The note stops, and the safeties shut the coolant off as well, in case you were planning anything else.
  reactor-is-shut-down:
    A steel bell three storeys high, cold and dark. No coolant, no magnets, no fire.
  reactor-is-cooled:
    A steel bell three storeys high, furred with frost. The coolant is running. The magnets are not.
  reactor-is-contained:
    A steel bell three storeys high, furred with frost and singing on one note. Coolant, magnets, and nothing yet inside to hold.
  reactor-is-running:
    A steel bell three storeys high with a small sun in it. You can feel it on your face through the steel.
  panel-wakes:
    A row of small lights comes on around the slot. The plant is listening.
  ignition-dry:
    You press it. The panel says NO COOLANT, in the tone of a panel that has said it before, and nothing else happens.
  ignition-loose:
    You press it. For a tenth of a second there is a sun in the bell with nothing holding it. Then every safety in the plant fires at once, the coolant shuts off, and a sign lights up that says THINK.
  ignition-catches:
    You press it. In the middle of the magnets, something catches.
  boz-gloom:
    Boz breathes out through his nose. It is catching.
  boz-wants-home:
    "We could just go," says Boz. "I'm only saying. Nobody's looking."
  boz-seen-slip:
    "I've read it," says Boz. "I've read it nine times. I'm staying."
  boz-sees-slip:
    Boz reads the slip. He reads it again with his lips moving. "Thirty-one grams the tonne," he says, in the voice of a man in church. "I live here now."
  boz-hello:
    "You're back," says Boz, though you have been in the next seat all day. "Are we going home?"
  boz-again:
    "Still here," says Boz.
  boz-on-home:
    "I've got a chair there," says Boz. "It's by a window."
  boz-on-staying:
    "Give me a reason," says Boz. "Ask me properly, or show me it's worth something."
  boz-no-share:
    "A share of what?" says Boz. "I haven't said I'm staying. Settle that first."
  boz-agrees:
    "Thorne's engineer? Seven months?" Boz whistles. "Give her a third. We can't start a reactor, and I've seen you with a toaster."
  boz-agreed-already:
    "A third for Kesh," says Boz. "I said yes. Go and tell her."
  boz-on-debt:
    "They sent me a birthday card too," says Boz.
  boz-on-thorne:
    "She's got better papers than us. She's got better gloves than us."
  boz-on-robot:
    "Up by the bridge? If it's a company unit it'll do as it's told by an officer, and by nobody else. We're not officers. We're barely clerical."
  four-greets-mate:
    "Mate," says Unit Four. "The bridge is held, as ordered. There have been no callers in eleven years. There has been one just now, but it left when you came."
  four-greets-stranger:
    "Good day, unlisted person," says Unit Four. "The bridge is for officers. The rest of the ship is also for the crew, but Unit Four can only stand in one place."
  four-nods:
    Unit Four nods.
  four-on-crew:
    "Crew are the persons on the list and the persons who wear the rank," says Unit Four. "Unit Four does not decide who is crew. Unit Four looks at the badge."
  four-on-bridge:
    "Held for the ranking officer," says Unit Four. "Eleven years, one month, two days."
  four-on-hatch:
    "Unit Four opens the mast hatch when an officer tells it to," says Unit Four, "and when there is power in the motor."
  four-on-orders:
    "The captain's last order was to hold the bridge for the ranking officer. Mate Valcourt is the ranking officer. She has not come up yet."
  four-on-mate:
    "Mate Valcourt's cabin is on the crew deck, west of the ladder," says Unit Four. "She is asleep. Unit Four was told not to wake her."
  four-on-mate-to-mate:
    Unit Four looks at the badge, and at you, and at the badge. "You are the mate," it says. It does not lie. It is only being careful how it looks.
  four-on-power:
    "The reactor is in the stern," says Unit Four. "Unit Four has not been told where the stern has gone."
  four-on-badge:
    "The mate's badge is with the mate," says Unit Four. "Who wears it is the mate."
  thorne-reads-form:
    Captain Thorne reads your form from the top to the bottom, which takes her one breath. "You have misspelled 'undersigned'," she says, and gives it back with two fingers.
  thorne-knows-the-code:
    "I have read it," says Captain Thorne. "I am letting you pass. Do not also make me listen."
  thorne-yields:
    You hold the booklet open at Section Nine. Captain Thorne reads it, and for a moment nothing in her face moves at all. "Free passage to the reactor and the beacon," she says. "For any claimant. How democratic." She takes one step to the left. "Do mind the carpet."
  thorne-opens:
    "You will be the other claim," says Captain Thorne, without getting up. "I have a deed, a letter of intent and a judge. You have a hat. Do you withdraw?"
  thorne-hears-no:
    "No," Captain Thorne repeats, as if it were a word from the coast. "Well. One admires stamina."
  thorne-hears-nothing:
    "I shall put you down as thinking," says Captain Thorne.
  thorne-concludes:
    "Then we understand each other," says Captain Thorne, and turns a page.
  claim-withdrawn:
    "Yes," you say, and it is done before you have finished the word. There is a form, and a pen on a chain. Captain Thorne has the beacon lit by supper.

    She sends you a birthday card.
  thorne-nods:
    "Yes?" says Captain Thorne.
  thorne-again:
    "You again," says Captain Thorne.
  thorne-again-cold:
    Captain Thorne finishes her sentence, and the page, before she looks up. "You have taken my engineer," she says. "Say what you want."
  thorne-on-papers:
    "A deed from the insurer, a letter from the owner's heirs, and the seal of the court at Halloran," says Captain Thorne. "They do not make me right. They make it expensive to say so."
  thorne-on-claim:
    "The beacon decides it, I grant you," says Captain Thorne. "But you would have to reach the beacon."
  thorne-on-kesh:
    "Kesh is devoted," says Captain Thorne. "She has hardly mentioned her wages since spring."
  thorne-on-kesh-gone:
    "I do not discuss former staff," says Captain Thorne.
  thorne-on-robot:
    "It asked me for a badge," says Captain Thorne. "I showed it a judge's seal. It asked me for a badge."
  thorne-on-law:
    "There is a printed Salvage Code," says Captain Thorne. "Ships used to carry one. I should not trouble to look."
  kesh-tells-thorne:
    "I've resigned," says Kesh to Captain Thorne. "I've seen the payroll. You can defer that."
  kesh-arrives:
    Kesh is wiping her hands on nothing. "That's done," she says. "She said 'I see.' She didn't."
  kesh-drinks:
    Kesh breaks the seal, smells it, and drinks. "That is terrible," she says, and something in her shoulders comes down an inch. "Thank you. Nobody's brought me anything on this job but a list." She keeps the cup and gives you back the flask.
  kesh-has-read-it:
    "I've read it once," says Kesh. "Once does it."
  kesh-reads-payroll:
    Kesh reads the page. She reads one line of it twice. "Defer indefinitely," she says. "She's got lovely handwriting." She folds it along the old crease. "All right. I'm listening. What are you offering?"
  kesh-will-not-steal:
    "It's Thorne's plant while I'm Thorne's engineer," says Kesh, "and I've never walked off with anything in my life. It'd keep me awake."
  kesh-hears-it:
    Kesh shuts her eyes to listen. "There she is," she says.
  kesh-hello:
    "Kesh," says the engineer, not turning round. "I keep the plant. There's nothing to keep, it's off, but I keep it."
  kesh-again:
    "Mm," says Kesh.
  kesh-again-warm:
    "You with the coffee," says Kesh, and turns round this time.
  kesh-on-wages:
    "Seven months," says Kesh. "It's only late. Thorne says it's only late. If I saw it written down that it wasn't, that'd be another matter."
  kesh-on-wages-after:
    "Indefinitely," says Kesh. "It's a good long word."
  kesh-on-thorne:
    "Never raised her voice to me," says Kesh. "I used to think that was manners."
  kesh-on-key:
    "Slot by the reactor," says Kesh. "Then do what the placard says, in the order it says it."
  kesh-on-reactor:
    "She'd start," says Kesh. "Key in the panel, then three things in the right order. It's on the placard. They made it rhyme so we'd remember, and I've never been able to forget it."
  kesh-on-share:
    "Make me an offer and I'll tell you what I think of it," says Kesh.
  kesh-on-robot:
    "I like it," says Kesh. "It asked if I was crew. I said no, and it said it was sorry."
  boz-shrugs:
    "Couldn't tell you," says Boz. "Is it on the way home?"
  thorne-shrugs:
    "I have no paper on that," says Captain Thorne, which disposes of it.
  kesh-shrugs:
    "Not my department," says Kesh.
  four-shrugs:
    "Unit Four has no entry for that," says Unit Four.
  suit-stays-on:
    There is some air in here. You would not call it enough.
  code-claims:
    SECTION ONE. A wreck belongs to the claimant who restores its beacon. It does not belong to anybody for wanting it.
  code-papers:
    SECTION FOUR. Papers may be shown. Papers do not light a beacon.
  code-passage:
    SECTION NINE. No claimant shall bar another from the reactor or the beacon, on showing of this Section. Somebody has underlined "on showing".
  code-beacon:
    SECTION TWO. A beacon is restored when it calls, and not when it could.

before the game starts
  change the player to your reflection
