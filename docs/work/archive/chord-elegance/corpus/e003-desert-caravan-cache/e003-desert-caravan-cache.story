story
  title: The Well of Nine Camels
  id: e003-desert-caravan-cache
  story-version: 0.1.0
  ifid: 3E1C7A52-90B4-4D6F-A1C8-5F2E7B9D0A33
  states: camped, seeking, watered
  use scoring
    rank "clerk who counts" at 0
    rank "clerk who listens" at 20
    rank "clerk of the salt road" at 50
  use expanses
  score won-over worth 10
  authors:
    Claude
  description: A dead merchant's salt, a song that is a map, and water for three days.
  prologue:
    The well was dry. That was four days out of Taghaza, on the road to Walata.

    Three winters ago a merchant died on this road, and before he died he put nine camels' worth of salt in the ground beside a well of his own. Nobody has found it. This morning the factor, who owns the goods, agreed to look, for as long as the water lasts. You are the junior clerk. You counted the water. It is three days, if nobody walks the wrong way.

  on every turn while caravan-walks and Tariq is not here
    move Tariq here
    move Zaynab here
    move Yusuf here
    move the factor here
    move the grey camel here
    move the tall camel here
    move the black camel here
    phrase caravan-comes-up
  end on

  on every turn while seeking
    lower measures by 1
    lose water-gone when measures is at most 0
  end on

  on every turn while seeking
    raise thirst by 1
    phrase thirst-dry when thirst is 14
    phrase thirst-bad when thirst is 24
    phrase thirst-worst when thirst is 32
    kill the player thirst-kills when thirst is at least 40
  end on

  on every turn while seeking
    raise the sun's hour by 1
  end on

  on every turn while the sun's hour is at least 5
    set the sun's hour to 0
    change the ration to owed
    select on the sun's state
      when rising
        change the sun to climbing
        phrase watch-morning
      when climbing
        change the sun to overhead
        phrase watch-noon
      when overhead
        change the sun to sinking
        phrase watch-evening
      when sinking
        change the sun to hidden
        phrase watch-night
      when hidden
        change the sun to rising
        phrase watch-dawn
    end select
  end on

  on every turn while the player is in the Camel Ground
    set the grey camel's burden to 0
    raise the grey camel's burden by 5 when the waterskins is in the grey camel
    raise the grey camel's burden by 5 when the sleeping tent is in the grey camel
    raise the grey camel's burden by 5 when the bales of cloth is in the grey camel
    raise the grey camel's burden by 4 when the grain sacks is in the grey camel
    raise the grey camel's burden by 2 when the digging tools is in the grey camel
    raise the grey camel's burden by 2 when the date baskets is in the grey camel
    set the tall camel's burden to 0
    raise the tall camel's burden by 5 when the waterskins is in the tall camel
    raise the tall camel's burden by 5 when the sleeping tent is in the tall camel
    raise the tall camel's burden by 5 when the bales of cloth is in the tall camel
    raise the tall camel's burden by 4 when the grain sacks is in the tall camel
    raise the tall camel's burden by 2 when the digging tools is in the tall camel
    raise the tall camel's burden by 2 when the date baskets is in the tall camel
    set the black camel's burden to 0
    raise the black camel's burden by 5 when the waterskins is in the black camel
    raise the black camel's burden by 5 when the sleeping tent is in the black camel
    raise the black camel's burden by 5 when the bales of cloth is in the black camel
    raise the black camel's burden by 4 when the grain sacks is in the black camel
    raise the black camel's burden by 2 when the digging tools is in the black camel
    raise the black camel's burden by 2 when the date baskets is in the black camel
    phrase grey-bellows when the grey camel's burden is more than 4
    phrase tall-bellows when the tall camel's burden is more than 7
    phrase black-bellows when the black camel's burden is more than 7
  end on

## Water is counted in measures; everybody drinks from the same skins.

define counter measures starts 90 between 0 and 90

define counter thirst between 0 and 60

define condition caravan-walks: seeking and the player is in the Desert
define condition overburdened: the grey camel's burden is more than 4 or the tall camel's burden is more than 7 or the black camel's burden is more than 7
define condition water-loaded: the waterskins is in the grey camel or the waterskins is in the tall camel or the waterskins is in the black camel
define condition grain-loaded: the grain sacks is in the grey camel or the grain sacks is in the tall camel or the grain sacks is in the black camel
define condition tools-loaded: the digging tools is in the grey camel or the digging tools is in the tall camel or the digging tools is in the black camel
define condition provisioned: water-loaded and grain-loaded and tools-loaded
define condition ready-to-march: provisioned and not overburdened
define condition bales-left: the bales of cloth is in the Factor's Awning or the bales of cloth is in the Camel Ground
define condition water-half-gone: measures is at most 45
define condition water-nearly-gone: measures is at most 18

define phrase night-sky while the sun is hidden
  The dark is thick with stars, and only the one in the north keeps still
end phrase

define browser classes
  verse
end classes

define sound the-singing
  heard: Yusuf beats the time on the saddle-board with two fingers.
end sound

define sound water-below
  heard: Far down, a drop falls into standing water, and then another.
