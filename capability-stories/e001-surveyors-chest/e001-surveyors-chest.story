story
  title: The Surveyor's Chest
  id: e001-surveyors-chest
  story-version: 1.0.0
  ifid: 7C1E54A2-93B8-4D06-A1F7-52E08B6C3D91
  authors:
    Sharpee Corpus
  description: A drowned village, dry for one summer, and a week's wages somewhere under it.
  prologue:
    The Skelder reservoir drowned the village of Nether Skelder in 1923. This summer, the driest anybody can remember, it has given the village back.

    You are a clerk at the county museum. You have a borrowed map, a brass compass, a day's leave and the wrong shoes. Somewhere down there is the pay chest of Ansel Fray, surveyor, who lost a week's wages on the last afternoon before the water came and was never allowed to forget it.
  use scoring
    rank "Day Tripper" at 0
    rank "Mudlark" at 15
    rank "Assistant Surveyor" at 30
    rank "Keeper of Drowned Things" at 50

  on every turn while the player is in the Drowned Village and one chance in 9
    phrase village-air

  on every turn while pike-is-left-behind
    move Desmond Pike here
    phrase pike-catches-up

  when sluice expires
    lose washed-away when the player is in the Mud Flat
    change the Mud Flat to flooded when the player is not in the Mud Flat
    phrase water-comes when the player is not in the Mud Flat
    restart ebb when the player is not in the Mud Flat and the player is not in Heron Knoll

  when ebb expires
    change the Mud Flat to drained
    reset sluice
    phrase water-goes

## ---- The regions ----

create the Rim
  a region

create the Drowned Village
  a region

  after the player entering, once
    phrase village-hush
      Below the old waterline the birdsong stops. Everything from here down is the same grey.

create the Mud Flat
  a region
  states, reversible: drained, flooded
  score got-past-the-constable worth 5

  after the player entering
    phrase wren-salutes when sluice has not started and Constable Wren is untroubled
    phrase wren-salutes-slowly when sluice has not started and Constable Wren is doubtful
    phrase siren-sounds when sluice has not started
    award got-past-the-constable
    start sluice

create a sun aka sky, sunlight
  a thing, singular, scenery
  in the Drowned Village

  It has been doing this since May. The county has begun to take it personally.

create a silt aka mud, dust, ground
  a thing, singular, scenery
  in the Drowned Village

  Thirty-two years of it, laid down fine as flour and baked into plates.

## ---- The rim ----

create the Overlook
  a room
  in the Rim
  north to the Dam Walk
  east to the Water Board Hut
  down to the Old Road

  first time
    The bus leaves you at the overlook, where a parapet was built in 1924 so that people could admire the water. There is no water. There is a grey village in the bottom of a grey bowl, with a church tower sticking up out of it like a raised hand.

    The dam walk runs north, the Water Board has a hut to the east, and the old road goes down.

  A parapet, a bus stop, and a view of a village that ought not to be there. The dam walk runs north, the Water Board has a hut to the east, and the old road goes down.

create a parapet aka wall
  a thing, singular, scenery
  in the Overlook

  A brass plate on it says ENJOY THE LAKE.

create a bus stop aka timetable, sign
  a thing, singular, scenery
  in the Overlook

  There is a bus at six. There is always a bus at six; it is the ones before it that are a matter of opinion.

create a view aka village, bowl, valley, tower, church tower, chimney, bridge, humped bridge, lake, dam
  a thing, singular, scenery
  in the Overlook and the Dam Walk

  From up here you can make out the tower, a chimney, and a humped bridge between them. South of the bridge the mud is wet, and it shines.

create the Water Board Hut aka hut
  a room
  in the Rim

  Creosote, a cold kettle and a row of pegs. A notice about hats has been pinned over a notice about boots. The door is to the west.

create a pegs aka peg, row of pegs
  a supporter, singular of pegses, scenery
  in the Water Board Hut
  holds 3

  Three pegs, for a staff of one.

create a kettle
  a thing, singular, scenery
  in the Water Board Hut

  Stone cold, with a dead wasp in it.

create a notice aka notices, hats, boots
  a thing, singular, scenery, readable with text "HATS ARE TO BE WORN. BOOTS ARE TO BE WORN."
  in the Water Board Hut

  HATS ARE TO BE WORN. Under it, more faintly, BOOTS ARE TO BE WORN. Nobody has thought to mention trousers.

create a Water Board coat aka coat, oilskin, uniform
  a thing, singular, wearable, unwanted
  on the pegs

  A long black oilskin with SKELDER WATER BOARD across the back in yellow. It would make anybody official.

  after the player taking, once
    phrase coat-nobody
      Nobody asks what you are doing. The hut has a used-to-it look.

create the Dam Walk
  a room
  in the Rim
  north is blocked: valve-house-locked

  A straight walk along the top of the dam, with the dry valley on one side and a long drop on the other. A siren stands on a pole, and an iron valve house shuts off the north end.

create a siren aka pole, horn
  a thing, singular, scenery
  in the Dam Walk

  A grey trumpet the size of a dustbin. [strong:SLUICE OPENING], says the plate. [strong:SIX MINUTES FROM SIREN. CLEAR THE FLAT.]

create a valve house aka iron door, sluice
  a thing, singular, scenery
  in the Dam Walk

  An iron box with an iron door and somebody humming inside it. The hum has the sound of a person with a wheel to turn and a time to turn it at.

  on the player opening
    refuse valve-house-locked

create the Old Road
  a room
  in the Rim
  west to the Slipway
  down to the Foot of the Street

  The old road drops over the edge of the bowl and keeps going, as it did when there was somewhere to go. Halfway down a white line of dried weed marks where the lake used to stop. A slipway lies west, and the street begins below.

create a white line aka weed, dried weed, waterline, line, road, old road
  a thing, singular, scenery
  in the Old Road

  Weed, bleached to string. You step over it with more ceremony than you meant to.

create the Slipway
  a room
  in the Rim
  north to Orrin's Shed
  south to Heron Knoll, one-way while the Mud Flat is flooded and the player is in Heron Knoll

  A concrete ramp that runs confidently down into nothing, with a rowing boat on trestles at the top of it. A shed stands to the north, and the old road is back to the east.

create a ramp aka concrete, trestles
  a thing, singular, scenery
  in the Slipway

  It stops forty feet above the nearest puddle.

