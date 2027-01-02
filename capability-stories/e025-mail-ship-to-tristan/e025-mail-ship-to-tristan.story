story
  title: The Mail for the Far Island
  id: e025-mail-ship-to-tristan
  story-version: 1.0.0
  ifid: F3F80D39-ADB4-4191-AA5F-935BD218CAAB
  states: swell, cross-sea, gale, running, anchored
  use expanses
  use sailing
  authors:
    The Elegance Corpus
  description: Eleven days out with the yearly mail, and one letter that ought not to arrive.
  prologue:
    1934, and the eleventh day out from the Cape. The Constant Ellen carries the mail to Skerrow once a year, and you have been her skipper for sixteen of them. The island is close now, up to the north under its own cloud, and the ketch is standing southwest, away from it, because that is the only way the wind will let her go on this tack. Sooner or later you must put her about. She has been slow and stubborn since the Cape, the deckhand is green in the face, and there are two passengers below who do not talk to each other.

  on every turn
    raise the minutes by 5
    raise the hours by 1 when the minutes is at least 60
    set the hours to 0 when the hours is at least 24
    select on the chronometer's state
      when quiet-hour
        change the chronometer to cape-hour when the minutes is at least 60
      when cape-hour
        change the chronometer to quiet-hour when the minutes is at least 60
    set the minutes to 0 when the minutes is at least 60

  on every turn while the Cape operator is in the Radio Nook and cape-deaf
    phrase cape-signs-off when the player is in the Radio Nook
    move the Cape operator offstage

  on every turn while the Cape operator is in the Radio Nook and the player is not in the Radio Nook
    move the Cape operator offstage

  on every turn while running and the Constant Ellen is at the Anchorage
    change the story to anchored
    phrase anchor-down

## The ship's clock runs five minutes to the turn. The Cape listens in the first half of every even hour.

define counter hours starts 15
define counter minutes starts 5

define condition cape-deaf: the chronometer is quiet-hour or the minutes is at least 30

## Trim. She sails with one mailbag forward and two right aft, and no other way.

define trait mailbag
  on the player taking while any bag-in-hand
    refuse one-bag-at-a-time

  on the player taking while no bag-in-hand
    phrase bag-lifted

  after the player dropping
    phrase bag-forward when it is in the Forepeak
    phrase bag-aft when it is in the Lazarette
    phrase trim-now-right when in-trim

  on the player opening, giving
    refuse bag-sealed

define condition bag-in-hand: it is a mailbag and the player has it
define condition forward-bag: it is a mailbag and it is in the Forepeak
define condition canvas-forward: the canvas bag is in the Forepeak and the leather bag is in the Lazarette and the tarred bag is in the Lazarette
define condition leather-forward: the leather bag is in the Forepeak and the canvas bag is in the Lazarette and the tarred bag is in the Lazarette
define condition tarred-forward: the tarred bag is in the Forepeak and the canvas bag is in the Lazarette and the leather bag is in the Lazarette
define condition in-trim: canvas-forward or leather-forward or tarred-forward
define condition head-heavy: any forward-bag and not in-trim
define condition bow-light: no forward-bag

## Shipboard words for the way about the boat.

extend action going
  grammar
    fore or forward
      means direction north
    go fore or forward
      means direction north
    aft
      means direction south
    go aft
      means direction south
    port
      means direction west
    go [to] port
      means direction west
    starboard
      means direction east
    go [to] starboard
      means direction east

override message waiting-time-passes, cycling
  You let five minutes go by.
or
  You wait. The sea does not.
or
  Five more minutes.

override message going-no-exit-that-way
  There is no way through there.

## Putting her about.

remove from action steering
  come about

define action tacking
  grammar
    come or go or put about
    put or bring [the] ketch or her or boat about
    tack
    ready about

  on the player tacking while the player is not in the Cockpit
    refuse not-at-the-tiller

  on the player tacking while anchored
    refuse she-is-anchored

  on the player tacking while running
    refuse already-about

  on the player tacking while head-heavy
    refuse misses-stays

  on the player tacking while bow-light
    refuse falls-off

  on the player tacking while Hal is not in the Foredeck
    refuse nobody-at-the-jib

  on the player tacking while Hal is in the Foredeck
    send the Constant Ellen to the Anchorage
    change the story to running
    phrase comes-about

define action ordering
  grammar
    send or order the crewman forward or fore
    send or order the crewman to [the] jib or foredeck
    send or order the crewman to [the] jib sheet
    tell the crewman to go forward or fore
  the crewman must be visible
  default responses
    no answer:
      phrase not-crew

define trait deckhand
  on the player ordering while it is in the Foredeck
    refuse hal-already-forward

  on the player ordering while Hal is bristling
    refuse hal-will-not-hear

  on the player ordering while Hal is not bristling
    move it to the Foredeck
    phrase hal-goes-forward

## The weather gets up in two steps while she stands on the long board.

define sequence the weather
  at turn 14
    phrase sea-crosses when swell
    play sound rising-wind when swell
    change the story to cross-sea when swell
  34 turns later
    phrase gale-comes when cross-sea
    play sound gale-wind when cross-sea
    change the story to gale when cross-sea

define sequence landfall
  when the Anchorage comes into sight
    phrase land-in-sight

define sound rising-wind
  heard: The note of the wind in the rigging climbs from a hum to a whine.

define sound gale-wind
  heard: The whine in the rigging goes up into a shriek and stays there.

define sound radio-static
  heard: The set crackles, hums, and settles to a steady hiss.

define image compass-card from "images/compass-card.png"

## The sea and the ketch.

create the Southern Ocean
  an expanse
  size: 60 by 60
  wind: from west
  south is blocked: ice-to-the-south
  west is blocked: ice-to-the-south

  Grey water in long ridges, all the way round the world and back.

  landmarks
    the Anchorage: 39, 34

create Constant Ellen
  a vehicle, singular
  in the Southern Ocean at 40, 30
  movement: open
  drive: control
  stride: 2 units
  sight: 3
  seen from afar: two tan sails and a black hull
  aboard: the Cockpit, the Lazarette, the Side Deck, the Foredeck, the Bowsprit, the Companionway, the Galley, the Radio Nook, the Saloon, the Passengers' Cabin, the Skipper's Berth, the Mail Hold, the Forepeak
  boarded through: the Side Deck

  A gaff ketch of forty-one feet, black-hulled, with two tan sails and the Post Office pennant at her mizzen.

  sailing
    0 to 44 degrees: stopped
    45 to 60 degrees: 8 turns
    61 to 180 degrees: 1 turn
    calm: stopped

create the Deck
  a region

create the Cabins
  a region

create a sea aka waves, water, ocean, swell
  a thing, singular, scenery
  in the Deck

  Cold grey water, and no other sail on it.

  phrase detail while swell:
    It comes from the west in long even hills.
  phrase detail while cross-sea:
    A second sea is running across the first, and where they meet the tops jump.
  phrase detail while gale:
    The tops are blowing off in white streaks. It is a full gale, and she is bearing it.
  phrase detail while running:
    With the wind on her other side the seas lift her along instead of stopping her.
  phrase detail while anchored:
    In the lee of the island it lies almost flat, dark with kelp.