end sound

## A wrong way costs the whole caravan half a day.

define trait pack-camel
  on the player watering
    the player must have the wooden bowl: no-cup-to-give
    the wooden bowl must be full: cup-is-empty
    change the wooden bowl to empty
    change Zaynab to warmed
    raise the factor's patience by 10
    phrase camel-drinks
  end on
end trait

define trait proud
  on the player thanking
    phrase factor-nothing-to-thank when not bales-left
    phrase factor-past-thanks when bales-left and the factor is dug-in
    phrase factor-already-with-you when bales-left and the factor is persuaded
    phrase factor-is-thanked when factor-can-be-thanked
    award won-over when factor-can-be-thanked
    change the factor to persuaded when factor-can-be-thanked
  end on

  on the player shaming
    phrase factor-shamed when not the factor is persuaded
    phrase factor-shamed-late when the factor is persuaded
    change the factor to dug-in when not the factor is persuaded
  end on
end trait

define condition factor-can-be-thanked: bales-left and (the factor is biding or the factor is grumbling)

define action watering
  grammar
    water the animal
    give water to the animal
    give bowl to the animal
  the animal must be reachable
  otherwise refuse cannot-water

define action thanking
  grammar
    thank the target
    thank the target for cloth
  the target must be reachable
  otherwise refuse thanks-taken

define action shaming
  grammar
    shame or mock or threaten or insult the target
  the target must be reachable
  otherwise refuse no-cause-to-shame

define action counting
  grammar
    count the target
  the target must be reachable
  otherwise refuse nothing-to-count

define trait tallied
  on the player counting
    award counted
    win salt-counted
  end on

  score counted worth 5
end trait

extend action putting
  grammar
    load the item on or onto the supporter

extend action entering
  grammar
    mount or ride the portal

## The camp

create the Desert
  a region

create the Dry Well
  a room
  in the Desert
  north to the Lookout Ridge
  east to the Factor's Awning
  west to the Water Line
  south to the Camel Ground
  southeast to the Song Fire

  The camp lies round a ring of stones with nothing in it but sand. The water line is to the west, the factor's awning to the east, the camels to the south, and a small fire burns southeast. A path climbs north to a ridge.

create the ring of stones aka coping, grooves, rim
  a thing, singular of rings of stones, scenery
  in the Dry Well

  Rope has cut grooves as deep as your thumb in the coping. The last of the grooves is full of dust.

create the ridge path aka path, ridge
  a thing, singular of ridge paths, scenery
  in the Dry Well

  Goats made it. It goes up north, among black rocks.

create the digging tools aka spade, shovel, tools
  a thing, plural
  in the Dry Well

  A broad spade, two baskets and a coil of rope, tied in one bundle. The tag you wrote says two weights.

create the sleeping tent
  a thing, singular
  in the Dry Well

  Goat hair, rolled and roped. The tag says five weights.

create the Lookout Ridge
  a room
  in the Desert

  A spine of black rock above the camp. From here the plain runs level to every side, and there is no mark on it that you could give a name to.

create the plain below aka horizon, level plain
  a thing, singular, scenery
  in the Lookout Ridge

  Gravel, and the shake of the heat over it.

create the Factor's Awning
  a room
  in the Desert

  A square of striped cloth on four poles, with a carpet under it. The factor's account board leans on one pole.

create the striped awning aka awning, carpet, poles
  a thing, singular, scenery
  in the Factor's Awning

  Red and white, and beaten clean every morning by somebody who is not the factor.

create the account board aka accounts, board
  a thing, singular, scenery
  in the Factor's Awning

  Every line on it is in your own hand. The last one reads: water, ninety measures.

create the bales of cloth aka bales, cloth
  a thing, plural of bale of cloth
  in the Factor's Awning

  Dyed cotton from the north, very fine, for the market at Walata. The tag says five weights.

create the Water Line
  a room
  in the Desert

  Goatskins hang in the shade of a low wall, each one sweating a little. A line has been scratched in the ground in front of them.

create the low wall aka wall, shade
  a thing, singular, scenery
  in the Water Line

  Loose stones, piled so that the sun never finds the skins.

create the scratched line aka line
  a thing, singular, scenery
  in the Water Line

  Nobody has stepped over it.

create the waterskins aka water, skins, goatskins
  a thing, plural
  in the Water Line

  Goatskins, tarred at the seams. The tag says five weights, and tomorrow it will be wrong.

  on the player drinking
    refuse zaynab-pours
  end on

create the Song Fire
  a room
  in the Desert

  Three thorn twigs make the whole of the fire. A saddle has been set down beside it for a seat.

create the thorn fire aka fire, twigs, twig, saddle, seat
  a thing, singular, scenery
  in the Song Fire

  It gives more smell than heat.

create the date baskets aka dates, baskets
  a thing, plural
  in the Song Fire

  Pressed dates in palm leaf. The tag says two weights.

create the Camel Ground
  a room
  in the Desert
  south to the Gravel Plain, one-way
  south is blocked while overburdened: camel-will-not-rise
  south is blocked while not provisioned: not-without-the-needful

  Three pack camels kneel here in a row with their saddles on. The camp is north. South, the road goes out, and once the caravan is on it nobody will come back this way.

