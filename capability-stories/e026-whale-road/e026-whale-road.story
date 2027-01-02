story
  title: The Whale Road
  id: e026-whale-road
  story-version: 0.1.0
  ifid: EA5FD0C1-FC25-41E6-A8B1-55A35274A48B
  states: seeking, sighted, ashore, westering, skerried, landed
  use scoring
    rank "Mouth to Feed" at 0
    rank "Steady Oar" at 10
    rank "Voice at the Stone" at 35
    rank "Pilot of the Skerries" at 60
    rank "Far-Seer" at 70
  score heard-at-the-stone worth 15
  score threaded-the-skerries worth 10
  use chapters
  on every turn while the Sea-Hind is at the Shingle Landing, once
    change the story to ashore
    change the crew to idle
    move Ragnfrid to the Shingle Landing
    move Asa to the Shingle Landing
    move Ketil to the Spring
    move Skorri to the Cliff Path
    move the crew to the Hearth Hollow
    move the wicker cage to the Shingle Landing
    phrase keel-on-stones
  on every turn while the Sea-Hind is at the Broad Beach, once
    change the story to landed
    change the crew to idle
    move Ragnfrid to the Broad Beach
    move Ketil to the Broad Beach
    move Asa to the River Mouth
    move the wicker cage to the River Mouth
    move Skorri to the Birch Wood
    move the crew to the Headland
    phrase keel-on-sand
  use expanses
  use sailing
  authors:
    The Sharpee Story Corpus
  description: A longship, a land nobody aboard has seen, and the youngest at the oars.
  prologue:
    There was a woman named Ragnfrid who heard an old man speak of a land in the west, and she did not forget it. In the spring she took a ship and seventeen people and went to look.

    You are the last of the seventeen and the youngest. On your dawn watch, while the others slept, you saw geese going west, high and in good order, as if they had somewhere to be.

    Nobody else was awake. You told Ketil. Ketil said that you had dreamed it.

define chapters
  open-sea - The First Part: The Open Sea
    Of the ship, and of what was seen from it.
    begins when the game starts
  limpet-isle - The Second Part: The Limpet Isle
    Of a small island, and of a council held there.
    begins when the player visits the Shingle Landing for the first time
  raven-water - The Third Part: The Raven Water
    Of three birds, and of the way between the rocks.
    begins when the story becomes westering
  the-land - The Fourth Part: The Land
    Of the land in the west, and of who had come there before.
    begins when the player visits the Broad Beach for the first time

## Listening is the same wherever you stand on the ship, on the isle and on the land.

define condition afloat: seeking or sighted or westering or skerried

define trait aboard-sounds
  on the player listening
    phrase deck-sounds when afloat
    phrase beached-sounds when not afloat

define trait isle-sounds
  on the player listening
    phrase isle-heard

## What cannot be reached, and what ought not to be given away.

define trait far-off
  on the player touching, taking
    refuse too-far

define trait needful
  on the player giving
    refuse keep-it

## The sea, and the ship on it.

create the Whale Road
  an expanse
  size: 40 by 12
  wind: from northeast

  Grey water, and the swell coming down it in long hills.

  landmarks
    the Shingle Landing: 32, 4
    the Gap Mouth: 13, 5
    the Tooth Channel: 10, 5
    the Kelp Street: 10, 2
    the Kettle: 8, 4
    the Seal Water: 6, 2
    the Broad Beach: 2, 3

create Sea-Hind aka ship, longship, sea hind
  a vehicle, singular of Sea-Hinds
  in the Whale Road at 38, 5
  movement: open
  drive: control
  aboard: the Stem, Your Bench, the Raven Hold, the Steerboard, the Awning
  boarded through: Your Bench
  stride: 3 units
  sight: 1
  seen from afar: a low hull and a striped sail

  Sixteen oars, one sail, and a stem carved like the neck of a deer.

  sailing
    0 to 30 degrees: 2 turns
    31 to 180 degrees: 1 turn
    calm: 2 turns

create the Deck
  a region
create the Stem aka bow, prow
  a room, aboard-sounds
  in the Deck
  east to Your Bench

  The planks narrow here and run up into the carved neck of the Sea-Hind. Nobody aboard sees further ahead than the one who stands here. Your Bench is aft, to the east.

  phrase detail while skerried:
    There are rocks on every side, and the water between them is worth a long look before you call anything.

  after the player entering
    phrase water-view

  passage to Your Bench
    grammar
      go aft
      aft

create Your Bench aka bench, benches
  a room, aboard-sounds
  in the Deck
  east to the Raven Hold
  out to the Shingle Landing
  out is blocked while the Sea-Hind is not at the Shingle Landing: cold-water

  passage to the Broad Beach
    grammar
      out
      go ashore
      ashore
    while the Sea-Hind is at the Broad Beach

  Eight benches a side, and yours is the third on the south side, worn smooth by somebody who is dead now. The Stem is forward, to the west. The Raven Hold is aft, to the east.

  passage to the Stem
    grammar
      go forward
      forward
      fore

  passage to the Raven Hold
    grammar
      go aft
      aft

create the Raven Hold aka hold
  a room, aboard-sounds
  in the Deck
  east to the Steerboard
  south to the Awning

  An open well in the middle of the ship, with sea chests, water casks and a wicker cage lashed down where the motion is least. The benches are forward, to the west, the steering place is aft, to the east, and the Awning is on the south side.

  passage to Your Bench
    grammar
      go forward
      forward
      fore

  passage to the Steerboard
    grammar
      go aft
      aft

create the Steerboard aka steering place, stern
  a room, aboard-sounds
  in the Deck

  The steering oar hangs over the north side on a strap of walrus hide, and its handle has been polished by one pair of hands. The whole ship lies in front of you. The Raven Hold is forward, to the west.

  passage to the Raven Hold
    grammar
      go forward
      forward
      fore

create the Awning
  a room, aboard-sounds
  in the Deck

  A tent of oiled wool stretched over a spar, with sleeping bags of skin laid two and two beneath it. It smells of sheep. The Raven Hold is out to the north.

## The parts of the ship.

create some timbers aka ship, longship, sea-hind, mast, sail, stem, neck, carved neck
  a thing, plural of timber, scenery
  in the Deck

  The Sea-Hind has sixteen oars, one striped sail and a neck carved like a deer's. She is made of oak and iron and pitch, and she creaks in all of them.

create some oars aka oar, my oar
  a thing, plural of oar, scenery
  in the Your Bench

  Sixteen of them. Yours has a dark patch where your hands go, and some of the dark is you.

create some sea chests aka chests, chest, casks, cask, water casks
  a thing, plural of sea chest, scenery
  in the Raven Hold

  Everything that seventeen people own, tied down with walrus rope. The casks are lower than you would like.

create a steering oar aka handle, strap
  a thing, singular, scenery
  in the Steerboard

  A single blade as long as a man, and a handle worn to the shape of Ragnfrid's hand. Nobody else touches it.

create some sleeping bags aka bag, bags, skins, tent, wool
  a thing, plural of sleeping bag, scenery
  in the Awning

  Two people to a bag, for the warmth. Yours is the one nearest the edge, because you came last.

## The isle.

create the Isle
  a region

create the Shingle Landing aka shingle, landing
  a room, isle-sounds
  in the Isle
  seen from afar: a small green hump of an island with a white collar of surf
  north to the Tide Pools
  south to the Hearth Hollow
  up to the Council Stone

  Grey stones slope down to the water, and they rattle when each wave goes out. The Sea-Hind lies with her keel on them, and her plank is out. There are rock pools to the north and a grassy hollow to the south, and a path goes up.

create the Tide Pools aka pools
  a room, isle-sounds
  in the Isle
  north to the Wrack Shelf

  Flat black rock, cut into basins that the sea fills twice a day. Limpets stand on it in rows, like small tents. The shingle is south, and to the north there is a shelf brown with weed.

create the Wrack Shelf aka shelf
  a room, isle-sounds
  in the Isle
  west to the Seal Cave

  The rock lies just under the tide line and everything on it is slippery. Two kinds of weed grow here, a thin red one and a fat brown one with bladders. The pools are south. A cave opens to the west.

create the Seal Cave aka cave
  a room, isle-sounds
  in the Isle

  It is a long, low cave that faces the open west, and it stinks of seal. The sea has thrown everything it did not want up to the back of it, above the reach of the tide. The way out is east.

