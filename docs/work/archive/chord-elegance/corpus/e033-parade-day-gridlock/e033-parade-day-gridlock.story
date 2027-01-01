story
  title: Gridlock
  id: e033-parade-day-gridlock
  story-version: 1.0.0
  ifid: D16809D6-55D7-4E47-947B-8338FDFCB7D0
  states: carrying, delivered
  use scoring
    rank "Pedestrian" at 0
    rank "Runner" at 25
    rank "Courier" at 55
    rank "Legend of the Tellingford Road Network" at 80
  authors:
    The Chord Elegance Corpus
  description: A donor heart, a parade, and an elephant who has made other plans.
  on every turn while the player is in the Parade Ground and one chance in 6
    phrase band-heard
  end on
  prologue:
    The 10.14 from the coast is on time, which is the last thing today that will be. A guard hands you down a white box the size of a hatbox. Inside it, packed in ice and wired to a small patient pump, is a human heart, and it is beating.

    St Brannoc's Hospital is two miles away across the river. There should be an ambulance waiting. There is, instead, a parade.

define mood sulking like angry
define mood beaming like cheerful, but brighter
define mood frightened like anxious, but darker
define personality effusive
define personality careful

## The ice is counted down by one each turn. These three bands are what people notice.

define condition has-box: the player has the cold box

define condition box-cold: the cold box's ice is more than 36
define condition box-cool: the cold box's ice is at most 36 and the cold box's ice is more than 18
define condition box-warm: the cold box's ice is at most 18

remove from action sleeping
  sleep

define action thanking
  grammar
    thank or praise or compliment the target
  the target must be visible
  otherwise refuse nobody-to-thank

define action scolding
  grammar
    order or scold or insult the target
    order the target to the request
  the request takes the rest of the line
  the target must be visible
  otherwise refuse nobody-to-scold

define action icing
  grammar
    ice or pack or fill or cool the target
    pack or fill or cool the target with [the] ice
  the target must be reachable
  otherwise refuse not-worth-icing

define condition near-ice: the player is in the Fish Market or the player is in the Tea Urn

define trait needs-ice
  on the player icing
    refuse when not-near-ice: no-ice-here
    set the cold box's ice to 60
    phrase odile-ices when the player is in the Fish Market
    phrase you-pack-the-box when the player is in the Tea Urn
  end on
end trait

define condition not-near-ice: not near-ice

define action mending
  grammar
    mend or fix or repair the target
  the target must be reachable
  otherwise refuse nothing-to-mend

define action telephoning
  grammar
    call or phone or telephone or ring the target
  the target must be visible
  otherwise refuse not-in-the-phone

## Everyone in Tellingford can be thanked or shouted at. What each makes of it is their own affair.

define trait sociable
  on the player thanking
    phrase you-say-thanks
  end on

  on the player scolding
    phrase you-raise-your-voice
  end on
end trait

define trait on-the-line
  on the player telephoning
    phrase line-is-open
  end on
end trait

create the North Bank
  a region

  after the player entering, once
    phrase north-bank-sounds
  end after

create the Station Concourse
  a room
  in the North Bank
  south to the Forecourt

  Iron pillars, a glass roof and a floor worn into hollows by a century of people who were late. The departures board has given up and says only PARADE. The way out to the city is south.

create the departures board aka board
  a thing, singular, scenery
  in the Station Concourse

  It has said PARADE since seven this morning, as if that were a destination.

create the pillars
  a thing, plural, scenery
  in the Station Concourse

  Painted green, and cold enough to lean a feverish forehead on.

create the Forecourt
  a room
  in the North Bank
  admits: the bicycle
  south to the Viaduct Road
  south is blocked while the player is not in the bicycle: too-far-to-walk

  A wide half-moon of paving where the ambulance ought to be. A rack stands by the station wall. The Viaduct Road strides off to the south on forty brick arches, closed to motors and empty to the horizon.

create the bicycle rack aka rack
  a thing, singular, scenery
  in the Forecourt

  A row of steel hoops, bent by people who thought they could reverse.

create the bicycle aka bike, cycle
  a vehicle, singular
  in the Forecourt
  movement: streets
  carries: on
  drive: player
  commands: compass

  A courier company bicycle, yellow where it is not rust, with a shelf on the front exactly as wide as a cold box.

create the Viaduct Road
  a room
  score rode-the-viaduct worth 5
  in the North Bank
  admits: the bicycle
  south to Five Ways

  Forty arches of Victorian brick, with the whole city laid out on both sides. Down there you can see bunting, a stopped river of floats, and something large and grey standing where nothing large and grey should be. The road runs from the station in the north to Five Ways in the south.

  after the player entering
    award rode-the-viaduct
  end after

create Five Ways
  a room
  in the North Bank
  admits: the bicycle
  west to the Fish Market
  east to the Linden Road Stop

  Five roads meet here and none of them is speaking to the others. A policeman stands on an upturned crate in the middle of it all. The fish market is west, the bus stop on Linden Road is east, and the viaduct climbs away to the north.

create the crate
  a supporter, singular, scenery
  in the Five Ways

  An upturned lemonade crate. It gives him another nine inches of authority.

create the stopped traffic aka cars, vans, traffic
  a thing, singular, scenery
  in the Five Ways

  Two milk vans, a hearse, a wedding car with the bride asleep in it, and a man on a horse who may be with the parade or may not.

create the Fish Market
  a room
  in the North Bank
  admits: the bicycle

  Striped awnings, wet stone, and long tables of fish laid out on hills of crushed ice. The market is the only place in the city open for ordinary business. Five Ways is back to the east.

create the crushed ice aka ice
  a thing, singular, scenery
  in the Fish Market

  Clean, hard and blue-white. Odile will not have it touched by anybody but Odile.

  on the player taking
    refuse ask-odile-first
  end on

  on the player asking_for
    set the cold box's ice to 60 when has-box
    phrase odile-ices when has-box
    phrase odile-no-box when not has-box
  end on

create the fish
  a thing, singular of fish, scenery
  in the Fish Market

  They have the glazed, astonished look of people watching a parade.

create the Linden Road Stop
  a room
  in the North Bank

  A glass shelter, a timetable that is now a work of fiction, and room at the kerb for one bus. Five Ways is back to the west.

create the timetable
  a thing, singular, readable, scenery
  in the Linden Road Stop

  Number 9, Linden Road to Barrier Lane, every ten minutes. Somebody has added in pencil: HA.

