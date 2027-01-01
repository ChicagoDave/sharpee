story
  title: The Drowned Crew
  id: e072-ghost-of-the-galleon
  story-version: 0.1.0
  authors:
    The Sharpee Project
  description: A galleon six years drowned, a crew still on watch, and one diver to relieve them.
  states: watch-kept, watch-ended
  use scoring
    rank "Stranger" at 0
    rank "Shipmate" at 3
    rank "Relief" at 6
  use combat
  prologue:
    October, 1747. The fishermen of Pencarrow say that on still nights the Constancy keeps her watches yet, six years after she went onto the reef with all hands. You did not come for stories. You came with a barge, a brass diving bell, and a mind to see what she was carrying.

    Last night, with your ear against the hull of the barge, you heard somebody down there call the hour.

  on every turn while ashore and one chance in 5
    phrase sea-voice
  end on

  on every turn while below-decks and one chance in 5
    phrase timber-voice
  end on

  when foul-air expires
    kill the player drowned-below
  end when

  on every turn while Salazar's walk has expired and Salazar is in the Galley
    Salazar goes west
    Salazar goes south
    phrase salazar-back when Salazar is here
  end on

  when glass-time expires
    change the half-hour glass to run-out
    phrase sand-gone when the player can see the half-hour glass
  end when

define condition ashore: the player is in the Shore
define condition below-decks: the player is in the Fore Decks or the player is in the After Decks
define condition nell-away: Nell Tregear is not in the Barge Deck
define condition salazar-ready: Salazar feels trusts toward the diver and Old Tregear is confessed

## What the dead have in common, and what can be struck, wound or relieved.

define trait drowned
  after the player examining
    phrase drowned-wet
  end after

  on the player touching
    phrase drowned-cold
  end on

  on the player kissing
    phrase drowned-cold
  end on
end trait

define trait watch-standing
  on the player relieving
    the great lamp must be lit: relieve-no-light
    it must be heeding: relieve-no-word
    the half-hour glass must be running: relieve-no-glass
    the ship's bell must be struck: relieve-no-bell
    change the story to watch-ended
    award watch-stood
    play music last-watch when client has music
    win watch-relieved
  end on

  score watch-stood worth 1
end trait

define trait ringable
  on the player ringing, attacking
    refuse when it is dumb: bell-dumb
    refuse when the half-hour glass is run-out: bell-before-glass
    change it to struck
    phrase bell-struck
    play sound eight-bells
  end on
end trait

define trait fillable
  on the player filling
    the player must have the oil can: no-oil
    refuse when it is filled: already-filled
    change it to filled
    phrase lamp-filled
  end on
end trait

define trait cowable
  on the player threatening
    refuse when it is confessed: threat-too-late
    change it to sullen
    restart Old Tregear's sulk
    phrase tregear-shuts
  end on
end trait

define action relieving
  grammar
    relieve the target
    relieve the target of duty
  the target must be reachable
  otherwise refuse relieve-not-him

define action ringing
  grammar
    ring the target
    sound the target
  the target must be reachable
  otherwise refuse cannot-ring

define action filling
  grammar
    fill the target
    fill the target with oil
    pour oil in or into the target
  the target must be reachable
  otherwise refuse cannot-fill

define action threatening
  grammar
    threaten or menace the target
  the target must be visible
  otherwise refuse threat-useless

extend action exiting
  grammar
    out
    get out

extend action inserting
  grammar
    hang the item in the container
    hang the item on the container

define sound eight-bells

define music last-watch from "audio/last-watch.mp3"

define timer foul-air
  first-breath
    Your lungs pull, and get cold, and pull again.
  second-breath
    Your sight is closing in from the edges. Up. You must go back up now.
end timer

define timer glass-time
  running-one
  running-two
  running-three
  running-four
  running-five
  running-six
end timer

## The shore.

create the Shore
  a region

create Cove Beach
  a room
  in the Shore
  east to the Jetty
  west to Tregear's Cottage
  north to the Wreckers' Cave
  up to the Cliff Path

  Black shingle, a drying rack for nets, and the sea breaking on the reef half a mile out. The jetty runs east, a cottage squats to the west under the cliff, and a cave opens to the north. A path climbs from the end of the shingle.

create the shingle aka beach, stones
  a thing, plural of stones, scenery
  in the Cove Beach

  Slate, mostly, ground flat and black.

create the drying rack aka rack, nets
  a thing, singular, scenery
  in the Cove Beach

  Mended nets, and mended well.

create the reef aka sea, waves, water
  a thing, singular of reefs, scenery
  in the Shore

  White water where there should be blue. She lies just inside it, eleven fathoms down.

create the Jetty
  a room
  in the Shore
  east to the Barge Deck

  Tarred planks on tarred legs. Your barge is tied up at the eastern end, riding low with the weight of the winch.

