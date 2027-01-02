story
  title: The Automaton Orchestra
  id: e040-automaton-orchestra
  story-version: 0.1.0
  states, reversible: preparing, overture, applause, encore
  use scoring
    rank "Caller" at 0
    rank "Journeyman" at 20
    rank "Repairer" at 40
    rank "Master Repairer" at 60
  score spring-rewound worth 10
  score pipes-in-tune worth 10
  authors:
    The Larkspur Company
  description: Twelve mechanical players, one evening, and a hall already filling.
  prologue:
    Marrowby, October 1886. The letter came by hand at four o'clock. "Come at once and bring your tools. The curtain goes up tonight whatever Herr Zoller says. A. Lark, the Larkspur."

    You have mended harps, harmoniums and one very old serpent. You have never mended an orchestra.

## The line of players. They stand in the pit in the order in which they are
## created below, and each is driven by the one created before it.

define trait bandsman
  bandsman states: bare, slipped, coupled

  on every turn while the test crank is driving
    phrase motion-stops with stopper = it when it is not coupled
    change the test crank to stalled when it is not coupled

  on the player coupling while it is coupled
    refuse already-coupled

  on the player coupling while it is bare
    refuse nothing-to-couple

  on the player coupling while it is not bare
    change it to coupled
    raise mended by 1
    phrase couples

  on the player inserting, putting, giving
    refuse fit-it-instead

define condition twelve-go: the test crank is running

define trait cogged
  data
    gauge: entity

  on the player fitting while it is coupled
    refuse already-coupled

  on the player fitting while the part is not its gauge
    refuse will-not-mesh

  on the player fitting while the part is its gauge
    remove the part
    change it to coupled
    raise mended by 1
    phrase cog-meshes

define trait one-armed
  score arm-restored worth 10
  score line-turns worth 10

  on every turn while the test crank is driving and it is coupled
    change the test crank to running
    award line-turns
    phrase motion-arrives

  on the player fitting while it is coupled
    refuse already-coupled

  on the player fitting while the part is not the conductor's arm
    refuse not-an-arm

  on the player fitting while not the player has the screwdriver
    refuse arm-needs-screws

  on the player fitting while the player has the screwdriver
    remove the part
    change it to coupled
    raise mended by 1
    award arm-restored
    phrase arm-fitted

define counter mended

define action coupling
  grammar
    couple or recouple or engage the target
    couple up the target
  the target must be reachable
  default responses
    no answer:
      phrase cannot-couple

remove from action tying
  attach the item to the target

define action fitting
  grammar
    fit the machine with the part
    fit or fix or attach the part to or on or in or into the machine
  the machine must be reachable
  the part must be held
  default responses
    no answer:
      phrase does-not-fit

create the Orchestra Pit aka pit
  a room
  up to the Stage

  Twelve mechanical players sit in a curved row below the stage, each with a shaft running to the next one's back. From left to right they are the drummer, the cymbalist, the trombonist, the cornetist, the hornist, the flautist, the clarinettist, the harpist, the cellist, the violist, the violinist and the conductor. A test crank sticks out beside the drummer's stool. The way out is up.

create some players aka orchestra, automata, machines, line, row, shafts, shaft
  a thing, plural, scenery
  in the Orchestra Pit

  Tin faces, glass eyes, real horsehair. Each one is driven by the player on its left, so a single fault stops everybody after it.

create some instruments aka harp, cello, trombone, flute, horn, violin, bass drum
  a thing, plural, scenery
  in the Orchestra Pit

  Real instruments, every one, borrowed from people with lungs and never given back.

create a drummer
  a thing, singular, scenery, bandsman
  in the Orchestra Pit

  A stout tin man with a painted moustache and a bass drum. The crank drives him directly. His coupling is sound.

create a cymbalist
  a thing, singular, scenery, bandsman
  in the Orchestra Pit

  A thin fellow holding two brass plates apart as if he had just thought better of it. His coupling is sound.

create a trombonist
  a thing, singular, scenery, bandsman, cogged with gauge the large cog
  in the Orchestra Pit

  A broad machine in a red tunic, with a slide as long as your arm.

  phrase detail while the trombonist is bare:
    The spindle in his back is empty. The cog that belongs there must have been a large one: the space is as wide as a saucer.
  phrase detail while the trombonist is coupled:
    The large cog is in his back and meshes well.

create a cornetist
  a thing, singular, scenery, bandsman
  in the Orchestra Pit

  A boy of tin with puffed cheeks. His coupling is sound.

create a hornist
  a thing, singular, scenery, bandsman
  in the Orchestra Pit

  He has one leather hand inside the bell of a French horn, and has had for eleven years. His coupling is sound.

create a flautist
  a thing, singular, scenery, bandsman
  in the Orchestra Pit

  A slim machine with its lips pursed.

  phrase detail while the flautist is slipped:
    The coupling has slid off the shaft. Nothing is broken: it only wants to be coupled again.
  phrase detail while the flautist is coupled:
    The coupling is tight on the shaft.

create a clarinettist
  a thing, singular, scenery, bandsman
  in the Orchestra Pit

  A solemn machine in spectacles that hold no glass. The coupling is sound.

create the harpist aka thon
  a person, scenery, bandsman, cogged with gauge the middle cog
  in the Orchestra Pit
  pronouns thon

  A slender figure in grey silk, seated at a gilt harp. The face could be a young man's or a young woman's.

  phrase detail while the harpist is bare:
    In the harpist's back there is a bare spindle in a space the size of a jam-jar lid. A middling sort of cog has gone from it.
  phrase detail while the harpist is coupled:
    The middle cog turns sweetly in the harpist's back.

  on the player asking or telling the harpist about anything
    phrase harpist-is-tin

  on the player talking
    phrase harpist-is-tin

create a cellist
  a thing, singular, scenery, bandsman
  in the Orchestra Pit

  An old gentleman in tin whiskers, bent over his cello.

  phrase detail while the cellist is slipped:
    His coupling has slid off the shaft. Nothing is broken: it only wants to be coupled again.
  phrase detail while the cellist is coupled:
    His coupling is tight on the shaft.

create a violist
  a thing, singular, scenery, bandsman
  in the Orchestra Pit

  She looks a little to one side, as violists do. Her coupling is sound.

create a violinist
  a thing, singular, scenery, bandsman, cogged with gauge the small cog
  in the Orchestra Pit

  The leader of the orchestra, with a rose painted on her cheek.

  phrase detail while the violinist is bare:
    The spindle in her back is bare. The space around it is no wider than a florin, so it was a small cog.
  phrase detail while the violinist is coupled:
    The small cog is back in its place and ticks like a watch.

create a conductor
  a thing, singular, scenery, bandsman, one-armed
  in the Orchestra Pit

  He stands on a little box in a tailcoat with a velvet collar, one eyebrow raised.

  phrase detail while the conductor is bare:
    His right arm is gone at the shoulder. Two screw holes wait in the brass socket.
  phrase detail while the conductor is coupled:
    His right arm is up, with the baton at the end of it.

create a test crank aka crank, handle
  a thing, singular, scenery
  in the Orchestra Pit
  states, reversible: idle, driving, stalled, running

  An iron crank with a worn wooden grip. TURN it, says a paper label, and the motion goes along the line, player to player, for as far as the line holds.

  on the player turning
    phrase crank-again when twelve-go
    phrase crank-starts when not twelve-go
    change the test crank to driving when not twelve-go

create a large cog
  a thing, singular, needed-tonight

  A brass cog as wide as a saucer.

create a middle cog
  a thing, singular, needed-tonight

  A brass cog the size of a jam-jar lid.

create a small cog
  a thing, singular, needed-tonight

  A brass cog no bigger than a florin.

create a conductor's arm aka arm, baton
  a thing, singular, showpiece, needed-tonight
  in the glass case

  A right arm in black sleeve and white cuff, holding a baton.

create a screwdriver
  a thing, singular, needed-tonight

  Your good screwdriver.

## Behind the stage

create the Stage Door Alley aka alley
  a room
  north to the Doorkeeper's Lodge

  A wet brick alley with one gas lamp. The stage door of the Larkspur is to the north, and somebody has chalked GOOD LUCK on it.

