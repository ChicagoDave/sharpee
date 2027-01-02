story
  title: The Mill at Stonebeck
  id: e041-mill-at-stonebeck
  story-version: 1.0.0
  ifid: 9E0B6A52-41C7-4D3E-8F15-6B2C7A9D0E41
  states: puzzled, understood, gathered, stopped
  authors:
    The Chord Elegance Corpus
  description: A waterwheel, forty machines, and a belt that slips on some mornings and not on others.
  prologue:
    Stonebeck, in a wet April. The letter that fetched you has gone to pulp in your coat, but you have it by heart.

    "Sir, my belts are being slipped. It is done by hand and it is done to spite me. You are said to know belts. Come and find me the name. J. Royd."

    It has rained for three days. You can hear the mill from the bottom of the lane, and it is running too fast.
  on every turn while the player is in the Mill and not gathered and one chance in 12
    phrase beat-hard when the sluice gate is high
    phrase beat-true when the sluice gate is level
    phrase beat-slow when the sluice gate is low
  on every turn while the player is in the Waterside and not gathered and one chance in 12
    phrase water-sound
  on every turn while the player is in the Village and one chance in 12
    phrase village-sound
  when the-catch expires
    lose hannah-hurt

define browser classes
  ledger
  chalk

define sound mill-beat from "audio/mill-beat.wav"

define sound trip-clang from "audio/trip-clang.wav"

## What the player has to have seen before the reason is plain: the tallow on
## the belt, and the water tally laid against each of the two books.

define condition reason-known: the curl of tallow is found and the belt book is matched and the accident book is matched

define condition ready-for-the-rail: Mr Royd is promised and the sluice gate is level

## The shaft must always have two floors to pull, or it runs away.

define condition shaft-unloaded: the spinning belt is idling and the carding belt is idling

define machine inquiry
  starts asking

  state asking
    when reason-known: knowing

  state knowing
    on enter
      change the story to understood
      phrase the-reason
    when ready-for-the-rail: fitting

  state fitting, terminal
    on enter
      phrase royd-goes-up

define timer the-catch
  taken
    There is a small sound, like cloth tearing, and then Joss screams. The belt has his sleeve. It is winding him in toward the drum, a hand's breadth at a time. No one will hold that belt while the wheel is turning.
  winding
    The belt slaps and drags. Joss has his heels against the frame, and he is losing.
  dragging
    The sleeve is gone to the elbow. Hannah is shouting for someone to stop the wheel.
  tightening
    Joss has stopped screaming, which is worse.
  slipping
    You can hear Hannah over the machines. "Then I'll do it! I'll do it myself!"
  breaking
    There is no time left at all.

## ---- Traits and verbs ----

define trait belt
  belt states, reversible: driving, idling

  on the player examining
    phrase belt-driving when it is driving
    phrase belt-idling when it is idling

  on the player touching, taking, pushing, pulling, throwing while it is driving
    refuse belt-by-hand

  on the player touching, taking, pushing, pulling, throwing while it is not driving
    refuse belt-wants-pole

  on the player shifting while not the player has the belt pole
    refuse belt-needs-pole

  on the player shifting while gathered
    refuse belt-jammed

  on the player shifting while not gathered
    select on its state
      when driving
        change it to idling
        phrase now-idling
      when idling
        change it to driving
        phrase now-driving

## Each kind of record is its own sort of thing, so that two can be compared
## in either order.

define trait record

define trait belt-record

define trait water-record

define trait hurt-record

define trait meeting-record

## A weight changes how high the gate hangs whether it goes in or comes out,
## so the wheel is worked out afresh each time. A weight picked up off the
## ground was not aboard, and moves nothing.

define trait iron-weight
  iron-weight states, reversible: aside, aboard

  on the player taking while Old Tull is minding
    refuse tull-minds

  on the player inserting, giving, showing, dropping, throwing while Old Tull is minding
    refuse tull-minds

  after the player taking, inserting
    set the great wheel's turns to 0
    raise the great wheel's turns by 3 when the small weight is in the pan
    raise the great wheel's turns by 6 when the middle weight is in the pan
    raise the great wheel's turns by 12 when the large weight is in the pan
    change the sluice gate to high when the great wheel's turns is more than 9
    change the sluice gate to level when the great wheel's turns is 9
    change the sluice gate to low when the great wheel's turns is less than 9
    phrase gate-moves when it is aboard or it is in the pan
    phrase turns-0 when (it is aboard or it is in the pan) and the great wheel's turns is 0
    phrase turns-3 when (it is aboard or it is in the pan) and the great wheel's turns is 3
    phrase turns-6 when (it is aboard or it is in the pan) and the great wheel's turns is 6
    phrase turns-9 when (it is aboard or it is in the pan) and the great wheel's turns is 9
    phrase turns-12 when (it is aboard or it is in the pan) and the great wheel's turns is 12
    phrase turns-15 when (it is aboard or it is in the pan) and the great wheel's turns is 15
    phrase turns-18 when (it is aboard or it is in the pan) and the great wheel's turns is 18
    phrase turns-21 when (it is aboard or it is in the pan) and the great wheel's turns is 21
    change it to aside when it is not in the pan
    change it to aboard when it is in the pan

define trait trip-gear
  on the player pulling, pushing, using
    play sound trip-clang
    phrase lever-early when not gathered
    stop the-catch when gathered
    change the story to stopped when gathered
    win joss-saved when stopped

define trait lamp-gear
  on the player using while it is lit
    refuse lantern-lit-already

  on the player using while it is not lit
    change it to lit
    phrase lantern-lit

define trait pole-gear
  on the player using
    phrase pole-how

define trait proud
  on the player accusing while Mr Royd is promised
    refuse royd-past-that

  on the player accusing while Mr Royd is not promised
    change Mr Royd to stiff
    phrase royd-accused

define trait caught-child
  on the player rescuing while not-caught
    refuse joss-not-caught

  on the player rescuing while not not-caught
    refuse joss-held

  on the player pulling, taking, touching while not-caught
    refuse joss-let-be

  on the player pulling, taking, touching while not not-caught
    refuse joss-held

define condition not-caught: not gathered

define action shifting
  grammar
    shift or slip the target
    throw or knock the target over or off or on
    use [the] [belt] pole on the target
    shift the target with [the] [belt] pole
  the target must be reachable
  default responses
    no answer:
      phrase cannot-shift

define action comparing
  grammar
    compare the item with or to or and the other
    lay the item beside or against the other
    check the item against the other
  the item must be reachable
  the other must be reachable

  on the player comparing while the item is not a record
    refuse nothing-to-compare

  on the player comparing while the other is not a record
    refuse nothing-to-compare

  on the player comparing while the other is a record
    phrase slips-on-high-water when (the item is a belt-record and the other is a water-record) or (the item is a water-record and the other is a belt-record)
    change the belt book to matched when (the item is a belt-record and the other is a water-record) or (the item is a water-record and the other is a belt-record)
    phrase hurts-on-high-water when (the item is a hurt-record and the other is a water-record) or (the item is a water-record and the other is a hurt-record)
    change the accident book to matched when (the item is a hurt-record and the other is a water-record) or (the item is a water-record and the other is a hurt-record)
    phrase slips-and-hurts when (the item is a hurt-record and the other is a belt-record) or (the item is a belt-record and the other is a hurt-record)
    phrase slips-and-meetings when (the item is a meeting-record and the other is a belt-record) or (the item is a belt-record and the other is a meeting-record)
    phrase meetings-and-others when (the item is a meeting-record and the other is a water-record) or (the item is a water-record and the other is a meeting-record) or (the item is a meeting-record and the other is a hurt-record) or (the item is a hurt-record and the other is a meeting-record)