create the Barge Deck
  a room
  in the Shore
  down to the Fore Hatch

  Your own deck, broad and flat and never quite dry. The winch stands amidships with its line running over the side, and the shot line goes down beside it to the wreck. The jetty is west.

create the shot line aka line, rope
  a thing, singular, scenery
  in the Barge Deck

  A weighted rope. You have gone down it often enough to do it on one breath.

create the winch aka handle, drum
  a thing, singular, scenery, settable
  in the Barge Deck
  states, reversible: forward, aft

  An iron winch on a sliding bed. Slid forward it hangs the bell over the wreck's fore hatch, and slid aft, over the after hatch.

  phrase detail while the winch is forward:
    It is set forward.

  phrase detail while the winch is aft:
    It is set aft.

  on the player setting to aft
    change the winch to aft
    phrase winch-aft
  end on

  on the player setting to forward
    change the winch to forward
    phrase winch-forward
  end on

create the bull's-eye lamp aka lamp, bullseye
  a thing, singular, light-source with the tinderbox, starts unlit
  in the Barge Deck

  A diver's lamp of your own making: a thick glass eye in a sealed brass case, with a bladder of air to feed the flame under water.

create the tinderbox aka tinder, flint
  a thing, singular
  in the Barge Deck

  Flint, steel and charred linen in a tin that keeps the wet out.

create Tregear's Cottage aka cottage
  a room
  in the Shore
  up to the Cottage Loft

  One low room, a driftwood fire, and a window that looks at the reef. The glass has been painted over on the inside. A ladder goes up to a loft, and the door is to the east.

create the driftwood fire aka fire, hearth
  a thing, singular, scenery
  in the Tregear's Cottage

  It burns green and blue. That is the salt, or the copper out of ships' bottoms.

create the painted window aka window, paint
  a thing, singular, scenery
  in the Tregear's Cottage

  Somebody did not care to see the reef from his chair.

create the Cottage Loft
  a room
  in the Shore

  A pallet under the thatch, made up as neat as a ship's cot. The only way is down.

create the pallet aka bed, cot
  a supporter, singular, scenery
  in the Cottage Loft

  A blanket, folded square.

create the list of names aka list, names, sailcloth
  a thing, singular of lists of names, readable with text "HARCOURT VYE, captain. JOSIAH CREED, boatswain. AMBROSE VANE, serjeant of marines. TOMAS SALAZAR. WAT PENROSE, aged twelve. And below, in smaller stitches: forty more. God forgive this house."
  on the pallet

  A square of sailcloth, worked over in small careful stitches. It is all names.

create the Wreckers' Cave aka cave
  a room
  in the Shore
  north to the Back Store

  A dry cave with cart ruts in its floor. Broken casks are stacked along one wall. It goes on northward into the dark.

create the broken casks aka casks, cask, barrels
  a thing, plural, scenery
  in the Wreckers' Cave

  Staved in and long since drunk.

create the Back Store
  a room, dark
  in the Shore

  A low chamber with a chain across one wall and a stink of old tallow. The cave is back to the south.

create the horn lantern aka lantern
  a thing, singular
  in the Back Store
  states: unowned, recognised

  A big lantern with panes of scraped horn, slung between a pair of cow's horns on a yoke. Walk a beast along a cliff with that on its head and a ship at sea would swear it was another ship at anchor.

create the Cliff Path
  a room
  in the Shore
  up to the Headland
  west to the Chapel Yard

  The path goes up in steps cut by somebody with longer legs than yours. A lych-gate stands to the west, and the headland is above.

create the Chapel Yard
  a room
  in the Shore
  west to the Chapel

  Rough grass and slate stones, the newest in one long row. The chapel door stands open to the west and the path is east.

create the long row of stones aka graves, gravestones, row
  a thing, singular of long rows of stones, scenery
  in the Chapel Yard

  "A SAILOR OF THE CONSTANCY, 1741." The same words, over and over, wherever the sea gave one back.

create the Chapel
  a room
  in the Shore

  Whitewash and salt. A painted board hangs where another church would have its saints. The yard is east.

create the painted board aka board
  a thing, singular, scenery, readable with text "THE RELIEF OF THE WATCH, as our fathers kept it. Let the light be in sight. Let the word be given. Let the glass be turned. Let the bell be struck eight. Then shall one say to the other that he is relieved, and he shall go below."
  in the Chapel

  Black letters on white, much repainted. There is a good deal to read.

create the Headland
  a room
  in the Shore
  north to the Beacon Foot through the beacon door

  Wind, thrift, and the whole of the bay. The old beacon tower stands to the north, its lantern dark. The path goes down.

create the beacon tower aka tower, beacon
  a thing, singular, scenery
  in the Headland

  Trinity stone, sound as the day it was built. There has been no light in it for six years.

create the beacon door
  a door, singular, openable, lockable with the beacon key, starts locked

  Oak, with a new lock on it. New six years ago, at any rate.

