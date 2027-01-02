story
  title: The Doldrums
  id: e023-doldrums
  story-version: 0.1.0
  ifid: 3E0B7A54-6C1D-4F0E-9A26-51D8C7B2F023
  states: becalmed, accused, searching, confessed, blowing, raining
  use expanses
  use sailing

  on every turn while becalmed and one chance in 6
    phrase the-calm-goes-on

  on every turn while accused
    lower patience by 1
    phrase rail-eight when patience is 8
    phrase rail-four when patience is 4
    phrase rail-one when patience is 1
    lose boy-overboard when patience is 0

  on every turn while blowing and the Constance is under way and not the Constance is in irons and not the Constance is heading southwest
    phrase sails-draw

  on every turn while blowing and the Constance is within 1 of the Rain
    change the story to raining
    stop the Constance
    start squall
    phrase rain-begins

  when squall expires
    lose squall-gone
  authors:
    The Chord Elegance Corpus
  description: A becalmed barque, a dry throat, and a crew that wants somebody to blame.
  prologue:
    Nine days ago the wind went out of the sky like a breath, and the barque Constance Lund has not moved since.

    You are her purser, and have been for three weeks, because the last one died of fever in Freetown. You keep the books. The books say there should be water. The men say there is less than there should be, and they have begun to say why.

## The ship stays as she is while the sea around her changes.

create the Doldrums aka ocean
  an expanse
  size: 20 by 20
  wind: calm

  Flat grey water to every horizon.

  landmarks
    the Rain: 5, 6

create the Rain
  a room
  seen from afar: a grey column of rain, standing on the sea like a pillar in a church

  Rain, and nothing else in any direction.

create a Constance aka ship, barque, constance lund
  a vehicle, singular
  in the Doldrums at 9, 10
  movement: open
  drive: player
  commands: naval
  stride: 1 unit
  sight: 5
  aboard: the Waist, the Foredeck, the Bowsprit, the Galley, the Boat Skids, the Main Shrouds, the Main Top, the Quarterdeck, the Poop, the Saloon, the Purser's Cabin, the Mate's Cabin, the Passenger's Cabin, the Captain's Cabin, the Stern Gallery, the Forecastle, the Bosun's Store, the Tween Decks, the Sail Locker, the Hold, the Water Tier, the Pump Well
  boarded through: the Waist
  seen from afar: three bare masts, quite still

  The barque Constance Lund, three masts, Liverpool owned.

  sailing
    0 to 44 degrees: stopped
    45 to 180 degrees: 1 turn
    calm: stopped

  on the player steering while the player is not in the Quarterdeck
    refuse not-at-the-wheel

  on the player steering while dead-calm
    refuse no-wind-to-steer-by

## The bow is north on the map, so that fore and aft can be typed anywhere aboard.

extend action going
  grammar
    [go] fore or forward
      means direction north
    [go] aft
      means direction south
    [go] port or larboard
      means direction west
    [go] starboard
      means direction east

create the Deck
  a region

create the Waist
  a room
  in the Deck
  north to the Foredeck, audible
  south to the Quarterdeck, audible
  west to the Boat Skids, audible
  east to the Galley, audible
  up to the Main Shrouds, audible
  down to the Tween Decks

  The middle of the ship, open to the sky between the two high ends of her. Pitch has bubbled up out of the deck seams and dried there. The foredeck is forward and the quarterdeck aft, the boats lie to port and the galley to starboard, the main shrouds go up and a hatch goes down.

create the Foredeck
  a room
  in the Deck
  north to the Bowsprit, audible
  down to the Forecastle, audible

  A small raised deck around the foremast. The bowsprit runs out forward, the waist is aft, and a ladder goes down to where the men sleep.

create the Bowsprit
  a room
  in the Deck

  You sit astride the root of the great spar with your feet over the water. Nothing breaks under the bow, not even a bubble. The foredeck is aft.

create the Boat Skids
  a room
  in the Deck

  The longboat sits here in her chocks, bottom up, her planks opening in the heat. The waist is to starboard.

create the Galley
  a room
  in the Deck

  A black iron stove in a box of a deckhouse. The cook has let the fire die, having nothing to boil. The waist is to port.

create the Main Shrouds
  a room
  in the Deck
  up to the Main Top, audible

  Halfway up the ladder of tarred rope, where the deck looks small and the ropes are soft from the sun. The top is above you and the waist below.

create the Main Top
  a room
  in the Deck

  A platform the size of a table, forty feet over the deck. From here the sea is a plate, and the ship is a crumb on it.

create the Quarterdeck
  a room
  in the Deck
  up to the Poop, audible
  down to the Saloon

  after Mr Dace entering while Mr Dace is writing
    change Mr Dace to counting
    phrase dace-writes when the player is in the Quarterdeck

  The place the ship is worked from. The wheel stands by itself with nobody at it, there being nothing to steer. The waist is forward, the poop is up, and the companionway goes down to the saloon.

create the Poop
  a room
  in the Deck

  The highest deck and the last of her. The stern light hangs dead straight on its hook. The quarterdeck is below.

create the Saloon
  a room
  north to the Passenger's Cabin
  west to the Purser's Cabin
  east to the Mate's Cabin
  south to the Captain's Cabin through the cabin door

  A long table with a rail round it to stop the plates from sliding, which they have not done for nine days. Your own cabin is to port, the mate's to starboard, the passenger's forward and the captain's aft. The companionway goes up.

create the Purser's Cabin
  a room

  A bunk, a desk, and a dead man's coat on the hook. The saloon is to starboard.

create the Mate's Cabin
  a room

  As neat as a ruled page. The saloon is to port.

create the Passenger's Cabin
  a room

  The best of the spare cabins, made smaller by bales of cloth. The saloon is aft.