create the Hearth Hollow aka hollow
  a room, isle-sounds
  in the Isle
  east to the Spring

  A dip in the turf, out of the wind. The crew have set a ring of stones here and carried up the pot from the ship. The shingle is north, and you can hear water running to the east.

create the Spring
  a room, isle-sounds
  in the Isle

  Sweet water comes out of the rock, no thicker than your wrist, and fills a basin of moss. The water casks stand beside it in a row. The hollow is west.

create the Council Stone aka stone, council
  a room, isle-sounds
  in the Isle
  up to the Cliff Path
  states: undecided, warned

  A flat grey stone stands in the grass, as high as a table, with room around it for a ship's crew. The shingle is down the slope. A path goes on up toward the cliff.

create the Cliff Path
  a room, isle-sounds
  in the Isle
  up to the Cliff Top

  The path goes up between burrows, and an indignant bird looks out of each one. It is a good place to twist an ankle. The council stone is below, and the top is above.

create the Cliff Top aka cliff
  a room, isle-sounds
  in the Isle

  From here you can see that the isle is very small. There is sea on every side of it, and the only way is down. To the west the light is different, a little greener, along one stretch of the horizon.

create a surf aka sea, water, waves
  a thing, singular of surfs, scenery
  in the Isle

  White water, going round and round a small island.

create some grey stones aka stones, pebbles, plank
  a thing, plural of grey stone, scenery
  in the Shingle Landing

  Grey, round and wet, and no two alike.

create some rock pools aka basins, basin, rock
  a thing, plural of rock pool, scenery
  in the Tide Pools

  Small cold rooms with the roof off. Things move about under the ledges.

create a grass aka turf, moss
  a thing, singular of grasses, scenery
  in the Isle

  Short and thick and very green. Nothing on the isle grows any taller than this.

create a trickle aka spring water, sweet water
  a thing, singular, scenery
  in the Spring

  You drink from your hands. After eleven days of cask water it tastes like being forgiven.

create a flat grey stone aka table
  a thing, singular, scenery
  in the Council Stone

  It has a hollow in the middle, where rain collects. A great many people have stood round it, at one time or another, and disagreed.

create a green light aka light, greener light
  a thing, singular, scenery
  in the Cliff Top

  Low down in the west, the bottom of the sky is faintly green, as if it were lying over grass. You think of the geese.

create some burrows aka burrow, indignant bird, puffin
  a thing, plural, scenery
  in the Cliff Path

  Each hole has a puffin in it, and each puffin has an opinion of you.

create an auk feather aka feather
  a thing, singular, needful
  in the Cliff Path

  A small black feather with a white edge.

create some seals aka seal
  a thing, plural of seal, scenery
  in the Seal Cave

  Six or seven seals lie on the lower ledge. They look at you with great wet eyes, and do not get up.

create some water casks aka casks, cask
  a thing, plural of cask, scenery
  in the Spring

  Four of them, and Ketil has filled three.

create a hammer stone aka hammer
  a thing, singular, needful
  in the Shingle Landing

  A round stone, heavy for its size, that sits in your hand as if it had been made for you.

create some limpets aka limpet
  a thing, plural of limpet, ingredient, needful
  in the Tide Pools
  states, reversible: clamped, loose

  Grey cones, each one in the groove that it has worn for itself. They sit a little proud of the rock until something touches them.

  on the player taking while the limpets is not loose
    refuse limpets-clamp

  on the player attacking while not the player has the hammer stone
    refuse need-a-hammer

  on the player attacking while the limpets is loose
    refuse limpets-already

  on the player attacking while the limpets is not loose
    change the limpets to loose
    move the limpets to the player
    phrase limpets-knocked

extend action attacking
  grammar
    knock off the target
    knock the target off
    knock the target

create a handful of dulse aka dulse, red weed, thin weed, handful
  a thing, singular of handfuls of dulse, ingredient, needful
  in the Wrack Shelf

  Thin red weed, like wet leather. It dries as hard as leather too, and then it keeps all winter.

create a hank of bladderwrack aka bladderwrack, wrack, brown weed, fat weed, hank
  a thing, singular of hanks of bladderwrack, ingredient, needful
  in the Wrack Shelf

  Fat brown weed with bladders that pop. It is slimy now, and it looks as if it would go on being slimy.

create an armful of driftwood aka driftwood, wood, sticks, armful
  a thing, singular of armfuls of driftwood, needful
  in the Seal Cave

  An armful of grey sticks, dry as bone, from above the tide.

create a green branch aka branch, twig
  a thing, singular of green branches, needful
  in the Seal Cave

  A branch as long as your arm, torn off at one end. The bark is still wet underneath, and there are buds on it, fat and green and just opening. It has not been in the sea for more than a few days. It has come in at the west side of the isle. Nothing taller than grass grows here.

  after the player taking, once
    phrase branch-found

create an ember pot aka ember, embers
  a thing, singular of ember pots, needful
  in the Hearth Hollow

  A clay pot packed with ash. Deep in the ash there is one red eye.

create a lump of tallow aka tallow, fat, suet, lump
  a thing, singular of lumps of tallow, ingredient, needful
  in the Hearth Hollow

  A hard white cake of mutton fat. It keeps the air out of whatever it is melted into.

create a hearth aka ring, fireplace, fire
  a container, singular, scenery, light-source, starts unlit
  in the Hearth Hollow
  states: cold, laid, burning

  A ring of stones, black on the inside.

  phrase detail while the hearth is cold:
    There is nothing in it to burn.
  phrase detail while the hearth is laid:
    Dry wood is stacked in it, ready for an ember.
  phrase detail while the hearth is burning:
    A small hot fire is burning in it.

  after the player inserting the armful of driftwood
    change the hearth to laid
    phrase hearth-laid

  after the player inserting the ember pot
    move the ember pot to the player
    phrase no-wood-yet when the hearth is cold
    phrase fire-catches when the hearth is laid
    change the hearth to lit when the hearth is laid
    change the hearth to burning when the hearth is laid

  on the player lighting while the hearth is burning
    refuse burning-already

  on the player lighting while the hearth is not laid
    refuse no-wood-yet

  on the player lighting while not the player has the ember pot
    refuse need-an-ember

  on the player lighting while the player has the ember pot
    change the hearth to burning
    phrase fire-catches

create a soapstone pot aka pot
  a container, singular, cookpot
  in the Hearth Hollow
  holds 5

  A round pot cut from one piece of soapstone, as heavy as a child.

  on the player taking
    refuse pot-too-heavy

create some hard cakes aka cakes, cake, food
  a thing, plural of hard cake
  states: wanted, made

  Flat dark cakes in a sealskin bag. They look like something you would mend a roof with.

  after the player giving
    move the hard cakes to the player
    phrase bag-comes-back

create a horn
  a thing, singular, blowable, needful
  in the Council Stone

  A long horn, bound with bronze. The last person to blow it has left it lying on the stone, where anybody could pick it up.

## Cooking.

define condition keeping-mix: the soapstone pot has the limpets and the soapstone pot has the handful of dulse and the soapstone pot has the lump of tallow and not the soapstone pot has the hank of bladderwrack
define condition supper-mix: the soapstone pot has the limpets and not the soapstone pot has the lump of tallow and not the soapstone pot has the hank of bladderwrack
define condition slime-mix: the soapstone pot has the hank of bladderwrack
define condition in-the-pot: it is an ingredient and it is in the soapstone pot

define action cooking
  grammar
    cook or boil or simmer the target
  the target must be reachable
  default responses
    no answer:
      phrase not-for-cooking

define trait ingredient
  on the player cooking
    refuse cook-in-the-pot

define trait cookpot
  cookpot states, reversible: clean, spoiled
  score made-the-cakes worth 10

  on the player cooking while it is spoiled and any in-the-pot
    refuse tip-it-first

  on the player cooking while the hearth is not burning
    refuse needs-a-fire

  on the player cooking while no in-the-pot
    refuse nothing-in-the-pot

  on the player cooking while any in-the-pot
    phrase cakes-made when keeping-mix
    award made-the-cakes when keeping-mix
    phrase slime-made when slime-mix
    phrase supper-made when supper-mix
    phrase half-made when not keeping-mix and not slime-mix and not supper-mix
    change it to spoiled when not keeping-mix
    change the hard cakes to made when keeping-mix
    move the hard cakes to the player when keeping-mix
    each in-the-pot
      move the match offstage when the hard cakes is made

  after the player emptying
    move the limpets to the Tide Pools
    change the limpets to clamped
    move the handful of dulse to the Wrack Shelf
    move the hank of bladderwrack to the Wrack Shelf
    move the lump of tallow to the Hearth Hollow
    change it to clean
    phrase pot-tipped

