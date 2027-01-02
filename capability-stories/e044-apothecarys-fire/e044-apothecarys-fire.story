story
  title: The Assay Office
  id: e044-apothecarys-fire
  story-version: 1.0.0
  ifid: 7C1E5A52-9B0D-4F3E-8A64-2D6E1B7F0C44
  authors:
    The Chord elegance corpus
  description: Five bottles, one false gold bar, and a magistrate with a coach to catch.
  states, reversible: fair-minded, deceived
  prologue:
    Half the town has put its savings into the Quarles mine, on the strength of one gold bar. You think the bar is brass. Magistrate Finch will hear your proof today, if there is a proof, and his coach leaves at five.

    To make it you need acids. The office owns five bottles, and this morning Bertie washed all five so thoroughly that the labels came off.

## The bottles. Each knows what it holds, and every test answers from that.

define trait reagent-bottle
  data
    contents: one of salt, nitre, vitriol, ammonia, water

  on the player taking while Dr Roth is waiting
    refuse bottles-stay

  on the player testing while the tool is not a testing-tool
    refuse no-such-test

  on the player testing while the tool is a testing-tool
    select on its contents
      when salt
        phrase litmus-red when the tool is a litmus-paper
        phrase silver-cloud when the tool is a silver-solution
        phrase copper-dull when the tool is a copper-wire
        phrase splint-wet when the tool is a pine-splint
      when nitre
        phrase litmus-red when the tool is a litmus-paper
        phrase silver-clear when the tool is a silver-solution
        phrase copper-fumes when the tool is a copper-wire
        phrase splint-wet when the tool is a pine-splint
      when vitriol
        phrase litmus-red when the tool is a litmus-paper
        phrase silver-clear when the tool is a silver-solution
        phrase copper-dull when the tool is a copper-wire
        phrase splint-black when the tool is a pine-splint
      when ammonia
        phrase litmus-blue when the tool is a litmus-paper
        phrase silver-clear when the tool is a silver-solution
        phrase copper-dull when the tool is a copper-wire
        phrase splint-wet when the tool is a pine-splint
      when water
        phrase litmus-violet when the tool is a litmus-paper
        phrase silver-clear when the tool is a silver-solution
        phrase copper-dull when the tool is a copper-wire
        phrase splint-wet when the tool is a pine-splint

  on the player pouring while Dr Roth is waiting
    refuse roth-not-yet

  on the player pouring while Dr Roth is satisfied
    refuse roth-not-yet

  on the player pouring while the player is not in the Fume Room
    refuse pour-in-fume

  on the player pouring while the flask is spoiled
    refuse flask-is-spoiled

  on the player pouring while the flask is regia
    refuse enough-acid

  on the player pouring while the flask is charged
    refuse enough-acid

  on the player pouring while the flask is dissolved
    refuse enough-acid

  on the player pouring while the flask is salted and its contents is salt
    refuse enough-acid

  on the player pouring while not (the flask is salted and its contents is salt)
    select on its contents
      when salt
        phrase salt-in when the flask's film is 0
        phrase film-spoils when the flask's film is at least 1
        change the flask to salted when the flask's film is 0
        change the flask to spoiled when the flask's film is at least 1
      when nitre
        phrase nitre-in when the flask is salted
        phrase nitre-spits when the flask is empty
        change the flask to regia when the flask is salted
        change the flask to spoiled when the flask is empty
      when vitriol
        phrase wrong-acid
        change the flask to spoiled
      when ammonia
        phrase wrong-acid
        change the flask to spoiled
      when water
        phrase wrong-acid
        change the flask to spoiled

  on the player tasting, smelling, drinking
    refuse never-taste

define condition leave-given: Dr Roth is content-with-method

define trait testing-tool
define trait litmus-paper
define trait silver-solution
define trait copper-wire
define trait pine-splint

define action testing
  grammar
    test the target with the tool
    dip the tool in or into the target
  the target must be reachable
  the tool must be held
  default responses
    no answer:
      phrase cannot-test

define action tasting
  grammar
    taste the target
  the target must be reachable
  default responses
    no answer:
      phrase not-lunch

## A printed label, and the one bottle it belongs on.

define trait printed-label
  data
    home: entity

  after the player putting
    set the slate bench's wrong to 0
    each misplaced-label
      raise the slate bench's wrong by 1
    phrase roth-counts with wrong = the slate bench's wrong when no loose-label and the slate bench's wrong is at least 1
    change Dr Roth to satisfied when the slate bench's wrong is 0

define condition misplaced-label: it is a printed-label and it is not in its home
define condition loose-label: it is a printed-label and it is not on the square bottle and it is not on the round bottle and it is not on the tall bottle and it is not on the ribbed bottle and it is not on the squat bottle

create the Laboratory
  a room
  east to the Long Passage
  north to the Fume Room
  north is blocked while not leave-given: fume-barred
  west to the Reagent Store

  A long room under a skylight, with a slate bench down the middle and a smell of old gas. The Fume Room is north, the Reagent Store is west, and the passage is east.

  after the player entering
    phrase roth-question-stands when Dr Roth is satisfied

define trait grain-weight
  data
    grains: number
  grain-weight states, reversible: racked, counted

  after the player putting
    raise the balance's load by 50 when its grains is 50 and it is on the right pan
    raise the balance's load by 20 when its grains is 20 and it is on the right pan
    raise the balance's load by 10 when its grains is 10 and it is on the right pan
    raise the balance's load by 5 when its grains is 5 and it is on the right pan
    raise the balance's load by 2 when its grains is 2 and it is on the right pan
    raise the balance's load by 1 when its grains is 1 and it is on the right pan
    change it to counted when it is on the right pan
    phrase dips-left when it is counted and thing-heavier
    phrase dips-right when it is counted and weights-heavier
    phrase lies-level when it is counted and beam-is-level
    each sample-on-pan
      change the match to weighed when beam-is-level

  after the player taking
    lower the balance's load by 50 when its grains is 50 and it is counted
    lower the balance's load by 20 when its grains is 20 and it is counted
    lower the balance's load by 10 when its grains is 10 and it is counted
    lower the balance's load by 5 when its grains is 5 and it is counted
    lower the balance's load by 2 when its grains is 2 and it is counted
    lower the balance's load by 1 when its grains is 1 and it is counted
    phrase dips-left when it is counted and thing-heavier
    phrase dips-right when it is counted and weights-heavier
    phrase lies-level when it is counted and beam-is-level
    change it to racked
    each sample-on-pan
      change the match to weighed when beam-is-level