create the Captain's Cabin
  a room
  south to the Stern Gallery

  A wide low cabin across the stern. A barometer hangs by the bunk, and there is a worn place on the boards in front of it. The saloon is forward, and a narrow glazed door leads aft.

create the Stern Gallery
  a room
  in the Deck

  A balcony hardly deeper than a chair, hung out over the rudder. The sea is ten feet down and perfectly still. The captain's cabin is forward.

create the Forecastle
  a room
  south to the Bosun's Store

  Hammocks, sea chests, and the smell of men who may not wash. A ladder goes up to the foredeck, and the bosun's store is aft.

create the Bosun's Store
  a room

  Rope, tar and tallow, every coil hung on its own peg. The forecastle is forward.

create the Tween Decks
  a room
  north to the Sail Locker through the locker door
  down to the Hold

  Stacked camwood fills most of this low deck, red as raw meat where the bark is off. The hatch is above you. The sail locker is forward, and a ladder goes on down.

create the Sail Locker
  a room, dark

  Folded canvas to the deckhead, stiff with old salt. The way out is aft.

create the Hold
  a room, dark
  north to the Pump Well
  south to the Water Tier

  Barrels of palm oil lie bedded in the dark, sweet and rank together. The pump well is forward, the water tier is aft, and the ladder goes up.

create the Pump Well
  a room, dark

  A square shaft boxed in with planks, and the foot of the pump. The water down here is salt and black. The hold is aft.

create the Water Tier
  a room, dark

  after Mr Dace entering while Mr Dace is counting
    change Mr Dace to writing
    phrase dace-counts when the player is in the Water Tier

  Eight water casks lie on their sides in two rows, bung up, wedged tight. A tally board hangs on a nail. It is cooler here than anywhere aboard. The hold is forward.

create some sails aka sail, masts, mast
  a thing, plural of sail, scenery
  in the Deck

  Three masts of canvas.

  phrase detail while dead-calm:
    Every sail she has is set, and every one hangs like washing.

  phrase detail while blowing and the Constance is in irons:
    The leading edges are shaking. She is too near the wind.

  phrase detail while blowing and not the Constance is in irons:
    They are full and quiet, and pulling.

  phrase detail while raining:
    They are black with rain.

create a still water aka sea, water, horizon
  a thing, singular of still waters, scenery
  in the Deck

  Flat, grey, and too bright to look at for long. There is not so much as a ring where a fish has been.

create some deck seams aka pitch, seams
  a thing, plural of deck seam, scenery
  in the Waist

  The pitch is soft enough to take a thumbprint.

create a planking aka ship, deck, barque, planks
  a thing, singular of plankings, scenery
  in the Deck

  A hundred and ten feet of good oak, Liverpool owned, going nowhere.

create a hatch aka ladder, hatchway
  a thing, singular of hatches, scenery
  in the Waist and the Tween Decks

  A square of dark with a ladder in it.

create a bowsprit spar aka spar
  a thing, singular, scenery
  in the Bowsprit and the Foredeck

  A spar as thick as a man, pointing at nothing in particular.

create a longboat aka boat, boats
  a thing, singular, scenery
  in the Boat Skids

  Big enough for twenty, and nowhere to row to.

create a stove
  a thing, singular, scenery
  in the Galley

  Cold. There is a pan of peas on it, dry as shot.

create some ropes aka rope, ladder, shrouds
  a thing, plural of rope, scenery
  in the Main Shrouds

  Tarred hemp. It comes off on your hands.

create a stern light
  a thing, singular, scenery
  in the Poop

  It hangs so straight that you could check a wall by it.

create a long table aka table, plates
  a thing, singular, scenery
  in the Saloon

  Six places laid, and nobody hungry.

create a bunk aka bed
  a thing, singular, scenery
  in the Purser's Cabin and the Captain's Cabin

  Narrow, with a board to keep a man in when the ship rolls.

create a desk
  a thing, singular, scenery
  in the Purser's Cabin

  Your ledgers, squared to the edge.

create a dead man's coat aka coat, initials
  a thing, singular of dead man's coats, scenery
  in the Purser's Cabin

  His good one. Nobody has asked for it.

create some bales of cloth aka bales, cloth, bale
  a thing, plural of bale of cloth, scenery
  in the Passenger's Cabin

  Indigo cotton, folded as square as bricks.

create a barometer aka mercury, pointer, brass pointer
  a thing, singular, scenery
  in the Captain's Cabin

  The mercury has not moved in nine days. Neither, by the dust on it, has the brass pointer that a man would set if he were really reading it.

create some worn boards aka worn place, boards
  a thing, plural of worn board, scenery
  in the Captain's Cabin

  Two hollows, side by side, a knee's breadth apart.

create a rudder aka rail
  a thing, singular, scenery
  in the Stern Gallery

  A cabbage leaf floats beside it.

create some hammocks aka hammock, chests, sea chests
  a thing, plural of hammock, scenery
  in the Forecastle

  Every hammock hangs plumb.

create some coils aka coil, tar, tallow
  a thing, plural of coil, scenery
  in the Bosun's Store

  Every one is the same size and is hung the same way round.

create a camwood aka wood, bark
  a thing, singular of camwoods, scenery
  in the Tween Decks

  It is for dyeing cloth. It has already dyed the deck.

create a folded canvas
  a thing, singular of folded canvases, scenery
  in the Sail Locker

  Spare sails. Not one of them has been wanted.

create some oil barrels aka barrels, barrel, palm oil
  a thing, plural of oil barrel, scenery
  in the Hold

  Forty tons of oil, and not a drop of it to drink.

create a pump aka shaft
  a thing, singular, scenery
  in the Pump Well

  It sucks at black salt water when a man works it.

create a tally board aka board
  a thing, singular, scenery
  in the Water Tier

  A slate on a nail. Eight strokes for eight casks, and two of them struck through.