define action accusing
  grammar
    accuse or blame the target
  the target must be reachable
  default responses
    no answer:
      phrase accuse-nobody

define action using
  grammar
    use the target
  the target must be reachable
  default responses
    no answer:
      phrase use-how

define action rescuing
  grammar
    rescue or save or help or free the target
  the target must be reachable
  default responses
    no answer:
      phrase needs-no-help

## ---- The village ----

create the Village
  a region

create Mill Lane
  a room
  in the Village
  north to Mill Yard
  west to Weavers' Row
  east to the Burying Ground

  The lane climbs from the village between wet stone walls. The mill yard is north. Weavers' Row goes off to the west, and a gate in the east wall opens on the burying ground.

create some stone walls aka wall, east wall, dry walling
  a thing, plural, scenery
  in the Mill Lane

  Good dry walling, black with rain.

create Weavers' Row
  a room
  in the Village
  north to Hannah's Cottage
  west to the Chapel

  Nine cottages under one long roof, with a gutter down the middle of the street. The door to the north stands open. The chapel closes off the west end, and the lane is back to the east.

create some nine cottages aka cottage, cottages, roof, long roof, gutter
  a thing, plural of nine cottage, scenery
  in the Weavers' Row

  Each has a wide upstairs window, built for a handloom that nobody can earn by now.

create Hannah's Cottage
  a room
  in the Village

  One room, swept clean, with a bed behind a curtain and a chair drawn up to the fire. The Row is south.

create a fire aka hearth, grate
  a thing, singular, scenery
  in the Hannah's Cottage

  A small fire, carefully made to look like a larger one.

create a curtain aka bed, chair
  a thing, singular, scenery
  in the Hannah's Cottage

  Two people sleep here, one at a time, by the shifts.

create the Chapel
  a room
  in the Village

  Whitewash, benches, and a stove that has gone out. The hands meet here, some evenings, about things that are not in the hymn book. The door is east.

create some benches aka bench, stove, whitewash, hymn book
  a thing, plural of bench, scenery
  in the Chapel

  Plain deal benches, set round the cold stove in a ring, not in rows.

create the Burying Ground
  a room
  in the Village

  Long grass and leaning stones. A good many of the stones are small. The lane is west.

create some small stones aka stone, stones, grass, long grass
  a thing, plural, scenery
  in the Burying Ground

  You read four of them, and the oldest was eleven. Then you stop reading them.

## ---- The mill ----

create the Mill
  a region

  after the player entering
    play ambient mill-beat when client has sound

  after the player leaving
    stop ambient when client has sound

create Mill Yard
  a room
  in the Mill
  northeast to the Stair Foot
  east to the Counting House
  west to the Millwright's Shop
  north to the Race Path

  Setts, puddles, and four storeys of mill with every window shaking. The mill door is northeast. The counting house is east, the millwright's shop is west, and a path goes up north beside the water. The lane is south.

create some windows aka window, storeys, puddles, setts, mill, mill door
  a thing, plural, scenery
  in the Mill Yard

  Every pane is buzzing in its lead. You have heard mills all your life, and that is not the note of one at its proper speed.

create the Counting House
  a room
  in the Mill
  east to the Master's Room

  A high desk, a high stool, and an iron-bound box. The clerk is at the bank, and his pens are laid in order of size. The master's room is through the door to the east, and the yard is west.

create a high desk aka desk, stool, pens, box, iron-bound box, shelf, gap
  a thing, singular of high desks, scenery
  in the Counting House

  Wages, wool and wastage, all ruled in red. There is no column for the hands who are hurt, and no book for it on the shelf, though there is a gap where a book has been.

create the Master's Room
  a room
  in the Mill

  A carpet, a coal fire, and a window placed so that a man at this desk can see the whole yard. Over the mantel hangs a portrait of an older man with a pair of compasses in his hand. The counting house is west.

create a portrait aka picture, compasses, mantel, plaque, older man
  a thing, singular, scenery
  in the Master's Room

  A brass plate says JOSIAH ROYD, WHO BUILT THIS MILL. He has the look of a man who paid for what he broke.

create a carpet aka coal fire, window, desk
  a thing, singular, scenery
  in the Master's Room

  It keeps the noise down. Not all of it.

create the Millwright's Shop
  a room
  in the Mill

  This is your room for as long as you are here: a bench, a vice, and an old plan chest under the window. The last millwright left in a hurry and swept up first. The yard is east.

create a workbench aka bench, vice, window
  a supporter, singular, scenery
  in the Millwright's Shop

  Oak, scarred, and the right height.

create a plan chest aka chest, old plan chest, lid
  a container, singular, scenery, openable, starts closed
  in the Millwright's Shop

  A wide shallow chest for drawings, with the initials J. R. burnt into the lid.

create a drawing aka plan
  a thing, singular
  in the plan chest

  The whole mill in section, in brown ink, signed Josiah Royd, 1791. Three things take your eye. The wheel is marked [chalk:NINE TURNS, NO MORE]. In the wheelhouse there is a trip lever, marked [chalk:DROPS THE GATE]. And all round the mules on the spinning floor runs a neat double line, marked [chalk:RAIL, IRON, FOR THE CHILDREN]. You have been in that mill, or soon will be, and there is no rail.

  on the player reading
    phrase drawing-read

  on the player giving the drawing to Mr Royd
    refuse royd-will-not-hold

  on the player showing the drawing to Mr Royd while Mr Royd is stiff
    refuse royd-shut

  on the player showing the drawing to Mr Royd while Mr Royd is promised
    refuse royd-rail-done

  on the player showing the drawing to Mr Royd while puzzled
    refuse royd-drawing-why

  on the player showing the drawing to Mr Royd while not puzzled
    change Mr Royd to promised
    phrase royd-promises

create a belt pole aka pole, fork
  a thing, singular, pole-gear
  in the Millwright's Shop

  Seven feet of ash with an iron fork at the end, for moving a running belt from one pulley to the next while keeping your fingers.

create a lantern aka lamp, horn lantern, candle
  a thing, singular, light-source, starts unlit, lamp-gear
  on the workbench

  A horn lantern with a good inch of candle in it.

create the Stair Foot
  a room
  in the Mill
  west to the Wheelhouse
  east to the Carding Room
  up to the First Landing

  The bottom of a stone stair, worn hollow in the middle by small feet and large. The wheelhouse is west and the carding room east. The yard is southwest.