define trait sample
  sample states, reversible: uncut, loose, weighed

  after the player putting
    phrase dips-left when it is on the left pan and thing-heavier
    phrase dips-right when it is on the left pan and weights-heavier
    phrase lies-level when it is on the left pan and beam-is-level
    change it to weighed when it is on the left pan and beam-is-level

  on the player pouring while it is not weighed
    refuse weigh-first

  on the player pouring while the flask is not regia
    refuse no-regia

  on the player pouring while the player is not in the Fume Room
    refuse pour-in-fume

  on the player pouring while the player is in the Fume Room
    change the flask to charged
    set the flask's simmer to 0
    set the flask's boil to 0
    move it offstage
    phrase filings-in

define condition sample-on-pan: it is a sample and it is on the left pan
define condition big-on-pan: the left pan holds the brass filings or the left pan holds the packet filings or the left pan holds the brown heap
define condition small-on-pan: the left pan holds the brown powder
define condition thing-heavier: (big-on-pan and the balance's load is less than 75) or (small-on-pan and the balance's load is less than 3)
define condition weights-heavier: (big-on-pan and the balance's load is more than 75) or (small-on-pan and the balance's load is more than 3)
define condition beam-is-level: (big-on-pan and the balance's load is 75) or (small-on-pan and the balance's load is 3)
define condition proof-weighed: the brown powder is weighed or the brown heap is weighed
define condition flask-at-blue: the flask is on the burner and the burner is blue
define condition flask-at-roar: the flask is on the burner and the burner is roaring

## The flask holds one thing at a time, and most things spoil it.

define trait reaction-vessel
  reaction-vessel states, reversible: empty, salted, regia, charged, dissolved, spoiled

  on the player draining while it is empty
    refuse flask-is-empty

  on the player draining while it is charged
    refuse not-with-gold-in

  on the player draining while it is dissolved
    refuse not-with-gold-in

  on the player draining while the player is not in the Scullery
    refuse empty-at-sink

  on the player draining while the player is in the Scullery
    change it to empty
    set the flask's film to 1
    phrase flask-emptied

remove from action emptying
  empty the target

define action draining
  grammar
    empty the target
    drain the target
    pour away the target
  the target must be reachable
  default responses
    no answer:
      phrase nothing-to-drain

define action pouring
  grammar
    pour the item in or into [the] flask
    add the item to [the] flask
    put the item in or into [the] flask
  the item must be reachable
  default responses
    no answer:
      phrase not-in-flask

  on the player pouring while not the player can reach the flask
    refuse no-flask-here

define trait precipitant
  on the player pouring while the flask is not dissolved
    refuse copperas-early

  on the player pouring while the flask is dissolved
    change the flask to spoiled
    set the flask's film to 1
    move the brown heap to the player when the story is deceived
    change the brown heap to loose when the story is deceived
    move the brown powder to the player when the story is fair-minded
    change the brown powder to loose when the story is fair-minded
    phrase heap-falls when the story is deceived
    phrase powder-falls when the story is fair-minded

define action filing
  grammar
    file the target
    file the target with [the] file
  the target must be reachable
  default responses
    no answer:
      phrase nothing-to-file

  on the player filing while not the player has the steel file
    refuse need-file

define trait soft-metal
  on the player filing while the brass filings is not uncut
    refuse filed-enough

  on the player filing while the brass filings is uncut
    change the brass filings to loose
    move the brass filings to the player
    phrase bar-filed

## The burner is worked by its cock, and the pressure in the pipe works it too.

define trait gas-cock
  on the player brightening while the gas meter is not on
    refuse no-gas

  on the player brightening while it is roaring
    refuse no-higher

  on the player brightening while it is not roaring
    phrase cock-opened
    emit cock-opened
  on the player dimming while it is out
    refuse already-out

  on the player dimming while it is not out
    phrase cock-closed
    emit cock-closed

define action brightening
  grammar
    turn up the target
    turn the target up
  the target must be reachable
  default responses
    no answer:
      phrase no-cock

define action dimming
  grammar
    turn down the target
    turn the target down
  the target must be reachable
  default responses
    no answer:
      phrase no-cock

define condition gas-shut: the gas meter is off
define condition pressure-climbs: the gas pipe is climbing
define condition pressure-sinks: the gas pipe is sinking

define machine flame
  starts out
  state out
    on enter
      change the burner to out
      phrase flame-out when the player is in the Fume Room
    when event cock-opened: low
  state low
    on enter
      change the gas pipe to steady
      change the burner to low
      phrase flame-low when the player is in the Fume Room
    when gas-shut: out
    when event cock-opened: blue
    when event cock-closed: out
  state blue
    on enter
      change the burner to blue
      phrase flame-blue when the player is in the Fume Room
    when gas-shut: out
    when event cock-opened: roaring
    when event cock-closed: low
    when pressure-climbs: roaring
    when pressure-sinks: low
  state roaring
    on enter
      change the gas pipe to steady
      change the burner to roaring
      phrase flame-roaring when the player is in the Fume Room
    when gas-shut: out
    when event cock-closed: blue

## Manners. What people make of them is their own affair.

define mood sulky like sad, but darker

define action thanking
  grammar
    thank or praise the target
  the target must be reachable
  default responses
    no answer:
      phrase manners-wasted

define action scolding
  grammar
    scold or blame the target
  the target must be reachable
  default responses
    no answer:
      phrase manners-wasted

define action threatening
  grammar
    threaten the target
  the target must be reachable
  default responses
    no answer:
      phrase manners-wasted

define action flattering
  grammar
    flatter the target
  the target must be reachable
  default responses
    no answer:
      phrase manners-wasted

define trait bottle-washer
  on the player thanking
    phrase bertie-thanked
    select on Bertie's state
      when glum
        change Bertie to steady
      when steady
        change Bertie to bright
  on the player scolding
    phrase bertie-scolded
    select on Bertie's state
      when bright
        change Bertie to steady
      when steady
        change Bertie to glum

## The widow only moves him if you know what you are talking about, and
## a threat has to wear off first.

define condition certificate-read: the share certificate is studied
define condition offended: Mr Quarles's offence is at least 1
define condition widow-told: certificate-read and Mr Quarles is smooth and not offended
define condition widow-told-cold: certificate-read and Mr Quarles is smooth and offended

define trait mine-owner
  on the player threatening
    set Mr Quarles's offence to 1
    phrase quarles-stiffens
  on the player flattering
    phrase quarles-flattered

define trait fillable
  on the player filling while the player is not in the Staff Room
    refuse no-tea-here

  on the player filling while it is not drained
    refuse already-full

  on the player filling while it is drained
    change it to full
    phrase tea-poured

