story
  title: The False Door
  id: e014-the-false-door
  story-version: 1.0.0
  states: afternoon, dusk, night, dawn
  use scoring
    rank "stranger to the dead" at 0
    rank "bearer of bread" at 20
    rank "servant of the spirit" at 45
    rank "keeper of nine names" at 80
  score offering-made worth 15
  score unseen worth 10
  score ring-read worth 15
  score slot-found worth 15
  score called-by-name worth 15
  authors:
    Claude
  description: Bread for the dead, and someone who eats it.
  prologue:
    Every evening of your life there has been bread before the false door, and every morning there has been none. That is how it should be. A man who is dead comes out through a door of stone, eats, and goes home.

    But this morning you swept the offering chamber for your father, and you counted the names on the door. There were five yesterday. Today there are six, and nobody in the family of Khenu is called any of them.

  when small-hours expires
    phrase nothing-stirs when watcher-in-the-way
    restart small-hours when watcher-in-the-way
    phrase bread-is-taken when not watcher-in-the-way
    remove the offering bread when not watcher-in-the-way
    remove the taken loaves when not watcher-in-the-way
    move the crumbs to the Offering Chamber when not watcher-in-the-way

  on every turn while dusk and hor-finds-you
    phrase hor-catches-you
    move the player to the Forecourt

  on every turn while the player is in the Weaving Shed and one chance in 3
    phrase loom-sounds

  on every turn while outdoors and one chance in 4
    phrase wind-sounds

define condition outdoors: the player is in the Boundary or the player is in the Causeway or the player is in the High Desert

define condition watcher-in-the-way: the player is in the Offering Chamber

define condition smoke-leans: night and the censer is lit and the player has the censer and the west wall is whole

## The hours between Hor's round and the taking of the bread.

define timer small-hours
  settling
    The dark settles. You can hear your own ears.
  listening
    Something small runs along the foot of a wall and stops.
  scraping
    Stone moves on stone in the offering chamber, slowly, by somebody who has oiled it.

## What happens by itself when the light changes.

define sequence the carver
  when the story becomes dusk
    phrase tapping
      Under your feet, for a moment, there is a sound like a beetle in a beam. Tick, tick, tick.

define sequence the nightfall
  when the story becomes night
    phrase night-falls

define sequence the morning
  when the story becomes dawn
    phrase first-birds
      Somewhere above, very small, a bird tries one note.
  3 turns later
    phrase bakers-smoke
      There is a smell of baking on the air. Down in the Black Land they have lit the ovens, as they do every day.

override message taking-fixed-in-place
  {capitalize the item} was here before you, and will be here after you.

## Time of day. It moves when something is done: the offering brings the dusk,
## Hor's round brings the night, and a name spoken aloud brings the dawn.

define phrase sky-afternoon while afternoon
  The sun is well over to the west, and the light is thick and yellow

define phrase sky-dusk while dusk
  The sun has gone behind the high desert, and the whole west is the red of a cut fig

define phrase sky-night while night
  It is night. The stars are out in their thousands, and the sand is grey under them

define phrase sky-dawn while dawn
  A line of light lies along the eastern bank, and the first birds are quarrelling in the reeds

create the Black Land
  a region

create the Red Land
  a region

create the Tomb
  a region

create a sky aka sun, stars, light
  a thing, singular of skies, scenery
  in the Quay, the Canal Path, the Weavers' Yard, the Courtyard, the Roof, the Causeway Foot, the Causeway, the Boundary, the Street of Tombs, the Field of Pits, the Forecourt, the Washing Place and the High Desert

  {sky-afternoon}{sky-dusk}{sky-night}{sky-dawn}.

## The river side.

create the Quay
  a room
  in the Black Land
  west to the Canal Path

  Stone steps go down into brown water, worn hollow by the feet of porters. A tall stela stands at the head of them, facing the boats. The path to the village runs west. {sky-afternoon}{sky-dusk}{sky-night}{sky-dawn}.

create a river aka boat, sail, bank, water, boats, nile
  a thing, singular, scenery
  in the Quay

  The river is low and slow. A boat with a patched sail is working its way upstream, close to the far bank.

create some quay steps aka stone steps, steps, stairs
  a thing, plural, scenery
  in the Quay

  Nine steps show above the water. In the flood there are none.

create a river stela aka stela, tall stela, stela ring
  a thing, singular of river stelae, scenery, ring-of-hotepib
  in the Quay

  A slab of pale limestone twice your height. At the top is a name ring, the long loop of rope that goes round a king's name and nobody else's. Inside it are a loaf on a mat, and a heart. You have known it since you could walk: this is Hotepib, who built the quay when your father was a boy. Hotep, the loaf on its mat. Ib, the heart.

create a blue bead aka bead
  a thing, singular
  in the Quay

  A bead of blue glazed paste, the size of a lentil. It came off somebody's collar.

create the Canal Path
  a room
  in the Black Land
  west to the Courtyard
  north to the Weavers' Yard
  south to the Bakehouse

  A raised bank of trodden mud between two bean fields, with a canal on one side and frogs in it. The weavers work to the north, bread is baked to the south, and your father's house is west. The quay is east. {sky-afternoon}{sky-dusk}{sky-night}{sky-dawn}.

create a canal aka water, mud, bank, frogs, frog
  a thing, singular, scenery
  in the Canal Path

  Green water, a hand's breadth lower than last month. The frogs stop when you look at them.

create some bean fields aka beans, field
  a thing, plural, scenery
  in the Canal Path

  The beans are in flower, black and white.

create the Bakehouse
  a room
  in the Black Land

  Heat stands in the doorway like a person. Bread moulds are stacked round the fire pit, and tall beer jars lean along the wall in their stands. A shelf by the door is kept for the chapel. The way out is north.

create a fire pit aka ash, trench, heat, fire, embers
  a thing, singular, scenery
  in the Bakehouse

  A trench of red embers under a crust of ash.

create a bakehouse shelf aka shelf
  a supporter, singular of bakehouse shelves, scenery
  in the Bakehouse

  A plank on two pegs. Whatever stands on it belongs to Khenu.

create an offering bread aka bread, loaf
  a thing, singular of offering bread, edible
  on the bakehouse shelf

  A tall white loaf, baked in a mould and shaped like a cone. It is for Khenu.

  on the player taking while the offering table is accepted
    refuse already-given

  on the player putting the offering table while Merit is dusty
    refuse dirty-hands

  after the player putting the offering table
    phrase bread-too-soon when the offering table is bare
    move the offering bread to the player when the offering table is bare
    phrase bread-set-down when the offering table is censed
    change the offering table to fed when the offering table is censed

  on the player eating
    refuse not-your-bread

create a beer jar aka beer, jar
  a thing, singular, pourable
  on the bakehouse shelf

  A brown jar stopped with a cone of mud. It is heavy, and it smells of dates.

  on the player putting the offering table
    refuse beer-is-poured