create a companionway aka steps, stairs
  a thing, singular of companionways, scenery
  in the Quarterdeck and the Saloon

  A steep ladder with brass on the treads.

create a wheel aka helm
  a thing, singular, scenery
  in the Quarterdeck

  Six spokes, one of them bound with cord so that a man can find it in the dark. She lies with her head to the north.

create a spyglass aka telescope, glass
  a thing, singular, scenery
  in the Main Top
  sight: 15

  A long brass spyglass, lashed to the rim of the top so that nobody can drop it on anybody.

create a brass lantern aka lamp
  a thing, singular, light-source, starts unlit
  in the Purser's Cabin

  A ship's lantern with a horn window.

create a mallet aka bung mallet
  a thing, singular
  in the Bosun's Store

  A wooden mallet, for starting bungs and for telling a full cask from a hollow one.

create a deck log aka log, logbook
  a thing, singular, readable with text "Monday the 3rd. Wind fell away at four bells, and the sea with it. Tuesday the 4th. Calm. Wednesday the 5th. Calm. The boy Tolly heard whistling at the pump, the first he has been known to, and the bosun boxed his ear for it."
  in the Mate's Cabin

  The ship's log, in Mr Dace's square hand, open at this month.

define counter casks-struck

define trait hollow-cask

## A cask is counted the first time it is struck and never again.

define trait water-cask
  water-cask states: plain, chalked

  on the player attacking, sounding while not the player has the mallet
    refuse knuckles

  on the player attacking, sounding while the player has the mallet
    raise casks-struck by 1 when it is plain
    change it to chalked
    phrase it-rings with cask = it when it is a hollow-cask
    phrase it-thuds with cask = it when it is not a hollow-cask

define action sounding
  grammar
    sound or tap or rap the target
    the target must be reachable
  default responses
    no answer:
      phrase nothing-to-sound

create an anchor cask
  a thing, singular, scenery, water-cask
  in the Water Tier

  A water cask with an anchor burned into the head.

create a crown cask
  a thing, singular, scenery, water-cask, hollow-cask
  in the Water Tier

  A water cask with a crown burned into the head.

create a star cask
  a thing, singular, scenery, water-cask, hollow-cask
  in the Water Tier

  A water cask with a star burned into the head.

create a hand cask
  a thing, singular, scenery, water-cask
  in the Water Tier

  A water cask with an open hand burned into the head.

create a thistle cask
  a thing, singular, scenery, water-cask, hollow-cask
  in the Water Tier

  A water cask with a thistle burned into the head.

create a moon cask
  a thing, singular, scenery, water-cask, hollow-cask
  in the Water Tier

  A water cask with a new moon burned into the head. There is something pale round the bung.

create a rose cask
  a thing, singular, scenery, water-cask
  in the Water Tier

  A water cask with a rose burned into the head.

create a bell cask
  a thing, singular, scenery, water-cask, hollow-cask
  in the Water Tier

  A water cask with a bell burned into the head.

define trait signable
  signable states: doubtful, signed

  on Mr Dace signing
    change it to signed

define action signing
  grammar
    sign the target
  the target must be held
  default responses
    no answer:
      phrase not-yours-to-sign

create a tally book aka tally
  a thing, singular, readable with text "Eight casks shipped at Freetown. Two drawn and struck off. Six should be full.", signable

  The water tally, ruled in columns.

  after Mr Dace giving
    change the story to accused
    change Tolly to held
    move Tolly to the Waist
    move Bosun Pratt to the Waist
    move the men to the Waist
    phrase word-goes-round

create Mr Dace aka mate, first mate
  a person, very honest, stubborn, accusable
  pronouns he
  in the Quarterdeck
  carries the tally book
  mood anxious
  temperament duty over fear
  never lies
  states, reversible: counting, writing, checking, agreed

  A long thin man with a pencil behind each ear. His lips move as he counts.

  phrase denies-it:
    "I counted them," says Mr Dace, and he goes white round the mouth. "I signed the count against myself. Would I have signed it?"

  goal go-down-to-count, low
    active when Mr Dace is counting
    act dace-sets-off
    move to the Water Tier

  goal go-up-to-write, medium
    active when Mr Dace is writing
    act dace-climbs
    move to the Quarterdeck

  goal check-the-count, high
    active when Mr Dace is checking
    move to the Water Tier
    act dace-strikes
    sign the tally book
    seek the player
    say dace-signed to the player
    give the tally book to the player

define topics for Mr Dace
  about "the casks", "the water", "the count" while Mr Dace is checking:
    refuse dace-says-wait
  about "the casks", "the water", "the count" while Mr Dace is agreed:
    refuse dace-says-done
  about "the casks", "the water", "the count" while Mr Dace is not agreed:
    phrase dace-by-the-book when casks-struck is 0
    phrase dace-asks when not casks-struck is 0
    Mr Dace asks how-many
  about the tally book: phrase dace-will-not-sign
  about the wheel: phrase dace-wheel
  about "signing", "signing the book": phrase dace-will-not-sign
  about "the captain": phrase dace-captain
  about "the boy", "luck", "the calm": phrase dace-luck
  about "steering": phrase dace-wheel

define exchange how-many for Mr Dace, assertive
  answer "five", "5", "five hollow":
    phrase dace-guess when not all-struck
    phrase dace-will-check when all-struck
    change Mr Dace to checking when all-struck
  answer "one", "two", "three", "four", "six", "seven", "eight", "1", "2", "3", "4", "6", "7", "8":
    phrase dace-throws-back
  on silence:
    phrase dace-waits

define condition nobody-to-accuse: becalmed or accused or confessed or blowing or raining

define condition onlooker: Mr Dace is here or Tolly is here or Bosun Pratt is here or Mother Okoro is here or the men is here

define condition in-private: Captain Isaksen is in the Captain's Cabin and not onlooker

