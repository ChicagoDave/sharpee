story
  title: The Cartouche Forger
  id: e016-archaeologists-cipher
  story-version: 0.1.0
  authors:
    Chord Elegance Corpus
  description: A perfect inscription is about to make the expedition famous, and its grammar is wrong.
  prologue:
    Kom el-Rihan, Upper Egypt. March, 1905.

    Two days ago the North Trench gave up a limestone stela, whole and unchipped, naming a queen nobody has ever heard of. Professor Wick has written the telegram that will tell London. The post rider is in the courtyard, waiting to carry it.

    You are the draughtsman. You have spent two days copying the queen's inscription sign by sign, and since breakfast something in it has been bothering you like a stone in a shoe.
  use scoring
    rank "Copyist" at 0
    rank "Sceptic" at 20
    rank "Epigrapher" at 50
  use chapters
  score spelling-found worth 10
  score developer-mixed worth 10
  score marks-seen worth 10
  score chip-bought worth 10
  score error-found worth 10

define chapters
  perfect - The Perfect Stone
    begins when the game starts
  witness - What the Reis Saw
    begins when the tracing becomes marked
  hand - A Very Steady Hand
    begins when the stela becomes raked
  lecture - The Lecture
    begins when Professor Wick becomes doubting

define browser classes
  hieroglyph
  recipe-card
  telegram

## The player has reason to doubt a group of signs once the player has looked at the column that teaches its rule.

define trait misspelt

define trait sign-group
  data
    lesson: entity

  on the player marking while not the player has the pen
    refuse need-pen

  on the player marking while the tracing is marked
    refuse ring-drawn

  on the player marking while not the player has examined its lesson
    refuse no-reason-yet

  on the player marking while it is not a misspelt
    refuse sound-spelling

define action marking
  grammar
    mark or circle or ink or correct the sign
    mark or circle or ink the sign with [the] pen
  the sign must be reachable
  default responses
    no answer:
      phrase nothing-to-mark

## Each chemical knows its turn in the recipe. Out of turn, it ruins the bath.

define condition developer-ready: the dish is ready

define trait chemical
  data
    turn: number

  on the player adding while the dish is spoiled
    refuse bath-already-ruined

  on the player adding while developer-ready
    refuse bath-already-right

  on the player adding while not developer-ready
    change the dish to spoiled when the dish's stage is not its turn
    move the mess of brown muck to the dish when the dish is spoiled
    phrase bath-ruined when the dish is spoiled
    phrase chemical-in when the dish is clean
    raise the dish's stage by 1 when the dish is clean
    change the dish to ready when the dish's stage is 4
    award developer-mixed when developer-ready
    phrase bath-right when developer-ready

define trait water-carrier
  on the player adding while the jug is empty
    refuse jug-is-empty

  on the player adding while the dish is spoiled
    refuse bath-already-ruined

  on the player adding while developer-ready
    refuse bath-already-right

  on the player adding while not developer-ready
    change the dish to spoiled when the jug is gritty or the dish's stage is not 0
    move the mess of brown muck to the dish when the dish is spoiled
    phrase bath-ruined when the dish is spoiled
    phrase water-in when the dish is clean
    raise the dish's stage by 1 when the dish is clean
    change the jug to empty

define action adding
  grammar
    add or pour or tip or mix the stuff
    add the stuff to [the] dish
    pour or tip or mix the stuff in or into [the] dish
  the stuff must be reachable
  default responses
    no answer:
      phrase not-in-the-dish

  on the player adding while the player is not in the Darkroom
    refuse nowhere-to-pour

## Things the player will need again are not given away.

define trait keepsake
  on the player giving
    refuse not-giving

define trait clear-water
  on the player drawing while not the player has the jug
    refuse need-jug

  on the player drawing while the jug is not empty
    refuse jug-is-full

  on the player drawing while the jug is empty
    change the jug to clear
    phrase jug-filled-clear

define trait gritty-water
  on the player drawing while not the player has the jug
    refuse need-jug

  on the player drawing while the jug is not empty
    refuse jug-is-full

  on the player drawing while the jug is empty
    change the jug to gritty
    phrase jug-filled-gritty

define action drawing
  grammar
    fill [the] jug from or at or with the source
    draw water from the source
    fill [the] jug
  the source must be reachable
  default responses
    nothing named:
      phrase fill-from-what
    no answer:
      phrase no-water-there

define trait praiseable
  on the player praising
    phrase you-praise

define action praising
  grammar
    praise or compliment or flatter or admire the person
  the person must be reachable
  default responses
    no answer:
      phrase praise-wasted

## The drawing office and the bedroom

create the Drawing Office
  a room
  east to the Courtyard
  south to the Bedroom

  North light, a long table, and a floor soft with pencil shavings. The courtyard is east, and your bedroom is through the arch to the south.

create the Bedroom aka my room
  a room

  An iron bed, a washstand, and a mosquito net with one careful darn. The drawing office is north.

create a bed aka iron bed
  a thing, singular, scenery
  in the Bedroom

  Made this morning, before the stone began to bother you.

create a washstand aka basin, tin basin, soap
  a thing, singular, scenery
  in the Bedroom

  A tin basin and a square of soap.

create a mosquito net aka net, darn
  a thing, singular, scenery
  in the Bedroom

  You did the darn yourself. It is very straight.

create a folded note aka note, dunmore's note
  a thing, singular, readable with text "He reads nothing but what he hopes to read. One day somebody will write it for him."
  in the Bedroom

  A half sheet of paper that had been folded under the leg of the washstand to stop it rocking. It is in the hand of Percival Dunmore, who had your post and your bed until the Professor dismissed him.

create a drawing table aka table, long table, trestles
  a supporter, singular, scenery
  in the Drawing Office

  A door on trestles, sanded smooth.

create some pencil shavings aka shavings, floor
  a thing, plural, scenery
  in the Drawing Office

  Two days of them.

create a pen aka red pen, steel pen, ink
  a thing, singular, keepsake
  on the drawing table

  Your good steel pen, charged with red ink. Red is for corrections.