create a rowing boat aka boat, dinghy
  a supporter, singular, scenery, enterable
  in the Slipway

  Tarred so often that there may be more tar than boat. HOPE is painted on the stern, and under it, in smaller letters, 2.

  on the player entering while the rowing boat is in the Slipway
    refuse boat-is-high-and-dry

  on the player entering while not the player has the pay chest
    refuse not-without-the-chest

  after the player entering
    win chest-goes-home

create Orrin Tull aka orrin, tull, diver
  a person, cunning, slightly honest
  pronouns he
  in the Slipway
  states: caulking, smoking
  mood content
  score paid-the-diver worth 5

  A small brown man of seventy with forearms like rope. He went down in a lead hat for thirty years and came up each time with an opinion.

  phrase detail while Orrin Tull is caulking:
    He is caulking the seams of a boat with nothing under it.

  phrase detail while Orrin Tull is smoking:
    He is sitting on the gunwale in a blue cloud, doing nothing at all, with great skill.

  on the player giving the tobacco tin
    move the tobacco tin to Orrin Tull
    change Orrin Tull to smoking
    award paid-the-diver
    phrase orrin-pays

  on the player showing the tobacco tin while Orrin Tull is not smoking
    phrase orrin-hand-it-over

  on the player showing while Orrin Tull is not smoking
    phrase orrin-not-that

  goal fetch-the-clerk, critical
    active when the Mud Flat is flooded and the player is in Heron Knoll
    act orrin-pushes-off
    move to Heron Knoll
    say orrin-get-in to the player

create Orrin's Shed aka shed
  a room
  in the Rim

  Shelves on three sides, and on the shelves everything that ever fell out of a boat. It smells of tar and drowned leather. The slipway is south.

create some shelves aka shelf, things
  a supporter, plural of shelf, scenery
  in the Orrin's Shed

  Bottles, oarlocks, false teeth, a sewing machine. Each has a paper label with a date and a depth.

create a diving boot aka lead boot, boot
  a thing, singular
  on the shelves

  A lead-soled diving boot, left foot. The label says 1931, 40 ft, MINE.

  on the player taking
    refuse boot-is-orrins

## ---- The village ----

create the Foot of the Street aka street
  a room
  in the Drowned Village
  east to the Post Office
  south to the Market Cross

  The road becomes a street here, by growing doorsteps. The cobbles are cracked mud with cobbles under it. The post office is the ruin on the east side, the market cross is south, and the road climbs back up behind you.

create some cobbles aka doorsteps
  a thing, plural, scenery
  in the Foot of the Street

  Each has a neat grey hat of silt.

create the Post Office
  a room
  in the Drowned Village

  Four walls, a counter and the sky. Somebody took the roof in 1923 because slates were worth having, and left the letter rack because letters were not. The street is west.

create a counter
  a supporter, singular, scenery
  in the Post Office

  Worn in two places by elbows, on opposite sides.

create a letter rack aka rack, pigeonholes, letters
  a container, singular, scenery
  in the Post Office

  Pigeonholes, A to Z, full of silt from A to Y.

create a postcard aka card
  a thing, singular, readable, unwanted
  in the letter rack

  on the player reading
    phrase postcard-back

  A picture postcard of Nether Skelder, brown as tea, in a slip of oiled paper. On the back: MR. A. FRAY, AT MRS. DIMMOCK'S, SMITHY LANE. WAGES TO BE HELD UNTIL SATURDAY. BY ORDER.

create the Market Cross
  a room
  in the Drowned Village
  west to the Churchyard
  east to Smithy Lane
  south to the Packhorse Bridge

  first time
    A stone cross on three steps, in the middle of everything, with nothing going on around it for the first time in its life. There are footprints in the dust, and they are not yours.

    The street is north, the church is west, Smithy Lane goes east, and the ground falls away south to a bridge.

  A stone cross on three steps. The street is north, the church is west, Smithy Lane goes east, and the ground falls away south to a bridge.

  after the player entering, once
    change Desmond Pike to trailing
    phrase pike-introduces-himself

create a stone cross aka cross, steps
  a supporter, singular of crosses, scenery, enterable
  in the Market Cross

  Rounded at the edges, like a sweet somebody has given up on.

create some footprints aka prints
  a thing, plural, scenery
  in the Market Cross

  Narrow, expensive, and going round in circles.

create Desmond Pike aka desmond, pike, collector, suit, linen suit
  a person, very vain, curious
  pronouns he
  in the Market Cross
  states: unmet, trailing, corrected
  mood cheerful
  temperament desire over honor
  carries the field notebook
  score let-pike-talk worth 5

  A cream linen suit with a man in it. He has a private museum in Cheltenham, and he has mentioned it.

  on the player showing the borrowed map
    lose pike-gets-there-first when the borrowed map is crossed
    phrase pike-has-seen-it when Desmond Pike is corrected and the borrowed map is not crossed
    phrase pike-corrects-the-map when Desmond Pike is trailing and the borrowed map is not crossed
    award let-pike-talk when the borrowed map is not crossed
    change Desmond Pike to corrected when the borrowed map is not crossed

  on the player giving
    refuse pike-wants-nothing-of-yours

  on every turn while Desmond Pike is here and one chance in 5
    phrase pike-remarks

create a field notebook aka notebook
  a thing, singular

  Fray's own field notebook, in red leather. Pike keeps it shut with one finger.

  on the player taking, reading, examining
    refuse pike-shuts-the-book

create the Churchyard
  a room
  in the Drowned Village
  west to the Nave

  The graves were moved up the hill before the water came, and each left a neat oblong dent behind. The church is west, without its roof. The cross is east.

create some dents aka graves, dent, grave
  a thing, plural, scenery
  in the Churchyard

  Empty, every one. The parish was very thorough, and sent out a bill.

create the Nave
  a room
  in the Drowned Village
  up to the Church Tower

  A long stone box full of sunlight. The floor is dried mud with the tops of the pews showing, so the congregation would have to sit very low. A stair goes up into the tower. The churchyard is east.

create some pews aka pew, congregation, floor, stair
  a thing, plural, scenery
  in the Nave

  Oak, black as coal, and still uncomfortable.

create a hymn number aka number, numeral
  a thing, singular, unwanted
  in the Nave

  A painted wooden 4 from the hymn board. It may have been a 14, or a 140.

create the Church Tower
  a room
  in the Drowned Village

  The bell went for scrap, but the tower is sound, and the whole valley turns round it: the chimney to the west, the hump of the bridge to the south, and past the bridge the wet flat. The stair goes down.

  after the player entering
    phrase pike-no-stairs when Desmond Pike is in the Nave

  on the player listening
    phrase tower-jackdaw
      They say the bell still rings under the water. There is no water, and no bell. A jackdaw says something short.

