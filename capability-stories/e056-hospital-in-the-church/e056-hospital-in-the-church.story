story
  title: The Church at Bethel
  id: e056-hospital-in-the-church
  story-version: 1.0.0
  ifid: 7E1C52B0-9A3D-4C86-8F17-2D60B4A95E31
  states: nightfall, small-hours, daybreak
  use chapters
  authors:
    A Volunteer
  description: One night in a church that both armies have filled with their wounded.
  prologue:
    Virginia, June 1864. They have been fighting for a month, and for three days the wagons have come up the lane to Bethel Church and gone away empty.{br}{br}You signed the paper as a volunteer nurse. It said nothing about pews.

  on every turn while nightfall and the morphia packet is shared, once
    change the story to small-hours
    phrase order-comes when the player is in the Chancel
    phrase horse-in-the-lane when not the player is in the Chancel

  on every turn while small-hours and all-set-right, once
    change the story to daybreak
    phrase light-comes

  on every turn while small-hours and the player is in the Wash Place and Josiah is free, once
    move Corporal Strake to the Wash Place
    move Josiah to the Wash Place
    change Josiah to held
    phrase strake-comes

define chapters
  the-night - Night
    begins when the game starts
  the-small-hours - The Small Hours
    begins when the story becomes small-hours
  the-daybreak - Daybreak
    begins when the story becomes daybreak

define browser classes
  pencil-hand
  register-hand
  slate-chalk

define pronouns the-pair
  subject they
  object them
  possessive their
  possessive-pronoun theirs
  reflexive themselves

define counter halves starts 6

## What there is to be known, and what is believed

define fact the name
  dunn, laird

define fact the brushfire
  set, caught

define fact the place
  church, ship

define profile fevered
  perception augmented
  belief-formation resistant
  coherence fragmented
  lucidity episodic
  self-model uncertain

define code the-rule
  never betrays a confidence
  never abandons anyone

define temperament frightened
  fear over duty

define temperament steadied
  duty over fear

## Conditions

define condition all-set-right: the morphia packet is shared and Amos Dunn is confessed and Corporal Hale is persuaded and Corporal Rudd is cooled and Elam Tate is answered

define condition nave-quiet: the morphia packet is shared and Corporal Hale is persuaded

define condition flag-shown: the player has the altar cloth and the altar cloth is raised

define condition wrong-cup: (it is a whole-owed and it is not whole-dosed) or (it is a half-owed and it is not half-dosed) or (it is a none-owed and it is not undosed)

define condition used-cup: it is a medicine-cup and it is not undosed

## The wounded and their cups

define trait patient
  data
    cup: entity

  on the player halving
    change its cup to half-dosed
    lower halves by 1
    phrase half-measured

  on the player wholing
    change its cup to whole-dosed
    lower halves by 2
    phrase whole-measured

define trait medicine-cup
  medicine-cup states, reversible: undosed, half-dosed, whole-dosed

define trait whole-owed

define trait half-owed

define trait none-owed

define action halving
  grammar
    give [a] half [powder] to the target
    measure [a] half [powder] for the target
  the target must be reachable
  default responses
    no answer:
      phrase not-a-patient

  on the player halving while not the player has the morphia packet
    refuse no-morphia

  on the player halving while the morphia packet is shared
    refuse morphia-done

  on the player halving while not the player has the penknife
    refuse no-blade

  on the player halving while halves < 1
    refuse paper-empty

define action wholing
  grammar
    give [a] whole [powder] to the target
    measure [a] whole [powder] for the target
  the target must be reachable
  default responses
    no answer:
      phrase not-a-patient

  on the player wholing while not the player has the morphia packet
    refuse no-morphia

  on the player wholing while the morphia packet is shared
    refuse morphia-done

  on the player wholing while halves < 2
    refuse paper-empty

define action counting
  grammar
    count [the] doses
    check [the] doses
    count [the] cups
    check [the] cups

  on the player counting while Sister Agathe is not here
    refuse agathe-must-count

  on the player counting while the morphia packet is shared
    refuse morphia-done

  on the player counting while the morphia packet is not shared
    change the morphia packet to shared when no wrong-cup
    phrase count-is-right when the morphia packet is shared
    phrase count-is-wrong when any wrong-cup
    each wrong-cup
      phrase cup-is-wrong with cup = the match
    each used-cup
      change the match to undosed when the morphia packet is not shared
    set halves to 6 when the morphia packet is not shared

## The church

create the Nave
  a room
  north to the Chancel
  west to the West Aisle
  east to the East Aisle
  south to the Porch

  The box pews run from the door to the rail, and there is a man in nearly every one, blue coats and grey as they came off the wagons. Straw covers the boards. The chancel is north, the aisles lie east and west, and the porch is south.

  phrase detail while nave-quiet:
    It is quiet. Somebody is asleep and nobody is calling out.

create some box pews aka pew, pews, straw, boards
  a thing, plural of box pew, scenery
  in the Nave

  White-painted pews with little doors. The numbers of the families are still on them.

create some wounded men aka men, man, coats, blue coats
  a thing, plural of wounded man, scenery
  in the Nave

  Boys, mostly. Without the coats you could not say which was which.

create Corporal Hale aka hale
  a person, stubborn, patient with cup the tin cup
  pronouns he
  in the Nave
  mood angry
  states: bitter, persuaded
  thinks the brushfire is set, certain, told
  hates Sergeant Maddox
  carries the scalpel

  A Union corporal with a splinted shin. The bone is set and will mend.

  phrase detail while Corporal Hale is bitter:
    His right hand stays under the blanket, and he does not take his eyes off the man across the aisle.
  phrase detail while Corporal Hale is persuaded:
    Both his hands are on top of the blanket.

create a tin cup
  a thing, singular, scenery, medicine-cup, half-owed
  in the Nave

  Hale's cup, dented.

create a scalpel
  a thing, singular, needed

  One of the surgeon's, with an ebony handle.

  on the player taking while Corporal Hale is bitter
    refuse hale-grips

create Sergeant Maddox aka maddox
  a person, stubborn, patient with cup the horn cup
  pronouns he
  in the Nave
  mood resigned

  A Confederate sergeant, grey in the face and in the coat. Both his hands are wrapped to the wrist.

  on the player talking
    phrase maddox-greets

create a horn cup
  a thing, singular, scenery, medicine-cup, whole-owed
  in the Nave

  Maddox's cup, cut from a cow's horn. He cannot hold it himself.

create some wrapped hands aka hands, bandages, burns, maddox's hands
  a thing, plural of wrapped hand, scenery
  in the Nave
  states: covered, seen, explained

  on the player examining
    change the wrapped hands to seen when the wrapped hands is covered
    phrase hands-seen

create the Chancel
  a room
  north to the Vestry
  west to the Linen Room
  south to the Nave

  The communion table has been scrubbed and scrubbed again, and four lamps hang over it. A slate leans on the rail, and the medicine chest stands open beneath it. The vestry is north, the linen room west, and the nave south.

create a communion table aka table, lamps, lamp
  a thing, singular, scenery
  in the Chancel

  Good walnut. The grain has gone dark and will stay so.

create an altar rail aka rail
  a thing, singular, scenery
  in the Chancel

  Turned walnut, and somebody's crutch is leaning on it.

create a slate aka rule, chalk
  a thing, singular, scenery, readable
  in the Chancel

  on the player examining, reading
    phrase slate-text

create a medicine chest aka chest
  a container, singular, scenery
  in the Chancel

  Forty glass bottles, nearly all of them empty.

