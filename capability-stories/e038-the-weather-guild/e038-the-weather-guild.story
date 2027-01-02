story
  title: The Weather Guild
  id: e038-the-weather-guild
  story-version: 0.1.0
  ifid: F5C8DFBA-31A4-4F92-A129-EC9ED09F3D49
  states: early, noisy
  authors:
    The Chord Elegance Corpus
  description: A storm has been delivered to the wrong address.
  prologue:
    Weather is ordered here, billed here, and sent out from here, and most days it arrives where it should. This morning a large storm, promised to the dry farms of Long Fallow, was delivered to a wedding in Long Hallow.

    Nobody senior did it. Everybody senior has explained this to you. You are a journeyman of small rains, you own one jar, and you have been told to call the storm back and see it sent on.
  on every turn while storm-can-come
    win storm-delivered when the player is in the Beacon Tower
    win storm-delivered-below when the player is not in the Beacon Tower

  on every turn while noisy and the player is in the Heights and one chance in 10
    play sound thunder-roll
    phrase thunder-above
  on every turn while noisy and the player is not in the Heights and one chance in 18
    phrase thunder-below

define image guildhall from "images/guildhall.png"
define sound thunder-roll from "audio/thunder.wav"
define sound counter-bell-note from "audio/bell.wav"

when the game starts
  show-prologue
  show-banner
  do-first-look

## The storm comes home when all of these hold, in whatever order they came about.

define condition dials-right: the province dial is four and the valley dial is seven and the parish dial is two
define condition storm-can-come: the beacon is lit and dials-right and the knotted cord is spent and the storm is homesick
define condition light-in-hand: the player has the lantern and the lantern is lit

define sequence news from Long Hallow
  at turn 1
    show image guildhall
  3 turns later
    phrase news-bunting
  12 turns later
    phrase news-marquee
  12 turns later
    phrase news-cake
  12 turns later
    phrase news-bandstand
    change the story to noisy

create the Lower House
  a region

create the Cloister
  a region

create the Heights
  a region

  after the player entering, once
    phrase heights-cold

define phrase thunder-below, randomly
  Something a long way down the valley says boom, and is pleased with it.
or
  The windows hum in their frames for a moment and stop.
or
  Far off, a roll of thunder does the same thing twice because it liked it the first time.

define phrase thunder-above, randomly
  Thunder comes up the mountain and goes twice round the roof.
or
  The whole upper house shivers. Dust falls from a beam.
or
  A long peal rolls under the floor and out the other side.

create the Cable Landing aka landing
  a room
  in the Lower House
  north to the Forecourt

  A plank platform juts out over nothing, with a cable running down from it into white cloud. The basket hangs at the lip and creaks. The guildhall forecourt is north.

create a cable aka wheel
  a thing, singular, scenery
  in the Cable Landing

  A steel rope as thick as your arm. It goes into the cloud and does not come out anywhere you can see.

create a basket
  a container, singular, scenery
  in the Cable Landing

  It takes invoices down and brings complaints up.

  on the player entering
    refuse basket-not-now

create a wet sock aka sock
  a thing, singular
  in the basket

  A man's dress sock, soaked through. The label says: THIS WAS AT A WEDDING.

create a cloud aka clouds, sky, valley
  a thing, singular, scenery
  in the Cable Landing and the Gale Gallery and the Beacon Tower

  White, level, and the size of a county. Something is flickering underneath it, to the south.

create a lantern aka lamp
  a thing, singular, light-source, guild-issue, starts unlit
  in the Cable Landing

  The landing lantern, a square brass one with a self-striking wick.

create the Forecourt
  a room
  in the Lower House
  north to the Hall of Enquiries

  A paved yard under the front of the guildhall. Over the north door the motto is cut in stone, and a weathercock stands on the gutter above it, facing the wall. The cable landing is south.

create a motto
  a thing, singular of mottoes, scenery
  in the Forecourt

  WHATEVER YOU ORDERED.

create a weathercock
  a thing, singular, scenery
  in the Forecourt

  He has been facing the wall since this morning. It is hard not to read something into it.

create the Hall of Enquiries aka enquiries
  a room
  in the Lower House
  west to the Counting Room
  east to the Forms Office
  north to the Cloister Walk

  A high cold hall with benches for people who are waiting for weather. A slate gives the day's deliveries. The Counting Room is west, the Forms Office east, and the Cloister Walk north. The front door is south.

create a slate aka deliveries
  a thing, singular, scenery, readable with text "MIST, light, to the Abbey. DELIVERED. FROST, one night, to Sloe Bottom. DELIVERED. STORM, large, to Long Fallow. DELIVERED. The last word has been rubbed out, written in again, and underlined."
  in the Hall of Enquiries

  Three deliveries are chalked on it. The third is a storm.

create some benches
  a thing, plural of bench, scenery
  in the Hall of Enquiries

  Oak, and polished by generations of farmers sliding along one place.

create the Counting Room
  a room
  in the Lower House
  north to the Archive of Orders

  Weather is billed from here. A desk the length of a boat is covered in invoices, and every one of them has a paperweight, because of the draughts. The Archive is north and the hall is east.

create a long desk aka desk
  a supporter, singular, scenery
  in the Counting Room

  Ink, blotters, and a great many paperweights shaped like small dead clouds.

create an invoice
  a thing, singular, readable with text "To the farmers of LONG FALLOW, in the Barrow valley. One storm, large, with thunder. PAID IN FULL, in small coins."
  on the long desk

  A bill for a storm, in a careful copying hand.

create some paperweights aka paperweight
  a thing, plural, scenery
  in the Counting Room

  Lead clouds. They are heavier than the real kind and get about less.

create the Archive of Orders aka archive
  a room
  in the Lower House

  Shelves of old weather, tied up in tape by year. By the door a tall brass spike holds this week's orders, one on top of another. The Counting Room is south.

create some shelves aka tape
  a thing, plural of shelf, scenery
  in the Archive of Orders

  Forty years of drizzle, mostly. The good storms are filed separately and have been signed for.

create a brass spike aka spike
  a supporter, singular, scenery
  in the Archive of Orders

  A spike for orders that have been dealt with.

create a docket aka order
  a thing, singular, guild-issue, readable with text "ONE STORM, LARGE. For: the farms at Long Fallow. Address for the dials: province FOUR, valley SEVEN, parish TWO."
  on the brass spike

  The order for the storm. The writing is small and slopes, and the last figure of the address has a curl on it. In a hurry, without his spectacles, somebody proud might take that two for a five.