create a jackdaw aka bird
  a thing, singular, scenery
  in the Church Tower

  It has the only roof in Nether Skelder and is not taking lodgers.

create Smithy Lane
  a room
  in the Drowned Village
  north to the Smithy
  east to the Lodging House
  south to the Schoolroom

  A lane one cart wide, between garden walls with no gardens. The smithy is north, a tall lodging house is east, and the school is south. The cross is back to the west.

create some garden walls aka garden wall, walls
  a thing, plural, scenery
  in the Smithy Lane

  Somebody trained a pear tree along one of them. It is still there, in the sense that a skeleton is still there.

create the Smithy
  a room
  in the Drowned Village

  The forge is a brick hearth with a drift of silt where the fire was. Iron has not done well down here. The lane is south.

create a forge aka hearth, bricks
  a thing, singular, scenery
  in the Smithy

  You hold your hand over it. You cannot help it. It is cold.

create a hoof scraper aka scraper, hoof knife
  a thing, singular, blade, unwanted
  in the Smithy

  A smith's tool for cleaning hooves, a flat steel blade with a hooked end. It was packed in grease, and it is as good as the day it was drowned.

create a horseshoe
  a thing, singular, unwanted
  in the Smithy

  Mostly rust, in the shape of luck.

create the Lodging House
  a room
  in the Drowned Village

  A tall narrow house with a tall narrow doorway and nothing behind either of them. The doorstep is the widest thing about it. The lane is west.

create a doorway aka house, painted board, board
  a thing, singular, scenery
  in the Lodging House

  A painted board over it still says DIM, and MEN ONLY.

create a doorstep aka step, crust, letters
  a thing, singular, scenery, silted
  in the Lodging House

  on the player examining
    phrase step-crusted when the doorstep is crusted
    phrase step-clean when the doorstep is scraped

create the Schoolroom
  a room
  in the Drowned Village

  Two rows of iron desk legs, with the desks gone. The blackboard is slate and went nowhere. The lane is north.

create a blackboard aka slate, desk legs, desks
  a thing, singular, scenery
  in the Schoolroom

  The chalk is long gone, but someone scratched it in with a nail: LAST DAY. Then, smaller: hooray.

create the Packhorse Bridge
  a room
  in the Drowned Village
  east to Crane's Farmyard
  west to the Mill Yard
  south to the Mud Edge

  A humped bridge, just wide enough for a horse and its opinions. The river under it is a brown thread. A farm lies east and a mill west; south, the dry ground gives out at the edge of the flat. The cross is north.

create a river aka thread, stream
  a thing, singular, scenery
  in the Packhorse Bridge

  It has gone back to exactly where it was. Rivers do not read notices.

create Crane's Farmyard aka farm, yard
  a room
  in the Drowned Village
  north to the Drowned Kitchen

  A square yard, swept. Somebody has swept it today. There is a kitchen to the north, or the walls of one, and the bridge is west.

create some broom marks aka swept yard, marks, broom, walls
  a thing, plural, scenery
  in the Crane's Farmyard

  Long even strokes, right into the corners.

create Mabel Crane aka mabel, farmer
  a person, stubborn, loyal
  pronouns she
  in the Crane's Farmyard
  states: guarded, kindly
  mood suspicious
  feels wary of the museum clerk
  knows frays-lodging, witnessed, certain
  carries the tobacco tin
  score brought-the-dog-home worth 5

  A broad woman of sixty in a flowered apron and wellingtons, holding a broom as if it had been issued to her.

  on the player asking or telling Mabel Crane about anything while dressed-as-the-board
    refuse mabel-not-to-the-board

  on the player talking while dressed-as-the-board
    refuse mabel-not-to-the-board

  on the player giving the china dog while not dressed-as-the-board
    move the china dog to Mabel Crane
    move the tobacco tin to the player
    change Mabel Crane to kindly
    award brought-the-dog-home
    phrase mabel-has-the-dog

  on the player showing the china dog while not dressed-as-the-board
    phrase mabel-sees-the-dog

  on the player giving while dressed-as-the-board
    refuse mabel-not-to-the-board

  on the player showing while dressed-as-the-board
    refuse mabel-not-to-the-board

  on the player showing while not dressed-as-the-board
    phrase mabel-not-that

create a tobacco tin aka tobacco, tin, shag
  a thing, singular of tobacco tins, readable with text "BLACK BELL SHAG. NONE STRONGER."

  A flat tin of Black Bell Shag, the seal unbroken.

  on the player giving while Mabel Crane is here
    refuse mabel-done-with-tobacco

define trait belongs-to-mabel
  on the player taking while Mabel Crane is guarded
    refuse mabel-minds-her-things

create a spade
  a thing, singular, belongs-to-mabel, unwanted
  in the Crane's Farmyard

  A garden spade, worn bright.

create a sheep hurdle aka hurdle, fence
  a thing, singular, belongs-to-mabel, unwanted
  in the Crane's Farmyard

  A panel of woven hazel, wide as a door and light as a chair. A sheep cannot get through it, and a person could stand on it.

create the Drowned Kitchen
  a room
  in the Drowned Village

  A range, a stone sink and a window with a view of mud. The dresser fell forward in some past year and is lying on its face. The yard is south.

create a range aka sink, window
  a thing, singular, scenery
  in the Drowned Kitchen

  Blackleaded once a week for forty years, then not.

create a dresser
  a container, singular, scenery, openable, starts closed
  in the Drowned Kitchen

  Face down, but one cupboard door has ended up on top.

create a china dog aka dog, spaniel
  a thing, singular
  in the dresser

  A china spaniel with one ear chipped and a look of having waited. Not a scratch on it otherwise.

  on the player giving while Orrin Tull is here
    refuse orrin-knows-the-dog

create the Mill Yard
  a room
  in the Drowned Village
  up to the Chimney Foot

  The mill itself is a heap. Its chimney is not, and stands on a bank of rubble above the yard as if the rest had let it down. A path climbs up to it. The bridge is east.

create a heap aka mill, cogwheel, rubble, bank, path
  a thing, singular, scenery
  in the Mill Yard

  Brick, slate, and one enormous cogwheel. It is on the west bank. Your map has it on the east.

create the Chimney Foot
  a room
  in the Drowned Village

  You stand with your back to ninety feet of brick. From here the tower lines up over the rooftops that are not there, and the wet flat lies open to the south-east. The path goes down.