define action filling
  grammar
    fill the target
  the target must be reachable
  default responses
    no answer:
      phrase cannot-fill

create a slate bench aka bench
  a supporter, singular, scenery
  in the Laboratory
  counter wrong

  Slate, scrubbed white at the edges by forty years of spills.

create a skylight
  a thing, singular, scenery
  in the Laboratory

  Grey glass and grey weather.

create a square bottle
  a supporter, singular, reagent-bottle with contents vitriol
  on the slate bench
  holds 1

  A square bottle with a ground stopper. What is in it is clear, and thick when it is tilted.

create a round bottle
  a supporter, singular, reagent-bottle with contents water
  on the slate bench
  holds 1

  A round bottle with a ground stopper and something clear in it.

create a tall bottle
  a supporter, singular, reagent-bottle with contents nitre
  on the slate bench
  holds 1

  A tall bottle with a ground stopper and something clear in it.

create a ribbed bottle
  a supporter, singular, reagent-bottle with contents salt
  on the slate bench
  holds 1

  A ribbed bottle with a ground stopper and something clear in it.

create a squat bottle
  a supporter, singular, reagent-bottle with contents ammonia
  on the slate bench
  holds 1

  A squat bottle with a ground stopper and something clear in it.

create a salt label aka spirits of salt label
  a thing, singular, printed-label with home the ribbed bottle
  on the slate bench

  A printed label: SPIRITS OF SALT.

create a nitre label aka aqua fortis label
  a thing, singular, printed-label with home the tall bottle
  on the slate bench

  A printed label: AQUA FORTIS (ACID OF NITRE).

create a vitriol label aka oil of vitriol label
  a thing, singular, printed-label with home the square bottle
  on the slate bench

  A printed label: OIL OF VITRIOL.

create an ammonia label
  a thing, singular, printed-label with home the squat bottle
  on the slate bench

  A printed label: AMMONIA WATER.

create a water label
  a thing, singular, printed-label with home the round bottle
  on the slate bench

  A printed label: DISTILLED WATER.

create a litmus book aka litmus, litmus paper
  a thing, singular, testing-tool, litmus-paper
  on the slate bench

  A little book of violet paper slips.

create a silver dropper aka dropper, silver
  a thing, singular, testing-tool, silver-solution
  on the slate bench

  A dropper of silver solution, in dark glass to keep the light off it.

create a copper wire aka wire, copper
  a thing, singular, testing-tool, copper-wire
  on the slate bench

  A coil of bright copper wire.

create a pine splint aka splint
  a thing, singular, testing-tool, pine-splint
  on the slate bench

  A bundle of clean pine splints. You may spoil as many as you like.

create the Long Passage
  a room
  north to the Back Passage
  south to the Front Hall
  east to the Balance Room

  Brown tiles to the shoulder and cream paint above. The Laboratory is west, the Balance Room is east, the Front Hall is south, and the passage goes on north to the back of the house.

create the Balance Room
  a room

  A small quiet room with a double door to keep out draughts. The balance stands on a stone pier that goes down through the floor to the bedrock, so that nobody's footsteps can sway it. The passage is west.

create a double door
  a thing, singular, scenery
  in the Balance Room

  Baize on the inside. It shuts like a held breath.

create a balance aka beam, scales
  a thing, singular, scenery
  in the Balance Room
  counter load

  A brass beam on an agate edge, with a left pan for the thing and a right pan for the weights. It answers to a single grain.

create a stone pier aka pier
  a thing, singular, scenery
  in the Balance Room

  Granite, and older than the building.

create a left pan
  a supporter, singular, scenery
  in the Balance Room
  holds 1

  A brass pan on three fine chains, for the thing to be weighed.

create a right pan
  a supporter, singular, scenery
  in the Balance Room

  A brass pan on three fine chains, for the weights.

create a weight box
  a container, singular, scenery
  in the Balance Room

  A velvet-lined box for the weights: fifty grains, twenty, ten, five, two and one.

create a fifty weight aka fifty
  a thing, singular, grain-weight with grains 50
  in the weight box

  Fifty grains, with a little knob to lift it by.

create a twenty weight aka twenty
  a thing, singular, grain-weight with grains 20
  in the weight box

  Twenty grains.

create a ten weight aka ten
  a thing, singular, grain-weight with grains 10
  in the weight box

  Ten grains.

create a five weight aka five
  a thing, singular, grain-weight with grains 5
  in the weight box

  Five grains.

create a two weight aka two
  a thing, singular, grain-weight with grains 2
  in the weight box

  Two grains, bent up at one corner.

create a one weight aka one
  a thing, singular, grain-weight with grains 1
  in the weight box

  One grain: a scrap of foil you could lose by breathing.

create the Fume Room
  a room

  White tiles, a sash window propped open an inch, and an iron burner under a hood. The Laboratory is south.

create a hood
  a thing, singular, scenery
  in the Fume Room

  It draws well, when the wind is not in the north.

create a burner aka flame, gas burner
  a supporter, singular, scenery, gas-cock
  in the Fume Room
  holds 1
  states, reversible: out, low, blue, roaring

  An iron burner with a brass cock, and a ring on top for one vessel. The flame can be out, low, blue or roaring, and you turn it up or down a step at a time.

  on the player examining
    select on the burner's state
      when out
        phrase burner-is-out
      when low
        phrase burner-is-low
      when blue
        phrase burner-is-blue
      when roaring
        phrase burner-is-roaring

  on every turn while the burner is blue and one chance in 4
    phrase pressure-moves when the player is in the Fume Room
    select randomly
      change the gas pipe to climbing
    or
      change the gas pipe to sinking

create a gas pipe aka pipe
  a thing, singular, scenery
  in the Fume Room
  states, reversible: steady, climbing, sinking

  Lead pipe, painted white, running down behind the tiles to the cellar.

create a sash window
  a thing, singular, scenery
  in the Fume Room

  It is painted fast at exactly one inch, on Dr Roth's orders.

create the Reagent Store
  a room

  Shelves from floor to ceiling, and most of them bare. The Laboratory is east.

create some bare shelves aka shelves
  a thing, plural of bare shelf, scenery
  in the Reagent Store

  The next delivery is Thursday. The magistrate is today.

create a copperas jar aka copperas, green crystals, crystals
  a thing, singular, precipitant
  in the Reagent Store

  A jar of pale green crystals. Its label is in Dr Roth's own hand, and Bertie has never been allowed near it: COPPERAS. THROWS DOWN GOLD.