create the Forms Office
  a room
  in the Lower House
  north to the Stationery Store

  A long room cut in half by a counter. On this side there is a mat to stand on and a counter bell. On the other side is everything else. A door north goes to the Stationery Store, and the hall is west.

create a rubber stamp aka stamp
  a thing, singular, scenery
  in the Forms Office

  It is on a chain, and the chain is on Umber.

create a counter
  a supporter, singular, scenery
  in the Forms Office

  Worn in two places, where elbows go.

create a mat
  a thing, singular, scenery
  in the Forms Office

  It says PLEASE RING, and under that, in smaller letters, ONCE.

create the Stationery Store aka store
  a room
  in the Lower House

  A narrow closet lined with pigeonholes, each with its own form and its own smell of paste. The labels run from A, Abatement, to Z, Zephyrs, Loss Of. The office is south.

create some pigeonholes aka pigeonhole, labels
  a supporter, plural, scenery
  in the Stationery Store

  Most of them are full. R, Recall, has a cobweb over it and one form inside, since nobody here has ever sent a thing to the wrong place.

create a recall form aka form
  a thing, singular
  on the pigeonholes
  states: blank, signed, stamped

  FORM OF RECALL, in triplicate, for the calling back of one storm.

  phrase detail while the recall form is blank:
    The line for the Guildmaster's signature is empty.
  phrase detail while the recall form is signed:
    Hale has signed it, large. Under "reason" it says: wind.
  phrase detail while the recall form is stamped:
    It is signed and stamped, and there is nothing left to do to it.

create the Cloister Walk aka walk
  a room
  in the Cloister
  west to the Refectory
  east to the Rain Loft
  north to the Winding Stair

  A covered walk round a square of grass that gets exactly the rain it needs. The refectory is west and your own rain loft is east. The Winding Stair starts at the north side, and the hall is south.

create a grass
  a thing, singular, scenery
  in the Cloister Walk

  Your work. Four minutes of fine drizzle, every second evening.

create the Refectory
  a room
  in the Cloister
  west to the Kitchen

  One long table, laid for people who have all found reasons not to be here. The message pipe over the hearth is dripping. The kitchen is west and the walk is east.

create a table
  a supporter, singular, scenery
  in the Refectory

  Twenty places, and twenty napkins folded like fair-weather clouds.

create an oatcake
  a thing, singular, edible
  on the table

  A dry oatcake, of the sort that is good for you.

create a message pipe aka pipe
  a thing, singular, scenery
  in the Refectory and the Cable Landing and the Forecourt and the Hall of Enquiries and the Counting Room and the Archive of Orders and the Forms Office and the Stationery Store and the Cloister Walk and the Kitchen and the Snow Cellar and the Airing Cupboard and the Rain Loft and the Cistern and the Winding Stair and the Upper Landing and the Guildmaster's Study and the Rope Walk and the Knot Room and the Sending Room and the Listening Room

  One of the brass pipes that carry messages about the house. This morning they carry water too.

create the Kitchen
  a room
  in the Cloister
  north to the Airing Cupboard
  down to the Snow Cellar

  Copper pans, a scrubbed floor, and an iron range going like a furnace. A low door north is the Airing Cupboard, and steps go down to the Snow Cellar. The refectory is east.

create some pans aka pan
  a thing, plural, scenery
  in the Kitchen

  You could comb your hair in any of them.

create an iron range aka range, stove
  a supporter, singular, scenery
  in the Kitchen

  It is red at the edges. Bessamy cooks everything on it fast.

create the Snow Cellar
  a room
  in the Cloister

  A stone vault where last winter is kept for the summer trade. A snowdrift fills the far end, clean and blue. The steps go up to the kitchen.

create a snowdrift aka snow, drift
  a thing, singular, scenery
  in the Snow Cellar

  Good dry snow. It squeaks when you lean on it.

  on the player taking
    refuse snow-in-hands

create the Airing Cupboard aka cupboard
  a room
  in the Cloister

  A closet with a warm pipe running round it, just big enough to stand in. Slatted racks hold the guild's linen and a few small clouds that got damp. It is as warm as a sleeping cat. The kitchen is south.

create a slatted rack aka rack, racks
  a supporter, singular, scenery
  in the Airing Cupboard

  Warm wood. There is a space on it about the size of a jar.

create some small clouds aka linen
  a thing, plural, scenery
  in the Airing Cupboard

  They are asleep between the sheets.

create the Rain Loft aka loft
  a room
  in the Cloister
  down to the Cistern

  Your workshop is a slope-roofed room with one good window, a bench and a row of sieves graded by drop. A ladder goes down to the Cistern, and the walk is west.

create a workbench aka bench
  a supporter, singular, scenery
  in the Rain Loft

  Yours. It has rings on it from other jars.

create some sieves
  a thing, plural of sieve, scenery
  in the Rain Loft

  Mizzle, drizzle, shower. There is a hook for a fourth sieve and you have never been given one.

create a rain jar aka jar
  a thing, singular, guild-issue, warmable
  on the workbench
  states, reversible: empty, snowy, rainy

  Your own jar, thick green glass with a ground stopper. It holds one small rain.

  phrase detail while the rain jar is empty:
    There is nothing in it.
  phrase detail while the rain jar is snowy:
    It is packed with snow.
  phrase detail while the rain jar is rainy:
    It is raining in there, finely and steadily, from the stopper to the base.

  on every turn while the rain jar is snowy and the rain jar is on the iron range
    change the rain jar to empty
    phrase jar-boils

  on every turn while the rain jar is snowy and the rain jar is on the slatted rack
    change the rain jar to rainy
    phrase jar-rains

create a handbook aka book
  a thing, singular, guild-issue, readable with text "The Journeyman's Handbook. Consult it about snow, knots, dials, forms or the beacon."
  on the workbench

  The Journeyman's Handbook, with your thumbprints on the chapter about drizzle.

define topics for the handbook
  about "snow", "rain", "jars": phrase book-snow
  about "knots", "winds", "cord", "wind": phrase book-knots
  about "dials", "sending dials", "addresses": phrase book-dials
  about "forms", "recall", "form": phrase book-forms
  about "beacon", "light", "lamp": phrase book-beacon

create an oilskin aka coat
  a thing, singular, wearable
  in the Rain Loft

  A journeyman's oilskin, yellow once.

create the Cistern
  a room
  in the Cloister

  A round brick tank that should have a foot of rain in it. It has a puddle and a frog. The storm took the rest along with it when it left. The ladder goes up to your loft.