create the Beacon Foot
  a room
  in the Shore
  up to the Lantern Room
  down to the Oil Store

  The bottom of the tower. A stair winds up the wall and a hatch in the floor stands open on the oil store.

create the Oil Store
  a room
  in the Shore

  A cold round cellar under the tower, slippery underfoot. The stair goes up.

create the oil can aka can, oil
  a thing, singular
  in the Oil Store

  Train oil, a gallon or so. The wreckers never thought to steal it.

create the Lantern Room
  a room
  in the Shore

  Glass on every side, crusted with salt, and in the middle the great lamp on its iron stalk. The stair goes down.

create the great lamp aka beacon lamp, wick
  a thing, singular, scenery, fillable, light-source with the tinderbox, starts unlit
  in the Lantern Room
  states: dry, filled
  score true-light worth 1

  A brass reservoir the size of a wash-tub and a wick as broad as your hand.

  phrase detail while the great lamp is dry:
    The reservoir is dry.

  on the player lighting
    refuse when the great lamp is dry: wick-scorched
  end on

  after the player lighting
    award true-light
    phrase beacon-burns
  end after

create the ladders aka ladder, rungs, stair, steps
  a thing, plural, scenery
  in the Tregear's Cottage, the Forecastle, the Cable Tier, the Half Deck, the Magazine Passage, the Hold, the Quarterdeck, the Beacon Foot, the Oil Store, the Lantern Room and the Cliff Path

  Worn in the middle, and safe enough.

create the open hatch aka hatch, hatches, hatchway
  a thing, singular of open hatches, scenery
  in the Fore Hatch, the After Hatch, the Forecastle and the Half Deck

  A square of oak coaming. The candlelight stops at the edge of it as if it had been told to.

create the cart ruts aka ruts, rut
  a thing, plural, scenery
  in the Wreckers' Cave

  Deep ones. A great deal went out of here, and not all of it brandy.

create the wall chain aka chain, tallow
  a thing, singular, scenery
  in the Back Store

  For tying up a cow, to judge by the height of it.

create your barge aka barge
  a thing, singular, scenery
  in the Jetty

  She is not handsome, but she is paid for.

create the lych-gate aka gate
  a thing, singular, scenery
  in the Cliff Path

  Two posts and a little roof, where the bearers used to rest.

create the thrift aka flowers, bay, wind
  a thing, plural of thrift plants, scenery
  in the Headland

  Small pink heads, bent flat by the wind and quite at home.

create the crusted glass aka panes, salt
  a thing, singular of crusted panes, scenery
  in the Lantern Room

  You could write your name in the salt. It would still let a good light through.

## The water over the wreck.

create the Open Water
  a region

create the Fore Hatch
  a room
  in the Open Water
  south to the After Hatch
  down to the Forecastle

  Green gloom, and the wreck's upper deck under your boots. The fore hatch is open below you with candlelight in it. The after hatch lies south along the deck, and the shot line goes up.

create the After Hatch
  a room
  in the Open Water
  down to the Half Deck

  The deck slopes here, and the stump of the mainmast stands over it like a gatepost. The after hatch is open below you. The fore hatch is north.

create the diving bell aka brass bell, bell
  a vehicle, singular
  in the Fore Hatch
  movement: line
  carries: in
  drive: state
  stops: the Fore Hatch, the After Hatch
  direction: both

  A brass bell as tall as you are, with a bench round the inside and a hose that trails down the hatch beneath it. Where it hangs, the deck below has air. A signal cord runs up through its crown.

  position
    when the winch is aft: the After Hatch
    otherwise: the Fore Hatch
  end position

create the signal cord aka cord
  a thing, singular, scenery, pullable
  in the diving bell

  It runs up through a gland in the crown of the bell to the barge.

  on the player pulling
    refuse when nell-away: nobody-above
    select on the winch's state
      when forward
        change the winch to aft
      when aft
        change the winch to forward
    end select
    phrase cord-answered
  end on

## The wreck, forward.

create the Fore Decks
  a region

  after the player entering while the winch is aft
    restart foul-air
    phrase air-not-yours
  end after

  after the player leaving
    stop foul-air
  end after

create the Forecastle
  a room
  in the Fore Decks
  east to the Galley
  south to the Gun Deck
  down to the Cable Tier

  It is dry. Candles burn in it, and hammocks swing to a sea that is not there. The galley is east, the gun deck south, and a ladder goes down to the cable tier. The hatch is overhead.

create the hammocks aka hammock
  a thing, plural, scenery
  in the Forecastle

  Forty hammocks, slung for men who have not been to bed in six years.

create Wat Penrose aka wat, boy
  a person, proper, drowned, open-inventory, curious
  pronouns he
  in the Forecastle
  carries the half-hour glass
  mood nervous

  The ship's boy, twelve or so, standing very straight.

  phrase detail while Wat Penrose has the half-hour glass:
    He is holding the half-hour glass out in front of him with both hands, as he was told to.

  phrase detail while not Wat Penrose has the half-hour glass:
    He keeps opening and closing his empty hands.