define condition captain-will-answer: proofs is at least 2 and in-private

define mood warm like content, but brighter

define mood cold like suspicious, but darker

## How long the men will wait at the rail before the boy goes over it.

define counter patience starts 12

## Wax, cup and witness: each of the three is counted once.

define counter proofs

define sound whistling
  heard: Tolly begins to whistle, three notes up and two down, without knowing that he is doing it.
  heard from afar: Somewhere on deck a boy is whistling.

define timer nerves for Tolly
  quiet
  still
  steady
  shifting
  fidgeting
  humming
  pursing

define timer squall
  first-drops
    The rain comes across the water with a noise like a crowd, and then it is on you.
  heavy
  heavier
  heaviest
    You cannot see the bowsprit. Water is running out of the scuppers, all of it, back into the sea.
  steady
  slackening
    The rain is not so loud as it was.
  thinning
    There is a pale place in the cloud to the south.
  patchy
  last-drops
    You can count the drops on the deck.
  dripping

define action knocking
  grammar
    knock [on] the target
    knock at the target
  the target must be reachable
  default responses
    no answer:
      phrase nobody-answers

define trait door-of-the-captain
  door-of-the-captain states, reversible: quiet, knocked-upon

  on the player knocking
    change it to knocked-upon when Captain Isaksen is in the Captain's Cabin
    phrase isaksen-calls when Captain Isaksen is in the Captain's Cabin
    phrase nobody-answers when not Captain Isaksen is in the Captain's Cabin

create a cabin door aka captain's door
  a door, singular, openable, starts closed, door-of-the-captain

  A door with a brass handle worn bright.

create a locker door
  a door, singular, openable, lockable with the brass key, starts locked

  A plank door with a brass lock on it, the only lock forward of the mainmast.

create a brass key
  a thing, singular

  The key of the sail locker.

define action accusing
  grammar
    accuse the target
    blame the target
  the target must be reachable
  default responses
    no answer:
      phrase cannot-accuse

define trait accusable
  on the player accusing while nobody-to-accuse
    refuse too-soon-to-accuse

  on the player accusing while not nobody-to-accuse
    phrase denies-it

define action threatening
  grammar
    threaten the target
  the target must be reachable
  default responses
    no answer:
      phrase no-use-threatening

define action pleading
  grammar
    plead or reason with the target
    beg the target
  the target must be reachable
  default responses
    no answer:
      phrase no-use-pleading

define action asking-to-whistle
  grammar
    ask the target to whistle
    tell the target to whistle
    ask the target to whistle for a wind
  the target must be reachable
  default responses
    no answer:
      phrase no-whistler

define trait ringleader
  on the player threatening while not-at-the-rail
    refuse pratt-laughs

  on the player threatening while not not-at-the-rail
    lower patience by 2
    phrase pratt-threatened

  on the player pleading while not-at-the-rail
    refuse pratt-laughs

  on the player pleading while not not-at-the-rail
    phrase pratt-unmoved

define trait whistler
  on the player asking-to-whistle while dead-calm and not confessed
    refuse tolly-dare-not

  on the player asking-to-whistle while blowing or raining
    refuse tolly-has-whistled

  on the player asking-to-whistle while not (blowing or raining)
    set the Doldrums' wind to southwest
    change the story to blowing
    move Bosun Pratt to the Foredeck
    move the men to the Foredeck
    phrase wind-comes

define condition not-at-the-rail: becalmed or searching or confessed or blowing or raining

## The captain answers truly only in private, and only to two proofs.

define trait confessor
  on the player accusing while nobody-to-accuse
    refuse too-soon-to-accuse

  on the player accusing while not nobody-to-accuse
    phrase isaksen-confesses when captain-will-answer
    phrase isaksen-no-proof when in-private and not captain-will-answer
    phrase isaksen-denies when not in-private
    change its mood to cold when not in-private
    move the brass key to the player when captain-will-answer
    change the story to confessed when captain-will-answer

create Tolly aka boy, ship's boy
  a person, very loyal, impulsive, whistler, accusable
  pronouns he
  in the Waist
  mood nervous
  likes the player
  states: loose, held, safe

  A boy of twelve or so, sunburned to the colour of the camwood, who cannot keep still.

  phrase detail while Tolly is held:
    Two men have him by the arms, with his back against the rail.

  when nerves expires
    play sound whistling when becalmed
    restart nerves

  after the player asking or telling Tolly about anything
    restart nerves

  phrase denies-it:
    "Me, sir?" says Tolly. "I can't lift a bung, sir. I've tried."

define topics for Tolly
  about "whistling", "stopping", "quiet": phrase tolly-hushed
  about "the calm", "luck": phrase tolly-calm
  about "the bosun", "pratt", "bosun pratt": phrase tolly-pratt
  about "the captain", "captain isaksen": phrase tolly-captain
  about "the wind", "the rain", "the sails": phrase tolly-wind

create Bosun Pratt aka bosun
  a person, very stubborn, listener, ringleader, accusable
  pronouns he
  in the Forecastle
  mood resigned
  dislikes the player
  knows the-whistling, witnessed, certain

  A wide man with a tarred pigtail, and a voice for being heard over gales that has had nothing to shout over for nine days.

  influence ill-luck, passive, proximity
    makes mood anxious
    phrase pratt-looms on witnessed
    phrase pratt-shrugged-off on resisted

  after hearing the whistling
    change Bosun Pratt's mood to angry
    phrase pratt-growls when Bosun Pratt is here

  on the player showing the tally book
    first time
      raise doubts by 1
      phrase pratt-reads-tally
    second time
      phrase pratt-has-seen-it

  on the player showing the deck log
    first time
      raise doubts by 1
      phrase pratt-reads-log
    second time
      phrase pratt-has-seen-it

  on every turn while accused and doubts is 2
    change the story to searching
    change Tolly to safe
    change the cabin door to open
    phrase pratt-lets-go

  phrase denies-it:
    "I would sooner drink my own blood than a shipmate's water," says Pratt. "Say that again and I will show you some."