create the Front Hall
  a room
  south to Assay Street
  west to the Public Counter
  east to the Waiting Room
  up to the Upper Landing

  A hall with a tall clock and a floor the miners have worn into a groove. The street door is south, the Public Counter is west, the Waiting Room is east, the passage is north, and stairs go up.

create a street door
  a thing, singular, scenery
  in the Front Hall

  It sticks in wet weather, and it is always wet weather.

create a hall clock aka clock, tall clock
  a thing, singular, scenery
  in the Front Hall
  states: early, middling, late, last

  A tall clock with a brass face.

  on the player examining
    select on the hall clock's state
      when early
        phrase clock-early
      when middling
        phrase clock-middling
      when late
        phrase clock-late
      when last
        phrase clock-last

create Assay Street
  a room

  Mud, planks across the mud, and a line of shuttered shops with QUARLES MINE shares still advertised in the windows. The Assay Office is north.

create some planks aka mud
  a thing, plural, scenery
  in the Assay Street

  They are laid end to end, and they sink a little at each step.

create some shuttered shops aka shops, shutters
  a thing, plural, scenery
  in the Assay Street

  Half of them shut the week the mine stopped paying.

create the Public Counter
  a room
  north to the Records Room

  A mahogany counter where men set down their dust and wait to be told what it is. The hall is east and the Records Room is north.

create a mahogany counter
  a supporter, singular, scenery
  in the Public Counter

  Polished by elbows.

create the Records Room
  a room

  Ledgers, deed boxes, and one window that has never been opened. The counter is south.

create some deed boxes aka ledgers, deed box
  a supporter, plural of deed box, scenery
  in the Records Room

  Black tin, with names on them in white paint. The Quarles box is on top.

create a share certificate aka certificate
  a thing, singular, readable with text "THE QUARLES MINE. ONE HUNDRED SHARES, paid in full by HANNAH PELL, WIDOW, out of the accident money of her late husband."
  on the deed boxes
  states: folded, studied

  A handsome engraved sheet: one hundred shares, sold to Hannah Pell, widow, for her husband's accident money.

  after the player examining, reading
    change the share certificate to studied

create a window
  a thing, singular, scenery
  in the Records Room

  Through the dirt you can make out more dirt.

create the Waiting Room
  a room
  north to the Hearing Room

  Horsehair chairs around a cold grate. The hall is west and the Hearing Room is north.

create a cold grate aka grate
  a thing, singular, scenery
  in the Waiting Room

  Laid ready, and not lit. There is a line in the accounts about coal.

create some horsehair chairs aka chairs
  a thing, plural, scenery
  in the Waiting Room

  Stuffed to discourage waiting.

create the Hearing Room
  a room

  A long table with a green cloth, a water carafe, and a chair for the magistrate at the far end. The Waiting Room is south.

create a water carafe aka carafe
  a thing, singular of water carafes, scenery
  in the Hearing Room

  The water has been in it since the last hearing.

create a long table aka table, green cloth
  a supporter, singular, scenery
  in the Hearing Room

  The cloth is burned in one corner. Chemists have been here before.

create the Back Passage
  a room
  west to the Scullery
  east to the Furnace Room
  north to the Yard
  down to the Cellar Stairs

  Coats, boots and a mop. The Scullery is west, the Furnace Room is east, the Yard is north, and stone steps go down. The front of the house is south.

create some coats aka boots, mop
  a thing, plural, scenery
  in the Back Passage

  Everyone's coat but Bertie's, which is on the floor.

create the Scullery
  a room
  west to the Glass Store

  A stone sink, a cold tap and a draining board. The Glass Store is west and the passage is east.

create a stone sink aka sink, tap, cold tap
  a thing, singular, scenery
  in the Scullery

  There is a grey ring around it that nothing has ever shifted.

create a draining board aka board
  a supporter, singular, scenery
  in the Scullery

  Ribbed wood, bleached by soda.

create the Glass Store
  a room

  Retorts, funnels and beakers in rows, and most of them have a chip somewhere. The Scullery is east.

create a glass shelf aka retorts, funnels, beakers
  a supporter, singular of glass shelves, scenery
  in the Glass Store

  Everything here has been washed by Bertie, and shows it.

create a flask
  a thing, singular, reaction-vessel
  on the glass shelf
  counter film starts 1
  counter simmer
  counter boil

  A round flask with a long neck, made to stand heat.

  phrase detail while the flask's film is at least 1 and the flask is empty:
    There is a greasy film on the inside of it.

  phrase detail while the flask's film is 0 and the flask is empty:
    It is so clean that it hardly seems to be there.

  phrase detail while the flask is salted:
    There is a measure of spirits of salt in it.

  phrase detail while the flask is regia:
    It is half full of aqua regia, the colour of strong marmalade.

  phrase detail while the flask is charged:
    The filings lie at the bottom of the acid.

  phrase detail while the flask is dissolved:
    The acid in it is clear and golden, with nothing left at the bottom.

  phrase detail while the flask is spoiled:
    What is in it is brown and good for nothing.

  on every turn while the flask is charged
    set the flask's simmer to 0 when not flask-at-blue
    set the flask's boil to 0 when not flask-at-roar
    raise the flask's simmer by 1 when flask-at-blue
    raise the flask's boil by 1 when flask-at-roar
    phrase flask-simmers when flask-at-blue and the flask's simmer is less than 4
    phrase flask-climbs when flask-at-roar and the flask's boil is less than 2
    phrase flask-done when the flask's simmer is at least 4
    phrase flask-boils-over when the flask's boil is at least 2
    change the brass filings to uncut when the flask's boil is at least 2
    change the story to fair-minded when the flask's boil is at least 2
    change the flask to dissolved when the flask's simmer is at least 4
    change the flask to spoiled when the flask's boil is at least 2

create the Furnace Room
  a room

  A brick furnace, banked low, and a workbench with a vice. The passage is west.

create a brick furnace aka furnace
  a thing, singular, scenery
  in the Furnace Room

  Too hot to touch and too cool to melt anything.

create a workbench aka vice
  a supporter, singular of workbenches, scenery
  in the Furnace Room

  Oak, and full of old cuts.

create a steel file aka file
  a thing, singular
  on the workbench

  A fine flat file.

create the Yard
  a room
  east to the Carriage Arch

  Cobbles, a pump and a heap of clinker. The house is south and the arch is east.

create a clinker heap aka clinker, cobbles
  a thing, singular, scenery
  in the Yard

  Forty years of furnace, by the shovelful.

create a pump
  a thing, singular, scenery
  in the Yard

  It gives water the colour of tea.

create the Carriage Arch
  a room

  A brick arch wide enough for a coach, and just now it has one in it. The Yard is west.