create a morphia packet aka morphia, powders, powder, packet, paper
  a thing, singular, needed
  in the medicine chest
  states: undivided, shared

  A folded paper with three powders in it. A penknife would halve them.

create Surgeon Pell aka pell, doctor
  a person, very stubborn
  pronouns he
  in the Chancel
  mood resigned
  states: spent, eased
  never abandons anyone
  spreads the-ambulances to anyone

  An assistant surgeon of about thirty who could be fifty. His apron is stiff.

  on the player talking
    phrase pell-greets

  on every turn while small-hours, once
    make Surgeon Pell know the-ambulances, told, certain
    change Surgeon Pell to eased

create Finch aka orderly
  a person, patrol with wait-turns 3
  route
    the Chancel
    the Nave
    the Porch
    the Churchyard
    the Porch
    the Nave
  pronouns he
  in the Chancel
  mood content
  spreads the-ambulances to anyone

  A hospital orderly with big ears and quick feet. He is always on his way to the next place.

  on the player talking
    phrase finch-greets

create the Vestry
  a room
  south to the Chancel

  A closet of a room with a small iron stove going, and pegs where the minister's gowns hung. A linen press takes up the end wall. The chancel is south.

create an iron stove aka stove, fire
  a supporter, singular, scenery
  in the Vestry
  holds 1

  A two-lid stove, hot enough to boil water.

create some pegs aka peg
  a thing, plural of peg, scenery
  in the Vestry

  Empty.

create some gowns aka gown, closet
  a thing, plural of gown, scenery
  in the Vestry

  Reverend Poole took them away the first night, over his arm, like a man leaving a hotel.

create a kettle
  a container, singular, needed, fillable, boilable, pourable
  in the Vestry
  states: dry, watered, boiled

  A quart kettle of black iron.

  phrase detail while the kettle is dry:
    It is dry.
  phrase detail while the kettle is watered:
    There is cold water in it.
  phrase detail while the kettle is boiled:
    What is in it has boiled brown and smells bitter.

create an altar press aka press
  a container, singular of altar presses, scenery
  in the Vestry

  Where the church keeps its good linen.

create an altar cloth aka cloth, white cloth, flag
  a thing, singular, needed
  in the altar press
  states, reversible: folded, raised

  Two yards of white damask, worked at the hem by somebody patient.

  phrase detail while the altar cloth is raised:
    You are holding it up where it can be seen.

  on the player taking while Reverend Poole is dreading
    refuse cloth-is-pooles

  on the player raising, waving while not the player has the altar cloth
    refuse cloth-not-held

  on the player raising, waving while the altar cloth is raised
    refuse cloth-is-up

  on the player raising, waving while the altar cloth is not raised
    change the altar cloth to raised
    phrase cloth-goes-up

  after the player dropping
    change the altar cloth to folded

create the Linen Room
  a room
  east to the Chancel

  Shelves of rolled bandage, sorted by width, with a tally pencilled on the edge of every shelf. A tall desk holds the hospital register. The chancel is east.

create some shelves aka shelf, bandage, tally
  a thing, plural of shelf, scenery
  in the Linen Room

  Every roll is accounted for.

create a writing desk aka desk
  a supporter, singular, scenery
  in the Linen Room

  A tall desk to stand at.

create a register aka hospital register, book
  a thing, singular, scenery, readable
  in the Linen Room
  states: mistaken, corrected

  on the player examining, reading
    phrase register-wrong when the register is mistaken
    phrase register-right when the register is corrected

create a penknife aka knife
  a thing, singular of penknives, needed
  on the writing desk

  A clean two-inch blade.

create a square of lint aka lint, square
  a thing, singular of squares of lint, needed
  on the writing desk

  A square of scraped linen, clean enough to strain with.

create a writing case aka case, pencil
  a thing, singular, needed
  on the writing desk

  Paper, a pencil, and a stub of red wax.

create Sister Agathe aka agathe, sister, nun
  a person, devout, stubborn
  pronouns she
  in the Linen Room
  mood calm
  states: exact, warmed
  code the-rule
  temperament duty over fear and duty over desire
  knows secret, told, certain, confided

  A nursing sister in a white cornette. There is a pencil on a string at her belt.

  on the player talking
    phrase agathe-greets

  goal first-count, medium
    active when nightfall
    move to the Nave
    act agathe-counts
    move to the Linen Room

  goal second-count, medium
    active when small-hours
    move to the Nave
    act agathe-counts-again
    move to the Linen Room

  on every turn while the morphia packet is shared, once
    change Sister Agathe to warmed

create the West Aisle
  a room
  east to the Nave

  A narrow aisle under the west windows. Two men lie here, one of them very still and one of them never still. The nave is east.

create some west windows aka windows, window
  a thing, plural of west window, scenery
  in the West Aisle

  Clear glass, and black at this hour. One pane is stuffed with a cap.

create Amos Dunn aka dunn, private, private dunn, jesse laird, laird, jesse
  a person, very remorseful, accusable, patient with cup the pewter cup
  pronouns he
  in the West Aisle
  mood nervous
  states: hidden, confessed
  thinks the name is laird, certain, witnessed
  knows secret, witnessed, certain
  burdened by secret

  A thin young man, shot clean through the thigh. The surgeon says he will mend. There is an old burn on his neck, and he keeps his left hand shut.

  on the player talking
    phrase dunn-greets

create a left hand aka palm, left palm, hand, fist
  a thing, singular, scenery
  in the West Aisle
  states: shut, looked-at

  on the player examining
    change the left hand to looked-at when the left hand is shut
    phrase palm-smooth

create a pewter cup
  a thing, singular, scenery, medicine-cup, half-owed
  in the West Aisle

  Dunn's cup.

create Corporal Rudd aka rudd
  a person, patient with cup the gourd
  pronouns he
  in the West Aisle
  mood confused
  states: feverish, cooled
  cognitive-profile fevered
  thinks the place is ship, certain, hallucinated

  A big man with a wound in the shoulder.

  phrase detail while Corporal Rudd is feverish:
    The fever has him. His eyes go along the rafters as if the rafters were moving.
  phrase detail while Corporal Rudd is cooled:
    His skin is damp and cool, and he looks back at you.

create a gourd
  a thing, singular, scenery, medicine-cup, none-owed
  in the West Aisle

  Rudd's cup, a dipper gourd.

create the East Aisle
  a room
  west to the Nave

  The quiet side. They bring men here when there is nothing more to do for them. A candle burns on the sill. The nave is west.

create a candle aka sill
  a thing, singular, scenery
  in the East Aisle

  It is there so that nobody has to be in the dark.

create Elam Tate aka elam, boy
  a person, patient with cup the china cup
  pronouns he
  in the East Aisle
  mood calm
  states: waiting, answered

  Nineteen, in a butternut jacket, shot low in the body. He is dying and he knows it.

  on the player talking
    phrase elam-asks when Elam Tate is waiting
    phrase elam-content when Elam Tate is answered

create a china cup
  a thing, singular, scenery, medicine-cup, whole-owed
  in the East Aisle

  Elam Tate's cup, with a blue rim. Someone's wedding china.

create the Porch
  a room
  north to the Nave
  south to the Churchyard
  up to the Gallery

  Two benches and a stair. The door to the nave stands open, north, and the churchyard is south. The stair goes up to the gallery.

  after the player entering while daybreak
    phrase register-first when the register is mistaken
    win dawn-at-bethel when the register is corrected

create some benches aka bench
  a thing, plural of bench, scenery
  in the Porch

  Stretchers are stacked on them.

create a stair aka stairs
  a thing, singular, scenery
  in the Porch

  It goes up steeply behind a door of its own, so that those who used it need not be met.