create some other jars aka jars, stands, moulds
  a thing, plural, scenery
  in the Bakehouse

  Enough for the whole village. None of them is the one for Khenu.

create a bread mould aka mould
  a thing, singular
  in the Bakehouse

  A thick clay mould with a thumbprint baked into its rim.

create the Weavers' Yard
  a room
  in the Black Land
  north to the Weaving Shed

  Hanks of flax dry on lines strung from wall to wall, and you have to stoop under them. The shed is north and the canal path is south. {sky-afternoon}{sky-dusk}{sky-night}{sky-dawn}.

create some flax hanks aka flax, hanks, lines
  a thing, plural, scenery
  in the Weavers' Yard

  Pale gold, and rough to the hand. A shroud's worth, or a shirt's.

create the Weaving Shed
  a room
  in the Black Land

  A low room with a loom pegged out flat along the floor. The warp is so fine that it looks like water. Baskets of thread stand round the walls. The yard is south.

create a ground loom aka loom, warp
  a thing, singular, scenery
  in the Weaving Shed

  The cloth on it is half made, and there is not one slack thread. It must have taken a month to come this far.

create some thread baskets aka baskets, thread
  a thing, plural, scenery
  in the Weaving Shed

  White thread, brown thread, and one small basket of blue.

create the Courtyard
  a room
  in the Black Land
  north to the Front Room
  up to the Roof
  west to the Causeway Foot

  Your father's courtyard, swept in curved lines that your own broom made this morning. A sycamore fig gives the only shade. The door of the house is north, a stair goes up to the roof, and the desert road starts at the west gate. The canal path is east. {sky-afternoon}{sky-dusk}{sky-night}{sky-dawn}.

create a sycamore fig aka shade, stair, gate, fig, tree
  a thing, singular, scenery
  in the Courtyard

  Older than the house. Your father sits under it because he can find it by the smell.

create the Front Room
  a room
  in the Black Land
  west to the Storeroom

  Mats, a low table, and a little shrine with your grandfather's stone head in it. It is cool here and always a bit dark. The storeroom is through the curtain to the west, and the courtyard is south.

create an ancestor bust aka nose, stone head, head, bust, shrine, grandfather
  a thing, singular, scenery
  in the Front Room

  He served Khenu before your father did. The nose has been worn nearly flat by people touching it for luck.

  on the player touching
    select stopping
      phrase bust-first
    or
      phrase bust-after

create some mats and table aka mats, mat, low table, table, curtain
  a thing, plural of mat and table, scenery
  in the Front Room

  Plain things, kept clean. Your father can cross this room without touching any of them.

create the Storeroom
  a room
  in the Black Land

  A narrow room that smells of cedar and mice. A clothes chest takes up the end wall, and a shelf along the side holds what the chapel needs. The front room is east.

create some mice aka cedar
  a thing, plural of mouse, scenery
  in the Storeroom

  You can smell them, and hear them, and in fifteen years you have never seen one.

create a storeroom shelf aka shelf
  a supporter, singular of storeroom shelves, scenery
  in the Storeroom

  Your father has kept everything in the same order for thirty years.

create an oil lamp aka lamp
  a thing, singular, light-source, starts unlit
  on the storeroom shelf

  A clay saucer with a pinched lip and a wick of twisted linen.

create a censer aka incense, burner, smoke
  a thing, singular, light-source, starts unlit
  on the storeroom shelf

  A bronze cup on a long arm, for carrying incense to the dead. There are pellets of resin in the cup.

  phrase detail while the censer is lit:
    They are burning, and a thread of blue smoke goes up from them.

  on the player lighting while the censer is lit
    refuse already-smoking

  on the player lighting while the oil lamp is not lit
    refuse no-flame

  on the player lighting while the player is not in the Offering Chamber
    refuse incense-is-for-the-door

  on the player lighting while Merit is dusty
    refuse dirty-hands

  on the player lighting while Merit is not dusty
    phrase smoke-rises when not night
    phrase smoke-is-pulled when night

  after the player lighting
    change the offering table to censed when the offering table is bare

create a reed pen aka pen
  a thing, singular
  on the storeroom shelf

  Your father's pen. The tip is dry. It has been dry for a long time, now that you think about it.

create a clothes chest aka chest
  a container, singular, scenery, openable, starts closed
  in the Storeroom
  states: bound, released

  A cedar chest with a cord wound round its two knobs.

  phrase detail while the clothes chest is bound:
    A lump of dried mud holds the knot, and your father's seal is pressed into it.

  on the player opening while the clothes chest is not released
    refuse chest-bound

create a leopard skin aka skin, leopard, leopardskin
  a thing, singular, wearable
  in the clothes chest

  The skin a priest wears when he speaks to the dead. The head hangs at the chest and the claws are tipped with gold leaf.

create the Roof
  a room
  in the Black Land

  Flat mud plaster, warm underfoot, where the family sleeps in summer. You can see the whole of your life from here: the river to the east, and to the west the causeway and the little white boxes of the tombs. The stair goes down. {sky-afternoon}{sky-dusk}{sky-night}{sky-dawn}.

create some distant tombs aka river, plaster, footprints, tombs, causeway, boxes
  a thing, plural, scenery
  in the Roof

  From here Khenu's chapel is the third box from the left. A path of footprints joins it to your house.

## The desert side.

create the Causeway Foot
  a room
  in the Red Land
  west to the Causeway

  The fields stop as if they had been cut with a knife. On one side of your foot there is black mud, and on the other there is sand. The causeway climbs west, and the house is east. {sky-afternoon}{sky-dusk}{sky-night}{sky-dawn}.

create a black mud aka mud, sand, edge
  a thing, singular of black mud, scenery
  in the Causeway Foot

  Your people call them the Black Land and the Red Land. You eat from one and are buried in the other.

create the Causeway
  a room
  in the Red Land
  west to the Boundary

  A long ramp of rubble faced with stone, built for sledges. The runners have polished two grooves in it. It climbs from east to west. {sky-afternoon}{sky-dusk}{sky-night}{sky-dawn}.

create some sledge grooves aka runners, stone, grooves, ramp, rubble
  a thing, plural of sledge groove, scenery
  in the Causeway

  Everything heavy in the necropolis came up these two grooves, the owners last of all.

create a limestone flake aka flake, drawing, ostracon
  a thing, singular, sketch
  in the Causeway
  states: blank, drawn

  A flat white flake, knocked off some block on its way up the hill. It fits your palm.

  phrase detail while the limestone flake is drawn:
    You have copied the ring from the false door on it in charcoal: a loop of rope, and inside it a loaf on a mat, and a heart.

create the Boundary
  a room
  in the Red Land
  west to the Street of Tombs

  A pillar of red granite marks where the ground of the dead begins. The wind never quite drops here. The causeway goes down to the east, and the street of tombs begins to the west. {sky-afternoon}{sky-dusk}{sky-night}{sky-dawn}.