define counter doubts

define conversation the-jonah for Bosun Pratt, passive
  about "luck", "the calm", "bad luck", "the jonah"
  beat:
    phrase pratt-on-the-boy
  beat:
    phrase pratt-on-the-purser
  beat:
    phrase pratt-on-jonahs
  on parting:
    phrase pratt-parts
  on resuming:
    phrase pratt-resumes
  conclusion:
    phrase pratt-concludes

define topics for Bosun Pratt
  about "luck", "bad luck", "the calm", "the jonah": phrase pratt-said-so when the-jonah is concluded
  about "the boy", "tolly", "whistling": phrase pratt-boy
  about "the casks", "the water":
    phrase pratt-knows-nothing when becalmed
    phrase pratt-knows-now when not becalmed
  about "the old purser": phrase pratt-old-purser

create the men aka crew, sailors
  a person, plural of sailor
  in the Forecastle

  Eleven of them, cracked in the lips and slow in the eyes. They look at you and then at each other.

create Mother Okoro aka passenger
  a person, very generous, honest, accusable
  pronouns she
  in the Passenger's Cabin
  mood anxious
  never steals
  answers honestly
  temperament honor over fear
  knows the-cup-at-the-rail, witnessed, certain
  burdened by the-cup-at-the-rail
  states, reversible: guarded, trusting, stiff, unburdened

  A broad, upright woman of sixty in a blue wrapper of her own cloth. She trades out of Freetown, and she is going to Liverpool to ask a merchant why he has not paid her.

  goal speak-out, high
    active when Mother Okoro is trusting or accused or searching
    seek the player
    say okoro-tells to the player

  phrase denies-it:
    "I wondered how long it would be," says Mother Okoro. "Look at my corks, Mr Hale. My wax. My mark. I bought that water, and I have the receipt, and I will read it to you."

define exchange write-the-jars for Mother Okoro, assertive
  answer "yes", "aye":
    change Mother Okoro to stiff
    phrase okoro-stiff
  answer "no":
    change Mother Okoro to trusting
    phrase okoro-trusts
  on silence:
    phrase okoro-waits

define topics for Mother Okoro
  about the water jars:
    phrase okoro-asks
    Mother Okoro asks write-the-jars
  about "water", "the casks":
    phrase okoro-asks
    Mother Okoro asks write-the-jars
  about "the captain", "captain isaksen", "the cup":
    phrase okoro-not-yet when Mother Okoro is guarded or Mother Okoro is stiff
    phrase okoro-soon when Mother Okoro is trusting
    phrase okoro-again when Mother Okoro is unburdened
  about "cloth", "liverpool", "freetown": phrase okoro-cloth
  about "the calm", "luck": phrase okoro-luck

create some water jars aka jars, stone jars, jar
  a thing, plural
  in the Passenger's Cabin

  Four stone jars, corked and waxed, with her mark on every one. She paid for the water in them.

  on the player taking while not-with-okoro
    refuse jars-too-heavy

  on the player taking while not not-with-okoro
    phrase jars-are-hers

  after the player taking
    move the water jars to the Passenger's Cabin
    change Mother Okoro to stiff when Mother Okoro is guarded or Mother Okoro is trusting

define condition not-with-okoro: not Mother Okoro is here

create Captain Isaksen aka captain
  a person, very devout, honest, confessor
  pronouns he
  in the Captain's Cabin
  mood resigned
  honor before anyone, except the player
  states, reversible: praying, standing

  A big stooped man in a good black coat. There are candle burns on the cuffs.

  goal shoot-the-sun, medium
    active when searching
    move to the Quarterdeck
    act isaksen-takes-sight
    act isaksen-waits
    act isaksen-goes-below
    move to the Captain's Cabin

  on every turn while Captain Isaksen is standing and Captain Isaksen is in the Captain's Cabin and not the player is in the Captain's Cabin and not the player is in the Stern Gallery
    change Captain Isaksen to praying
    change the cabin door to closed

  goal stand-in-the-rain, high
    active when raining
    move to the Waist
    act isaksen-stands

  on every turn while Captain Isaksen is praying and the player is in the Captain's Cabin and Captain Isaksen is in the Captain's Cabin
    phrase isaksen-ready when the cabin door is knocked-upon
    phrase isaksen-caught when not the cabin door is knocked-upon
    change Captain Isaksen's mood to warm when the cabin door is knocked-upon
    change Captain Isaksen's mood to cold when not the cabin door is knocked-upon
    change Captain Isaksen to standing
    change the cabin door to quiet


define topics for Captain Isaksen
  about "the calm", "the wind", "luck":
    phrase isaksen-calm-cold when Captain Isaksen is cold
    phrase isaksen-calm-warm when not Captain Isaksen is cold
  about "praying", "prayer", "god":
    change Captain Isaksen's mood to cold
    phrase isaksen-not-praying
  about "the casks", "the water":
    phrase isaksen-water-cold when Captain Isaksen is cold
    phrase isaksen-water-warm when not Captain Isaksen is cold
  about the silver cup: phrase isaksen-cup

create a lump of wax aka wax, candle wax
  a thing, singular of lumps of wax
  in the Water Tier

  Good white beeswax, not tallow. It has run down the bung of the moon cask and set there. Nobody forward has ever owned a beeswax candle.

  after the player taking
    first time
      raise proofs by 1
      phrase wax-found

create a silver cup aka cup, christening cup
  a thing, singular
  in the Stern Gallery

  A child's christening cup, engraved with a name and one date where there should be two. Inside it is a green slime, the kind that grows in water casks.

  after the player taking
    first time
      raise proofs by 1
      phrase cup-found