extend action emptying
  grammar
    tip out the target
    tip the target out

## The ravens, and the water that each of them is for.

define condition no-raven-water: not westering
define condition way-back-unknown: the sea is astern and Old Mother is caged
define condition sea-unsearched: the sea is empty and Hop is caged
define condition way-on-unknown: the sea is crossing and Glede is caged

define trait raven
  data
    moment: one of astern, empty, crossing
  raven states: caged, flown

  on the player taking
    refuse raven-pecks

  on the player loosing while it is flown
    refuse raven-gone

  on the player loosing while no-raven-water
    refuse asa-not-for-fun

  on the player loosing while Asa is unmet
    refuse asa-begin-again

  on the player loosing while the Sea-Hind is under way
    refuse raven-wait

  on the player loosing while its moment is not the sea's state
    refuse raven-comes-back

  on the player loosing while its moment is the sea's state
    change it to flown

remove from action dropping
  release the item
  let go of the item

define action loosing
  grammar
    loose or release or free the target
    let the target go
    let go of the target
  the target must be reachable
  default responses
    no answer:
      phrase not-to-loose

create a wicker cage aka cage
  a container, singular, scenery, transparent
  in the Raven Hold

  A cage of willow, as long as a bench, with a peg to hold the door. It has been mended in many places from the inside.

create Old Mother aka mother, ravens, raven
  a thing, singular of Old Mothers, raven with moment astern
  in the wicker cage
  score loosed-old-mother worth 5

  The largest of the three, and grey about the beak. She watches you with one eye and then checks with the other.

  after the player loosing
    award loosed-old-mother
    phrase old-mother-goes-back
    move Old Mother offstage

  phrase raven-comes-back:
    You open the cage, and Old Mother walks out along your arm, goes once round the mast and comes back to Asa's wrist. "She only ever goes to the last land that she stood on," says Asa. "She is no use to us when we cannot see where that was."

create Hop
  a thing, singular of Hops, raven with moment empty
  in the wicker cage
  score loosed-hop worth 5

  The smallest, with one crooked foot. She never stays in one place.

  after the player loosing
    award loosed-hop
    phrase hop-sees-nothing

  phrase raven-comes-back:
    Hop goes up the mast, looks round and comes straight down to Asa's wrist. "Hop is for looking when there is nothing to see," says Asa. "She goes high, and if there is no land she comes back and says so. It has to be empty sea, or she tells us nothing."

create Glede
  a thing, singular of Gledes, raven with moment crossing
  in the wicker cage
  score loosed-glede worth 5

  Long and thin and always hungry. She has eaten part of the cage.

  after the player loosing
    award loosed-glede
    phrase glede-goes-ahead
    move Glede offstage

  phrase raven-comes-back:
    Glede goes round the mast twice, sees Asa with a crust in her hand, and comes back to it. "Glede goes to the nearest dinner," says Asa, "and just now that is me. Keep her for the water where the swell crosses. Then the nearest dinner will be the land."

define action rowing
  grammar
    row
    row on
    row west
    pull

  on the player rowing while the player is not in Your Bench
    refuse row-from-the-bench

  on the player rowing while no-raven-water
    refuse not-rowing-now

  on the player rowing while the Sea-Hind is under way
    refuse rowing-already

  on the player rowing while way-back-unknown
    refuse ragnfrid-wants-the-way

  on the player rowing while sea-unsearched
    refuse ragnfrid-wants-a-look

  on the player rowing while way-on-unknown
    refuse ragnfrid-wants-a-guide

  on the player rowing while not way-on-unknown
    select on the sea's state
      when astern
        change the sea to empty
        send the Sea-Hind to 22, 5
        phrase rowing-to-empty
      when empty
        change the sea to crossing
        send the Sea-Hind to 16, 5
        phrase rowing-to-crossing
      when crossing
        change the sea to rocky
        change the story to skerried
        send the Sea-Hind to the Gap Mouth
        phrase rowing-to-skerries

define sequence putting to sea
  when the story becomes westering
    award heard-at-the-stone
    change the crew to rowing
    change the sea to astern
    move the wicker cage to the Raven Hold
    move Ragnfrid to the Steerboard
    move Asa to the Raven Hold
    move Skorri to the Stem
    move Ketil to Your Bench
    move the crew to Your Bench
    send the Sea-Hind to 28, 5
    phrase branch-convinces
    move the player to Your Bench

define conversation the-empty-sea for Ketil
  opens when the sea is empty and not home was discussed
  beat:
    phrase ketil-asks-you
    Ketil asks would-you-turn
  conclusion:
    phrase ketil-comforted when Ketil knows the homesickness
    phrase ketil-thoughtful when Ketil knows the stubbornness and not Ketil knows the homesickness
    phrase ketil-let-it-go when not Ketil knows the stubbornness and not Ketil knows the homesickness

define exchange would-you-turn for Ketil, passive
  answer "yes", "i would", "aye":
    make Ketil know the homesickness, told, certain
    phrase ketil-hears-yes
  answer "no", "i would not", "never":
    make Ketil know the stubbornness, told, certain
    phrase ketil-hears-no

## The skerries. Every water has one safe way through it, and shows it.

define trait skerry
  data
    safe-way: one of ahead, steerboard, larboard, back

define condition this-water: it is a skerry and the Sea-Hind is at it

define action calling while skerried
  grammar
    call the direction
    call out the direction
    shout the direction
    the direction
  directions
    ahead
    steerboard or starboard
    larboard or port
    back or astern

  on the player calling while the player is not in the Stem
    refuse call-from-the-stem

  on the player calling while the player is in the Stem
    each this-water
      raise scrapes by 1 when the direction is not the match's safe-way
      phrase keel-scrapes when the direction is not the match's safe-way
      phrase ragnfrid-bails when the direction is not the match's safe-way and scrapes is 3
      phrase good-call when the direction is the match's safe-way
    award threaded-the-skerries when the Sea-Hind is at the Seal Water and the direction is ahead
    select on the Sea-Hind's location
      when gap-mouth
        send the Sea-Hind to the Tooth Channel when the direction is ahead
      when tooth-channel
        send the Sea-Hind to the Kelp Street when the direction is steerboard
        send the Sea-Hind to the Gap Mouth when the direction is not steerboard
      when kelp-street
        send the Sea-Hind to the Kettle when the direction is larboard
        send the Sea-Hind to the Gap Mouth when the direction is not larboard
      when kettle
        send the Sea-Hind to the Seal Water when the direction is steerboard
        send the Sea-Hind to the Gap Mouth when the direction is not steerboard
      when seal-water
        send the Sea-Hind to the Broad Beach when the direction is ahead
        send the Sea-Hind to the Gap Mouth when the direction is not ahead
    phrase water-view

define counter scrapes

create the Gap Mouth
  a room, skerry with safe-way ahead
  seen from afar: a break in a line of rocks

  Open water before the first of the rocks.

create the Tooth Channel
  a room, skerry with safe-way steerboard
  seen from afar: one black rock like a tooth

  A narrow water with one black rock in it.

create the Kelp Street
  a room, skerry with safe-way larboard
  seen from afar: a long brown stain of kelp

  A long water full of kelp.

create the Kettle
  a room, skerry with safe-way steerboard
  seen from afar: water going round and round

  A round water that never lies still.

create the Seal Water
  a room, skerry with safe-way ahead
  seen from afar: a quiet pool behind the rocks

  Slack water, inside the last of the rocks.

define phrasebook at-the-gap while the Sea-Hind is at the Gap Mouth
  water-view:
    Rocks stand out of the sea from one side to the other, with white water round their feet. Dead ahead there is one gap. The water in the gap is dark, and on both sides of it the water is green.

define phrasebook at-the-tooth while the Sea-Hind is at the Tooth Channel
  water-view:
    A black rock like a tooth stands dead ahead with foam on it. To larboard the water is as green as a bottle. To steerboard it is dark.