create a frog aka puddle
  a thing, singular, scenery
  in the Cistern

  The frog looks at you as if you were the person to complain to.

create the Winding Stair aka stair
  a room
  in the Heights
  up to the Upper Landing

  A stone stair goes round and up inside the tower. The windows are only slots, and the air through them is thin. The landing is up, and the walk is south.

create the Upper Landing
  a room
  in the Heights
  west to the Guildmaster's Study
  east to the Rope Walk
  north to the Sending Room

  Bare boards, a brass rail, and four ways to go. The Guildmaster's Study is west, behind the only polished door in the house. The Rope Walk is east and the Sending Room north. The stair goes down.

create the Guildmaster's Study aka study
  a room
  in the Heights

  A carpet, a fire, and a great many framed letters of thanks. The desk is placed so that the light comes from behind it. The door is east.

create some framed letters aka letters, thanks
  a thing, plural, scenery
  in the Guildmaster's Study

  Forty of them, all polite. One is from a man thanking the guild for stopping.

create a writing desk aka desk
  a supporter, singular, scenery
  in the Guildmaster's Study

  Nothing is on it that might be asked about, except a pair of spectacles.

create some spectacles
  a thing, plural, scenery
  in the Guildmaster's Study

  Small, gold, and folded. You need them for reading curly figures. Hale does not need them for anything, he says.

create the Rope Walk
  a room
  in the Heights
  east to the Knot Room
  north to the Gale Gallery

  A long, low room where cord is made for the wind-keepers. A verse is painted along the wall in letters a foot high. The Knot Room is east, a door north says GALLERY, and the landing is west.

create a painted verse aka verse, wall
  a thing, singular, scenery, readable with text "Untie the SOFT one, let her go. The STEADY next, to learn to blow. The STRONG one last, and stand down low."
  in the Rope Walk

  The paint has been renewed every year for a very long time. You could read it.

create the Knot Room
  a room
  in the Heights

  Cords hang from every beam, hundreds of them, knotted at intervals and all stirring a little, though the air is still. The Rope Walk is west.

create some paper tags aka tags, names
  a thing, plural, scenery
  in the Knot Room

  "Gerald." "Small Westerly." "Do Not Shake."

create some hanging cords aka cords, beams
  a thing, plural, scenery
  in the Knot Room

  A breeze from Tuesday. Half a gale, slightly used. Each has a paper tag and a name.

create the Gale Gallery aka gallery
  a room
  in the Heights

  An open balcony on the north face, with a rail and no glass. The cloud lies below you, solid from here to the south. Anything let go here goes a long way. The Rope Walk is south.

create a rail
  a thing, singular, scenery
  in the Gale Gallery

  Cold iron, polished by people holding on.

create the Sending Room
  a room
  in the Heights
  west to the Listening Room
  up to the Lamp Stair
  up is blocked while not light-in-hand and the beacon is not lit: barked-shins

  A square room full of brass. In the middle a glass case covers the three sending dials, and a needle as long as a fishing rod points at a map on the wall. The Listening Room is west, the landing is south, and a stair goes up into the dark.

create a needle aka map
  a thing, singular, scenery
  in the Sending Room

  The map has every parish that ever paid. The needle shows where the next thing sent will go.

  phrase detail while dials-right:
    It points to Long Fallow.
  phrase detail while not dials-right:
    It points somewhere that is not Long Fallow.

create a glass case aka case
  a container, singular, scenery, openable, transparent, lockable with the brass key, starts locked
  in the Sending Room

  Thick glass, with a brass lock.

create a brass key aka key
  a thing, singular, guild-issue

  A small brass key with a paper tag: DIALS. SIGNED FOR.

create a province dial
  a thing, singular, scenery, sending-dial, settable
  in the glass case
  states, reversible: one, two, three, four, five, six, seven, eight, nine

  The first dial, lettered from ONE to NINE in words.

  on the player setting to one
    change the province dial to one

  on the player setting to two
    change the province dial to two

  on the player setting to three
    change the province dial to three

  on the player setting to four
    change the province dial to four

  on the player setting to five
    change the province dial to five

  on the player setting to six
    change the province dial to six

  on the player setting to seven
    change the province dial to seven

  on the player setting to eight
    change the province dial to eight

  on the player setting to nine
    change the province dial to nine

create a valley dial
  a thing, singular, scenery, sending-dial, settable
  in the glass case
  states, reversible: one, two, three, four, five, six, seven, eight, nine

  The second dial, lettered from ONE to NINE in words.

  on the player setting to one
    change the valley dial to one

  on the player setting to two
    change the valley dial to two

  on the player setting to three
    change the valley dial to three

  on the player setting to four
    change the valley dial to four

  on the player setting to five
    change the valley dial to five

  on the player setting to six
    change the valley dial to six

  on the player setting to seven
    change the valley dial to seven

  on the player setting to eight
    change the valley dial to eight

  on the player setting to nine
    change the valley dial to nine

create a parish dial
  a thing, singular, scenery, sending-dial, settable
  in the glass case
  states, reversible: one, two, three, four, five, six, seven, eight, nine

  The third dial, lettered from ONE to NINE in words.

  on the player setting to one
    change the parish dial to one

  on the player setting to two
    change the parish dial to two

  on the player setting to three
    change the parish dial to three

  on the player setting to four
    change the parish dial to four

  on the player setting to five
    change the parish dial to five

  on the player setting to six
    change the parish dial to six

  on the player setting to seven
    change the parish dial to seven

  on the player setting to eight
    change the parish dial to eight

  on the player setting to nine
    change the parish dial to nine

define trait sending-dial
  after the player examining
    phrase dial-stands with figure = its state

  after the player setting
    phrase needle-true when dials-right
    phrase needle-astray when not dials-right

create the Listening Room
  a room
  in the Heights

  A small padded room, quite dark blue. The mouth of a great horn comes out of the wall at the height of your face, and through it you can hear the weather wherever the weather is. The Sending Room is east.

create a great horn aka horn
  a thing, singular, scenery
  in the Listening Room

  Brass, and wide enough to put your head in. You can hear thunder in it, and a band trying to play, and somebody laughing who is not a person. You could talk to the storm through it.

create the Lamp Stair
  a room, dark while not light-in-hand and the beacon is not lit
  in the Heights
  up to the Beacon Tower

  Iron steps go up the inside of the last tower, each one a different height. The beacon is above and the Sending Room below.

create the Beacon Tower aka tower
  a room
  in the Heights
  down to the Lamp Stair
  down is blocked while not light-in-hand and the beacon is not lit: dark-below

  The top of the house is a ring of windows round one enormous lamp. Cloud goes away from you in every direction. The stair is below.