create a stone stair aka stairs, stair
  a thing, singular, scenery
  in the Stair Foot

  It goes up two floors, and it shakes.

create the Wheelhouse
  a room
  in the Mill
  down to the Gear Pit

  The great wheel fills this place from floor to roof, black and streaming, and the noise is something you lean on. An iron lever stands beside it in a slot in the floor. A ladder goes down into the gear pit. The way out is east.

create a great wheel aka wheel, waterwheel
  a thing, singular, scenery
  in the Wheelhouse
  counter turns starts 15

  Eighteen feet of elm and iron.

  on the player examining
    phrase wheel-counted
    phrase turns-0 when the great wheel's turns is 0
    phrase turns-3 when the great wheel's turns is 3
    phrase turns-6 when the great wheel's turns is 6
    phrase turns-9 when the great wheel's turns is 9
    phrase turns-12 when the great wheel's turns is 12
    phrase turns-15 when the great wheel's turns is 15
    phrase turns-18 when the great wheel's turns is 18
    phrase turns-21 when the great wheel's turns is 21

create a trip lever aka lever, iron lever, red lever, rod, slot
  a thing, singular, scenery, trip-gear
  in the Wheelhouse

  A plain iron lever, painted red once. A rod runs from it through the wall and up the race to the sluice. Pull it, and the gate drops and the wheel stops dead.

create the Gear Pit
  a room, dark
  in the Mill

  You stand with your back against wet stone and an iron wheel taller than you turning in front of your face. A brass plate is bolted to the wall. The ladder goes up.

create a brass plate aka plate
  a thing, singular, scenery, readable with text "MADE FOR NINE TURNS. J. ROYD, 1791."
  in the Gear Pit

  It says MADE FOR NINE TURNS. J. ROYD, 1791.

create an iron gear aka gear, iron wheel, spur wheel, teeth
  a thing, singular, scenery
  in the Gear Pit

  The teeth are bright on their faces, where they have been driven harder than they were cut for.

create the Carding Room
  a room
  in the Mill

  Long drums covered in wire teeth, and wool dust hanging in the light like a second kind of weather. The stair is west.

  phrase detail while the carding belt is idling:
    The machines stand idle this morning, for want of wool.

  phrase detail while the carding belt is driving:
    The drums are all turning, combing at nothing.

create some drums aka drum, wire teeth, dust, carding machines
  a thing, plural, scenery
  in the Carding Room

  Carding engines, sixteen of them. They pull hard, even when they are empty.

create the First Landing
  a room
  in the Mill
  east to the Spinning Room
  west to the Belt Alley
  up to the Top Landing

  A square of stone between floors. The spinning room is east. A low door west says [chalk:BELTS, KEEP OUT]. The stair goes up and down.

create a low door
  a thing, singular, scenery
  in the First Landing

  It is not locked. It has never needed to be.

create the Spinning Room
  a room
  in the Mill

  Two spinning mules fill the floor, each as long as a street of carts. The carriage rolls out, and stops, and rolls home, and when it is out the piecers go in under the threads to mend the broken ends. There is nothing between them and the machine. The landing is west.

  phrase detail while the spinning belt is idling:
    The mules stand still, halfway out, and the children sit down where they are.

  after the player entering while ready-for-the-rail and understood
    move Mr Royd to the Spinning Room
    move Hannah Sykes to the Spinning Room
    move Little Joss to the Spinning Room
    change the spinning belt to driving
    change the story to gathered
    start the-catch
    phrase everyone-gathers

create some spinning mules aka mule, mules, carriage, threads, broken ends, machine
  a thing, plural, scenery
  in the Spinning Room

  A mule comes home at the speed of the wheel. At nine turns a child has time to get clear. You count under your breath, and do not like what you count.

create the Belt Alley
  a room
  in the Mill

  A slot between two walls, with a long iron shaft turning overhead. Three belts come down from it through the floors: the carding belt, the spinning belt and the weaving belt. Each has two pulleys side by side, a fast one that drives its floor and a loose one that lets the belt run idle. The way out is east.

create an iron shaft aka shaft, long shaft, pulley, pulleys, fast pulley, loose pulley
  a thing, singular, scenery
  in the Belt Alley

  The wheel is made to pull a load. With fewer than two floors to drive, the shaft would run away with itself.

create a carding belt
  a thing, singular, scenery, belt
  in the Belt Alley

  after the player shifting
    phrase shaft-races when shaft-unloaded
    change the carding belt to driving when shaft-unloaded

create a spinning belt
  a thing, singular, scenery, belt
  in the Belt Alley

  after the player examining
    phrase tallow-seen when the spinning belt is idling
    move the curl of tallow to the Belt Alley when the spinning belt is idling and the curl of tallow is hidden
    change the curl of tallow to found when the spinning belt is idling

  after the player shifting
    phrase shaft-races when shaft-unloaded
    change the spinning belt to driving when shaft-unloaded
    phrase spinning-hangs when the spinning belt is idling

create a weaving belt
  a thing, singular, scenery, belt
  in the Belt Alley

  after the player shifting
    phrase looms-stop when the weaving belt is idling
    change the weaving belt to driving

create a curl of tallow aka tallow, grease, curl
  a thing, singular of curls of tallow, unlisted
  states: hidden, found

  White mutton tallow, rubbed well in with the flat of a hand. No belt greases itself on the inside.

  on the player taking
    refuse tallow-left

create the Top Landing
  a room
  in the Mill
  east to the Weaving Room
  west to the Wool Loft

  The head of the stair, under the slates. The weaving room is east and the wool loft west.

create the Weaving Room
  a room
  in the Mill

  Twenty looms in two rows, all going at once. The weavers talk with their hands and their lips, because nothing else can be heard. The landing is west.

create some looms aka loom, weavers, shuttles, women
  a thing, plural, scenery
  in the Weaving Room

  The shuttles go over faster than you can follow. The women watch them all the same.

create the Wool Loft
  a room
  in the Mill

  Bales of raw wool stacked to the rafters, and quiet, or as near to it as this mill has. The landing is east.

create some bales aka bale, wool, raw wool, fleece
  a thing, plural, scenery
  in the Wool Loft
  states: undisturbed, searched

  Raw fleece, sewn up in sacking. One bale by the wall stands a hand's breadth further out than its neighbours.

  on the player searching, looking under, pushing, pulling while the bales is searched
    refuse bales-empty

  on the player searching, looking under, pushing, pulling while the bales is not searched
    move the accident book to the Wool Loft
    change the bales to searched
    phrase book-found

## ---- The water ----

create the Waterside
  a region

create the Race Path
  a room
  in the Waterside
  north to the Sluice
  east to the Tail Water

  A cinder path beside the headrace, where the water goes by brown and quick and level with its banks. The sluice is north, uphill. Steps go down east to the tail water, and the yard is south.

create a headrace aka race, banks, straw, water
  a thing, singular, scenery
  in the Race Path

  You drop in a straw. It is gone before you can walk with it.

create the Tail Water
  a room
  in the Waterside

  Here the water comes out from under the mill, white and in a temper, and goes back to the beck. The steps go up west.