create the Gallery
  a room
  down to the Porch
  up to the Belfry

  Backless benches under the roof, and a rail too high to see over sitting down. The enslaved people of the congregation were made to sit up here. A ladder goes up to the belfry, and the stair goes down.

create some backless benches aka bench, benches, ladder
  a thing, plural of backless bench, scenery
  in the Gallery

  Planks on trestles, worn into shallow places.

create a gallery rail aka rail, marks, mark
  a thing, singular, scenery
  in the Gallery

  All along the inner side, where nobody below would see, there are marks cut with a knife point: crosses, a fish, a hand, and once, very small, a whole name, [em:Dinah].

create the Belfry
  a room
  down to the Gallery

  A louvred box with a rope and no bell, because the bell went to be a cannon. You can see both picket lines from here, two strings of small fires with the dark creek between them.

create a bell rope aka rope
  a thing, singular, scenery
  in the Belfry

  Tied off to a cleat. There is nothing for it to ring.

create some picket fires aka fires, creek
  a thing, plural of picket fire, scenery
  in the Belfry

  They look the same on both sides.

create the Churchyard
  a room
  north to the Porch
  west to the Burying Ground
  east to the Wagon Yard
  south to Church Lane

  Trampled grass, and a row of pews that somebody has carried out and stacked. The porch is north, the burying ground west, the wagon yard east, and the lane runs south.

create some stacked pews aka stack
  a thing, plural of stacked pew, scenery
  in the Churchyard

  Nine pews. A tenth has been to the cook fire.

create Reverend Poole aka poole, reverend, minister
  a person, vain, devout, face-keeping
  pronouns he
  in the Churchyard
  mood anxious
  states: dreading, assured
  temperament frightened while dreading
  temperament steadied while assured
  never betrays a confidence
  knows secret, told, certain, confided
  spreads nothing
  counter offence

  A tall man in a good black coat, standing guard over nine pews.

  on the player talking
    phrase poole-greets

  influence reproach, passive, proximity
    makes mood anxious
    phrase poole-reproach on witnessed

  phrase detail while Reverend Poole is dreading:
    He keeps looking at the roof, as if to remember it.
  phrase detail while Reverend Poole is assured:
    He has sat down on one of the pews, and looks smaller and easier.

  on every turn while Reverend Poole knows the-ambulances and Reverend Poole is dreading
    change Reverend Poole to assured
    change Reverend Poole's mood to calm

create the Burying Ground
  a room
  east to the Churchyard
  west to Beyond the Wall
  south to the Dead House

  Headstones on the near side, and on the far side a long new trench. A gap in the stone wall leads west. The churchyard is east and a shed stands to the south.

create a stone wall aka wall, gap
  a thing, singular, scenery
  in the Burying Ground

  Dry stone, waist high. It was built to say who was on which side of it.

create some headstones aka headstone, stones, trench
  a thing, plural of headstone, scenery
  in the Burying Ground

  Three generations of the pew-holders. The trench has boards at its head with names in pencil, where there were names.

create the two diggers aka diggers, burial party, soldiers
  a person, plural of digger
  pronouns the-pair
  in the Burying Ground
  mood resigned

  Two old soldiers with one lantern. They dig, and they talk, by turns.

  on the player talking
    phrase party-on-names

create Beyond the Wall
  a room
  east to the Burying Ground

  Outside the churchyard wall the ground is full of low places, each with a fieldstone at its head. The enslaved people of Bethel are buried here. No stone has a name on it. The gap in the wall is east.

create a churchyard wall aka wall, gap
  a thing, singular, scenery
  in the Beyond the Wall

  The good face of the stone is on the other side.

create some fieldstones aka fieldstone, low places
  a thing, plural of fieldstone, scenery
  in the Beyond the Wall

  You count sixty and there are more. On one of them somebody has laid a blue glass bead, not long ago.

create the Dead House
  a room
  north to the Burying Ground

  A tool shed. Tonight it holds eleven men under blankets, waiting for the trench. The burying ground is north.

create some blankets aka blanket
  a thing, plural of blanket, scenery
  in the Dead House

  Each has a scrap of paper pinned to it. Two of the scraps say only [pencil-hand:Unknown].

create the Wagon Yard
  a room
  west to the Churchyard
  north to the Wash Place
  east to the Cook Fire

  Wheel ruts and one empty ambulance. The church well stands in the middle under a little roof. The wash place is north, the cook fire east, and the churchyard west.

create a well aka bucket, water
  a thing, singular, scenery
  in the Wagon Yard

  Sweet water, thank God, and a bucket on a chain.

create an empty ambulance aka ambulance, ruts
  a thing, singular, scenery
  in the Wagon Yard

  It has a broken axle, or it would not be here.

create the Cook Fire
  a room
  west to the Wagon Yard

  A long fire in a trench with kettles over it, and the end of a pew burning at one side. The wagon yard is west.

create a burning pew aka trench fire, coals
  a thing, singular, scenery
  in the Cook Fire

  You can still read the number on it: 10.

create some cooking kettles aka kettles, pots, trench
  a thing, plural of cooking kettle, scenery
  in the Cook Fire

  Beans in one, and coffee, or something brown, in the rest.

create Josiah aka josiah cole, son
  a person, curious
  pronouns he
  in the Cook Fire
  mood content
  states: free, held, passed

  Ten years old, thin, with a stick for the fire and an ear for everything.

  on the player talking
    phrase josiah-greets

  on every turn while Josiah is held and the player is in the Wash Place
    Corporal Strake attacks Josiah

  on Corporal Strake attacking
    phrase strake-shakes

create the Wash Place
  a room
  south to the Wagon Yard
  north to the Spring Path

  Two tubs, a fire, and forty feet of line hung with shirts and bandages. A Union coat is drying at the near end. A path goes north, and the wagon yard is south.

create some tubs aka tub, line, shirts
  a thing, plural of tub, scenery
  in the Wash Place

  The water in the first tub is pink and in the second is nearly clear.

create Hester Cole aka hester, laundress
  a person, loyal, remorseful
  pronouns she
  in the Wash Place
  mood calm
  never betrays a confidence, except to protect Josiah
  protects Josiah
  knows secret, told, certain, confided

  A woman of about thirty with her sleeves pinned up. She is paid by the week, and she has the paper that says so.

  on the player talking
    phrase hester-greets

create a Union coat aka coat, jacket, lining
  a thing, singular, scenery
  in the Wash Place
  states: whole-lined, opened

  A private's blue coat with a mended hole under the arm. The lining crackles when you press it.

  on the player searching while the Union coat is opened
    refuse coat-empty

  on the player searching while the Union coat is not opened
    change the Union coat to opened
    move the mother's letter to the player
    phrase letter-found

create a mother's letter aka letter
  a thing, singular of mother's letters, readable
  states: unread, known

  One sheet, folded small, soft with sweat.

  on the player reading, examining
    change the mother's letter to known when the mother's letter is unread
    phrase letter-text

  on the player giving
    refuse show-instead

  on the player showing the mother's letter to Amos Dunn while Amos Dunn is confessed
    refuse dunn-has-told

  on the player showing the mother's letter to Amos Dunn while the mother's letter is unread
    refuse dunn-unread

  on the player showing the mother's letter to Amos Dunn while the left hand is shut
    refuse dunn-hides-hand

  on the player showing the mother's letter to Amos Dunn while the left hand is not shut
    change Amos Dunn to confessed
    phrase dunn-breaks

create the Spring Path
  a room
  south to the Wash Place
  north to the Willow Bank

  A footpath through sweet fern, with the sound of the creek ahead. It runs north to the water and south to the wash place.