create the road south aka road
  a thing, singular of roads south, scenery
  in the Camel Ground

  A paler streak in the gravel, and then not even that.

create the grain sacks aka grain, sacks, millet, millets
  a thing, plural
  in the Camel Ground

  Millet, for people and camels both. The tag says four weights.

create the grey camel aka old camel, grey
  a supporter, singular, scenery, pack-camel
  in the Camel Ground
  counter burden

  An old female with a bald knee. She can rise under four weights.

create the tall camel
  a supporter, singular, scenery, pack-camel
  in the Camel Ground
  counter burden

  A long-legged male in his best years. He can rise under seven weights.

create the black camel
  a supporter, singular, scenery, pack-camel
  in the Camel Ground
  counter burden

  A dark, broad male with a torn ear. He can rise under seven weights.

## The sun goes round once in twenty-five turns.

create the sun aka sky, shadow of the sun
  a thing, singular, scenery
  in the Desert
  states, reversible: rising, climbing, overhead, sinking, hidden
  counter hour

  on the player examining
    select on the sun's state
      when rising
        phrase sun-rising
      when climbing
        phrase sun-climbing
      when overhead
        phrase sun-overhead
      when sinking
        phrase sun-sinking
      when hidden
        phrase sun-hidden
    end select
  end on

create the ration
  a thing, singular
  states, reversible: owed, poured

  One bowl in each watch.

## The people

create Tariq aka guide
  a person, proper
  pronouns he
  in the Lookout Ridge
  states, reversible: guessing, holding
  mood nervous
  counter hold

  A narrow man of forty in a blue veil. He looks at the horizon as if it owed him a word.

  on every turn while Tariq is holding
    lower Tariq's hold by 1
    phrase tariq-forgets when Tariq's hold is 0
    change Tariq to guessing when Tariq's hold is 0
  end on

define manner for Tariq
  when Tariq is guessing:
    beat "Tariq rubs at his eyes with the end of his veil."
    beat "He turns half round, and back again."
end manner

define phrase way-east
  "Morning in your face. That is east. There is nothing to argue about."
end phrase

define phrase way-south
  "The still star is north. Put it at your back and you go south, down onto the white. Ride the camel until a shore stops you. Then go into the evening, west, and there is a tree."
end phrase

define phrase way-river
  "The river with no water is there, west. Then it is north, and north, and north, until the camel kneels."
end phrase

define phrase way-plain
  "The way is the way we are going. Ask me where it forks."
end phrase

define greetings for Tariq
  first time: phrase tariq-hello
  on return: phrase tariq-nods
end greetings

define topics for Tariq
  about "the first verse", "the second verse", "the third verse", "the fourth verse", "the verse", "the song":
    phrase tariq-no-verse when Yusuf is resting
    phrase tariq-takes-verse when not Yusuf is resting
    set Tariq's hold to 12 when Yusuf is sung
    change Tariq to holding when Yusuf is sung
  about "the way", "the road", "the route", "directions":
    phrase tariq-silenced when the factor is grumbling
    phrase tariq-guesses when not the factor is grumbling and Tariq is guessing
    phrase way-east when not the factor is grumbling and Tariq is holding and the player is in the Gravel Plain
    phrase way-south when not the factor is grumbling and Tariq is holding and not the player is in the Gravel Plain and the player is in the Two Sisters
    phrase way-river when not the factor is grumbling and Tariq is holding and not the player is in the Gravel Plain and not the player is in the Two Sisters and the player is in the Old Woman Tree
    phrase way-plain when not the factor is grumbling and Tariq is holding and not the player is in the Gravel Plain and not the player is in the Two Sisters and not the player is in the Old Woman Tree
  about "the well", "the merchant":
    phrase tariq-on-the-well
  about "his memory", "being a boy", "the boy":
    phrase tariq-on-memory
end topics

create Zaynab aka water keeper, keeper
  a person, proper
  pronouns she
  in the Water Line
  states: even-handed, warmed
  mood calm
  never lies
  never breaks a promise

  A broad woman with a wooden bowl at her belt. She counts under her breath and does not stop to talk.

  on the player asking_for the waterskins
    refuse when the wooden bowl is full: zaynab-finish-that
    refuse when the ration is poured: zaynab-no-second
    change the ration to poured
    change the wooden bowl to full
    move the wooden bowl to the player
    lower measures by 1
    phrase zaynab-pours-one
  end on

  after hearing factor-complains
    change the factor to grumbling
  end after

define greetings for Zaynab
  first time: phrase zaynab-hello
  on return: phrase zaynab-waits
end greetings

define topics for Zaynab
  about "water", "the measures":
    phrase zaynab-level-calm with left = measures when not water-half-gone
    phrase zaynab-level-short with left = measures when water-half-gone and not water-nearly-gone
    phrase zaynab-level-grim with left = measures when water-half-gone and water-nearly-gone
  about "the ration", "the bowl", "a second bowl":
    phrase zaynab-rule
  about "the factor":
    phrase zaynab-on-factor when Zaynab is even-handed
    phrase zaynab-on-factor-warm when Zaynab is warmed