create a white water aka beck, foam, tail water
  a thing, singular of white waters, scenery
  in the Tail Water

  There is wool in it, and foam.

create the Sluice
  a room
  in the Waterside
  north to the Dam Head
  west to Tull's Hut

  An oak gate stands in the race, hung from one end of a long beam. An iron pan hangs from the other end, and whatever is in the pan holds up the gate. The dam is north, a hut is west, and the path goes back down south.

  after the player entering
    phrase tull-first when not the player has seen Old Tull
    phrase tull-stranger when the player has seen Old Tull and not Old Tull remembers the player and Old Tull is minding
    phrase tull-knot when the player has seen Old Tull and not Old Tull remembers the player and Old Tull is allowing

create a sluice gate aka gate, oak gate, beam, long beam, race
  a thing, singular, scenery
  in the Sluice
  states, reversible: high, level, low

  The more iron in the pan, the higher the gate hangs, the more water goes under it, and the faster the wheel turns. Seven pounds of iron is worth three turns a minute.

create a kerchief aka knotted kerchief, knot
  a thing, singular of kerchiefs, scenery
  in the Sluice

  It is Old Tull's memory, or the part of it that he carries in his pocket.

create a pan aka iron pan
  a container, singular, scenery
  in the Sluice

  A flat iron pan on three chains. The weights that go in it are cast with their numbers: 7, 14 and 28.

  on the player emptying
    refuse pan-one-at-a-time

create a small weight aka seven, seven-pound weight, 7
  a thing, singular, iron-weight
  in the pan

  A seven-pound weight.

create a middle weight aka fourteen, fourteen-pound weight, 14
  a thing, singular, iron-weight
  in the Sluice

  A fourteen-pound weight.

create a large weight aka twenty-eight, twenty-eight-pound weight, 28
  a thing, singular, iron-weight
  in the pan

  A twenty-eight-pound weight.

create Tull's Hut
  a room
  in the Waterside

  Room for one man, one stool and a stove the size of a bucket. The sluice is east.

create a tiny stove aka stool, stove, tea, can
  a thing, singular, scenery
  in the Tull's Hut

  A can of tea is stewing on it. It has been stewing since about 1790.

create the Dam Head
  a room
  in the Waterside

  The millpond lies wide and brown under the rain. A painted board stands in the water by the bank. The sluice is south.

create a painted board aka board, gauge board, red mark, mark
  a thing, singular, scenery
  in the Dam Head

  A gauge board, with a red mark two-thirds of the way up. Today the water is a hand above the red mark.

create a millpond aka pond, water
  a thing, singular, scenery
  in the Dam Head

  Three days of rain, waiting to go through your wheel.

## ---- The records ----

create a belt book
  a thing, singular, record, belt-record, readable with text "Belts off or slipping, spinning floor. Feb. 20. March 8. March 21. April 3. April 10. In every case found to be done by some person. A. Crale."
  states: alone, matched

  A narrow book with a pencil on a string. [ledger:Belts off or slipping, spinning floor.] Five dates follow, from the twentieth of February to the tenth of April.

create a tally stick aka tally, stick
  a thing, singular, record, water-record, readable with text "Nov. 23. Jan. 14. Jan. 29. Feb. 9. Feb. 20. March 8. March 21. April 3. April 10."

  A hazel stick as long as your arm. There is a notch for every day the water stood over the red mark, and the date is scratched beside each: Nov. 23, Jan. 14, Jan. 29, Feb. 9, Feb. 20, March 8, March 21, April 3, April 10.

create an accident book
  a thing, singular, record, hurt-record, readable with text "Nov. 23. Boy, foot. Jan. 14. E. Firth, two fingers. Jan. 29. Boy, arm. Feb. 9. Girl, died."
  states: alone, matched

  A thin ruled book, kept in a clerk's hand. [ledger:Nov. 23. Boy, foot. Jan. 14. E. Firth, two fingers. Jan. 29. Boy, arm. Feb. 9. Girl, died.] After that the pages are clean.

create a meeting list aka list
  a thing, singular, record, meeting-record, readable with text "Evenings, at seven. Feb. 17. March 3. March 17. March 31. April 14."
  in the Chapel

  A half-sheet pinned by the door. [ledger:Evenings, at seven. Feb. 17. March 3. March 17. March 31. April 14.]

## ---- The people ----

create Mr Royd aka royd, owner, master
  a person, proud, vain
  pronouns he
  in the Master's Room
  mood calm
  never breaks a promise
  honor before anyone
  states, reversible: guarded, stiff, softened, promised

  A man of fifty in a good black coat, sitting very straight. He has his father's jaw, and he knows that you have looked at the portrait.

  on the player showing the accident book while Mr Royd is promised
    refuse royd-past-that

  on the player showing the accident book while Mr Royd is not promised
    change Mr Royd to stiff
    phrase royd-accused

  on the player showing the paper
    phrase royd-paper

define greetings for Mr Royd
  first time:
    phrase royd-hello
  on return:
    phrase royd-again

define topics for Mr Royd
  about "the belts", "belt", "the slipping", "work":
    phrase royd-belts
  about "the rail", "guard rail", "a guard", "iron rail":
    select on Mr Royd's state
      when guarded
        phrase royd-rail-why when puzzled
        phrase royd-rail-shame when not puzzled
      when softened
        phrase royd-rail-why when puzzled
        phrase royd-rail-shame when not puzzled
      when stiff
        phrase royd-shut
      when promised
        phrase royd-rail-done
  about "the accidents", "accident", "the children", "the accident book", "ellen", "ellen firth", "the hurt children":
    phrase royd-past-that when Mr Royd is promised
    phrase royd-accused when Mr Royd is not promised
    change Mr Royd to stiff when Mr Royd is not promised
  about "the wheel", "the reason", "the speed", "high water", "the water", "the tallow":
    phrase royd-wheel-puzzled when puzzled
    phrase royd-wheel-reason when not puzzled
  about "his father", "father", "josiah", "josiah royd", "the portrait", "the mill", "old mr royd":
    select on Mr Royd's state
      when guarded
        change Mr Royd to softened
        phrase royd-father-soft
      when softened
        phrase royd-father-more
      when stiff
        change Mr Royd to guarded
        phrase royd-father-mends
      when promised
        phrase royd-father-more
  about "the drawing", "the plan":
    phrase royd-drawing-ask
  about "hannah", "hannah sykes", "the name", "the culprit", "who":
    phrase royd-the-name
    Mr Royd asks the-name
  about "crale", "amos crale", "the overlooker":
    phrase royd-crale

define exchange the-name for Mr Royd, blocking
  answer "yes", "hannah", "hannah sykes":
    lose hannah-named
  answer "no":
    phrase royd-no-name

create Hannah Sykes aka hannah, weaver
  a person, honest, loyal
  pronouns she
  in the Weaving Room
  mood sad
  never lies
  protects Little Joss
  knows the-tallowing, witnessed, certain
  burdened by the-tallowing
  states: watchful, open-hearted
  carries the paper

  A tall woman of thirty with her sleeves pinned back. She watches her loom and she watches you, and you would not say which of the two she trusts more.