create a sweet fern aka fern
  a thing, singular, scenery
  in the Spring Path

  It smells of clean linen.

create the Willow Bank
  a room
  south to the Spring Path

  The creek slides by under one old willow. On the other side it is another country, or says it is. The path is south.

create a dark creek aka creek
  a thing, singular, scenery
  in the Willow Bank

  Shallow enough to wade. A great many people have.

create a willow aka tree, willow tree
  a thing, singular, scenery, cuttable with the penknife
  in the Willow Bank

  Half the young bark has been stripped already, by somebody who knew what it was for.

  on the player cutting
    move the willow bark to the player
    phrase bark-cut

create a willow bark aka bark
  a thing, singular, needed

  Long green strips, wet on the inner side.

  after the player inserting the kettle
    phrase bark-in-cold when the kettle is watered
    phrase bark-in-dry when the kettle is dry

create a willow draught aka draught, medicine
  a thing, singular, strainable
  states, reversible: rough, clear

  A mug of brown liquor, very bitter.

  phrase detail while the willow draught is rough:
    There are splinters and strings of bark all through it.

  on the player giving the willow draught to Corporal Rudd while the willow draught is rough
    refuse rudd-chokes

  on the player giving the willow draught to Corporal Rudd while the willow draught is not rough
    remove the willow draught
    change Corporal Rudd to cooled
    phrase rudd-cools

create Church Lane
  a room
  north to the Churchyard
  south to the Picket Post

  A sunk lane between rail fences, or where rail fences were before the armies needed firewood. The church is north. South, somebody has a small fire.

create some rail fences aka fence, fences, rails
  a thing, plural of rail fence, scenery
  in the Church Lane

  Post holes, mostly.

create Corporal Strake aka strake, provost
  a person, cruel
  pronouns he
  in the Church Lane
  mood suspicious

  A corporal of the provost guard, who reads passes. He likes it when there is no pass.

  on the player talking
    phrase strake-on-passes

create the Picket Post
  a room
  north to Church Lane
  south to the Open Field
  south is blocked while not flag-shown: fired-over

  A rifle pit and a fire the size of a hat. Beyond it, south, the field lies open under the moon as far as the creek. The lane goes north.

create a rifle pit aka pit
  a thing, singular, scenery
  in the Picket Post

  Dug with a bayonet and a plate.

create an open wheat aka field, creek
  a thing, singular of open wheats, scenery
  in the Picket Post

  Flat, pale, and nowhere in it to hide.

create Private Lund aka lund, picket
  a person
  pronouns he
  in the Picket Post
  mood calm

  A Union picket with a blanket round his shoulders. He has been trading coffee across that creek for a week.

  on the player talking
    phrase lund-greets

create the Open Field
  a room
  north to the Picket Post
  south to the Broken Bridge

  Wheat, or it was. You can feel yourself being looked at from both ends. The bridge is south and the picket's fire is north.

create a wheat
  a thing, singular, scenery
  in the Open Field

  Trodden flat, in the direction the men went.

create the Broken Bridge
  a room
  north to the Open Field
  south to the Far Post
  south is blocked while the Broken Bridge is not answered: far-sentry-fires
  states: silent, challenged, answered

  Three planks are left of the bridge, side by side. The far bank is south and very dark.

  after the player entering while the Broken Bridge is silent
    change the Broken Bridge to challenged
    phrase who-comes

create a black water aka creek, water
  a thing, singular of black waters, scenery
  in the Broken Bridge

  It goes by under the planks without a sound.

create some planks aka plank, bridge
  a thing, plural of plank, scenery
  in the Broken Bridge

  They will take one person at a time.

create the Far Post
  a room
  north to the Broken Bridge

  Another rifle pit, another fire the size of a hat. The bridge is north.

create Sergeant Tate aka uncle, tate
  a person
  pronouns he
  in the Far Post
  mood suspicious

  A Confederate sergeant with a white beard and a mended musket. He has Elam's ears.

  on the player talking
    phrase tate-on-elam

create Elam's note aka note, message
  a thing, singular of notes, openable, starts closed

  Half a sheet, in your pencil and his words.

  phrase detail while Elam's note is closed:
    It is folded and shut with a drop of red wax.

  on the player opening
    phrase seal-broken

  on the player reading while Elam's note is closed
    refuse note-is-shut

  on the player reading while Elam's note is not closed
    phrase note-text

  on the player giving Elam's note to Sergeant Tate while Elam's note is closed
    refuse tate-wont-touch

  on the player giving Elam's note to Sergeant Tate while Elam's note is not closed
    remove Elam's note
    move the twist of tobacco to the player
    phrase tate-reads

create a twist of tobacco aka twist, tobacco
  a thing, singular of twists of tobacco, for-elam

  A hard black twist with a tooth mark in it.

  on the player giving the twist of tobacco to Elam Tate
    remove the twist of tobacco
    change Elam Tate to answered
    phrase elam-hears

create a pass
  a thing, singular of passes, readable

  on the player examining, reading
    phrase pass-text

  on the player giving the pass to Corporal Strake while Josiah is not held
    refuse strake-shrugs

  on the player giving the pass to Corporal Strake while Josiah is held
    change Josiah to passed
    move Corporal Strake to Church Lane
    remove the pass
    phrase strake-goes

  on the player giving the pass to Hester Cole while Josiah is held
    refuse give-it-to-strake

  on the player giving the pass to Hester Cole while Josiah is not held
    change Josiah to passed
    remove the pass
    phrase hester-has-pass

create the nurse aka me, myself
  a person
  playable
  pronouns she
  starts in the Nave

  You have been on your feet since yesterday. Your sleeves are rolled and your cap is gone.

before the game starts
  change the player to the nurse

## Verbs of the story

define trait accusable
  on the player accusing
    phrase dunn-swears when it is a patient

define trait needed
  on the player giving
    refuse keep-that

define trait for-elam
  on the player giving while the player is not in the East Aisle
    refuse keep-that

define action accusing
  grammar
    accuse the target
    call the target [a] liar
  the target must be reachable
  default responses
    no answer:
      phrase no-accusing

define action filling
  grammar
    fill the target
    fill the target from [the] well
    fill the target with water
  the target must be held
  default responses
    no answer:
      phrase no-filling

  on the player filling while the player is not in the Wagon Yard
    refuse no-water-here

define trait fillable
  on the player filling while the kettle is watered
    refuse kettle-has-water

  on the player filling while the kettle is boiled
    refuse kettle-has-boiled

  on the player filling while the kettle is not boiled
    change the kettle to watered
    phrase kettle-filled

define action boiling
  grammar
    boil the target
    boil the target on [the] stove
  the target must be reachable
  default responses
    no answer:
      phrase no-boiling

  on the player boiling while the player is not in the Vestry
    refuse no-stove-here

define trait boilable
  on the player boiling while the kettle is dry
    refuse kettle-dry-boil

  on the player boiling while the kettle is boiled
    refuse kettle-has-boiled

  on the player boiling while the willow bark is not in the kettle
    refuse only-water

  on the player boiling while the willow bark is in the kettle
    move the kettle to the iron stove
    change the kettle to boiled
    phrase kettle-boils

define action pouring
  grammar
    pour the target
    pour the target into [the] mug
  the target must be reachable
  default responses
    no answer:
      phrase no-pouring