create a gas lamp aka lamp
  a thing, singular, scenery
  in the Stage Door Alley

  It hisses, and gives a light the colour of weak tea.

create a stage door aka chalk, writing
  a thing, singular, scenery
  in the Stage Door Alley

  Green paint, kicked pale along the bottom. GOOD LUCK, says the chalk. It stands open to the north.

create the Doorkeeper's Lodge aka lodge
  a room
  north to the Long Passage

  A cubbyhole with a stove, a stool and a board of hooks. The alley is south, and a passage runs north into the building.

create some hooks aka board, key board
  a thing, plural, scenery
  in the Doorkeeper's Lodge

  Every hook is empty but one, and that one is behind Mr Tibbet's head.

create a stove aka stool, kettle
  a thing, singular, scenery
  in the Doorkeeper's Lodge

  A small iron stove with a kettle on it. The stool has been drawn up as close as it will go.

create the Long Passage aka passage
  a room
  west to the Green Room
  east to the Dressing Room
  north to the Prompt Wings
  down to the Cellar Stairs

  Playbills cover both walls, ten deep. The Green Room is west, a door with a star on it is east, the wings are north, and the lodge is south. Stone steps go down beside the fire bucket.

  after Jem entering
    phrase jem-arrives when Jem is here

create some playbills aka playbill, bills, walls
  a thing, plural, scenery
  in the Long Passage

  THE LARKSPUR. NIGHTLY. HERR ZOLLER'S TWELVE MECHANICAL PLAYERS, AND THE VOICE OF MADAME ORSINI. Under that there are older bills, and older ones under those.

create a fire bucket aka bucket, sand
  a thing, singular, scenery
  in the Long Passage

  Sand, and the ends of a great many cigars.

create the Green Room
  a room
  west to the Prop Room

  It is painted brown. There are a horsehair sofa, a looking-glass and a smell of oranges. The Prop Room is west and the passage is east.

  after Jem entering
    phrase jem-arrives when Jem is here

create a sofa aka horsehair sofa
  a thing, singular, scenery
  in the Green Room

  Generations of comedians have worn a hollow in it.

create a looking-glass aka mirror, glass
  a thing, singular, scenery
  in the Green Room

  You look like somebody who mends things, which is a comfort.

create the Prop Room
  a room

  Shelves to the ceiling, and on them crowns, pistols, a stuffed pike and half a cow. A wicker hamper stands under the lowest shelf. The Green Room is east.

create some shelves aka crowns, pistols, pike, cow
  a thing, plural of shelf, scenery
  in the Prop Room

  Everything is labelled. The label on the half cow says REAR.

create a wicker hamper aka hamper, basket
  a container, singular, scenery, openable, starts closed
  in the Prop Room

  A hamper with TOYS, ACT TWO painted on the lid.

create a spinning top aka top, toy
  a thing, singular
  in the wicker hamper

  A tin top, striped red and yellow, with a brass tip. It hums when it spins. Any boy would want it.

  on the player giving while Jem is not here
    refuse keep-hold

create the Dressing Room
  a room

  Gaslight, roses and a screen with herons on it. An upright piano takes up most of the floor. The passage is west.

create some roses aka flowers
  a thing, plural of rose, scenery
  in the Dressing Room

  Three dozen, from three gentlemen. The cards have been turned to the wall.

create an upright piano aka piano
  a thing, singular of upright pianos, scenery
  in the Dressing Room

  The lid is locked. There is a note on it: OUT BY A HAIR. DO NOT.

create a screen aka herons
  a thing, singular, scenery
  in the Dressing Room

  Four silk panels of herons, all of them looking down their beaks.

## The stage and above it

create the Prompt Wings aka wings
  a room
  north to the Stage

  Ropes, flats and a prompter's desk. The stage is north and the passage is south.

  after Jem entering
    phrase jem-arrives when Jem is here

create a prompter's desk aka desk, prompt book, flats, ropes
  a thing, singular, scenery
  in the Prompt Wings

  The prompt book is open at tonight. In the margin somebody has written: SPRING RUNS ONE NUMBER ONLY. REWIND IN APPLAUSE, 3 TURNS. NOT DURING MUSIC!

create the Stage
  a room
  north to the Far Wings
  east to the Stalls
  down to the Orchestra Pit

  Bare boards, a painted lake, and the red curtain, which is up. Beyond the footlights the stalls lie to the east. The orchestra pit is down, and there are wings to the north and the south.

create a painted lake aka lake, scenery, backcloth
  a thing, singular, scenery
  in the Stage

  A lake by moonlight. There is a darn in the moon.

create a red curtain aka curtain, footlights
  a thing, singular, scenery
  in the Stage

  Red plush, patched with other red plush. The footlights are not lit yet.

create the Far Wings
  a room
  west to the Workshop
  up to the Fly Gallery

  The quiet side of the stage. The workshop is west, an iron ladder goes up to the flies, and the stage is south.

create an iron ladder aka ladder
  a thing, singular, scenery
  in the Far Wings

  Thirty rungs, each one worn bright in the middle.

create the Fly Gallery aka flies
  a room
  east to the Pipe Loft

  A narrow bridge among the ropes, high above the boards. A low door leads east into the loft where the organ pipes are. The ladder goes down.

create some fly ropes aka ropes, cleats, sandbags
  a thing, plural, scenery
  in the Fly Gallery

  A lake, a forest, a palace and a public house all hang here, tied off on cleats.

create the Pipe Loft aka loft
  a room

  Three great organ pipes stand in a pipe chest under the roof: a treble, a tenor and a bass. Each has a brass collar round its throat, to RAISE or to LOWER its note, and a button that will SOUND it. The way out is west.

## A pipe stands at one of four notes. The steps are written from the far end
## inwards, so that one tap moves the collar once.

define trait tunable
  tunable states, reversible: low, flat, in-tune, sharp

  on the player sounding
    phrase pipe-alone when not fork-rings
    phrase pipe-flat with pipe = it when fork-rings and (it is low or it is flat)
    phrase pipe-true with pipe = it when fork-rings and it is in-tune
    phrase pipe-sharp with pipe = it when fork-rings and it is sharp

  on the player raising while it is sharp
    refuse collar-at-top

  on the player raising while it is not sharp
    change it to sharp when it is in-tune
    change it to in-tune when it is flat
    change it to flat when it is low
    award pipes-in-tune when pipes-true
    phrase pipe-raised with pipe = it

  on the player lowering while it is low
    refuse collar-at-bottom

  on the player lowering while it is not low
    change it to low when it is flat
    change it to flat when it is in-tune
    change it to in-tune when it is sharp
    award pipes-in-tune when pipes-true
    phrase pipe-lowered with pipe = it

define condition untuned-pipe: it is a tunable and it is not in-tune

define condition pipes-true: the treble pipe is in-tune and the tenor pipe is in-tune and the bass pipe is in-tune

define condition fork-rings: (the tuning fork is here or the player has the tuning fork) and ring has started and not ring has expired

define action sounding
  grammar
    sound or blow or play or test the target
  the target must be reachable
  default responses
    no answer:
      phrase makes-no-note

create a pipe chest aka chest, collars, collar, buttons, button, pipes, organ
  a thing, singular, scenery
  in the Pipe Loft

  A long box of pine that feeds wind to the pipes. A card is pinned to it: A FORK FOR THE EAR, A COLLAR FOR THE NOTE. NEVER TRUST A PIPE BY ITSELF.

create a treble pipe aka treble
  a thing, singular, scenery, tunable
  in the Pipe Loft

  The smallest of the three, as tall as you are.

create a tenor pipe aka tenor
  a thing, singular, scenery, tunable
  in the Pipe Loft

  A pipe of dull tin with a dent near the foot.

create a bass pipe aka bass
  a thing, singular, scenery, tunable
  in the Pipe Loft

  You could post a cat down it.

define sound fork-note
  heard: The tuning fork sings one thin, steady note.

define timer ring
  singing
  fading
  dying

create a tuning fork aka fork
  a thing, singular, needed-tonight

  Two steel prongs on a stem, stamped with a tiny heron. STRIKE it and it will give you the true note for a little while.

  on the player attacking while not the player has the tuning fork
    refuse fork-not-in-hand

  on the player attacking while the player has the tuning fork
    restart ring
    play sound fork-note
    phrase fork-struck