create a tracing aka copy, inscription, signs
  a supporter, singular, keepsake
  on the drawing table
  states: clean, marked

  Your full-size copy of the queen's inscription. [hieroglyph:King's wife, great one, Sit-Hapy, may she live.] Three groups of signs keep catching your eye: the sedge, the vulture and the swallow.

  phrase detail while the tracing is marked:
    A red ring stands round the swallow, where a loaf ought to be.

create a sedge aka sedge plant
  a thing, singular, scenery, sign-group with lesson the king column
  on the tracing

  The sedge plant, for the word king. It is drawn at the head of the group, before the word wife, although the title is read "wife of the king".

  phrase sound-spelling:
    You lift the pen, and think of the first column. The king goes first on the stone whatever the tongue does with him. The sedge is where it should be.

create a vulture
  a thing, singular, scenery, sign-group with lesson the bird column
  on the tracing

  The vulture faces right, and so does every other creature in the line. It gives the odd impression of walking out of the sentence.

  phrase sound-spelling:
    You lift the pen, and think of the second column. Creatures face the beginning of the line, and this line begins at the right. The vulture is where it should be.

create a swallow
  a thing, singular, scenery, misspelt, sign-group with lesson the wife column
  on the tracing

  The swallow with its forked tail, for the word great. It comes after the word wife. After the swallow comes the queen's name, with nothing in between.

  after the player marking
    change the tracing to marked
    award spelling-found
    phrase swallow-marked

create an arch
  a thing, singular, scenery
  in the Drawing Office

  Plain brick, with your bedroom on the other side of it.

## The house round the courtyard

create the Courtyard
  a room
  north to the Mess Room
  east to the Passage
  south to the Gate
  up to the Roof

  Mud-brick walls the colour of biscuit, and a square of hard blue sky. The drawing office is west, the mess room north, and a passage runs east. Steps climb to the roof, and the gate stands open to the south.

create a courtyard walls aka mud-brick walls, walls, bricks, square
  a thing, singular, scenery
  in the Courtyard

  Built in a fortnight, and good for twenty years if it never rains.

create some roof steps aka steps
  a thing, plural, scenery
  in the Courtyard

  Thirteen of them, no two the same height.

create a donkey
  a thing, singular, scenery
  in the Courtyard

  Grey, dusty, and in no hurry at all. She belongs to Girgis.

create the Mess Room
  a room
  east to the Professor's Study
  west to the Kitchen

  One long table under a paper frieze that somebody cut from old newspapers. The Professor's study is east and the kitchen west. The courtyard is south.

create a mess table aka table, chair
  a thing, singular, scenery
  in the Mess Room

  It is laid for four, with the Professor's chair at the head.

create a paper frieze aka frieze, lotuses, old newspapers, newspapers
  a thing, singular, scenery
  in the Mess Room

  Lotuses, cut from The Times. Miss Hart did it one wet January.

create the Professor's Study aka study
  a room

  Books to the ceiling, and a broad desk placed so that whoever sits at it looks at the door. The mess room is west.

create a study desk aka desk, broad desk
  a supporter, singular, scenery
  in the Professor's Study

  Leather-topped, and clear except for the telegram. The Professor keeps the middle of it empty for whatever he is thinking about.

  phrase detail while the print is on the study desk:
    Miss Hart's print lies in the middle of it now.

create a telegram
  a thing, singular, scenery
  in the Professor's Study

  [telegram:MUSEUM LONDON. NEW QUEEN SIT-HAPY ON PERFECT STELA. HISTORY MUST BE REWRITTEN. WICK.] It wants only sending.

  on the player taking, touching, pulling
    refuse telegram-is-his

create some books aka grammars, king lists, copies
  a thing, plural, scenery
  in the Professor's Study

  Grammars, king lists, and nine copies of his own.

create the Kitchen
  a room
  west to the Pump Yard

  A brick range, a shelf, and a smell of onions and cumin. The pump yard is west and the mess room east.

create a range aka brick range
  a thing, singular, scenery
  in the Kitchen

  Banked for the afternoon.

create some onions aka cumin
  a thing, plural, scenery
  in the Kitchen

  A plait of them, on a nail.

create a kitchen shelf aka shelf
  a supporter, singular of kitchen shelves, scenery
  in the Kitchen

  A plank on two pegs.

create a tin of washing soda aka soda, tin, washing soda
  a thing, singular of tins of washing soda, keepsake, chemical with turn 3
  on the kitchen shelf

  A tin of common washing soda. To a cook it is for pans. To a photographer it is what wakes a developer up.

create a jug aka water
  a thing, singular, water-carrier, keepsake
  on the kitchen shelf
  states, reversible: empty, gritty, clear

  An enamel jug with a chipped lip.

  phrase detail while the jug is empty:
    It is empty.

  phrase detail while the jug is gritty:
    It is full of water, and the water is full of sand.

  phrase detail while the jug is clear:
    It is full of clear water.

create the Pump Yard
  a room

  A walled yard with an iron pump, and in the shade beside it a clay filter jar as high as your chest, sweating gently. The kitchen is east.

create a pump aka iron pump
  a thing, singular, scenery, gritty-water
  in the Pump Yard

  It brings the water up fast, and a good deal of Egypt with it.

  on the player pushing, pulling, turning
    refuse pump-splashes

create a filter jar aka clay jar, clay filter jar, filter, zir, basin
  a thing, singular, scenery, clear-water
  in the Pump Yard

  A zir, as every house here has. Water poured in at the top seeps through the clay and drips, slow and clean, into the basin underneath.

create the Passage
  a room
  north to the Darkroom
  south to the Photographer's Room
  east to the Antiquities Magazine through the iron door

  A whitewashed passage with a clothes line of drying labels. The darkroom is north, Miss Hart's room south, and at the east end is the iron door of the magazine, where the finds are kept. The courtyard is west.

create some drying labels aka labels, clothes line, line
  a thing, plural, scenery
  in the Passage

  Find numbers, in Miss Hart's square hand.

create an iron door
  a door, singular, openable, lockable with the magazine key, starts locked

  Plate iron, with a lock the size of a loaf. The Reis keeps the key, and he keeps it on him.

create the Darkroom
  a room

  A red lamp, a sink, and a bench with one porcelain dish on it. A card is pinned above the bench. The passage is south.

create a red lamp
  a thing, singular, scenery
  in the Darkroom

  A candle behind ruby glass.