define phrasebook at-the-kelp while the Sea-Hind is at the Kelp Street
  water-view:
    Kelp fills the water ahead and to steerboard, and all of it lies combed over in one direction, to larboard, like hair.

define phrasebook at-the-kettle while the Sea-Hind is at the Kettle
  water-view:
    The water here goes round and round, and it is green ahead and white to larboard. To steerboard five seals lie asleep on a ledge, with their chins on the water.

define phrasebook at-the-seal while the Sea-Hind is at the Seal Water
  water-view:
    The seals watch you come in. On both sides there are green shallows. Ahead the water is dark all the way to a long white beach.

define phrasebook on-the-open-sea while seeking or westering
  water-view:
    A long way off, the sea and the sky meet in a line. There is nothing on it that you would swear to.

define phrasebook at-rest
  water-view:
    The ship lies still.

## What Ragnfrid may be told, and when.

define condition hearth-unseen: not the rower has seen the hearthstones
define condition basket-home: the mended basket is on the drying rack or the mended basket is in the Warm Hearth
define condition basket-stolen: the player has the mended basket or not basket-home

## The council.

define condition council-met: the crew is gathered and Ragnfrid is in the Council Stone and the player is in the Council Stone
define condition ketil-stands: Ketil is merry and Ketil is in the Council Stone
define condition skorri-stands: Skorri feels trusts the rower and Skorri is in the Council Stone

define condition no-council: not council-met
define condition stood-by-nobody: not ketil-stands and not skorri-stands
define condition stood-by-skorri: skorri-stands and not ketil-stands
define condition stood-by-ketil: ketil-stands and not skorri-stands

define sound horn-call
  heard: The horn makes one long flat note that you can feel in your teeth.
  heard from afar: A horn is sounding, a long way off.

define action blowing
  grammar
    blow the target
    sound the target
  the target must be reachable
  default responses
    no answer:
      phrase cannot-blow

define trait blowable
  on the player blowing while the player is not in the Council Stone
    refuse blow-it-there

  on the player blowing while the crew is gathered
    refuse horn-already

  on the player blowing while the crew is not gathered
    change the crew to gathered
    play sound horn-call
    phrase people-come

## The land.

define trait shore-sounds
  on the player listening
    phrase shore-heard

create the Shore
  a region

create the Broad Beach aka beach
  a room, shore-sounds
  in the Shore
  seen from afar: a long white shore with a dark edge of trees behind it
  north to the River Mouth
  west to the Birch Wood
  south to the Headland
  in to Your Bench, one-way while the Sea-Hind is at the Broad Beach

  White sand runs away on both sides until it goes blue. The Sea-Hind lies with her neck over the tide line, as if she were cropping the weed. There are trees to the west, real ones, and a river comes out to the north. A headland closes the beach to the south.

create the River Mouth
  a room, shore-sounds
  in the Shore
  west to the Salmon Pool

  Brown sweet water spreads out over the sand and into the sea. The beach is south, and a path goes west along the bank. It is a well worn path.

create the Salmon Pool aka pool
  a room, shore-sounds
  in the Shore

  The river stands still here under the trees, and the salmon in it lie side by side like ships in a harbour. A row of stakes crosses the pool from bank to bank. The path back is east.

create the Birch Wood aka wood
  a room, shore-sounds
  in the Shore
  west to the Meadow

  Birches, thin and white, with the green just out on them. You put your hand on one. Nobody has done that for sixteen days. The beach is east, and it is lighter to the west, where the trees stop.

create the Meadow
  a room, shore-sounds
  in the Shore
  north to the Warm Hearth

  Grass to your waist, a stream, and a low hill to keep off the north wind. Anybody would build here. The wood is east, and a trodden way goes north round the hill.

create the Warm Hearth
  a room, shore-sounds
  in the Shore

  A half circle of ground under the hill, swept clean. Somebody lives here for part of the year, and has gone out for part of the day. There is a ring of hearthstones with a flat stone beside it, and a rack for drying fish. The trodden way goes south to the meadow.

create the Headland
  a room, shore-sounds
  in the Shore

  Bare rock and short grass, with the whole beach on one side of you and the sea that you crossed on the other. Nobody has built here, and nobody has lit a fire. There is room for a ship's tents. The beach is north.

create some shallows aka sea, water, waves, sand
  a thing, plural, scenery
  in the Shore

  Green water over white sand, and then only sand.

create a river aka stream, brown water, bank
  a thing, singular, scenery
  in the River Mouth

  It is brown and clear, like ale. You drink some of it. There is no salt in it at all.

create a path aka well worn path, footprints
  a thing, singular, scenery
  in the River Mouth

  It is one foot wide and a hand deep. Somebody's mother walked here, and hers before her.

create a tall grass aka meadow grass, hill, low hill
  a thing, singular, scenery
  in the Meadow

  It moves all together when the wind goes over it. You can hear Ragnfrid counting in it.

create some stakes aka weir, fish weir, stake
  a thing, plural of stake, scenery
  in the Salmon Pool

  Each stake was cut to a point with a few clean strokes, and driven in straight. Woven willow closes the gaps. A river does not do that.

create some salmon
  a thing, plural of salmon, scenery
  in the Salmon Pool

  Long grey backs, all facing upstream. The old man at the winter fire did not lie about them.

create some birches aka birch, trees, tree, buds
  a thing, plural of birch, scenery
  in the Birch Wood

  Fat green buds, just opening. You have carried one of these branches in your arms.

create a cut stump aka stump
  a thing, singular, scenery
  in the Birch Wood

  It was cut last year, or the year before, by somebody who wanted one straight pole and took only one.

create some hearthstones aka hearthstone, ashes, ash, warm stones
  a thing, plural, scenery
  in the Warm Hearth
  states: found, told

  A ring of stones, set close by someone with patience, and raked ash inside it.

  on the player touching
    phrase stones-are-warm

create a flat stone
  a supporter, singular, scenery
  in the Warm Hearth
  holds 3

  A flat stone, at the height where you would put something down to have it near you.

  after the player putting the whalebone comb
    win guests-of-the-land

create a drying rack aka rack
  a supporter, singular, scenery
  in the Warm Hearth
  holds 4

  Peeled poles tied with root, and tied well. Split fish hang on it in rows. They have been turned this morning.

create some split fish aka fish
  a thing, plural of split fish, scenery
  in the Warm Hearth

  Salmon, opened like books.

  on the player taking
    refuse not-your-fish

create a mended basket aka basket
  a thing, singular, needful
  on the drying rack

  A basket of split root. One side has been broken and mended, and the mending is finer than the basket.

  after the player taking
    phrase basket-taken

create a whalebone comb aka comb
  a thing, singular, needful

  A comb as long as your hand, with two deer cut into the back of it. Ragnfrid has worn it every day that you have known her.

  after the player dropping
    win guests-of-the-land when the player is in the Warm Hearth

## What is at the edge of the sea.

define action pointing
  grammar
    point at or to the target
    point out the target
    point the target out
  the target must be visible
  default responses
    no answer:
      phrase nothing-to-point-at

define trait cloudbank
  cloudbank states: looming, parted

  on the player pointing while it is parted
    refuse bank-gone

  on the player pointing while it is not parted
    change it to parted
    change Ketil to sunk
    phrase bank-parts

  on the player examining
    phrase bank-gone when it is parted or not seeking

define trait landfall
  score called-the-land worth 10

  on the player pointing while the birds is not read
    refuse how-do-you-know

  on the player pointing while the second swell is not felt
    refuse how-do-you-know

  on the player pointing while the second swell is felt
    change the story to sighted
    change Ketil to steady
    award called-the-land
    send the Sea-Hind to the Shingle Landing
    phrase the-oar-goes-over

create a sea aka water, waves, horizon
  a thing, singular, scenery
  in the Deck
  states: open, astern, empty, crossing, rocky

  Grey water in long hills, one behind another.

  after the player examining
    phrase water-view

  phrase detail while the sea is astern:
    The isle lies behind you, small and green. Ahead there is thin cloud from edge to edge, and the sun is somewhere inside it.
  phrase detail while the sea is empty:
    There is nothing on it anywhere. You turn all the way round to be sure.
  phrase detail while the sea is crossing:
    The big swell comes from behind, and across it runs another, short and quick, from somewhere ahead.
  phrase detail while the sea is open:
    Three grey banks have been lying along the western edge since first light: a tall one, a white one and a low one.