create a coach aka horses, driver
  a thing, singular of coaches, scenery
  in the Carriage Arch

  The horses are already in the shafts. The driver looks at his watch, and then at you.

create the Cellar Stairs
  a room
  north to the Strong Room through the strong room door
  south to the Meter Cellar

  The foot of the stone steps, by lamplight. An iron door is north and the Meter Cellar is south.

create some stone steps aka lamplight
  a thing, plural, scenery
  in the Cellar Stairs

  Worn hollow in the middle.

create a strong room door aka iron door
  a door, singular, openable, lockable with the iron key, starts locked

  Iron, riveted, and painted green.

create the Strong Room
  a room

  A brick vault with one shelf. The stairs are south.

create a vault shelf aka shelf
  a supporter, singular of vault shelves, scenery
  in the Strong Room

  One shelf, for the one thing worth stealing.

create a gold bar aka bar
  a thing, singular, soft-metal
  on the vault shelf

  It is a hand long and stamped QUARLES. It is a lovely colour, and a little too light.

create the Meter Cellar
  a room

  Pipes, cobwebs, and the gas meter on the wall like a ship's boiler. The stairs are north.

create a gas meter aka meter, gas, pipes
  a thing, singular, scenery, switchable, starts off
  in the Meter Cellar

  A cast-iron meter with a red lever.

  on the player switching on
    phrase gas-hisses

create a red lever aka lever
  a thing, singular, scenery
  in the Meter Cellar

  It turns the gas on and off at the meter.

create some cobwebs
  a thing, plural, scenery
  in the Meter Cellar

  Grey ropes of them, and nobody at home.

create the Upper Landing
  a room
  north to Dr Roth's Study
  west to the Library
  east to the Staff Room

  A landing with a view down the stairwell. The study is north, the Library is west, the Staff Room is east, and the stairs go down.

create Dr Roth's Study
  a room

  A desk, a hard chair, and forty years of notebooks in order. The landing is south.

create some notebooks
  a thing, plural, scenery
  in the Dr Roth's Study

  Every page is dated and signed. One is open at a line underlined twice: SALT BEFORE NITRE, OR WEAR GLOVES.

create a desk aka hard chair, chair
  a thing, singular, scenery
  in the Dr Roth's Study

  Bare, except for a pen laid parallel with the edge.

create the Library
  a room

  Four walls of bound journals and one good lamp. The landing is east.

create some bound journals aka journals
  a thing, plural, scenery
  in the Library

  Everything anyone has written about metals, and no pictures.

create a chemistry primer aka primer, book
  a thing, singular, readable
  in the Library

  A chemistry primer for schools. You can look things up in it: the tests, the acids, the metals.

define topics for the chemistry primer
  about "tests", "acids", "litmus": phrase primer-tests
  about "aqua regia", "gold", "metals": phrase primer-regia
  about "copperas": phrase primer-copperas

create the Staff Room
  a room

  Two armchairs and a tea urn that is never quite cold. The landing is west.

create some armchairs
  a thing, plural, scenery
  in the Staff Room

  One is Dr Roth's. The other is everybody else's.

create a tea urn aka urn
  a thing, singular, scenery
  in the Staff Room

  It holds enough tea for a siege.

create a currant bun aka bun
  a thing, singular, edible
  in the Staff Room

  A currant bun with a paper under it. Someone has written NOT BERTIE on the paper.

create a teacup aka cup, tea, tea leaves, cup of tea
  a thing, singular, fillable
  in the Staff Room
  states, reversible: drained, full

  A blue teacup with a saucer that nearly matches.

  phrase detail while the teacup is full:
    It is full of strong tea, with a few leaves going round in it.

  phrase detail while the teacup is drained:
    There is nothing in it but a brown ring.

create some brass filings aka filings
  a thing, plural, sample

  A small heap of bright yellow filings, cut from the bar by your own hand.

create some packet filings aka packet, paper packet
  a thing, plural, sample

  A folded paper packet, and in it some yellow filings. Mr Quarles says they are from the bar.

  after the player pouring
    change the story to deceived

create a brown powder
  a thing, singular, sample

  A pinch of brown powder on a filter paper. It is what gold looks like when it comes out of solution: not much, and not pretty.

create a brown heap
  a thing, singular, sample

  A good heap of brown powder on a filter paper. It is gold, and there is a great deal of it.

create an iron key aka key
  a thing, singular

  A long iron key.

create Bertie aka boy
  a person, bottle-washer
  pronouns he
  in the Scullery
  mood sulky
  states, reversible: glum, steady, bright

  Bertie is fourteen, and wet to the elbows.

  phrase detail while Bertie is bright:
    He is whistling, and holding every glass up to the window.

  phrase detail while Bertie is steady:
    He is getting on with it.

  phrase detail while Bertie is glum:
    He is not looking at you. He is not looking at the glassware either.

  after the player giving the flask
    start washing
    phrase bertie-takes-flask

  after the player giving the currant bun
    change Bertie to bright
    remove the currant bun
    phrase bertie-bun

  when washing expires
    move the flask to the draining board
    change the flask to empty
    set the flask's film to 0 when Bertie is bright
    phrase flask-back-clean when Bertie is bright
    phrase flask-back-filmed when Bertie is not bright

  goal speak-first, medium
    active when the player is in the Scullery
    say to the player:
      phrase bertie-speaks-cheerful when Bertie is bright
      phrase bertie-speaks-sulky when Bertie is glum
      phrase bertie-speaks-ordinary when Bertie is steady

  on every turn while the player is in the Scullery and one chance in 4
    phrase bertie-idles

define timer washing for Bertie
  scrubbing
  rinsing

define topics for Bertie
  about "labels", "bottles":
    phrase bertie-labels
  about "washing", "flask":
    phrase bertie-washing

create Mr Quarles aka Quarles, mine owner
  a person, mine-owner, cunning, remorseful
  pronouns he
  in the Front Hall
  mood content
  temperament desire over fear
  knows widow-pell, witnessed, certain
  burdened by widow-pell
  carries the iron key
  states: smooth, ashamed
  counter offence

  Mr Quarles wears a gold watch chain, and you catch yourself wondering about it.

  influence helpfulness, active, room
    makes threat uneasy
    phrase quarles-helps on witnessed
    phrase quarles-resisted on resisted

  on the player asking Mr Quarles for the iron key while Mr Quarles is smooth
    refuse quarles-no-key

  on the player asking Mr Quarles for the iron key while Mr Quarles is not smooth
    refuse quarles-key-given

  after the player showing the share certificate
    change the share certificate to studied
    phrase quarles-cold when widow-told-cold
    phrase quarles-gives-way when widow-told
    move the iron key to the player when widow-told
    change Mr Quarles to ashamed when widow-told
    set Mr Quarles's offence to 0 when widow-told-cold

  goal see-it-through, medium
    active when proof-weighed
    move to the Hearing Room