create a chimney aka mill chimney, brick
  a thing, singular, scenery
  in the Chimney Foot

  NETHER SKELDER WOOLLEN CO., in white brick, reading downwards.

create the Mud Edge
  a room
  in the Drowned Village
  south to the Near Flat
  south is blocked while not dressed-as-the-board: wren-turns-you-back
  south is blocked while the borrowed map is not crossed: no-reason-to-go
  south is blocked while the Mud Flat is flooded: flat-under-water

  The cracked ground ends in a line as neat as a pavement. {the-flat-dry}{the-flat-wet} A long way off there is a green knoll with a heron on it. The bridge is north.

  after the player entering
    change Constable Wren to doubtful when not dressed-as-the-board

create a green knoll aka knoll, heron
  a thing, singular, scenery
  in the Mud Edge and the Near Flat and the Soft Middle and the Far Flat

  An island, when there is a lake to be an island in. The heron has not moved. It may be a post.

create Constable Wren aka wren, constable, policeman
  a person, honest
  pronouns he
  in the Mud Edge
  states: untroubled, doubtful
  mood calm
  temperament duty over desire
  never breaks a promise
  answers honestly

  A young constable in full uniform, helmet included, in ninety degrees. He has a folding chair and is not sitting on it.

  on the player giving, showing
    refuse wren-no-gifts

create a folding chair aka chair
  a supporter, singular, scenery, enterable
  in the Mud Edge

  Canvas, with SEAFORD on the back.

  on the player entering
    refuse wrens-chair

create a skyline aka tower, church tower, church, valley, wet flat, flat
  a thing, singular, scenery
  in the Church Tower and the Chimney Foot and the Churchyard and the Market Cross and the Packhorse Bridge and the Mill Yard

  Take the water away from Nether Skelder and three things still stand up out of it: the church tower, the packhorse bridge and the mill chimney. A man who wanted to be found again would measure from those.

create a humped bridge aka bridge, hump
  a thing, singular, scenery
  in the Church Tower and the Market Cross and the Packhorse Bridge and the Mill Yard and the Mud Edge

  Forty feet of stone in one long shrug. It has been under water for thirty-two years and has not noticed.

## ---- The flat ----

create the Near Flat
  a room
  in the Mud Flat
  south to the Soft Middle
  south is blocked while the sheep hurdle is not in the Near Flat or the player has the sheep hurdle: nothing-to-stand-on

  Wet mud, firm underneath if you keep moving. The edge is north. Ahead, to the south, the surface goes the colour of milky tea.

create a wet mud aka mud, surface, milky part
  a supporter, singular, scenery
  in the Near Flat

  It holds you if you are quick and it knows if you are not. The milky part, to the south, does not hold anything narrower than a door.

create a brown mud aka mud, sand, ribs, porridge
  a thing, singular, scenery
  in the Soft Middle and the Far Flat

  You try not to look at it for long. It gives you ideas about sinking.

create the Soft Middle
  a room
  in the Mud Flat
  south to the Far Flat

  The hurdle bends under you and the mud comes up through it like porridge. North is back. South looks firmer, though it could hardly look less firm.

create the Far Flat
  a room
  in the Mud Flat
  south to Heron Knoll

  Ribs of hard sand, and wet between them. The knoll is just to the south, with grass on it.

create Heron Knoll
  a room
  north is blocked while the Mud Flat is flooded: flat-under-water
  score crossed-the-flat worth 10

  A hump of rough grass the size of a tennis court, with the whole valley standing round it. It was a post. The heron is on the other side, looking offended.

  after the player entering
    award crossed-the-flat

  after Orrin Tull entering
    move the rowing boat to Heron Knoll
    phrase orrin-lands
    phrase orrin-brings-the-spade when not the player has the spade and the turf is whole-turf
    move the spade to Heron Knoll when not the player has the spade and the turf is whole-turf

create a turf aka ground, grass, hump
  a thing, singular of turfs, scenery, diggable with the spade
  in the Heron Knoll
  states: whole-turf, dug

  on the player examining
    phrase turf-whole when the turf is whole-turf
    phrase turf-dug when the turf is dug

  on the player digging while the turf is not whole-turf
    refuse already-dug

  on the player digging while the turf is whole-turf
    change the turf to dug
    move the pay chest to Heron Knoll
    phrase chest-comes-up

create a pay chest aka chest, box
  a container, singular, openable, starts closed

  An iron box with rope handles and A. FRAY stencilled on the lid. It is about as heavy as a week's wages ought to be.

create some wage packets aka packets, wages, envelopes
  a thing, plural
  in the pay chest

  Forty-one small brown envelopes, each with a name on it in the same careful hand, and each still sealed.

create a pay book aka ledger, book
  a thing, singular, readable
  in the pay chest

  on the player examining, reading
    phrase pay-book-reads

  A narrow account book in oilcloth.

## ---- Things nobody will take from you ----

define trait unwanted
  on the player giving while Orrin Tull is here
    refuse orrin-not-that

  on the player giving while Mabel Crane is here and dressed-as-the-board
    refuse mabel-not-to-the-board

  on the player giving while Mabel Crane is here
    refuse mabel-not-that

## ---- Scraping ----

define trait blade

define trait silted
  silted states: crusted, scraped
  score first-bearing worth 10

  on the player scraping, scraping-with while it is not crusted
    refuse already-scraped

  on the player scraping, scraping-with while not the player has the hoof scraper
    refuse fingers-only

  on the player scraping, scraping-with while the player has the hoof scraper
    change it to scraped
    award first-bearing
    phrase bearing-in-stone

define action scraping
  grammar
    scrape or scour or clean or scrub the target
    scrape or scour or clean [the] mud or silt or crust off or from the target
  the target must be reachable
  default responses
    no answer:
      phrase nothing-to-scrape

define action scraping-with
  grammar
    scrape or scour or clean or scrub the target with the tool
  the tool is an instrument
  the target must be reachable
  default responses
    no answer:
      phrase nothing-to-scrape

  on the player scraping-with while the tool is not a blade
    refuse wrong-tool

## ---- Sighting ----

define condition bearings-missing: the doorstep is crusted or Orrin Tull is caulking or Desmond Pike is not corrected

define condition at-the-chimney: the player is in the Chimney Foot

define condition at-the-tower: the player is in the Church Tower

define condition at-the-bridge: the player is in the Packhorse Bridge

define condition no-landmark-here: not at-the-chimney and not at-the-tower and not at-the-bridge