end topics

create the wooden bowl aka bowl, cup
  a thing, singular, drinkable
  servings 99
  states, reversible: empty, full

  A bowl of tamarisk wood, dark with use. It holds what one person may have in one watch.

  on the player drinking
    the wooden bowl must be full: cup-is-empty
    change the wooden bowl to empty
    set thirst to 0
    phrase bowl-drunk
  end on

create Old Yusuf aka yusuf, singer
  a person, proper
  pronouns he
  in the Song Fire
  states: resting, sung
  mood content

  He is very old and quite blind, and he sits as straight as a tent pole.

define conversation the-road-song for Old Yusuf
  about "the song", "the road song", "the well"
  beat:
    phrase verse-one
    play sound the-singing
    change Yusuf to sung
  beat:
    phrase the-refrain
  beat, when the player has seen the Two Sisters:
    phrase verse-two
  beat, when the player has seen the Two Sisters:
    phrase verse-three
  beat, when the player has seen the Old Woman Tree:
    phrase verse-four
  on parting:
    phrase song-parts
  on resuming:
    phrase song-resumes
  conclusion:
    phrase song-done
end conversation

define greetings for Old Yusuf
  first time: phrase yusuf-hello
  on return: phrase yusuf-listens
end greetings

define topics for Old Yusuf
  about "the first verse", "the beginning":
    phrase verse-one
    change Yusuf to sung
  about "the refrain", "the rings", "the box":
    phrase the-refrain
  about "the second verse":
    phrase verse-two when the player has seen the Two Sisters
    phrase not-that-verse-yet when not the player has seen the Two Sisters
  about "the third verse":
    phrase verse-three when the player has seen the Two Sisters
    phrase not-that-verse-yet when not the player has seen the Two Sisters
  about "the fourth verse", "the last verse":
    phrase verse-four when the player has seen the Old Woman Tree
    phrase not-that-verse-yet when not the player has seen the Old Woman Tree
  about "the merchant":
    phrase yusuf-on-merchant
end topics

create the factor
  a person, proud
  pronouns he
  in the Factor's Awning
  states: biding, grumbling, dug-in, persuaded
  mood suspicious
  counter patience starts 16

  A heavy man in a good robe that he will not let the dust near. He owns everything here except the people.

  goal turn-us-back, high
    active when water-half-gone and the factor is biding
    seek Zaynab
    say factor-complains to Zaynab
  end goal

  on every turn while seeking and (the factor is grumbling or the factor is dug-in)
    lower the factor's patience by 1
    phrase factor-looks-north when the factor's patience is 6
    lose turned-back when the factor's patience is at most 0
  end on

define greetings for the factor
  first time: phrase factor-hello
  on return: phrase factor-waits
end greetings

define topics for the factor
  about "the cloth", "the bales": phrase factor-on-cloth
  about "the salt", "the merchant": phrase factor-on-salt
  about "turning back", "the water":
    phrase factor-on-turning when not the factor is persuaded
    phrase factor-on-going-on when the factor is persuaded
end topics

## The road

create the Gravel Plain
  a room
  in the Desert
  east to the Two Sisters
  west to the Stone Sea
  south to the Stone Sea, one-way
  north is blocked: camp-is-struck

  Black gravel lies flat to the edge of the world. You could walk east, or south, or west, and nothing here says which. {night-sky}

  after the player entering, once
    change the story to seeking
    award loaded
  end after

  score loaded worth 10

create the black gravel aka gravel, stones
  a thing, plural of black gravel, scenery
  in the Gravel Plain and the Stone Sea

  Every stone has been polished by the wind on the same side.

create the Stone Sea
  a room
  in the Desert
  north to the Stone Sea, one-way
  west to the Stone Sea, one-way
  south to the Stone Sea, one-way

  Grey stones, and more grey stones. Only the caravan's own tracks, going back east, are any different from the rest.

  after the player entering
    lower measures by 8
    phrase half-a-day-lost
  end after

create the Two Sisters
  a room
  in the Desert
  seen from afar: two dark stones leaning together
  east to the Red Dune
  south is blocked: pan-not-on-foot

  Two standing stones lean their heads together on the flat. The ground falls away south to something white. East of here a red dune cuts off the view.

  after the player entering, once
    phrase sisters-reached
  end after

create the two stones aka stones, sisters
  a thing, plural, scenery
  in the Two Sisters

  Each is twice your height. Travellers have rubbed them smooth at the shoulder, passing between.

create the Red Dune
  a room
  in the Desert
  up to the Dune Crest

  Sand the colour of brick, too soft for a loaded camel. The way back is west. You could climb up to the crest.

  after the player entering
    lower measures by 8
    phrase half-a-day-lost
  end after

create the red sand aka dune, sand
  a thing, singular, scenery
  in the Red Dune and the Dune Crest

  It runs away from under your feet as you look at it.

create the Dune Crest
  a room

  You can see a long way from here. To the southwest a white pan shines, and on the far shore of it stands one bent tree.