define topics for Mr Quarles
  about "widow pell", "the widow", "mrs pell", "hannah pell":
    phrase quarles-evades when Mr Quarles is smooth and not certificate-read
    phrase quarles-cold when Mr Quarles is smooth and certificate-read and offended
    phrase quarles-gives-way when Mr Quarles is smooth and certificate-read and not offended
    phrase quarles-nods when Mr Quarles is ashamed
    move the iron key to the player when widow-told
    change Mr Quarles to ashamed when widow-told
    set Mr Quarles's offence to 0 when widow-told-cold
  about "bar", "gold bar":
    phrase quarles-on-bar when Mr Quarles is smooth
    phrase quarles-nods when Mr Quarles is ashamed
  about "key", "iron key", "strong room":
    phrase quarles-no-key when Mr Quarles is smooth
    phrase quarles-key-given when Mr Quarles is ashamed

define conversation quarles-helping for Mr Quarles, passive
  opens when the player is in the Front Hall
  beat:
    phrase quarles-offers
    Mr Quarles asks the-packet
  conclusion:
    phrase quarles-smiles

define exchange the-packet for Mr Quarles
  answer "yes", "thank you", "please":
    move the packet filings to the player
    change the packet filings to loose
    phrase quarles-hands-packet
  answer "no", "no thank you":
    phrase quarles-refused
  on silence:
    phrase quarles-unanswered

create Magistrate Finch aka Finch, magistrate
  a person
  pronouns he
  in the Waiting Room
  mood nervous
  is neutral toward Nora Vance
  states, reversible: polite, muddled, eased, following, convinced
  knows the-coach, told, certain

  Magistrate Finch has a kind face, a large hat, and the look of a man who has been told he will be given an explanation.

  phrase detail while Magistrate Finch is confused:
    Just now it is a lost look.

  phrase detail while Magistrate Finch likes Nora Vance:
    He looks at you as a man looks at whoever brought the tea.

  phrase detail while Magistrate Finch is uneasy:
    He keeps glancing at Mr Quarles.

  on every turn while Magistrate Finch is convinced
    win finch-judges when the story is fair-minded
    lose finch-fooled when the story is deceived

  goal hear-the-case, high
    active when proof-weighed
    move to the Hearing Room
    say finch-ready to the player

  after the player giving the teacup
    change the teacup to drained
    move the teacup to the player
    change Magistrate Finch's mood to content
    change Magistrate Finch to eased
    make Magistrate Finch like Nora Vance
    phrase finch-tea

define topics for Magistrate Finch
  about "the acid", "aqua regia", "chemistry", "the gold", "the test":
    change Magistrate Finch's mood to confused
    change Magistrate Finch to muddled
    phrase finch-muddled
  about "tea", "tea leaves", "leaves", "teacup":
    phrase finch-not-yet when not proof-weighed
    phrase finch-too-muddled when proof-weighed and Magistrate Finch is not eased
    phrase finch-begins when proof-weighed and Magistrate Finch is eased
    change Magistrate Finch to following when proof-weighed and Magistrate Finch is eased
  about "coach":
    phrase finch-coach

define exchange shall-i-go-on for Magistrate Finch, blocking
  answer "yes", "go on", "ready", "continue":
    phrase finch-nods
  on silence:
    phrase finch-waits

define conversation tea-lesson for Magistrate Finch
  opens when Magistrate Finch is following
  beat:
    phrase finch-one
    Magistrate Finch asks shall-i-go-on
  beat:
    phrase finch-two
    Magistrate Finch asks shall-i-go-on
  conclusion:
    phrase finch-three
    change Magistrate Finch to convinced

create Nora Vance
  a person
  playable
  pronouns she
  starts in the Laboratory

  carries the notebook

  You are the assistant chemist, in an apron with a hole burned in it.

create a notebook
  a thing, singular

  Your laboratory notebook, ruled in columns for before and after.

  phrase detail while Dr Roth is not waiting:
    Five bottles tested and named: square, vitriol; tall, aqua fortis; ribbed, spirits of salt; squat, ammonia; round, water.

  phrase detail while the brass filings is weighed:
    Filings from the bar: seventy-five grains.

  phrase detail while the packet filings is weighed:
    Filings from Mr Quarles's packet: seventy-five grains.

  phrase detail while the brown powder is weighed:
    Gold recovered: three grains.

  phrase detail while the brown heap is weighed:
    Gold recovered: seventy-five grains.

create Dr Roth aka Selma, doctor, Selma Roth
  a person, stubborn
  pronouns she
  in the Laboratory
  mood calm
  states: waiting, satisfied, content-with-method
  never lies
  answers honestly
  resists helpfulness

  Dr Selma Roth keeps her sleeves pinned and her opinions dated.

  goal attend-the-hearing, high
    active when proof-weighed
    move to the Hearing Room

define topics for Dr Roth
  about "bottles", "labels": phrase roth-on-bottles
  about "tests", "the test": phrase roth-on-tests
  about "the acid", "aqua regia":
    phrase roth-on-acid
  about "tasting", "tasting the bottles": phrase never-taste
  about "using them unlabelled", "unlabelled bottles": phrase roth-not-yet
  about "question", "your question":
    phrase roth-asks-again
    Dr Roth asks which-first
  about "quarles", "mr quarles", "mine": phrase roth-on-quarles

define conversation examination for Dr Roth, blocking
  opens when Dr Roth is satisfied
  beat:
    phrase roth-examines
    Dr Roth asks which-first
  conclusion:
    phrase roth-gives-leave when Dr Roth is content-with-method

define exchange which-first for Dr Roth, blocking
  answer "salt", "spirits of salt":
    change Dr Roth to content-with-method
    phrase roth-right
  answer "nitre", "aqua fortis":
    phrase roth-wrong
    Dr Roth asks which-first
  on silence:
    phrase roth-waits

define sequence the afternoon
  at turn 100
    change the hall clock to middling
    phrase bell-one
  60 turns later
    change the hall clock to late
    phrase bell-two
  50 turns later
    change the hall clock to last
    phrase bell-three
  60 turns later
    lose coach-gone

define phrase bertie-idles, randomly
  Bertie sings two lines of a hymn and forgets the third.
or
  Bertie drops a spoon in the sink.
or
  Bertie looks out of the window at nothing.