create a boundary pillar aka pillar, granite, boundary stone, pillar ring
  a thing, singular, scenery, ring-of-khaka
  in the Boundary

  The pillar was put up last year, and the edges are still sharp. Near the top is the name ring of the king who rules now: two raised arms, and a sun with rays. You were made to learn it for the festival. Khaka.

create the Street of Tombs
  a room
  in the Red Land
  north to the Guard Hut
  south to the Field of Pits
  west to the Forecourt

  Tombs stand on both sides like houses with nobody at home. Sand has drifted against the older doors. The guard has a hut to the north, poor people are buried to the south, and Khenu's chapel is at the west end. {sky-afternoon}{sky-dusk}{sky-night}{sky-dawn}.

create some older tombs aka footprints, tomb, chapel, tombs, doors, drifts
  a thing, plural, scenery
  in the Street of Tombs

  No footprints lead to most of them. The families have died out, or moved, or forgotten.

create the Guard Hut
  a room
  in the Red Land

  Four walls of broken brick and a roof of palm branches. There is a mat, a water jar, and a stick that has never hit anybody. The street is south.

create a guard's stick aka stick, mat, water jar
  a thing, singular, scenery
  in the Guard Hut

  All Hor's worldly goods, and the mat is the only one that shows any wear.

create the Field of Pits
  a room
  in the Red Land

  Shallow graves, each with a ring of stones and perhaps a bowl. There are no doors here and no names. The street is north. {sky-afternoon}{sky-dusk}{sky-night}{sky-dawn}.

create some shallow graves aka grave, barley, graves, pits, bowls, stones
  a thing, plural of shallow grave, scenery
  in the Field of Pits

  Someone has put a pinch of barley in every bowl. It is fresh.

create a charcoal
  a thing, singular of charcoal
  in the Field of Pits

  A stick of charcoal from some mourner's fire.

create the Forecourt
  a room
  in the Red Land
  north to the Washing Place
  west to the Pillared Hall through the chapel door

  A small paved court before the chapel of Khenu. He is carved on either side of the entrance, walking out, with a staff in his hand. The washing place is north, the chapel is west, and the street is east. {sky-afternoon}{sky-dusk}{sky-night}{sky-dawn}.

create a carved Khenu aka khenu, carving, staff
  a thing, singular, scenery
  in the Forecourt

  A broad man with a good opinion of himself. He was Overseer of the Granary for two kings, and it says so four times.

create a chapel door
  a door, singular, openable, starts open

  Two leaves of old acacia, silver with age.

create the Washing Place
  a room
  in the Red Land

  A stone basin under a scrap of awning. A dish of natron stands on the rim, and nobody goes in to the dead without using both. The forecourt is south. {sky-afternoon}{sky-dusk}{sky-night}{sky-dawn}.

create a stone basin aka rim, awning, basin, water, natron, dish
  a thing, singular, scenery
  in the Washing Place

  Clean water, carried up from the canal every day by you. The natron is grey and gritty, and it stings.

create the Pillared Hall
  a room
  in the Tomb
  west to the Offering Chamber
  south to the Statue Niche

  Four square pillars, and between them the whole life of Khenu in paint: ploughing, fishing, counting other men's geese. The offering chamber is west, a niche opens to the south, and the way out is east.

create some paintings aka boy, picture, ploughing, fishing, paint, geese, pillars, walls
  a thing, plural of painting, scenery
  in the Pillared Hall

  Your favourite is the boy with the geese, who has turned round to look at something outside the picture. He has been about to say something for eighty years.

create the Statue Niche
  a room
  in the Tomb

  A deep, narrow recess off the hall. A black statue of Khenu's wife sits in it with her hands on her knees, and there is a gap behind her about as wide as you are. The hall is north.

create a seated statue aka recess, niche, hands, knees, statue, wife, gap, lady
  a thing, singular, scenery, hiding-spot
  in the Statue Niche

  Nobody has written her name anywhere. You used to hide behind her when you were six.

create the Offering Chamber
  a room
  in the Tomb
  west to the Statue Cellar while the west wall is parted

  The innermost room. The false door fills the middle of the west wall, a doorway carved in solid stone, frame inside frame inside frame. The offering table is set in the floor before it, and a linen hanging covers the wall beside it. The hall is east.{loaves-there}{bread-gone}{way-open}

create a false door aka lintel, jamb, jambs, frame, opening, door, stone door, frames
  a thing, singular, scenery
  in the Offering Chamber

  It has a lintel, two jambs, and a rolled-up mat over the opening, all in stone. There is no opening. Khenu's own name is down the middle in good deep signs. Below it someone has cut others, small and shallow and very straight.

  on the player pushing, pulling, opening, entering
    refuse door-is-stone

create an offering table aka table
  a supporter, singular, scenery
  in the Offering Chamber
  states, reversible: bare, censed, fed, watered, accepted

  A slab carved in the shape of a loaf on a mat, with a channel round it to carry off what is poured.

create a strange ring aka ring, name ring, loop
  a thing, singular, scenery, drawable, readable
  in the Offering Chamber
  states: unread, known

  A loop of rope, tied at the bottom, cut above the small names on the false door.

  on the player examining, reading
    phrase ring-unread when the strange ring is unread
    phrase ring-known when the strange ring is known

create some small names aka names, signs, name
  a thing, plural, scenery, readable
  in the Offering Chamber

  on the player examining, reading
    phrase six-names when afternoon
    phrase seven-names when dusk
    phrase eight-names when night or dawn

create some taken loaves aka loaves, tia's loaves, extra loaves
  a thing, plural of taken loaf, scenery
  in the Offering Chamber

  Tia has left three loaves of her own on the floor under the table, wrapped in a cloth. It is always three. One man can't eat three loaves, even a dead one.

create a linen hanging aka hanging, linen, cloth
  a thing, singular, scenery, draughty
  in the Offering Chamber

  Tia's work, white on white. It hangs from the ceiling to the floor.

create a west wall aka plaster, mat pattern, pattern, wall
  a thing, singular, scenery, draughty
  in the Offering Chamber
  states: whole, cracked, parted

  Smooth plaster, painted with a mat pattern in red and green. It looks whole.

create some crumbs aka crumb
  a thing, plural, scenery

  A trail of white crumbs, from the offering table to the foot of the west wall. It stops at the plaster.

create a hidden slot aka slot, crack
  a thing, singular, scenery

  A slot as wide as a hand, behind the hanging. Its lower lip is polished like a doorstep. The block beside it does not quite meet its neighbours.

create a sliding block aka block
  a thing, singular, scenery

  A square block with grease on its lower edge.

  on the player pushing, pulling, opening while the west wall is parted
    refuse block-is-back

  on the player pushing, pulling, opening while the west wall is not parted
    change the west wall to parted
    phrase block-slides

create the Statue Cellar
  a room, dark
  in the Tomb
  west to the Crawlway

  A closed room no bigger than a cupboard, with Khenu's painted statue staring at the wall you came through. Somebody has worn a path past his feet. A hole leads west and the offering chamber is east.