create a sink
  a thing, singular, scenery
  in the Darkroom

  A stone sink with a bung, and no tap.

create a recipe card aka card
  a thing, singular, scenery, readable
  in the Darkroom

  [recipe-card:DEVELOPER. Clean water first. Then the sulphite. Then the pyro. The soda LAST. Any other order and you have made gravy. C.H.]

create a darkroom bench aka bench
  a supporter, singular of darkroom benches, scenery
  in the Darkroom

  Zinc-topped, and scrubbed.

create a dish aka porcelain dish, bath
  a container, singular of dishes, scenery
  in the Darkroom
  states, reversible: clean, ready, spoiled
  counter stage

  A white porcelain dish, big enough for a whole plate.

  phrase detail while developer-ready:
    It holds clear developer, the colour of weak tea.

  on the player inserting
    refuse pour-instead

  on the player emptying
    move the mess of brown muck offstage
    change the dish to clean
    set the dish's stage to 0
    phrase dish-emptied

create a mess of brown muck aka muck, gravy
  a thing, singular of messes of brown muck, scenery

  Developer, or it was going to be. It wants emptying.

create a sulphite bottle aka sulphite, sulphite of soda
  a thing, singular, keepsake, chemical with turn 1
  on the darkroom bench

  A stoppered bottle labelled SULPHITE.

create a pyro bottle aka pyro
  a thing, singular, keepsake, chemical with turn 2
  on the darkroom bench

  A small brown bottle labelled PYRO. The stopper is stained black.

create a glass plate aka plate, negative
  a thing, singular, scenery, developable
  in the Darkroom

  An exposed plate in its light-tight holder, waiting for a bath. The label says QUEEN STELA, FRONT.

  on the player taking, opening
    refuse plate-is-hers

create a print aka photograph
  a thing, singular

  The queen's stela, sharp from edge to edge. Every sign can be read: the sedge, the vulture, the swallow, and the queen's name hard up against the swallow's tail.

  on the player giving the print to Professor Aldous Wick while holding the print
    refuse wick-put-it-down

  on the player giving while holding the print
    refuse not-giving

define trait developable
  on Clemence Hart developing
    move the print to Clemence Hart

define action developing
  grammar
    develop the exposure
  the exposure must be reachable
  default responses
    no answer:
      phrase leave-it-to-her

create the Photographer's Room
  a room

  A camp bed, a tripod, and a wall of photographs. The passage is north.

create a camp bed aka blanket
  a thing, singular, scenery
  in the Photographer's Room

  The blanket is squared off like a sailor's.

create a tripod
  a thing, singular, scenery
  in the Photographer's Room

  Brass and ash wood, and heavier than it looks.

create a wall of photographs aka photographs, wall
  a thing, singular of walls of photographs, scenery
  in the Photographer's Room

  The season, week by week. In all of them the ground of the Deep Cut is smooth, and in the last, taken the morning the stone was found, one corner of it has been raked.

create the Roof
  a room

  The whole dig lies below you like a drawing of itself. East, a brown path runs to the trenches and the cliff. West are the palms, the village and the canal. The steps go down.

create a view aka dig, trenches, cliff, palms, village, canal, path, desert
  a thing, singular, scenery
  in the Roof

  From here you can see that it would be no trouble at all to walk from the village to the trench by night.

## The magazine

create the Antiquities Magazine aka magazine
  a room, dark while the iron door is closed

  Racks of numbered pots, and at the far end the queen's stela on a block. There is no window. A low ledge runs along the wall beside the stone, at the height of your shin. The iron door is west.

create some racks
  a thing, plural, scenery
  in the Antiquities Magazine

  Eleven hundred pots. Nobody will ever send a telegram about them.

create a low ledge aka ledge
  a supporter, singular, scenery
  in the Antiquities Magazine

  A brick ledge at shin height, close against the left side of the stela.

create a lantern
  a thing, singular, light-source, keepsake, starts unlit
  in the Pump Yard

  A tin lantern with a clean glass.

define condition raking-light: the lantern is lit and the lantern is on the low ledge and the iron door is closed
define condition daylight: the iron door is open
define condition flat-light: the iron door is closed and not raking-light

create a stela aka queen's stela, stone, queen
  a thing, singular of stelas, scenery
  in the Antiquities Magazine
  states: smooth, raked, reported

  on the player examining
    change the stela to raked when raking-light and the stela is smooth
    award marks-seen when raking-light
    phrase stela-raked when raking-light
    phrase stela-daylight when daylight
    phrase stela-flat when flat-light

  on the player taking
    refuse stela-taking

  on the player pushing, pulling
    refuse stela-heavy

## The desert side

create the Gate
  a room
  east to the Desert Path
  west to the Palm Grove

  A gap in the wall with two whitewashed stones to steer by. The desert path goes east, the palms are west, and the courtyard is north.

create some whitewashed stones aka white stones, gap
  a thing, plural, scenery
  in the Gate

  So that the Professor can find his way home after dinner in the village.

create the Desert Path
  a room
  north to the Workmen's Camp
  east to the Spoil Heap

  Brown gravel, packed by two hundred feet a day. The camp is north, the spoil heap east, and the gate west.

create a gravel aka path, pottery, brown gravel
  a thing, singular of gravels, scenery
  in the Desert Path

  Pottery, half of it, if you look. Nobody has time to look.

create the Workmen's Camp
  a room

  Reed huts and a cold hearth. The men have gone home to the village for the feast, and will be back tomorrow. The path is south.

create some reed huts aka huts
  a thing, plural, scenery
  in the Workmen's Camp

  Swept, and tied shut with string.

create a cold hearth aka hearth, teapot
  a thing, singular, scenery
  in the Workmen's Camp

  A ring of stones and a blackened teapot.

create the Spoil Heap
  a room
  north to the North Trench
  south to the Cliff Foot

  The heap is everything the expedition has decided is not history. The trench is north, the foot of the cliff south, and the path west.

create a heap aka sand, chips, spoil heap, spoil
  a thing, singular, scenery
  in the Spoil Heap

  Sand, chips and basket marks.

create the North Trench
  a room
  down to the Deep Cut

  A long trench with sides as straight as a ruler. A ladder goes down into the deep cut, and the spoil heap is south.

create a ladder
  a thing, singular, scenery
  in the North Trench

  Lashed palm wood, and it goes down into the deep cut.