create the half-hour glass aka glass, sandglass, hourglass
  a thing, singular
  states, reversible: run-out, running
  score boy-eased worth 1

  Two bulbs of green glass in a wooden frame. The watch is measured by it.

  after the player taking, once
    award boy-eased
    phrase wat-lets-go
  end after

  on the player turning
    refuse when the half-hour glass is running: glass-running
    refuse when Boatswain Creed is not here: glass-unseen
    change the half-hour glass to running
    restart glass-time
    phrase glass-turned
  end on

create the Galley
  a room
  in the Fore Decks

  A brick hearth with a fire in it that gives no heat. The forecastle is west.

create the brick hearth aka hearth, fire
  a thing, singular, scenery
  in the Galley

  You put your hand in it. It is like putting your hand in the sea.

create the Cable Tier
  a room, dark
  in the Fore Decks

  Anchor cable as thick as your thigh, coiled down in the dark. The ladder goes up.

create the anchor cable aka cable
  a thing, singular, scenery
  in the Cable Tier

  Rotten through, when you press it. Whatever keeps the decks above has not bothered with this one.

create the boarding cutlass aka cutlass
  a thing, singular of boarding cutlasses, weapon with damage 6 and skill-bonus 15
  in the Cable Tier

  Somebody hid it here to keep it from the armourer. The grease has kept it bright.

create the Gun Deck
  a room
  in the Fore Decks

  Twelve guns, run in and lashed. The mainmast has come down through the deck and stopped the way aft with its splinters. The forecastle is north.

create the fallen mainmast aka mast, mainmast, splinters
  a thing, singular, scenery
  in the Gun Deck

  Nothing gets by that. Anything aft will have to be reached by the after hatch.

create the twelve guns aka guns, gun, cannon
  a thing, plural, scenery
  in the Gun Deck

  Nine-pounders. They were never fired that night. There was nothing to fire at.

create Salazar
  a person, proper, drowned, honest, remorseful
  pronouns he
  in the Gun Deck
  mood suspicious
  feels wary of the player
  knows second-light, witnessed, certain
  burdened by second-light
  never lies
  carries the cabin key
  states: guarded, unburdened
  score lookout-eased worth 1

  The lookout, a lean Biscayan with a wet collar. He keeps looking at his own hands, and then at yours.

define timer walk for Salazar
  pacing
  turning
  returning
end timer

create the cabin key
  a thing, singular

  Brass, with a ribbon on it. The captain's, by the ribbon.

## The wreck, aft.

create the After Decks
  a region

  after the player entering while the winch is forward
    restart foul-air
    phrase air-not-yours
  end after

  after the player leaving
    stop foul-air
  end after

create the Half Deck
  a room
  in the After Decks
  south to the Steerage
  down to the Magazine Passage

  Candles again, and a row of fire buckets. The steerage is south, a ladder goes down, and the hatch is overhead.

create the candles aka candle, candlelight, flames
  a thing, plural of candle, scenery
  in the Forecastle and the Half Deck

  They burn without getting any shorter.

create the fire buckets aka buckets, bucket
  a thing, plural, scenery
  in the Half Deck

  Full of sand and very clean.

create the Steerage
  a room
  in the After Decks
  south to the Great Cabin through the cabin door
  up to the Quarterdeck

  The wheel stands lashed with nobody at it. The cabin door is south, the quarterdeck is up a short ladder, and the half deck is north.

create the ship's wheel aka wheel
  a thing, singular, scenery
  in the Steerage

  Lashed a point to the north of true. That is where the light was.

create the cabin door
  a door, singular, openable, lockable with the cabin key, starts locked

  White paint and a brass lock.

create the Great Cabin
  a room
  in the After Decks

  A sweep of stern windows with black water behind them. A table is bolted to the deck, and a chair lies on its side. The door is north.

create the stern windows aka windows
  a thing, plural, scenery
  in the Great Cabin

  Something pale goes by outside. It is only a fish.

create the fallen chair aka chair
  a thing, singular, scenery
  in the Great Cabin

  He got up in a hurry.

create the bolted table aka table
  a supporter, singular, scenery
  in the Great Cabin

  Mahogany, set for one.

create the ship's log aka log, book
  a thing, singular, scenery, readable with text "14th October 1741. Wind SW, thick. Pencarrow light made at two bells, bearing north and closer than I like. Took the clapper out of the bell and put it under guard in the magazine, that no privateer shall hear us. Word for the night: CANDLEMAS. H. Vye."
  on the bolted table

  It is chained to the table, open at the last page. The ink is as black as the day it was written.

create the Magazine Passage
  a room
  in the After Decks
  east to the Magazine
  east is blocked while Sergeant Vane is standing-guard: vane-bars
  down to the Hold

  A narrow passage lined with copper, and one lantern behind glass. The magazine is east. A ladder goes up, and a hatch leads down to the hold.