create a painted statue aka khenu, path, hole, statue, eyes
  a thing, singular, scenery
  in the Statue Cellar

  His eyes are rock crystal. He is meant to look out through the slot at his dinner.

create the Crawlway
  a room, dark
  in the Tomb
  west to the Unfinished Gallery

  You go on your elbows. The roof has been cut in a hurry, by somebody with one tool and no light. It runs east and west.

create some chisel marks aka marks, roof
  a thing, plural, scenery
  in the Crawlway

  All made by the same hand. It must have taken years.

create the Unfinished Gallery
  a room, dark
  in the Tomb
  north to the Fallen Chamber

  A long gallery that was going to be somebody's tomb. The red lines of the draughtsman are still on the walls. There is a bed of reeds, a water pot, and a neat stack of empty bread moulds. The crawlway is east, and there is a black gap to the north.

create a reed bed aka pot, lines, walls, bed, reeds, water pot, moulds
  a thing, singular, scenery
  in the Unfinished Gallery

  Everything is clean, and everything is mended.

create a copper chisel aka chisel
  a thing, singular
  in the Unfinished Gallery

  The edge has been ground down so many times that it is hardly longer than your thumb.

create the Fallen Chamber
  a room, dark
  in the Tomb
  up to the High Desert, one-way

  The roof is on the floor. Boulders fill two thirds of the room, and along the edge of them somebody has set out eight bowls in a row. A chimney of broken rock goes up to a scrap of sky. The gallery is south.

create some eight bowls aka crust, chimney, bowls, bowl, boulders, rocks
  a thing, plural, scenery
  in the Fallen Chamber

  In each one there is a crust of white bread. There is no ninth bowl.

create the High Desert
  a room
  in the Red Land
  down to the Field of Pits, one-way

  You come out of the ground like a snake. The whole necropolis is below you, and beyond it the river. There is only one way down, over the scree to the field of pits. {sky-afternoon}{sky-dusk}{sky-night}{sky-dawn}.

create a scree aka necropolis
  a thing, singular of scree, scenery
  in the High Desert

  Loose stone. It will take you down whether you walk or not.

## The people.

create Hor aka guard
  a person, stubborn, sleeper
  pronouns he
  in the Guard Hut
  mood content
  states, reversible: asleep, awake

  A big man with a small stick.

  phrase detail while Hor is asleep:
    He is flat on his back with his mouth open, asleep.

  on every turn while Hor is asleep and the player is in the Guard Hut and one chance in 2
    phrase hor-snores

  when Hor moves, while Hor is in the Statue Niche and the player is in the Statue Niche and not Hor can see the player
    phrase hor-goes-by

  when Hor moves, while Hor is in the Forecourt and the player is in the Forecourt
    phrase hor-crosses

  when round expires
    restart round when not lying-low
    change the story to night when lying-low
    change the censer to unlit when lying-low
    change Hor to asleep when lying-low
    award unseen when lying-low
    start small-hours when lying-low

## Nobody is hidden except behind the statue, whatever they did before.

define condition hor-finds-you: (Hor is in the Statue Niche and Hor can see the player) or (Hor is in the Pillared Hall and the player is in the Pillared Hall) or (Hor is in the Offering Chamber and the player is in the Offering Chamber)

## Hor's round is one walk there and back, and he goes again for as long as
## somebody is about.

define timer round for Hor
  setting-out
  in-the-street
  at-the-door
  in-the-hall
  by-the-table
  coming-back
  by-the-lady
  leaving
  crossing-the-court
  going-home
  meanwhile
    Hor goes south when Hor's round is setting-out
    Hor goes west when Hor's round is in-the-street
    Hor goes west when Hor's round is at-the-door
    Hor goes west when Hor's round is in-the-hall
    Hor goes east when Hor's round is by-the-table
    Hor goes south when Hor's round is coming-back
    Hor goes north when Hor's round is by-the-lady
    Hor goes east when Hor's round is leaving
    Hor goes east when Hor's round is crossing-the-court
    Hor goes north when Hor's round is going-home

define condition lying-low: the player is in the Statue Niche

define condition has-met-him: Merit has seen the stranger

## Hor talks about anything but the chapel, until he is asked for more.

define conversation the-long-watch for Hor
  about "the watch", "guarding", "his work", "tombs"
  opens when Hor is awake
  beat, when Hor is awake:
    phrase hor-watch-first
  beat, when Hor is awake:
    phrase hor-watch-second
    Hor asks hear-more
  conclusion:
    phrase hor-watch-last

define exchange hear-more for Hor, passive
  answer "yes", "aye", "go on":
    phrase hor-says-more
  answer "no", "nay":
    phrase hor-nods-off
    change Hor to asleep

define initiative for Hor
  on silence, when Hor is awake:
    phrase hor-wanders
  when the subject changes, when Hor is awake:
    phrase hor-changes-back

define topics for Hor
  about "the names", "the door", "the false door":
    phrase hor-asleep-reply when Hor is asleep
    phrase hor-on-names when Hor is awake
  about "ankhu", "father", "my father":
    phrase hor-asleep-reply when Hor is asleep
    phrase hor-on-ankhu when Hor is awake
  about "tia", "the weaver":
    phrase hor-asleep-reply when Hor is asleep
    phrase hor-on-tia when Hor is awake
  about "the stranger", "the man", "the wall", "the slot", "iru":
    phrase hor-asleep-reply when Hor is asleep
    phrase hor-on-nothing when Hor is awake and not has-met-him
    lose door-is-mortared when Hor is awake and has-met-him

create Ankhu aka father, priest
  a person, devout, honest
  pronouns he
  in the Courtyard
  mood calm
  feels likes the player
  thinks the list-of-names is unchanged, certain, assumed
  states: guarded, frightened

  Your father, in a clean kilt with the pleats a little crooked. He turns his face to whoever is speaking, and looks just past them.

  goal go-to-the-door, critical
    active when dawn
    move to the Offering Chamber

  when Ankhu moves, while Ankhu is in the Offering Chamber and the player is in the Offering Chamber
    phrase ankhu-arrives

  on the player showing, giving
    phrase ankhu-cannot-see

define fact the list-of-names
  unchanged, changed