or
  Bertie holds a beaker up to the light, and puts it down again quickly.

define phrase roth-on-bottles, stopping
  "Five bottles, five labels. Test, then label. I will not have a thing used in my laboratory that does not say what it is."
or
  "You have had my rule. Litmus first, and it will save you half the work."

define phrase roth-on-tests, stopping
  "Litmus for acid or alkali. Then silver, copper and a splint, and let the bottle tell you. Never the tongue."
or
  "Any test, any bottle, as often as you like. The bottle does not tire of it."

define phrase roth-on-acid, stopping
  "Aqua regia. Two acids, neither of which will touch gold alone. You will tell me which goes in first."
or
  "I shall ask you again. Which acid goes in first?"

define phrase roth-on-quarles, stopping
  "Mr Quarles is a helpful man. I have never trusted a sample that arrived with help."
or
  "I have said what I think of Mr Quarles. Weigh something."

define phrases en-US
  bell-one:
    The hall clock strikes the quarter, and you hear it all through the house. There is time yet.
  bell-two:
    The hall clock strikes the half. In the arch, somebody is putting horses to the coach.
  bell-three:
    The hall clock strikes the three-quarters. The coachman blows his horn to say he means it.
  coach-gone:
    The clock strikes five. Magistrate Finch picks up his hat, says how sorry he is, and goes out to the coach. By spring the Quarles mine has sold another thousand shares.
  clock-early:
    There are some hours in hand before the coach goes at five.
  clock-middling:
    More than half the time is still left before five.
  clock-late:
    It is past the half. The coach goes at five.
  clock-last:
    A few minutes to five.
  fume-barred:
    "Not yet," says Dr Roth. "Five bottles rightly labelled, and one question rightly answered, and then you may go in there."
  roth-not-yet:
    "Nothing without a label is used in my laboratory," is Dr Roth's rule. "And nothing at all until I am satisfied with you."
  pour-in-fume:
    Not here. That belongs in the Fume Room, under the hood.
  flask-is-spoiled:
    What is in the flask is ruined. It wants emptying at the sink and washing first.
  enough-acid:
    The flask has all the acid it needs.
  salt-in:
    You pour a measure of spirits of salt into the clean flask. It fumes a little and lies quiet.
  film-spoils:
    The spirits of salt goes cloudy the moment it meets the film on the glass. That is no use to anyone.
  nitre-in:
    You add the aqua fortis slowly. The mixture turns yellow, then orange, and smells like the end of the world. Aqua regia.
  nitre-spits:
    You pour the aqua fortis in first, and when you reach for the salt the flask spits at you and goes brown. Wrong way about. It is ruined.
  wrong-acid:
    It hisses, clouds and goes dead. Whatever that has made, it is not aqua regia.
  weigh-first:
    If you dissolve them before you weigh them, you will have nothing to compare the answer with.
  no-regia:
    There is no aqua regia in the flask to dissolve them.
  filings-in:
    You tip the filings into the acid. A few bubbles rise, and then nothing: it wants steady heat.
  no-flask-here:
    You have no flask here.
  not-in-flask:
    That has no business in a flask.
  copperas-early:
    "Copperas goes in when all is dissolved, and not before." Dr Roth has it on a card, and the card is in your head.
  powder-falls:
    You shake in the green crystals. The gold lets go of the acid and falls as a brown dust. You filter it, wash it and dry it, and all of it would sit on a fingernail.
  heap-falls:
    You shake in the green crystals. The gold lets go of the acid and comes down like brown snow. You filter it, wash it and dry it, and there is a heap of it.
  need-file:
    You would need a file.
  nothing-to-file:
    Filing that would prove nothing.
  filed-enough:
    You have all the filings you need.
  bar-filed:
    You draw the file along the edge of the bar until there is a small bright heap of filings. The groove underneath is a paler yellow than it ought to be.
  gas-hisses:
    You swing the lever over. The pipes tick, all the way up through the house.
  pressure-moves:
    There is a knock somewhere in the pipes.
  no-gas:
    You turn the cock, and nothing comes. The gas is off at the meter.
  cock-opened:
    You open the cock a quarter turn.
  cock-closed:
    You close the cock a quarter turn.
  no-higher:
    It will go no higher.
  already-out:
    It is out already.
  no-cock:
    That does not turn up or down.
  flame-out:
    The flame goes out.
  flame-low:
    The flame burns low and yellow.
  flame-blue:
    The flame draws up to a steady blue.
  flame-roaring:
    The flame leaps up, roaring.
  burner-is-out:
    An iron burner with a brass cock, and a ring on top for one vessel. It is out. You can turn it up or down a step at a time.
  burner-is-low:
    The burner is low and yellow, and would hardly warm a cup.
  burner-is-blue:
    The burner has a steady blue flame.
  burner-is-roaring:
    The burner is roaring, and too hot for anything you want to keep.
  nothing-to-drain:
    There is nothing to be gained by emptying that.
  flask-is-empty:
    There is nothing in it.
  not-with-gold-in:
    That would be pouring your evidence down the sink.
  empty-at-sink:
    Not on the floor. There is a sink in the Scullery.
  flask-emptied:
    You pour it away with the tap running. It leaves a greasy film behind.
  flask-simmers:
    The acid simmers under a blue flame, and the filings grow smaller.
  flask-climbs:
    The acid climbs the neck of the flask. Another moment of that and it will be over the top.
  flask-done:
    The last bright speck goes. Everything that was in the filings is in the acid now.
  flask-boils-over:
    The flask boils over. Acid and evidence run hissing down the burner, and you will have to begin again from the bar.
  dips-left:
    The beam settles low on the left. It wants more weight on the right.
  dips-right:
    The beam settles low on the right. That is too much weight.
  lies-level:
    The beam comes dead level. You add up the weights and write the figure in your notebook.
  bertie-takes-flask:
    Bertie takes the flask over to the sink.
  bertie-bun:
    Bertie reads the paper, looks at you, and eats the bun in three bites. "I'll do you a flask you can't see," he says.
  bertie-thanked:
    "What for?" says Bertie, but he stands up straighter.
  bertie-scolded:
    Bertie says nothing. He says it for some time.
  flask-back-clean:
    Bertie sets the flask on the draining board. It shines.
  flask-back-filmed:
    Bertie sets the flask on the draining board. There is still a film in it.
  bertie-speaks-cheerful:
    "Got anything else wants washing?" says Bertie. "I'm good at it today."
  bertie-speaks-sulky:
    "I know," says Bertie, before you have said anything. "The labels. I know."
  bertie-speaks-ordinary:
    "Afternoon, miss," says Bertie.
  bertie-labels:
    "Dr Roth said wash the bottles. She never said not the labels."
  bertie-washing:
    "Give it here, then, and I'll wash it. It comes out how it comes out."
  manners-wasted:
    There is no answer.
  quarles-helps:
    Mr Quarles offers to explain the whole thing to the magistrate himself, to save you the trouble.
  quarles-resisted:
    Dr Roth gives Mr Quarles the look she keeps for cracked glass.
  quarles-no-key:
    "The strong room? My dear young lady, it is full of dust. Let me save you the trouble."
  quarles-key-given:
    "You have it," says Mr Quarles.
  quarles-cold:
    "You threatened me a moment ago," says Mr Quarles. But he has seen the name, and he cannot stop looking at the clock.
  quarles-nods:
    Mr Quarles nods, and says nothing.
  quarles-evades:
    "Mrs Pell. Yes. A shareholder," says Mr Quarles. "One of many."
  quarles-gives-way:
    "Three children," says Mr Quarles. "She brought it in a biscuit tin." He puts the iron key in your hand and does not look at you.
  quarles-on-bar:
    "The finest bar in the county. I should hate to see it scratched."
  quarles-offers:
    "Miss Vance! I have taken the liberty," says Mr Quarles, and holds out a paper packet. "Filings, ready cut from the bar, to spare you the cellar. Will you have them?"
  quarles-hands-packet:
    "Always glad to help science," says Mr Quarles, and the packet is in your hand.
  quarles-refused:
    "As you like," says Mr Quarles, and puts it back in his pocket. "One tries to be of use."
  quarles-unanswered:
    Mr Quarles goes on holding out the packet.
  quarles-smiles:
    Mr Quarles smiles, and consults his watch.
  quarles-stiffens:
    "I shall remember that you said that," says Mr Quarles, and his face shuts like a door.
  quarles-flattered:
    Mr Quarles is delighted, and gives you nothing.
  finch-ready:
    "I'm told there is something to hear," says Magistrate Finch. "I ought to warn you that I'm not quick."
  finch-tea:
    Magistrate Finch drinks it to the leaves and looks at them fondly. "Now I can listen to anything," he says, and gives you back the cup.
  finch-muddled:
    "Regia," says Magistrate Finch. "Yes. And that would be the, ah." He looks at his hat as though the answer were in it. "I'm so sorry. I could think better with some tea."
  finch-not-yet:
    "I'm very fond of tea," says Magistrate Finch. "Is that the proof?"
  finch-too-muddled:
    "Tea," says Magistrate Finch, with longing. "I wish I had some. I can't seem to take anything in."
  finch-begins:
    "Suppose the bar is a pot of tea," you say. He sits forward.
  finch-nods:
    Magistrate Finch nods, and gets hold of it, and nods again.
  finch-waits:
    Magistrate Finch waits for you, with his finger in the air to mark the place.
  finch-one:
    "I put seventy-five grains into the pot," you say. "Leaves and all, weighed first." "Weighed first," says Magistrate Finch. "I have that."
  finch-two:
    "The acid is only the hot water. It takes up everything, and then I strain it, and the gold is the leaves. It is all that stays behind." "The leaves," says Magistrate Finch. "Yes. Go on."
  finch-three:
    "And then I weighed the leaves," you say, and put your notebook in front of him.
  finch-coach:
    "It goes at five, and I must be on it," says Magistrate Finch. "I am sorry about that."
  finch-judges:
    He puts one finger on seventy-five and one on three, and looks from one to the other. "Then it was nearly all water," he says slowly. He closes the notebook. "Mr Quarles will not be selling any more shares." He leaves on the five o'clock coach, and he leaves the judgment behind him, signed.
  finch-fooled:
    He puts one finger on seventy-five and one on seventy-five. "But they are the same," he says, and beams. "Then it is all gold, and Mr Quarles is an honest man." At the back of the room Mr Quarles says how glad he was to help.
  primer-tests:
    Litmus reddens in acids and turns blue in alkalis. Silver solution makes a white cloud in spirits of salt. Copper fumes brown in aqua fortis. Oil of vitriol blackens wood.
  primer-regia:
    Neither spirits of salt nor aqua fortis will dissolve gold, but the two together will. The mixture is called aqua regia.
  primer-copperas:
    Copperas throws gold out of solution as a brown powder.
  no-tea-here:
    The tea is in the urn, and the urn is in the Staff Room.
  already-full:
    It is full already.
  tea-poured:
    You fill the cup at the urn. A few leaves come with it.
  cannot-fill:
    There is no filling that.
  no-such-test:
    That would test your patience and nothing else.
  cannot-test:
    There is nothing in that to test.
  bottles-stay:
    "They stay on the bench until they have names," says Dr Roth.
  never-taste:
    "We do not taste reagents and we do not sniff them." It is Dr Roth's rule, and you can hear her say it whether she is in the room or not. "The last man who did is under a very nice stone."
  not-lunch:
    You have had worse ideas, but not today.
  litmus-red:
    The violet slip turns red. An acid, then.
  litmus-blue:
    The violet slip turns blue. An alkali.
  litmus-violet:
    The violet slip stays violet, and wet.
  silver-cloud:
    The drop of silver goes in clear and blooms into a thick white cloud.
  silver-clear:
    The drop of silver goes in clear and stays clear.
  copper-fumes:
    The wire fizzes, the liquid goes green, and a curl of brown fume climbs off it. You put the stopper back quickly.
  copper-dull:
    The wire comes out as bright as it went in.
  splint-black:
    The splint blackens as if it had been held in a fire.
  splint-wet:
    The splint comes out wet, and that is all.
  roth-counts:
    Dr Roth walks along the five labelled bottles. "Wrong, in {number:wrong} places. I shall not say which. Test again."
  roth-examines:
    "Correct, all five," says Dr Roth. "Now, before you go near my fume cupboard. You are to make aqua regia. Which acid goes into the flask first?"
  roth-right:
    "Spirits of salt," says Dr Roth, "and the aqua fortis after it, slowly. You may use the Fume Room."
  roth-wrong:
    "Then it spits, and you lose an eye. The salt is the greater part, and it goes in first. I shall ask again. Which acid goes first?"
  roth-waits:
    Dr Roth waits. She is good at it.
  roth-asks-again:
    "Which acid goes into the flask first?" says Dr Roth.
  roth-question-stands:
    "My question still stands, Miss Vance," says Dr Roth. "Ask me about it when you have an answer."
  roth-gives-leave:
    Dr Roth goes back to her own bench, which means that you may begin.

before the game starts
  change the player to Nora Vance