create a wooden ladder aka ladder
  a thing, singular, scenery
  in the Deep Cut

  Lashed palm wood, and it goes up to the trench.

create some trench sides aka sides, layers, trench, labels
  a thing, plural, scenery
  in the North Trench

  Layer over layer, every one with a paper label.

create the Deep Cut
  a room

  This is where the stone was found. The floor is hard yellow clay, except for one corner. The ladder goes up.

create a corner aka fill, soft fill, sand, rectangle
  a thing, singular, scenery
  in the Deep Cut

  Soft brown fill, a rectangle of it, the size of the stela and a hand's breadth over. The sand in it is loose. Three thousand years should have done better than that.

create a clay floor aka clay, floor, yellow clay
  a thing, singular, scenery
  in the Deep Cut

  You could not get a pencil into it.

create the Cliff Foot
  a room
  east to the Rock Chapel

  The cliff goes up like a wall, and its shadow is the only cool air for a mile. A square doorway leads east into the rock, and the spoil heap is north.

create a square doorway aka doorway
  a thing, singular, scenery
  in the Cliff Foot

  Cut by someone who owned a good set square.

create a cliff face aka cliff, limestone, rock, shadow, swifts
  a thing, singular, scenery
  in the Cliff Foot

  Limestone, honey-coloured, full of swifts.

create the Rock Chapel
  a room
  east to the Statue Niche

  A small square chapel, made for a real queen by people who could spell. Three columns of signs run down the north wall: the king column, the bird column and the wife column. A niche opens to the east, and daylight comes in from the west.

## Each column teaches one rule of spelling, and the player remembers having looked at it.

create a king column aka first column
  a thing, singular, scenery
  in the Rock Chapel

  [hieroglyph:Son of the king.] It is written "king, son". The sedge plant that means the king stands first, out of respect, though it is read last. The other titles on the wall do the same.

create a bird column aka second column
  a thing, singular, scenery
  in the Rock Chapel

  An owl, a quail chick, two vultures and a seated man, and all of them look the same way: to the right, where the line begins. You read towards their faces, always.

create a wife column aka third column
  a thing, singular, scenery
  in the Rock Chapel

  [hieroglyph:Wife of the king, great one.] The swallow for "great" has a small round loaf after it. The loaf is the sound t, and a word that describes a woman must end in it. You check the wall from top to bottom. Every wife, daughter and goddess has her loaf, and no carver has forgotten it once.

create the Statue Niche aka niche
  a room

  The queen sits here with her hands on her knees, as she has for three thousand years. The chapel is west.

create a seated statue aka statue, queen, knees, hands, face, name, base
  a thing, singular, scenery
  in the Statue Niche

  Her face is worn almost smooth. Her name on the base has its loaf.

create a north wall aka wall, columns, signs
  a thing, singular, scenery
  in the Rock Chapel

  Columns of signs from the floor to the roof, and three of them that a draughtsman should read closely: the king column, the bird column and the wife column.

create a daylight aka light
  a thing, singular of daylights, scenery
  in the Rock Chapel

  Clean and white, and it falls straight along the wall. You can see every cut.

## The village side

create the Palm Grove
  a room
  north to the Canal Landing
  south to the Village Street

  Green shade, and doves. The canal is north, the village south, and the gate of the dig house east.

create some doves
  a thing, plural of dove, scenery
  in the Palm Grove

  You cannot see one. You can hear forty.

create some palm trees aka palms, dates, shade
  a thing, plural, scenery
  in the Palm Grove

  Each one has an owner, and each owner knows how many dates are on it.

create the Canal Landing
  a room

  Three stone steps going down into brown water. The grove is south.

create some stone steps aka sledge marks, steps, edges
  a thing, plural, scenery
  in the Canal Landing

  A sledge has scored the edges, and not long ago. The marks go up, towards the desert.

create a brown water aka canal, sky
  a thing, singular of brown waters, scenery
  in the Canal Landing

  Slow, and full of sky.

create the Village Street
  a room
  west to the Copy Shop
  east to the Reis's Bench

  Blue doors, and a cat on every step. A shop is west, with stone scarabs in its window. The Reis's house is east, with a bench outside. The grove is north.

create some blue doors aka doors
  a thing, plural, scenery
  in the Village Street

  Blue keeps off the evil eye, and it is a very good blue.

create a shop window aka window, stone scarabs, scarabs, shop
  a thing, singular, scenery
  in the Village Street

  Scarabs, laid out in order of size.

create a Reis's house aka house, bench
  a thing, singular, scenery
  in the Village Street

  The best kept on the street. The bench is on the far side of the door.

create some cats
  a thing, plural, scenery
  in the Village Street

  They have seen draughtsmen before.

create the Reis's Bench
  a room

  A long mud bench, polished by guests, in the last of the sun. The street is west.

create a mud bench aka bench, long bench, long mud bench
  a thing, singular, scenery
  in the Reis's Bench

  There is always room on it for one more.

create the Copy Shop
  a room
  north to the Carving Room

  Shelves of small new antiquities, each with a ticket that says COPY in three languages. A tray of paperweights sits by the door. A curtain hangs to the north, and the street is east.

create some shop shelves aka shelves, copies, small antiquities, tickets, ticket, gods, cats, hippopotamuses
  a thing, plural of shop shelf, scenery
  in the Copy Shop

  Gods, cats, hippopotamuses. The cutting is quick and clean, and nothing has been corrected.

create a curtain
  a thing, singular, scenery
  in the Copy Shop

  Behind it is the room where she works.

create a tray aka pebbles, river pebbles, paperweights
  a supporter, singular, scenery
  in the Copy Shop

  River pebbles, and one limestone chip with a few signs cut in it.

create a limestone chip aka chip, trial piece, paperweight, flake, practice signs
  a thing, singular, costs 1 piastres
  on the tray

  A flake of limestone no bigger than your palm, with a line of practice signs: a sedge, a vulture, a swallow. After the swallow there is a space, and no loaf.

  on the player taking
    refuse yusra-pay-first

  on the player examining
    change Yusra to wary when Yusra is neutral and Yusra is here

  on the player buying while Yusra is not at-ease
    refuse chip-not-for-sale

  after the player buying
    award chip-bought
    phrase chip-sold