define topics for Ankhu
  about "the offering", "offerings", "the form", "the order":
    phrase ankhu-form
  about "the names", "the door", "the false door", "the new names":
    phrase ankhu-names-same when not told-of-names
    Ankhu asks has-it-changed
    phrase ankhu-names-known when told-of-names
  about "hotepib", "the king", "the ring", "the name ring", "the old king":
    phrase ankhu-which-king when not king-is-named
    phrase ankhu-remembers when king-is-named
    change feeling toward the player to trusts when the strange ring is known
    change the clothes chest to released when the strange ring is known
  about "the skin", "the leopard skin", "the chest", "the seal":
    phrase ankhu-skin-no when not chest-is-free
    phrase ankhu-skin-yes when chest-is-free
  about "the rockfall", "the fall", "the quarrymen", "the nine", "the gallery":
    phrase ankhu-rockfall-no when not chest-is-free
    phrase ankhu-rockfall-yes when chest-is-free
  about "his eyes", "his sight", "eyes", "seeing", "the pen":
    phrase ankhu-eyes-no when not ankhu-trusts
    phrase ankhu-eyes-yes when ankhu-trusts
  about "tia", "the weaver": phrase ankhu-on-tia
  about "hor", "the guard": phrase ankhu-on-hor
  about "khenu": phrase ankhu-on-khenu
  about "the stranger", "the man", "iru", "the slot": phrase ankhu-on-stranger

define condition king-is-named: the strange ring is known

define condition chest-is-free: the clothes chest is released

define condition ankhu-trusts: Ankhu feels trusts toward the player

define condition told-of-names: Ankhu knows new-names

define exchange has-it-changed for Ankhu, assertive
  answer "yes", "aye", "six", "it has changed":
    phrase ankhu-is-told
    make Ankhu know new-names, told, certain
    change Ankhu to frightened
  answer "no", "nay", "nothing":
    phrase ankhu-is-soothed
  on leaving:
    phrase ankhu-calls-after

create Tia aka weaver
  a person, very honest, generous
  pronouns she
  in the Weaving Shed
  mood content
  knows the-man-in-the-wall, witnessed, certain
  burdened by the-man-in-the-wall
  carries the woven band
  states: cheery, fretting, unburdened
  score kindness worth 10

  A small, quick woman of about fifty, sitting on the floor by the loom with one foot on the beam.

  phrase detail while Tia is fretting:
    She has been winding the same thread off and on the same finger.

create a woven band aka band, belt
  a thing, singular, readable with text "Meru, Khui, Ipi, Heti, Nefu, Djau, Sebi, Tjeti, Iru."

  A belt of white linen with a pattern in blue. When you turn it to the light, the pattern is writing. Nine names, and the ninth is worn soft, as if it had been held.

  on the player asking Tia for the woven band
    phrase tia-keeps-band when Tia is not unburdened
    phrase tia-gave-band when Tia is unburdened

define topics for Tia
  about "bread", "loaves", "the offerings", "the food":
    phrase tia-lies when Tia is cheery
    phrase tia-nearly when Tia is fretting
    phrase tia-bread-now when Tia is unburdened
    change Tia to fretting when Tia is cheery
  about "the names", "the door", "the false door", "the new names":
    phrase tia-not-yet when Tia is cheery
    phrase tia-tells when Tia is fretting
    phrase tia-names-now when Tia is unburdened
    move the woven band to the player when Tia is fretting
    award kindness when Tia is fretting
    change Tia to unburdened when Tia is fretting
  about "the band", "the belt":
    phrase tia-keeps-band when Tia is not unburdened
    phrase tia-gave-band when Tia is unburdened
  about "iru", "her brother", "brother", "the man", "the stranger":
    phrase tia-who when Tia is not unburdened
    phrase tia-on-iru when Tia is unburdened
  about "the cloth", "weaving", "the loom", "the hanging": phrase tia-on-cloth
  about "ankhu", "father", "my father": phrase tia-on-ankhu
  about "hor", "the guard": phrase tia-on-hor

define manner for Tia
  when Tia is cheery:
    beat "The shuttle does not stop while she talks."
  when Tia is fretting:
    beat "She looks at the door before she looks at you."
    beat "She has lost count of her threads, and begins again."

create the stranger aka man, old man
  a person, stubborn
  pronouns he
  in the Unfinished Gallery
  mood suspicious
  states: aloof, met, called

  An old man, white with stone dust from his hair to his feet. The dust has got into every line of him, so that he looks carved.

  phrase detail while the stranger is aloof:
    He has turned his face to the wall.

  goal go-to-the-door, critical
    active when the stranger is called
    move to the Offering Chamber

  when the stranger moves, while the player is in the Offering Chamber and the stranger is in the Offering Chamber
    phrase stranger-comes-out

  on the player talking while not the player wears the leopard skin
    refuse stranger-turns-away

  on the player talking while the player wears the leopard skin
    change the stranger to met when the stranger is aloof
    phrase stranger-title

define phrase stranger-title, cycling
  "I am the Overseer of Nothing," he says.
or
  "I am the Sole Companion of the Stone."
or
  "I am the Keeper of the Secret of the Wall."
or
  "I am He Who Is Over the Bread at Evening."

define topics for the stranger
  about "himself", "his name", "name", "the stranger":
    phrase stranger-turns-away when not robed
    phrase stranger-title when robed
    change the stranger to met when robed and the stranger is aloof
    the stranger asks who-sends-you
  about "the bread", "the offerings":
    phrase stranger-turns-away when not robed
    phrase stranger-on-bread when robed
  about "the names", "the door", "the false door", "the nine":
    phrase stranger-turns-away when not robed
    phrase stranger-on-names when robed
  about "tia", "the weaver":
    phrase stranger-turns-away when not robed
    phrase stranger-on-tia when robed
  about "hotepib", "the king", "the ring":
    phrase stranger-turns-away when not robed
    phrase stranger-on-king when robed
  about "iru":
    phrase stranger-turns-away when not robed
    phrase stranger-half-turns when robed and not band-in-hand and not is-called
    phrase stranger-is-called when robed and band-in-hand and not is-called
    phrase stranger-once-is-enough when robed and is-called
    award called-by-name when robed and band-in-hand
    change the story to dawn when robed and band-in-hand
    change the stranger to called when robed and band-in-hand
  about "meru", "khui", "ipi", "heti", "nefu", "djau", "sebi", "tjeti", "khenu", "hor":
    phrase stranger-turns-away when not robed
    phrase stranger-not-him when robed

define condition robed: the player wears the leopard skin

define condition is-called: the stranger is called

define condition band-in-hand: the player has the woven band

define exchange who-sends-you for the stranger, passive
  answer "khenu", "the dead":
    phrase stranger-laughs when robed
    phrase stranger-turns-away when not robed
  answer "ankhu", "my father":
    phrase stranger-knows-ankhu when robed
    phrase stranger-turns-away when not robed
  answer "nobody", "no one", "me", "merit":
    phrase stranger-respects when robed
    phrase stranger-turns-away when not robed
  answer "tia":
    phrase stranger-on-tia when robed
    phrase stranger-turns-away when not robed

define manner for the stranger
  when robed and not is-called:
    beat "He says it to the wall, in the voice of a man reading an inscription."
    beat "He inclines his head by the width of a finger."

define trait sleeper
  on the player waking while Hor is awake
    refuse hor-is-up

  on the player waking while Hor is not awake
    change Hor to awake
    phrase hor-wakes

define action waking
  grammar
    wake [up] the target
  the target must be reachable
  default responses
    no answer:
      phrase not-asleep