create the city bus aka bus, number 9, number 9 bus
  a vehicle, singular of city buses
  in the Linden Road Stop
  movement: line
  carries: in
  drive: control
  stops: the Linden Road Stop, Barrier Lane
  direction: both
  pace: 3 turns

  A cream and green single-decker with its engine running and its driver doing the crossword. There is a bell cord above the seats.

  after the player entering
    phrase driver-waits when not dunne-is-pleased and the city bus is at the Linden Road Stop
    phrase driver-box when dunne-is-pleased and not has-box
    start the city bus when bus-may-go
    start bus-ride when bus-may-go
    phrase bus-pulls-out when bus-may-go
  end after

define condition dunne-is-pleased: Officer Dunne is radiant

define condition on-foot: the player is not in the bicycle and the player is not in the city bus and the player is not in the dragon float

define condition bus-may-go: dunne-is-pleased and has-box and the city bus is at the Linden Road Stop

define timer bus-ride
  corner
    The bus swings past a bakery, two bandstands and a street of people waving at it by mistake.
  crawl
    The bus creeps round a stranded float in the form of a teapot. The teapot's crew salute.
end timer

create the bell cord aka cord, bell
  a thing, singular, scenery, pullable
  in the city bus

  A cord along the ceiling, worn shiny in the middle.

  on the player pulling
    refuse when the city bus is under way: bell-under-way
    refuse when the city bus is at the Linden Road Stop: bell-not-needed
    start the city bus
    start bus-ride
    phrase bell-rung
  end on

create the biscuit tin aka tin, biscuits
  a thing, singular
  score gave-the-gift worth 10
  in the city bus

  A round tin with a kitten on the lid and a red ribbon tied round it in a bow. Somebody left it behind on the number 9. It rattles like shortbread.

  after the player giving
    change the mayor to gifted when the mayor has the biscuit tin
    award gave-the-gift when the mayor has the biscuit tin
    phrase mayor-has-her-gift when the mayor has the biscuit tin
    phrase not-for-giving when not the mayor has the biscuit tin
    move the biscuit tin to the courier when not the mayor has the biscuit tin
  end after

create Officer Dunne aka dunne, officer, policeman, constable
  a person, proper, sociable, stubborn
  pronouns he
  in the Five Ways
  mood sulking
  states, reversible: grudging, radiant
  counter goodwill starts 1 between 0 and 3
  score won-over-dunne worth 10

  A tall policeman in white gloves, directing traffic from the top of a crate. He directs it entirely by feeling.

  phrase detail while not dunne-is-pleased:
    At present the feeling is that nobody deserves to go anywhere.
  phrase detail while dunne-is-pleased:
    At present the feeling is that everybody is wonderful and should be waved at.

  after the player thanking
    raise Officer Dunne's goodwill by 1
    phrase dunne-basks when dunne-is-pleased
    phrase dunne-softens when Officer Dunne's goodwill is less than 2
    phrase dunne-wavers when Officer Dunne's goodwill is at least 2 and Officer Dunne's goodwill is less than 3
    phrase dunne-admits when Officer Dunne's goodwill is at least 3 and not dunne-is-pleased
    award won-over-dunne when Officer Dunne's goodwill is at least 3
    change mood to beaming when Officer Dunne's goodwill is at least 3
    change Officer Dunne to radiant when Officer Dunne's goodwill is at least 3
  end after

  after the player scolding
    lower Officer Dunne's goodwill by 1
    change mood to sulking
    change Officer Dunne to grudging
    phrase dunne-folds-arms
  end after

define greetings for Officer Dunne
  first time:
    phrase dunne-hello-cross when not dunne-is-pleased
    phrase dunne-hello-glad when dunne-is-pleased
  on return:
    phrase dunne-again-cross when not dunne-is-pleased
    phrase dunne-again-glad when dunne-is-pleased
end greetings

define topics for Officer Dunne
  about "the bus", "number 9", "traffic", "linden road":
    phrase dunne-bus-cross when not dunne-is-pleased
    phrase dunne-bus-glad when dunne-is-pleased
  about "the heart", "box", "cold box", "hospital":
    phrase dunne-heart-cross when not dunne-is-pleased
    phrase dunne-heart-glad when dunne-is-pleased
  about "the elephant", "duchess":
    phrase dunne-elephant
  about "the parade":
    phrase dunne-parade
end topics

define manner for Officer Dunne
  when not dunne-is-pleased:
    beat "He stops a pram, on principle."
    beat "He adjusts one glove and does not look at you."
  when dunne-is-pleased:
    beat "He waves on two lanes at once and somehow nobody is hurt."
    beat "He salutes the hearse."
end manner

create Odile aka fishmonger
  a person, proper, sociable, generous
  pronouns she
  in the Fish Market
  mood content
  score iced-the-box worth 5

  A broad woman in a rubber apron with a scoop through her belt like a sword.

  after the player thanking
    phrase odile-thanked
  end after

  after the player scolding
    phrase odile-scolded
  end after

define greetings for Odile
  first time: phrase odile-hello
  on return: phrase odile-again
end greetings

define topics for Odile
  about "ice", "scoop", "heart", "box", "cold box":
    set the cold box's ice to 60 when has-box
    award iced-the-box when has-box
    phrase odile-ices when has-box
    phrase odile-no-box when not has-box
  about "fish":
    phrase odile-fish
  about "the elephant", "duchess":
    phrase odile-elephant
  about "the policeman", "dunne", "officer dunne":
    phrase odile-dunne
end topics

create the cold box aka box, heart
  a thing, singular, needs-ice
  counter ice starts 60 between 0 and 60

  White, square and humming. DONOR ORGAN is printed on four sides in red. Through the handle you can feel it, very faintly: two beats and a rest, two beats and a rest.

  phrase detail while box-cold:
    The gauge on the lid stands in the blue. The ice is good.
  phrase detail while box-cool:
    The gauge on the lid has slipped into the green. The ice is half gone.
  phrase detail while box-warm:
    The gauge on the lid is in the red, and you can hear water moving. The ice is nearly gone.

  on the player opening
    refuse only-the-surgeon
  end on

  after the player giving
    lower the cold box's ice by 15 when the mayor has the cold box
    set the cold box's ice to 8 when the cold box's ice is less than 8 and the mayor has the cold box
    phrase mayor-lifts-the-lid when the mayor has the cold box
    phrase box-comes-back when not the mayor has the cold box
    move the cold box to the courier
  end after

  on every turn
    lower the cold box's ice by 1
    lose heart-lost when the cold box's ice is at most 0
  end on

create the telephone aka phone
  a container, singular, transparent, open-inventory

  A company telephone in a rubber case. The line to St Brannoc's has been open since the station, and Yvette is on the other end of it.

  on the player dropping, giving, inserting
    refuse keep-the-phone
  end on