define action rigging
  grammar
    spread or rig or hang the target
    put up the target
  the target must be reachable
  default responses
    no answer:
      phrase nothing-to-rig

define trait riggable
  riggable states: salty, spread, rinsed

  on the player rigging while the player is not in the Waist
    refuse rig-in-the-waist

  on the player rigging while it is spread or it is rinsed
    refuse awning-is-up

  on the player rigging while not (it is spread or it is rinsed)
    move it to the Waist
    change it to spread
    phrase awning-spread

## The rain takes one turn to wash the salt out of the awning. Water led to
## the breaker before that is spoiled, so the spoiling is looked at first, then
## the filling, and the washing last.

create an awning aka canvas
  a thing, singular, riggable
  in the Sail Locker

  The big waist awning, with a brass drain in the middle of it for a hose. The canvas is white with dried salt.

  on the player taking while the awning is spread or the awning is rinsed
    refuse awning-is-up

  on every turn while raining and the awning is spread and the hose is in the breaker
    change the breaker to brackish
    phrase breaker-spoiled

  on every turn while raining and breaker-ready and the awning is rinsed
    move Captain Isaksen to the Waist
    win wind-and-water

  on every turn while raining and the awning is spread
    change the awning to rinsed
    phrase awning-rinsed when the player is in the Waist

define condition breaker-ready: the hose is in the breaker and the breaker is dry and the breaker is in the Waist

## The breaker is tipped out for what the salt has done to it, whether or not
## anything else is lying in it.

remove from action emptying
  empty the target
  empty out the target

define action tipping-out
  grammar
    empty [out] the target
    tip [out] the target
    pour out the target
  the target must be reachable
  default responses
    no answer:
      phrase nothing-to-tip-out

define trait tippable
  tippable states, reversible: dry, brackish

  on the player tipping-out while it is not brackish
    refuse breaker-is-dry

  on the player tipping-out while it is brackish
    change it to dry
    move the canvas hose to the player when the canvas hose is in the breaker
    phrase breaker-emptied

create a canvas hose aka hose
  a thing, singular
  in the Bosun's Store

  Three fathoms of canvas hose, made to fit the awning's drain.

  on the player inserting while the awning is salty
    refuse nothing-to-lead-from

  on the player inserting while not-in-the-waist
    refuse nothing-to-lead-from

  after the player inserting
    phrase hose-led

define condition not-in-the-waist: not the player is in the Waist

create a breaker aka barrico, small cask
  a container, singular, tippable
  in the Boat Skids
  holds 1

  The longboat's water breaker, a small cask that one man can carry. It has been empty since Freetown.

  phrase detail while the breaker is brackish:
    There is an inch of salty water in it now.
define condition dead-calm: becalmed or accused or searching or confessed

define condition all-struck: casks-struck is 8

define phrase the-calm-goes-on, cycling
  The sails slat once against the masts, all together, and hang still again.
or
  A block creaks overhead. There is nothing to make it creak.
or
  The sun has not moved, or you have not noticed it.
or
  Someone forward laughs, and stops.
or
  Yesterday's cabbage leaf is still floating by the rudder, where the cook dropped it.

define phrase sails-draw, cycling
  The sails are full and quiet. Water talks along the hull.
or
  She leans, and holds her lean. The sails do not stir.
or
  The wake runs out behind her as straight as a rule.

override message going-vehicle-in-irons
  The leading edges of the sails shiver and shake. She is pointing too near the wind, and she stops dead. She must bear away.

override message steering-vehicle-no-such-command
  She is turned by degrees, so many to port or so many to starboard, and then sent ahead.

override message going-too-dark
  It is dark below, and there are ladders. You feel your way down and see nothing.