create Sergeant Vane aka sergeant, vane, marine
  a person, proper, drowned, guard, combatant with health 14 and skill 45 and hostile true
  pronouns he
  in the Magazine Passage
  carries the marine's hanger
  states: standing-guard, stood-down
  score guard-eased worth 1

  A sergeant of marines in a red coat gone the colour of rust.

  phrase detail while Sergeant Vane is standing-guard:
    He is standing square in front of the magazine door.

  phrase detail while Sergeant Vane is stood-down:
    He is sitting on the deck with his collar undone, breathing like a man off duty.

  on every turn while not Sergeant Vane has the marine's hanger, once
    change Sergeant Vane to stood-down
    award guard-eased
    phrase vane-yields
  end on

create the marine's hanger aka hanger, sword
  a thing, singular, weapon with damage 5

  A short curved sword, regulation pattern.

create the Magazine
  a room
  in the After Decks

  Kegs in racks, and felt on the floor to keep your boots from striking a spark. The passage is west.

create the powder kegs aka kegs, keg, powder
  a thing, plural, scenery
  in the Magazine

  Porridge, after six years. Do not tell the sergeant.

create the bell clapper aka clapper, tongue
  a thing, singular
  in the Magazine

  The iron tongue of the ship's bell, wrapped in flannel.

create the Hold
  a room, dark
  in the After Decks

  Black water to the knee, ballast stones, and iron-bound chests in a row. The ladder goes up.

create the black water aka ballast, ballast stones
  a thing, singular of black waters, scenery
  in the Hold

  It has no cold in it. It has nothing in it at all.

create the iron-bound chests aka chests, chest, silver
  a thing, plural, scenery
  in the Hold

  Silver, by the weight. This is what you came for. You find that you would rather settle the other business first.

create the Quarterdeck
  a room
  in the After Decks

  You come up into open air and stars. There is no open air here, and those stars set six years ago. The ship's bell hangs by the rail. The ladder goes down.

  phrase detail while the great lamp is lit:
    Low in the north, true and steady, the Pencarrow light is burning.

create the stars aka sky, rail
  a thing, plural, scenery
  in the Quarterdeck

  They do not twinkle.

create the ship's bell aka bell, eight bells
  a container, singular, scenery, ringable
  in the Quarterdeck
  holds 1
  states, reversible: dumb, hung, struck

  CONSTANCY, it says, over the ghost of an older name.

  phrase detail while the ship's bell is dumb:
    There is no clapper in it.

  after the player inserting the bell clapper
    change the ship's bell to hung
    phrase clapper-hung
  end after

create Boatswain Creed aka boatswain, creed, bosun, watch
  a person, proper, drowned, watch-standing, listener, loyal, stubborn
  pronouns he
  in the Quarterdeck
  mood calm
  temperament duty over fear
  never abandons
  never breaks a promise
  answers honestly
  remembers for 5 turns
  states, reversible: wary, heeding, shutting-out

  A square grey man with his hands behind his back. Water runs out of his sleeves and does not stop.

  after hearing the eight-bells
    phrase creed-counts
  end after

  on every turn while not Boatswain Creed remembers the player
    change Boatswain Creed to wary
  end on

## The living.

create Nell Tregear aka nell, girl, daughter
  a person, proper
  pronouns she
  in the Cove Beach
  mood nervous
  states, reversible: undecided, willing, cold

  A tall girl of nineteen with net-twine wound round one hand. She has been watching you since you tied up.

  after the player showing the horn lantern
    change the horn lantern to recognised
    phrase nell-sees-lantern
  end after

  goal face-her-father, high
    active when the horn lantern is recognised and Old Tregear is not confessed
    move to the Tregear's Cottage
  end goal

  goal tend-the-winch, medium
    active when Nell Tregear is willing and the horn lantern is unowned
    move to the Barge Deck
  end goal

  goal go-to-the-winch, medium
    active when Nell Tregear is willing and Old Tregear is confessed
    move to the Barge Deck
  end goal

create Old Tregear aka father, old man
  a person, proper, cowable, remorseful, stubborn
  pronouns he
  in the Tregear's Cottage
  mood calm
  knows false-light, witnessed, certain
  burdened by false-light
  states, reversible: silent, shaken, sullen, confessed
  carries the beacon key
  score truth-told worth 1

  An old man in a good blue coat that was not cut for him. He sits with his back to the window.

  influence hush, passive, room
    makes mood nervous
    phrase hush-falls on witnessed
  end influence

  when sulk expires
    change Old Tregear to silent
  end when

  on the player showing the horn lantern
    change Old Tregear to shaken when Old Tregear is not confessed
    phrase tregear-sees-lantern
  end on

define timer sulk for Old Tregear
  fuming
  stewing
  cooling
end timer

create the beacon key
  a thing, singular

  A heavy key on a loop of tarred string.

create the diver
  a person, combatant with health 14 and skill 55
  playable
  starts in Cove Beach

  A diver by trade: broad in the chest, deaf in one ear, and not easily frightened by water.