create a tall bank aka tall cloud, headland
  a thing, singular, scenery, cloudbank, far-off
  in the Deck

  It stands up like a headland, with a flat top and a steep side. It looks more like land than anything else out there.

create a white bank aka white cloud, snow
  a thing, singular, scenery, cloudbank, far-off
  in the Deck

  It shines like snow on a mountain.

create a low bank aka smear, smudge, low cloud
  a thing, singular, scenery, landfall, far-off
  in the Deck

  A low brown smear, no thicker than a finger, and easy to miss.

  on the player examining
    phrase bank-gone when not seeking

create some birds aka auks, auk, puffins
  a thing, plural of bird, scenery, far-off
  in the Deck
  states: passing, read

  Black and white birds go by, low and fast.

  on the player examining
    change the birds to read when the rower knows the bird sign
    phrase birds-now when not seeking
    phrase birds-read when seeking and the rower knows the bird sign
    phrase birds-unread when seeking and not the rower knows the bird sign

create a second swell aka swell, beat, planks, hull
  a thing, singular of swells, scenery
  in the Raven Hold
  states: faint, felt

  You cannot see the swell from in here. You can only feel what it does to the planks.

  on the player touching
    change the second swell to felt when the rower knows the swell sign
    phrase swell-later when not seeking
    phrase swell-felt when seeking and the rower knows the swell sign
    phrase swell-unread when seeking and not the rower knows the swell sign

## The people of the ship.

create the rower aka me, myself
  a person
  playable
  starts in Your Bench
  mood calm

  You are thirteen winters old, or fourteen. Nobody wrote it down. Your hands have only just stopped bleeding.

create Ragnfrid aka chieftain, steerswoman
  a person
  pronouns she
  in the Steerboard
  states, reversible: open, hard
  score told-of-the-hosts worth 10
  mood calm
  never breaks a promise
  never steals
  answers honestly
  protects Ketil

  A long grey braid, a grey cloak, and one hand always on the steering oar. She looks at people as she looks at weather.

  influence steadiness, passive, room
    makes mood calm
    phrase ragnfrid-steadies on witnessed

  goal answer-the-horn, high
    active when the crew is gathered
    move to the Council Stone

  on the player showing the green branch while Ragnfrid is hard
    refuse ragnfrid-is-hard

  on the player showing the green branch while no-council
    refuse ragnfrid-wants-council

  on the player showing the green branch while stood-by-nobody
    refuse nobody-stands

  on the player showing the green branch while stood-by-skorri
    refuse only-skorri-stands

  on the player showing the green branch while stood-by-ketil
    refuse only-ketil-stands

  on the player showing the green branch while the hard cakes is wanted
    refuse no-food-no-road

  on the player showing the green branch while the hard cakes is not wanted
    change the story to westering
    phrase you-hold-it-up

  goal walk-the-meadow, medium
    active when the story is landed
    move to the Meadow
    act ragnfrid-paces

  goal see-the-hearth, high
    active when the hearthstones is told
    move to the Warm Hearth
    act ragnfrid-warms-hand

  on the player saying sorry
    phrase ragnfrid-pardons when Ragnfrid is hard
    phrase ragnfrid-nothing-to-pardon when Ragnfrid is open
    change Ragnfrid to open

create Ketil aka neighbour
  a person
  pronouns he
  in the Your Bench
  states, reversible: low, sunk, steady, merry
  mood sad

  He has the oar beside yours. He is a big man with a soft voice, and he left two daughters at home.

  phrase detail while Ketil is low:
    He keeps looking back over the stern, toward the east.
  phrase detail while Ketil is sunk:
    He will not look at you.
  phrase detail while Ketil is steady:
    He nods to you when he sees you looking.
  phrase detail while Ketil is merry:
    He is humming.

  goal answer-the-horn, high
    active when the crew is gathered
    move to the Council Stone

  on the player giving the hard cakes while Ketil is merry
    refuse ketil-full

  on the player giving the hard cakes while Ketil is not merry
    change Ketil to merry
    phrase ketil-eats

create Skorri aka hunter
  a person
  pronouns he
  in the Stem
  mood suspicious
  feels dislikes the rower
  knows the bird sign, witnessed, certain
  knows the swell sign, witnessed, certain

  A narrow man wrapped in sealskin, watching the sea as if it owed him something.

  on every turn while the story is ashore, once
    change feeling toward the rower to neutral

  goal answer-the-horn, high
    active when the crew is gathered
    move to the Council Stone

  on the player showing the green branch
    change feeling toward the rower to trusts
    phrase skorri-sees-branch

create Asa aka raven keeper
  a person
  pronouns she
  in the Raven Hold
  states: unmet, greeted
  mood content

  A broad woman with peck marks on both hands. There is a black feather in her hair, and it is probably not there on purpose.

  goal feed-the-ladies, medium
    active when the story is ashore
    move to the Tide Pools
    act asa-hunts-crabs
    acquire the crab
    act asa-has-crab
    move to the Shingle Landing
    act asa-feeds-ladies

  goal answer-the-horn, high
    active when the crew is gathered
    move to the Council Stone

create a crab aka crabs, scraps
  a thing, singular
  in the Tide Pools

  A small green crab, very angry.

create the crew aka rowers, others, men, women
  a person, plural of rower
  in the Your Bench
  states, reversible: rowing, idle, gathered
  mood calm

  A dozen people who have been wet for a long time.

  goal answer-the-horn, medium
    active when the crew is gathered
    move to the Council Stone

  on the player talking
    phrase crew-talk

  on every turn while the crew is here and one chance in 4
    phrase crew-mutters

define phrase crew-mutters, cycling
  Somebody starts the rowing song and gives it up.
or
  "Wet again," says somebody, to nobody.
or
  Two of the rowers are arguing in low voices about whose bread that was.
or
  A woman laughs, and then everybody is quiet again.
or
  Somebody says that the old man at the winter fire was drunk. Somebody else says that he was always drunk, and usually right.

## What they say.

define topics for Ragnfrid
  about "land", "west", "old man" while Ragnfrid is hard:
    refuse ragnfrid-is-hard
  about "land", "west", "old man" while Ragnfrid is not hard:
    phrase ragnfrid-on-land
  about "geese", "my sign", "going on", "going west" while Ragnfrid is hard:
    refuse ragnfrid-is-hard
  about "geese", "my sign", "going on", "going west" while no-council and the crew is gathered:
    refuse ragnfrid-wait-for-council
  about "geese", "my sign", "going on", "going west" while no-council:
    refuse ragnfrid-on-geese
  about "geese", "my sign", "going on", "going west" while stood-by-nobody:
    refuse nobody-stands
  about "geese", "my sign", "going on", "going west" while stood-by-skorri:
    refuse only-skorri-stands
  about "geese", "my sign", "going on", "going west" while stood-by-ketil:
    refuse only-ketil-stands
  about "geese", "my sign", "going on", "going west" while the hard cakes is wanted:
    refuse no-food-no-road
  about "geese", "my sign", "going on", "going west" while the hard cakes is not wanted:
    phrase ragnfrid-asks-for-proof
    Ragnfrid asks the-proof
  about "clouds", "bank", "banks", "low bank", "tall bank", "white bank" while Ragnfrid is hard:
    refuse ragnfrid-is-hard
  about "clouds", "bank", "banks", "low bank", "tall bank", "white bank" while Ragnfrid is not hard:
    phrase ragnfrid-says-point
  about "home", "turning back" while Ragnfrid is hard:
    refuse ragnfrid-is-hard
  about "home", "turning back" while Ragnfrid is not hard:
    phrase ragnfrid-on-home
  about "hearth", "warm hearth", "people", "hosts", "fire", "hearthstones", "basket" while hearth-unseen:
    refuse ragnfrid-what-hearth
  about "hearth", "warm hearth", "people", "hosts", "fire", "hearthstones", "basket" while basket-stolen:
    refuse ragnfrid-put-it-back
  about "hearth", "warm hearth", "people", "hosts", "fire", "hearthstones", "basket" while the hearthstones is told:
    refuse ragnfrid-go-and-leave-it
  about "hearth", "warm hearth", "people", "hosts", "fire", "hearthstones", "basket" while the hearthstones is not told:
    change the hearthstones to told
    award told-of-the-hosts
    move the whalebone comb to the player
    phrase ragnfrid-gives-comb
  about "food", "rules", "her rules", "council" while Ragnfrid is hard:
    refuse ragnfrid-is-hard
  about "food", "rules", "her rules", "council" while Ragnfrid is not hard:
    phrase ragnfrid-rules