create a beacon
  a thing, singular, scenery, light-source, rain-burning, starts unlit
  in the Beacon Tower
  states: dry, filled

  The guild's beacon, a glass bowl as wide as a cartwheel with a silver wick. It burns rain, which gives the only light a storm can see.

  phrase detail while the beacon is dry:
    The bowl is dry.
  phrase detail while the beacon is lit:
    It is burning, blue-white and quite silent.

  on the player lighting while the beacon is not filled
    refuse beacon-dry

  on the player lighting while the beacon is lit
    refuse beacon-burning-already

  after the player lighting
    phrase beacon-catches
    phrase wants-dials when not dials-right
    phrase wants-road when the knotted cord is not spent
    phrase wants-storm when the storm is not homesick

  on the player extinguishing while the beacon is lit
    refuse beacon-stays-lit

create the journeyman
  a person
  playable
  starts in the Cable Landing

  You are a journeyman of small rains, damp at the cuffs.

## Only Hale and Umber have any business with paper. Nobody else will take it, or anything.

define trait hands-full
  on the player giving
    refuse no-hands-free

## Tools the player cannot do without are kept out of other people's hands.

define trait guild-issue
  on the player giving
    refuse keep-your-tools

define trait rain-burning
  on the player pouring, filling while not the player has the rain jar
    refuse nothing-to-pour

  on the player pouring, filling while the rain jar is not rainy
    refuse jar-not-rain

  on the player pouring, filling while it is filled
    refuse beacon-full

  on the player pouring, filling while it is not filled
    change it to filled
    change the rain jar to empty
    phrase beacon-filled

define action pouring
  grammar
    pour [the] rain into the target
    pour [the] rain in the target
    pour the source into the target
    pour the source in the target
  the target must be reachable
  the source must be held
  default responses
    no answer:
      phrase cannot-pour

define action filling
  grammar
    fill the target
    fill the target with [the] snow
    fill the target with [the] rain
    put [the] snow in the target
    put [the] snow into the target
    scoop [the] snow into the target
  the target must be reachable
  default responses
    no answer:
      phrase cannot-fill

define action warming
  grammar
    warm or heat or melt the target
  the target must be reachable
  default responses
    no answer:
      phrase cannot-warm

define action praising
  grammar
    praise or flatter or compliment or admire the target
    apologise or apologize to the target
  the target must be visible
  default responses
    no answer:
      phrase cannot-praise

define action scolding
  grammar
    scold or accuse or blame the target
    tell the target off
    tell off the target
  the target must be visible
  default responses
    no answer:
      phrase cannot-scold

extend action pushing
  grammar
    ring or strike the target

remove from action attacking
  strike the target

create a counter bell aka bell
  a thing, singular, scenery, summoning, ringable
  on the counter

  A brass push-bell with a worn button.

define trait ringable
  on the player pushing
    play sound counter-bell-note
    phrase bell-rings

define trait summoning
  after the player pushing
    phrase umber-looks-up when Umber is busy
    phrase umber-winces when Umber is attentive
    change Umber to attentive

## Umber: the bell first, then the paper.

create Umber aka clerk, clerk umber
  a person, stubborn, honest
  pronouns he
  in the Forms Office
  mood calm
  never lies
  never breaks a promise
  answers honestly
  states, reversible: busy, attentive

  Clerk Umber is a long grey man behind the counter, with sleeves protected by other sleeves. A rubber stamp hangs from his waistcoat on a chain.

  on the player giving the recall form while Umber is busy
    refuse umber-does-not-see

  on the player giving the recall form while the recall form is blank
    refuse umber-unsigned

  on the player giving the recall form while the recall form is stamped
    refuse umber-already

  after the player giving the recall form
    change the recall form to stamped
    move the recall form to the player
    move the brass key to the player
    change Umber to busy
    phrase umber-stamps

define manner for Umber
  when Umber is calm:
    beat "He squares a sheet of paper against the edge of the counter."
    beat "He looks at the clock, which is right."

define greetings for Umber
  first time:
    phrase umber-hello
  on return:
    phrase umber-again

define topics for Umber
  about "recall form", "form", "forms", "recall", "storm": phrase umber-form
  about "key", "brass key", "dials", "sending dials", "glass case": phrase umber-key
  about "bell", "custom", "ringing": phrase umber-bell
  about "hale", "guildmaster", "signature": phrase umber-hale
  about "mistake", "who did it", "who set the dials": phrase umber-mistake

## Hale: he will sign for the wind's fault and never for his own.

create Hale aka guildmaster, guildmaster hale
  a person, very vain, stubborn, proud
  pronouns he
  in the Guildmaster's Study
  mood calm
  temperament honor over duty
  honor before anyone
  knows the-wrong-dial, witnessed, certain
  states, reversible: guarded, excused, offended

  influence authority, passive, room
    phrase osk-shrinks on witnessed

  Guildmaster Hale is upright, silver and beautifully pressed, and stands as if somebody were about to unveil him. His spectacles are on the desk, where he can deny them.

  phrase detail while Hale is offended:
    He has turned his shoulder to you.

  on the player giving the recall form while Hale is offended
    refuse hale-offended-still

  on the player giving the recall form while Hale is guarded
    refuse hale-nothing-to-recall

  on the player giving the recall form while the recall form is not blank
    refuse hale-signed-already

  after the player giving the recall form
    change the recall form to signed
    move the recall form to the player
    phrase hale-signs

  on the player showing the recall form
    refuse hale-hand-it-over

  on the player saying sorry
    change Hale to guarded when Hale is offended
    phrase hale-accepts-apology

define trait proud
  on the player praising
    phrase hale-thaws when Hale is offended
    phrase hale-agrees when Hale is not offended
    change Hale to guarded when Hale is offended

  on the player scolding
    change Hale to offended
    phrase hale-takes-offence

define greetings for Hale
  first time:
    phrase hale-hello
  on return:
    phrase hale-again

define topics for Hale
  about "wind", "winds":
    phrase hale-wind-late when Hale is offended
    phrase hale-wind when Hale is not offended
    change Hale to excused when Hale is not offended
  about "mistake", "his mistake", "error", "dials", "who set the dials", "spectacles", "wrong address", "address":
    change Hale to offended
    phrase hale-takes-offence
  about "recall form", "form", "signature", "signing", "recall", "storm":
    phrase hale-offended-still when Hale is offended
    phrase hale-nothing-to-recall when Hale is guarded
    phrase hale-ready when Hale is excused
  about "letters", "framed letters", "thanks", "his work":
    phrase hale-thaws when Hale is offended
    phrase hale-agrees when Hale is not offended
    change Hale to guarded when Hale is offended