create a paper aka petition
  a thing, singular, readable with text "We the undersigned ask for a ten hours' day, and for a rail about the mules."

  [ledger:We the undersigned ask for a ten hours' day, and for a rail about the mules.] Sixty-one names. Forty of them are crosses.

define greetings for Hannah Sykes
  first time:
    phrase hannah-hello
  on return:
    phrase hannah-again

define topics for Hannah Sykes
  about "the belts", "belt", "the slipping", "the tallow", "the reason", "the wheel", "high water":
    phrase hannah-cannot-say when Hannah Sykes is watchful and puzzled
    phrase hannah-confesses when Hannah Sykes is watchful and not puzzled
    phrase hannah-has-said when Hannah Sykes is open-hearted
    change Hannah Sykes to open-hearted when not puzzled
  about "ellen", "ellen firth", "the accident", "accidents":
    select stopping
      phrase ellen-one
    or
      phrase ellen-two
    or
      phrase ellen-three
    or
      phrase ellen-told
  about "joss", "little joss", "the children":
    phrase hannah-joss
  about "mr royd", "royd", "the master":
    phrase hannah-royd
  about "the paper", "petition", "the rail", "hours":
    phrase paper-told
  about "crale", "amos crale":
    phrase hannah-crale
  about "tull", "old tull":
    phrase hannah-tull

define conversation the-petition for Hannah Sykes, passive
  about "the paper", "petition", "the rail", "hours"
  beat:
    phrase paper-one
  beat:
    phrase paper-two
  on parting:
    phrase paper-parts
  on resuming:
    phrase paper-resumes
  conclusion:
    phrase paper-three

create Little Joss aka joss, boy, piecer
  a person, curious, caught-child
  pronouns he
  in the Spinning Room
  mood nervous
  states: shy, trusting

  Eight years old, barefoot, and grey all over with fluff. His sleeves were cut for someone longer.

  goal tell-of-the-book, high
    active when Little Joss is trusting
    say joss-book to the player

define greetings for Little Joss
  first time:
    phrase joss-hides
  on return:
    phrase joss-name
    change Little Joss to trusting

define initiative for Little Joss
  on silence, when Little Joss is shy:
    phrase joss-peeps

define topics for Little Joss
  about "himself", "joss", "his name", "his age", "work", "the mules":
    phrase joss-name
    change Little Joss to trusting
  about "the belts", "belt", "the tallow":
    phrase joss-belts
  about "crale", "amos crale", "the overlooker":
    phrase joss-crale
  about "the book", "the accident book":
    phrase joss-book
  about "hannah", "hannah sykes":
    phrase joss-hannah
  about "ellen", "ellen firth", "the accidents":
    phrase joss-ellen

create Old Tull aka tull
  a person
  pronouns he
  in the Sluice
  mood calm
  remembers for 4 turns
  states: minding, allowing
  carries the tally stick

  Older than the mill and not in such good repair. He sees the water perfectly. You, he has to look at twice. A knotted kerchief hangs out of his pocket.

  on the player asking Old Tull for the tally stick
    move the tally stick to the player
    phrase tull-hands-stick

define greetings for Old Tull
  first time:
    phrase tull-hello
  on return:
    phrase tull-hello-again

define topics for Old Tull
  about "the flood", "the great flood", "floods":
    phrase flood-one
    Old Tull asks flood-rest-one
  about "the tally", "tally stick", "the stick":
    phrase tull-hands-stick when Old Tull has the tally stick
    phrase tull-stick-gone when not Old Tull has the tally stick
    move the tally stick to the player
  about "the wheel", "the reason", "the speed", "the weights", "the weight", "the gate", "the sluice", "the children", "the belts", "nine turns", "the accidents", "the pan":
    phrase tull-why when puzzled
    phrase tull-allows when not puzzled and Old Tull is minding
    phrase tull-allowed when not puzzled and Old Tull is allowing
    change Old Tull to allowing when not puzzled
  about "the lever", "trip lever":
    phrase tull-lever
  about "his memory", "memory", "the knot", "the kerchief":
    phrase tull-memory

define exchange flood-rest-one for Old Tull, passive
  answer "yes", "more", "the rest", "go on", "continue":
    phrase flood-two
    Old Tull asks flood-rest-two
  answer "no":
    phrase flood-no

define exchange flood-rest-two for Old Tull, passive
  answer "yes", "more", "the rest", "go on", "continue":
    phrase flood-three
    move the tally stick to the player
  answer "no":
    phrase flood-no

create Amos Crale aka crale, overlooker
  a person, stubborn
  pronouns he
  in the Carding Room
  mood suspicious
  carries the belt book

  The overlooker, with a watch in one hand and a strap through his belt. He looks at the watch more than he uses the strap, and he would like that known.

  influence hard-eye, passive, room
    makes mood nervous
    phrase crale-looms on witnessed

  on every turn while the player has seen Amos Crale and not Amos Crale is here and not gathered and one chance in 4
    select cycling
      move Amos Crale to the Spinning Room
    or
      move Amos Crale to the Weaving Room
    or
      move Amos Crale to the Carding Room

  on the player asking Amos Crale for the belt book
    move the belt book to the player
    phrase crale-gives-book

define greetings for Amos Crale
  first time:
    phrase crale-hello
  on return:
    phrase crale-again

define topics for Amos Crale
  about "the belt book", "the book", "the belts", "belt", "the slipping":
    phrase crale-gives-book when Amos Crale has the belt book
    phrase crale-book-gone when not Amos Crale has the belt book
    move the belt book to the player
  about "the accident book", "the accidents", "the children", "ellen":
    phrase crale-accidents
  about "hannah", "hannah sykes", "the meetings", "chapel":
    phrase crale-chapel
  about "mr royd", "royd":
    phrase crale-royd

create Ellen Firth aka ellen
  a person
  pronouns she
  in the Hannah's Cottage
  mood sad

  Fifteen, and mending a stocking with a needle held between her thumb and her last two fingers. She has got quick at it.

define greetings for Ellen Firth
  first time:
    phrase ellen-hello
  on return:
    phrase ellen-again

define topics for Ellen Firth
  about "her hand", "hand", "her fingers", "the accident", "accidents", "the mule":
    phrase ellen-hand
  about "the water", "the noise", "high water", "the wheel", "that day":
    phrase ellen-water
  about "hannah", "hannah sykes":
    phrase ellen-hannah
  about "joss", "little joss":
    phrase ellen-joss
  about "the belts", "belt", "the tallow":
    phrase ellen-belts

create Silas Garth
  a person
  playable
  starts in Mill Lane

  You, a millwright, with other men's oil in the creases of your hands.

define phrase water-sound, cycling
  The race goes by with a long tearing sound, like cloth.
or
  Somewhere under the water a stone rolls over.

define phrase village-sound, cycling
  Even down here you can feel the mill, through your boots.
or
  A door shuts on the Row. A baby starts, and is hushed.

define phrases en-US
  beat-hard:
    The whole building rattles. It is a hard, hurried beat, with no rest in it.
  beat-true:
    The mill beats slow and even. You could sleep to it.
  beat-slow:
    The beat of the mill drags, and catches, and drags.

  the-reason:
    You stand still for a moment, because it has all come together.{br}{br}When the beck is high the wheel runs too fast. When the wheel runs too fast the mules come home before the children under them can get clear, and children are hurt. Then, in February, someone began to rub tallow on the spinning belt on high-water mornings, so that it slipped and the mules slowed down. Nobody has been hurt since.{br}{br}The belts are not being slipped to spite Mr Royd. They are being slipped to save the children. The cure is a rail round the mules and a wheel that turns at its proper rate. Mr Royd can give you the one, and Old Tull keeps the other.
  royd-goes-up:
    That is both halves of it: the rail is promised, and the wheel is turning at nine. Mr Royd will be on his way up to the spinning room now, to see where the rail is to stand. You ought to be there.
  everyone-gathers:
    Mr Royd has come up, for the first time in a year by the look on people's faces, and Hannah has come down. Crale has put the spinning belt back on; a promise of iron does not stop the clock. Mr Royd paces out the line where the rail will stand. "Here," he says. "And round to here."{br}{br}Joss sees a bobbin under the near mule, and goes in after it, because that is what he is for.
  joss-saved:
    You throw your whole weight on the lever. The rod shrieks in the wall, the gate comes down, and eighteen feet of wheel shudders and stands. Then there is no sound in the mill at all, for the first time in years.{br}{br}You go up the stairs two at a time. Joss is sitting on the boards with Hannah's arms round him, holding his own arm and looking at it. It is scraped from wrist to elbow, and it is all there.{br}{br}Mr Royd is on his knees in the fluff in his good black coat. He looks up at you. "Nothing turns," he says. "Do you hear me, Crale? Nothing turns in this mill until that rail is up. A Royd pays for what he breaks." And after a while, to nobody: "He drew it. He drew it, and I never asked why it wasn't there."{br}{br}It takes four days. You bolt down the last length yourself. On the next high-water morning the wheel makes nine turns, and the belts do not slip, and nobody has touched them.
  hannah-hurt:
    You are too late with the wheel. Hannah is not. She has slipped that belt on five mornings, and she knows where it is weakest. She puts her bare hand to it and throws it off the drum.{br}{br}Joss falls back on the boards with his arm bleeding and whole. Hannah's hand is not whole, and it will not weave again.{br}{br}The rail goes up. Mr Royd pays the surgeon, and pays her wage every Saturday until he dies, and never once speaks of the belts. The lever in the wheelhouse would have stopped it. You will think about the lever for a long time.
  hannah-named:
    "Yes," you say.{br}{br}Mr Royd writes the name down and rings for Crale. By dusk Hannah Sykes is outside the gate with her shawl over her arm and her week's wages short. He pays you what he promised, to the penny.{br}{br}The belts never slip again. On the third of May the beck comes up over the red mark, and the wheel runs at fifteen turns, and there is nobody now to slow it. Joss was eight.{br}{br}You gave him the name. It was the one thing in the whole matter that he did not need.

  belt-driving:
    It runs on its fast pulley, a brown blur a foot wide, and it is driving its floor. You cannot see anything on a belt moving at that speed.
  belt-idling:
    It hangs on its loose pulley and drives nothing.
  belt-by-hand:
    You have known two men who put a hand to a running belt. They had three hands between them afterwards. Use a belt pole.
  belt-wants-pole:
    It is heavier than it looks, and wants shifting with a belt pole, not a hand.
  belt-needs-pole:
    Not by hand: you would lose the hand. There should be a belt pole in the millwright's shop.
  belt-jammed:
    You get the fork to the belt and heave, but with the drum jammed the belt is as taut as an iron bar. It will not come over. Nothing will move it while the wheel is pulling.
  now-idling:
    You set the fork against the belt and lean. It walks across, squealing, onto the loose pulley.
  now-driving:
    You set the fork against the belt and lean. It walks across onto the fast pulley and takes up its load with a thump.
  cannot-shift:
    That is not a thing to shift. Belts are.
  shaft-races:
    The shaft has only one floor to pull now, and it runs away. The note climbs to a howl, and overhead the looms begin to scream. Crale comes in at a run, snatches the pole, puts the belt back where it was, and gives you the pole again. "Two floors!" he shouts in your ear. "She must have two floors to pull!"
  looms-stop:
    Overhead, twenty looms fall silent. Crale is in the alley before the last one has stopped. He puts the belt back himself. "Not the looms," he says. "Mr Royd will have the looms run if the roof comes off."
  spinning-hangs:
    The carding engines take up the load, and the shaft hardly changes its note. Through the wall the mules sigh and stop. The spinning belt hangs still, where you could look closely at it.
  tallow-seen:
    Now that it is still, you can see the inner face, the side that grips. It is white. Somebody has rubbed tallow into it, from edge to edge, with care.
  tallow-left:
    You take a curl of it on your thumb, smell it, and wipe it off again. It is rubbed too deep to come away, and you will not forget it.

  slips-on-high-water:
    You lay the belt book beside the tally stick. Feb. 20: a slip and a notch. March 8: a slip and a notch. All five are there. The belts slip only on days when the water stands above the red mark, and since February they have slipped on every one.
  hurts-on-high-water:
    You lay the accident book beside the tally stick. Nov. 23, Jan. 14, Jan. 29, Feb. 9: each has its notch. Children were hurt only on high-water days. There are five more notches on the stick after that, and not one more line in the book.
  slips-and-hurts:
    No day is in both. The accidents stop on the ninth of February, and the slipping begins on the twentieth. You wonder what the water was doing.
  slips-and-meetings:
    Mr Royd thinks the belts slip on the mornings after chapel meetings. You go down the dates twice. Not one of them agrees. Whatever makes the belts slip, it is not a meeting.
  meetings-and-others:
    You go down the dates twice. The meetings have nothing to do with it.
  nothing-to-compare:
    There is nothing to be learned by laying those two side by side. Records with dates in them are another matter.
  accuse-nobody:
    You have nothing to charge them with.
  use-how:
    You will have to say what you want to do with it.
  needs-no-help:
    That is not what wants saving here.
  pole-how:
    It is for shifting a belt from one pulley to the other. Say which belt.
  lantern-lit:
    You strike a light and the lantern takes it.
  lantern-lit-already:
    It is already lit.
  drawing-read:
    The whole mill in section, signed Josiah Royd, 1791. The wheel is marked [chalk:NINE TURNS, NO MORE]. The trip lever in the wheelhouse is marked [chalk:DROPS THE GATE]. The double line round the mules is marked [chalk:RAIL, IRON, FOR THE CHILDREN]. The rail was never built.

  lever-early:
    The wheel shudders and stands, and the silence is enormous. It lasts as long as it takes Crale to come down the stairs. He winds the gate up again without a word, and the wheel begins to turn. So that is what the lever does, and it does it at once.
  wheel-counted:
    You put a chalk mark on one paddle and count it round against your pulse.
  pan-one-at-a-time:
    Tip the pan, and the gate would drop like an axe. You will have to take the weights out one at a time.
  gate-moves:
    The beam tips, the gate slides in its groove, and you listen to the wheel change its mind.
  turns-0:
    It is not turning at all. Crale will not stand for that long.
  turns-3:
    Three turns a minute. It hangs at the top of every turn, and the looms are stalling.
  turns-6:
    Six turns a minute. That is still too few, and it labours.
  turns-9:
    Nine turns a minute. That is right. It goes round like something thinking, and the beat of the mill is slow and even.
  turns-12:
    Twelve turns a minute. That is nearer, but it is still too many.
  turns-15:
    Fifteen turns a minute. That is too many. It throws water off its rim like a wet dog.
  turns-18:
    Eighteen turns a minute. That is far too many.
  turns-21:
    Twenty-one turns a minute. The whole hillside is shaking.

  bales-empty:
    There is nothing more behind them.
  book-found:
    You get your shoulder to the bale that stands out, and look behind it. A thin ruled book has been pushed down there, and not by accident. It is the accident book.

  royd-hello:
    "You are the millwright. Good." He does not get up. "My belts slip. They are slipped by some person, and it is on the mornings after those meetings at the chapel, I am sure of it. Look at whatever you like, but the looms are not to stop. Then bring me the name."
  royd-again:
    "Well?" says Mr Royd. "Have you got to the bottom of it?"
  royd-belts:
    "Crale keeps a book of it. Somebody is doing it, and I want to know who." It has not crossed his mind to want to know why.
  royd-rail-why:
    "A rail costs money," says Mr Royd. "What would it be for? Find out what ails my belts, and then talk to me of iron."
  royd-rail-shame:
    He has heard your reason, and he does not dispute it. But he looks at the portrait, not at you. "If the mill had needed a rail, my father would have drawn one. He drew everything. Am I to say that he forgot, or that I did?"
  royd-rail-done:
    "You have my word on the rail," says Mr Royd, "and I do not go back on it."
  royd-accused:
    Mr Royd stands up. He has gone quite white. "Are you charging me with it? In my own father's mill?" He opens the door himself and holds it. He will not hear another word about rails or belts from a man who says that. You might get somewhere if you spoke of his father first.
  royd-shut:
    "I have nothing to say to you," says Mr Royd, and looks up at his father's portrait as if for a witness.
  royd-past-that:
    "I know what is in that book," says Mr Royd quietly. "I put it out of my sight, and it did not go away. Get the rail up."
  royd-wheel-puzzled:
    "The wheel is Tull's affair," says Mr Royd. "More water, more cloth."
  royd-wheel-reason:
    You tell him, plainly: the high water, the fast wheel, the mules, the tallow. You do not say whose hand it was. He is silent for some time. "And what would you have me do?" he says.
  royd-father-soft:
    You say that it is a well-made mill, and that whoever laid out that shaft knew his trade. Mr Royd turns and looks at the portrait, and his face eases. "He used to say a Royd pays for what he breaks. He drew every inch of this place himself. The drawings will be in your own shop somewhere, if the mice have left any."
  royd-father-more:
    "He drew every inch of it," says Mr Royd. "They will be in the plan chest, in your shop."
  royd-father-mends:
    You say that you spoke badly, and that the man who built this mill built it well. Mr Royd lets go of the door. He sits down again, slowly. "He did," he says. "Very well. Go on."
  royd-drawing-ask:
    "My father's drawings? In the plan chest, in the shop. If you have one, show it to me."
  royd-drawing-why:
    He softens at the sight of the ink. "That is his hand." Then he looks up. "But what has it to do with my belts? Come back when you know why they slip."
  royd-will-not-hold:
    His hands stay on the desk. "Show it to me," he says. "I would only get coal on it."
  royd-promises:
    You lay the drawing on his desk and put your finger on the double line. He reads what is written there, and reads it again.{br}{br}"For the children," he says. "He drew it, and the money ran out, I suppose, and nobody told me." He is quiet. You do not say anything to fill it.{br}{br}"Then it was always meant to be there. We are only finishing my father's mill." He takes up his pen. "You shall have your rail, millwright. You have my word on it. See that the wheel is right, and I will come up to the spinning room and see where it is to stand."
  royd-paper:
    He counts the names under his breath, and stops at the crosses. "Put that away," he says at last, "and I shall not have seen it."
  royd-the-name:
    You say Hannah's name, and Mr Royd's pen stops. "Is that the name you are giving me? If you say yes, she is out at the gate tonight. Be sure. Yes, or no?"
  royd-no-name:
    "No," you say. "I only asked who she was." He holds your eye a moment longer, and lets it go.
  royd-crale:
    "Crale keeps my hours and my belt book. He is on his round, most of the day. Carding, spinning, weaving, and back."

  hannah-hello:
    She reads your lips and you read hers. "You're the man he's sent for. Hannah Sykes. If you've come for a name, I'll save you the stairs: you'll not get one here."
  hannah-again:
    "You're back," Hannah mouths, over the shuttle.
  hannah-cannot-say:
    Her hands miss, once, and the thread breaks. "I'll not tell you a lie," she says, tying it. "And that's not a thing I can talk of. Not to a man who wants a who. Come to me when you've got a why."
  hannah-confesses:
    You tell her what you have found, and you do not ask her anything. She stops the loom. She has never stopped it before; you can see it in the faces round her.{br}{br}"It was me," she says. "Feb the ninth it was Annie, and she was seven. I couldn't make him slow the wheel, so I slowed the belt. Tallow from our own candles. Every morning the water's up I think, what if I've done it wrong and I've killed one? And I do it anyway." She wipes her eyes with her wrist. "There. I've carried that by myself since winter."{br}{br}"If you want your rail, don't fight him. Let him be his father's son. And learn that red lever in the wheelhouse, for God's sake. There's nothing else stops it quick."
  hannah-has-said:
    "I've told you all of it," Hannah says. She looks easier for it. "What you do with it is your look-out."
  hannah-joss:
    "Eight, he says. He was six last year, so I doubt it. Go gently. He's been shouted at by big men with tools before."
  hannah-royd:
    "He's not a wicked man. He's a man who's never been on the floor when it's running. He'd pay for it if he saw it. That's what he can't look at."
  hannah-crale:
    "Crale walks his round. He's got five of his own to feed, so I'll say no more than that."
  hannah-tull:
    "He'll have forgotten you before you've shut the gate behind you. But he's never got the water wrong. It's all on his stick."
  paper-one:
    "There's a paper," says Hannah. "Ten hours' day, and a rail round the mules. Sixty-one have put their names."
  paper-two:
    "Forty of them made a cross, because they can't write. I read it out to every one before they did. I'd not have it said they didn't know."
  paper-three:
    "He'll not take it from us," she says. "If he does it, it'll have to be his own idea, or his father's. I don't care whose idea it is. I want the rail."
  paper-parts:
    "The paper'll keep," says Hannah. "It's kept this long."
  paper-resumes:
    "I was telling you about the paper," says Hannah, and goes on from the same word.
  ellen-one:
    "Ellen Firth. She lodges with me. Fourteenth of January the mule came home on her, and took two fingers."
  ellen-two:
    "She was a good spinner, was Ellen. She'd have had her own mule at twenty."
  ellen-three:
    "Go and see her, if you like. North side of the Row. But don't be sorry for her. She can't abide it."
  ellen-told:
    "I've said what there is to say of Ellen," says Hannah. "The rest is hers."
  paper-told:
    "You know all there is about the paper," says Hannah. "It wants a rail at the end of it, that's all."

  joss-hides:
    The boy gets behind the frame. You can see one eye and a great deal of fluff.
  joss-peeps:
    The eye behind the frame goes on looking at you.
  joss-name:
    "Joss," says the boy, all in one breath. "I'm eight. I'm a piecer. I can go right under and out again before she comes home. Mostly."
  joss-book:
    There is a tug at your sleeve. "Mister," says Joss, very low, "I seen Mr Crale put a book behind the wool. Up in the loft. He looked all round first, but he never looked down."
  joss-belts:
    "I like it when they slip," says Joss. "She comes home slow, and I can nearly walk."
  joss-crale:
    "He's got a watch," says Joss, with deep respect.
  joss-hannah:
    "She gives me her crusts. She says she doesn't like them."
  joss-ellen:
    "It was very loud that day," says Joss, and looks at the floor, and finds a thread that needs mending.
  joss-held:
    You get both arms round Joss and pull. You are a strong man, and the belt does not so much as notice. All you are doing is tearing him in two directions. The wheel has to stop.
  joss-not-caught:
    Joss is in no danger that you can pull him out of. Not at this moment.
  joss-let-be:
    He has been hauled about by enough grown men.

  tull-first:
    An old man on an upturned bucket watches the water. He nods to you, and goes back to it.
  tull-stranger:
    Old Tull looks at you as he would at any stranger. "Now who might you be?" he says. "Nobody's been up here today." You were here a little while ago. His memory is short, for people. It isn't for water.
  tull-knot:
    Old Tull squints at you, and then at the knot in his kerchief. "I don't know you," he says, "but I've a knot here that says a millwright's to have my weights, and you've the hands for it. Go on."
  tull-hello:
    "Tull," says the old man. "I mind the sluice. I've seen every flood here for fifty years, and the great one twice, because I dream it. Ask me about the flood. I've the tally of them all on my stick."
  tull-hello-again:
    "Aye, aye," says Old Tull, politely, to somebody he takes you for.
  tull-minds:
    "Leave be!" says Old Tull, and puts his boot on it. "Them's my weights. Mr Crale said keep her high, and high she stays, till somebody gives me a reason. You tell me why that wheel wants slowing, and we'll see."
  tull-why:
    "Mr Crale said keep her high," says Old Tull. "More iron in the pan, more water, more cloth. If there's a reason to do different, nobody's told me it. You come and tell me about that wheel when you know."
  tull-allows:
    You tell him about the wheel, and the mules, and the children. He listens with his eyes on the water. When you get to the ninth of February he takes his hat off.{br}{br}"That was a high one," he says. "I notched it. I never knew what I was notching." He gets out his kerchief and ties a knot in it. "That's so I'll mind it. You're to have the weights, whoever you are. Set her as she was built to go. I'll not go back on that, not if I forget my own name."
  tull-allowed:
    "I've a knot for that," says Old Tull. "Set her as she was built to go."
  tull-lever:
    "There's a rod runs down to a lever in the wheelhouse," says Old Tull. "Pull that and my gate drops like a stone, and the wheel stops dead. Old Mr Royd put it in. Nobody's touched it in years."
  tull-memory:
    "I lose people," says Old Tull. "Turn your back, and you're gone out of my head. But if it's a thing I must do, I tie a knot, and if it's water, I cut a notch. So nothing's lost that matters."
  tull-hands-stick:
    "Take it," says Old Tull, and gives you a long hazel stick. "Every day she stood over the red mark, there's a notch. I might forget. It won't."
  tull-stick-gone:
    "I'd a stick somewhere," says Old Tull, patting himself. You have it. You tell him so, and he is pleased.
  flood-one:
    "Ninety-five, it was," says Old Tull. "February. It rained till the hens drowned. I was sat just here, and I heard the dam start to talk." He stops, and looks at you sideways. "Do you want the rest?"
  flood-two:
    "She talked all night. And at first light she went quiet, and that's when I ran. Down the path, hammering on doors. They came out in their shirts, the whole Row." He stops again. "Do you want the rest?"
  flood-three:
    "And old Josiah Royd stood in the race up to his neck with a sledge, and knocked the gate out, and let her go by. Saved the mill, and the Row. He said the mill could be paid for." He wipes his nose. "I cut the first notch that night. Here, you hold it. You've earned it, listening." He gives you his tally stick.
  flood-no:
    "No," says Old Tull. "Well. It's wet enough." If you ask him again he will begin again, for he will not know that he began.

  crale-looms:
    Amos Crale is here, with his watch in his hand. Nobody near him looks up.
  crale-hello:
    "Millwright," says Crale, and shows you the watch. "I've a round to walk. Ask what you want and walk with me. It's all in my belt book."
  crale-again:
    "Two minutes," says Crale to the watch.
  crale-gives-book:
    Crale unhooks a narrow book from his belt and puts it in your hand. "Every slip, with its date. I put it down to the meetings, and so does Mr Royd. I've not checked."
  crale-book-gone:
    "You've got the belt book," says Crale. "I want it back when you're done. I've every slip in there."
  crale-accidents:
    Crale's eyes go up toward the wool loft, and come down again too fast. "There's no such book," he says. "Not on any shelf."
  crale-chapel:
    "They've a list of their meetings pinned up by the chapel door, bold as you like. You lay that against my book," says Crale. "You'll see."
  crale-royd:
    "Mr Royd wants cloth. I've never known him want anything I didn't have to find for him."

  ellen-hello:
    "You'll be the millwright," says the girl by the fire. "I'm Ellen. I don't get up for people, it wastes the light."
  ellen-again:
    "Shut the door, then," says Ellen, not unkindly.
  ellen-hand:
    She holds it up so that you can look, which is a kindness, and then goes back to her stocking. "Fourteenth of January. I was under, and she came home early. That's all it was. I'd done it a thousand times. She was early."
  ellen-water:
    "It was the noise," says Ellen. "The beck was that high you could hear it over the wheel, and the wheel was going like a mad thing. I remember thinking, it's loud today."
  ellen-hannah:
    "She took me in. She's up before anyone, wet mornings. I hear her go out." She bites off the thread. "I don't say anything. I'm only telling you she gets up."
  ellen-joss:
    "He's quick," says Ellen. "So was I."
  ellen-belts:
    "When a belt slips she comes home slow. Did nobody tell you that?" says Ellen. "I'd have liked a slow day in January."

before the game starts
  change the player to Silas Garth
  change the carding belt to idling
  change the small weight to aboard
  change the large weight to aboard