create Yvette aka surgeon, doctor
  a person, proper, sociable, on-the-line, scenery
  pronouns she
  in the Station Concourse
  mood calm
  states, reversible: unworried, warned, alarmed

  You have never seen her. She sounds like someone who irons things that do not need ironing.

  goal first-call, high
    say yvette-first-call to the player
  end goal

  on every turn
    move Yvette here when on-foot
    move Yvette to the bicycle when the player is in the bicycle
    move Yvette to the city bus when the player is in the city bus
    move Yvette to the dragon float when the player is in the dragon float
  end on

  on every turn while box-cold and Yvette is not unworried
    change Yvette to unworried
    change mood to calm
  end on

  on every turn while box-cool and Yvette is unworried
    change Yvette to warned
    phrase yvette-half-gone
  end on

  on every turn while box-warm and Yvette is not alarmed
    change Yvette to alarmed
    change mood to frightened
    phrase yvette-nearly-gone
  end on

  after the player thanking
    phrase yvette-thanked
  end after

  after the player scolding
    phrase yvette-scolded
  end after

define greetings for Yvette
  first time: phrase yvette-hello
  on return: phrase yvette-again
end greetings

define topics for Yvette
  about "ice", "box", "cold box":
    phrase yvette-ice
  about "heart":
    phrase yvette-heart
  about "patient", "hospital":
    phrase yvette-patient
  about "bridge", "river", "steps", "river steps":
    phrase yvette-bridge
  about "the elephant", "duchess":
    phrase yvette-elephant
  about "the policeman", "dunne", "officer dunne", "bus":
    phrase yvette-dunne
  about "the mayor", "gift":
    phrase yvette-mayor
  about "the lobster", "costume", "parade", "float":
    phrase yvette-lobster
end topics

define manner for Yvette
  when Yvette is not alarmed:
    beat "You hear a pen click, once."
    beat "Behind her, somebody is counting instruments."
  when Yvette is alarmed:
    beat "Her voice has gone short and flat."
    beat "She has stopped clicking the pen."
end manner

create Barrier Lane
  a room
  south to the Assembly Yard
  south is blocked while the road barrier is lowered: barrier-is-down

  first time
    The lane ends at a steel road barrier taller than you are, with a keypad on its post. Beyond it, to the south, is the sound of several thousand people being cheerful on purpose. A young steward in an orange waistcoat has been put in charge of the barrier, and it shows.

  A lane of parked vans that ends, to the south, at a steel road barrier with a keypad on its post. The number 9 turns round here.

create the road barrier aka barrier, gate
  a thing, singular, scenery
  in the Barrier Lane
  states: lowered, raised

  Red and white, and built to stop a lorry.

  phrase detail while the road barrier is lowered:
    It is down.
  phrase detail while the road barrier is raised:
    It is up, and seems surprised about it.

  on the player opening
    refuse barrier-wants-code
  end on

create the keypad
  a thing, singular, scenery
  in the Barrier Lane

  Twelve rubber buttons and a small red light. It wants somebody to type a code.

define action keying
  grammar
    type or key the code
    type or key the code on [the] keypad
  the code is a topic
  the player must see the keypad: no-keypad
  score opened-the-barrier worth 10
  about "4471":
    change the road barrier to raised
    award opened-the-barrier
    phrase barrier-rises
  otherwise refuse wrong-code

create Colm aka steward
  a person, proper, sociable, careful, slightly cowardly
  temperament duty over desire
  pronouns he
  in the Barrier Lane
  mood nervous
  carries the clipboard

  About nineteen, in a waistcoat meant for someone wider. He holds a clipboard flat against his chest with both arms, as if it might be cold.

  after the player thanking
    phrase colm-thanked
  end after

  after the player scolding
    phrase colm-scolded
  end after

create the clipboard aka list
  a thing, singular, readable
  states: hugged, turned

  on the player examining, reading
    phrase clipboard-hugged when the clipboard is hugged
    phrase clipboard-turned when the clipboard is turned
  end on

  on the player taking
    refuse clipboard-is-his
  end on

define greetings for Colm
  first time: phrase colm-hello
  on return:
    phrase colm-again when not is-lobster
    phrase colm-lobster when is-lobster
end greetings

define topics for Colm
  about "the code", "barrier", "keypad", "gate":
    phrase colm-code
  about "my name", "name", "list", "clipboard", "me":
    change the clipboard to turned
    phrase colm-looks-you-up
  about "the heart", "box", "cold box", "hospital":
    phrase colm-heart
  about "the elephant", "duchess":
    phrase colm-elephant
end topics

create the Parade Ground
  a region

  after the player entering, once
    phrase parade-sounds
  end after

create the Assembly Yard
  a room
  in the Parade Ground
  east to the Costume Tent
  west to the Tea Urn
  south to the Grand Parade
  south is blocked while the Grand Parade is packed: parade-is-packed

  A lorry park, on every other day of the year. Today the floats are drawn up nose to tail, waiting for their turn at the Grand Parade to the south. There is a striped costume tent to the east and a tea urn, under its own small awning, to the west. Barrier Lane is back to the north.

create the waiting floats aka floats
  a thing, plural, scenery
  in the Assembly Yard

  A giant boot, a cardboard cathedral, and the Tellingford Dental Society's enormous smile.

create the Costume Tent
  a room
  in the Parade Ground

  Canvas, trestle tables, and the smell of hot glue. The rails have been picked bare by several thousand people who got up earlier than you did. The yard is back to the west.

create the costume rails aka rails, rail
  a thing, plural, scenery
  in the Costume Tent

  Bare hangers. Everybody wanted to be a pirate.

create the lobster costume aka lobster, costume
  a thing, singular, wearable
  in the Costume Tent

  Scarlet, padded, and as wide as a wardrobe, with claws you can work a telephone in if you are patient. It was left because nobody else could face it.

  on the player giving
    refuse nobody-wants-the-lobster
  end on

create the reel of wire aka wire, reel
  a thing, singular of reels of wire
  in the Costume Tent

  Good stiff florist's wire.

  on the player taking
    refuse wire-is-spoken-for
  end on

create the Tea Urn
  a room
  in the Parade Ground

  An awning, a trestle, and an urn the size of a font, kept boiling for the marchers. The yard is back to the east.

create the silver urn aka urn
  a thing, singular, scenery
  in the Tea Urn

  It has been making the same tea since the coronation of somebody.

create the tub of ice aka ice, tub
  a thing, singular of tubs of ice
  in the Tea Urn

  Clean ice, a hundredweight of it with bottles of lemonade standing in it, and a card propped against the side: HELP YOURSELF.

  after the player taking
    move the tub of ice to the Tea Urn
    set the cold box's ice to 60 when has-box
    phrase you-pack-the-box when has-box
    phrase cold-hands when not has-box
  end after