define trait pourable
  on the player pouring while the kettle is dry
    refuse kettle-dry-boil

  on the player pouring while the kettle is watered
    refuse bark-gave-nothing

  on the player pouring while Corporal Rudd is cooled
    refuse rudd-needs-none

  on the player pouring while the player has the willow draught
    refuse mug-is-full

  on the player pouring while not the player has the willow draught
    change the willow draught to rough
    move the willow draught to the player
    phrase draught-poured

define action straining
  grammar
    strain the target
    strain the target through [the] lint
    strain the target into [the] mug
  the target must be reachable
  default responses
    no answer:
      phrase no-straining

  on the player straining while not the player has the square of lint
    refuse no-lint

define trait strainable
  on the player straining while the willow draught is clear
    refuse is-strained

  on the player straining while the willow draught is not clear
    change the willow draught to clear
    phrase draught-strained

define action writing
  grammar
    write [the] message
    write [down] [the] message
    write [elam's] note
    take down [the] message

  on the player writing while the player is not in the East Aisle
    refuse nothing-to-write

  on the player writing while Elam Tate is answered
    refuse nothing-to-write

  on the player writing while the Broken Bridge is answered
    refuse nothing-to-write

  on the player writing while the player has Elam's note
    refuse nothing-to-write

  on the player writing while not the player has the writing case
    refuse no-pencil

  on the player writing while the player has the writing case
    move Elam's note to the player
    phrase note-written

define action registering
  grammar
    write the truth in [the] register
    write [the] name in [the] register
    correct [the] register
  the truth takes the rest of the line

  on the player registering while the player is not in the Linen Room
    refuse register-elsewhere

  on the player registering while Amos Dunn is hidden
    refuse register-no-reason

  on the player registering while the register is corrected
    refuse register-done

  on the player registering while the register is not corrected
    change the register to corrected
    phrase register-written

extend action raising
  grammar
    hold up the target

define action answering
  grammar
    answer
    answer [the] sentry
    call out
    say nurse
    stand still

  on the player answering while the player is not in the Broken Bridge
    refuse nobody-calls

  on the player answering while the Broken Bridge is answered
    refuse nobody-calls

  on the player answering while the Broken Bridge is not answered
    change the Broken Bridge to answered
    phrase sentry-answered

define action ordering-off
  grammar
    order the target [to] stop
  the target must be reachable
  phrase order-ignored

define action flattering
  grammar
    flatter the target
    praise the target
    compliment the target
  the target must be reachable
  default responses
    no answer:
      phrase no-flattery

define action insulting
  grammar
    insult the target
    scold the target
  the target must be reachable
  default responses
    no answer:
      phrase no-insults

define action apologizing
  grammar
    apologize to the target
    apologise to the target
  the target must be reachable
  default responses
    no answer:
      phrase no-apology

define trait face-keeping
  on the player flattering
    lower Reverend Poole's offence by 1
    phrase poole-flattered

  on the player insulting
    raise Reverend Poole's offence by 1
    phrase poole-insulted

  on the player apologizing
    set Reverend Poole's offence to 0
    phrase poole-forgives

## What they say

define phrase dunn-lies, claims the name is dunn
  "Dunn. Amos Dunn, private." He says it to the rafters, pat, like a boy saying his verse.

define phrase dunn-lies-again, claims the name is dunn
  "Amos Dunn. I told you." He cannot look at you. His thumb goes round and round on the shut hand.

define phrase dunn-swears, claims the name is dunn
  "It's Dunn. It's on the paper, ain't it? Amos Dunn." You have nothing in your hand to say otherwise, and he sees that you have not.

define phrase dunn-breaks-alone, claims the name is laird
  "Amos -" he says, and stops. It will not come out again. "No. It's Laird. Jesse Laird, and I never was in your army. He was dead in the creek, ma'am, and he had a coat, and I was so afraid of the prison."

define phrase hale-accuses, claims the brushfire is set
  "His company set that brush afire with our wounded lying in it. My brother Will was in there. I was told it by a man who knew, and there he lies with a pillow."

define phrase rudd-sees-ship, claims the place is ship
  "She's rolling, Ellen. Hear her timbers? They've hung the lamps too low, and there's water coming in where the preacher stands."

define topics for Amos Dunn
  about "his name", "name", "your name", "who are you":
    phrase dunn-is-laird when Amos Dunn is confessed
    phrase dunn-lies when Amos Dunn is hidden and Amos Dunn is clear
    phrase dunn-lies-again when Amos Dunn is hidden and Amos Dunn is burdened
    phrase dunn-breaks-alone when Amos Dunn is hidden and Amos Dunn is breaking
    change Amos Dunn to confessed when Amos Dunn is breaking
  about "his hand", "hand", "palm", "scar":
    phrase dunn-on-hand
  about "secret", "his secret", "coat":
    phrase dunn-on-secret when Amos Dunn is hidden
    phrase dunn-is-laird when Amos Dunn is confessed
  about "his mother", "mother", "letter":
    phrase dunn-on-mother when Amos Dunn is hidden
    phrase dunn-on-mother-true when Amos Dunn is confessed

define topics for Corporal Rudd
  about "ship", "church", "where he is", "fever":
    phrase rudd-sees-ship when Corporal Rudd is feverish
    phrase rudd-sees-church when Corporal Rudd is cooled
  about "ellen", "me", "himself":
    phrase rudd-ellen when Corporal Rudd is feverish
    phrase rudd-ellen-now when Corporal Rudd is cooled
  about "amos dunn", "dunn", "amos", "secret":
    phrase rudd-raves-amos when Corporal Rudd is feverish
    phrase rudd-knows-amos when Corporal Rudd is cooled

define initiative for Corporal Rudd
  on silence, when Corporal Rudd is feverish:
    phrase rudd-raves

define topics for Sister Agathe
  about "secret", "his secret", "dunn's secret", "confidence":
    phrase agathe-tells
  about "rule", "her rule", "order":
    phrase agathe-rule
  about "amos dunn", "dunn":
    phrase agathe-on-dunn
  about "bandages", "count", "doses", "cups", "morphia":
    phrase agathe-on-count
  about "register":
    phrase agathe-on-register

define manner for Sister Agathe
  when Sister Agathe is exact:
    beat "She does not look up from the tally."
    beat "She finishes her sum first."
  when Sister Agathe is warmed:
    beat "She puts her pencil down to answer you."
    beat "She touches your sleeve."

define topics for Hester Cole
  about "secret", "his secret", "dunn's secret", "confidence":
    phrase hester-tells
  about "coat", "union coat", "amos dunn", "dunn":
    phrase hester-on-coat
  about "josiah", "her son", "the boy":
    phrase hester-on-josiah
  about "bethel", "slavery", "freedom", "herself":
    phrase hester-on-herself
  about "what she did", "telling":
    phrase hester-easy when Hester Cole is clear
    phrase hester-weighed when not Hester Cole is clear

define topics for Josiah
  about "his mother", "hester", "mother":
    phrase josiah-on-hester
  about "news", "talk":
    phrase josiah-on-news

define topics for Corporal Strake
  about "pass", "passes", "josiah", "the boy":
    phrase strake-on-passes

define topics for Surgeon Pell
  about "medicine", "morphia", "doses", "rule":
    phrase pell-on-rule
  about "sides", "favour", "favor", "rebels", "confederates":
    phrase pell-on-sides
  about "pass", "hester", "josiah", "hester cole":
    phrase pell-has-passed when Josiah is passed
    phrase pell-writes-pass when not Josiah is passed
    move the pass to the player when not Josiah is passed
  about "fever", "rudd", "willow":
    phrase pell-on-fever
  about "amos dunn", "dunn":
    phrase pell-on-dunn
  about "himself", "sleep":
    phrase pell-worn when Surgeon Pell is spent
    phrase pell-eased when Surgeon Pell is eased
  about "ambulances", "army", "order":
    phrase pell-no-orders when Surgeon Pell is spent
    phrase pell-orders when Surgeon Pell is eased

define topics for Finch
  about "news", "ambulances", "army":
    phrase finch-has-news when Finch knows the-ambulances
    phrase finch-no-news when not Finch knows the-ambulances

define topics for Reverend Poole
  about "secret", "his secret", "dunn's secret", "confidence":
    phrase poole-tells
  about "army", "fire", "church", "ambulances":
    phrase poole-has-heard when Reverend Poole knows the-ambulances
    phrase poole-fears when not Reverend Poole knows the-ambulances
  about "altar cloth", "cloth", "flag", "white cloth":
    phrase poole-wont-lend when Reverend Poole is dreading
    phrase poole-is-hurt when Reverend Poole is assured and Reverend Poole's offence >= 1
    phrase poole-lends when Reverend Poole is assured and Reverend Poole's offence < 1
  about "gallery", "slavery", "hester":
    phrase poole-on-gallery
  about "sunday":
    phrase poole-asks
    Reverend Poole asks clear-the-pews

define exchange clear-the-pews for Reverend Poole
  answer "yes":
    phrase poole-pleased
  answer "no":
    phrase poole-stood-up-to

define conversation the-grievance for Reverend Poole, passive
  about "pews", "grievance"
  beat:
    phrase poole-grievance-one
  beat:
    phrase poole-grievance-two
  beat:
    phrase poole-grievance-three
  conclusion:
    phrase poole-grievance-done

define topics for Corporal Hale
  about "sergeant maddox", "maddox", "brother", "his brother", "will", "brushfire":
    phrase hale-accuses when Corporal Hale is bitter
    phrase hale-at-peace when Corporal Hale is persuaded
  about "scalpel", "blanket":
    phrase hale-on-scalpel when Corporal Hale is bitter
    phrase hale-at-peace when Corporal Hale is persuaded
  about "hands", "maddox's hands", "burns", "truth":
    phrase hale-wont-hear when Corporal Hale is bitter and the wrapped hands is not explained
    phrase hale-hears when Corporal Hale is bitter and the wrapped hands is explained
    phrase hale-at-peace when Corporal Hale is persuaded
    move the scalpel to the player when the wrapped hands is explained and Corporal Hale is bitter
    change Corporal Hale to persuaded when the wrapped hands is explained

define topics for Sergeant Maddox
  about "corporal hale", "hale":
    phrase maddox-on-hale
  about "brushfire", "wilderness", "fire":
    phrase maddox-silent when the wrapped hands is covered
    phrase maddox-explains when not the wrapped hands is covered
    change the wrapped hands to explained when not the wrapped hands is covered
  about "hands", "burns", "his hands":
    phrase maddox-silent when the wrapped hands is covered
    phrase maddox-explains when not the wrapped hands is covered
    change the wrapped hands to explained when not the wrapped hands is covered

define topics for Elam Tate
  about "message", "uncle", "word", "himself":
    phrase elam-asks when Elam Tate is waiting
    phrase elam-content when Elam Tate is answered

define topics for the two diggers
  about "graves", "names", "trench", "war":
    phrase party-on-names

define topics for Private Lund
  about "flag", "white cloth", "crossing", "manners", "far side", "field":
    phrase lund-on-flag
  about "letter", "note", "message", "seal":
    phrase lund-on-letters

define topics for Sergeant Tate
  about "elam", "nephew":
    phrase tate-on-elam

define greetings for Corporal Rudd
  first time: phrase rudd-greets

define greetings for Corporal Hale
  first time: phrase hale-greets

## Everything else that is printed

override message asking-unknown-topic
  {capitalize the target} {verb:gives target} a small shake of the head, and that is all the answer you get.

define phrases en-US
  order-comes:
    A courier comes in with rain on his cape and puts a paper in Pell's hand. Pell reads it twice. "Ambulances," he says. "At daybreak, for all of them. And the church to be left standing."
  horse-in-the-lane:
    A horse comes up the lane, stops, and goes away again. Somebody has brought the surgeon a paper.
  light-comes:
    You notice that you can see your own hands. The windows have gone grey, and out in the lane there are wheels, a great many of them. They will be loading at the porch.
  strake-comes:
    Corporal Strake of the provost guard comes round the washing with Josiah by the arm. "This yours? He's got no pass. Boys with no pass go to the contraband camp, and I've a wagon leaving."
  strake-shakes:
    Strake gives the boy's arm a shake. Josiah makes no sound. Hester has stopped with her hands in the water, and does not move.
  strake-goes:
    Strake reads the pass, and reads it over again looking for something wrong with it. Then he lets go of the arm, gives the paper to Hester, and walks off. Hester has the boy against her before he has gone three steps.
  strake-shrugs:
    "Very pretty," says Strake. "I'll read it when I've somebody to read it about."
  strake-on-passes:
    "No pass, no freedom to go strolling. I didn't write it. I only enjoy it."
  give-it-to-strake:
    "Not me," says Hester. "Him. Show it to him."
  hester-has-pass:
    Hester reads it through, moving her lips at the surgeon's name, and buttons it inside her dress. "That's both of us," she says. "Both of us on one paper. Thank you."
  half-measured:
    You halve a powder with the penknife and tip one side of it into the cup.
  whole-measured:
    You tip a whole powder into the cup.
  no-morphia:
    You have no morphia with you.
  morphia-done:
    The morphia is shared out and drunk.
  no-blade:
    You need a clean blade to halve a powder.
  paper-empty:
    There is not enough left in the paper.
  not-a-patient:
    That is no use to them.
  agathe-must-count:
    Sister Agathe counts. It is her rule, and she is not here.
  count-is-right:
    Sister Agathe goes from cup to cup and back to you. "Two whole, two halves, and none for the fever. Three powders. Nobody was forgotten and nobody was favoured." Finch carries the cups round, and one after another the men drink.
  count-is-wrong:
    Sister Agathe goes from cup to cup, and comes back with the paper open in her hand. "No. It is not right, and I will not have it drunk."
  cup-is-wrong:
    "This one is wrong: {the cup}."
  hale-grips:
    You reach under the blanket. His fingers shut on it, and he pulls the blade in close. "Try that again and I'll go over there now," says Hale.
  hale-greets:
    "Nurse," says Hale. "You want to move me, or move him. One or the other."
  hale-on-scalpel:
    "What scalpel?" says Hale.
  hale-wont-hear:
    "I don't care for his hands," says Hale. "I know what they did."
  hale-hears:
    You tell him. He listens with his jaw set, and then not set. "He went in after them? Ours too?" He looks across the aisle for a long time. "Will had red hair," he says to Maddox. "I carried one with red hair," says Maddox. "He was breathing when I put him down." Hale takes the scalpel out from under the blanket and holds it out to you, handle first.
  hale-at-peace:
    "Let him sleep," says Hale. "I'll watch he gets his water."
  slate-text:
    In Pell's chalk: [slate-chalk:MORPHIA, 3 POWDERS. Dying, or burned: one whole. Will mend: one half. Fever: NONE, it will stop his breath. Sister counts.]
  pass-text:
    [pencil-hand:Hester Cole, laundress to this hospital, and her son Josiah. Not to be moved nor hindered. Pell, Asst. Surg.]
  keep-that:
    You will want that before morning.
  show-instead:
    That is his mother's writing, and not to be parted with. You could show it.
  maddox-greets:
    "Ma'am," says Maddox. He would lift his hat, if he had a hat, or hands.
  pell-greets:
    "If he's bleeding, bring him. If he isn't, read the slate," says Pell.
  finch-greets:
    "Can't stop," says Finch, stopping.
  agathe-greets:
    "Four hundred and twelve rolls," says Sister Agathe, "and it was four hundred and thirteen. Yes?"
  dunn-greets:
    "Nurse," he says, and looks to see what you have in your hands.
  poole-greets:
    "I suppose it is about the pews," says Reverend Poole. "Nobody has ever come to me tonight about anything else. Ask, then."
  josiah-greets:
    "Are you the one that doesn't shout?" says Josiah.
  hester-greets:
    "If it's bandages, they're wet," says Hester. "If it's talk, I can wring and talk."
  lund-greets:
    "Evening," says Lund. "If you're thinking of going out there, ask me about the flag first."
  hands-seen:
    You turn back the edge of the wrapping. Both palms are burned to the wrist, and the backs hardly at all. He did not fall in a fire. He reached into one.
  maddox-on-hale:
    "He's got a right to hate somebody," says Maddox.
  maddox-silent:
    "Nothing to tell," says Maddox.
  maddox-explains:
    "You've seen, so I'll say it once. The brush caught from the guns. Nobody set it. There were men lying in there, yours and ours, and they were calling. I got out five." He shuts his eyes. "There were more than five."
  order-ignored:
    It does nothing. He looks through you.
  pell-on-rule:
    "It's on the slate. Look at each man before you measure. I haven't another grain."
  pell-on-sides:
    "I have one table," says Pell, "and they come to it in the order they'll die. Don't ask me that again."
  pell-writes-pass:
    "She's worth three orderlies. So is the boy." Pell writes it against the wall and signs it. "There. If the provost can read."
  pell-has-passed:
    "They have their pass," says Pell.
  pell-on-fever:
    "No quinine, and he can't have morphia. There's a willow by the creek. Boil the bark, strain it well, and it may do."
  pell-on-dunn:
    "Clean through the thigh. He'll mend. He's one of the lucky ones, and he lies there like a man waiting to be hanged."
  pell-worn:
    "What?" says Pell. He has forgotten you were there. "No. Later. What was it?"
  pell-eased:
    "I sat down," says Pell, as if it were a feat. "Ten minutes. You did that, with the powders."
  pell-no-orders:
    "Nobody tells me anything."
  pell-orders:
    "Daybreak. All of them, both sorts. And we leave the roof on."
  finch-has-news:
    "Ambulances at daybreak!" says Finch. "And they won't burn the church. I'm telling everybody."
  finch-no-news:
    "Nothing yet," says Finch. "When there is, I'll have it first."
  agathe-counts:
    Sister Agathe comes down the nave counting under her breath, pew by pew, and writes a number on her cuff.
  agathe-counts-again:
    Sister Agathe comes down the nave again with her pencil. This time she stops at each pew long enough to say good night.
  agathe-tells:
    "He took the coat from a dead man," says Sister Agathe.
  agathe-rule:
    "What is told me in confidence stays where it was put. That is the rule of my order. It has no exception for nurses."
  agathe-on-dunn:
    "He is a boy with something on his conscience. You might ask him. I may not be asked."
  agathe-on-count:
    "When the doses are in the cups, find me and say, count the doses."
  agathe-on-register:
    "It is there for the families. If a name in it is wrong, somebody waits at a window for nothing. Correct the register, if ever you have cause."
  hester-tells:
    "He took that coat off a dead boy in the creek," says Hester, low and fast, with her eyes on her son. "The real one's dead. There's a letter in the lining. Tell the surgeon that, tell him who told you, and tell him my boy needs a pass."
  hester-on-coat:
    "I washed it," says Hester. "That lining's stiff for a summer coat. I washed round it."
  hester-on-josiah:
    "I walked eleven miles with him on my back," says Hester. "Nobody is going to part me from him. Not either army."
  hester-on-herself:
    "Three weeks ago I belonged to a pew in there. Number four. I'm paid by the week now, and I'm not going back over that creek."
  hester-easy:
    "I've done nothing I need to be sorry for," says Hester.
  hester-weighed:
    "He asked me not to tell, and I told," says Hester. "I'd do it again for Josiah. It still weighs."
  josiah-on-hester:
    "She's at the wash place. She says when we get to Washington I'm to go to school."
  josiah-on-news:
    "The minister thinks they'll burn the church. He told it to a horse."
  poole-reproach:
    "Three days," says Reverend Poole as you come up, to the air beside you. "Three days, and not one person has thought to say they were sorry about the pews."
  poole-tells:
    "The boy in the west aisle? He took his coat from a corpse," says Reverend Poole. It comes out of him in a rush, like everything tonight. "He told me in confidence. I suppose I ought not - but what does it matter now, when they will burn it all?"
  poole-fears:
    "They will burn it when they go. They always do. My father laid that floor."
  poole-has-heard:
    "Your orderly tells me it is to be left standing," says Reverend Poole. "Ambulances at daybreak. I had been saying goodbye to it, you know."
  poole-wont-lend:
    "Lend? To the people who are going to burn it? No."
  poole-is-hurt:
    "I might have," says Reverend Poole. "Before I was spoken to in that way." He waits, rather plainly, for an apology.
  poole-lends:
    "For the boy who is dying? Take it. It is in the vestry press. My mother worked the hem."
  poole-on-gallery:
    "They sat in the gallery. They had always sat in the gallery," says Reverend Poole. He does not go on. After a while he says, "I never once climbed up to see what it was like."
  poole-asks:
    "Sunday is three days off. Will you clear the pews by Sunday?"
  poole-pleased:
    "Yes," you say. He looks at you with something like hope, and then with something like shame.
  poole-stood-up-to:
    "No," you say. "Not while there is a man in them." He opens his mouth, and shuts it. "No," he says. "I suppose not."
  poole-grievance-one:
    "The pews were made in 1811, by one man, in one winter. They have burned number ten under a kettle."
  poole-grievance-two:
    "I went to your surgeon. He was holding a man's leg at the time. He said, 'Is it bleeding?' I said no. He said, 'Then it can wait.'"
  poole-grievance-three:
    "And the worst is that he was right. I have been out here ever since, being angry at furniture."
  poole-grievance-done:
    "There. I have said it. Thank you for hearing it."
  poole-flattered:
    You tell him the church is the handsomest in the county. He stands a little straighter. "It is kind of you to notice."
  poole-insulted:
    You tell him what you think of a man who guards furniture tonight. He goes white, and turns his face from you.
  poole-forgives:
    "We are all of us tired," says Reverend Poole, and lets it go.
  cloth-is-pooles:
    The altar cloth is Reverend Poole's to lend, and he has not lent it.
  dunn-is-laird:
    "Jesse Laird," he says. "It's a queer thing to hear it out loud."
  dunn-on-hand:
    "It's just a hand," he says, and shuts it tighter.
  dunn-on-secret:
    "I got no secret," he says, much too quickly.
  dunn-on-mother:
    "She's well," he says. "I guess she's well." He turns his face to the wall.
  dunn-on-mother-true:
    "Mine thinks I'm dead, and his thinks he's alive. You'll put it right in the book, won't you?"
  dunn-has-told:
    He has told you. There is no need to show him that again.
  dunn-unread:
    You hold out the folded sheet. You have not read it, so you do not know what to ask him. "Amos Dunn," he says. "It's mine. I'm Amos Dunn."
  dunn-hides-hand:
    You read him the line about the scythe. He keeps his left hand shut. "It healed," he says. You have not looked at the hand to know.
  dunn-breaks:
    You read him the line about the scythe, and you look at his hand, and he looks at it too. "I told it so many times," he says. "It never got any truer. My name's Jesse Laird. He was dead in the creek, and he had a coat, and I was so afraid of the prison. I never opened the letter. I could feel it there."
  palm-smooth:
    You ask to see it, and after a while he lets you. The left palm is hard from the plough and perfectly smooth. There is not a scar on it.
  letter-found:
    You work a finger through a broken seam. There is a letter between the wool and the lining.
  coat-empty:
    There is nothing else in the lining.
  letter-text:
    [pencil-hand:My dear Amos, the corn is in and your father says it is a fair stand. I think of your poor hand every time he takes down the scythe. Does the scar still pull across the palm, the left one, in the cold? Write to me. I am at the window. Your Mother.]
  rudd-greets:
    "Ellen!" says Rudd, to you. "You oughtn't to be aboard."
  rudd-raves:
    "Mind the hatch, Ellen," says Rudd, to nobody.
  rudd-ellen:
    "You've got thin, Ellen. Did you get my pay?" He pats the straw for you to sit down.
  rudd-ellen-now:
    "Did I call you Ellen? She's my sister," says Rudd. "She'd have done the same as you."
  rudd-sees-church:
    "It's a church," says Rudd, and looks along the rafters. "I'd have sworn it was moving."
  rudd-raves-amos:
    "Amos is down in the water with his face up. I spoke to him. Then he came in and lay down there with some other man's face on. You want to look out, on a ship, for that."
  rudd-knows-amos:
    "Amos Dunn was my messmate," says Rudd quietly. "I saw him dead in the creek. I don't know who that boy is."
  rudd-chokes:
    He takes a swallow, chokes on the splinters, and brings it all up on the blanket. "Oakum!" says Rudd. It wants straining.
  rudd-cools:
    He drinks it to the bottom, because Ellen says to. You sit with him. By and by the sweat comes, and the rafters stop moving, and he looks at you. "You're not Ellen," says Rudd.
  rudd-needs-none:
    Nobody needs it now.
  elam-asks:
    "My uncle's over the creek," says Elam Tate. "Sergeant Tate. I can near about see his fire. If somebody was to write it down, I'd have a message for him."
  elam-content:
    "He got it," says Elam. "He got it, didn't he." He has the twist in his hand still.
  elam-hears:
    You put the tobacco in his hand. He knows it by the smell, and finds the tooth mark with his thumb, and laughs without any breath. "That's him. That's Uncle Asa. He got it."
  nothing-to-write:
    There is no message to take down here.
  no-pencil:
    You have nothing to write with. Sister Agathe keeps a writing case.
  note-written:
    He says it slowly, and you write it down as he says it. When it is done he wants it shut up properly, like a real letter, so you fold it and seal it with a drop from the candle.
  note-text:
    [pencil-hand:Uncle Asa, it does not hurt so much. They have put me by a window. Tell Mama I was not by myself. Do not come over. Elam.]
  note-is-shut:
    It is sealed, and it is not to you.
  seal-broken:
    You ask his pardon, and break the wax. Now anybody can read it.
  fired-over:
    You take ten steps into the field. A musket goes off on the far side, and something hums over your head. You go back faster than you came. "Not without something white," says Private Lund.
  lund-on-flag:
    "There's manners to it," says Lund. "Something white, and held up high before you leave this pit. When he hollers at you, stand still and answer him. Then he'll let you come on."
  lund-on-letters:
    "Open," says Lund. "It has to be open, so he can see it's no spying. A sealed letter's as good as a pistol."
  who-comes:
    "Halt!" says a voice from the dark. "Who comes there?" You hear the hammer go back.
  far-sentry-fires:
    You take one more step and the plank in front of you jumps and splinters. "I said halt! Who comes there?"
  nobody-calls:
    Nobody has called to you.
  sentry-answered:
    You stand still, with the cloth up. "A nurse," you call out, "from the church, with a word for Sergeant Tate." It is quiet for some time. "Come on, then," says the voice. "Slow."
  tate-wont-touch:
    He looks at the wax and keeps his hands on the musket. "I can't take that shut," says Sergeant Tate. "You know I can't."
  tate-reads:
    He reads it by the fire, and then he reads it again. He folds it smaller than you would think paper would go. Then he takes a twist of tobacco out of his own mouth, near enough, and gives it to you. "He'll know it," says Sergeant Tate. "Go on back, ma'am. Nobody will shoot."
  tate-on-elam:
    "He's my sister's," says Sergeant Tate. "I told her I'd mind him."
  register-wrong:
    A line for every man. One of them says [register-hand:Dunn, Amos, Pvt. Thigh. Will recover.]
  register-right:
    Where it said one thing it says two: [register-hand:Laird, Jesse, of Virginia. Thigh. Will recover.] and under it, [register-hand:Dunn, Amos, Pvt. Dead in the creek. Mother to be told.]
  register-elsewhere:
    The register is in the linen room.
  register-no-reason:
    You know of nothing in it that is false.
  register-done:
    It is right as it stands.
  register-written:
    You rule a line through it, and write down who he is, and under that you write down who he was not. Somebody will have to tell Mrs Dunn. At least now somebody can.
  register-first:
    They are loading already. You stop on the step. The register still says that Amos Dunn will recover, and once the wagons go nobody will correct it.
  dawn-at-bethel:
    They load them as they come, a blue coat and a grey, two to a wagon. Hale asks to go with Maddox, who cannot hold a cup. Rudd calls you by your right name. Jesse Laird gives his own at the tailboard, too loudly, and goes red. Elam Tate stays, with the window and the twist of tobacco, and Sister Agathe stays with him. Reverend Poole takes one end of a stretcher and nobody remarks on it.{br}{br}When the lane is empty you go in to scrub the floor, and somebody has already begun.
  bark-cut:
    You take three long strips from the young wood.
  bark-in-cold:
    The bark lies in the cold water and does nothing.
  bark-in-dry:
    The bark lies in the dry kettle.
  no-water-here:
    There is no water here. The well is in the wagon yard.
  no-filling:
    There is no filling that.
  kettle-has-water:
    There is water in it already.
  kettle-filled:
    You let the bucket down and fill the kettle.
  no-stove-here:
    There is no stove here.
  no-boiling:
    There is no sense in boiling that.
  kettle-dry-boil:
    The kettle is dry.
  kettle-has-boiled:
    It has boiled long enough.
  only-water:
    You would have hot water, and Rudd needs more than that.
  kettle-boils:
    You set it on the stove, and it comes to the boil, and you let it go on until the water is as brown as a boot.
  no-pouring:
    You can't pour that.
  bark-gave-nothing:
    You tip a little out. It is as clear as it came from the well. The cold water has got nothing out of the bark.
  mug-is-full:
    You have a mug of it already.
  draught-poured:
    You pour off a mugful. It is full of splinters.
  no-lint:
    You have nothing to strain it through.
  no-straining:
    There is no straining that.
  is-strained:
    It is as clear as it will get.
  draught-strained:
    You strain it through the lint, twice, and it comes out clear and brown.
  cloth-not-held:
    You haven't got it in your hands.
  cloth-is-up:
    You have it up already.
  cloth-goes-up:
    You shake out the white cloth and hold it up over your head.
  no-accusing:
    There is nothing to accuse there.
  no-flattery:
    It would not help.
  no-insults:
    Nobody here has earned it.
  no-apology:
    You have nothing to be sorry for there.
  party-on-names:
    "We pencil the names," says one of them. "Rain takes them off," says the other. "We pencil them again," says the first.