define exchange the-proof for Ragnfrid, blocking
  answer the green branch:
    phrase you-hold-it-up
    change the story to westering
  answer "trust me", "i am sure", "i know", "i am never wrong":
    phrase boast-fails
  answer "please", "i beg you", "i am begging":
    phrase plea-fails
  answer "coward", "you are afraid", "are you afraid", "you are a coward":
    change Ragnfrid to hard
    phrase shame-fails
  answer "home", "go home", "turn back", "we should go home":
    lose the-way-home when the Council Stone is warned
    phrase home-warning when the Council Stone is undecided
    change the Council Stone to warned

define greetings for Ragnfrid
  first time:
    phrase ragnfrid-hello
  on return:
    phrase ragnfrid-again

define topics for Ketil
  about "geese", "my sign", "dream":
    phrase ketil-on-geese when before raven-water
    phrase ketil-on-geese-now when not before raven-water
  about "clouds", "banks", "land":
    phrase ketil-on-clouds
  about "skorri":
    phrase ketil-on-skorri
  about "ragnfrid":
    phrase ketil-on-ragnfrid
  about "home", "his daughters", "turning home", "my answer" while during the-land and Ketil knows the homesickness:
    refuse ketil-on-the-beach-yes
  about "home", "his daughters", "turning home", "my answer" while during the-land and Ketil knows the stubbornness:
    refuse ketil-on-the-beach-no
  about "home", "his daughters", "turning home", "my answer" while during the-land:
    refuse ketil-on-the-beach
  about "home", "his daughters", "turning home", "my answer" while not during the-land:
    phrase ketil-asks-you
    Ketil asks would-you-turn

define greetings for Ketil
  first time:
    phrase ketil-hello
  on return:
    phrase ketil-again

define manner for Ketil
  when Ketil is low:
    beat "He says it to his oar."
    beat "He sighs through his nose."
  when Ketil is sunk:
    voice flat
    beat "He does not turn his head."
  when Ketil is merry:
    beat "He knocks his shoulder against yours."
    beat "He grins, and he has a tooth missing that you never noticed."

define topics for Skorri
  about "land", "cloud", "clouds", "signs", "banks":
    phrase skorri-land-short when Skorri feels dislikes the rower
    phrase skorri-land-long when not Skorri feels dislikes the rower
  about "birds", "auks":
    phrase skorri-birds
    make the rower know the bird sign, told, certain
  about "swell", "waves", "second swell":
    phrase skorri-swell
    make the rower know the swell sign, told, certain
  about "geese", "my sign":
    phrase skorri-geese
  about "skerries", "rocks", "verse", "rowing verse", "strokes", "calling":
    phrase skorri-verse

define greetings for Skorri
  first time:
    phrase skorri-hello
  on return:
    phrase skorri-again

define manner for Skorri
  when Skorri feels dislikes the rower:
    beat "He does not take his eyes off the water."
    beat "He spits over the side."
  when Skorri feels trusts the rower:
    beat "He makes room for you beside him."

define topics for Asa
  about "ravens", "birds" while Asa is unmet:
    refuse asa-begin-again
  about "ravens", "birds" while Asa is not unmet:
    phrase asa-on-ravens
  about "home", "land":
    phrase asa-on-land
  about "old mother" while Asa is unmet:
    refuse asa-begin-again
  about "old mother" while Asa is not unmet:
    phrase asa-on-old-mother
  about "hop" while Asa is unmet:
    refuse asa-begin-again
  about "hop" while Asa is not unmet:
    phrase asa-on-hop
  about "glede" while Asa is unmet:
    refuse asa-begin-again
  about "glede" while Asa is not unmet:
    phrase asa-on-glede

define greetings for Asa
  first time:
    change Asa to greeted
    phrase asa-hello
  on return:
    phrase asa-again