create the parade programme aka programme, program
  a thing, singular, readable
  in the Tea Urn

  A folded sheet. ORDER OF MARCH: teapot, boot, cathedral, dentists, dragon. Under that, in capitals: NOBODY RIDES WITHOUT A COSTUME. And under that: ALL FLOATS HALT AT THE TOWN HALL FOR THE PRESENTATION OF A GIFT TO THE MAYOR.

create the paper cup of tea aka tea, cup, paper cup
  a thing, singular of paper cups of tea, drinkable
  in the Tea Urn

  Brown, scalding and free.

create the dragon float aka dragon, float
  a vehicle, singular
  in the Assembly Yard
  score rode-in-the-parade worth 15
  movement: line
  carries: in
  drive: control
  stops: the Assembly Yard, the Grand Parade, the Town Hall Square, the Bridge Approach
  direction: one-way
  pace: 1 turn

  Thirty feet of green silk and gold paint over a milk lorry, with a seat between the shoulders.

  on the player examining
    first time
      phrase dragon-first-seen
  end on

  on the player entering
    the player must wear the lobster costume: marshal-lifts-you-off
    refuse when Bao is not willing: bao-has-not-offered
  end on

  after the player entering
    start the dragon float
  end after

  on every turn while dragon-in-square and the mayor is waiting
    stop the dragon float
  end on

  on every turn while dragon-in-square and the Grand Parade is packed
    change the Grand Parade to cleared
    award rode-in-the-parade
    phrase float-halts
  end on

define condition dragon-in-square: the dragon float is at the Town Hall Square

create the dragon's jaw aka jaw, mouth
  a thing, singular, scenery, mendable
  in the Assembly Yard
  states: hanging, wired

  The lower half of the dragon's head, with a great many teeth.

  phrase detail while the dragon's jaw is hanging:
    It is hanging off at one side, which gives the dragon a look of having just been told something.
  phrase detail while the dragon's jaw is wired:
    It is wired up tight, and snaps when the lorry goes over a bump.

define trait mendable
  on Bao mending
    change the dragon's jaw to wired
    change Bao to ready
    phrase bao-mends-the-jaw
  end on
end trait

create Bao
  a person, proper, sociable, stubborn, generous
  pronouns he
  in the Assembly Yard
  mood anxious
  states: busy, ready, willing

  A small, quick man in green overalls with silk scales sewn down the arms. He built the dragon himself, over eleven months, in a garage meant for a smaller dragon.

  phrase detail while the dragon's jaw is hanging:
    He is worried about its jaw.
  phrase detail while the dragon's jaw is wired:
    He keeps looking south, at the parade he is supposed to be in.

  goal mend-the-jaw, high
    active when the player is in the Parade Ground
    move to the Costume Tent
    take the reel of wire
    move to the Assembly Yard
    mend the dragon's jaw
  end goal

  when Bao moves
    phrase bao-leaves-the-yard when the player is in the Assembly Yard and Bao is in the Costume Tent
    phrase bao-enters-the-tent when the player is in the Costume Tent and Bao is in the Costume Tent
    phrase bao-leaves-the-tent when the player is in the Costume Tent and Bao is in the Assembly Yard
    phrase bao-comes-back when the player is in the Assembly Yard and Bao is in the Assembly Yard
  end when

  after the player thanking
    phrase bao-thanked
  end after

  after the player scolding
    phrase bao-scolded
  end after

define greetings for Bao
  first time:
    phrase bao-busy when Bao is busy
    phrase bao-asks when Bao is ready
    phrase bao-is-driving when Bao is willing
    then asks ride-offer
  on return:
    phrase bao-busy when Bao is busy
    phrase bao-asks when Bao is ready
    phrase bao-is-driving when Bao is willing
    then asks ride-offer
end greetings

define topics for Bao
  about "ride", "lift", "seat", "parade", "float", "dragon", "dragon float":
    phrase bao-busy when Bao is busy
    phrase bao-asks when Bao is ready
    phrase bao-is-driving when Bao is willing
    then asks ride-offer
  about "jaw", "wire":
    phrase bao-on-the-jaw
  about "costume", "lobster":
    phrase bao-on-costumes
  about "heart", "box", "cold box", "hospital":
    phrase bao-on-the-heart
  about "the mayor", "gift":
    phrase bao-on-the-mayor
  about "the elephant", "duchess":
    phrase bao-on-the-elephant
end topics

define exchange ride-offer for Bao, assertive
  answer "yes", "yes please", "aye", "please", "ok":
    phrase bao-not-yet when Bao is busy
    phrase bao-says-get-on when Bao is ready
    phrase bao-is-driving when Bao is willing
    move Bao to the dragon float when Bao is ready
    change Bao to willing when Bao is ready
  answer "no", "no thanks", "not yet":
    phrase bao-shrugs
end exchange

create the Grand Parade
  a room
  in the Parade Ground
  south to the Town Hall Square
  states: packed, cleared

  The widest street in Tellingford, hung with flags from every window and ankle deep in paper streamers. The crowds stand twelve deep behind ropes. The street runs from the assembly yard in the north to the Town Hall in the south.

create the streamers aka paper streamers, flags
  a thing, plural, scenery
  in the Grand Parade

  Every colour, and already mostly grey.

create the crowd aka crowds, people
  a thing, singular, scenery
  in the Grand Parade and the Town Hall Square

  They cheer anything that moves. They have been cheering a street sweeper.

create the paper flag aka flag
  a thing, singular
  in the Grand Parade

  A small paper flag on a stick, with the city arms: a bridge, shut.

create the Town Hall Square
  a room
  in the Parade Ground
  west to the Town Hall Steps
  east to the Fountain Garden
  south to the Bridge Approach
  south is blocked while the mayor is waiting: square-is-roped-off

  first time
    The whole city has been saving itself up for this square. There are flags, there are balconies, there is a brass band on every corner playing something slightly different, and in the middle of it all is the mayor, with her arms already open. The Town Hall steps are west, the fountain garden is east, and the bridge is somewhere behind the ropes to the south.

  Flags, balconies and four brass bands. The Town Hall steps are west, the fountain garden is east, the parade route runs back to the north, and the road goes south to the bridge.

create the brass band aka band, bands, brass bands
  a thing, singular, scenery
  in the Town Hall Square

  Each has decided that the others will stop first.