create a wind aka rigging, sails, sail
  a thing, singular, scenery
  in the Deck

  West, as it nearly always is down here. The tan sails are full of it.

create a ketch aka boat, ship, hull, ellen
  a thing, singular, scenery
  in the Cockpit, the Side Deck, the Foredeck, the Bowsprit, the Lazarette, the Companionway, the Saloon and the Forepeak

  Forty-one feet of pitch pine, older than you are.

  phrase detail while head-heavy:
    She is down by the head. Her bow goes into each sea and is slow to come out.
  phrase detail while bow-light:
    She is squatting. There is nothing forward to hold her bow down, and the wind pushes it about.
  phrase detail while in-trim:
    She is sitting level, and she feels alive again.

create the Cockpit
  a room
  in the Deck
  north to the Side Deck
  south to the Lazarette
  down to the Companionway

  The middle of the boat, and the only place in her to be cold in comfort. The tiller comes in over the stern beside the compass. The side deck runs forward, a hatch aft opens on the lazarette, and the companionway goes down into the warm.

create a tiller aka helm
  a thing, singular, scenery
  in the Cockpit

  Ash, worn to the shape of your hand. COME ABOUT is the order that matters today.

  on the player touching, pushing, pulling
    phrase feel-head-heavy when head-heavy
    phrase feel-bow-light when bow-light
    phrase feel-right when in-trim

  after the player examining
    phrase feel-head-heavy when head-heavy
    phrase feel-bow-light when bow-light
    phrase feel-right when in-trim

create some hatches aka hatch, companionway, lazarette
  a thing, plural of hatch, scenery
  in the Cockpit

  One goes down to the cabins and one goes aft into the lazarette. Both are narrower than they were when you were thirty.

create a compass aka compass card, card
  a thing, singular, scenery
  in the Cockpit

  A card floating in spirit, with a brass lid.

  after the player examining
    show image compass-card when client has images
    phrase compass-southwest when not running and not anchored
    phrase compass-north when running
    phrase compass-still when anchored

create the Side Deck
  a room
  in the Deck
  north to the Foredeck
  down to the Anchorage while the Constant Ellen is at the Anchorage

  A strip of wet planking between the cabin top and the rail, with a lifeline to hold. This is the dinghy's place. The foredeck is forward and the cockpit aft.

create a dinghy
  a thing, singular, scenery, enterable
  in the Side Deck

  Ten feet of clinker planking.

  phrase detail while not anchored:
    It lies keel up under its lashings, on the planking of the side deck.
  phrase detail while anchored:
    It has been turned over and put in the water. The ladder is down to it.

  on the player entering, untying, taking while the story is not anchored
    refuse dinghy-not-yet

  on the player entering, untying, taking while the story is anchored
    refuse dinghy-ready

create a lifeline aka rail, planking
  a thing, singular, scenery
  in the Side Deck

  A wire from end to end of her. One hand for yourself and one for the ship.

create the Foredeck
  a room
  in the Deck
  north to the Bowsprit

  The narrow end, where the water comes aboard first. The jib sheet leads to a cleat here, and somebody has to stand by it when she tacks. The bowsprit sticks out ahead.

create a jib sheet aka jib, sheet, cleat
  a thing, singular, scenery
  in the Foredeck

  When she comes through the wind, the jib must be held aback and then let go. It cannot be done from the tiller.

create the Bowsprit
  a room
  in the Deck

  You lie along the spar with your boots hooked in the net. The whole of the ketch is behind you, and the sea goes by underneath.

create a bow
  a thing, singular, scenery
  in the Bowsprit

  You can judge her trim from here better than anywhere.

  after the player examining
    phrase bow-head-heavy when head-heavy
    phrase bow-bow-light when bow-light
    phrase bow-right when in-trim

create a net aka spar
  a thing, singular, scenery
  in the Bowsprit

  Tarred cord. It has caught you twice in sixteen years.

create the Lazarette
  a room
  in the Cabins

  A crawling space in the very stern, meant for rope and paint. There is room for heavy things here, over the deep part of the keel. The hatch forward leads back to the cockpit.

create some rope coils aka rope, coils, paint
  a thing, plural of rope coil, scenery
  in the Lazarette

  Spare warp, and some tins of black paint, all pushed to the side.

## Below.

create the Companionway
  a room
  in the Cabins
  north to the Saloon
  west to the Galley
  east to the Radio Nook

  The foot of the ladder, where everyone drips. The galley is to port and the radio nook to starboard. The saloon is forward.

create a chronometer aka clock
  a thing, singular, scenery
  in the Companionway and the Radio Nook
  states, reversible: quiet-hour, cape-hour

  The ship's chronometer, wound every morning since the Cape.

  on the player examining
    phrase clock-on-the-hour when the minutes is 0
    phrase clock-reads with minutes = the minutes with hours = the hours when the minutes is more than 0
    phrase clock-cape-listens when not cape-deaf

create a ladder aka oilskins
  a thing, singular, scenery
  in the Companionway

  Six steps, with oilskins hung on either side.

create the Galley
  a room
  in the Cabins

  A stove on gimbals and just enough floor to stand on. A tin is wedged on the shelf.

create a stove aka gimbals, shelf
  a thing, singular, scenery
  in the Galley

  It swings to stay level while everything else does not.

create a biscuit tin aka tin
  a container, singular, scenery, openable, starts closed
  in the Galley

  A dented tin with a picture of a lighthouse on it.

create a ginger biscuit aka biscuit, ginger
  a thing, singular
  in the biscuit tin

  The last ginger biscuit. Your mother held that ginger was the only thing for a bad stomach. Said aloud, that is an insult. Handed over without a word, it is a biscuit.

  on the player eating
    refuse biscuit-is-not-for-you

  after the player giving the ginger biscuit to Hal
    change Hal to steady
    phrase hal-takes-biscuit
    remove the ginger biscuit

create the Radio Nook
  a room
  in the Cabins

  A chart table folded into the side of the boat, with a drawer under it and the radio above. A card is pinned beside the set, and the chronometer ticks in its box.

create a radio aka set, wireless
  a thing, singular of radios, scenery, switchable, starts off
  in the Radio Nook

  A grey set with one good dial. You can SWITCH ON the set and CALL THE CAPE.

  after the player switching on
    play sound radio-static

create a log card aka radio card, notice
  a thing, singular, scenery
  in the Radio Nook

  A square of pasteboard with your own capitals on it.

  on the player reading, examining
    phrase card-says

create a chart table aka table, desk
  a thing, singular, scenery
  in the Radio Nook

  The chart of Skerrow is mostly white paper.

create a chart aka chart of skerrow
  a thing, singular of charts, scenery
  in the Radio Nook

  Skerrow is a black tooth with one beach marked on it. Everything that goes on or off the island crosses that beach.

create a drawer
  a container, singular, scenery, openable, starts closed
  in the Radio Nook

  A shallow drawer that sticks.