create the far tree aka tree, pan, shore
  a thing, singular, scenery
  in the Dune Crest

  One tree, a day off. There is no other.

create the White Pan
  an expanse
  size: 8 by 4
  north is blocked: pan-north-shore
  south is blocked: pan-south-shore
  west is blocked: pan-west-shore
  east is blocked: pan-east-shore

  Salt crust, white and flat, too bright to look at for long. The loaded camels cannot come this way: the caravan has gone round by the shore, and you are alone on it.

  landmarks
    the Two Sisters: 5, 3
    the Old Woman Tree: 1, 0
    the Soft Crust: 7, 0
  end landmarks

create the riding camel aka white camel, empty saddle
  a vehicle, singular
  in the White Pan at 5, 3
  movement: open
  carries: on
  drive: player
  commands: compass, coordinates
  pace: 1 turn
  stride: 1 unit
  sight: 3
  seen from afar: a white camel with an empty saddle

  The factor's own white riding camel, sent ahead with a boy at dawn. You can mount it, steer it by the compass, and dismount.

extend action exiting
  grammar
    dismount
    get off the vehicle

create the Soft Crust
  a room
  in the Desert
  seen from afar: a grey stain on the white

  The crust is grey here and breaks like the skin on milk. The riding camel stands to the hocks in it and will not go on east.

  after the player entering
    lower measures by 8
    phrase half-a-day-lost
  end after

create the grey mud aka mud, crust
  a thing, singular, scenery
  in the Soft Crust

  Under the salt it is wet, and it is brine.

create the Old Woman Tree
  a room
  in the Desert
  seen from afar: one bent tree on the shore
  north to the Bitter Well
  west to the River Mouth

  An acacia leans over like an old woman with a load of sticks. There are stones round an old well just north, and to the west the banks of a dry river open. {night-sky}

  score crossed worth 10

  after the player entering, once
    award crossed
    phrase tree-reached
  end after

create the bent acacia aka acacia, tree, thorns
  a thing, singular, scenery
  in the Old Woman Tree

  It has thorns as long as a finger, and seven leaves.

create the Bitter Well
  a room
  in the Desert
  down to the Bitter Shaft

  This well was bad before it was dry: a white rime lies on the stones. Footholds go down inside it.

create the white rime aka rime, footholds
  a thing, singular, scenery
  in the Bitter Well

  You taste it. You wish you had not.

create the Bitter Shaft
  a room

  A round space no wider than your two arms. The light comes from a long way up.

create the merchant's saddlebag aka bag, saddlebag
  a container, singular, openable, starts closed
  in the Bitter Shaft

  Red leather gone hard as wood. A dead man's bag, thrown down where only a careful person would look.

create the compass box aka brass box, box, compass
  a supporter, singular, openable, starts closed
  in the merchant's saddlebag
  score opened worth 10

  A brass box as big as a loaf. Three rings turn on its lid, one inside another, and each has four words cut on it: morning, noon, evening, star.

  on the player opening
    the outer ring must be morning: rings-click
    the middle ring must be star: rings-click
    the inner ring must be evening: rings-click
    award opened
    move the paper slip to the player
    phrase box-opens
  end on

create the outer ring
  a thing, singular, scenery, settable
  in the compass box
  states, reversible: noon, morning, evening, star

  The widest of the three.

create the middle ring
  a thing, singular, scenery, settable
  in the compass box
  states, reversible: noon, morning, evening, star

  The ring between the other two.

create the inner ring
  a thing, singular, scenery, settable
  in the compass box
  states, reversible: noon, morning, evening, star

  The smallest, no bigger than a coin.

create the paper slip aka slip, paper
  a thing, singular, readable with text "Of the nine, the tallest. When the sun stands, dig where it points."

  A strip of paper in a merchant's quick hand.

create the River Mouth
  a room
  in the Desert
  north to the River Bend

  Banks of dried mud stand up on both sides of a road of clean sand. The river has not run in your lifetime. It leads north. {night-sky}

create the mud banks aka banks, river, bed
  a thing, plural, scenery
  in the River Mouth and the River Bend

  Shells no bigger than a grain of millet are set in the mud.

create the River Bend
  a room
  in the Desert
  north to the Gorge
  east to the Blind Canyon

  The bed divides round a shoulder of rock. North it goes on narrow between cliffs. East it is wide and easy.

create the Blind Canyon
  a room
  in the Desert

  Wide, easy, and shut at the end by a wall of yellow rock. There is no way but back, west.

  after the player entering
    lower measures by 8
    phrase half-a-day-lost
  end after

create the yellow wall aka wall, rock
  a thing, singular, scenery
  in the Blind Canyon

  Others have scratched their names here, and then, you suppose, turned round.

create the Gorge
  a room
  in the Desert
  west to the Painted Shelter
  north to the Kneeling Camel

  The cliffs stand so close that the camels go through in single file. A low opening shows in the rock to the west. The gorge runs on north.

create the cliffs aka cliff, opening
  a thing, plural, scenery
  in the Gorge

  Cool to the hand, even now.