define action calling-iru
  grammar
    say or call or speak iru
    say or call or speak iru to the target

  on the player calling-iru while the player is not in the Unfinished Gallery
    refuse nobody-answers

  on the player calling-iru while not the player wears the leopard skin
    refuse stranger-turns-away

  on the player calling-iru while the stranger is called
    refuse stranger-once-is-enough

  on the player calling-iru while the stranger is not called
    phrase stranger-half-turns when not band-in-hand
    phrase stranger-is-called when band-in-hand
    award called-by-name when band-in-hand
    change the story to dawn when band-in-hand
    change the stranger to called when band-in-hand

define action speaking-names
  grammar
    say or speak or recite [the] names
    say or speak or recite [the] nine names

  on the player speaking-names while the player is not in the Offering Chamber
    refuse not-here

  on the player speaking-names while not the player has the woven band
    refuse names-missing-one

  on the player speaking-names while not the player wears the leopard skin
    refuse not-as-a-girl

  on the player speaking-names while the stranger is not in the Offering Chamber
    refuse ninth-not-here

  on the player speaking-names while the priest is not in the Offering Chamber
    refuse father-not-here

  on the player speaking-names while the priest is in the Offering Chamber
    win names-spoken

create Merit
  a person
  pronouns she
  playable
  starts in the Courtyard
  states, reversible: dusty, washed

  You are fifteen, and you carry the water, the bread and most of the worry.

## A ring can be compared with the drawing. Only the quay stela has the same signs.

define trait sketch

define trait ring-of-hotepib
  on the player comparing while the limestone flake is not drawn
    refuse flake-is-blank

  on the player comparing while the limestone flake is drawn
    change the strange ring to known
    award ring-read
    phrase rings-match

define trait ring-of-khaka
  on the player comparing while the limestone flake is not drawn
    refuse flake-is-blank

  on the player comparing while the limestone flake is drawn
    phrase rings-differ

define trait drawable
  on the player drawing
    change the limestone flake to drawn
    change Merit to dusty
    phrase ring-drawn

define trait draughty
  on the player examining, searching
    phrase smoke-shows-slot when smoke-leans
    phrase plain-wall when not smoke-leans and the west wall is whole
    phrase slot-in-plain-sight when not smoke-leans and the west wall is not whole
    move the hidden slot to the Offering Chamber when smoke-leans
    move the sliding block to the Offering Chamber when smoke-leans
    award slot-found when smoke-leans
    change the west wall to cracked when smoke-leans

  on the player censing
    phrase smoke-shows-slot when smoke-leans
    phrase smoke-goes-up when not smoke-leans
    move the hidden slot to the Offering Chamber when smoke-leans
    move the sliding block to the Offering Chamber when smoke-leans
    award slot-found when smoke-leans
    change the west wall to cracked when smoke-leans

define trait pourable
  on the player pouring while the player is not in the Offering Chamber
    refuse not-here

  on the player pouring while Merit is dusty
    refuse dirty-hands

  on the player pouring while the offering table is accepted
    refuse already-given

  on the player pouring while the offering table is not accepted
    phrase beer-too-soon when the offering table is bare or the offering table is censed
    phrase beer-poured when the offering table is fed
    change the offering table to watered when the offering table is fed

define action drawing
  grammar
    draw or copy the target
    draw or copy the target on or onto the surface
  the target must be reachable
  default responses
    no answer:
      phrase not-worth-drawing

  on the player drawing while the surface is not a sketch
    refuse nothing-to-draw-on

  on the player drawing while not the player has the limestone flake
    refuse nothing-to-draw-on

  on the player drawing while not the player has the charcoal
    refuse nothing-to-draw-with

define action comparing
  grammar
    compare or match the target
    compare or match the item with or to the target
    hold the item against the target
  the target must be reachable
  default responses
    no answer:
      phrase no-ring-there

  on the player comparing while not the player has the limestone flake
    refuse compare-what

  on the player comparing while the item is not a sketch
    refuse compare-what

define action censing
  grammar
    cense the target
    hold [the] censer near or to the target
  the target must be reachable
  default responses
    no answer:
      phrase smoke-goes-up

  on the player censing while the censer is not lit
    refuse no-smoke

define action pouring
  grammar
    pour [out] the item
    pour the item on or onto or into [the] offering table
  the item must be held
  default responses
    no answer:
      phrase cannot-pour

define action washing
  grammar
    wash
    wash [my] hands
    wash in or with the target

  on the player washing while the player is not in the Washing Place
    refuse no-water-here

  on the player washing while the player is in the Washing Place
    change Merit to washed
    phrase hands-washed

define action reciting
  grammar
    recite
    recite or say or speak [the] words or formula or offering
    say an offering which the king gives

  on the player reciting while the player is not in the Offering Chamber
    refuse not-here

  on the player reciting while the offering table is accepted
    refuse already-given

  on the player reciting while the offering table is not watered
    refuse words-too-soon

  on the player reciting while the offering table is watered
    change the offering table to accepted
    award offering-made
    change the story to dusk
    change Hor to awake
    restart Hor's round
    phrase offering-accepted

define phrase loaves-there while the taken loaves is in the Offering Chamber
  Three extra loaves have been left under the table, wrapped in a cloth.

define phrase bread-gone while the crumbs is in the Offering Chamber
  The bread is gone. White crumbs lie on the floor.

define phrase way-open while the west wall is parted
  Behind the hanging, a low black gap leads west.

define phrase loom-sounds, cycling
  The loom knocks twice and is quiet.
or
  A spindle drops and rolls.
or
  Thread hisses through the warp.

define phrase wind-sounds, cycling
  The wind picks up a handful of sand, and puts it down again.
or
  A kite calls, very high.
or
  Something ticks in the rocks as they change heat.