create the mayor
  a person, sociable, very vain, generous, effusive
  temperament love over duty
  pronouns she
  in the Town Hall Square
  mood cheerful
  states: waiting, gifted

  A stately woman in a gold chain and a very tall hat, smiling as if she had personally arranged the sky.

  phrase detail while the mayor is waiting:
    Her eyes keep going to your box.
  phrase detail while the mayor is gifted:
    She is holding a biscuit tin with a kitten on it, and will not be parted from it.

  influence bonhomie, passive, room
    makes mood cheerful
    phrase bonhomie-spreads on witnessed
  end influence

  after the player thanking
    phrase mayor-thanked
  end after

  after the player scolding
    phrase mayor-scolded
  end after

define greetings for the mayor
  first time:
    phrase mayor-hello
  on return:
    phrase mayor-again-waiting when the mayor is waiting
    phrase mayor-again-gifted when the mayor is gifted
end greetings

define topics for the mayor
  about "gift", "present", "tradition", "float", "parade":
    phrase mayor-on-the-gift when the mayor is waiting
    phrase mayor-again-gifted when the mayor is gifted
  about "box", "cold box", "heart", "hospital":
    phrase mayor-on-the-box when the mayor is waiting
    phrase mayor-on-the-heart when the mayor is gifted
  about "the elephant", "duchess":
    phrase mayor-on-the-elephant
  about "bridge", "river":
    phrase mayor-on-the-bridge
  about "lobster", "costume":
    phrase mayor-on-the-lobster
end topics

define initiative for the mayor
  on silence, when the mayor is waiting:
    phrase mayor-looks-at-the-box
end initiative

create the Town Hall Steps
  a room
  in the Parade Ground

  Wide stone steps with a red carpet down the middle and two bronze lions, one at each side, wearing paper hats. From up here you can see the bridge to the south with a line of tape across it. The square is back to the east.

create the bronze lions aka lions, lion, paper hats
  a thing, plural, scenery
  in the Town Hall Steps

  They have the dignity of animals who do not know about the hats.

create the paper hat aka hat
  a thing, singular, wearable
  in the Town Hall Steps

  One that a lion has shrugged off. It says HOORAY.

create the Fountain Garden
  a room
  in the Parade Ground

  Clipped hedges round a stone fountain. The water has gone down a good deal this morning, and there are footprints in the flower beds the size of dinner plates. The square is back to the west.

create the fountain
  a thing, singular, scenery
  in the Fountain Garden

  A stone boy pours water out of a stone fish. There is less in the basin than there should be.

create the footprints aka flower beds, prints
  a thing, plural, scenery
  in the Fountain Garden

  Round, deep, and in no hurry.

create Duchess aka elephant
  a person, proper, sociable, wanderer with allowed-rooms [the Fountain Garden, the Town Hall Square, the Bridge Approach] and move-chance 20 and announces-movement true
  pronouns she
  in the Bridge Approach
  mood content

  Enormous, grey and calm, with a tasselled cloth over her back.

  on the player examining
    first time
      phrase duchess-first-seen
  end on

  on every turn while Duchess is here and one chance in 3
    phrase duchess-does-something
  end on

  after the player thanking
    phrase duchess-thanked
  end after

  after the player scolding
    phrase duchess-scolded
  end after

create the Bridge Approach
  a room
  in the Parade Ground
  south is blocked: bridge-is-shut
  down is blocked while lobster-at-the-gap: lobster-too-wide
  down to the River Steps while the bunting is parted

  The road narrows between two stone lamps and runs out on to the bridge to the south, or would, if there were not three lines of tape and an engineer's hut across it. A long wall of bunting has been hung along the river side. The square is back to the north.

  phrase detail while the bunting is parted:
    Through a gap in the bunting a flight of steps goes down to the water.

define condition is-lobster: the player wears the lobster costume

define condition lobster-at-the-gap: is-lobster and the bunting is parted

create the bunting aka gap
  a thing, singular of buntings, scenery
  in the Bridge Approach
  states: hanging, parted
  score found-the-steps worth 10

  Hundreds of small triangles on strings, hung from post to post.

  after the player examining, searching, pulling, pushing
    change the bunting to parted
    award found-the-steps
    phrase bunting-parts
  end after

create the tape aka hut, engineer's hut, bridge
  a thing, singular, scenery
  in the Bridge Approach

  BRIDGE CLOSED, says the tape, and a card in the window of the hut adds: LOAD LIMIT ONE ELEPHANT. NOBODY ELSE UNTIL SHE HAS MADE UP HER MIND.

create the River Bank
  a region

  after the player entering, once
    phrase river-sounds
  end after

create the River Steps
  a room
  in the River Bank
  up to the Bridge Approach
  down to the Towpath

  Narrow green stairs between the river wall and the back of the bunting. The noise of the parade goes over your head like weather. A few old cigarette ends lie in a neat row on one step. The towpath is down at the bottom.

create the cigarette ends aka cigarettes
  a thing, plural, scenery
  in the River Steps

  All the same brand, all put out with great precision.

create the Towpath
  a room
  in the River Bank
  south to Under the North Arch

  A strip of brick at the edge of the brown river. The bridge stands over you to the south, and a footway goes in under it. Beside the opening somebody has painted a heron on the wall. The steps go back up.

create Under the North Arch
  a room
  in the River Bank
  south to the Middle Pier

  A vaulted passage, dripping and green, with the river sliding by on one side. There is another heron painted here. The footway goes on to the south, and daylight is to the north.

create the Middle Pier
  a room
  in the River Bank
  south to Under the South Arch
  east to the Storm Drain, one-way

  A chamber inside the pier itself, where the sounds of the river come from every side at once. A trickle of water runs away along a gutter into a brick tunnel to the east. There are ways on to the north and the south, and a heron on the wall.

create the gutter aka water, trickle
  a thing, singular, scenery
  in the Middle Pier

  It is going somewhere, but water is not known for wanting to get to a hospital.

create the painted heron aka heron, herons
  a thing, singular, scenery
  in the Towpath, Under the North Arch, the Middle Pier and Under the South Arch

  A tall grey bird, painted by somebody who had looked at a good many of them.

  phrase detail while the player is in the Towpath:
    It is facing south, into the opening.
  phrase detail while the player is in Under the North Arch:
    It is in full flight, going south.
  phrase detail while the player is in the Middle Pier:
    It stands with its back to the gutter and looks hard to the south.
  phrase detail while the player is in Under the South Arch:
    Its neck is stretched up towards the stair.

create the Storm Drain
  a room
  in the River Bank
  out to the Towpath, one-way

  A round brick pipe, ankle deep, that bends and bends again and comes to a grating with sky behind it. There is no heron here. Beyond the grating you can see the towpath you started from, and the only way is out.