## The workshop and the drum

create the Workshop
  a room
  south to the Drum Room through the narrow door

  A bench runs the whole length of the room, under a rack of spare hands. A narrow door is to the south, and the wings are east.

create a bench aka rack, hands, spare hands
  a thing, singular, scenery
  in the Workshop

  Hands, hands, hands: left ones, all of them. A card on the bench says TROMBONIST, LARGE COG. HARPIST, MIDDLE. VIOLINIST, SMALL.

create a narrow door aka planks
  a door, singular, openable, lockable with the iron key, starts locked

  Planks painted blue. A card on it says DRUM ROOM. TIBBET HAS THE KEY.

create an iron key
  a thing, singular, needed-tonight

  A plain iron key with a paper tag: DRUM ROOM.

create the Drum Room
  a room

  The room is hardly bigger than the tune drum it was built for. The drum lies on its trunnions like a barrel in a cellar. There is a pin tray on the shelf beside it, and a card on the wall. The narrow door is to the north.

create a wall card aka card
  a thing, singular, scenery, readable with text "BRASS pin sounds DOH. COPPER pin sounds ME. STEEL pin sounds SOH. SILVER pin sounds HIGH DOH. Put the pins IN the drum in the order of the song, first note first. Then TURN the drum."
  in the Drum Room

  A card in Herr Zoller's upright hand. It wants reading.

define counter filled
define counter right

define trait pin

define condition drum-pin: it is a pin

create a tune drum aka drum, holes
  a container, singular, scenery
  in the Drum Room
  holds 4
  states: blank, pinned
  score drum-pinned worth 10

  A wooden drum as long as a coffin, bristling with pins. The song is all there but for its opening: four holes in a row, waiting for four pins.

  phrase detail while filled is 1:
    One pin is in.
  phrase detail while filled is 2:
    Two pins are in.
  phrase detail while filled is 3:
    Three pins are in.
  phrase detail while filled is 4:
    All four holes are filled.

  on the player turning while filled is less than 4
    refuse drum-wants-pins

  on the player turning while not filled is less than 4
    phrase drum-true when right is 4
    phrase drum-false when right is less than 4
    change the tune drum to pinned when right is 4
    award drum-pinned when right is 4
    each drum-pin
      move the match to the pin tray when the tune drum is blank
    set filled to 0 when the tune drum is blank
    set right to 0 when the tune drum is blank

create a pin tray aka tray
  a container, singular, scenery
  in the Drum Room

  A shallow tray lined with green felt.

create a brass pin
  a thing, singular, pin
  in the pin tray

  A brass pin as long as your finger.

  after the player inserting the tune drum
    move the brass pin offstage
    raise filled by 1
    raise right by 1 when filled is 3
    phrase taps-doh

create a copper pin
  a thing, singular, pin
  in the pin tray

  A copper pin as long as your finger.

  after the player inserting the tune drum
    move the copper pin offstage
    raise filled by 1
    raise right by 1 when filled is 2
    phrase taps-me

create a steel pin
  a thing, singular, pin
  in the pin tray

  A steel pin as long as your finger.

  after the player inserting the tune drum
    move the steel pin offstage
    raise filled by 1
    raise right by 1 when filled is 1
    phrase taps-soh

create a silver pin
  a thing, singular, pin
  in the pin tray

  A silver pin as long as your finger.

  after the player inserting the tune drum
    move the silver pin offstage
    raise filled by 1
    raise right by 1 when filled is 4
    phrase taps-high-doh

## The front of the house

define counter tickets starts 20 between 0 and 90

create the Stalls
  a room
  east to the Foyer

  Red seats in rows, a sloping floor, a smell of oranges and wet coats. The stage is west and the foyer is east.

  phrase detail while tickets is less than 50:
    A few early arrivals are eating out of paper bags.
  phrase detail while tickets is at least 50 and tickets is less than 90:
    Half the seats are taken, and people are waving to each other across the rows.
  phrase detail while tickets is at least 90:
    There is not a seat left. The noise is like the sea.

create some red seats aka seats, rows, people, audience, arrivals
  a thing, plural, scenery
  in the Stalls

  They creak, and have been sold twice over on a good night.

create the Foyer
  a room
  north to the Box Office
  east to the Front Steps
  up to the Grand Staircase

  Marble, or paint that says it is marble. A glass case stands where nobody can miss it. The Box Office is north, the street is east, the stalls are west, and the staircase sweeps up.

  after Miss Lark entering
    phrase lark-arrives when Miss Lark is here

create a glass case aka case, display
  a container, singular, scenery, transparent, openable, starts closed
  in the Foyer

  A tall glass case with a brass lock. A card on top reads: A MARVEL OF THE AGE! ONE THING, AND ONE ONLY, FROM THE WORKSHOPS OF HERR ZOLLER.

  on the player opening
    refuse case-locked

create a marble aka paint, columns
  a thing, singular, scenery
  in the Foyer

  It is paint.

create the Box Office
  a room

  A brass grille, a cash drawer, and the seating plan of the house. The foyer is south.

  after Miss Lark entering
    phrase lark-arrives when Miss Lark is here

create a seating plan aka plan
  a thing, singular, scenery
  in the Box Office

  Every seat sold has a cross through it in Miss Lark's green pencil.

  phrase detail while tickets is less than 90:
    There are still some without.
  phrase detail while tickets is at least 90:
    There is not one without.

create a brass grille aka grille, cash drawer, drawer
  a thing, singular, scenery
  in the Box Office

  Polished by a great many sixpences going under it.

create the Front Steps aka steps, street
  a room

  Broad steps under a blazing gas sign: LARKSPUR. Cabs draw up and people climb down. The foyer is back to the west.

  after Miss Lark entering
    phrase lark-arrives when Miss Lark is here

create a gas sign aka sign, cabs
  a thing, singular, scenery
  in the Front Steps

  The second R flickers. The cabs go on coming all the same.

create the Grand Staircase aka staircase, stairs
  a room
  up to the Circle Landing

  Red carpet and brass rods. A plaster nymph holds up a lamp at the turn. The landing is up, and the foyer is down.

create a plaster nymph aka nymph, carpet
  a thing, singular, scenery
  in the Grand Staircase

  She has been given a moustache in pencil, and somebody has nearly rubbed it out.

create the Circle Landing aka landing
  a room
  south to the Royal Box
  up to the Gods

  A curved corridor with a velvet rope along it. The Royal Box is south, and a bare wooden stair climbs to the gods. The staircase goes down.

create a velvet rope aka rope
  a thing, singular, scenery
  in the Circle Landing

  It keeps nobody out of anything.

create the Royal Box
  a room

  Gilt chairs and a view straight down into the pit. No royalty has ever sat here, but the box is dusted every Friday. The landing is north.

create some gilt chairs aka chairs, chair
  a thing, plural, scenery
  in the Royal Box

  Four chairs, and dust sheets for six.

create a clockwork nightingale aka nightingale, bird
  a thing, singular
  in the Royal Box

  A bird of blue enamel on a silver twig, with a maker's plate that says ZOLLER. Its beak opens when you tilt it. It was made to be stared at.

  on the player giving while Miss Lark is not here
    refuse keep-hold

create the Gods aka gallery, balcony
  a room

  Plain benches under the roof, steep as a ladder. From here the whole house is a red bowl, and the pit is a row of tin heads. The stair goes down.

create some benches
  a thing, plural of bench, scenery
  in the Gods

  Somebody has carved a heart, and somebody else has corrected the spelling.

## Under the stage

create the Cellar Stairs
  a room
  down to the Under-Stage

  Stone steps, damp at the edges. The passage is up, and there is a glimmer of light below.

create a damp aka stone, stone steps
  a thing, singular, scenery
  in the Cellar Stairs

  Green at the edges, and cold.

create the Under-Stage aka understage
  a room
  north to the Spring Room
  west to the Boiler Cellar

  You can stand up here if you mind the beams. The boards of the stage are your ceiling. The spring room is north, the boiler is west, and the stairs go up.