define phrases en-US
  keel-on-sand:
    The keel runs up on sand with a sound like a long breath. Nobody cheers. Ragnfrid lets go of the steering oar and looks at her hand, as if she had forgotten that it opened. "Well," she says. "Somebody go ashore." They are all looking at you.
  shore-heard:
    Small waves, and wind in leaves. You had forgotten leaves.
  stones-are-warm:
    You hold your palm over the stones, and then lay it on them. They are warm. Somebody ate here this morning.
  not-your-fish:
    Somebody caught that, and split it, and hung it up. It was not you.
  basket-taken:
    It weighs almost nothing. You feel as if somebody were standing behind you.
  ragnfrid-wants-council:
    Ragnfrid looks at the branch, and then round at the crew. "Do not show it to me," she says quietly. "Show it to them. Blow the horn at the council stone, and do it properly."
  you-hold-it-up:
    You hold up the branch. You do not say anything.
  ragnfrid-paces:
    Ragnfrid walks along one side of a house that is not there yet, counting her steps.
  ragnfrid-warms-hand:
    Ragnfrid stoops and holds her hand over the hearthstones for a long time. Then she takes a step back from them.
  ragnfrid-what-hearth:
    "What people?" says Ragnfrid. "I have seen nobody. If you find somebody, come and tell me before you do anything else."
  ragnfrid-put-it-back:
    "Whose basket is that?" says Ragnfrid. You tell her. "Then I will hear about the rest when it is back where you found it," she says. "Go."
  ragnfrid-go-and-leave-it:
    "Leave the comb where they will find it," says Ragnfrid. "On the flat stone, not in the ash."
  ragnfrid-gives-comb:
    You tell her about the stones, and that they were warm. Ragnfrid looks round at the grass and the stream and the low hill, for as long as it takes to give something up.{br}
    "Then it is their meadow," she says, "and we are guests in it. We will put up the tents on the headland, where nobody has lit a fire." She pulls the comb out of her braid and puts it in your hand. "A guest brings something. Leave this at their hearth. You found it, so it is yours to do."
  guests-of-the-land:
    You set the comb down where a hand would find it, and go away without looking behind you.{br}
    That night the ship's tents stand on the headland, and Ragnfrid counts everybody twice. In the morning you go back alone. The comb is gone from the stone. In its place, on a square of birch bark, there is a salmon, cooked, and still warm.{br}
    It is said that Ragnfrid's people stayed that summer, and other summers, and that they always asked first. The one who saw the geese is remembered too.
  raven-pecks:
    She looks at your finger as if it had been brought to her on a plate. You take it away.
  raven-gone:
    She has done her part.
  asa-not-for-fun:
    Nobody lets the ladies out for fun. They are for the empty water, when there is nothing else to ask, and Asa can hear that peg move from the other end of the ship.
  raven-wait:
    "Let the ship lie still first," says Asa. "They will not fly from a moving perch."
  raven-comes-back:
    She goes round the mast and comes back.
  not-to-loose:
    That is not something that you can let go.
  old-mother-goes-back:
    Asa pulls the peg. Old Mother walks along your arm, looks at the cloud with contempt, and goes. She does not circle. She goes back over the stern, low and straight, until she is a dot over the isle.{br}
    "There," says Asa. "That is the way behind us. So the other way is on." Ragnfrid has already put the oar over.
  hop-sees-nothing:
    Hop goes up in a spiral until you lose her against the cloud. Everybody has stopped rowing. You count to two hundred. Then something drops out of the sky and lands on Asa's head.{br}
    "No land," says Asa, "on any side, from up there. So there is no reason to turn. We go on until the water changes."
  glede-goes-ahead:
    Glede goes up, tips her head, and smells something. She does not look at Asa's crust. She goes away over the stem in a dead straight line, a little north of west, and nobody breathes until she is out of sight. She does not come back.{br}
    "Dinner," says Asa, and wipes her eyes. "Follow her."
  row-from-the-bench:
    Your oar is at your bench.
  not-rowing-now:
    This is not the time for it. When the ship is ready to go on, you will hear about it.
  rowing-already:
    You bend and pull with the others. She is moving.
  ragnfrid-wants-the-way:
    You take hold of your oar, but nobody else does. "Which way?" says Ragnfrid. "The sun is in a sack. I will not row until somebody shows me where that isle is, so that I can put it behind me." In the hold, a raven croaks.
  ragnfrid-wants-a-look:
    "Rest," says Ragnfrid. "We could be rowing past it. I want somebody to look from higher up than I can climb." In the hold, a raven croaks.
  ragnfrid-wants-a-guide:
    "It is close," says Ragnfrid. "Feel her shake. But close on which side? I want something to follow." In the hold, a raven is throwing itself at the bars.
  rowing-to-empty:
    You pull. The isle goes down behind you, first the shingle, and then the green, and then the birds. After that there is nothing at all.
  rowing-to-crossing:
    You pull all that day and all that night. Toward morning the ship begins to shake under you, as if two people had hold of her. A second swell is crossing the first.
  rowing-to-skerries:
    You pull, and the whole ship pulls, along the line that Glede drew. At noon somebody shouts. There are rocks ahead, a great many of them, with white water in between.{br}
    "I cannot see past the stem," calls Ragnfrid. "You, with the eyes. Go forward and call me the strokes. Ahead, steerboard, larboard or back. Look at the water before you open your mouth."
  ketil-asks-you:
    "Tell me something," says Ketil. "If you could turn round now, and nobody would ever say a word about it, would you?"
  ketil-hears-yes:
    "Good," says Ketil. "I thought that it was only me."
  ketil-hears-no:
    Ketil pulls three strokes without a word. "No," he says. "I see that."
  ketil-comforted:
    "It is easier to go on," says Ketil, "with somebody else who does not want to."
  ketil-thoughtful:
    "I was like you," says Ketil. "I will try to remember what it was like."
  ketil-let-it-go:
    "Never mind," says Ketil. "It was only something to say."
  ketil-on-the-beach:
    "I looked behind me the whole way," says Ketil, "and now there is a beach in front of me. I am going to bring my girls here."
  ketil-on-the-beach-yes:
    "We both wanted to go home," says Ketil, "and look at us. I am going to bring my girls here."
  ketil-on-the-beach-no:
    "You said that you would not turn round," says Ketil. "I was angry with you for a whole day. Now I am going to bring my girls here."
  asa-on-old-mother:
    "Old Mother goes to the last land that she stood on," says Asa. "Always. So you loose her while that land is just behind us, and she shows you the way back. Then you know the way on."
  asa-on-hop:
    "Hop goes up higher than anybody, and she is afraid of the sea," says Asa. "You loose her on empty water, with nothing in sight. If she sees land she goes. If she does not, she comes back to me."
  asa-on-glede:
    "Glede thinks with her stomach," says Asa. "She goes to the nearest land there is, for the crabs. You loose her last, when the swell crosses and we are near, and you go where she goes."
  skorri-verse:
    "There is a rowing verse," says Skorri. He says it to the water, in a flat voice.{br}
    "Dark is deep, and green is shoal. White is where the last one died. Kelp lies down the way to go. Seals sleep on the quiet side."{br}
    "Call what the water tells you," he says. "Do not call what you would like."
  good-call:
    You call it as loud as you can. The oars answer all together, and the Sea-Hind goes where you said.
  keel-scrapes:
    You call it, and the oars answer, and there is a long groan under your feet as the keel finds something. "Back!" shouts Ragnfrid. "Back water!" When it is quiet again, the ship is lying outside the rocks, off the gap where you came in.
  ragnfrid-bails:
    Water is coming in between two planks. Ragnfrid sets six people to bail, and comes forward herself to stand beside you. "Do not guess," she says. "Look at the water, say to yourself what it is telling you, and then call. Dark is deep. Skorri has a verse about it. Ask him." She goes back to her oar.
  isle-heard:
    The surf goes round and round the isle and never gets anywhere. Under it there are the birds, a great many of them, all complaining.
  keel-on-stones:
    The keel grinds on stones, and the Sea-Hind stops moving for the first time in eleven days. People go over the side laughing, and fall over, because the ground does not lift. The plank goes out from the middle of the ship, beside your bench.
  cold-water:
    There is nothing out there but the Whale Road, and it is cold.
  beached-sounds:
    It is strange how quiet a ship is when she is lying on the land. She ticks as she dries.
  swell-later:
    You lay your hand on the planks out of habit. They tell you nothing that you do not know already.
  crew-talk:
    They stop talking when you come near, and one of them moves over to let you sit down. You are too young to be told what they were saying, and too useful to be sent away.
  too-far:
    It is a long way off, on the other side of a great deal of cold water.
  keep-it:
    You hold it out, and then you keep it. You are going to want that yourself.
  bag-comes-back:
    One cake goes, and the bag comes back to you.
  call-from-the-stem:
    You cannot see the water from here. The strokes have to be called from the stem.
  bank-gone:
    There is no bank there now. There is only sky.
  birds-now:
    The birds go by with their fish. You know what they are saying now, and you will never not know it again.
  limpets-clamp:
    You put your fingers round one. It feels you, and clamps down, and becomes part of the rock. You could pull until the tide came in.
  need-a-hammer:
    You slap at one with your hand, and hurt your hand. It wants one quick blow from something hard, before it knows that you are there.
  limpets-already:
    You have knocked off all that you need.
  limpets-knocked:
    One quick knock, sideways, and the limpet is in your palm looking surprised. You go along the row before the news can spread, and gather up a capful.
  branch-found:
    You turn it over twice before you understand it. There are no trees on this isle. There are no trees behind you for eleven days.
  hearth-laid:
    You build the sticks up crosswise, as Ketil showed you.
  no-wood-yet:
    There is nothing in the ring to burn. It wants dry wood.
  need-an-ember:
    You have nothing to light it with.
  fire-catches:
    You tip the ember in under the sticks and blow. It thinks about it, and then the whole pile catches at once. You keep back a coal for the pot of ash.
  burning-already:
    It is burning well.
  pot-too-heavy:
    It took two people to bring it up from the ship. It can stay where it is, beside the fire.
  not-for-cooking:
    Nobody would eat that.
  cook-in-the-pot:
    It wants to go into the pot first, and then you can cook the pot.
  tip-it-first:
    Nobody could cook in that until it has been tipped out.
  needs-a-fire:
    There is no fire under it.
  nothing-in-the-pot:
    There is nothing in it to cook.
  cakes-made:
    You stir until your arm aches. The limpets give up being leather, the dulse melts, and the tallow binds them. You spread it on the hot stones and it dries into flat dark cakes as hard as shingle. You bite one. It will still be here when all of you are dead. The crew fill a sealskin bag with them, and hand it to you to carry.
  slime-made:
    The bladders burst one after another, and what comes out of them turns the whole pot to slime. It climbs up the spoon. Even the ravens would not have it. It will have to be tipped out.
  supper-made:
    It makes a good hot stew, and the crew finish it standing up. "And tomorrow?" says somebody, scraping the pot. There is no fat in it to keep the air out, and by tomorrow it would stink. The pot wants tipping out.
  half-made:
    It bubbles, and it smells, but it is not a meal and it is not going to turn into one. Something is missing. It will have to be tipped out.
  pot-tipped:
    You tip it out on the grass and scour the pot with sand. There is more where all of that came from.
  cannot-blow:
    You blow on it. Nothing happens.
  blow-it-there:
    You put it to your mouth and think better of it. A horn calls people to where it is blown, and the place for that is the council stone.
  horn-already:
    You have called them once. They heard you.
  people-come:
    Down on the shingle, heads turn. It is done now. They will all come up here to see who wants them, and it will turn out to be you.
  ragnfrid-pardons:
    "I spoke badly," you say. Ragnfrid looks at you until you want to be somewhere else. "You did," she says. "Now you have spoken well. Go on."
  ragnfrid-nothing-to-pardon:
    "For what?" says Ragnfrid.
  ragnfrid-is-hard:
    Ragnfrid looks over your head. "I do not hear anybody," she says. She will not hear you until you have said that you are sorry.
  ragnfrid-wait-for-council:
    "Not here," says Ragnfrid. "The horn has blown. Say it at the stone, where they can all hear you."
  nobody-stands:
    You step up to the stone and begin. "Who stands with you?" says Ragnfrid. You look round. Nobody moves. "Two," she says, and holds up two fingers, not unkindly. "Then I will hear you. Sit down."
  only-skorri-stands:
    You step up to the stone, and Skorri comes and stands at your shoulder, scowling at everybody. "One," says Ragnfrid. "It must be two." You look at Ketil. Ketil looks at the ground, like a man with nothing warm inside him.
  only-ketil-stands:
    You step up to the stone, and Ketil comes and stands beside you like a wall. "One," says Ragnfrid. "It must be two." You look at Skorri. "Show me something," says Skorri. "Then I will stand."
  no-food-no-road:
    Ketil and Skorri stand beside you, and Ragnfrid holds up her hand before you can speak. "Before I hear it. How much food is in the ship?" Nobody answers. "Nobody goes further than their food. Fill the hold with something that will keep, and then ask me."
  ragnfrid-asks-for-proof:
    Ketil stands on one side of you and Skorri on the other. The crew go quiet. "Two," says Ragnfrid. "Then I hear you. They want to go home, and you want to go west. I will not go on words. What have you got to show me?"
  boast-fails:
    "I am sure you are," says Ragnfrid. "I have known a great many sure people. Most of them are at the bottom of the sea." Somebody laughs. You could still show her something, if you raised it again.
  plea-fails:
    "Do not beg," says Ragnfrid. "It makes it look as if you had nothing better." You have something better. You could raise it again, and show it to her.
  shame-fails:
    It is very quiet. Ragnfrid's face shuts like a door. "I will not be called that in front of my own people," she says, "by somebody whose hands I bandaged." You wish that you had not said it. You had better say that you are sorry.
  home-warning:
    There is a stir among the crew, and some of them look hopeful. "You are the one who wanted to go west," says Ragnfrid. "If you say it too, there is nobody left who does not. Raise it again and tell me to go home, and I will turn the ship. Think first."
  branch-convinces:
    Ragnfrid takes it. She runs her thumb under the bark, and her thumb comes away wet. She opens a bud with her nail, and it is green all the way in. She looks to see which way the cave faces, and then she looks west for a long time.{br}
    "This was on a tree last week," she says to everybody. "Who still wants to go home?"
  the-way-home:
    "Then we go home," says Ragnfrid. She does not say it angrily.{br}
    You row east for eleven days. Nobody blames you, and Ketil sees his daughters. Every spring for the rest of your life, geese go over your house in the dark, going west, and you lie and listen to them.
  ketil-eats:
    Ketil turns the cake over, knocks on it with his knuckles and bites. He chews for some time. "It is still warm," he says, in a changed voice. "It is horrible. My girls would eat the whole bag." He wipes his eyes with the back of his hand and begins to hum. "Go and stand up in front of them," he says. "I will stand with you."
  ketil-full:
    "I am still chewing the last one," says Ketil.
  skorri-sees-branch:
    Skorri takes the branch, smells it, bites the bark, and gives it back to you with both hands, as people give things to a grown person. "Birch," he says. "Four days in the water. Five." He looks at you for some time. "I heard your geese," he says. "I should have told them. If you stand up at the stone, I will stand there too."
  asa-hunts-crabs:
    Asa is on her knees at a pool with her sleeve rolled up, talking to something under a ledge.
  asa-has-crab:
    Asa sits back on her heels with a crab in her fist. "There," she says to it. "The ladies are going to be so pleased to see you."
  asa-feeds-ladies:
    Asa cracks a crab on a stone and shares it out through the bars of the cage, in three exactly equal parts.
  deck-sounds:
    The oars knock in their holes, the water runs along the hull, and in the hold a raven is saying one word over and over.
  bank-parts:
    You put out your arm and shout. Every head turns. While they look, the bank leans over, comes apart in the middle and is only weather. Somebody laughs, and then most of them do. Ketil looks at his feet.
  how-do-you-know:
    "That one," you say. Ragnfrid's voice comes the whole length of the ship. "How do you know?" You open your mouth, and find that you do not know. You only like the look of it. "Come back when you can tell me what the birds say, and what the swell says," she calls. "Skorri can read both."
  the-oar-goes-over:
    "That one!" you shout. "The low one. The birds are carrying fish to it, and the swell comes back from it."{br}
    It is quiet for as long as it takes a wave to pass. Then Skorri says, "The child is right," as if the words had been pulled out with tongs. Ragnfrid leans on the steering oar and the Sea-Hind comes round.
  nothing-to-point-at:
    You point. Nobody can see why.
  birds-read:
    You look at the beaks, as Skorri told you to. These are auks, and they have small fish laid crosswise in their bills. A bird that is only feeding swallows what it catches. These are taking it home. Every one of them is flying toward the low bank.
  birds-unread:
    Birds go by, low and fast, a few at a time. They mean something to somebody. Skorri watches them all day.
  swell-felt:
    You lay your hand flat on the planks and shut your eyes, as Skorri told you to. The big swell lifts the ship from the northeast, slow as breathing. Under it there is another one, small and quick, coming the wrong way. It comes from the side where the low bank lies.
  swell-unread:
    You put your hand on the planks. They lift and fall, lift and fall. If there is a word in it, nobody has taught it to you. Skorri might know.
  ragnfrid-steadies:
    Nobody hurries when Ragnfrid is near. Even the noise seems to be done more quietly.
  ragnfrid-hello:
    "The third bench on the south side," says Ragnfrid. "You keep good time. What is it?"
  ragnfrid-again:
    "Yes?" says Ragnfrid.
  ragnfrid-on-land:
    "An old man told me about it at a winter fire," says Ragnfrid. "Low hills, a white beach, and a river full of salmon. He was blown there once, and did not dare to land. He was sorry about it all his life. I listened to him being sorry, and I thought that I would rather drown."
  ragnfrid-on-geese:
    "I did not see them," says Ragnfrid. "You did. I cannot steer by what somebody else saw. Bring me something that I can put my hand on."
  ragnfrid-says-point:
    "Do not tell me about it," says Ragnfrid. "When you are sure, point, so that I can steer by your arm."
  ragnfrid-on-home:
    "Home is where it was," says Ragnfrid.
  ragnfrid-rules:
    "There are three," says Ragnfrid. "Nobody goes further than their food. Nobody speaks at a council without two to stand beside them. And nobody takes from a hearth that somebody else has lit. I did not make them. I have only seen what happens without them."
  ketil-hello:
    "You were talking in your sleep again," says Ketil. "Geese, geese."
  ketil-again:
    "Well?" says Ketil.
  ketil-on-geese:
    "You were cold and it was dark," says Ketil. "I have seen my own mother walk on the sea, at that hour. She was not there either."
  ketil-on-geese-now:
    "I will say it once," says Ketil. "There were geese."
  ketil-on-clouds:
    "On the third day I called a cloud land," says Ketil. "They still bring it up. Ask Skorri, if he will talk to you. He is always right, and nobody can stand it."
  ketil-on-skorri:
    "He is not angry with you," says Ketil. "That is only his face."
  ketil-on-ragnfrid:
    "She would sail off the edge to be sure that it was there," says Ketil. "But she counts us every night. I have heard her do it."
  skorri-hello:
    "You are standing in my view," says Skorri.
  skorri-again:
    "You again," says Skorri.
  skorri-land-short:
    "Look at the birds," says Skorri. "Feel the swell." He seems to think that this is an answer. You could ask him about the one or the other.
  skorri-land-long:
    "People look at the shape," says Skorri. "Shape is nothing. A cloud can have any shape it likes. Ask what the birds want, and ask where the swell has been. They cannot lie to you."
  skorri-birds:
    "Look at the beak," says Skorri. "If an auk has a fish in its beak and does not swallow it, there is a chick somewhere. A chick needs a rock to sit on. So look where the bird is going."
  skorri-swell:
    "The big swell comes from the northeast, and it has come a long way," says Skorri. "When it hits land some of it comes back, small and quick. You will not see that. Go down in the hold and put your hand on the planks."
  skorri-geese:
    "I heard them," says Skorri. "Before light. Going west." He looks at you for the first time. "Nobody asked me."
  asa-hello:
    "Good day to you," says Asa, very pleased. "And good day from the ladies." She means the ravens.
  asa-again:
    "Good day, good day," says Asa.
  asa-begin-again:
    "No good day?" says Asa. "No how are you, Asa, how are the ladies? Go back and begin again."
  asa-on-ravens:
    "Old Mother, Hop and Glede," says Asa. "I had them out of the nest. They are for finding land with, when there is no land to see. It is not a thing to do for fun."
  asa-on-land:
    "I want a stone house with a hole in the roof for the ladies to come and go," says Asa. "I do not mind where it is."

before the game starts
  change the player to the rower