create the Painted Shelter
  a room

  Under the overhang somebody long ago painted cattle: long horns, dappled sides, a herd of them walking where no cow could live now. The gorge is back east.

create the painted cattle aka cattle, paintings, cows
  a thing, plural of painted cow, scenery
  in the Painted Shelter

  The painter knew every animal apart. There was grass here once.

create the merchant's seal aka seal, signet
  a thing, singular
  in the Painted Shelter

  A carnelian seal, cut with nine small camels in a ring.

  on the player showing the factor
    award won-over
    change the factor to persuaded
    phrase factor-sees-seal
  end on

create the Kneeling Camel
  a room
  in the Desert
  north to the Hollow of the Nine Stones

  A boulder lies in the way, humped and long-necked, exactly like a camel that has gone down on its knees. Ground dips beyond it to the north. {night-sky}

create the camel rock aka boulder
  a thing, singular, scenery
  in the Kneeling Camel

  It has even the look on its face.

create the Hollow of the Nine Stones
  a room
  in the Desert
  down to the Well of Nine Camels while the northern sand is opened

  Nine stones stand in a ring in a bowl of clean sand. One is taller than the rest. There is smooth sand to the west of it, to the north, and to the east. {night-sky}

create the tallest stone aka stone, nine stones, tall stone
  a thing, singular, scenery
  in the Hollow of the Nine Stones

  Someone cut the top of it to a point.

  phrase detail while the sun is rising:
    Its shadow lies a long way over the western sand.
  phrase detail while the sun is climbing:
    Its shadow lies on the western sand, shorter than it was.
  phrase detail while the sun is overhead:
    Its shadow has shrunk to one dark finger, and the tip of it rests on the northern sand.
  phrase detail while the sun is sinking:
    Its shadow stretches out over the eastern sand.
  phrase detail while the sun is hidden:
    There is no shadow now, only starlight.

define trait blind-digging
  on the player digging
    lower measures by 4
    phrase hole-with-nothing
  end on
end trait

create the western sand
  a thing, singular, scenery, blind-digging, diggable with the digging tools
  in the Hollow of the Nine Stones

  Smooth sand, with the ripples the wind left.

create the eastern sand
  a thing, singular, scenery, blind-digging, diggable with the digging tools
  in the Hollow of the Nine Stones

  Smooth sand, with the ripples the wind left.

create the northern sand
  a thing, singular, scenery, diggable with the digging tools
  in the Hollow of the Nine Stones
  states: smooth, opened
  score found-the-planks worth 15

  Sand to the north of the stone.

  on the player digging
    refuse when the northern sand is opened: already-dug
    lower measures by 4 when not the sun is overhead
    phrase hole-with-nothing when not the sun is overhead
    award found-the-planks when the sun is overhead
    phrase planks-found when the sun is overhead
    change the northern sand to opened when the sun is overhead
  end on

create the Well of Nine Camels
  a room
  east to the Salt Store
  score reached-water worth 15

  A stone stair winds down to a platform, and below the platform is water: black, still, and sweet. A doorway has been cut in the east side.

  after the player entering, once
    award reached-water
    change the story to watered
    set thirst to 0
    play sound water-below
    phrase water-at-last
  end after

create the black water aka water, stair
  a thing, singular, scenery, drinkable
  in the Well of Nine Camels

  You can see your own face in it, and a round piece of sky.

  on the player drinking
    phrase sweet-water
  end on

create the Salt Store
  a room

  A dry room cut in the rock. Slabs of salt stand on edge along the wall, each wrapped in palm matting, grey-white and as long as your arm.

create the salt slabs aka salt, slabs, slab
  a thing, plural, tallied
  in the Salt Store

  Each slab has a camel cut into the edge. A clerk would count them.

  on the player taking
    refuse count-first
  end on

create Idris
  a person, proper
  playable
  starts in the Dry Well

  You are nineteen, with ink on your cuff and sand in everything else.

before the game starts
  change the player to Idris
end before