define action sighting
  grammar
    take [a] bearing or sighting
    take [a] bearing or sighting from here
    sight
    use or sight [the] compass
  score fixed-the-spot worth 10

  on the player sighting while not the player has the brass compass
    refuse no-compass

  on the player sighting while not the player has the borrowed map
    refuse no-map

  on the player sighting while the borrowed map is crossed
    refuse spot-already-fixed

  on the player sighting while bearings-missing
    refuse bearings-not-known

  on the player sighting while no-landmark-here
    refuse nothing-to-sight-on

  on the player sighting while not no-landmark-here
    select on the borrowed map's state
      when blank
        phrase first-line-drawn when at-the-chimney
        phrase line-spoiled when not at-the-chimney
        change the borrowed map to one-line when at-the-chimney
      when one-line
        phrase second-line-drawn when at-the-tower
        phrase line-spoiled when not at-the-tower
        change the borrowed map to two-lines when at-the-tower
        change the borrowed map to blank when not at-the-tower
      when two-lines
        phrase third-line-drawn when at-the-bridge
        phrase line-spoiled when not at-the-bridge
        award fixed-the-spot when at-the-bridge
        change the borrowed map to crossed when at-the-bridge
        change the borrowed map to blank when not at-the-bridge

## ---- The siren and the water ----

define timer sluice
  winding
    The siren winds itself down. Far off, on the dam, somebody spits on his hands.
  creaking
    From the dam comes the creak of an iron wheel, and then another creak.
  grinding
    Iron grinds on iron. All over the wet flat, small birds get up at once.
  dripping
    There is a sound from the dam like a bath being thought about.
  roaring
    The sound from the dam is not a drip any more.

define timer ebb
  brimming
  standing
  settling
  slackening
  turning
  falling
  thinning
  draining
  shining
  sinking

extend action dropping
  grammar
    lay [down] the item

## ---- Talk ----

define condition dressed-as-the-board: the player wears the Water Board coat

define greetings for Mabel Crane
  first time:
    phrase mabel-hello
  on return:
    phrase mabel-again when Mabel Crane is guarded
    phrase mabel-again-kindly when Mabel Crane is kindly

define topics for Mabel Crane
  about "fray", "mr fray", "ansel fray", "surveyor", "bearing", "bearings":
    phrase mabel-not-to-the-board when dressed-as-the-board
    phrase mabel-fray-guarded when not dressed-as-the-board and Mabel Crane is guarded
    phrase mabel-fray when not dressed-as-the-board and Mabel Crane is kindly
  about "chest", "pay chest", "wages", "money":
    phrase mabel-not-to-the-board when dressed-as-the-board
    phrase mabel-chest when not dressed-as-the-board
  about "house", "kitchen", "farm", "home":
    phrase mabel-not-to-the-board when dressed-as-the-board
    phrase mabel-house when not dressed-as-the-board
  about "dog", "china dog", "dresser":
    phrase mabel-not-to-the-board when dressed-as-the-board
    phrase mabel-dog-guarded when not dressed-as-the-board and Mabel Crane is guarded
    phrase mabel-dog when not dressed-as-the-board and Mabel Crane is kindly
  about "orrin", "orrin tull", "tull", "diver", "tobacco":
    phrase mabel-not-to-the-board when dressed-as-the-board
    phrase mabel-orrin when not dressed-as-the-board
  about "pike", "desmond pike", "desmond", "collector":
    phrase mabel-not-to-the-board when dressed-as-the-board
    phrase mabel-pike when not dressed-as-the-board
  about "wren", "constable", "constable wren":
    phrase mabel-not-to-the-board when dressed-as-the-board
    phrase mabel-wren when not dressed-as-the-board
  about "water board", "board", "coat":
    phrase mabel-not-to-the-board when dressed-as-the-board
    phrase mabel-board when not dressed-as-the-board
  about "spade", "hurdle", "sheep hurdle":
    phrase mabel-not-to-the-board when dressed-as-the-board
    phrase mabel-minds-her-things when not dressed-as-the-board and Mabel Crane is guarded
    phrase mabel-lends when not dressed-as-the-board and Mabel Crane is kindly

define greetings for Orrin Tull
  first time:
    phrase orrin-hello when not dressed-as-the-board
    phrase orrin-hello-board when dressed-as-the-board
  on return:
    phrase orrin-again

define topics for Orrin Tull
  about "bearing", "bearings", "second bearing", "fray", "mr fray", "ansel fray", "surveyor":
    phrase orrin-names-his-price when Orrin Tull is caulking
    phrase orrin-bearing-again when Orrin Tull is smoking
    Orrin Tull asks the-swap
  about "chest", "pay chest", "wages", "money":
    phrase orrin-chest
  about "tobacco", "price":
    phrase orrin-tobacco
  about "boat", "caulking", "water", "hope":
    phrase orrin-boat
  about "diving", "boot", "diving boot", "shed":
    phrase orrin-diving
  about "mabel", "mabel crane", "crane", "farmer":
    phrase orrin-mabel
  about "pike", "desmond pike", "desmond", "collector":
    phrase orrin-pike
  about "wren", "constable", "constable wren":
    phrase orrin-wren

define exchange the-swap for Orrin Tull
  answer "nothing", "no", "none":
    phrase orrin-nothing when Orrin Tull is caulking
    phrase orrin-bearing-again when Orrin Tull is smoking
  answer "money", "shillings", "yes", "a shilling":
    phrase orrin-money when Orrin Tull is caulking
    phrase orrin-bearing-again when Orrin Tull is smoking
  answer "tobacco", "tobacco tin", "a tin":
    phrase orrin-hand-it-over

define greetings for Desmond Pike
  first time:
    phrase pike-hello when not dressed-as-the-board
    phrase pike-hello-board when dressed-as-the-board
  on return:
    phrase pike-again

define topics for Desmond Pike
  about "order", "notebook", "field notebook", "bearing", "bearings":
    phrase pike-keeps-the-order
  about "map", "borrowed map", "mill":
    phrase pike-map
  about "fray", "mr fray", "ansel fray", "surveyor":
    phrase pike-fray
  about "chest", "pay chest", "wages", "money":
    phrase pike-chest
  about "suit", "museum", "cheltenham", "himself":
    phrase pike-museum
  about "mabel", "mabel crane", "crane", "farmer":
    phrase pike-mabel
  about "orrin", "orrin tull", "tull", "diver":
    phrase pike-orrin
  about "wren", "constable", "constable wren", "mud":
    phrase pike-wren