create some beams aka beam, boards, trap
  a thing, plural, scenery
  in the Under-Stage

  Every beam has a notch in it at the height of a forehead, and under each notch somebody has written a date.

create the Boiler Cellar
  a room

  The boiler that warms the house grumbles behind its door. Coal is heaped to the ceiling. The way out is east.

create a boiler aka coal, boiler door
  a thing, singular, scenery
  in the Boiler Cellar

  A plate on it says 1871. Below the plate it says DO NOT WAKE.

create the Spring Room
  a room

  The mainspring of the whole orchestra fills this room: forty yards of blue steel, coiled in an iron cage. A square peg sticks out of its hub, and beside it there is a starting lever. The way out is south.

define trait windable
  on the player winding while preparing
    refuse spring-is-tight

  on the player winding while the story is overture
    refuse ratchet-is-loud

  on the player winding while not the player has the winding key
    refuse wants-the-key

  on the player winding while the player has the winding key
    raise windings by 1
    phrase wind-one when windings is 1
    phrase wind-two when windings is 2
    phrase wind-three when windings is at least 3

define counter windings

define condition spring-tight: windings is at least 3

define action winding
  grammar
    wind or rewind the target with the tool
    wind or rewind the target
  the tool is an instrument
  the target must be reachable
  default responses
    no answer:
      phrase cannot-wind

create a mainspring aka spring, coil, peg, hub, cage, ratchet
  a thing, singular, scenery, windable
  in the Spring Room

  Blue steel, thick as a belt. The peg at the hub is square and wants a key. A ratchet as big as a dinner plate holds what has been wound.

create a starting lever aka lever, knob, plate
  a thing, singular, scenery
  in the Spring Room

  A lever with a red knob. PULL TO BEGIN, says the plate. The paint on the wall behind it adds: ONCE BEGUN, WIND AGAIN IN THE APPLAUSE.

  on the player pulling while the story is not preparing
    refuse already-begun

  on the player pulling while the test crank is not running
    refuse line-not-ready

  on the player pulling while the tune drum is not pinned
    refuse drum-not-ready

  on the player pulling while any untuned-pipe
    refuse pipes-not-ready

  on the player pulling while not the player has the winding key
    refuse key-not-ready

  on the player pulling while the player has the winding key
    phrase lever-goes-over

create a winding key
  a thing, singular, needed-tonight

  A steel key with a cross-handle, as long as your forearm.

## The performance

define music larkspur-waltz from "audio/larkspur-waltz.ogg"

define timer waltz
  first-strain
    Twelve players strike up together. The waltz goes through the whole building, and it is exactly right.
  second-strain
    Madame Orsini's voice goes up over the strings. There is not a cough from the house.
  last-chord
    The tune climbs to its last chord and holds it.

define timer clapping
  roaring
    The applause goes on. Boots drum on the gallery floor.
  calling
    They are calling for Zoller. They are calling for Orsini. They are still clapping.
  slackening
    The clapping is beginning to thin.

define machine performance
  role lever is the starting lever
  starts waiting

  state waiting
    when pulling the lever: playing

  state playing
    on enter
      change the story to overture
      play music larkspur-waltz
      restart waltz
    when waltz has expired: clapped

  state clapped
    on enter
      change the story to applause
      stop music
      set windings to 0
      restart clapping
      phrase applause-breaks when the player is in the Spring Room
      phrase applause-far-off when the player is not in the Spring Room
    when spring-tight: encored
    when clapping has expired: curtained

  state curtained
    on enter
      change the story to preparing
      phrase curtain-comes-in
    when pulling the lever: playing

  state encored, terminal
    on enter
      change the story to encore
      award spring-rewound
      play music larkspur-waltz
      win the-larkspur-plays

define sequence the calls
  at turn 40
    phrase call-the-half when preparing
  30 turns later
    phrase call-the-quarter when preparing
  30 turns later
    phrase call-beginners when preparing

## What you bring

create a letter
  a thing, singular, readable with text "To the instrument repairer in Tanner Street. Come at once and bring your tools. Admit the bearer everywhere, Tibbet. Find Herr Zoller in the pit. A. Lark."

  A sheet of violet paper with a lark at the top. It is worth reading.

  on the player giving while Mr Tibbet is not here
    refuse keep-hold

create Ness Cordery aka me
  a person
  playable
  starts in the Stage Door Alley
  carries the letter
  carries the tool roll
  carries the screwdriver

  You have ink on one cuff and oil on the other.

create a tool roll aka roll, tools, files, picks, hammers, canvas roll
  a thing, singular

  A canvas roll of files, picks and small hammers. Your screwdriver is the only thing in it that is ever any use, so you keep it in your hand.

## The company

create Mr Tibbet aka tibbet, doorkeeper, keeper
  a person
  pronouns he
  in the Doorkeeper's Lodge
  mood calm
  carries the iron key

  An old man in a muffler, with a pencil behind each ear. He does everything once, slowly, and correctly.

  on the player showing the letter while the player has the iron key
    refuse tibbet-knows-you

  on the player showing the letter while not the player has the iron key
    move the iron key to the player
    phrase tibbet-reads

  on the player giving the letter while the player has the iron key
    refuse tibbet-knows-you

  after the player giving the letter
    move the letter to the player
    move the iron key to the player
    phrase tibbet-reads

  on the player asking Mr Tibbet for the iron key
    refuse tibbet-wants-writing

define greetings for Mr Tibbet
  first time: phrase tibbet-hello
  on return: phrase tibbet-again

define topics for Mr Tibbet
  about "the key", "the iron key", "the drum room", "the drum": phrase tibbet-key
  about "the letter": phrase tibbet-key
  about "miss lark", "lark": phrase tibbet-lark
  about "herr zoller", "zoller": phrase tibbet-zoller
  about "jem": phrase tibbet-jem
  about "madame orsini", "orsini": phrase tibbet-orsini
  about "the players", "the orchestra", "tonight", "the show": phrase tibbet-players
  about "the arm", "the conductor" while arm-traded:
    refuse tibbet-arm-out
  about "the arm", "the conductor" while not arm-traded:
    phrase tibbet-arm

create Herr Zoller aka zoller, builder
  a person
  pronouns he
  in the Orchestra Pit
  mood resigned
  states: despairing, hopeful, glad
  carries the winding key

  A small man in a leather apron, with white eyebrows and burnt fingertips.

  phrase detail while Herr Zoller is despairing:
    He sits on an upturned crate with his head in his hands.
  phrase detail while Herr Zoller is hopeful:
    He has got up off his crate, and is walking along the row with an oil can.
  phrase detail while Herr Zoller is glad:
    He is conducting, very slightly, with one finger.

  on every turn while mended is at least 3 and Herr Zoller is despairing
    change Herr Zoller to hopeful
    phrase zoller-rises when Herr Zoller is here

  on every turn while twelve-go and Herr Zoller is not glad
    change Herr Zoller to glad

  on every turn while Herr Zoller is here and one chance in 4
    phrase zoller-mutters when Herr Zoller is despairing
    phrase zoller-murmurs when Herr Zoller is hopeful
    phrase zoller-hums when Herr Zoller is glad

  goal hand-over-the-key, high
    active when twelve-go
    seek the player

  on every turn while twelve-go and Herr Zoller has the winding key and Herr Zoller is here
    move the winding key to the player
    phrase zoller-key

create a crate aka oil can, apron
  a thing, singular, scenery
  in the Orchestra Pit

  It once held Seville oranges.

define greetings for Herr Zoller
  first time:
    phrase zoller-hello when not twelve-go
    phrase zoller-players-glad when twelve-go
  on return: phrase zoller-again

define conversation lotte for Herr Zoller
  about "the conductor", "lotte", "his sister", "the waltz", "the tune"
  beat: phrase lotte-one
  beat: phrase lotte-two
  beat: phrase lotte-three
  conclusion:
    phrase lotte-four when the conductor is not coupled
    phrase lotte-four-whole when the conductor is coupled