create Osk aka boy, page
  a person, cowardly, hands-full
  pronouns he
  in the Guildmaster's Study
  mood nervous
  feels wary of Hale

  Osk is the page, about eleven, holding an inkwell in both hands because he was told to at breakfast.

define greetings for Osk
  first time:
    phrase osk-hello

define topics for Osk
  about "hale", "guildmaster": phrase osk-hale
  about "storm", "wind", "blame": phrase osk-wind
  about "ink", "inkwell": phrase osk-ink

create an inkwell aka ink
  a thing, singular of inkwells, scenery
  in the Guildmaster's Study

  Full to the brim. Osk is watching it and nothing else.

## Tansy: she lends the cord to somebody who thinks the winds mind.

create Tansy
  a person, loyal, honest, hands-full
  pronouns she
  in the Knot Room
  mood nervous
  feels wary of the player
  knows the-wrong-dial, witnessed, certain
  never betrays a confidence
  states: doubtful, trusting

  Tansy is small and brown and stands a little sideways, one hand resting on the nearest cord to keep it calm.

  phrase detail while Tansy is trusting:
    She nods to you when you look at her.

define greetings for Tansy
  first time:
    phrase tansy-hello
    Tansy asks wind-question
  on return:
    phrase tansy-again

define topics for Tansy
  about "cord", "knots", "knotted cord", "winds", "wind", "borrowing a wind", "road":
    phrase tansy-asks when Tansy is doubtful
    phrase tansy-on-knots when Tansy is trusting
    Tansy asks wind-question
  about "hale", "guildmaster", "dials", "mistake", "who set the dials":
    phrase tansy-will-not-say when Tansy is doubtful
    phrase tansy-tells when Tansy is trusting
  about "storm": phrase tansy-storm

define exchange wind-question for Tansy, assertive
  answer "yes", "yes they do", "they do", "they mind", "of course":
    phrase tansy-lends when Tansy is doubtful
    move the knotted cord to the player when Tansy is doubtful
    phrase tansy-pleased when Tansy is trusting
    change Tansy to trusting
  answer "no", "no they do not", "they do not", "they don't", "of course not":
    phrase tansy-closes when Tansy is doubtful
    phrase tansy-hurt when Tansy is trusting
  on silence:
    phrase tansy-waits

remove from action untying
  untie the item

define action loosening
  grammar
    untie or undo or unknot or loosen the target
  the target must be reachable
  default responses
    no answer:
      phrase cannot-untie

define trait wind-knot
  on the player loosening while the player is not in the Gale Gallery
    refuse not-indoors

## One cord, three winds. How far the untying has got is a fact about the cord.

create a knotted cord aka cord
  a supporter, singular, guild-issue
  states, reversible: bound, softened, steadied, spent

  A yard of grey cord with three knots in it: one white, one grey, one black.

  phrase detail while the knotted cord is softened:
    The white knot is out.
  phrase detail while the knotted cord is steadied:
    Only the black knot is left, and it is straining.
  phrase detail while the knotted cord is spent:
    It is only string now.

create a white knot
  a thing, singular, scenery, wind-knot
  on the knotted cord

  Loose and light. It feels like a breath on your fingers.

  on the player examining
    phrase knot-is-out when the knotted cord is not bound

  after the player loosening
    phrase white-goes when the knotted cord is bound
    phrase knot-is-out when the knotted cord is not bound
    change the knotted cord to softened when the knotted cord is bound

create a grey knot
  a thing, singular, scenery, wind-knot
  on the knotted cord

  Firm and even, and pulling a little to the east.

  on the player examining
    phrase knot-is-out when the knotted cord is steadied or the knotted cord is spent

  after the player loosening
    phrase knot-is-out when the knotted cord is steadied or the knotted cord is spent
    phrase grey-goes when the knotted cord is softened
    phrase winds-snap-back when the knotted cord is bound
    change the knotted cord to steadied when the knotted cord is softened

create a black knot
  a thing, singular, scenery, wind-knot
  on the knotted cord

  Hard as a nut, and humming.

  on the player examining
    phrase knot-is-out when the knotted cord is spent

  after the player loosening
    phrase knot-is-out when the knotted cord is spent
    phrase winds-snap-back when the knotted cord is bound or the knotted cord is softened
    phrase black-goes when the knotted cord is steadied
    phrase road-while-lit when the knotted cord is steadied and the beacon is lit
    change the knotted cord to bound when the knotted cord is softened
    change the knotted cord to spent when the knotted cord is steadied

create Bessamy aka cook
  a person, generous, hands-full
  pronouns she
  in the Kitchen
  mood content

  Bessamy is the cook, broad and unhurried, and she has flour up to the elbow and an opinion on everybody.

define greetings for Bessamy
  first time:
    phrase bessamy-hello
  on return:
    phrase bessamy-again

define topics for Bessamy
  about "snow", "jar", "rain", "melting", "range", "airing cupboard": phrase bessamy-snow
  about "hale", "guildmaster", "signature": phrase bessamy-hale
  about "umber", "clerk umber", "forms", "form", "bell": phrase bessamy-umber
  about "tansy", "winds", "knots": phrase bessamy-tansy
  about "storm": phrase bessamy-storm
  about "beacon", "lantern", "stair": phrase bessamy-beacon

## The storm is young. What it feels decides whether it listens.

define mood blithe like cheerful, but brighter

create the storm
  a person, scenery, impulsive, curious, scolded-easily, hands-full
  pronouns it
  in the Listening Room
  mood blithe
  states, reversible: gleeful, sulky, homesick

  You cannot see it. It is forty miles away, in the horn, and very loud.

  phrase detail while the storm is gleeful:
    It is having the best day of its life.
  phrase detail while the storm is sulky:
    It is muttering.
  phrase detail while the storm is homesick:
    It has gone quiet, and keeps asking which way.

define trait scolded-easily
  on the player scolding
    change the storm to sulky
    phrase storm-sulks

  on the player praising
    phrase storm-praised
    change the storm to gleeful when the storm is sulky

define manner for the storm
  when the storm is gleeful:
    beat "Something large falls over at the other end, and it laughs."
    beat "Rain goes past the horn sideways."
  when the storm is sulky:
    voice flat

define greetings for the storm
  first time:
    phrase storm-hello-again
  on return:
    phrase storm-hello-again