create a withdrawal form aka form, post office form
  a thing, singular
  in the drawer
  states: blank, signed

  A buff form with a dotted line at the foot.

  on the player reading, examining
    phrase form-says
    phrase form-says-signed when the withdrawal form is signed

  on the player giving the withdrawal form to Mr Penhallow while Mr Penhallow is composed
    refuse form-means-nothing

  on the player giving the withdrawal form to Mr Penhallow while Mr Penhallow is shaken
    refuse form-false-name

  on the player giving the withdrawal form to Mr Penhallow while Mr Penhallow is relieved
    refuse form-is-done

  on the player giving the withdrawal form to Mr Penhallow while not the player has the long envelope
    refuse form-needs-the-letter

  after the player giving
    phrase form-is-for-the-sender when not Mr Penhallow has the withdrawal form
    phrase form-signed when Mr Penhallow has the withdrawal form
    move the long envelope to Mr Penhallow when Mr Penhallow has the withdrawal form
    change the withdrawal form to signed when Mr Penhallow has the withdrawal form
    change Mr Penhallow to relieved when Mr Penhallow has the withdrawal form
    move the withdrawal form to the player

create the Saloon
  a room
  in the Cabins
  north to the Mail Hold
  west to the Passengers' Cabin
  east to the Skipper's Berth

  A table, two benches, and a lamp that swings in circles. The passengers' cabin is to port and your own berth to starboard. The mail hold is forward, through a low door.

create a saloon table aka bench, benches, lamp
  a thing, singular, scenery
  in the Saloon

  The table has a rail round it to keep the plates on.

create a low door aka door
  a thing, singular, scenery
  in the Saloon

  It leads forward to the mail hold, and it is hooked open.

create an island pilot aka pilot book, pilot, book
  a thing, singular
  in the Saloon
  states: shut, consulted

  The Admiralty's book of the southern islands. Skerrow has half a page.

  on the player reading, examining
    change the island pilot to consulted
    phrase pilot-on-skerrow

create the Passengers' Cabin
  a room
  in the Cabins

  Two bunks and a curtain between them. Miss Rook's side is as neat as a drawer. A valise is strapped to the foot of the other bunk.

create a valise aka suitcase, initials, straps, lock, leather
  a thing, singular, scenery
  in the Passengers' Cabin

  Good leather. The initials stamped by the lock are A. T., and somebody has been at them with a penknife.

create some bunks aka bunk, curtain
  a thing, plural of bunk, scenery
  in the Passengers' Cabin

  Narrow, and damp at the edges.

create the Skipper's Berth
  a room
  in the Cabins

  Your own bunk, with a shelf along it where the Post Office work gets done. There is a letter scale on the shelf and a wire rack beside it.

create a bunk aka shelf
  a thing, singular, scenery
  in the Skipper's Berth

  You have not been in it for more than two hours together since the Cape.

create a letter scale aka scale, scales
  a thing, singular, scenery
  in the Skipper's Berth

  Brass, with a pointer that reads in ounces. WEIGH a letter to use it.

create a wire rack aka rack
  a container, singular, scenery
  in the Skipper's Berth
  holds 1

  A rack for one letter: the one you are not happy about.

create the Mail Hold
  a room
  in the Cabins
  north to the Forepeak

  A dry cupboard of a place that smells of canvas. The mailbags ought to be here, but there was a cargo of flour to fit in and they went forward instead. The forepeak is through the hatch ahead.

create a flour aka cargo, sacks, mailbags
  a thing, singular, scenery
  in the Mail Hold

  Forty sacks for the island, packed too tight to shift. The mailbags are in front of them, in the forepeak, where they do no good at all.

create the Forepeak
  a room
  in the Cabins

  The sharp end of the boat, wet and loud. Every sea she meets goes by an inch from your ear.

create a canvas bag aka mailbag, bag
  a thing, singular, mailbag
  in the Forepeak

  A mailbag in new white canvas, sealed with lead. It is a good deal heavier than paper has any right to be.

create a leather bag aka mailbag, bag
  a thing, singular, mailbag
  in the Forepeak

  A mailbag in cracked brown leather, sealed with lead, and quite as heavy as the others.

create a tarred bag aka mailbag, bag
  a thing, singular, mailbag
  in the Forepeak

  A mailbag in black tarred cloth, sealed with lead. It is full of seed catalogues, by the weight.

## The registered mail.

define trait letter
  on the player weighing while not the player can reach the letter scale
    refuse needs-scale

  on the player weighing while the player can reach the letter scale
    phrase weighs

  on the player opening, reading
    refuse never-broken-a-seal

  on the player giving
    refuse letters-go-in-the-pouch

  on the player showing
    phrase penhallow-too-relieved when Mr Penhallow is here

  after the player inserting
    phrase nothing-to-go-on when it is in the wire rack and the Cape operator is waiting
    phrase not-this-one when it is in the wire rack and the Cape operator is heard
    change the long envelope to singled-out when the long envelope is in the wire rack and the Cape operator is heard

define condition stray-letter: it is a letter and it is not in the registered pouch and not Mr Penhallow has it

define action weighing
  grammar
    weigh the target
    weigh the target on [the] scale
    put the target on [the] scale or scales
  the target must be reachable
  default responses
    no answer:
      phrase too-big-for-the-scale

create a registered pouch aka pouch
  a container, singular, openable, starts closed
  in the Mail Hold

  A flat leather pouch for registered mail. The label says FIVE LETTERS, SKERROW, TO BE SIGNED FOR.

  counter doubts

  on the player giving the registered pouch to Ruth Rook while any stray-letter
    refuse ruth-counts-short

  on the player giving the registered pouch to Ruth Rook while Mr Penhallow is relieved and not the player has the withdrawal form
    refuse ruth-wants-the-form

  after the player giving the registered pouch to Ruth Rook
    lose notice-served when Mr Penhallow is not relieved and the registered pouch's doubts is at least 1
    phrase ruth-warns when Mr Penhallow is not relieved and the registered pouch's doubts is 0
    move the registered pouch to the player when Mr Penhallow is not relieved
    raise the registered pouch's doubts by 1
    win mail-delivered when Mr Penhallow is relieved

  on the player giving the registered pouch to Hal
    refuse pouch-is-for-the-post-room

  on the player giving the registered pouch to Agnes Rook
    refuse pouch-is-for-the-post-room

  on the player giving the registered pouch to Mr Penhallow
    refuse pouch-is-for-the-post-room

  on the player giving the registered pouch to Enoch Marl
    refuse pouch-is-for-the-post-room

  after the player putting the counter
    phrase ruth-waits

create a blue letter aka letter
  a thing, singular, letter
  in the registered pouch

  Pale blue, addressed to Miss R. Rook, Post Room, Skerrow. The postmark is Durban, 3 March.

  phrase weighs:
    The pointer stops at one ounce.
  phrase not-this-one:
    One ounce, and posted at Durban. That is not what the Cape described. You take a last look at it in the rack and leave it for the moment.

create a black-edged letter aka letter
  a thing, singular, letter
  in the registered pouch

  Edged in black, addressed to Mr E. Marl. The postmark is Dock Road, 12 March.

  phrase weighs:
    The pointer stops at one ounce. It is a single sheet.
  phrase not-this-one:
    Dock Road, and the twelfth, but it weighs one ounce and not three. Somebody has died, that is all. It is not this one.