create a scarab aka stone scarab
  a thing, singular, costs 1 piastres
  in the Copy Shop

  Green stone, cut that week. The wing cases are two strokes each.

  on the player taking
    refuse yusra-pay-first

  after the player buying
    change Yusra to at-ease
    phrase scarab-sold

create the Carving Room
  a room

  A low bench under a high window. White dust lies on everything except the tools. The shop is south.

create some steel chisels aka chisels, tools
  a thing, plural, scenery
  in the Carving Room

  Sheffield, and sharp. The smallest is as wide as a grain of rice.

create a low bench aka bench, block
  a thing, singular, scenery
  in the Carving Room

  A block of sycamore, scarred all over, and wiped down every night.

create a high window aka window
  a thing, singular, scenery
  in the Carving Room

  High enough for light, and too high for neighbours.

create a white dust aka dust
  a thing, singular of white dusts, scenery
  in the Carving Room

  Limestone dust.

## The people

create Professor Aldous Wick aka professor, wick, aldous
  a person, very vain, stubborn, praiseable
  pronouns he
  in the Professor's Study
  temperament honor over fear
  mood calm
  states, reversible: courteous, offended, doubting

  A big man with a white moustache and ink on his cuffs. He has staked thirty years of good name on the stone in the magazine, and he looks ten years younger for it.

  phrase detail while Professor Aldous Wick is offended:
    His colour is high, and his hand is near the telegram.

  influence grandeur, passive, room
    makes mood nervous
    phrase wick-looms on witnessed

  on the player showing the tracing while the tracing is clean
    refuse wick-sees-clean

  on the player showing the tracing while the tracing is not clean
    lose telegram-sent when Professor Aldous Wick is offended
    phrase wick-insulted when Professor Aldous Wick is courteous
    change Professor Aldous Wick to offended when Professor Aldous Wick is courteous

  on the player showing the print
    phrase wick-put-it-down

  on the player giving the limestone chip while Professor Aldous Wick is not doubting
    refuse wick-no-paperweight

  after the player giving the limestone chip
    phrase wick-has-chip when the stela is not reported
    win telegram-torn when the stela is reported

  on the player showing the limestone chip
    refuse wick-hand-it-over

  after the player praising
    change Professor Aldous Wick to courteous when Professor Aldous Wick is offended
    phrase wick-soothed

  on the player saying sorry
    change Professor Aldous Wick to courteous when Professor Aldous Wick is offended
    phrase wick-soothed

  default responses
    no answer:
      phrase wick-no-answer

define condition print-to-hand: the print is on the study desk

define topics for Professor Aldous Wick
  about "the endings", "feminine endings", "words for women", "the loaf", "grammar", "the feminine", "agreement" while Professor Aldous Wick is doubting:
    refuse wick-knows-now
  about "the endings", "feminine endings", "words for women", "the loaf", "grammar", "the feminine", "agreement" while Professor Aldous Wick is not doubting:
    phrase wick-finds-it when Professor Aldous Wick is courteous and print-to-hand
    phrase wick-uses-a-book when Professor Aldous Wick is courteous and not print-to-hand
    phrase wick-asked-nicely when Professor Aldous Wick is offended
    award error-found when Professor Aldous Wick is courteous and print-to-hand
    change Professor Aldous Wick to doubting when Professor Aldous Wick is courteous and print-to-hand
    change Professor Aldous Wick to courteous when Professor Aldous Wick is offended
  about "the error", "the forgery", "the mistake", "the swallow", "forger", "fake" while Professor Aldous Wick is doubting:
    refuse wick-wants-more
  about "the error", "the forgery", "the mistake", "the swallow", "forger", "fake" while Professor Aldous Wick is not doubting:
    lose telegram-sent when Professor Aldous Wick is offended
    phrase wick-insulted when Professor Aldous Wick is courteous
    change Professor Aldous Wick to offended when Professor Aldous Wick is courteous
  about "the tool marks", "marks", "chisel marks", "the low light" while the stela is smooth:
    refuse wick-what-marks
  about "the tool marks", "marks", "chisel marks", "the low light" while Professor Aldous Wick is not doubting:
    refuse wick-marks-too-soon
  about "the tool marks", "marks", "chisel marks", "the low light" while Professor Aldous Wick is doubting:
    change the stela to reported
    phrase wick-hears-marks when not Professor Aldous Wick has the limestone chip
    win telegram-torn when Professor Aldous Wick has the limestone chip
  about "the queen", "the stela", "the stone", "sit-hapy":
    phrase wick-on-the-queen
  about "the telegram":
    phrase wick-on-the-telegram
  about "dunmore", "percival dunmore":
    phrase wick-on-dunmore

define greetings for Professor Aldous Wick
  first time: phrase wick-greets
  on return: phrase wick-greets-again

create Reis Mahmoud aka reis, foreman
  a person, very honest
  pronouns he
  in the Reis's Bench
  mood calm
  never lies
  answers honestly
  knows the-night-burial, witnessed, certain
  burdened by the-night-burial
  carries the magazine key
  states: silent, unburdened
  counter askings

  A lean man of sixty in a grey galabeya, who has dug for four expeditions and taught three of them how. He sits as if waiting to be asked something.

  on the player showing the tracing while the tracing is clean
    refuse reis-sees-clean

  on the player showing the tracing while Reis Mahmoud is unburdened
    refuse reis-has-told

  on the player showing the tracing while Reis Mahmoud is not unburdened
    change Reis Mahmoud to unburdened
    phrase reis-tells
    move the magazine key to the player

  on the player asking Reis Mahmoud for the magazine key
    refuse reis-keeps-key

  default responses
    no answer:
      phrase reis-courteous

create a magazine key aka key
  a thing, singular, keepsake

  A foot of black iron.

define topics for Reis Mahmoud
  about "the night", "the stone", "the stela", "the queen", "the burial", "the trench", "the deep cut":
    phrase reis-told-already when Reis Mahmoud is unburdened
    raise Reis Mahmoud's askings by 1 when Reis Mahmoud is silent
    phrase reis-breaking when Reis Mahmoud is silent and Reis Mahmoud's askings is at least 3
    phrase reis-rather-not when Reis Mahmoud is silent and Reis Mahmoud's askings is less than 3
  about "dunmore", "percival dunmore":
    phrase reis-dunmore-after when Reis Mahmoud is unburdened
    phrase reis-rather-not when Reis Mahmoud is silent
  about "the key", "the magazine":
    phrase reis-keeps-key
  about "the professor", "wick":
    phrase reis-on-wick