define conversation the-party for the storm, passive
  opens when the storm is gleeful
  beat, when the storm is gleeful:
    phrase storm-hello
  beat, when the storm is gleeful:
    phrase storm-tells-bunting
  beat, when the storm is gleeful:
    phrase storm-tells-marquee
  beat, when the storm is gleeful:
    phrase storm-tells-cake
  on parting:
    phrase storm-parting
  on resuming:
    phrase storm-resuming
  conclusion:
    phrase storm-tells-end

define topics for the storm
  about "what it has been doing", "party", "wedding", "long hallow", "fun", "its day":
    phrase storm-cheers-up when the storm is sulky
    phrase storm-party-again when the storm is gleeful
    phrase storm-party-over when the storm is homesick
    change the storm to gleeful when the storm is sulky
  about "long fallow", "drought", "farms", "farmers", "children":
    phrase storm-not-listening when the storm is sulky
    phrase storm-longs when the storm is gleeful
    phrase storm-ready when the storm is homesick
    change the storm to homesick when the storm is gleeful
  about "home", "coming home", "coming back", "guild", "recall", "way":
    phrase storm-not-listening when the storm is sulky
    phrase storm-why-home when the storm is gleeful
    phrase storm-ready when the storm is homesick
  about "behaving", "trouble", "damage", "mess", "bride", "manners":
    change the storm to sulky
    phrase storm-sulks

define trait warmable
  on the player warming while not the player has the rain jar
    refuse jar-in-hand

  on the player warming while the rain jar is rainy
    refuse jar-warm-already

  on the player warming while the rain jar is not snowy
    refuse jar-nothing-to-warm

  on the player warming while the rain jar is snowy
    phrase jar-not-warm-here when the player is not in the Kitchen and the player is not in the Airing Cupboard
    move the rain jar to the iron range when the player is in the Kitchen
    move the rain jar to the slatted rack when the player is in the Airing Cupboard

  on the player filling while not the player has the rain jar
    refuse jar-in-hand

  on the player filling while the rain jar is rainy
    refuse jar-full-of-rain

  on the player filling while the rain jar is snowy
    refuse jar-full-of-snow

  on the player filling while the player is in the Cistern
    refuse cistern-dry

  on the player filling while the player is not in the Snow Cellar
    refuse nothing-to-fill-with

  on the player filling while the player is in the Snow Cellar
    change the rain jar to snowy
    phrase jar-takes-snow