define phrases en-US
  caravan-comes-up:
    The caravan comes up behind you: Tariq on foot, the camels in their string, Yusuf riding, Zaynab beside the skins, and the factor last.
  water-gone:
    Zaynab turns the last skin inside out and shows it to everyone. Nobody speaks. There is a night's walk left in the camels, and it is not enough to reach anywhere. Another caravan finds the camels' bells, some years on, and hangs them on a tree.
  thirst-dry:
    Your tongue has begun to stick. It is time you asked Zaynab for water.
  thirst-bad:
    Your lips have split. You must drink soon.
  thirst-worst:
    The ground tilts, and rights itself. If you do not drink now you will fall.
  thirst-kills:
    You sit down to rest, only for a moment, and do not get up. A clerk who would not ask for water: they will tell that one in Walata.
  grey-bellows:
    The grey camel bellows and will not try to rise. She has more than four weights on her.
  tall-bellows:
    The tall camel roars at you, yellow teeth and all. He has more than seven weights on him.
  black-bellows:
    The black camel groans and lays his chin on the ground. He has more than seven weights on him.
  camel-will-not-rise:
    You give the word, and one of the camels stays down, bellowing. It has more on it than it can rise under.
  not-without-the-needful:
    Zaynab stands in the road. "Water, grain, and something to dig with," she says. "Show me all three on a camel's back."
  half-a-day-lost:
    This is the wrong way. By the time everybody has agreed on it, half a day's water has gone.
  no-cup-to-give:
    You have no water to give. Zaynab pours it, a bowl at a time.
  cup-is-empty:
    The bowl is empty.
  camel-drinks:
    You hold out your own bowl. The camel's lips close on it, and the water is gone in one breath. Zaynab has seen you do it. She says nothing, but she takes back the bowl as if it were worth more than before, and goes to have a word with the factor about patience.
  cannot-water:
    That has no use for water.
  thanks-taken:
    Your thanks are taken and put away.
  no-cause-to-shame:
    There is nothing to be gained by it.
  nothing-to-count:
    You count it. It comes to what you thought it would.
  factor-nothing-to-thank:
    You thank him. "For what?" says the factor. "My cloth is on a camel, going the wrong way."
  factor-past-thanks:
    "Thanks," says the factor. "An hour ago you had another word for me, in front of my own people." Words will not move him now. It would take a thing he could hold.
  factor-already-with-you:
    He waves it off, not displeased.
  factor-is-thanked:
    You thank him, loudly enough for the others, for leaving his cloth behind so that there would be room for water. The factor looks at the ground, then at the others, who are looking at him. "It was the only sensible course," he says. "I have never been a man to do half a thing. We go on."
  factor-shamed:
    You say it in front of everyone. The factor's face closes like a door. "Then I will be a coward with a living caravan," he says.
  factor-shamed-late:
    He hears you, and chooses not to. "I have given my word," he says.
  pan-not-on-foot:
    The crust on the pan burns through a sandal in a hundred steps. This is what the riding camel is for.
  camp-is-struck:
    The camp is struck, and there was no water in it. The road goes on.
  zaynab-pours:
    Your hand gets as far as the neck of the skin. Zaynab's is there before it. "You ask me," she says, "and I pour."

  sun-rising:
    It is just clear of the ground in the east. Every pebble has a long shadow, pointing west.
  sun-climbing:
    It is halfway up the eastern sky.
  sun-overhead:
    It stands as high as it will go, a little to the south of straight up. The shadows are short, and all of them point north.
  sun-sinking:
    It is going down in the west, and the shadows run out eastward.
  sun-hidden:
    The sun has gone. The stars are out, and one of them, in the north, does not move.
  watch-dawn:
    The sky pales, and the sun comes up out of the gravel. It is dawn.
  watch-morning:
    The sun has cleared the haze. It is morning.
  watch-noon:
    The sun stands. It is noon, and every shadow has pulled in its feet.
  watch-evening:
    The sun has started down. It is evening.
  watch-night:
    The light goes out of the west all at once. It is night, and the caravan walks by the stars.

  tariq-hello:
    "I have been this way," Tariq says. "I was nine. I walked behind my father and looked at his heels."
  tariq-nods:
    Tariq touches his veil to you.
  tariq-no-verse:
    "What verse?" says Tariq. "Go and get it from the old man."
  tariq-takes-verse:
    You say him the verse. He says it back, with his eyes shut. "I have it. I will not have it long, you understand. I never could keep a thing I was told. Ask me the way soon, and if it goes, tell me again."
  tariq-forgets:
    Tariq's lips have been moving. Now they stop. "It is gone," he says. "Tell it to me again when you want it."
  tariq-silenced:
    Tariq looks at the factor, and at his own feet. "I could not say," he says.
  tariq-guesses:
    "It is... there was a rock, I think. Or that was another year. It could be... no. I should not say."
  tariq-on-the-well:
    "My father drank there. I remember that he wept. I do not remember where we were standing."
  tariq-on-memory:
    "I remember what I saw. What I am told runs out of me. Everybody knows it, so now I have told you too."

  zaynab-hello:
    "One bowl in each watch," says Zaynab. "Ask me for water and you will have it. Ask me twice and you will not."
  zaynab-waits:
    She waits for you to say what you want.
  zaynab-no-second:
    "You have had this watch's bowl," says Zaynab. "It is one for you, one for me and one for the factor. Ask me when the sun has moved."
  zaynab-finish-that:
    "There is water in the bowl in front of you," says Zaynab.
  zaynab-pours-one:
    Zaynab tips a skin against her knee and fills the wooden bowl to a mark on the inside. She hands it to you without spilling any.
  zaynab-level-calm:
    "{number:left} measures," says Zaynab. "That is enough, if we are not fools."
  zaynab-level-short:
    "{number:left}. Less than half. Do not make me say it again."
  zaynab-level-grim:
    Zaynab holds up a skin, and it folds over her hand. "{number:left}," she says.
  zaynab-rule:
    "I had a brother who was given a second bowl, because he asked nicely," says Zaynab. "Then on the last day there was not a first."
  zaynab-on-factor:
    "He counts cloth. I count water. He is not a bad man, but he wants to be seen to be right."
  zaynab-on-factor-warm:
    "You gave your bowl to a camel, so I will tell you. Do not shame him. Thank him for something, where people can hear. Or put something in his hand."

  bowl-drunk:
    You drink it in small mouthfuls, as she does. It tastes of goat and tar, and you would not trade it for the cloth.

  verse-one:
    Yusuf lifts his chin and sings.{br}
    [verse:Leave the dead well early, with the morning in your face,]{br}
    [verse:and walk until two sisters stand up in an empty place.]
  the-refrain:
    "This comes round after every verse," he says, and sings it.{br}
    [verse:Morning for the outer hand, evening for the inner,]{br}
    [verse:and between them, never moving, the star that guides the sinner.]
  verse-two:
    He puts out a hand, finds the stone, and sings.{br}
    [verse:Go between the sisters with the still star at your spine,]{br}
    [verse:down to where the ground is white as salt is, and as fine.]
  verse-three:
    "This one begins out on the white, where I cannot ride with you. So carry it." He turns his face to the heat, and sings.{br}
    [verse:When the far shore stops your camel and the white is all behind,]{br}
    [verse:put the evening in your eyes, and see what thorn you find.]
  verse-four:
    He listens to the wind in the thorns, and sings.{br}
    [verse:Old woman, show the river where no water comes to land.]{br}
    [verse:Then follow the still star until the camel kneels in sand.]
  song-parts:
    "The song will keep," says Yusuf. "It has kept this long."
  song-resumes:
    "Now, where had we got to?" says Yusuf. He hums the last line under his breath. "Tell me to go on."
  song-done:
    "That is all of it," says Yusuf. "Four verses and what goes between. You are the second person living who has it. See that you are not the last."
  not-that-verse-yet:
    "That verse begins in another place," says Yusuf. "I do not sing it until I am standing there. It would be like opening a man's letter."
  yusuf-hello:
    "You walk like someone who writes," says Yusuf. "Sit down. Ask me about the song. When I stop, tell me to go on."
  yusuf-listens:
    Yusuf tilts his head.
  yusuf-on-merchant:
    "He paid me to make the song and then he paid me to forget it. I took the money both times."

  factor-complains:
    "Half of it is gone," says the factor to Zaynab, and everybody hears. "Half! A sane man turns round at half. I say we turn, while we can still turn."

    "Half is what you have when you are in the middle," says Zaynab, and ties off the skin.
  factor-looks-north:
    The factor has begun to walk beside the lead camel, with his hand on its rope. He will turn the caravan soon.
  turned-back:
    The factor takes the lead rope and turns the string round, and nobody stops him. You live. The salt stays where it is, and the song goes on being about nothing in particular.
  factor-hello:
    "Three days," says the factor. "I have given it three days, against my own judgement. I hope you wrote that down."
  factor-waits:
    "Well?" says the factor.
  factor-on-cloth:
    "That cloth is worth more than this whole expedition. If I leave it behind for the sake of your water, somebody had better thank me for it."
  factor-on-salt:
    "Nine camels' worth, they say. They say it. Show me one thing that was his and I will believe the rest."
  factor-on-turning:
    "I would turn round this minute," says the factor.
  factor-on-going-on:
    "Turn round? Now?" says the factor. "What do you take me for?"
  factor-sees-seal:
    You put it in his palm. The factor turns it to the light, and counts the camels, and counts them again. "This is his," he says. "I have broken this seal on a hundred letters. He was here." He closes his hand on it, and then makes himself give it back. "We go on."

  sisters-reached:
    Two sisters, in an empty place. The song has begun to be true.
  tree-reached:
    One bent tree, a well-head to the north, and the mouth of a dry river to the west. You can dismount here and wait for the others.
  pan-north-shore:
    The camel stops where the crust ends. The two stones are the only way up on this side.
  pan-south-shore:
    A low shore of gravel stands across the way. The camel stops at the foot of it.
  pan-west-shore:
    The bank on this side is too steep for a camel.
  pan-east-shore:
    The crust ahead is grey and wet. The camel will not go on it.

  rings-click:
    You try the lid. Something inside clicks, politely, and it stays shut. The rings are not set right.
  box-opens:
    Outer, middle, inner: three small clicks, one after another, and the lid comes up. There is a slip of paper inside, and you take it out.

  hole-with-nothing:
    You dig until the sides fall in. There is sand, and under it, sand. Digging is thirsty work, and Zaynab has to pour for everyone.
  already-dug:
    The planks are bare and drawn aside. The way down is open.
  planks-found:
    You dig at the tip of the shadow, where it points. At the depth of your arm the spade knocks on wood. Everybody comes with their hands. There are planks, and under the planks a stair going down, and a smell that the camels know before you do.
  water-at-last:
    You put your hand in up to the wrist, and leave it there. Then you shout up the stair, and hear Zaynab, who never raises her voice, shouting too.
  sweet-water:
    It is cold, and there is no end to it.
  count-first:
    Count them first. You are a clerk.
  salt-counted:
    You walk along the wall and touch each one. Eighteen slabs. Two to a camel: nine camels.{br}
    You count them again, because it is your trade, and you write the number on your cuff, because you have left the account board behind. Above you Old Yusuf is singing the last verse to somebody who has not heard it.