create a long envelope aka envelope, letter
  a thing, singular, letter, overboardable
  in the registered pouch
  states: unremarked, singled-out
  counter second-thoughts


  on the player showing the long envelope to Mr Penhallow while the long envelope is unremarked
    refuse penhallow-one-letter-like-another

  on the player showing the long envelope to Mr Penhallow while the long envelope is not unremarked
    change Mr Penhallow to shaken when Mr Penhallow is composed
    phrase penhallow-sees-it

  Long and stiff, addressed by typewriter to The Headman, Skerrow. The postmark is Dock Road, 12 March.

  phrase weighs:
    The pointer goes round to three ounces. There are a good many pages in it, and something folded, like a plan.
  phrase not-this-one:
    Dock Road, the twelfth of March, and three ounces. It is the only letter of the five that is all three. This is the one the Cape was asked to stop.

create a brown packet aka packet, letter
  a thing, singular, letter
  in the registered pouch

  Brown paper and string, addressed to the Chapel, Skerrow. The postmark is Port Elizabeth, 2 March.

  phrase weighs:
    The pointer goes round to three ounces.
  phrase not-this-one:
    It weighs three ounces, but it was posted at Port Elizabeth, and a hymn sheet is showing at the corner. It is not this one.

create a square letter aka letter
  a thing, singular, letter
  in the registered pouch

  Square and thick, addressed in crayon to The Children of Skerrow. The postmark is Southampton, 9 February.

  phrase weighs:
    The pointer goes round to four ounces.
  phrase not-this-one:
    Four ounces, from Southampton, in crayon. It is not this one.

define action jettisoning
  grammar
    throw or toss or drop the item overboard
    throw or toss or drop the item in or into [the] sea
  the item must be held
  default responses
    no answer:
      phrase keep-that

  on the player jettisoning while the player is not in the Deck
    refuse not-on-deck

define trait overboardable
  on the player jettisoning
    lose letter-drowned when the long envelope's second-thoughts is at least 1
    phrase sure-of-that when the long envelope's second-thoughts is 0
    raise the long envelope's second-thoughts by 1

## The Cape, by radio.

define action calling
  grammar
    call or raise or radio or hail [the] Cape
    call or raise or radio or hail [the] operator
    call

  on the player calling while the player is not in the Radio Nook
    refuse not-at-the-set

  on the player calling while the radio is off
    refuse set-is-off

  on the player calling while cape-deaf
    refuse only-static

  on the player calling while the Cape operator is in the Radio Nook
    refuse already-through

  on the player calling while the Cape operator is not in the Radio Nook
    move the Cape operator to the Radio Nook
    phrase cape-answers

create the Cape operator aka operator, voice, cape
  a person, unlisted
  mood calm
  states: waiting, heard

  A voice, and a hiss behind it. You have never met.

define topics for the Cape operator
  about "the letter", "letters", "the mail", "the message", "the posting", "the sender", "the telegram" while the-wire is fresh:
    refuse cape-said-that
  about "the letter", "letters", "the mail", "the message", "the posting", "the sender", "the telegram" while the-wire is recent:
    refuse cape-said-that
  about "the letter", "letters", "the mail", "the message", "the posting", "the sender", "the telegram" while the-wire is not recent:
    make the Cape operator know the-wire, told, certain
    change the Cape operator to heard
    change the long envelope to singled-out when the long envelope is in the wire rack
    phrase cape-on-the-letter
  about "the weather", "the wind", "the gale": phrase cape-on-weather
  about "skerrow", "the island": phrase cape-on-skerrow
  about "penhallow", "mr penhallow", "the passenger": phrase cape-on-penhallow

define manner for the Cape operator
  when the Cape operator is calm:
    beat "A key clicks somewhere behind the voice."
    beat "The hiss comes up and goes down again."

## Hal.

create Hal aka deckhand, boy
  a person, deckhand, very vain, stubborn
  pronouns he
  in the Cockpit
  mood nervous
  states, reversible: steady, bristling

  Eighteen, all elbows, and the colour of candle wax. He is looking at the horizon as if it owed him money.

  phrase detail while Hal is bristling:
    His chin is up. He is waiting for somebody to be civil to him.

  goal warn-about-the-bow, medium
    active when cross-sea
    say to the player:
      phrase hal-bow-heavy when not in-trim
      hold their tongue

define greetings for Hal
  first time:
    phrase hal-greets
  on return:
    phrase hal-greets-again

define topics for Hal
  about "the sickness", "sick", "being sick", "seasickness", "his stomach", "the colour of his face", "his health":
    change Hal to bristling
    phrase hal-not-sick
  about "the jib", "the foredeck", "the jib sheet", "going forward":
    phrase hal-about-the-jib
  about "his work", "his watch", "good work", "the steering", "sorry", "the apology":
    change Hal to steady
    phrase hal-praised
  about "the ketch", "the bow", "the trim", "the bags", "the mailbags": phrase hal-on-trim
  about "penhallow", "mr penhallow": phrase hal-on-penhallow
  about "agnes", "miss rook", "agnes rook": phrase hal-on-agnes

define manner for Hal
  when Hal is bristling:
    voice flat
  when Hal is steady:
    beat "He swallows, and looks at the horizon."
    beat "He wipes his mouth with the back of his hand."

define phrase hal-not-sick, stopping
  "Sick?" says Hal. "I've never been sick at sea in my life. It was the bacon."
or
  "I'm not sick," says Hal.
or
  "No," says Hal.

## Agnes Rook. Ask about the island first and she softens; ask about her sister first and she does not.

create Agnes Rook aka miss rook, agnes, rook
  a person, stubborn, very loyal
  pronouns she
  in the Saloon
  mood sad
  temperament love over honor
  states, reversible: guarded, offended, softened

  Fifty or so, in a good coat that has never been to sea.

  phrase detail while Agnes Rook is in the Saloon:
    She has her hands folded on a book she is not reading.
  phrase detail while Agnes Rook is in the Skerrow:
    She is looking at everything as if it might have been moved.

  phrase detail while Agnes Rook is offended:
    She has turned her shoulder to you. It would be as well to let her alone for a while.
  phrase detail while Agnes Rook is interrupted:
    She has something to say to you. Her eyes go from the envelope to Mr Penhallow and back.

  on every turn while agnes-tags-along
    move Agnes Rook here

  goal remark-on-the-envelope, medium
    active when the player has the long envelope and Agnes Rook is here
    say to the player:
      phrase agnes-dock-road-asked when Agnes Rook is asked
      phrase agnes-dock-road
    wait for Mr Penhallow is relieved

  when temper expires
    change Agnes Rook to guarded when Agnes Rook is offended
    phrase agnes-cools when Agnes Rook is here

define timer temper for Agnes Rook
  button
    Agnes Rook does up a button that was done up already.
  cuff
    Agnes Rook brushes salt off her cuff.
  silence
    Agnes Rook looks at anything but you.
  sigh
    Agnes Rook lets out a breath.

define condition agnes-tags-along: Agnes Rook is in the Skerrow and the player is in the Skerrow and Agnes Rook is not here
define condition beach-understood: Agnes Rook is softened or the island pilot is consulted or Enoch Marl is heeded

define greetings for Agnes Rook
  first time:
    phrase agnes-greets
  on return:
    phrase agnes-greets-again