define initiative for Desmond Pike
  on silence:
    phrase pike-fills-the-gap

define greetings for Constable Wren
  first time:
    phrase wren-hello when not dressed-as-the-board
    phrase wren-hello-board when dressed-as-the-board
  on return:
    phrase wren-again

define topics for Constable Wren
  about "mud", "flat", "knoll", "heron", "water":
    phrase wren-mud
  about "chest", "pay chest", "wages", "money":
    phrase wren-chest
  about "fray", "mr fray", "ansel fray", "surveyor":
    phrase wren-fray
  about "siren", "sluice", "water board", "board", "coat":
    phrase wren-siren
  about "mabel", "mabel crane", "crane", "farmer":
    phrase wren-mabel
  about "orrin", "orrin tull", "tull", "diver":
    phrase wren-orrin
  about "pike", "desmond pike", "desmond", "collector":
    phrase wren-pike

define initiative for Constable Wren
  on harm, high:
    phrase wren-on-harm

define manner for Constable Wren
  when Constable Wren is calm:
    beat "He makes a note of it, and of the time."
    beat "He straightens his helmet, which was straight."
    beat "He looks at the mud, in case it has tried anything."

## ---- The clerk ----

create the museum clerk
  a person
  playable
  starts in the Overlook
  carries the borrowed map
  carries the brass compass

  County museum, Prints and Miscellaneous. Your shoes were a mistake.

create a borrowed map aka map, linen
  a thing, singular, readable, unwanted
  states, reversible: blank, one-line, two-lines, crossed


  Nether Skelder in 1911, on linen, stamped NOT TO BE REMOVED. It is a handsome piece of work with the mill on the wrong bank.

create a brass compass aka compass, needle, slit
  a thing, singular of compasses, unwanted

  A surveyor's sighting compass, with a slit to look through and a needle that takes its time.

define phrase village-air, cycling
  A slate slides off something, a long way away, and takes its time landing.
or
  The mud ticks as it dries.
or
  A breeze comes down the street, finds nobody in, and goes away.

define condition pike-is-left-behind: Desmond Pike is not unmet and Desmond Pike is not here and the player is in the Drowned Village and the player is not in the Church Tower

define phrase the-flat-dry while the Mud Flat is drained
  South of it the mud is wet, brown and shining.

define phrase the-flat-wet while the Mud Flat is flooded
  South of it is a yard of brown water, sliding past.

define phrase pike-catches-up, cycling
  Desmond Pike strolls after you, not looking at you with great care.
or
  You can hear Pike's shoes.
or
  Pike arrives a moment behind you and admires a wall.
or
  nothing
or
  nothing

define phrase pike-remarks, cycling
  "You're holding that compass like a sandwich," says Pike, behind you.
or
  Pike steps round a patch of damp as though it had spoken to him.
or
  "I had a map like that," says Pike. "I had it corrected."
or
  Pike blows dust off one shoe, and then off the other, so as to be fair.

define phrase pike-fills-the-gap, cycling
  "I find people always run out of conversation just before I do," says Pike.
or
  "Take your time," says Pike. "I have a watch."

define phrases en-US
  valve-house-locked:
    The valve house is locked, and the humming inside it does not stop for you.
  boot-is-orrins:
    The label says MINE, and it has a point. It also weighs as much as you do.
  already-scraped:
    It is as clean as a doorstep has ever been.
  fingers-only:
    You rub at it with your fingers. The crust takes a nice polish and stays where it is. It wants a blade.
  wrong-tool:
    That would only move the silt about.
  nothing-to-scrape:
    You would be there until the lake came back.
  bearing-in-stone:
    The crust comes up in plates, and under it there are letters, cut deep by a man with a good chisel and an evening to fill:[center:A.F. HIS MARK[br]FROM CH. TOWER, S. 14 W.]That is the first bearing.
  step-crusted:
    A broad stone step under an inch of silt, set hard as pie crust. There is a regular sort of unevenness to it, as if something were cut in the stone beneath.
  step-clean:
    [center:A.F. HIS MARK[br]FROM CH. TOWER, S. 14 W.]