create Under the South Arch
  a room
  in the River Bank
  up to the South Steps

  The last vault, lighter than the first. A heron on the wall has its neck stretched upwards, and beside it a stair climbs towards the day.

create the South Bank
  a region

  after the player entering, once
    phrase south-bank-sounds
  end after

create the South Steps
  a room
  in the South Bank
  up to the South Embankment

  Clean white steps with a handrail. The river is below you now, and it is on the correct side.

create the South Embankment
  a room
  in the South Bank
  south to the Hospital Road

  Plane trees, empty benches, and not one single drum. From here you can look back at the bridge, where the tape flaps in the wind. Hospital Road goes south.

create the plane trees aka trees, benches
  a thing, plural, scenery
  in the South Embankment

  Grey, dappled and entirely uninvolved.

create the Hospital Road
  a room
  in the South Bank
  south to the Ambulance Bay

  A quiet street of chemists and flower shops, with a blue sign: ST BRANNOC'S, and an arrow pointing south. You find that you are running.

create the blue sign aka sign, arrow
  a thing, singular, readable, scenery
  in the Hospital Road

  ST BRANNOC'S HOSPITAL. QUIET PLEASE.

create the Ambulance Bay
  a room
  in the South Bank
  south to the Theatre Corridor

  Six ambulances, washed and ready, and nowhere they could have gone. The doors at the south end slide open before you reach them.

create the ambulances aka ambulance
  a thing, plural, scenery
  in the Ambulance Bay

  You decide not to be bitter about it.

create the Theatre Corridor
  a room
  in the South Bank
  score delivered-the-heart worth 20

  White walls, a long floor, and a pair of doors with a round window in each. A woman in green is standing in front of them with her hands held out.

  after the player entering
    phrase where-is-the-box when not has-box
    change the story to delivered when has-box
    award delivered-the-heart when has-box
    win heart-delivered when has-box
  end after

create the courier
  a person
  playable
  starts in the Station Concourse
  carries the cold box
  carries the telephone

  You wear a yellow company jacket and the expression of someone who was told this would be a short job.

override message going-vehicle-ride
  You are riding, not walking. You would have to get off first.
end override

define phrase band-heard, cycling
  Somewhere a brass band finishes a tune, discovers that nobody else has, and starts it again.
or
  A long way off the brass bands go past one another, and for a moment it is almost music.
or
  A trombone holds one note a good deal longer than the march does.
end phrase

define phrase duchess-does-something, cycling
  Duchess lifts an ice cream out of somebody's hand, with great courtesy.
or
  Duchess blows gently on the back of your neck.
or
  Duchess leans on a lamp post. The lamp post leans too.
or
  Duchess flaps her ears in time to the band, which is more than the band can manage.
end phrase