define topics for Agnes Rook
  about "skerrow", "the island", "home", "the beach", "the landing", "the landing beach", "the birds":
    phrase agnes-too-angry when Agnes Rook is offended
    phrase agnes-on-the-beach when Agnes Rook is not offended
    make Mr Penhallow know the-beach, told, certain when Agnes Rook is not offended and Mr Penhallow is here
    change Agnes Rook to softened when Agnes Rook is guarded
  about "ruth", "her sister", "your sister", "the sister", "the quarrel", "her family":
    phrase agnes-one-moment when Agnes Rook is softened
    phrase agnes-too-angry when Agnes Rook is offended
    phrase agnes-snaps when Agnes Rook is guarded
    restart temper when Agnes Rook is guarded
    change Agnes Rook to offended when Agnes Rook is guarded
  about "penhallow", "mr penhallow": phrase agnes-on-penhallow
  about "the valise", "the initials", "his valise": phrase agnes-on-the-valise
  about "hal": phrase agnes-on-hal

define conversation the-quarrel for Agnes Rook, passive
  about "ruth", "her sister", "your sister", "the sister", "the quarrel", "her family"
  beat, when Agnes Rook is softened:
    phrase agnes-the-boat
  beat, when Agnes Rook is softened:
    phrase agnes-the-drowning
  beat, when Agnes Rook is softened:
    phrase agnes-the-letter
  on parting:
    phrase agnes-breaks-off
  on resuming:
    phrase agnes-takes-it-up
  conclusion:
    phrase agnes-will-go-ashore

define manner for Agnes Rook
  when Agnes Rook is softened:
    beat "She turns the ring round on her finger."
    beat "She looks past you, and not at you."
  when Agnes Rook is offended:
    voice flat

## Mr Penhallow. He gives his own name when he has been shown the letter and has understood what the beach is.

create Mr Penhallow aka penhallow, tillick, ambrose
  a person, very cowardly, remorseful, somewhat honest
  pronouns he
  in the Saloon
  mood anxious
  temperament fear over duty
  knows the-survey, witnessed, certain
  burdened by the-survey
  states: composed, shaken, owned-up, relieved
  interrupts Agnes Rook while the player has the long envelope and Mr Penhallow is composed:
    phrase penhallow-cuts-in

  A narrow man in a grey suit, with ink on his cuff. He has the look of somebody listening for a step on the stairs.

  phrase detail while Mr Penhallow is shaken:
    He has gone the colour of the envelope.

  goal talk-about-anything-else, medium
    active when the player has the long envelope and Mr Penhallow is here
    say penhallow-small-talk to the player
    wait for Mr Penhallow is relieved

  on every turn while Mr Penhallow knows the-beach and Mr Penhallow is here, once
    phrase penhallow-takes-it-in

define greetings for Mr Penhallow
  first time:
    phrase penhallow-greets when Mr Penhallow is in the Saloon
    phrase penhallow-greets-ashore when Mr Penhallow is not in the Saloon
  on return:
    phrase penhallow-greets-again

define topics for Mr Penhallow
  about "his name", "your name", "name", "his real name", "real name", "who he is", "himself":
    phrase penhallow-own-name when Mr Penhallow is shaken and Mr Penhallow knows the-beach
    phrase penhallow-false-name when Mr Penhallow is composed
    phrase penhallow-nearly when Mr Penhallow is shaken and not Mr Penhallow knows the-beach
    phrase penhallow-has-said when Mr Penhallow is owned-up or Mr Penhallow is relieved
    change Mr Penhallow to owned-up when Mr Penhallow is shaken and Mr Penhallow knows the-beach
  about "the beach", "skerrow", "the island", "the landing beach":
    phrase penhallow-told-the-beach when beach-understood
    phrase penhallow-asks-what-beach when not beach-understood
    make Mr Penhallow know the-beach, told, certain when beach-understood
  about "his work", "work", "his job", "the survey", "the company": phrase penhallow-on-work
  about "the valise", "the initials", "his valise", "tillick", "a t": phrase penhallow-on-the-valise
  about "the letter", "the envelope", "the long envelope": phrase penhallow-on-the-letter

create Skipper
  a person
  playable
  starts in the Cockpit

  You, in two jerseys and a Post Office cap.

## Skerrow.

create Skerrow
  a region

  after the player entering, once
    move Agnes Rook to the Landing Beach
    move Mr Penhallow to the Landing Beach
    phrase passengers-come-ashore

create the Anchorage
  a room
  north to the Landing Beach
  seen from afar: a cone of black rock with its head in cloud
  sight: 6

  passage to the Landing Beach
    grammar
      row ashore
      row to [the] beach or shore or land or island
      go ashore

  passage to the Side Deck
    grammar
      board [the] ketch or boat or ship
      climb [the] ladder

  You are in the dinghy, under the black side of the ketch, with the oars out. The ladder goes up to her deck. North, a short pull through the kelp, is the one beach.

create some oars aka oar
  a thing, plural of oar, scenery
  in the Anchorage

  You can ROW ASHORE.

create a kelp aka weed
  a thing, singular, scenery
  in the Anchorage

  Brown ribbons as long as the ketch. It keeps the water quiet.

create the Landing Beach
  a room
  in the Skerrow
  north to the Cliff Path
  east to the Boat Shelter

  Black sand, steep, and not two hundred yards from end to end. There are boats drawn up on it and flour dust trodden into it. The boat shelter is to the east, a path goes up the cliff to the north, and the dinghy lies to the south.

create a black sand aka sand, beach, boats, dust
  a thing, singular, scenery
  in the Landing Beach

  All of Skerrow comes and goes over this strip. You have never seen anyone pay it much attention.

create the Boat Shelter
  a room
  in the Skerrow

  A turf roof on whale ribs. The nearest boat is kept apart from the others, with a new coat of blue paint.

create a blue boat aka boat, paint, seawitch
  a thing, singular, scenery
  in the Boat Shelter

  Old planks and new paint. The names of two owners are cut inside the bow, AGNES and RUTH, and the first has been cleaned out with a knife point so that it can still be read.

create the Cliff Path
  a room
  in the Skerrow
  north to the Settlement

  A path cut in the lava, with a chain to hold where it is worst. The beach is below you to the south, very small, and the settlement is over the top to the north.

create a chain
  a thing, singular, scenery
  in the Cliff Path

  Ship's chain, let into the rock.

create the Settlement
  a room
  in the Skerrow
  north to the Chapel
  east to the Post Room
  west to the Rook House
  northeast to the Headman's House

  A dozen low stone houses with their backs to the west. Smoke goes flat from every chimney. The post room is east, the Rook house west, the chapel north, and the headman's house northeast.

create some stone houses aka houses, chimneys, smoke
  a thing, plural of stone house, scenery
  in the Settlement

  Thatched with flax, and roped down.

create the Post Room
  a room
  in the Skerrow

  A lean-to with a counter across it and a row of pigeonholes, one to a family. A notice is nailed above the counter.

create a counter
  a supporter, singular, scenery
  in the Post Room

  A ship's hatch cover on two barrels. Whatever goes across it has been delivered.

create a notice
  a thing, singular, scenery
  in the Post Room

  A printed card with a rusted nail through it.

  on the player reading, examining
    phrase notice-says

create some pigeonholes
  a thing, plural of pigeonhole, scenery
  in the Post Room

  Thirteen, all empty since last year.

create Ruth Rook aka ruth, miss rook
  a person, generous
  pronouns she
  in the Post Room
  mood anxious

  Agnes's face, ten years more in the wind. There is a pencil behind her ear, and she has put on a clean apron because it is mail day.

  on every turn while Agnes Rook is in the Post Room, once
    phrase sisters-meet