define greetings for Reis Mahmoud
  first time: phrase reis-greets
  on return: phrase reis-greets-again

create Clemence Hart aka clemence, miss hart, hart
  a person, curious
  pronouns she
  in the Darkroom
  mood calm
  states, reversible: unmet, friendly, cool

  Short hair, black fingertips, and a man's waistcoat with a loupe in every pocket.

  goal make-the-print, high
    active when developer-ready
    move to the Darkroom
    develop the glass plate
    act clemence-prints
    seek the player
    say clemence-hands-print to the player
    give the print to the player
    move to the Darkroom

  goal go-out-for-air, low
    active when Clemence Hart is in the Darkroom and not developer-ready
    act clemence-holds-up
    act clemence-wipes
    act clemence-goes-out
    move to the Courtyard

  goal go-back-to-the-plates, low
    active when Clemence Hart is in the Courtyard
    act clemence-breathes
    act clemence-goes-in
    move to the Darkroom

  when Clemence Hart moves
    phrase clemence-comes when Clemence Hart is here

  default responses
    no answer:
      phrase clemence-shrugs

define greetings for Clemence Hart
  first time:
    phrase clemence-hello
    Clemence Hart asks hurry-question
  on return:
    phrase clemence-nods

define exchange hurry-question for Clemence Hart, assertive
  answer "yes", "he did", "aye":
    change Clemence Hart to cool
    phrase clemence-goes-cool
  answer "no", "he did not", "nobody":
    change Clemence Hart to friendly
    phrase clemence-goes-warm

define initiative for Clemence Hart
  when the subject changes, when Clemence Hart is unmet:
    phrase clemence-notices

define topics for Clemence Hart
  about "the plates", "the plate", "the developer", "soda", "washing soda":
    phrase clemence-on-soda when not developer-ready
    phrase clemence-on-bath when developer-ready
  about "the water", "the pump":
    phrase clemence-on-water
  about "the stone", "the stela", "the queen":
    phrase clemence-on-stone-warm when Clemence Hart is not cool
    phrase clemence-on-stone-cool when Clemence Hart is cool
  about "the professor", "wick":
    phrase clemence-on-wick
  about "dunmore", "percival dunmore":
    phrase clemence-on-dunmore

create Yusra
  a person, cunning, somewhat vain, praiseable
  pronouns she
  in the Copy Shop
  mood calm
  feels wary of Professor Aldous Wick
  knows the-commission, witnessed, certain
  states, reversible: neutral, wary, at-ease

  A woman of fifty with grey eyes and white dust in the creases of her knuckles. Her hands lie still on the counter. They do not look as if they have ever been in a hurry.

  after the player praising
    change Yusra to at-ease
    phrase yusra-pleased

  default responses
    no answer:
      phrase yusra-no-answer

define manner for Yusra
  when Yusra is wary:
    beat "She does not look up."
    beat "Her hand moves an inch, and covers the tray."
  when Yusra is at-ease:
    beat "She turns a chip of stone over and over in her fingers as she talks."
    beat "She pours you tea without asking."

define topics for Yusra
  about "the carving", "her carving", "her work", "copies", "her hand":
    change Yusra to at-ease
    phrase yusra-pleased
  about "the queen", "the stela", "the stone", "sit-hapy":
    phrase yusra-tells when Yusra is at-ease
    phrase yusra-shuts when Yusra is not at-ease
    change Yusra to wary when Yusra is neutral
  about "the chip", "the limestone chip", "paperweights":
    phrase yusra-chip-easy when Yusra is at-ease
    phrase yusra-shuts when Yusra is not at-ease
    change Yusra to wary when Yusra is neutral
  about "dunmore", "percival dunmore":
    phrase yusra-on-dunmore

define greetings for Yusra
  first time: phrase yusra-greets
  on return: phrase yusra-greets-again

create Girgis aka rider, post rider
  a person, impulsive
  pronouns he
  in the Courtyard
  mood calm

  The post rider, nineteen years old, in a blue coat with one brass button left. He is paid by the journey, and he is not on one.

  on every turn while Girgis is here and one chance in 2
    phrase girgis-fidgets

  default responses
    no answer:
      phrase girgis-shrugs

define topics for Girgis
  about "the telegram", "london":
    phrase girgis-on-telegram
  about "the donkey":
    phrase girgis-on-donkey
  about "dunmore", "percival dunmore":
    phrase girgis-on-dunmore

define greetings for Girgis
  first time: phrase girgis-greets
  on return: phrase girgis-greets-again

create the draughtsman
  a person
  playable
  starts in the Drawing Office
  carries the purse
  counter piastres starts 4

  Ink on the right hand, a bad back, and a good eye.

create a purse
  a thing, singular

  Your purse, soft with use.

  on the player examining
    phrase purse-count with count = the draughtsman's piastres

  on the player giving the purse to Reis Mahmoud while holding the purse
    refuse reis-no-money

  on the player giving while holding the purse
    refuse not-giving

define phrase girgis-fidgets, cycling
  Girgis counts his one brass button.
or
  Girgis explains something to the donkey in a low voice.
or
  Girgis walks to the gate, looks at the sun, and walks back.
or
  Girgis pulls his coat straight, in case the telegram should come out at last.