define phrases en-US
  rail-eight:
    "Say your say, purser," someone calls. The men are looking at the water.
  rail-four:
    They have him sitting on the rail. He is not making a sound.
  rail-one:
    "That is long enough," says Pratt.
  boy-overboard:
    It is a small splash. In a flat calm you hear all of it, and you hear it for a long time. The wind does not come.
  rain-begins:
    The dark line you have been steering for stands up over the bow and becomes a wall. The Constance goes into it with everything drawing.
  squall-gone:
    The sun comes out. The deck steams for a few minutes and is dry. All that water has gone through the scuppers into the sea, and there are eleven days to Liverpool, and no other cloud in the sky.
  nobody-answers:
    Nobody answers.
  isaksen-calls:
    "A moment," says a voice inside. A knee cracks. "Now. Come."
  isaksen-ready:
    The captain is on his feet by the barometer. "Mr Hale," he says. "You knock. It is a thing I notice."
  isaksen-caught:
    The captain is on his knees with his back to you. He gets up at once, and bends to the barometer as if he had been reading it. "The glass is steady," he says, and he does not look round.
  denies-it:
    "Not me," is the answer, and it sounds true.
  cannot-accuse:
    It has nothing to say for itself.
  too-soon-to-accuse:
    Accuse them of what? Nobody has asked you for a name.
  no-use-threatening:
    You are a purser. It would not carry.
  no-use-pleading:
    That is not who has to be persuaded.
  no-whistler:
    You get a blank look.
  pratt-laughs:
    Pratt looks at you until you stop.
  pratt-threatened:
    "You will write my name down, will you?" says Pratt, and the men laugh, and they lift the boy another foot. You have not helped him.
  pratt-unmoved:
    "He is only a boy," you say. "They are all only something," says Pratt.
  tolly-dare-not:
    "I mustn't, sir," says Tolly. "You know I mustn't."
  tolly-has-whistled:
    "I think it heard me the first time, sir," says Tolly.
  wind-comes:
    Tolly looks at the bosun, and at the captain, and wets his lips. He whistles it properly this time.{br}{br}Nothing. Then the hair moves on the back of your neck. Far up, one sail lifts its edge like a dog lifting an ear, and then they all go, crack, crack, crack, from the southwest. The bosun is roaring before the second crack, and the men run forward to the braces with him. The slatting has stopped. For the first time in nine days there is water talking along the hull.
  tolly-hushed:
    "Was I doing it?" says Tolly. He puts his hand flat over his mouth, and holds it there a while.
  tolly-calm:
    "They say someone brought it," says Tolly. "Mr Pratt says it's me. But it was calm already when I whistled, sir. I only did it because it was so quiet."
  tolly-pratt:
    "He boxed my ear," says Tolly. "He showed me how to splice, though. He was nice before."
  tolly-captain:
    "He goes out on his little balcony at night," says Tolly. "I've seen his candle on the water."
  tolly-wind:
    "If the front edges of the sails shake, you're too near the wind, and you've to turn her away from it," says Tolly. "If they're quiet, leave her be. You can't ever steer straight at where the wind comes from. You go along one side and then along the other."
  pratt-looms:
    Pratt says something low about luck, and nobody quite looks at anybody.
  pratt-shrugged-off:
    Pratt says something low about luck. Nobody takes it up.
  pratt-growls:
    "There," says Pratt. "There he goes again. Whistling for a wind, and look what we have got."
  pratt-reads-tally:
    You hold the tally up in front of Pratt's face. Three casks gone that nobody drew, and Mr Dace's name under it. He reads it with his lips. "A curse does not pull a bung," you say. The men look at one another. Pratt does not let go, but he has stopped smiling.
  pratt-reads-log:
    You put your finger on the page. The wind fell on Monday. The boy whistled on Wednesday. "I boxed his ear for it," says Pratt slowly. "It was Wednesday. It was already calm." His hand on the boy's collar has gone slack.
  pratt-has-seen-it:
    "I have seen that," says Pratt.
  pratt-lets-go:
    Pratt opens his hand. Tolly goes across the deck and behind you so fast that you only feel the wind of it. "Then it was a man," says the bosun. "Find me the man, purser. We will wait."
  pratt-on-the-boy:
    "You want to know about luck?" says Pratt. "You do not whistle on a ship. You whistle, and something answers. That boy whistled."
  pratt-on-the-purser:
    "And the old purser dead before we had cleared the river," says Pratt. "A good man. He sat on that chest and played cards with us. That was the first sign."
  pratt-on-jonahs:
    "You know what they did with Jonah," says Pratt. "It is in the book. The sea was quiet directly. I only say that it is in the book."
  pratt-parts:
    "Well," says Pratt. "It will keep."
  pratt-resumes:
    "As I was saying," says Pratt.
  pratt-said-so:
    "I have said it," says Pratt. "I do not say things twice."
  pratt-concludes:
    "That is all I have to say about luck," says Pratt. "The men can think."
  pratt-boy:
    "He has nobody," says Pratt. "Nobody would write a letter about him. I do not say that is a reason."
  pratt-knows-nothing:
    "Water?" says Pratt. "Ask the mate. I pull ropes."
  pratt-knows-now:
    "Three casks," says Pratt. "Three."
  pratt-old-purser:
    "That is his coat," says Pratt.
  okoro-tells:
    Mother Okoro takes hold of your sleeve. "I will say this once," she says quietly. "At night I do not sleep. I have seen the captain at the stern rail with a small cup. He fills it, and he pours it in the sea, and he fills it. I thought, it is not my ship. That was a poor thing to think."
  okoro-stiff:
    "Then write it," says Mother Okoro. "Four jars. Spell my name properly."
  okoro-trusts:
    She looks at you for some time. "Good," she says. "Sit down, Mr Hale. I may have something to tell you."
  okoro-waits:
    She waits. She is better at it than you are.
  okoro-asks:
    "Four jars, bought with my own money," says Mother Okoro. "I know what thirsty men say about a woman with water. So tell me plainly. Will you write them in your book?"
  okoro-not-yet:
    "He is a man with something on him," says Mother Okoro, and looks at her hands. "So am I."
  okoro-soon:
    "Not in one breath," says Mother Okoro. "I am coming to it."
  okoro-again:
    "At the stern rail, at night, with a cup," says Mother Okoro. "I told you."
  okoro-cloth:
    "Indigo, and some red," says Mother Okoro. "A merchant in Water Street has had forty lengths of it for a year and has not paid me. I am going to stand in his shop."
  okoro-luck:
    "In my mother's town, when the rain was late, people also looked round for somebody," says Mother Okoro. "I did not care for it there."
  jars-too-heavy:
    You can hardly tilt one. Besides, her mark is on it, and she has only gone next door.
  jars-are-hers:
    Mother Okoro does not move, but she says, "Those are mine," and you put your hand back in your pocket. She will remember it.
  isaksen-takes-sight:
    Captain Isaksen comes to the rail with his sextant and measures the height of the sun, as he does every noon, though the ship is where she was.
  isaksen-stands:
    Captain Isaksen has come up on deck without his hat, and stands with his face turned up.
  isaksen-waits:
    The captain writes a figure on his cuff.
  isaksen-goes-below:
    The captain folds the sextant away and turns for the ladder.
  isaksen-confesses:
    You put it to him quietly, and you put the proofs beside it. He does not look at the barometer.{br}{br}"She was four," he says. "It is her cup. I thought, He will not hear me for myself. I will give Him something that costs." He sits down on the bunk. "A cup for a wind. And when none came, another. I have poured three casks into the sea, Mr Hale, and I would have let them drown the boy sooner than say so on deck."{br}{br}He puts a brass key in your hand. "The awning is in the sail locker. If it rains, let there be something to catch it. And tell the boy he may whistle. I have tried everything else."
  isaksen-no-proof:
    "Have you a reason to say so?" says the captain. "One is not enough, to say that to a man. Come back when you can prove it."
  isaksen-denies:
    The captain looks past you to see who might have heard. "No," he says loudly. "No. Go back to your books." It is plain that he will never say anything else on an open deck.
  isaksen-calm-cold:
    "It is weather," says the captain.
  isaksen-calm-warm:
    "I have been thirty years at sea and I have never been so quiet," says the captain. "A man hears himself. If a wind comes, Mr Hale, it will come from the southwest, and there will be rain in it."
  isaksen-not-praying:
    "I was reading the glass," says the captain.
  isaksen-water-cold:
    "Ask Mr Dace," says the captain.
  isaksen-water-warm:
    "Is it so low?" says the captain. He touches his cuff. "Is it as low as that?"
  isaksen-cup:
    He looks at the cup and then at the window. "Where did you find it?" he says, but he knows.
  wax-found:
    You peel it off with a thumbnail. Somebody has stood here with a church candle, and drawn a bung, and stood a long time.
  cup-found:
    It was wedged behind the rail post, where a man leaning over the water would have it to hand.
  awning-is-up:
    The awning is up, and wants to stay there.
  rig-in-the-waist:
    It is made for the waist, and there is nothing to hang it from here.
  awning-spread:
    You haul the awning out from rail to rail and make it fast. It hangs over the waist like a slack grey belly, with the brass drain at the bottom of it. Salt sifts down on your hands.
  awning-rinsed:
    The first of the rain runs down the awning white with salt, and out through the drain, and across the deck. Behind it the water comes clear.
  breaker-spoiled:
    The first of the rain goes down the awning, takes nine days of salt with it, and runs down the hose into the breaker. You taste it, and spit.
  breaker-emptied:
    You tip the salt water out across the deck and pull the hose clear.
  breaker-is-dry:
    There is nothing in it to tip out.
  nothing-to-tip-out:
    There is nothing in that to tip out.
  nothing-to-lead-from:
    There is nothing here to lead it from.
  hose-led:
    You push one end over the awning's drain and lay the other in the breaker.
  wind-and-water:
    The water comes down the hose as thick as a wrist and rings in the bottom of the breaker, and then it stops ringing, because the breaker is filling. The men come with buckets, with boots, with their hats.{br}{br}The captain stands in the middle of the deck with his good coat black with rain. He takes off his hat in front of all of them, and he says his grace out loud, from the beginning to the end. Nobody laughs. Somewhere above, a boy is whistling, and the Constance Lund goes on toward the north.
  nothing-to-rig:
    That is nothing to spread.
  not-at-the-wheel:
    The wheel is on the quarterdeck, and she answers to nothing else.
  no-wind-to-steer-by:
    You lay hands on the wheel and it turns as loosely as a wheel in a toyshop. There is no wind to steer by.
  knuckles:
    You rap with your knuckles. The oak is two inches thick, and it tells you nothing.
  it-rings:
    You strike {the cask}. It rings, a long hollow note, and you chalk a cross on the head.
  it-thuds:
    You strike {the cask}. It thuds. Full to the bung. You chalk a stroke on the head.
  nothing-to-sound:
    That has nothing to tell you, however hard you knock.
  not-yours-to-sign:
    It is not a thing for your name.
  word-goes-round:
    There was a man on the ladder, listening. You hear his bare feet run forward, and then voices, and then a great many voices at once. They are shouting for the boy.
  dace-sets-off:
    Mr Dace shuts the tally book on his finger and sets off for the hold, to count again.
  dace-climbs:
    Mr Dace starts back up to the quarterdeck to write it down.
  dace-counts:
    Mr Dace holds up a candle end and counts the casks with his finger, twice.
  dace-writes:
    Mr Dace writes a figure in the tally book, looks at it, and goes on looking.
  dace-strikes:
    Mr Dace goes along the casks with his fist and his ear, and at the fifth hollow one he takes off his hat.
  dace-signed:
    "Five," says Mr Dace. "Two I drew. Three I did not. I have put my name to it, and I wish I had not had to."
  dace-by-the-book:
    "Eight shipped, two drawn, six full," says Mr Dace. "That is what the book says. I have counted eight casks forty times, and there are always eight. I have not had the heart to strike them. If you take a mallet to them, Mr Hale, come and tell me how many ring hollow."
  dace-asks:
    "You have been at them with a mallet. I heard you," says Mr Dace. "How many ring hollow?"
  dace-guess:
    "You have not struck all eight," says Mr Dace. "That is a guess. I do not write down guesses."
  dace-will-check:
    Mr Dace is quiet for a moment. "Five. Then I must hear it for myself. Wait for me, and say nothing."
  dace-throws-back:
    "No," says Mr Dace at once. "I hoped for better from a man who keeps books. Go and strike them again."
  dace-wheel:
    "She points north as she lies," says Mr Dace. "Say how many degrees to port or to starboard, and she will come round. Then ahead, and she goes. West is ninety to port. If there were a wind. And she will not go within forty-five degrees of where it comes from, not for you and not for the owners."
  dace-says-wait:
    "I have heard you," says Mr Dace. "Let me go and hear the casks."
  dace-says-done:
    "Five hollow, and my name under it," says Mr Dace.
  dace-waits:
    Mr Dace waits, with his pencil ready.
  dace-will-not-sign:
    "I will not put my name to a number I have not checked," says Mr Dace. "Not for you, and not for the owners."
  dace-captain:
    "The captain is in his cabin," says Mr Dace. "Knock. He does not like to be walked in upon."
  dace-luck:
    "I do not hold with luck," says Mr Dace. "I hold with casks."

create Hale
  a person
  playable
  starts in the Waist

  You, in a borrowed coat with another man's initials in the collar.

  after hearing okoro-tells
    raise proofs by 1
    change Mother Okoro to unburdened

before the game starts
  change the player to Hale
  start Tolly's nerves