define greetings for Ruth Rook
  first time:
    phrase ruth-greets
  on return:
    phrase ruth-greets-again

define topics for Ruth Rook
  about "agnes", "her sister", "your sister", "agnes rook": phrase ruth-on-agnes
  about "the mail", "the letters", "the pouch", "the list": phrase ruth-on-mail
  about "the beach", "skerrow", "the island": phrase ruth-on-the-beach
  about "enoch", "the headman", "enoch marl": phrase ruth-on-enoch

create the Rook House
  a room
  in the Skerrow
  west to the Potato Walls

  One room, one window, one lamp. There are two beds, and both of them are made up.

create a second bed aka bed, beds
  a thing, singular, scenery
  in the Rook House

  The blanket has been aired this week. It cannot have been slept in for nine years.

create the Potato Walls
  a room
  in the Skerrow

  Little fields the size of rooms, each with a wall round it against the wind. The potatoes do as well as they can.

create some potatoes aka walls, fields
  a thing, plural of potato, scenery
  in the Potato Walls

  Small, and grown in sand that was carried up from the beach in baskets.

create the Chapel
  a room
  in the Skerrow
  north to the Burial Ground

  Whitewash, a bell from a wreck, and benches made out of the same wreck. A board on the wall has names on it.

create a board aka names
  a thing, singular, scenery
  in the Chapel

  A painted board.

  on the player reading, examining
    phrase board-says

create a bell
  a thing, singular, scenery
  in the Chapel

  It says HOPEWELL, and a date too worn to read.

create the Burial Ground
  a room
  in the Skerrow

  Wooden markers, facing the sea. From here you can see the ketch, and she looks like a toy.

create some wooden markers aka markers, marker, graves
  a thing, plural of wooden marker, scenery
  in the Burial Ground

  Most of them are cut from ships' planking.

create the Headman's House
  a room
  in the Skerrow

  A stone room like the others, with one real chair in it. The chair is for visitors.

create a chair
  a thing, singular, scenery
  in the Headman's House

  It came off the same wreck as the chapel bell.

create Enoch Marl aka enoch, headman, marl
  a person, honest, somewhat curious
  pronouns he
  in the Headman's House
  mood calm
  states: waiting, heeded

  A broad old man, mending a net without looking at it.

define greetings for Enoch Marl
  first time:
    phrase enoch-greets
  on return:
    phrase enoch-greets-again

define topics for Enoch Marl
  about "the beach", "skerrow", "the island", "the landing":
    change Enoch Marl to heeded
    phrase enoch-on-the-beach
  about "the letter", "the company", "the whaling company", "whaling": phrase enoch-on-the-company
  about "agnes", "ruth", "the sisters", "agnes rook", "ruth rook": phrase enoch-on-the-sisters