define topics for Herr Zoller
  about "the players", "the orchestra", "the automata", "the machines", "the line":
    phrase zoller-players-low when Herr Zoller is despairing
    phrase zoller-players-up when Herr Zoller is hopeful
    phrase zoller-players-glad when Herr Zoller is glad
  about "the harpist": phrase zoller-harpist
  about "the conductor", "lotte", "his sister", "the waltz", "the tune": phrase lotte-after
  about "the cogs", "the cog", "the trombonist", "the violinist" while Jem is honest:
    refuse zoller-cogs-back
  about "the cogs", "the cog", "the trombonist", "the violinist" while Jem is not honest:
    phrase zoller-cogs
  about "the flautist", "the cellist", "the coupling", "the couplings": phrase zoller-couplings
  about "the arm", "his arm", "the glass case" while arm-traded:
    refuse zoller-arm-out
  about "the arm", "his arm", "the glass case" while not arm-traded:
    phrase zoller-arm
  about "the drum", "the pins", "the drum room" while the tune drum is pinned:
    refuse zoller-drum-done
  about "the drum", "the pins", "the drum room" while the tune drum is not pinned:
    phrase zoller-drum
  about "the pipes", "the organ" while pipes-true:
    refuse zoller-pipes-done
  about "the pipes", "the organ" while not pipes-true:
    phrase zoller-pipes
  about "the spring", "the key", "the winding key", "the applause", "the lever": phrase zoller-spring
  about "miss lark", "lark": phrase zoller-lark
  about "jem": phrase zoller-jem
  about "madame orsini", "orsini": phrase zoller-orsini
  about "mr tibbet", "tibbet": phrase zoller-tibbet
  about "the nightingale": phrase zoller-nightingale

define action flattering
  grammar
    flatter or praise or compliment or admire or beg the person
    appeal to the person
    plead with the person
  the person must be reachable
  default responses
    no answer:
      phrase nobody-to-flatter

define action demanding
  grammar
    demand the item from the person
    demand the item
  the person must be reachable
  default responses
    no answer:
      phrase demand-nothing

define action apologising
  grammar
    apologise or apologize to the person
    say sorry to the person
  the person must be reachable
  default responses
    no answer:
      phrase nobody-to-flatter

define action threatening
  grammar
    threaten or scold or shout at the person
    threaten or scold the person
  the person must be reachable
  default responses
    no answer:
      phrase nobody-to-threaten

define trait vain-about-the-hall
  on the player flattering
    change Miss Lark to softened
    phrase lark-softens

  on the player apologising
    change Miss Lark to brisk
    phrase lark-forgives

## Things the evening depends on. The player keeps hold of them.

define trait needed-tonight
  on the player giving
    refuse keep-hold

define trait showpiece
  on the player demanding while the player has the conductor's arm
    refuse have-the-arm

  on the player demanding while Miss Lark is not here
    refuse demand-nothing

  on the player demanding while Miss Lark is here
    change Miss Lark to offended
    phrase lark-digs-in

create Miss Lark aka lark, impresario
  a person, cunning, very vain, vain-about-the-hall
  pronouns she
  in the Foyer
  mood content
  temperament desire over honor
  honor before anyone
  states, reversible: brisk, offended, softened

  A tall woman in a purple bustle, with a roll of tickets on her wrist and a small brass key on a chain round her neck.

  influence patter, passive, room
    phrase lark-patter on witnessed

  on every turn while Miss Lark is not here and one chance in 2
    select cycling
      Miss Lark goes east
    or
      Miss Lark goes west
    or
      Miss Lark goes north
    or
      Miss Lark goes south

  on every turn while tickets is less than 90 and (Miss Lark is in the Front Steps or Miss Lark is in the Box Office)
    raise tickets by 2
    phrase lark-sells when Miss Lark is here

  on the player giving the clockwork nightingale while Miss Lark is offended
    refuse lark-still-cross

  after the player giving the clockwork nightingale
    change the glass case to open
    move the clockwork nightingale to the glass case
    change the glass case to closed
    move the conductor's arm to the player
    phrase lark-swaps

  on the player showing the clockwork nightingale
    refuse lark-eyes-the-bird

  on the player asking Miss Lark for the conductor's arm while Miss Lark is offended
    refuse lark-still-cross

  on the player asking Miss Lark for the conductor's arm while Miss Lark is brisk
    refuse lark-busy

  on the player asking Miss Lark for the conductor's arm while Miss Lark is not brisk
    refuse lark-names-it

  on the player saying sorry
    change Miss Lark to brisk
    phrase lark-forgives

define condition arm-traded: the clockwork nightingale is in the glass case

define greetings for Miss Lark
  first time: phrase lark-hello
  on return: phrase lark-again

define topics for Miss Lark
  about "the arm", "his arm", "the glass case", "the conductor", "the case" while arm-traded:
    refuse lark-has-traded
  about "the arm", "his arm", "the glass case", "the conductor", "the case" while not arm-traded:
    phrase lark-still-cross when Miss Lark is offended
    phrase lark-busy when Miss Lark is brisk
    phrase lark-names-it when Miss Lark is softened
  about "the tickets", "the house", "tonight", "the show": phrase lark-tickets
  about "herr zoller", "zoller": phrase lark-zoller
  about "jem": phrase lark-jem
  about "madame orsini", "orsini": phrase lark-orsini
  about "mr tibbet", "tibbet": phrase lark-tibbet
  about "the players", "the orchestra": phrase lark-players
  about "the nightingale" while arm-traded:
    refuse lark-has-traded
  about "the nightingale" while not arm-traded:
    phrase lark-names-it

define trait easily-frightened
  on the player threatening while Jem is honest
    refuse jem-hurt

  on the player threatening while Jem is not honest
    change Jem to sulking
    restart Jem's sulk
    phrase jem-clams-up

  on the player apologising
    change Jem to hiding when Jem is sulking
    phrase jem-forgives

create Jem aka boy, call boy
  a person, easily-frightened
  pronouns he
  in the Green Room
  mood nervous
  states, reversible: hiding, sulking, honest
  knows the-cogs, witnessed, certain
  burdened by the-cogs
  counter weight
  score cogs-back worth 10
  carries the large cog
  carries the middle cog
  carries the small cog

  The call boy: twelve years old, with a cap too big for him and a jacket pocket that clinks.

  on the player giving the spinning top while Jem is honest
    refuse jem-keep-it

  after the player giving the spinning top
    move the large cog to the player
    move the middle cog to the player
    move the small cog to the player
    change Jem to honest
    award cogs-back
    phrase jem-swaps

  on the player showing the spinning top
    refuse jem-wants-top

  on the player attacking
    refuse not-the-boy

  on every turn while Jem is not here and one chance in 2
    select cycling
      Jem goes east
    or
      Jem goes north
    or
      Jem goes south
    or
      Jem goes west

  on every turn while Jem is here and Jem is hiding and Jem's weight is at least 3
    move the large cog to the player
    move the middle cog to the player
    move the small cog to the player
    change Jem to honest
    award cogs-back
    phrase jem-owns-up

  when sulk expires
    change Jem to hiding when Jem is sulking

define timer sulk for Jem
  scowling
  kicking-the-wall
  sniffing

define greetings for Jem
  first time: phrase jem-hello
  on return: phrase jem-again

define condition jem-untroubled: Jem's weight is 0

define topics for Jem
  about "the cogs", "the cog", "his pocket", "the pocket" while Jem is sulking:
    refuse jem-sulks
  about "the cogs", "the cog", "his pocket", "the pocket" while Jem is honest:
    refuse jem-all-given
  about "the cogs", "the cog", "his pocket", "the pocket" while Jem is not honest:
    phrase jem-denies when jem-untroubled
    phrase jem-wavers when not jem-untroubled
    raise Jem's weight by 1
  about "the players", "the orchestra", "the harpist", "the trombonist", "the violinist", "the conductor" while Jem is sulking:
    refuse jem-sulks
  about "the players", "the orchestra", "the harpist", "the trombonist", "the violinist", "the conductor" while Jem is not sulking:
    phrase jem-loves-them when Jem is hiding
    phrase jem-players-after when Jem is honest
    raise Jem's weight by 1
  about "herr zoller", "zoller" while Jem is sulking:
    refuse jem-sulks
  about "herr zoller", "zoller" while Jem is not sulking:
    phrase jem-zoller
    raise Jem's weight by 1
  about "a swap", "a trade", "a bargain", "the top", "the spinning top" while Jem is sulking:
    refuse jem-sulks
  about "a swap", "a trade", "a bargain", "the top", "the spinning top" while Jem is honest:
    refuse jem-all-given
  about "a swap", "a trade", "a bargain", "the top", "the spinning top" while Jem is not honest:
    phrase jem-might-swap
    Jem asks jem-bargain
  about "miss lark", "lark": phrase jem-lark
  about "madame orsini", "orsini": phrase jem-orsini
  about "mr tibbet", "tibbet": phrase jem-tibbet