define phrases en-US
  dragon-first-seen:
    It is a dragon. It is thirty feet of green silk and gold paint built over a milk lorry, with eyes like dustbin lids and a tail that goes round the corner. Between the shoulders is a seat for one more.
  duchess-first-seen:
    You have been told about the elephant by several people, and you were still not ready. She is enormous, grey and perfectly calm, with a tasselled cloth over her back that says TELLINGFORD WELCOMES YOU. She looks at you for some time and seems to forgive you.
  not-worth-icing:
    That is quite cold enough.
  no-ice-here:
    There is no ice here to pack it with.
  nothing-to-mend:
    There is nothing you could do for it.
  mayor-lifts-the-lid:
    "Oh, you shouldn't have!" cries the mayor, and before you can stop her she has the catch undone and one eye under the lid. Cold air rolls out over her chain. "It's moving," she says. You snatch the box back and slam the lid. The gauge has dropped a long way. "I think," says the mayor faintly, "that one is not for me."
  box-comes-back:
    The box is felt, listened to, and handed very carefully back. That one is yours to carry.
  parade-sounds:
    The noise closes over you: drums, whistles, a steam organ, and a man with a loudhailer who has lost his list.
  parade-is-packed:
    You get as far as the first drum majorette. The Grand Parade is solid from wall to wall with floats and marchers, and nobody on foot is getting down it until something large has gone first.
  wire-is-spoken-for:
    There is a label on the reel: BAO, DRAGON. HANDS OFF. He will be along for it.
  you-pack-the-box:
    You slide back the little hatch in the side of the box and pack in clean ice until no more will go. The pump settles to a purr.
  cold-hands:
    You hold a handful of ice until it hurts, and put it back. It is the box that needs it.
  marshal-lifts-you-off:
    You have one foot on the running board when a marshal with a whistle lifts you off by the collar. "Nobody rides without a costume," she says. "It's a parade, not a taxi."
  bao-has-not-offered:
    You put a claw on the running board and Bao looks round. "I haven't asked you yet," he says. "Talk to me first."
  float-halts:
    The Grand Parade went by like a dream somebody else was having. The dragon snapped its jaw, the crowd roared, and a small child saluted you as a fellow lobster. Now the whole green length of it has come to a halt. "That's it," Bao calls back. "Nobody leaves the square till the mayor's had her gift. You'll have to get off and see to her."

    The mayor has already seen the box. "For ME?" she says.
  bao-mends-the-jaw:
    Bao climbs up between the dragon's teeth with the wire, twists, swears, twists again and jumps down. The jaw snaps shut. "Ha!" says Bao. He wipes his hands and looks at you as if he has only now noticed you, and might have a question.
  bao-leaves-the-yard:
    "Wire," says Bao to himself. "Wire, wire, wire." He trots off east into the costume tent.
  bao-enters-the-tent:
    Bao ducks in under the canvas and starts turning over the tables. "Wire," he explains.
  bao-leaves-the-tent:
    Bao hurries out with a reel of wire on his thumb.
  bao-comes-back:
    Bao comes back out of the costume tent with a reel of wire on his thumb.
  bao-thanked:
    "Thank the dragon," says Bao.
  bao-scolded:
    "Shout later," says Bao. "I'm late now."
  bao-busy:
    "Eleven months," says Bao, "and the jaw falls off on the day. I need wire. Give me a minute and I'll have it on. Do you want a ride, is that it?"
  bao-asks:
    "Jaw's on, engine's warm, and there's a seat between the shoulders going spare," says Bao. "Do you want a ride, yes or no?"
  bao-says-get-on:
    "Good!" says Bao, swinging himself up behind the wheel. "Get on, then. Costume first, or the marshal will have you off again."
  bao-is-driving:
    "I said yes, didn't I?" says Bao, patting the wheel. "Costume on, climb up, and I'll do the rest."
  bao-not-yet:
    "Good. When the jaw's on," says Bao. "Ask me again then."
  bao-shrugs:
    Bao shrugs. "It's a free seat. Ask me about a ride if you change your mind."
  bao-on-the-jaw:
    "It has to snap," says Bao. "A dragon that doesn't snap is a curtain."
  bao-on-costumes:
    "There's one left in the tent," says Bao. "I won't tell you what. You need the ride more than you need your pride."
  bao-on-the-heart:
    Bao looks at the box and then at the road. "Then I'll take the corners gently," he says.
  bao-on-the-mayor:
    "She gets a gift from every float that stops," says Bao. "It doesn't matter what, if it has a ribbon on. I haven't got one. Have you?"
  bao-on-the-elephant:
    "She followed me here," says Bao. "I think she likes the dragon."
  square-is-roped-off:
    A steward unhooks the rope, looks across at the mayor, and hooks it up again. Nothing goes south out of the square until she has had her gift.
  bonhomie-spreads:
    The mayor beams at the square in general, and the square cannot help beaming back.
  mayor-hello:
    "A guest of honour!" cries the mayor, seizing your hand and shaking all of you. "And with a box! Now, you mustn't think I expect anything. But no float leaves this square until the city has had its gift. It's tradition. A ribbon is usual."
  mayor-again-waiting:
    "Back again!" says the mayor. "And still carrying it! The suspense!"
  mayor-again-gifted:
    "I shall treasure it," says the mayor, hugging the biscuit tin. "On you go, dear guest, on you go!"
  mayor-on-the-gift:
    "Every float gives the city a little something," says the mayor. "Last year it was a clock. It needn't be grand. It should have a ribbon."
  mayor-on-the-box:
    "I haven't guessed!" says the mayor, who has. "It's humming. Is it a hat?"
  mayor-on-the-heart:
    "A real heart?" says the mayor, and for once she lowers her voice. "Then why are you standing here talking to me?"
  mayor-on-the-elephant:
    "I declared her a visiting dignitary," says the mayor. "It seemed the safest thing."
  mayor-on-the-bridge:
    "Shut, until she makes up her mind," says the mayor. "In my young day we used the river steps. I expect the bunting is hanging all over them."
  mayor-on-the-lobster:
    "I never mention what people are wearing," says the mayor. "But bravo."
  mayor-looks-at-the-box:
    "I'm not looking at it," says the mayor, looking at the box.
  mayor-thanked:
    "No, thank YOU," says the mayor, and will not be beaten.
  mayor-scolded:
    "Such passion!" says the mayor.
  mayor-has-her-gift:
    "A KITTEN!" cries the mayor. She holds the tin up to the balconies and the balconies go mad. A steward unhooks the rope across the south side of the square, and Bao leans on the dragon's horn. "Get on!" he shouts.
  nobody-wants-the-lobster:
    Everybody in the city has had the chance to be the lobster, and has passed it up.
  not-for-giving:
    You have second thoughts and take it back. It has a ribbon on. Somebody in this city must be expecting a present with a ribbon on.
  duchess-thanked:
    Duchess accepts this as her due.
  duchess-scolded:
    Duchess has been shouted at by lions.
  bridge-is-shut:
    You duck under the first line of tape. An engineer in a yellow hat turns you round by the shoulders. "Not with an elephant about," he says. "She might want to come too, and it won't take both of you."
  lobster-too-wide:
    You go at the gap head first, then sideways, then claws first. It was built for one thin person, and you are a lobster. The costume will have to come off.
  bunting-parts:
    You push a hand into it and it goes straight through. Behind the little flags there is a gap in the river wall, no wider than a door in a boat, and a flight of green steps going down.
  river-sounds:
    The parade shuts off behind you like a lid. Down here there is only water, talking to itself.
  south-bank-sounds:
    The South Bank is so quiet that you can hear the box again: two beats and a rest.
  where-is-the-box:
    The woman in green looks at your hands, which are empty, and then at your face. "Where is it?" says Yvette. "Go back. Go and get it. Run."
  heart-delivered:
    "You're Yvette," you say. "You're late," says the woman in green, and takes the box out of your hands as if it weighed nothing. She looks at the gauge, and at your yellow jacket, and at the paper streamers in your hair. The corners of her eyes change. "Thank you," she says, at the door, as she promised, and goes through it.

    Much later somebody brings you tea. Later still, from a long way down the corridor, there is a new sound: two beats and no rest at all.
  colm-lobster:
    "Good afternoon," says Colm to the lobster. "Are you on the list?" Then he looks closer. "Oh! It's you. You look very smart."
  north-bank-sounds:
    The city sounds wrong. There are no engines, only a long way off a great many drums, not all of them agreeing.
  too-far-to-walk:
    You set off along the viaduct at a run. After two hundred yards the far end is no nearer, the box is humming, and you do the sum: a mile and a half on foot, and the ice will not wait for you. You go back. You need wheels.
  nobody-to-thank:
    It does nothing with your thanks.
  nobody-to-scold:
    It takes no notice.
  not-in-the-phone:
    The only number in the company telephone is the hospital's, and Yvette is on it.
  line-is-open:
    "I'm here," says Yvette. "I've been here the whole time. Ask me something."
  you-say-thanks:
    You say thank you, and you mean it.
  you-raise-your-voice:
    You raise your voice.
  ask-odile-first:
    A scoop comes down across your wrist, not hard. "You ask," says Odile. "Then I give."
  driver-waits:
    You sit down. The driver points his pencil through the windscreen at Five Ways, where a white glove is raised flat against the world. "Nothing moves till he says it moves," he says. "He's in one of his moods. Nobody's thanked him."
  driver-box:
    The driver looks at you in his mirror. "White box, wasn't it? Humming? You'll want to go back for that."
  bus-pulls-out:
    Out on Five Ways a white glove sweeps round in a great generous arc. "Well, I never," says the driver, and puts down his crossword. The number 9 pulls out.
  bell-under-way:
    "I know," says the driver. "I'm driving it."
  bell-not-needed:
    The bell goes ding. The driver does not look up. "Outbound, it's him you want, not me," he says, and nods towards Five Ways.
  bell-rung:
    The bell goes ding. "Back to Linden Road, then," says the driver, without judgement, and the bus sets off.
  dunne-softens:
    "That's as may be," says Officer Dunne, but one of the folded arms has come undone.
  dunne-wavers:
    Officer Dunne's glove stops in mid-air. "Six hours," he says. "Six hours on this crate, and you are the first." He looks away, but he is standing straighter. You have the feeling that once more would do it.
  dunne-basks:
    Officer Dunne waves it away with both gloves, and three roads start at once.
  dunne-admits:
    Officer Dunne takes off his cap and puts it on again. "I'll say it in front of the horse," he says. "I've been holding that number 9 out of spite. That was wrong of me." He turns to Linden Road and gives the bus a wave you could conduct an orchestra with.
  dunne-folds-arms:
    Officer Dunne folds his arms. All five roads stop, including one that had not started. "I can do this until it gets dark," he says.
  dunne-hello-cross:
    "Nobody," says Officer Dunne, "has said one kind word to me since dawn. Yes? What?"
  dunne-hello-glad:
    "There you are!" says Officer Dunne. "The polite one."
  dunne-again-cross:
    "Still here," says Officer Dunne. "So am I. Not that anyone's noticed."
  dunne-again-glad:
    "My friend!" cries Officer Dunne. "Go anywhere! Go everywhere!"
  dunne-bus-cross:
    "The number 9 goes when I feel it should go," says Officer Dunne, "and I don't feel it."
  dunne-bus-glad:
    "Get on it!" says Officer Dunne. "It's yours! I'll hold the hearse."
  dunne-heart-cross:
    "Everybody's got something urgent in a box," says Officer Dunne. "That one's got a cake. Has the cake man said thank you? He has not."
  dunne-heart-glad:
    "A heart!" says Officer Dunne, and puts a glove on his own. "Then get on that bus."
  dunne-elephant:
    "She came through at half past nine," says Officer Dunne. "I gave her right of way. She's the only one today who nodded."
  dunne-parade:
    "They asked me to be in it once," says Officer Dunne. "As a policeman."
  odile-hello:
    "Courier," says Odile, reading your jacket. "And that's not a cake. You'll be wanting ice in that. Ask, and it's yours."
  odile-again:
    "More ice?" says Odile. "Ask away. It only melts if I keep it."
  odile-ices:
    Odile slides back the little hatch in the side of the box, not the lid, and tips in one scoop, then another. The hum of the pump drops to a purr. "No charge," she says. "Come back as often as you like."
  odile-no-box:
    "Ice for what?" says Odile. "Bring me the box."
  odile-fish:
    "The mackerel is good," says Odile. "The cod is resting."
  odile-elephant:
    "She put her trunk in my shrimps," says Odile. "I respected it."
  odile-dunne:
    "Him on the crate? All he wants is a thank you," says Odile. "All any of them want. Say it twice and he'll cry."
  odile-thanked:
    "Off with you," says Odile, pleased.
  odile-scolded:
    Odile looks at you until you stop.
  only-the-surgeon:
    Your hand is on the catch when you stop yourself. Nobody opens this lid but the surgeon.
  heart-lost:
    The hum in the handle stops. You stand quite still with the box against your chest, and there are no beats in it, only the rest. On the telephone Yvette says nothing for a while, and then she says your job was to try, and that she will tell the family herself. The ice ran out before the road did.
  keep-the-phone:
    You are not letting go of the only voice in the city that is making sense.
  yvette-first-call:
    The telephone rings almost at once. "Yvette, theatre four, St Brannoc's," says a brisk voice. "I'm your surgeon. That box holds an hour of ice, and there's a gauge on the lid. Keep it out of the red, find more ice if you must, and don't open it. I'll be on this line. Ask me things."
  yvette-half-gone:
    The telephone rings. "By my clock your ice is half gone," says Yvette. "Look at the gauge. If you're near ice, any clean ice, now is the time."
  yvette-nearly-gone:
    The telephone rings. "You're in the red," says Yvette. "Ice. Or here. Whichever is nearer. Now."
  yvette-hello:
    "Yvette," says Yvette. "Go on."
  yvette-again:
    "Still here," says Yvette. "Go on."
  yvette-ice:
    "Any clean ice will do. A fishmonger's, a drinks stand," says Yvette. "In through the side hatch. Never the lid."
  yvette-heart:
    "It's a good one," says Yvette. "It was a kind thing for somebody to do. Let's not waste it."
  yvette-patient:
    "She's thirty-one and she teaches the trombone," says Yvette. "She's asleep. She's got nothing to do today but wait for you."
  yvette-bridge:
    "If they've shut the bridge, there are steps to the river by the approach," says Yvette. "I used to smoke there. The painted herons will show you the way under."
  yvette-elephant:
    There is a pause. "I'm going to write down 'delay'," says Yvette.
  yvette-dunne:
    "Then be nice to him," says Yvette. "I'm told it works on people."
  yvette-mayor:
    "Give her something," says Yvette. "Anything at all. Not that."
  yvette-lobster:
    "I don't mind what you're wearing," says Yvette. "I mind what time it is."
  yvette-thanked:
    "Thank me at the door," says Yvette.
  yvette-scolded:
    "Better?" says Yvette. "Good. Keep moving."
  clipboard-is-his:
    "I'm not allowed to let go of it," says Colm. He isn't, either.
  barrier-is-down:
    The barrier is down, and it is the kind that means it. The red light on the keypad looks at you.
  barrier-wants-code:
    You heave. It is a barrier. It wants its code typed on the keypad, not your shoulder.
  no-keypad:
    There is no keypad here to type on.
  wrong-code:
    The keypad gives a long flat buzz. Colm winces as if it had been him.
  barrier-rises:
    The light goes green. The barrier jerks, thinks about it, and swings up to the vertical. "Oh, well done," says Colm, before he remembers. "I mean, how did you know that?"
  colm-hello:
    "Hello, I'm Colm, I'm new," says the steward. "Nobody goes through unless they're on the list. I can look you up on the list. I like looking people up."
  colm-again:
    "Hello again," says Colm. "Do you want me to look for your name?"
  colm-code:
    "I can't tell you the code," says Colm. "It's the one thing they told me. Don't tell anyone the code. I can look up your name, if you like."
  colm-looks-you-up:
    Colm runs a finger down the list, and down it again. "You're not on it," he says unhappily. "Look, see for yourself." And he turns the clipboard round and holds it up in front of you, so that you can read all of it.
  colm-heart:
    "A real one?" says Colm, and goes the colour of the box. "I'd let you through this second. But I'm not allowed to give anyone the code. Is your name on the list, maybe?"
  colm-elephant:
    "She wasn't on the list either," says Colm.
  colm-thanked:
    "I haven't done anything," says Colm, worried.
  colm-scolded:
    "Sorry," says Colm. "Sorry. I'm new."
  clipboard-hugged:
    All you can see is the back of it, and Colm's arms.
  clipboard-turned:
    Thirty names, none of them yours. Across the top somebody has written in thick marker: GATE CODE 4471. DO NOT SHOW TO ANYONE.

before the game starts
  change the player to the courier
end before