define phrases en-US
  news-bunting:
    The message pipe coughs up a wet slip. LONG HALLOW, it says. STORM HAS ARRIVED. HAS TAKEN THE BUNTING. APPEARS TO BE WEARING IT.
  news-marquee:
    Another slip slaps out of the pipe. MARQUEE GONE. LAST SEEN OVER THE CHURCH, GOING WELL.
  news-cake:
    A slip comes through with icing on it. CAKE, it says, and nothing more.
  news-bandstand:
    One more slip, in shaky capitals. IT HAS FOUND THE BANDSTAND. IT IS DOING REQUESTS.
  heights-cold:
    The cold up here gets in at your cuffs. This is where the weather is kept, and it is not kept warm.
  basket-not-now:
    The basket goes down. The storm needs to come up, and you are the one who has been told to fetch it.
  snow-in-hands:
    It would be water before you reached the stairs. You want something with a stopper to carry it in.
  jar-boils:
    The snow in the jar goes to water, and the water goes to steam, and the steam goes up the chimney, all before you can get a cloth round it. The jar is empty. Small rains want gentler treatment.
  jar-rains:
    The snow sighs and slumps. For a while nothing happens. Then a drop falls inside the jar, from just under the stopper, and another, and it is raining in there, as fine a small rain as you ever made.
  book-snow:
    "SNOW is rain that has lost its temper. Warm it as you would warm a cat: gently, in the dry, among linen. On a hot range it will be off up the chimney."
  book-knots:
    "Three knots to a road through cloud, let out of doors and in their order. The order is painted in the Rope Walk, for those who will not learn it."
  book-dials:
    "Province, valley, parish. The address is on the order. READ THE ORDER." Someone has underlined this, a long time ago.
  book-forms:
    "Nothing sent may be called back without a Form of Recall, signed by the Guildmaster and stamped by the clerk. Ring for the clerk. Ring once."
  book-beacon:
    "The beacon burns rain, and a storm will come to it if three things are so: that the dials say where it is going, that there is a road through the cloud, and that it wants to. The stair is dark. Take a lantern."
  barked-shins:
    You go up four steps in the dark, find the fifth with both shins, and come back down to the Sending Room to say what you think of it. You will need a light in your hand.
  dial-stands:
    It stands at {verbatim:figure}.
  needle-true:
    The needle swings across the map, slows, and settles on Long Fallow. Somewhere below, a bell rings once by itself.
  needle-astray:
    The needle swings across the map and settles on somewhere that did not order a storm.
  dark-below:
    You put one foot down into the dark and take it back. You need a light in your hand for that stair.
  beacon-dry:
    The wick is dry and the bowl is empty. The beacon burns rain, and there is none in it.
  beacon-burning-already:
    It is burning already.
  beacon-catches:
    The rain takes the light all at once. A blue-white glare goes out through every window and over the top of the cloud.
  wants-dials:
    Down in the Sending Room the needle creaks. A storm that came now would only be sent to the wrong place again. The dials still need setting right.
  wants-road:
    The light lies flat on top of the cloud and cannot get down through it. Nothing underneath can see the way. There is no road through yet.
  wants-storm:
    Far to the south something looks up, and then goes back to what it was doing. It can see the light. It does not want to come.
  beacon-stays-lit:
    While there is a storm out, the beacon stays lit.
  no-hands-free:
    That is kindly meant, but there is no free hand there to take it, and you may want it yourself.
  keep-your-tools:
    You are signed for that, and you will be needing it. You keep hold of it.
  nothing-to-pour:
    You have no rain with you.
  jar-not-rain:
    There is no rain in your jar. The beacon will not burn anything else.
  beacon-full:
    The bowl has all the rain it needs.
  beacon-filled:
    You draw the stopper and tip the jar. The rain goes on falling, out of the jar and into the bowl, until the bowl is full and the jar is empty. The silver wick turns dark and drinks.
  cannot-pour:
    That would only make a mess.
  cannot-fill:
    That is not something you can fill.
  cannot-warm:
    That is as warm as it needs to be.
  cannot-untie:
    There is no knot in that.
  cannot-praise:
    You say something kind. It does no harm.
  cannot-scold:
    That would be unfair, and it would not help.
  bell-rings:
    The bell gives one clear, narrow note.
  umber-looks-up:
    Umber finishes his line, blots it, caps his pen, and raises his eyes. "Yes," he says. You exist.
  umber-winces:
    "Once," says Umber. "The mat is quite clear." He goes on looking at you, but less warmly.
  umber-does-not-see:
    You hold the form out over the counter. Umber writes on. He does not see it, or the hand that is holding it, or you. There is a custom here, and a mat that tells you what it is.
  umber-unsigned:
    Umber reads the form from the top to the bottom, and slides it back with one finger. "Unsigned," he says. "The Guildmaster's hand. On the line. In ink."
  umber-already:
    "Stamped," says Umber. "One does not stamp a stamp."
  umber-stamps:
    Umber reads the form, and then the back of the form. He breathes on his stamp. He brings it down once, and the whole counter jumps. "In order," he says, and gives you back your copy with a small brass key on top of it. "The sending dials. You are responsible for it." Then he uncaps his pen, and you have stopped existing.
  umber-hello:
    "Good morning," says Umber to the page in front of him. "Forms are next door. Requests are made on forms."
  umber-again:
    "Yes," says Umber, still writing.
  umber-form:
    "To recall a storm, a Form of Recall. Next door, under R. Signed by the Guildmaster. Handed to me. I shall then stamp it. I shall not stamp it before then."
  umber-key:
    "The key to the sending dials is issued against a stamped form. I have the key. I do not have the form."
  umber-bell:
    "One rings. Once. I then attend. It is not a difficult system, and it has never been tried."
  umber-hale:
    "The Guildmaster's signature is the Guildmaster's affair. I only require that it be there."
  umber-mistake:
    "I was not present when the dials were set, and so I do not know. You could ask someone who was near the Sending Room at six. I should ask her nicely."
  osk-shrinks:
    Osk looks at Hale and holds the inkwell a little tighter.
  hale-hello:
    "Journeyman," says Hale. "You will have heard that there is a storm in Long Hallow. I want it back. How it came to be there is not a question I have asked, and so nobody need answer it."
  hale-again:
    "Journeyman," says Hale.
  hale-offended-still:
    Hale studies the letters on his wall. "I do not believe I am at leisure," he says. He is offended, and he will want something handsome said to him, or an apology, before he hears another word.
  hale-nothing-to-recall:
    Hale looks at the form without touching it. "To sign that is to say something went astray. And if something went astray, journeyman, one would have to say what made it." He waits. "I cannot think what. Can you?"
  hale-signed-already:
    "I have signed it," says Hale. "One does not get two."
  hale-signs:
    Hale takes the form, reads the word WIND with every sign of satisfaction, dips a pen in Osk's inkwell and signs across two lines meant for other people. He hands it back to you. "Shocking wind," he says.
  hale-hand-it-over:
    "I can see that it is a form," says Hale. "If you want something done to it, journeyman, put it in my hand."
  hale-accepts-apology:
    "Well," says Hale. "It was handsomely said." He turns back from the wall by about a quarter.
  hale-thaws:
    Hale lets you go on for some time. By the end of it he is facing you again. "One does what one can," he says.
  hale-agrees:
    "Yes," says Hale. "People have said so."
  hale-takes-offence:
    Hale becomes taller. "There was no mistake," he says. "I set those dials. That is to say, those dials were set. I shall not discuss it with a journeyman of small rains." He turns to the wall and reads a letter of thanks.
  hale-wind-late:
    "I am not discussing the wind," says Hale to the wall. "I am not discussing anything."
  hale-wind:
    "The wind," says Hale slowly. He tries it over. "At six in the morning, with a storm half out of the door. A sudden wind." He looks at you with something close to warmth. "I believe you have put your finger on it. If there is a form, I should be willing to sign it."
  hale-ready:
    "In view of the wind," says Hale, "I am prepared to sign. Give me the form."
  osk-hello:
    "I'm not to put it down," Osk whispers. He means the ink.
  osk-hale:
    "He's all right if you say something nice," Osk whispers. "He's not all right if you say something true."
  osk-wind:
    Osk leans over as far as the ink allows. "When the frost went to the seaside," he whispers, "we said it was the wind. He signed for that straight off."
  osk-ink:
    "He said hold this a minute," says Osk. "That was before breakfast."
  tansy-hello:
    Tansy looks at the floor near your feet. "You'll want to borrow one," she says. "Everybody wants to borrow one. Can I ask you a thing first? Being tied up. Do you think they mind it?"
  tansy-again:
    Tansy lifts one hand off the cord, and puts it back. "Hello again," she says.
  tansy-asks:
    "I might lend you one," says Tansy. "It's only the question. Do you think they mind it, the winds? Being tied?"
  tansy-on-knots:
    "Out of doors, always," says Tansy. "The gallery's best. And soft before steady, and steady before strong, or they get a fright and all jump back in. White, that's a soft one. You can tell by holding them."
  tansy-will-not-say:
    Tansy takes a sudden interest in a tag. "I wouldn't like to say," she says.
  tansy-tells:
    Tansy waits until the cords have stopped moving. "I was on the landing at six. He set the last dial himself. He'd left his spectacles off, because there was someone to see him." She goes pink. "Please don't tell him I said so. He'll sign for anything if it was the wind's doing. The winds don't mind."
  tansy-storm:
    "It's only little," says Tansy. "It's never been out before. I don't think anybody ever told it where it was going, or that they wanted it there."
  tansy-lends:
    Tansy looks straight at you for the first time. "They do," she says. "I sing to them. It helps a bit." She takes down a grey cord with three knots in it and puts it in your hands as if it were asleep. "These three want to go. They've been good. Let them out in the gallery, would you, and softest first."
  tansy-pleased:
    "I know," says Tansy. "You said." She looks pleased all the same.
  tansy-closes:
    "Oh," says Tansy. "Well. I think they do." She moves a little way in front of the cords. She does not look as if she has stopped hoping, if you were to ask about the cord again.
  tansy-hurt:
    "You said yes before," says Tansy. "I'm going to keep that one."
  tansy-waits:
    Tansy waits. She seems to be used to it.
  not-indoors:
    You have the end of it between your fingers when you think about what a wind does in a closed room, and about the windows. Somewhere in the open would be better.
  knot-is-out:
    That one has already gone. There is only a kink in the cord to show where it was.
  white-goes:
    The white knot comes out like a sigh. A soft wind goes over the rail, and the top of the cloud begins to dimple.
  grey-goes:
    The grey knot takes some working. Then a steady wind leans past you and out, and the dimple in the cloud becomes a groove, and the groove runs south.
  black-goes:
    You get down low and put your thumbs to the black knot. It goes off like a door. The strong wind follows the other two down the groove and tears it open, and there is a road through the cloud from here to the south, with blue at the bottom of it.
  road-while-lit:
    The light of the beacon falls straight down it.
  winds-snap-back:
    The knot gives a jerk under your thumb. Whatever is in it is not ready to go first. There is a yelp of air, everything that was out comes back over the rail in a fright, and all three knots are tied again, tighter than before.
  bessamy-hello:
    "There you are," says Bessamy. "They've sent you after it, then. Of course they have. Ask me what you like, love, but mind the range, it's fierce."
  bessamy-again:
    "How's it going, love?" says Bessamy.
  bessamy-snow:
    "There's no rain left in the house, but there's snow, down those steps. Don't you put it on my range, you'll boil it off to nothing. In with the linen is the place. I prove my dough in there."
  bessamy-hale:
    "Never tell that man he's wrong. Tell him it was the wind, or the moon. And if you do put his back up, say something nice about his letters."
  bessamy-umber:
    "Umber? He's no trouble. Ring his bell the once, wait till he looks at you, and then give him the paper. People will go waving paper at him first."
  bessamy-tansy:
    "She's shy, that's all. She thinks the winds have feelings. I never heard one say it hadn't."
  bessamy-storm:
    "It's a baby," says Bessamy. "You don't shout at a baby. You tell it there's somewhere nicer to be."
  bessamy-beacon:
    "It wants rain in it, not oil. And that stair's as black as my oven. There's a lantern down on the landing by the basket."
  storm-hello:
    "HELLO," says the storm, and the horn shakes. "ARE YOU AT THE PARTY? I'M AT THE PARTY. IT'S FOR ME."
  storm-hello-again:
    "IT'S YOU," says the storm.
  storm-sulks:
    There is a long, low grumble. "I WASN'T DOING ANYTHING," says the storm. "I'M NOT TALKING TO YOU." It goes on not talking to you, quite loudly. It might come round if somebody asked about its day.
  storm-praised:
    "I KNOW," says the storm. "WATCH THIS." You cannot watch it, but you hear it.
  storm-tells-bunting:
    "THEY PUT UP FLAGS," says the storm. "LITTLE ONES, ON STRINGS. SO I'D KNOW WHERE TO COME. I'VE GOT THEM ALL ON."
  storm-tells-marquee:
    "THEN THERE WAS A BIG WHITE THING FULL OF PEOPLE, AND I PICKED IT UP TO SEE, AND THEY ALL RAN ABOUT. IT WAS A GAME."
  storm-tells-cake:
    "AND THERE WAS A CAKE," says the storm. "IT HAD TWO TINY PEOPLE ON IT. I'VE KEPT THEM SAFE."
  storm-parting:
    "WAIT," says the storm, "I HADN'T FINISHED ABOUT THE PARTY."
  storm-resuming:
    "I WAS TELLING YOU ABOUT THE PARTY," says the storm.
  storm-tells-end:
    There is a pause. "EVERYBODY'S GONE INDOORS NOW," says the storm. "IT'S JUST ME AND THE BAND. IS THERE SOMEWHERE ELSE?"
  storm-cheers-up:
    "WELL," says the storm. It is trying to go on sulking and cannot. "WELL, THERE WAS A TROMBONE. I PUT RAIN IN IT. IT WENT BLOOP." It is quite happy again.
  storm-party-again:
    "I'VE TOLD YOU ABOUT THE PARTY," says the storm. "IT WAS THE BEST ONE THERE'S EVER BEEN."
  storm-party-over:
    "IT'S NOT AS GOOD NOW," says the storm. "THEY DON'T REALLY WANT ME, DO THEY?"
  storm-not-listening:
    "I'M NOT LISTENING," says the storm. It is, but not to that. It wants to be asked about its day.
  storm-longs:
    You tell it about Long Fallow. No rain since spring. The ponds are cracked, and the children have been told that when the storm comes they may go out in it in their nightshirts and dance. The horn is quiet for so long that you think you have lost it. "FOR ME?" says the storm, very small. "THEY'RE WAITING FOR ME? WHICH WAY IS IT?"
  storm-ready:
    "I WANT TO COME," says the storm. "I CAN'T SEE THE WAY. PUT A LIGHT ON."
  storm-why-home:
    "WHY?" says the storm. "THERE'S A PARTY HERE. IS THERE ANYBODY WHO WANTS ME ANYWHERE ELSE?"
  jar-in-hand:
    You need the jar in your hands for that.
  jar-warm-already:
    It is raining nicely in there. Any warmer and you would lose it.
  jar-nothing-to-warm:
    There is nothing in the jar to warm.
  jar-not-warm-here:
    You hug the jar for a while. The snow makes you colder, and you do not make it warmer. It needs somewhere properly warm.
  jar-full-of-rain:
    There is rain in it already.
  jar-full-of-snow:
    It is packed as full of snow as it will go.
  cistern-dry:
    You could fill it with puddle. The frog looks at you. You decide against it.
  nothing-to-fill-with:
    There is nothing here to fill it with. All the rain in the house has gone out with the storm.
  jar-takes-snow:
    You pack the jar with clean snow and put the stopper in.
  storm-delivered:
    The light goes down the road in the cloud, and something at the far end sees it. It comes up the valley at a run, wearing a great deal of bunting. It goes once round the tower, so close that your hair stands up, and drops two tiny sugar people into your hand. Below you the needle swings and points, and the storm goes where it points.{br}{br}By evening there is a slip in the message pipe, quite dry. LONG FALLOW. STORM RECEIVED. EVERYONE IS OUT IN IT. PLEASE THANK WHOEVER SENT IT. Hale has it framed.
  storm-delivered-below:
    Overhead, the light of the beacon finds the road through the cloud, and something at the far end sees it. It comes up the valley at a run, wearing a great deal of bunting. It goes once round the house, rattling every window to say hello, and somewhere above you two tiny sugar people land on the roof. The needle swings and points, and the storm goes where it points.{br}{br}By evening there is a slip in the message pipe, quite dry. LONG FALLOW. STORM RECEIVED. EVERYONE IS OUT IN IT. PLEASE THANK WHOEVER SENT IT. Hale has it framed.

before the game starts
  change the player to the journeyman
  change the province dial to four
  change the valley dial to seven
  change the parish dial to five