define phrases en-US
  postcard-back:
    MR. A. FRAY, AT MRS. DIMMOCK'S, SMITHY LANE. WAGES TO BE HELD UNTIL SATURDAY. BY ORDER.

    So he lodged in Smithy Lane, and he was not happy about Saturday.
  washed-away:
    The water does not come like a wave in a painting. It comes like a carpet, fast and flat and brown, and it takes your feet first. You arrive at the packhorse bridge backwards. Constable Wren fishes you out by the collar and writes down your name, your museum and the time.

    They will not lend you a map again.
  water-comes:
    Down at the dam something lets go. A sheet of brown water slides across the flat without a sound, and then with one, and where the mud was there is a lake again, a yard deep and full of sky.
  water-goes:
    The sound of water stops. Out on the flat the lake is going down through its own floor, and in a minute there is only wet mud, looking as if nothing had happened.
  flat-under-water:
    The flat is under a yard of brown water and going somewhere in a hurry. It will drain. Until it does, no.
  wren-salutes:
    Constable Wren sees the coat, and salutes it. "Mind the soft bit in the middle, sir," he tells it.
  wren-salutes-slowly:
    Constable Wren looks at the coat, and then at your face, for slightly longer than is comfortable. Then duty wins, and he salutes. "Water Board," he says, as if somebody had asked him. "Mind the soft bit in the middle."
  siren-sounds:
    You are three steps out when the siren on the dam goes off: one long rising note that sets every dog in the county barking. Six minutes, the plate said. You had better be on the knoll before the water is on the flat.
  wren-turns-you-back:
    Constable Wren holds up a white glove. "Not past here, please. Water Board staff only. It isn't safe, and it isn't up to me." He waits, politely, until you have stepped back.
  no-reason-to-go:
    There is half a mile of mud out there and one of you. Until you know where to dig, it would only be a walk.
  nothing-to-stand-on:
    You take one step on to the milky part and go in to the knee. It takes some time to get the leg back, and it keeps the sock. You need something broad to stand on.
  pike-introduces-himself:
    A man in a cream linen suit is walking round the cross, writing nothing in a red notebook. "Desmond Pike," he says. "Collector. You'll be from the county museum, one can tell from the shoes. After the pay chest? So am I. Don't mind me. I shall just stay near you."
  pike-no-stairs:
    Pike looks up the tower stair, and then at his cuffs, and stays where he is.
  second-line-drawn:
    You find the needle, wait for it, and sight along Fray's first bearing: S. 14 W. from the tower. The second line goes across the first at a good clean angle. It wants a third to settle it.
  first-line-drawn:
    You set your back against the brick and sight down the line in Fray's notebook, past the tower and out over the flat. One pencil line, ruled across the borrowed map. That is the first.
  third-line-drawn:
    From the crown of the bridge you sight due south and a hair east, as Orrin said. The third line goes down through the crossing of the other two as if it had been waiting for them. All three meet on Heron Knoll, out past the wet mud. You mark it with a small, unprofessional cross.
  line-spoiled:
    You rule the line, and it sails off the edge of the map without meeting anything. A bearing taken out of its turn is only a scribble. You rub the whole drawing out and blow away the crumbs.
  no-compass:
    You would need the compass in your hand.
  no-map:
    You would need the map, to draw the line on.
  spot-already-fixed:
    The three lines already meet, and they meet on Heron Knoll.
  bearings-not-known:
    You put the compass to your eye and see some valley. Fray left bearings, and an order to take them in, and until you have all of that you are only looking.
  nothing-to-sight-on:
    Fray worked from things that would still be there afterwards: tall things, or strong ones. This is neither.
  turf-whole:
    Rough grass, with one oblong of it a slightly different green.
  turf-dug:
    A neat oblong hole, with rust in the bottom.
  already-dug:
    You have dug the hole. What was in it is out of it.
  chest-comes-up:
    Two feet down the spade says clang. You dig round the sound until it has corners, take hold of a rope handle, and haul. The pay chest of Ansel Fray comes up into the sunlight, thirty-two years late.
  pay-book-reads:
    Forty-one names, and what each was owed. On the last page, in the same careful hand: FRIDAY. WATER COMING TOMORROW, NOT MONDAY AS SWORN. FORBIDDEN TO PAY OUT. HAVE PUT IT ON THE HIGH GROUND WHERE THE BOARD WILL NOT LOOK AND THE MEN CAN DIG. TOLD THREE PEOPLE A THIRD EACH. A.F.

    He never [em:lost] it at all.
  boat-is-high-and-dry:
    "She's not a bench," says Orrin. "She's a boat. You wait till there's something to put under her."
  not-without-the-chest:
    You have one foot over the side when you think better of it. You did not cross that mud for the exercise.
  chest-goes-home:
    You sit in the stern with the chest across your knees, and Orrin rows you home over the roofs of the village. Mabel is standing on the bridge with the dog under one arm. Constable Wren salutes the chest. On the bank a man in a cream suit is looking at his shoes.

    By autumn the names on the envelopes have been read out in the county hall, and nineteen of them have been answered. The chest is in the second room on the left, beside a map with a correction in pencil. Under it is a card which says, because you insisted: NOT LOST. HELD UNTIL SATURDAY.
  orrin-pushes-off:
    Orrin knocks out his pipe, looks at the water, and puts his shoulder to the boat.
  orrin-lands:
    Oars knock. Orrin Tull comes across the new water in a boat called Hope, not hurrying, and runs her up on to the grass.
  orrin-brings-the-spade:
    He throws a spade on to the turf. "Mabel says you'd forget your head."
  orrin-get-in:
    "Get what you came for and get in," says Orrin. "I told them it would come back. Thirty years I told them."
  orrin-not-that:
    "What would I do with that?" says Orrin. "I've a shed full of that."
  orrin-knows-the-dog:
    "I'm not taking that," says Orrin, and puts both hands behind his back. "That's Mabel Crane's. She'd know. She'd know from there."
  mabel-done-with-tobacco:
    "I gave it you to be rid of it," says Mabel.
  orrin-pays:
    Orrin breaks the seal with a thumbnail, and smells the tin for some time. "Black Bell," he says. "That's her Walter's. Well, well." He fills a pipe, lights it, and becomes a different shape.

    "Crown of the packhorse bridge," he says out of the cloud. "Due south and a hair east. That's what he told me, and I've told nobody, and nobody ever asked with a tin in their hand. That's your second bearing."
  orrin-hello:
    "Afternoon," says Orrin. "If you're stopping, mind the tar. If you're buying, I don't sell. I swap."
  orrin-hello-board:
    "Water Board," says Orrin, to the coat. "I'll be wanting my lake back when you've finished." Then he looks at your shoes, and laughs until he has to put the mallet down.
  orrin-again:
    "Still here," says Orrin. "So am I."
  orrin-names-his-price:
    "Old Fray gave me a bearing," says Orrin. "The second one. I'd not give that away. I'd swap it, for a decent tin of tobacco, there being none in that shop on the top road but dust. What have you got?"
  orrin-bearing-again:
    "Crown of the packhorse bridge, due south and a hair east," says Orrin. "It's not going to change."
  orrin-nothing:
    "Then you've got nothing and I've got a bearing," says Orrin. "I know which I'd rather be."
  orrin-money:
    "Can't smoke a shilling," says Orrin.
  orrin-hand-it-over:
    "Then don't tell me about it," says Orrin. "Give it here."
  orrin-chest:
    "I looked for that box for nine summers," says Orrin. "Every inch of the village. So I'll tell you one thing free: it's not in the village."
  orrin-tobacco:
    "Black Bell Shag, if you're asking," says Orrin. "Walter Crane smoked it. There was a man who knew what a pipe was for."
  orrin-boat:
    "Her name's Hope," says Orrin. "They all say, what d'you want with a boat, there's no water. Well, there was no water before, either. Then there was."
  orrin-diving:
    "Thirty years walking about down there in the dark," says Orrin. "I knew every doorstep. Funny to see it with the lights on."
  orrin-mabel:
    "She threw a bucket at me once, for looking in her kitchen window," says Orrin. "I was forty feet down at the time. She'd dropped it off the dam. If you ever find that china dog of hers, take it to her."
  orrin-pike:
    "Him," says Orrin. "He offered me a pound for my bearing, and then he wiped his hand. He knows the order they go in, I'll give him that. He'd never tell. But he can't abide a mistake, that one. He put me right on how to spell my own name."
  orrin-wren:
    "Good lad," says Orrin. "He'd stop his own mother. He'd let the coat through without her in it, mind, if it said Water Board."
  mabel-not-to-the-board:
    Mabel looks at the yellow letters on the coat, and then through them. "I said all I had to say to the Water Board in 1923," she says to her broom, and goes on sweeping.
  mabel-not-that:
    "I've enough to sweep round," says Mabel.
  mabel-has-the-dog:
    Mabel does not say anything for a while. She wipes the dog's face with a corner of her apron, and then her own.

    "He was on the dresser," she says. "I went back for him and they'd shut the road." She puts her hand in her pocket and gives you a flat tin. "That was Walter's. He's past it, and I can't abide the smell. And if it's Mr. Fray you're after, he lodged with Mrs. Dimmock, the tall house at the end of Smithy Lane. He was always out on that doorstep of an evening, tapping away. Take what you want from the yard, and bring it back."
  mabel-sees-the-dog:
    Mabel stops sweeping. "Where did you get him?" she says, and holds out a hand, and it is not quite steady.
  mabel-minds-her-things:
    "That's mine," says Mabel, without looking up. "They took the rest. They can leave me that."
  mabel-lends:
    "Take them, take them," says Mabel. "The hurdle's good for soft ground. The spade's good for hard."
  mabel-hello:
    "If you've come to see the sights," says Mabel, "I'm not one. I've one afternoon in my own yard, and I'd like it swept."
  mabel-again:
    "You again," says Mabel, sweeping.
  mabel-again-kindly:
    "There you are," says Mabel. "You've not eaten, have you?"
  mabel-fray-guarded:
    "I knew him," says Mabel. "I know where he lodged, too. I don't know you."
  mabel-fray:
    "Mrs. Dimmock's, the tall house at the end of Smithy Lane," says Mabel. "Out on that doorstep every evening with a chisel. It'll be silted up now. You'd want something with an edge."
  mabel-chest:
    "They said he'd stolen it," says Mabel. "He used to lift the hens out of the road so as not to hurry them. He never stole anything."
  mabel-house:
    "Forty years of my mother's blacklead on that range," says Mabel. "The dresser went over. I've not been in. I got as far as the door."
  mabel-dog-guarded:
    "There was a china dog," says Mabel. "On the dresser, in the kitchen. It doesn't matter." She sweeps the same place twice.
  mabel-dog:
    "He's called Admiral," says Mabel. "He was under all that water for thirty-two years, and he never made a fuss."
  mabel-orrin:
    "He'd sell you the time of day," says Mabel, "if you'd anything to smoke."
  mabel-pike:
    "Asked me what I'd take for the doorframe," says Mabel. "With me in it."
  mabel-wren:
    "Polite boy," says Mabel. "He'll not let a soul on that flat but the Water Board. It's always the Water Board."
  mabel-board:
    "Don't," says Mabel.
  pike-has-seen-it:
    "Chimney, tower, bridge," says Pike. "I have already corrected it once. I don't do it for pleasure." He plainly does.
  pike-corrects-the-map:
    Pike glances at the map, and his face goes the way a face goes when a picture is hanging crooked.

    "But that's [em:wrong]," he says. "The mill is on the west bank. West! If you began at the bridge, with the mill over there, you'd be ruling lines into Lancashire. It goes chimney first, at south forty-one east, then the tower, then the bridge, or the lines never..."

    He stops. He looks at the red notebook. He puts it away in an inside pocket, slowly, as if that would help.
  pike-gets-there-first:
    Pike looks at the three lines, and at the small cross where they meet, for exactly as long as he needs. "How kind," he says.

    You had not known he could run. By the time you reach the mud edge there is a cream linen figure out on the knoll with somebody else's spade, and he does not seem to mind about the suit at all. The chest goes to Cheltenham. The card beside it does not mention you.
  pike-wants-nothing-of-yours:
    "How thoughtful," says Pike, and does not take it. "I only collect good things."
  pike-shuts-the-book:
    Pike closes the red notebook on one finger. "Fray's own," he says. "The order of the bearings, in his own hand. I'm afraid you don't get to look."
  pike-hello:
    "Do talk," says Pike. "I shall correct you as we go."
  pike-hello-board:
    "That coat is not yours," says Pike. "It is two sizes too official."
  pike-again:
    "Where were we?" says Pike. "Ah, yes. Me."
  pike-keeps-the-order:
    "Three bearings, and an order to take them in," says Pike. "I have the order. You haven't. I do so enjoy a thing like that. No, I shan't."
  pike-map:
    "Is that the 1911 sheet?" says Pike. "Show me. No? I have heard it is full of mistakes. I should hate to see it."
  pike-fray:
    "A very exact man," says Pike. "I admire that. One wrong line and he'd rub out the lot and begin again."
  pike-chest:
    "I have a place for it," says Pike, "between a hangman's kettle and a very good stuffed otter."
  pike-museum:
    "Tuesdays and Thursdays," says Pike. "No children."
  pike-mabel:
    "Charming woman," says Pike. "Unreasonable about the doorframe."
  pike-orrin:
    "The diver? He gave me nothing for a pound," says Pike. "I wiped my hand. One does."
  pike-wren:
    "I do not go on mud," says Pike. "There are people for that. I believe you may be one."
  wren-no-gifts:
    "That's kind," says Constable Wren, "but I couldn't. I have never taken anything from anybody on duty, and I'm always on duty."
  wrens-chair:
    "That's for members of the public who feel faint," says Constable Wren. "Do you feel faint? Then I'd better keep it free."
  wren-hello:
    "Afternoon," says Constable Wren. "Lovely day. You can stand anywhere you like as far as this line."
  wren-hello-board:
    "Afternoon," says Constable Wren, to the coat. "All in order here. Nobody's been past me but your lot."
  wren-again:
    "Still dry," says Constable Wren. "Still not safe."
  wren-mud:
    "Firm at this side, soft in the middle, firm at the far side," says Constable Wren. "I put a stick in the middle on Monday. I haven't seen it since."
  wren-chest:
    "If it's found, it's to be handed in," says Constable Wren. "I'd think a museum would count as in."
  wren-fray:
    "There's still a warrant," says Constable Wren. "I looked it up. I don't suppose he'll come for it now."
  wren-siren:
    "When the Water Board goes out on the flat they sound the siren, and six minutes after that they open the sluice," says Constable Wren. "I did ask why it's that way round. It's in the regulations."
  wren-mabel:
    "She's not meant to be down here," says Constable Wren. "I've not seen her. I've not seen her every day this week."
  wren-orrin:
    "Mr. Tull says the lake's coming back," says Constable Wren. "I've asked him to put it in writing."
  wren-pike:
    "He gave me his card," says Constable Wren. "I gave it back. That's a gift, a card."
  wren-on-harm:
    "None of that," says Constable Wren, and writes it down.

before the game starts
  change the player to the museum clerk