define exchange jem-bargain for Jem
  answer "the top", "the spinning top":
    phrase jem-show-me
  answer "money", "sixpence", "a shilling", "a penny":
    phrase jem-no-money
  answer "nothing", "no":
    phrase jem-nothing
  on silence:
    phrase jem-waits

create Madame Orsini aka orsini, singer, madame
  a person, very stubborn, vain
  pronouns she
  in the Dressing Room
  mood angry
  temperament honor over desire
  never breaks a promise
  carries the tuning fork
  carries the song sheet

  A large, splendid woman in sea-green silk, with a throat like a column and a paper cup of honey and lemon.

  on the player asking Madame Orsini for the tuning fork while the player has the tuning fork
    refuse orsini-lent-it

  on the player asking Madame Orsini for the tuning fork while not the player has the tuning fork
    refuse orsini-what-for

  on the player asking Madame Orsini for the song sheet while any untuned-pipe
    refuse orsini-not-yet

  on the player asking Madame Orsini for the song sheet while no untuned-pipe
    refuse orsini-lent-it

  goal hear-the-pipes, high
    active when pipes-true
    seek the player

  goal take-the-stage, medium
    active when the player has the song sheet
    move to the Stage

  on every turn while pipes-true and Madame Orsini has the song sheet and Madame Orsini is here
    move the song sheet to the player
    phrase orsini-satisfied

create a song sheet aka song, sheet music, sheet
  a thing, singular, needed-tonight, readable with text "THE LARKSPUR WALTZ, by Lotte Zoller. Opening: SOH, ME, DOH, HIGH DOH."

  One sheet, written out by hand in brown ink. The opening is marked with a star.

define greetings for Madame Orsini
  first time: phrase orsini-hello
  on return: phrase orsini-again

define exchange what-for for Madame Orsini
  answer "the pipes", "to tune the pipes", "for the pipes", "the organ", "tuning", "the organ pipes":
    phrase orsini-lends when fork-is-hers
    move the tuning fork to the player
  answer "nothing", "no":
    phrase orsini-hmph

define condition fork-is-hers: Madame Orsini has the tuning fork

define topics for Madame Orsini
  about "the pipes", "the organ", "the organ pipes":
    phrase orsini-lends when fork-is-hers
    phrase orsini-go-tune when not fork-is-hers and not pipes-true
    phrase orsini-pleased when not fork-is-hers and pipes-true
    move the tuning fork to the player when fork-is-hers
  about "the fork", "the tuning fork", "her fork" while the player has the tuning fork:
    refuse orsini-lent-it
  about "the fork", "the tuning fork", "her fork" while not the player has the tuning fork:
    phrase orsini-what-for
    Madame Orsini asks what-for
  about "singing", "tonight", "the show", "the song", "the waltz":
    phrase orsini-refuses when not pipes-true
    phrase orsini-pleased when pipes-true
  about "the piano": phrase orsini-piano
  about "herr zoller", "zoller": phrase orsini-zoller
  about "miss lark", "lark": phrase orsini-lark
  about "jem": phrase orsini-jem
  about "mr tibbet", "tibbet": phrase orsini-tibbet
  about "the players", "the orchestra", "the harpist": phrase orsini-players

define pronouns thon
  subject thon
  object thon
  possessive thons
  possessive-pronoun thons
  reflexive thonself

define phrases en-US
  already-coupled:
    {capitalize the target} is sound already, and turns with the rest.
  nothing-to-couple:
    There is nothing to couple. A part is missing there.
  couples:
    You slide the coupling back along the shaft until it clicks. {capitalize the target} is in the line again.
  cannot-couple:
    That has no coupling.
  does-not-fit:
    There is no place for that there.
  will-not-mesh:
    You try {the part} on the spindle. It will not mesh: the space is the wrong size for it. You take it back.
  cog-meshes:
    {capitalize the part} drops onto the spindle and meshes with a small, satisfied click.
  not-an-arm:
    What the conductor lacks is an arm.
  arm-needs-screws:
    The arm sits in the socket, but it wants screwing down, and you have no screwdriver in your hands.
  arm-fitted:
    Two screws, half a turn each, then home. The arm lifts, hesitates, and settles with the baton at the ready.
  crank-starts:
    You lean on the crank. The drummer's head comes up.
  motion-stops:
    The motion runs along the line as far as {the stopper}. There it stops.
  crank-again:
    You lean on the crank, for the pleasure of it. All twelve go round.
  motion-arrives:
    Sticks, plates, slide, valves, bows: it passes from back to back, all along the row, until it reaches the conductor. He taps his baton twice. All twelve are going.

define phrase zoller-mutters, cycling
  "Eleven years," says Herr Zoller to the cornetist, "and never one wrong note from you."
or
  Herr Zoller pats the cellist's tin knee. "Not your fault, old friend. Not your fault."
or
  Herr Zoller asks the drummer whether he is cold. He appears to listen to the answer.

define phrase zoller-murmurs, cycling
  "Up straight," Herr Zoller tells the hornist. "We may have visitors."
or
  Herr Zoller puts one drop of oil on the violist's elbow, and thanks her for her patience.
or
  "Listen to me," says Herr Zoller to the whole row. "Nobody is to hope yet. But sit up."

define phrase zoller-hums, cycling
  Herr Zoller straightens the conductor's collar and steps back to look.
or
  Herr Zoller hums three bars of a waltz, and nods to the harpist, who waits thons turn.
or
  "Beautiful," says Herr Zoller to nobody made of flesh. "All of you, beautiful."

define phrase lark-sells, cycling
  "Two in the circle, sir, and you'll thank me for them!" Miss Lark tears off tickets without looking.
or
  "Twelve marvels and a nightingale of a soprano!" cries Miss Lark. "Sixpence! It's hardly decent!"
or
  Miss Lark sells a gentleman the seat behind a pillar, and has him grateful for it.