define phrases en-US
  need-pen:
    You have nothing to mark it with. Your pen would do.
  no-reason-yet:
    You could put a red ring round it. You could not say why. You want to see how a real carver did it first, and the nearest real carving is in the rock chapel.
  ring-drawn:
    You have put your red ring where it belongs. Another would only blur it.
  sound-spelling:
    That one is right after all.
  nothing-to-mark:
    There is no spelling in that to correct.
  swallow-marked:
    Wife is a woman's word, and so great must have its loaf. There is no loaf. You put a neat red ring round the swallow, and the hair stands up on your arms. No carver of the queen's own time would have left it out.
  telegram-is-his:
    If it went missing he would only write another, and he would know who to be angry with.
  bath-already-ruined:
    The bath is brown muck already. It wants emptying.
  bath-already-right:
    The developer is right. One more drop of anything would make it wrong.
  bath-ruined:
    It goes in, and the bath turns brown from the middle outwards. You have made gravy.
  chemical-in:
    In it goes. The bath stays clear.
  bath-right:
    The soda melts away, and the whole bath takes on the colour of weak tea. That is a developer.
  water-in:
    You pour in the water. You can see the glaze at the bottom of the dish.
  jug-is-empty:
    The jug is empty.
  jug-is-full:
    The jug is full already.
  need-jug:
    You have nothing to carry water in.
  jug-filled-clear:
    You dip the jug in the basin under the filter jar. It comes up clear.
  jug-filled-gritty:
    You work the handle. The water comes up in a rush, brown with sand.
  fill-from-what:
    There is a pump in the yard behind the kitchen, and a filter jar beside it. You would have to say which.
  no-water-there:
    There is no water in that.
  pump-splashes:
    It coughs a cupful of brown water over your shoes.
  nowhere-to-pour:
    Not here. The dish is in the darkroom.
  not-in-the-dish:
    That has no business in a developer.
  pour-instead:
    What goes in the dish is what is in the bottle, not the bottle. You could pour it.
  dish-emptied:
    You rinse the dish at the sink and stand it back on the bench, clean.
  plate-is-hers:
    Miss Hart has been known to bite.
  leave-it-to-her:
    You know better than to try.
  you-praise:
    You say something kind, and find that you mean most of it.
  praise-wasted:
    It takes no notice.
  stela-raked:
    You crouch at the ledge. The light runs flat along the stone, and the smooth face stands up in ridges. Every sign has a bright, square-ended cut at the bottom of it, as fresh as a bite in an apple. No copper tool made those. That is a steel chisel.
  stela-daylight:
    Flat daylight fills the doorway behind you and falls straight on the stone. The face is as smooth as cream. It is perfect, which is what everybody says about it.
  stela-flat:
    You hold the light up to the face of the stone. It shines straight back at you, smooth and blank. If there is anything to see, it is not to be seen from the front.
  stela-taking:
    It took eight men and a sledge to bring it here.
  purse-count:
    Your purse, soft with use. There are {number:count} piastres in it.
  stela-heavy:
    It does not so much as creak.
  yusra-pay-first:
    "In this shop," says Yusra, "the money goes first and the hand goes after."
  chip-not-for-sale:
    "That is not for sale," says Yusra. "It is a thing I keep. Why do you want it?"
  chip-sold:
    "For your papers? Take it," says Yusra. "It was only practice."
  scarab-sold:
    "You chose the best one," says Yusra, and for the first time she smiles.
  wick-looms:
    The room seems to have been arranged around the Professor, and to know it.
  wick-sees-clean:
    "Very neat," says the Professor. "Very neat indeed. Leave it as it is."
  wick-insulted:
    "You will tell me," says the Professor, rising, "that thirty years have not taught me to read a line of hieroglyphs? You draw, sir. I read." He puts one hand on the telegram.
  telegram-sent:
    "Girgis!" roars the Professor. There is a clatter of hooves in the courtyard before you can say another word.{br}{br}London has it by nightfall. By the summer a Mr. Percival Dunmore has written a very funny letter to every journal in Europe, and the expedition does not dig again.
  wick-put-it-down:
    "On the desk, on the desk," says the Professor. "Where I can see it."
  wick-no-paperweight:
    "I have a paperweight," says the Professor.
  wick-hand-it-over:
    "I can see nothing from here," says the Professor. "Give it to me."
  wick-has-chip:
    He turns the chip to the window and reads it twice. "A sedge, a vulture, a swallow, and no loaf. Bought in the village?" He sits down slowly. "The same slip by the same hand. And yet a man may copy a true stone, faults and all. If I knew how the stone itself was cut..."
  telegram-torn:
    The Professor looks at the chip, and then for a long time at nothing. "New steel," he says, "and the same missing loaf. Somebody knew exactly what I hoped to read."{br}{br}He picks up the telegram and tears it across, and across again. "I found the error myself, you know," he says presently. "In the middle of a lecture. You will remember to say so." You tell him that you will remember it all your life.
  wick-soothed:
    "Well," says the Professor, "well," and his moustache settles. "One likes to be of use to the young. Ask me anything about the grammar. Anything at all."
  wick-no-answer:
    "Not my subject," says the Professor, as if that settled whether it was one.
  wick-asked-nicely:
    "I am not in the humour to teach," says the Professor, "those who already know everything." But you have asked, and you wait with your pencil out, and his hand comes away from the telegram. "Well. Ask me again, when I have got my breath."
  wick-knows-now:
    "The loaf," says the Professor. "Yes. I know about the loaf."
  wick-finds-it:
    "Ah, now!" says the Professor, who has been waiting all season to be asked. "A word that describes a woman ends in t, the little loaf, always. A child could see it. Look, here is a wife, and here is the swallow for great, and here directly after it is..."{br}{br}His finger stays where it is on the print. It is a long time before he speaks. "One slip," he says, in a smaller voice. "A mason may slip once. I should want more than grammar. I should want to know how it was cut, and who else has made the same mistake."
  wick-uses-a-book:
    "Ah, now!" says the Professor, and reaches for the nearest example, which is page forty of his own grammar. The loaf is there on page forty, and he is delighted with it. He always takes whatever is nearest to hand.
  wick-wants-more:
    "I have eyes," says the Professor quietly. "One slip. Bring me something more than one slip."
  wick-what-marks:
    "What marks?" says the Professor. You have not seen any yet that you could describe to him.
  wick-marks-too-soon:
    "Tool marks!" says the Professor. "On my queen!" He is not ready to hear it.
  wick-hears-marks:
    You tell him about the lantern on the ledge, and the square bright cuts. He asks how wide, and you show him with finger and thumb. "Steel," he says. "Then there is a carver, and he is alive, and he spells badly. If only one had something else from his hand."
  wick-on-the-queen:
    "Sit-Hapy!" says the Professor. "Not in one king list. Not in one. I shall have to write a new chapter, and everybody else will have to throw one away."
  wick-on-the-telegram:
    "It goes today," says the Professor. "I am only considering whether MUST is too strong a word."
  wick-on-dunmore:
    "A clever man," says the Professor, "who corrected me at dinner. I dismissed him before the fruit."
  wick-greets:
    "My dear fellow!" says the Professor. "Come in, come in. If you have a question about the grammar, I always have time for a question about the grammar."
  wick-greets-again:
    "Yes, yes?" says the Professor.
  reis-sees-clean:
    He admires the line of the birds. "It is good work," he says. "Do you have a question about it?"
  reis-has-told:
    "I have told you, and I sleep better," says the Reis.
  reis-tells:
    He looks at the red ring for a long time. "So you know already," he says. "Then I am not accusing. I am answering."{br}{br}"Five nights ago I saw a lamp in the Deep Cut. I saw Mr. Dunmore, and a sledge, and that stone going into the ground that everyone says came out of it. I said nothing. The Professor was so happy." He takes the key from his belt and puts it in your hand. "Look at it low down, with a small light. That is how my father looked at a wall."
  reis-no-money:
    "Put that away," says the Reis, and the bench is suddenly colder. "I am paid for digging. I am not paid for speaking."
  reis-keeps-key:
    "The key is for a man who has a reason to look," says the Reis. "Do you have a reason? Show me the reason."
  reis-courteous:
    "God knows," says the Reis, politely.
  reis-told-already:
    "It is as I told you," says the Reis. "It went in before it came out."
  reis-breaking:
    "Ask your own paper," says the Reis suddenly. "If your paper says what I saw, bring it here, and I will not have to begin."
  reis-rather-not:
    "There are things I would rather not be asked," says the Reis. "I will not tell you a lie. So I will not tell you anything."
  reis-dunmore-after:
    "He dug badly, too," says the Reis.
  reis-on-wick:
    "He shouts," says the Reis, "and he pays on Thursday, and in my son's fever he sat up two nights. I do not like to see a man like that made small."
  reis-greets:
    "Peace be upon you," says the Reis, and moves along the bench to make room.
  reis-greets-again:
    "Welcome, and welcome again," says the Reis.
  clemence-hello:
    "Mind the plates," says Miss Hart. "Did the Professor send you to hurry me?"
  clemence-goes-cool:
    "Then tell him that chemistry does not take orders," says Miss Hart.
  clemence-goes-warm:
    "Good. Then you may stay," says Miss Hart. "I have the queen on a plate and no soda to bring her out with. If you want to be useful, the recipe is on the card."
  clemence-notices:
    "I asked you something," says Miss Hart, "and I notice that you have not said."
  clemence-holds-up:
    Miss Hart holds a plate up to the red lamp, and puts it down again.
  clemence-wipes:
    Miss Hart looks into an empty tin marked SODA, as if it might have changed its mind.
  clemence-goes-out:
    "Air," says Miss Hart, and wipes her hands to go out.
  clemence-breathes:
    Miss Hart stands in the sun with her eyes shut.
  clemence-goes-in:
    Miss Hart sighs, and turns back towards her plates.
  not-giving:
    You will want that yourself. You could always show it.
  clemence-comes:
    Miss Hart comes in, frowning at the light.
  clemence-nods:
    Miss Hart nods, with a brush between her teeth.
  clemence-shrugs:
    "I only know what it looks like," says Miss Hart. "Never what it means."
  clemence-prints:
    Miss Hart slides the plate into the bath and rocks it, counting under her breath. A queen comes up out of the white like somebody surfacing in a pool. Then there is a great deal of rinsing, and a sheet of paper, and the sun.
  clemence-hands-print:
    "There," says Miss Hart. "You can count the hairs on the vulture. Put it in front of somebody who can read."
  clemence-on-soda:
    "I am out of soda," says Miss Hart. "Ordinary washing soda. It ought to be in a photographer's trunk, and I daresay it is in somebody's kitchen. Without it the plate will cook in this heat."
  clemence-on-bath:
    "It is a lovely bath," says Miss Hart. "I could kiss it."
  clemence-on-water:
    "Never from the pump," says Miss Hart. "There is half the desert in it. The big jar beside it drips clean."
  clemence-on-stone-warm:
    "I took it at noon, and it came out flat as a plate," says Miss Hart. "If I wanted to see how it was cut, I should want one small light, very low, and no daylight at all."
  clemence-on-stone-cool:
    "It is a stone," says Miss Hart. "I took its picture."
  clemence-on-wick:
    "Never tell him a thing," says Miss Hart. "Ask him, and put the answer where he will trip over it."
  clemence-on-dunmore:
    "He used to laugh at things before they happened," says Miss Hart. "I did not care for it."
  yusra-pleased:
    "You see it?" says Yusra. "One stroke for the back, one for the wing. My father needed three." She puts both hands flat on the counter, very pleased.
  yusra-no-answer:
    "I sell copies," says Yusra. "I do not sell news."
  yusra-tells:
    "A gentleman wanted a queen for his garden in England," says Yusra. "He wrote out the words himself, and I cut what he wrote. A big stone. Good stone." She frowns. "He laughed when he paid me. People do not laugh at my work."
  yusra-shuts:
    "What do you want with that?" says Yusra. "I do not know anything about it."
  yusra-chip-easy:
    "That? It was practice, for a big piece," says Yusra. "It holds down paper. One piastre."
  yusra-on-dunmore:
    "I do not ask customers for names," says Yusra. "They only have to invent one."
  yusra-greets:
    "Everything here is new," says Yusra. "It says so on the ticket. Look at what you like." She watches to see what that is.
  yusra-greets-again:
    "You again," says Yusra. "Good."
  girgis-shrugs:
    "I carry letters," says Girgis. "I do not read them."
  girgis-on-telegram:
    "He says today," says Girgis. "He said it yesterday also."
  girgis-on-donkey:
    "She is faster than she looks," says Girgis. "She would have to be."
  girgis-on-dunmore:
    "He gave me a whole piastre to tell him when the Professor's telegram went," says Girgis. "He is at the hotel in the town. I think he is waiting for a joke."
  girgis-greets:
    "Is it finished?" says Girgis. "Do you have it? No. Nobody has it."
  girgis-greets-again:
    "Is it finished now?" says Girgis.

before the game starts
  change the player to the draughtsman