define phrases en-US
  not-your-bread:
    It is not yours. You have been slapped for less.
  chest-bound:
    Your father's seal is on the knot. You are not going to break that behind his back.

  already-given:
    It has been given. It is not yours to touch.
  bust-first:
    You put a finger on the nose. It is as smooth as a river stone, and you feel a little luckier.
  bust-after:
    You have had your luck for today.
  door-is-stone:
    It is one piece of stone. Only the dead can use it, and you are not dead.
  dirty-hands:
    You stop. Your hands are grey with dust, and nobody goes to the dead with dirty hands. You step back from the table to begin again, properly, after washing.
  bread-too-soon:
    There is no smoke on the air to tell Khenu that anyone is here. Bread that comes before incense is only bread. You take it back, wipe the table with your sleeve, and begin again.
  bread-set-down:
    You set the bread on the left side, upright, the way he likes it.
  beer-is-poured:
    Beer is poured, and the jar goes home. Your father has views about people who leave jars.
  beer-too-soon:
    You have the mud stopper half out when you see that the table is not ready. Nobody drinks before there is something to eat. You push the stopper back.
  beer-poured:
    You break the mud stopper and pour. The beer runs round the channel, foams, and sinks away. Only the words are left.
  words-too-soon:
    You draw a breath and look at the table, and let the breath go. The words come last, when everything is there for them to be about.
  offering-accepted:
    You put your palms up and say it as your father does, all on one note. [em:An offering which the king gives: a thousand of bread and beer, for the spirit of Khenu.] The smoke stands straight as a reed.{br}When you turn round, the light in the hall has gone red. Hor will be starting his round, and he does not let anyone stay in the chapel after dark.
  already-smoking:
    It is burning already.
  no-flame:
    You need a flame to light it from.
  incense-is-for-the-door:
    Incense is lit in front of the false door, and nowhere else.
  smoke-rises:
    You touch the flame to the resin. The smoke goes straight up, and the chamber begins to smell like a feast day.
  smoke-is-pulled:
    You touch the flame to the resin. The smoke goes up as far as your chin, and then it leans over toward the west wall, as if somebody had called it.
  smoke-shows-slot:
    You bring the censer close. The smoke lies down flat, slides under the edge of the linen hanging and goes into the wall. You lift the cloth. Behind it is a slot as wide as a hand, and beside the slot is a block with grease along its lower edge.
  smoke-goes-up:
    The smoke goes straight up.
  no-smoke:
    You have no smoke to do that with.
  plain-wall:
    The plaster is painted with a mat pattern in red and green, and Tia's linen hangs over the part beside the door. As far as you can see, it is a wall.
  slot-in-plain-sight:
    Now that you know where the slot is, you can't stop seeing it.
  block-slides:
    The block goes back without a sound, on grease. There is a space behind it as high as your waist, and cold air comes out, smelling of bread.
  block-is-back:
    It is as far back as it goes. The way lies west.
  ring-unread:
    A loop of rope, tied at the bottom, and inside it a loaf on a mat, and a heart. A ring like that belongs to a king. You know you have seen these two signs together, but not here and not this small.
  ring-known:
    [em:Hotepib.] The old king's name, forty years dead, over a list of people nobody has heard of.
  ring-drawn:
    You copy it onto the flake, a loop, a loaf on a mat, and a heart. The charcoal comes off all over your fingers.
  six-names:
    Six small names under a ring: Meru, Khui, Ipi, Heti, Nefu, Djau. No titles, no fathers. The lowest one still has dust in it.
  seven-names:
    There are seven now. Meru, Khui, Ipi, Heti, Nefu, Djau, and under them, Sebi. It was not there this afternoon.
  eight-names:
    Eight names: Meru, Khui, Ipi, Heti, Nefu, Djau, Sebi, Tjeti. Below the eighth, a space has been smoothed for one more, and left empty.
  flake-is-blank:
    There is nothing on the flake yet.
  rings-match:
    You hold the flake up against the stela. A loaf on a mat, and a heart. A loaf on a mat, and a heart. The ring on the false door says [em:Hotepib].
  rings-differ:
    Raised arms and a sun. You hold the flake beside it and then turn the flake upside down, but it is no good. This is a different king.
  nothing-to-draw-on:
    You have nothing to draw on.
  nothing-to-draw-with:
    You have nothing to draw with.
  not-worth-drawing:
    You are not good enough at drawing to make that worth the charcoal.
  compare-what:
    There is nothing on it to compare.
  no-ring-there:
    There is no ring on that.
  cannot-pour:
    That does not pour.
  not-here:
    This is not the place for it.
  no-water-here:
    There is no clean water here. The washing place is by the chapel.
  hands-washed:
    You rub the natron up to your elbows until it stings, and rinse. Your hands come up pink and clean.
  hor-catches-you:
    "Merit," says Hor, holding up his lamp. "Go home, girl. The dead don't like to be stared at while they eat." He walks you out to the forecourt by the elbow.
  hor-crosses:
    Hor crosses the court with his lamp, and gives you a nod that says he will be back.
  hor-goes-by:
    Lamplight comes along the wall, and stops. You can smell onions. "Good evening, lady," says Hor to the statue, and the light goes away again.
  night-falls:
    The red goes out of the doorway, and then the grey. It is night, and nobody knows where you are.
  nothing-stirs:
    You stand in front of the door and wait. Nothing comes. Whoever eats here will not do it with you standing there.
  bread-is-taken:
    Then the stone moves back. When you hold your breath there is nothing else to hear at all.

  hor-snores:
    Hor snores, and the palm roof trembles.
  hor-is-up:
    He is as awake as he gets.
  hor-wakes:
    You shake his foot. "I was listening," says Hor, sitting up. "You have to shut your eyes to do it properly. Ask me about the watch. Nobody ever asks me about the watch."
  hor-asleep-reply:
    Hor says something about onions, and rolls over.
  hor-watch-first:
    "Eleven years," says Hor. "Eleven years I have guarded this street, and nobody has stolen anything. People say that's because there is nothing left. I say it's me."
  hor-watch-second:
    "Except once I heard hammering. Little taps, under the ground, like a beetle with a trade. I told the overseer, and he told me to eat less at night." He scratches his neck. "Shall I go on?"
  hor-watch-last:
    "And that is the watch," says Hor. "You could put it all in a small jar."
  hor-says-more:
    "It comes from Khenu's end. At night, and only when there is no wind. I say good evening to the statue in there every round, just to be polite, and I'll tell you something else. The hammering stops while I say it."
  hor-nods-off:
    "Quite right," says Hor, and he is asleep before he has finished lying down.
  hor-wanders:
    "I had a donkey once that could count," says Hor, to nobody.
  hor-changes-back:
    "What I was going to say," says Hor, "was about the donkey."
  hor-on-names:
    "I can't read," says Hor. "I look at the birds in it."
  hor-on-ankhu:
    "He walked into me yesterday. In broad daylight, and me this size. I said nothing. You might want to say something."
  hor-on-tia:
    "Brings enough bread for a gang. I asked her if Khenu had company. She went white as her own thread."
  hor-on-nothing:
    "There's nobody up here but you, me and the dead."
  door-is-mortared:
    Hor hears you out, and he is wide awake now. He is not a cruel man. He says it is his duty four times on the way down the hill. Before noon there are masons in the offering chamber, and the slot is stopped with mortar, and nobody tells you what was found behind it.{br}In the evening you set out the bread before the false door. In the morning it is still there.
  ankhu-form:
    "Wash," says your father, and counts on his fingers. "Then smoke, so that he knows we have come. Then bread. Then beer. Then the words, when there is something for them to be about. Out of order, it is only a meal." He smiles at a place beside your ear.
  ankhu-names-same:
    "Five names below Khenu's," your father says. "There have always been five. His sons." He tilts his head. "Why? Has something changed?"
  ankhu-names-known:
    "Leave them where they are," he says. "Find out whose ring it is that stands above them. A king's name will tell us when."
  ankhu-is-told:
    Your father puts out a hand for the tree, and finds it. "Strangers," he says. "On Khenu's door. And I stood in front of it this morning and said that all was well." He is quiet. "Is there a name ring over them? Then find out which king. I can't... The light is bad in there."
  ankhu-is-soothed:
    "Good," says your father. He does not sound sure of it.
  ankhu-calls-after:
    "Merit?" he calls after you. "Has something changed?"
  ankhu-which-king:
    "There are a great many kings," says your father. "Read me the signs, when you are sure of them. Draw them, and hold them beside a ring that you know."
  ankhu-remembers:
    "Hotepib." Your father sits down. "I was a boy. They were cutting a gallery behind Khenu's tomb, nine quarrymen, and the roof came down. They closed it up. Nobody made offerings, because nobody would say whose fault it was." He turns something over in his mind. "Merit, whatever is behind that wall will not talk to a girl with a lamp. My seal is on the chest. I lift it. Take the leopard skin, and wear it as if you were me."
  ankhu-skin-no:
    "The skin is for speaking with the dead," says your father. "Have you something to say to them?"
  ankhu-skin-yes:
    "It is heavier than it looks," says your father. "Stand up straight in it."
  ankhu-rockfall-no:
    "That was a long time ago," says your father, "and I don't know why you ask."
  ankhu-rockfall-yes:
    "Nine of them. I used to know their names. Tia's brother was the youngest, he carried the water."
  ankhu-eyes-no:
    "My eyes are perfectly good," your father tells the tree.
  ankhu-eyes-yes:
    "I can see light, and which way it comes from," he says. "I know the chapel by the number of steps. I was going to tell you after the festival. I have been going to tell you after the festival for two years."
  ankhu-cannot-see:
    Your father takes it, turns it over twice, and gives it back. "Very nice," he says. "What is it?"
  ankhu-on-tia:
    "She leaves too much. I have told her that Khenu was only one man."
  ankhu-on-hor:
    "He walks round once, at dusk, and tells everyone about it for a day. He looks in every corner but he only looks at the height of his own eyes."
  ankhu-on-khenu:
    "A dull man, by all accounts. He left a good field to pay for his bread, and so here we are."
  ankhu-on-stranger:
    "If he breathes, he is hungry. If he does not, he is still hungry. That is the whole of our trade, Merit."
  ankhu-arrives:
    Your father comes in with one hand on the wall, counting under his breath. "Forty-one," he says, and stops exactly in front of the false door. "Who is here?"
  tia-lies:
    "Khenu was a big man," says Tia, much too fast. "He'd want a lot of bread. That's all. That's all it is."
  tia-nearly:
    "You asked me that," says Tia. "Ask me something else. Ask me what you've really come about." She looks as if she would pay you to do it. "What have you seen on that door?"
  tia-bread-now:
    "Two loaves a day for forty years," says Tia. "He says I burn the bottoms."
  tia-not-yet:
    "Names?" says Tia, and the shuttle goes through crooked. "I don't go in to look at the door. I only leave the bread."
  tia-tells:
    You tell her about the names, one after another, and at the fourth she begins to say them with you. "I couldn't," she says. "I couldn't say it, and I couldn't stop baking." She unwinds a band from her own waist. "I wove it the year they fell. There are nine. You will need all nine. One of them is still hungry, Merit. He's my brother."
  tia-names-now:
    "Eight on the door," says Tia, "and nine on the band. He's left himself till last. He would."
  tia-keeps-band:
    Tia puts her hand flat over the blue band at her waist. "This? It's only a belt."
  tia-gave-band:
    "Keep it until it's been read," says Tia.
  tia-who:
    "Who's been talking to you?" says Tia, very low.
  tia-on-iru:
    "Iru. He was fourteen. By the time he'd dug his way out they had already stopped his ration, and you can't be put back on the list of the living, there's no form for it. He won't answer to it now. You'd have to say it to him as if you had it in writing."
  tia-on-cloth:
    "White on white," says Tia. "You have to know it's there."
  tia-on-ankhu:
    "He thanked the loom yesterday," says Tia. "Good and polite, he was. I was standing behind him."
  tia-on-hor:
    "He could sleep in a drum."
  stranger-turns-away:
    The old man looks at your bare arms and your lamp, and turns his face to the wall. You might as well be talking to it.
  stranger-on-bread:
    "He Who Is Over the Bread at Evening does not complain," he says. "The bottoms are burnt."
  stranger-on-names:
    "The Scribe of the Nine has cut eight," he says. "The ninth is not dead enough. The eight have eaten since I cut them. I hear them."
  stranger-on-tia:
    For a moment there is no title. "She was seven," he says. Then he is stone again.
  stranger-on-king:
    "The Overseer of Nothing served under Hotepib, life, prosperity, health. A quarter of a loaf a day, and sandals once a year."
  stranger-half-turns:
    His shoulders move. But anybody might pick a name up somewhere, and you have nothing to show that it is his. He waits, and then he is a wall again.
  stranger-is-called:
    You hold the band up to the lamp and read the ninth name aloud. [em:Iru.]{br}Nothing happens for as long as it takes to breathe in. Then the old man turns round. He puts one finger on the blue thread. "I carried the water," he says.{br}Up the chimney, over the broken stone, the sky has gone the colour of the inside of a shell. He gets to his feet and starts for the door.
  stranger-comes-out:
    The old man backs out of the wall on his hands and knees, stands up, and looks at the false door from the front. "I got the sixth one crooked," he says.
  stranger-once-is-enough:
    "I heard you," says Iru. "I heard you the first time. Give me a moment."
  stranger-not-him:
    "He is fed," says the old man. "He has a place on the door. Ask for another."
  stranger-laughs:
    "Khenu sends nobody. Khenu has been dead for eighty years, and he never once finished his crusts."
  stranger-knows-ankhu:
    "He Who Counts His Steps," says the old man. "He went by the slot this morning with his hand on the wall. He told me that all was well."
  stranger-respects:
    "Then you are the first," he says.
  not-asleep:
    There is nobody asleep there.
  nobody-answers:
    You say it. The name goes out and does not come back.
  names-missing-one:
    You could read eight of them off the door. There were nine. It would be worse than saying nothing.
  not-as-a-girl:
    You open your mouth, and feel your own bare shoulders. This wants a priest, or the skin of one.
  ninth-not-here:
    The last name has to be answered, and there is nobody here to answer to it.
  father-not-here:
    Not without your father. He has been saying the wrong words to this door for two years, and he should hear the right ones.
  names-spoken:
    You lift your hands, with the claws of the leopard clicking at your wrists, and you say what has not been said for forty years. [em:An offering which the king gives, bread and beer, for the spirit of Meru. For the spirit of Khui. For Ipi, for Heti, for Nefu, for Djau. For Sebi. For Tjeti.] The smoke stands still.{br}"Iru," you say.{br}"Here," says Iru.{br}Your father turns his face to the voice, and for once he is looking straight at it. "Then you had better come to breakfast," he says.

before the game starts
  change the player to Merit