## What is said.

define topics for Nell Tregear
  about "her father", "your father", "old tregear":
    phrase nell-father
    then asks the-gallows
  about "the light", "the false light", "the beacon":
    phrase nell-not-before-him when Old Tregear is here
    phrase nell-light when Old Tregear is not here
  about "the winch", "the bell":
    phrase nell-winch
  about "the wreck", "the crew", "the names", "the list":
    phrase nell-names
end topics

define greetings for Nell Tregear
  first time:
    phrase nell-hello
    then asks the-gallows
  on return:
    phrase nell-again
end greetings

define exchange the-gallows for Nell Tregear
  answer "no", "never":
    change Nell Tregear to willing
    change mood to content
    phrase nell-willing
  answer "yes", "aye":
    change Nell Tregear to cold
    change mood to angry
    phrase nell-cold
end exchange

define topics for Old Tregear
  about "the light", "the false light", "the horn lantern", "that night", "the wreck":
    select on Old Tregear's state
      when silent
        phrase tregear-denies
      when sullen
        phrase tregear-nothing
      when shaken
        change Old Tregear to confessed
        move the beacon key to the player
        award truth-told
        phrase tregear-tells
      when confessed
        phrase tregear-told
    end select
  about "the beacon", "the beacon key":
    phrase tregear-beacon when Old Tregear is not confessed
    phrase tregear-beacon-after when Old Tregear is confessed
  about "nell", "his daughter":
    phrase tregear-nell
end topics

define greetings for Old Tregear
  first time:
    phrase tregear-hello
end greetings

define manner for Nell Tregear
  when Nell Tregear is nervous:
    beat "She winds the twine tighter round her hand."
end manner

define topics for Sergeant Vane
  about "the magazine", "the captain", "his orders":
    phrase vane-orders when Sergeant Vane is standing-guard
    phrase vane-stood when Sergeant Vane is stood-down
end topics

define topics for Wat Penrose
  about "creed", "the boatswain", "boatswain creed":
    phrase wat-creed
  about "the glass", "the half-hour glass":
    phrase wat-glass
  about "the captain":
    phrase wat-captain
  about "the watchword", "the word":
    phrase wat-word
end topics

define greetings for Wat Penrose
  first time:
    phrase wat-hello
  on return:
    phrase wat-again
end greetings

define topics for Salazar
  about "the lights", "the light", "that night":
    deflect to "the weather"
  about "the weather":
    phrase salazar-weather
  about "the captain", "captain vye":
    phrase salazar-captain when Salazar is in the Gun Deck
    phrase salazar-cornered when Salazar is not in the Gun Deck
    leave
    restart Salazar's walk
    Salazar goes north when Salazar is in the Gun Deck
    Salazar goes east when Salazar is in the Forecastle
  about "the ship", "the wreck", "the truth", "the names":
    change feeling toward the diver to trusts
    phrase salazar-truth
  about "the false light", "the second light":
    select on Salazar's state
      when unburdened
        phrase salazar-again
      when guarded
        phrase salazar-not-yet when not salazar-ready
        phrase salazar-tells when salazar-ready
        move the cabin key to the player when salazar-ready
        award lookout-eased when salazar-ready
        change Salazar to unburdened when salazar-ready
    end select
end topics

define greetings for Salazar
  first time:
    phrase salazar-hello
  on leaving:
    phrase salazar-walks-off
end greetings

define topics for Boatswain Creed
  about "the wreck", "the reef", "the sinking", "the ship":
    change Boatswain Creed to shutting-out
    phrase creed-madman
  about "the watch", "the relief":
    phrase creed-deaf when Boatswain Creed is shutting-out
    phrase creed-watch when Boatswain Creed is not shutting-out
  about "the word", "the watchword":
    phrase creed-challenge
    then asks the-word
  about "the light", "the pencarrow light":
    phrase creed-light when the great lamp is lit
    phrase creed-no-light when the great lamp is not lit
end topics

define greetings for Boatswain Creed
  first time:
    phrase creed-challenge
    then asks the-word
  on return:
    phrase creed-challenge
    then asks the-word
end greetings

define exchange the-word for Boatswain Creed
  answer "candlemas":
    phrase creed-deaf when Boatswain Creed is shutting-out
    phrase creed-accepts when Boatswain Creed is not shutting-out
    change Boatswain Creed to heeding when Boatswain Creed is not shutting-out
end exchange

## The two ways the sea sounds, before and after the light.

define phrasebook lit-sea while the great lamp is lit
  sea-voice, cycling:
    A long swell comes in and breaks without spite.
  or
    The beam goes over the water and the water lies down under it.
end phrasebook

define phrasebook dark-sea
  sea-voice, cycling:
    Out on the reef the sea takes a breath and lets it go.
  or
    A bell sounds, very faint, from where no bell is.
end phrasebook