define phrases en-US
  harpist-is-tin:
    The harpist looks past you, hands lifted to the strings. Thon was built to play and not to talk.
  keep-hold:
    You had better keep hold of that. The evening depends on it.
  fit-it-instead:
    A machine takes no loose parts. You will have to FIT the piece TO the player it belongs to.
  drum-wants-pins:
    The drum will not play its opening with holes still empty. It takes four pins.
  drum-true:
    You turn the drum. The comb lifts, and out come four clear notes, soh, me, doh and high doh, and the waltz runs on from them as if it had never been away. Herr Zoller's tune is pinned.
  drum-false:
    You turn the drum. Four notes come out in the order you set them, and it is not the song. The drum gives a cough, and all four pins drop out into the tray.
  taps-soh:
    You tap the pin home. Soh.
  taps-me:
    You tap the pin home. Me.
  taps-doh:
    You tap the pin home. Doh.
  taps-high-doh:
    You tap the pin home. High doh.
  pipe-alone:
    The pipe speaks, long and grave. It might be true or it might not. With no fork ringing beside it, you cannot judge.
  pipe-flat:
    {capitalize the pipe} speaks beside the fork, and the two notes grind together. The pipe is below the fork. It is flat.
  pipe-sharp:
    {capitalize the pipe} speaks beside the fork, and the two notes shiver. The pipe is above the fork. It is sharp.
  pipe-true:
    {capitalize the pipe} speaks beside the fork, and the two notes lie down together and are one. It is true.
  pipe-raised:
    You tap the collar of {the pipe} up by one step.
  pipe-lowered:
    You tap the collar of {the pipe} down by one step.
  collar-at-top:
    The collar is as high as it goes.
  collar-at-bottom:
    The collar is as low as it goes.
  makes-no-note:
    You get no note out of that.
  fork-not-in-hand:
    You would need to have the fork in your hand.
  fork-struck:
    You knock the fork on your knee and hold it up. It will ring for three turns or so.
  case-locked:
    It is locked, and the key is on a chain round Miss Lark's neck.
  spring-is-tight:
    The mainspring is wound as tight as it will go. It is after the first number that it will want you.
  ratchet-is-loud:
    One tooth of the ratchet goes over with a crack like a pistol. You stop dead. The whole house would hear that through the music. It will have to wait for the applause.
  wants-the-key:
    The peg is square, and your fingers are not. It wants the winding key.
  wind-one:
    You throw your weight on the key. The ratchet cracks and cracks, and nobody hears it for the clapping. One turn.
  wind-two:
    Round again. The coil draws in. Two turns.
  wind-three:
    Once more, with your boot against the cage. Three turns, and the spring is hard and full.
  cannot-wind:
    That does not wind. The mainspring does.
  already-begun:
    It is over already. The performance has begun.
  line-not-ready:
    You take hold of the knob, and think better of it. The line of players has not gone round from end to end. Try the crank in the pit first.
  drum-not-ready:
    You take hold of the knob, and think better of it. The drum has no opening to its tune yet.
  pipes-not-ready:
    You take hold of the knob, and think better of it. With the organ pipes out of tune, Madame Orsini would stop the show herself.
  key-not-ready:
    You take hold of the knob, and think better of it. The spring runs for one number only, and you have not got the winding key to rewind it.
  lever-goes-over:
    You pull the lever over. The cage shudders, the great spring takes up the load, and somewhere above you the curtain rises to a hush.
  applause-breaks:
    The chord ends. Then the applause breaks over the house like a load of coal, and the spring beside you goes slack. Wind it, while they are still clapping!
  applause-far-off:
    The chord ends. Then the applause breaks over the house like a load of coal. Down in the spring room the mainspring has gone slack, and it wants winding while they are still clapping!
  curtain-comes-in:
    The applause dies away. The first bar of the encore starts, sags, and stops. You hear Miss Lark's voice: "Ladies and gentlemen, they are only human!" The house roars. The curtain comes down, stage hands heave the spring tight again, and you have another chance. The lever is back where it began.
  the-larkspur-plays:
    The clapping is still going when the encore starts, all twelve players together, with the whole length of the spring behind them. Madame Orsini takes the top note and is not, by any measurement, out of tune. In the pit, Herr Zoller is introducing the harpist to the front row.{br}{br}Miss Lark finds you in the spring room. She does not say thank you. She gives you a ticket for tomorrow, in the front row, and does not charge you for it.
  call-the-half:
    A boy's voice goes along the passages: "Half an hour, please! Half an hour!"
  call-the-quarter:
    A boy's voice goes along the passages: "Quarter of an hour, please!"
  call-beginners:
    A boy's voice goes along the passages: "Beginners, please!" Then, after a moment: "When you're ready, like. She says she can hold them."

  tibbet-hello:
    "Evening," says Mr Tibbet. "You'll be the repairer. I expect. I couldn't say so till I'd seen it in writing."
  tibbet-again:
    "Evening again," says Mr Tibbet.
  tibbet-key:
    "Drum Room key. Last one on the board." He does not reach for it. "I give that to them as can show me a letter from Miss Lark, and to nobody else."
  tibbet-wants-writing:
    "I daresay," says Mr Tibbet. "Anybody could say so. Have you anything in writing you could show me?"
  tibbet-reads:
    Mr Tibbet reads the letter from the top to the bottom, and then the back, which is blank. He hands it back to you, unhooks an iron key and puts it in your palm. "Drum Room. Through Herr Zoller's workshop. Mind the paint."
  tibbet-knows-you:
    "I've read it," says Mr Tibbet. "You've got the key."
  tibbet-lark:
    "Miss Lark could sell a ticket to a lamp-post. You want to speak nicely to her. She'll do anything for a kind word about the hall, and nothing at all for an order."
  tibbet-zoller:
    "Down in the pit. He's not left it since Sunday. Go across the stage and down."
  tibbet-jem:
    "Good lad. Always up and down between the Green Room and the wings. Clinks a bit, lately." He thinks. "He's never been given a toy in his life, that I know of."
  tibbet-orsini:
    "The door with the star. She'll not sing with anything out of tune, and it's no use asking her."
  tibbet-players:
    "Eleven years I've listened to them through that wall. You get fond."
  tibbet-arm:
    "The conductor's arm? It's in the foyer, in the glass case, bringing them in. Miss Lark's idea."

  zoller-hello:
    "They do not go," says Herr Zoller, without looking up. "You turn the crank and they do not go. I have told them it is not their fault."
  zoller-again:
    "Yes, yes," says Herr Zoller. "Ask me. The players, the cogs, the drum, the pipes, the spring. Ask."
  zoller-rises:
    Herr Zoller has lifted his head. He gets up off the crate, finds his oil can, and looks along the row as if it had just been introduced to him.
  zoller-key:
    "Twelve," says Herr Zoller. "I counted twelve." He puts a long steel key into your hands. "So now this is yours. Pull the lever in the spring room, under the stage, when the drum and the pipes are right as well. Then in the applause you wind. Three turns!"
  zoller-players-low:
    "Each one drives the next, you see? So if one stops, he stops all his friends. Three of them have been robbed, two have slipped, and my conductor has no arm. Turn the crank. It will show you the first who fails."
  zoller-players-up:
    "They are beginning to feel it. Look at the drummer. He always knows first."
  zoller-players-glad:
    "All twelve! You saw? You saw them?"
  zoller-harpist:
    "Ah. The harpist. I never decided, a man or a woman, and it seemed rude to guess. Then I read in an American newspaper of a new word, thon. That one. So I say: thon plays, I oil thons wrist, the harp is thons. Thon has never complained of it."
  zoller-cogs:
    "Three cogs are gone. The large one is the trombonist's, the middle one the harpist's, the small one the violinist's. I went for soup. When I came back there was nobody here but the boy, looking at the ceiling."
  zoller-couplings:
    "The flautist, the cellist: only slipped. It is the damp. Couple them again, it is one click."
  zoller-arm:
    "In her glass case, with a card! I asked for it. She said an empty case sells no tickets. So. Something else would have to stand there. My nightingale, maybe. I gave it to the hall for the Royal Box, and nobody has looked at it since."
  zoller-drum:
    "The drum is the memory. Four pins have come out, the first four, and I cannot put them back. My hands shake. Tibbet has the key to the room. Madame Orsini has the song on paper, if she will part with it."
  zoller-pipes:
    "Up in the loft, over the flies. The heat has moved them. You need a fork, and there is one fork in this house, and she sleeps with it under her pillow."
  zoller-spring:
    "One winding is one number, no more. It must be wound again in the applause, three turns, while they make a noise, because the ratchet is as loud as a cart. I give the key when all twelve go round. Before that, a wound spring and a gap in the line is how one loses a thumb."
  zoller-lark:
    "She sold the front row before I had said yes."
  zoller-jem:
    "He brings me tea. He sits there on the step and he watches them, and he does not know I see."
  zoller-orsini:
    "She sang with them the first night. She bowed to the violinist afterwards. I would forgive that woman anything."
  zoller-tibbet:
    "Tibbet has never once lost a key. It is a kind of genius."
  zoller-nightingale:
    "A pretty thing. It was practice, for the flautist."
  lotte-one:
    "The conductor? I gave him my father's eyebrows," says Herr Zoller. "But the way he waits before the first beat, that is not my father. That is my sister Lotte."
  lotte-two:
    "Lotte would sit at the piano with her hands up," says Herr Zoller, "and not play, and not play, until you could not bear it. Then she played."
  lotte-three:
    "The waltz is hers. She wrote it in the winter she was ill, to have something to be getting on with. She never heard it with more than two hands."
  lotte-four:
    "So I made her twenty-four hands," says Herr Zoller. He wipes his eyebrows. "Twenty-three, today."

  lotte-four-whole:
    "So I made her twenty-four hands," says Herr Zoller. He wipes his eyebrows. "And tonight she has them all again."
  lotte-after:
    "I have told you about Lotte," says Herr Zoller. "It did me good. Now we give her back her waltz."

  nobody-to-flatter:
    That would be wasted there.
  demand-nothing:
    There is nobody here to demand that from.
  have-the-arm:
    You have it already.
  nobody-to-threaten:
    That would frighten nobody.

  lark-patter:
    Miss Lark's patter fills the room like scent. You find that your hand has gone to your purse.
  lark-hello:
    "The repairer! At last. You see how it is. I have sold the house, and now I need an orchestra. Herr Zoller is in the pit."
  lark-arrives:
    Miss Lark sweeps in with her roll of tickets.
  lark-again:
    "Is it mended?" says Miss Lark. "Tell me while I sell."
  lark-digs-in:
    The smile stays where it is, and everything behind it leaves. "One does not demand, in my foyer, in front of my public," says Miss Lark. "The arm stays."
  lark-still-cross:
    "I am still waiting," says Miss Lark, "to be spoken to pleasantly." An apology might do it, or a compliment.
  lark-forgives:
    "Well," says Miss Lark. "I dare say you've had a trying day." She is brisk again.
  lark-softens:
    You tell her that there is not a hall like it between here and London, and you find that you mean it. Miss Lark goes slightly pink. "You have an eye," she says. "Ask me what you came to ask me."
  lark-busy:
    "The arm? The arm is worth forty seats a night to me," says Miss Lark, and tears off two tickets. "I'm a busy woman. Say something agreeable, or buy a stall."
  lark-names-it:
    "I'd let it go," says Miss Lark, low, so that her customers will not hear. "But I can't have an empty case. Bring me something else to stare at. Something of Zoller's, with a bit of glitter to it."
  lark-eyes-the-bird:
    "Now that," says Miss Lark, "would look very well in my case. Is it a gift?"
  lark-swaps:
    Miss Lark has the key off its chain before you have finished holding the bird out. The nightingale goes in, the arm comes out, and the case is locked again. A small crowd has already formed. "There," she says. "Take the poor man his arm."
  lark-has-traded:
    "You have your arm and I have my bird," says Miss Lark. "They are three deep round it."
  tibbet-arm-out:
    "I hear she's swapped it for a bird," says Mr Tibbet. "Well I never."
  zoller-arm-out:
    "You have got it out of her?" says Herr Zoller. "She has sold tickets to bishops, and you have got it out of her."
  zoller-cogs-back:
    "He gave them back," says Herr Zoller. "Good. Then we say no more about it. The large one is the trombonist's, the middle one the harpist's, the small one the violinist's."
  zoller-drum-done:
    "I heard it through the wall," says Herr Zoller. "Soh, me, doh, high doh. The drum remembers."
  zoller-pipes-done:
    "They are true again. I felt it in my teeth."
  lark-tickets:
    "Sold, selling, and about to be sold. There will be a curtain tonight if I have to hold it up myself."
  lark-zoller:
    "A genius. I have told him so. It doesn't seem to help."
  lark-jem:
    "Quick on his feet, and I don't ask what's in his pockets."
  lark-orsini:
    "She told me she won't sing if the pipes are a hair out. I said nobody would notice. I shan't say that again."
  lark-tibbet:
    "He asked to see MY letter, once. I pay his wages!"
  lark-players:
    "Twelve artistes who never ask for a rise. Do mend them."

  jem-hello:
    "Can't stop," says Jem, and stops. Something clinks. "I'm the call boy. You're here about the players, ain't you?" He puts a hand over his pocket.
  jem-arrives:
    Jem comes clinking in, and stops when he sees you.
  jem-again:
    "Wotcher," says Jem. He clinks.
  jem-denies:
    "What cogs?" says Jem, much too quickly. "It's only... it's bits. I'd swap 'em, maybe, if I had something as good."
  jem-wavers:
    Jem looks at his boots. "They spin lovely," he says. "I only wanted something that spins. I didn't know it'd stop them all."
  jem-loves-them:
    "I sit with them, dinner times. The harpist's my favourite." His hand goes to his pocket and comes away again. "Are they bad? Are they very bad?"
  jem-players-after:
    "You've put them back? Are they going?" He is hopping. "Tell the harpist I'm sorry."
  jem-zoller:
    "He give me half his soup once," says Jem. He does not look as if he liked remembering it.
  jem-sulks:
    Jem has pulled his cap down over his face. Nothing you say gets under it. Better leave him for a little while.
  jem-clams-up:
    Jem goes white, then red. "I never took nothing!" he shouts, and pulls his cap down over his face.
  jem-forgives:
    "S'all right," says Jem, from under the cap, and pushes it back.
  jem-hurt:
    "I gave them BACK," says Jem.
  jem-might-swap:
    Jem's eyes come up. "I might swap 'em. What'll you give me?"
  jem-show-me:
    "A top? A real one?" says Jem. "Give it here and you can have the lot."
  jem-no-money:
    "She'd only want to know where I got it," says Jem. "Something that spins. That's what I'd like."
  jem-nothing:
    "Then I've got nothing neither," says Jem.
  jem-waits:
    "Well, think about it," says Jem.
  jem-wants-top:
    Jem breathes in and forgets to breathe out. "Would you... would you give me that?"
  jem-keep-it:
    "You've had them all," says Jem. "You keep it, guv. I don't deserve it."
  jem-swaps:
    Jem has the top out of your hand before you have finished offering it. Then he turns out his pocket, and three brass cogs drop into your palm: a large, a middle and a small. "They don't spin as good anyhow," he says.
  jem-owns-up:
    Jem's chin has begun to go. "Here," he says, and drags three brass cogs out of his pocket, a large, a middle and a small, and pushes them all into your hands. "I took them. Tell him I'm sorry. Tell all of them."
  jem-all-given:
    "You've got them all, honest," says Jem, and turns his pocket inside out to show you.
  jem-lark:
    "She's all right. She shouts at everybody the same."
  jem-orsini:
    "She says I run flat. How can you run flat?"
  jem-tibbet:
    "Mr Tibbet lets me have the warm side of the stove."
  not-the-boy:
    You are not going to hit a child.

  orsini-hello:
    "If you have come to ask me to sing," says Madame Orsini, "you may go away again. If you have come about the pipes, you may stay."
  orsini-again:
    "Well?" says Madame Orsini.
  orsini-what-for:
    "My fork?" Her hand closes on it. "And what would you want it for?"
  orsini-lends:
    "For the pipes?" Madame Orsini looks at you as though you had handed her a fourth dozen of roses. "Then take my fork. Strike it, and sound the pipe while it rings, and believe the fork. When all three are true I shall know. And I shall sing."
  orsini-go-tune:
    "You have my fork. The loft is up above the flies. I will not discuss it further with those pipes in that condition."
  orsini-lent-it:
    "You have it," says Madame Orsini. "I have never been slow to lend where there was a reason."
  orsini-hmph:
    "Then it stays with me," says Madame Orsini.
  orsini-not-yet:
    "The song? For what? To be sung to those pipes? No. When they are true."
  orsini-refuses:
    "I do not sing with an instrument that is out of tune. It is not a temper, whatever they tell you. It is a rule. You may beg, and it will still be a rule. Mend the pipes."
  orsini-pleased:
    "Tonight," says Madame Orsini, "I sing."
  orsini-satisfied:
    "I heard them!" says Madame Orsini. "All three, down the whole height of the building, and true. Here." She gives you a sheet of music. "This is the waltz as his sister wrote it. The drum has lost its opening, and it is on the first line."
  orsini-piano:
    "Out by a hair. I have had it locked, so that nobody should be hurt."
  orsini-zoller:
    "He bows to his machines. I thought him mad, and then I heard them, and I bowed too."
  orsini-lark:
    "She would sell tickets to a shipwreck."
  orsini-jem:
    "He runs flat."
  orsini-tibbet:
    "He asked me for my name for three weeks. I respect that."
  orsini-players:
    "They keep time better than any men I ever sang with. And they do not eat onions."

before the game starts
  change the drummer to coupled
  change the cymbalist to coupled
  change the cornetist to coupled
  change the hornist to coupled
  change the clarinettist to coupled
  change the violist to coupled
  change the treble pipe to flat
  change the tenor pipe to sharp
  change the flautist to slipped
  change the cellist to slipped
  change the player to Ness Cordery