define phrases en-US
  weighs:
    The pointer moves, and stops.
  not-this-one:
    It is not this one.
  card-says:
    In your own capitals:{br}THE CAPE LISTENS{br}FIRST HALF HOUR OF EVERY EVEN HOUR{br}(FOUR O'CLOCK, SIX, EIGHT AND SO ON){br}AND AT NO OTHER TIME
  notice-says:
    LETTERS ARE DELIVERED WHEN THEY HAVE CROSSED THIS COUNTER, AND CANNOT THEN BE RETURNED. BY ORDER.
  board-says:
    TAKEN BY THE SEA AND GIVEN BACK AT THE BEACH. There are nineteen names. The last is PETER ROOK.
  form-says:
    POST OFFICE FORM 42. APPLICATION BY THE SENDER TO WITHDRAW A LETTER BEFORE DELIVERY. The sender must sign in his own name, and must be handed the letter then and there.
  form-says-signed:
    It is signed, Ambrose Tillick, in a neat surveyor's hand.
  clock-on-the-hour:
    The hands stand exactly on the hour of {number:hours}.
  clock-reads:
    The hands stand at {number:minutes} minutes past the hour of {number:hours}.
  clock-cape-listens:
    The Cape will be listening now.
  cape-signs-off:
    "That is the half hour," says the Cape. "Closing down. Good luck, Constant Ellen. Out." The hiss comes back.
  anchor-down:
    The noise stops. You bring her round under the cliffs of Skerrow, into flat black water, and let the anchor go. The dinghy goes over the side after it, and the ladder goes down to the dinghy. You can go DOWN to it from the side deck.
  one-bag-at-a-time:
    One bag at a time. It takes both arms and most of your temper.
  bag-lifted:
    You get your arms round it and heave it up.
  bag-forward:
    The bow dips a little to receive it.
  bag-aft:
    The stern settles, and you feel the bow lift.
  trim-now-right:
    Then the whole boat seems to take a breath. One forward and two aft: she is level.
  bag-sealed:
    The bags are sealed for the island, and you are not the island.
  not-at-the-tiller:
    You can only put her about from the cockpit, with the tiller in your hand.
  she-is-anchored:
    She is anchored, and has earned it.
  already-about:
    She is about already, and going like a train.
  misses-stays:
    "Lee-oh!" You put the tiller down. She comes up toward the wind, puts her heavy nose into a sea, and stops dead. Then she falls back where she was, with a hundredweight of water down your neck. She is down by the head, and she wants more weight aft.
  falls-off:
    "Lee-oh!" You put the tiller down. Her light bow comes up, the wind takes hold of it and shoves it back again, and a sea breaks over you as you go. She wants something forward to hold her nose down.
  nobody-at-the-jib:
    "Lee-oh!" She comes up into the wind as sweetly as you could ask, and hangs there with the jib flogging, because there is nobody forward to back it. She falls away on the old tack, and you take a sea in the chest. Hal should have been sent forward first.
  comes-about:
    "Lee-oh!" The tiller goes down. She comes up level into the wind, and through the din you see Hal hold the jib aback, and wait, and let it go. The bow swings across. The sails fill on the other side with a crack like a door, and the ketch puts her shoulder down and starts north, for Skerrow.
  not-crew:
    You can only give orders to the crew.
  hal-already-forward:
    He is forward already, with the jib sheet in his hands.
  hal-will-not-hear:
    "Send somebody who isn't sick," says Hal, and stays where he is. He is not going anywhere until somebody has been civil to him, in words or some other way.
  hal-goes-forward:
    "Aye," says Hal. He goes forward along the lifeline with his jaw shut tight, and takes the jib sheet in both hands.
  agnes-dock-road:
    "That's a Dock Road mark," says Agnes Rook, with her eye on the typed envelope you are carrying. "There's nothing on Dock Road but whaling companies. What does a whaling company want with our headman?"
  agnes-dock-road-asked:
    "I was going to say," says Agnes Rook, "before I was talked over, that the mark on that envelope is Dock Road. There's nothing on Dock Road but whaling companies. What do they want with our headman?"
  agnes-cools:
    Agnes Rook turns round again. "I spoke sharply," she says. "It wasn't you."
  agnes-too-angry:
    "I'd rather not talk," says Agnes Rook, to nobody in particular.
  agnes-on-the-beach:
    "There's one beach," says Agnes Rook. "The boats go out from it and the flour comes in over it, and when a man is drowned it's where he comes back. My father used to say that Skerrow was a beach with some rock behind to keep the wind off. Take that away and there's sixty people sitting on a stone."
  agnes-snaps:
    "I have a sister," says Agnes Rook. "I don't see that the Post Office needs to know more than her address." She turns her shoulder to you.
  agnes-one-moment:
    "You are in the middle of talking to somebody else," says Agnes Rook. "Say goodbye to him, and then ask me."
  agnes-the-boat:
    "You had better hear it," says Agnes Rook, "since you'll be the one to put me ashore. It was Father's boat. He left it to the two of us, and I wanted to sell it and go to the Cape, and Ruth wanted to fish. So I called her a fool, and she kept the boat."
  agnes-the-drowning:
    "She lent it to our cousin Peter that winter," says Agnes Rook. "It came back on the beach without him. I told her in front of the whole chapel that if she'd sold it he'd be alive. Then I went on the next mail."
  agnes-the-letter:
    "She wrote to me the first year," says Agnes Rook. "One line. She said there was still a bed. I have had that letter for eight years and I never answered it."
  agnes-will-go-ashore:
    "I'm not going for a visit," says Agnes Rook. "I'm going to ask if there's still a bed. There, now somebody knows."
  agnes-breaks-off:
    "It'll keep," says Agnes Rook.
  agnes-takes-it-up:
    "I was telling you about Ruth," says Agnes Rook.
  agnes-on-penhallow:
    "He asks a great many questions about boats," says Agnes Rook, "for a man who says he sells hymn books."
  agnes-on-the-valise:
    "A. T.," says Agnes Rook. "I share a cabin with that valise. I can read."
  agnes-on-hal:
    "That boy wants something in his stomach," says Agnes Rook, "and he'd die before he said so. There's a biscuit in the tin. Don't make a speech about it."
  penhallow-cuts-in:
    "Oh, Miss Rook, surely we needn't trouble the skipper," says Mr Penhallow, across her.
  penhallow-small-talk:
    "Is it quite usual," says Mr Penhallow, looking at the mail in your hand and then at anything else, "to carry the registered mail about by hand? I should have thought it was safer in its pouch. I only ask."
  penhallow-takes-it-in:
    Mr Penhallow has stopped moving altogether. He is looking at his own hands.
  penhallow-too-relieved:
    Mr Penhallow leans forward, looks, and lets go of his breath. "Ah," he says. "No. Nothing to do with me. Charming." He says it a good deal too quickly.
  penhallow-one-letter-like-another:
    Mr Penhallow's hand jumps on the table. "One letter is very like another," he says. "You can have no reason to pick out that one, Skipper. Have you?" You have none yet that you could give him.
  penhallow-sees-it:
    You lay the long envelope on the table in front of him: Dock Road, the twelfth, three ounces, and a wire the next morning asking if it could be stopped. Mr Penhallow does not touch it. "I see," he says at last. "They do keep a record of everything, don't they?"
  penhallow-false-name:
    "Penhallow," says Mr Penhallow, at once. "Of Truro. I travel in hymn books."
  penhallow-nearly:
    "Does it matter so much?" says Mr Penhallow. "It is one beach. I was never told that anybody minded about it." He seems to be asking you.
  penhallow-own-name:
    He looks at the letter for a long time. "I measured that beach," he says. "I wrote down that nobody used it, because that was what I was sent to write. Sixty-one people. My name is Tillick. Ambrose Tillick. That is my letter, and it is a lie from one end to the other, and I should like to have it back."
  penhallow-has-said:
    "Tillick," he says. "Ambrose Tillick. It gets easier."
  penhallow-told-the-beach:
    You tell him about the beach: the boats, the stores, the drowned. He listens with his hands between his knees. "All of it?" he says. "Everything comes over that one beach? I see. Nobody told me that. I did not ask."
  penhallow-asks-what-beach:
    "I believe there is some sort of a beach," says Mr Penhallow. "I could not tell you what they do with it. Could you?" You find you could not, exactly. Miss Rook could, and there is the pilot book.
  penhallow-on-work:
    "Hymn books," says Mr Penhallow. There is a long pause. "And some almanacs."
  penhallow-on-the-valise:
    "I bought it from a man," says Mr Penhallow. "I have often wondered what the T was for." He will not look at you.
  penhallow-on-the-letter:
    "I know nothing about letters," says Mr Penhallow. "If you had one in particular to show me, that would be another matter. But you can't have."
  form-means-nothing:
    "What is this?" says Mr Penhallow, and hands it back as if it were hot. "I have sent nothing to anybody."
  form-false-name:
    He takes out his pen and writes "J. Penha", and stops. It would be worth nothing in that name, and you both know it. He gives you back the form, and the ink dries off. Ask him his name.
  form-is-done:
    It is signed already.
  form-needs-the-letter:
    By the rule the sender must be handed the letter as he signs. You have not got the letter with you.
  form-signed:
    He reads the form through twice, as you would expect of a surveyor, and signs it: Ambrose Tillick. You hand him the long envelope. He puts it inside his jacket and buttons the jacket, and gives you back the form. "Withdrawn by the sender," he says. "What a very good rule that is."
  agnes-greets:
    "Skipper," says Agnes Rook. "You needn't be polite. I know what the weather is."
  agnes-greets-again:
    "Still afloat, then," says Agnes Rook.
  penhallow-greets:
    "Ah, Captain," says Mr Penhallow, half rising, and the boat sits him down again. "Penhallow. Is it far now?"
  penhallow-greets-ashore:
    "Ah, Captain," says Mr Penhallow. "Penhallow. So this is the beach."
  penhallow-greets-again:
    "Captain," says Mr Penhallow, and looks somewhere else.
  hal-greets:
    "Skipper," says Hal, through his teeth.
  hal-greets-again:
    "Skipper," says Hal.
  form-is-for-the-sender:
    You are handed it back. The form is for the man who sent the letter, and nobody else.
  pouch-is-for-the-post-room:
    The registered pouch goes over the counter to Ruth Rook, in the Post Room, and to nobody else.
  letters-go-in-the-pouch:
    A registered letter goes over the counter in its pouch with the others, or back to its sender on Form 42, signed in his own name. You cannot simply hand it to somebody.
  ruth-counts-short:
    Ruth Rook runs her pencil down the list. "Five on the list," she says, "and that isn't five. I can't sign for what isn't in the pouch, Skipper. Where's the rest?" She hands it back.
  ruth-wants-the-form:
    "Four, and five on the list," says Ruth Rook. "If one's been withdrawn there'll be a form for it, signed. Have you got it?" You have not got it with you. She hands back the pouch.
  ruth-waits:
    Ruth Rook looks at the pouch and at you. "You've to GIVE it to me, Skipper," she says. "There's a form of words."
  ruth-warns:
    Ruth Rook counts five, and holds the pouch out to you again. "Before I sign," she says. "Once I have, they're delivered, and there's no taking anything back. There's a typed one here for Enoch, from Dock Road, and I don't like the look of it. If you're easy about it, give me the pouch again. If you're not, you know the rules better than I do."
  notice-served:
    Ruth Rook signs. The headman opens the long envelope that evening, and reads it aloud, because everyone has a right to hear it. The landing beach is wanted for a whaling station. The survey says that nobody uses it. It was delivered by registered post, and so it counts. You take the first eleven families off in the spring.
  mail-delivered:
    Ruth Rook counts four, reads the form, reads the name on it, and looks at you for some time. Then she signs. "Withdrawn by the sender," she says. "I'd like to shake his hand." Below on the black sand, Ambrose Tillick has taken off his shoes and is measuring the beach again, properly. Behind you Agnes says, not very loudly, "Ruth. Is there still a bed?" You go out and look at the sea until they call you in for tea.
  passengers-come-ashore:
    You make a second trip for the passengers. Agnes Rook steps over the side into the last of the wave and stands there with her good shoes full of water. Mr Penhallow looks from one end of the beach to the other.
  sisters-meet:
    Ruth Rook looks up from her list and sees who has come in behind you. The pencil goes down on the counter. "Well," she says. "You've got thin." Agnes Rook opens her mouth, and shuts it. Neither of them comes any nearer, and neither of them goes.
  ruth-greets:
    "Skipper!" says Ruth Rook. "A day early. What have you got for us?"
  ruth-greets-again:
    "Now then, Skipper," says Ruth Rook. "The registered first, if you please."
  ruth-on-agnes:
    "I wrote to her once," says Ruth Rook. "I suppose it went astray." She does not suppose anything of the kind.
  ruth-on-mail:
    "Five registered," says Ruth Rook, "and the bags can come up with the longboats. Give me the pouch when you're ready."
  ruth-on-the-beach:
    "What would we do without it?" says Ruth Rook. "Swim?"
  ruth-on-enoch:
    "He'll be at home," says Ruth Rook. "Northeast of the green. He's never anywhere else on mail day."
  enoch-greets:
    "You came over the beach dry," says Enoch Marl. "That's luck. Sit in the chair."
  enoch-greets-again:
    "Sit in the chair," says Enoch Marl.
  enoch-on-the-beach:
    "I was born up here and I'll be buried up there," says Enoch Marl, pointing with the needle, "and everything in between came over that beach. If it went we'd have to go. All sixty-one."
  enoch-on-the-company:
    "They sent a man to measure us two years ago," says Enoch Marl. "He was here an hour. He never came up the cliff."
  enoch-on-the-sisters:
    "Those two," says Enoch Marl. "There's one says nothing and one goes to the Cape to say nothing there."
  sea-crosses:
    The motion changes. There is a second sea running now, across the first, and the ketch does not know which of them to answer.
  gale-comes:
    It has been coming for an hour and now it is here: a full gale out of the west. Everything loose in the boat goes over to one side with a crash.
  land-in-sight:
    "Land!" That is Hal's voice, and it cracks in the middle. Ahead, under a cloud of its own, stands a black cone of rock.
  ice-to-the-south:
    There is a white line along the horizon, and it is ice. You will not take her farther this way. She lies there, stopped, until you put her about.
  feel-head-heavy:
    She pulls like a cart horse going downhill. There is too much weight forward and not enough aft.
  feel-bow-light:
    She wanders. The bow has nothing to hold it down.
  feel-right:
    She answers with two fingers. She is in trim.
  compass-southwest:
    Southwest. Skerrow is behind your shoulder.
  compass-north:
    North, and a little west. Skerrow is right ahead.
  compass-still:
    The card swings idly as she lies to her anchor.
  dinghy-not-yet:
    The dinghy stays lashed until the ketch is anchored. You would not last a minute in it out here.
  dinghy-ready:
    The ladder is down. You can go DOWN to it.
  bow-head-heavy:
    It is going under to the third plank at every sea. She has too much weight forward, and wants more aft.
  bow-bow-light:
    It waves about in the air like a horse's head. She wants some weight forward.
  bow-right:
    It rises, cuts, and rises again. She is in trim.
  biscuit-is-not-for-you:
    It is the last one, and somebody aboard needs it more than you do.
  hal-takes-biscuit:
    You hold it out and say nothing at all. Hal looks at it, and at you, and takes it. "I wasn't hungry," he says, eating it. His shoulders come down.
  pilot-on-skerrow:
    "SKERROW. Inhabitants, 61. The one landing is the beach on the north side, where the islanders keep their boats, bury their drowned, and take in all stores. Without it the island could not be lived on."
  needs-scale:
    The scale is on the shelf in your berth.
  never-broken-a-seal:
    The outside is yours to read, and nothing else. Sixteen years, and you have never broken a seal. You are not going to begin today.
  nothing-to-go-on:
    You set it in the rack and look at it. You have no reason yet to be less happy about this letter than about any other.
  too-big-for-the-scale:
    The scale is for letters.
  not-on-deck:
    You would have to be on deck.
  keep-that:
    You are paid to carry things to Skerrow, and not to lighten the ship.
  sure-of-that:
    You hold it out over the rail, and your hand stops. If you do this, no notice will ever be served by it. You will also have destroyed the King's mail, and every letter on that list is signed for. You could still do it. You would have to mean it.
  letter-drowned:
    You mean it. The long envelope turns over once in the wind and is gone. In the Post Room they count four letters against a list of five, and you tell them why. The beach is safe until somebody writes another letter. The Constant Ellen has a new skipper by the spring.
  not-at-the-set:
    The radio is below, in the nook to starboard of the companionway.
  set-is-off:
    The set is off.
  only-static:
    You call, and call again. Nothing comes back but static. The Cape only listens at its set hours.
  already-through:
    "Still here, Constant Ellen," says the Cape. "Go ahead. Over."
  cape-answers:
    "Cape, Cape, Cape, this is Constant Ellen." The static opens like a curtain. "Constant Ellen, this is the Cape," says a voice. "You are faint. I have a message about your mail. Ask away. Over."
  cape-on-the-letter:
    "About one letter in your registered mail," says the Cape. "Handed in at the Dock Road office on the twelfth of March. Weight, three ounces. The next day a man wired us to ask if it could be stopped. We told him that only the sender can stop it, in his own name, on the form, before it is delivered. He did not leave a name. Over."
  cape-said-that:
    "I have just told you that," says the Cape. "Dock Road, the twelfth, three ounces. Over."
  cape-on-weather:
    "West, and rising," says the Cape. "I would not stand on that way much longer, if I were you. Over."
  cape-on-skerrow:
    "We have not heard from Skerrow since you were last there," says the Cape. "Over."
  cape-on-penhallow:
    "No Penhallow on any list I have," says the Cape. "Over."
  hal-bow-heavy:
    "She's like a pig with its nose in a bucket, Skipper," says Hal. "It's those mailbags in the forepeak. She'll never go about like this."
  hal-about-the-jib:
    "Somebody's got to back the jib when she goes about," says Hal. "You've only to send me forward."
  hal-praised:
    You tell him he has kept a good watch, and he has. "It's nothing," says Hal, but the chin comes down.
  hal-on-trim:
    "One bag up forward and the other two right aft in the lazarette," says Hal. "That's how my uncle would have it."
  hal-on-penhallow:
    "He doesn't turn round when you say his name," says Hal. "Have you noticed? Not the first time."
  hal-on-agnes:
    "Miss Rook's from there," says Hal. "She told me about the birds. Don't ask her about her sister."

before the game starts
  change the player to the Skipper
  start the Constant Ellen heading southwest