define phrase timber-voice, cycling
  The timbers work and settle.
or
  Overhead, bare feet cross a deck.
or
  Somebody coughs, wetly, a long way off.
end phrase

## How a fight is told.

override message attacking-combat-attack-missed
  {You} {swing} at {the target} and {cut} nothing but air.
end override

override message attacking-combat-attack-knocked-out
  That blow puts {the target} down on one knee, but not for long.
end override

override message attacking-combat-attack-killed
  {You} {have} beaten {the target} to the deck.
end override

override message attacking-already-dead
  {capitalize the target} {verb:has target} been beaten once, and fairly.
end override

override message attacking-items-spilled
  The sword rings on the copper.
end override

override message npc-guard-blocks
  {capitalize the speaker} {verb:squares speaker} up to you across the passage.
end override

override message waiting-time-passes while below-decks
  You wait. Nothing changes. Nothing has changed here for six years.
end override

define phrases en-US
  drowned-cold:
    Cold, and wet, and firm as rope. Your hand comes away smelling of the sea.
  drowned-wet:
    The deck is wet where he has been standing, and nowhere else.
  winch-aft:
    You throw your weight on the bed of the winch and it grinds aft. Below, the bell follows it to the after hatch.
  winch-forward:
    You drag the winch forward. Below, the bell follows it to the fore hatch.
  nobody-above:
    You haul on the cord. A bell jangles on the barge, but there is nobody up there to hear it.
  cord-answered:
    You haul on the cord. Up on the barge Nell puts her back into the winch, and the bell sways and begins to travel.
  air-not-yours:
    You take a breath. The candles burn down here, but the air is not for you. It is six years old and there is nothing in it. Your own hose is down the other hatch, with the bell.
  drowned-below:
    You breathe in, because you cannot help it, and what comes in is the sea. The candles do not so much as flicker. A hand takes your elbow, quite kindly, and shows you to a hammock.
  wick-scorched:
    The wick is dry. It scorches, stinks, and goes out.
  no-oil:
    You have no oil to fill it with.
  already-filled:
    It is brim full.
  lamp-filled:
    You pour until the reservoir is full and the wick is drinking.
  cannot-fill:
    That does not want filling.
  beacon-burns:
    The flame runs along the wick, stands up, and turns white. The light goes out over the reef for the first time in six years.
  bell-dumb:
    You swing the bell. It has no clapper, and says nothing.
  bell-before-glass:
    "Not till the glass is turned," says the boatswain. "You don't strike a watch that hasn't run."
  cannot-ring:
    That does not ring.
  clapper-hung:
    You hook the clapper into the crown of the bell and strip off the flannel.
  glass-running:
    The sand is running already.
  glass-unseen:
    The glass is turned in front of the man who has the watch, or it means nothing.
  glass-turned:
    You turn the glass. The sand begins to run. The boatswain watches you do it.
  sand-gone:
    The last of the sand runs out of the glass.
  relieve-not-him:
    He looks past you. "The boatswain has the watch. It's him you relieve, and the rest of us with him."
  relieve-no-light:
    "Relieved? With no light in sight?" says Creed. "No man goes below till I have the Pencarrow light."
  relieve-no-word:
    "You've not given me the word," says Creed.
  relieve-no-glass:
    "The glass, first," says Creed. "Turn the glass."
  relieve-no-bell:
    "I've heard no bell," says Creed. "Eight bells, and then we'll see."
  watch-relieved:
    "I relieve you," you say.

    Boatswain Creed looks at the light in the north for a long moment. "I stand relieved," he says, and lifts his pipe, and blows.

    They come up past you, forty and more: the boy, the lookout, the sergeant with his collar undone. They go below. Deck by deck the candles are put out. Then it is only a wreck, and you are a diver with one breath left, and you go up with it into the morning.
  threat-too-late:
    There is nothing left to threaten him with.
  threat-useless:
    That would not help.
  tregear-shuts:
    You tell him what could be done to him. He has thought of worse. He folds his arms and looks at the fire.
  tregear-denies:
    "There's lights all along this coast," says Old Tregear. "I know nothing of any light. Bring me a thing I can look at, or go away."
  tregear-nothing:
    Old Tregear looks at the fire and says nothing.
  tregear-sees-lantern:
    You hold up the horn lantern. All the colour goes out of him. "Where did you," he says, and stops. His hand has gone to his coat pocket.
  tregear-tells:
    "I put out the beacon and locked it," says Old Tregear. "Then I hung that on the cow and walked her up and down till I heard the ship strike. I thought she'd have twenty aboard, and they'd swim. There was a boy." He puts a key into your hand and closes your fingers on it. "I've not been able to climb up there and light it. You do it."
  tregear-told:
    "I've said it once. I'll say it again to the magistrate, if I'm let."
  tregear-beacon:
    "It's locked. It stays locked," says Old Tregear.
  tregear-beacon-after:
    "There's oil under the floor," says Old Tregear. "She burned nine hours to the filling, when I kept her."
  tregear-nell:
    "She sews," says Old Tregear. "She thinks I don't know what she sews."
  hush-falls:
    Nobody talks easily in this room. The old man's silence takes up most of it.
  nell-sees-lantern:
    Nell puts out a finger and does not quite touch it. "That's ours," she says. "That hung in our shed." She turns and walks off towards the cottage.
  tregear-hello:
    "If it's about the wreck, there's nothing to say," says Old Tregear.
  vane-orders:
    "The magazine is closed by the captain's order," says Vane. "I'll give it up to a better sword or not at all."
  vane-stood:
    "I stood it as long as I could," says Vane. "Tell the boatswain."
  salazar-back:
    Salazar comes back from the galley, wiping his hands.
  bell-struck:
    Two and two and two and two. Eight bells, and the sound goes down through every deck of her.
  nell-hello:
    "You're the diver," says Nell. "You'll go down there, and you'll come up knowing. So I'll ask you now. When you know what my father did, will you see him hanged for it?"
  nell-again:
    "Well?" says Nell.
  nell-father:
    "He's not slept since I was thirteen," says Nell. "Tell me straight. Will you see him hanged?"
  nell-not-before-him:
    "Not in front of him," says Nell, hardly moving her lips.
  nell-light:
    "There's a thing in the back of the cave," says Nell. "Put it in front of him. Don't shout at him. He's been shouted at by better than you, every night for six years."
  nell-winch:
    "I can work a winch," says Nell. "Pull the cord in the bell when you want to shift, and I'll haul you across."
  nell-names:
    "I sewed them all down," says Nell. "It's in the loft. Somebody should have them in one place."
  nell-willing:
    She lets out a breath. "Then I'll mind your winch for you. Pull the cord in your bell when you want hauling to the other hatch." She sets off along the jetty.
  nell-cold:
    "Then you can haul your own bell," says Nell.
  wat-lets-go:
    Wat's fingers open one at a time. "Thank you, sir," he says. "I didn't like to put it down."
  wat-hello:
    "Is it my relief, sir?" says Wat. "I've been holding this glass ever such a while."
  wat-again:
    "Sir," says Wat.
  wat-creed:
    "He's fair, sir, but nothing stays with him. You tell him a thing, and you go below for a bit, and he's forgot you were ever there. He'll ask you for the word all over again. And don't tell him anything about the ship being lost. He won't have it."
  wat-glass:
    "It goes to the boatswain, sir, on the quarterdeck. It has to be turned where he can see."
  wat-captain:
    "In his cabin, sir. He wrote the word in the log and he locked the door."
  wat-word:
    "They don't tell me the word, sir. The captain writes it in the log."
  salazar-hello:
    "Another one," says Salazar. "Have they sent you to lie to me, or to tell me about the ship?"
  salazar-weather:
    "Thick, to the westward," says Salazar, as though you had asked him that. "Very thick. A man could miss anything."
  salazar-captain:
    "No," says Salazar. "Not him. I am wanted in the galley."
  salazar-cornered:
    "I came in here so as not to be asked that," says Salazar.
  salazar-walks-off:
    He turns his back on you.
  salazar-truth:
    You tell him what the ship is, and what year it is. He nods slowly. "My hands have been wet for a long time," says Salazar. "Thank you. You are the first who has said it. Now find out about the second light, and come and say that too."
  salazar-not-yet:
    "You are guessing," says Salazar. "Come back when you know."
  salazar-again:
    "I have said it," says Salazar. "It is lighter than it was."
  salazar-tells:
    You tell him about the cow and the lantern. "There were two lights," says Salazar. "One went out and one came on, and I saw it, and I called one light, because the captain wanted one light." He takes a key from round his neck. "Then it was not only me. Here. The word is in his log."
  creed-challenge:
    "Stand there," says Creed. "I don't know you. What's the word?"
  creed-accepts:
    "Candlemas it is," says Creed, and his shoulders come down an inch. "Carry on."
  creed-madman:
    "Lost?" says Creed. "She's under your feet, man." He turns his face away from you. "I'll not listen to that on my deck."
  creed-deaf:
    Creed looks through you. He is not going to hear a word from you until he has forgotten what you said.
  creed-watch:
    "I'll be relieved in the proper form or not at all," says Creed. "I've never left a deck without it."
  creed-light:
    "There she is," says Creed. "Bearing north, and steady. That's a weight off."
  creed-no-light:
    "I had it at two bells," says Creed. "Then I lost it. It will show again."
  creed-counts:
    Creed counts them under his breath, and nods.
  vane-bars:
    Sergeant Vane puts himself in the way. "Nobody goes in there, boarder, while I can hold a sword."
  vane-yields:
    Sergeant Vane gets up slowly and leaves his sword where it fell. "Fairly beaten," he says. "I can give it up to that. Go in."

before the game starts
  change the player to the diver
end before
