story
  title: Lot Forty
  id: e004-auction-lot-forty
  story-version: 1.0.0
  authors:
    The Chord Elegance Corpus
  description: A house-clearance sale, three desks, one deed and eight coins.
  prologue:
    Thrale, a wet Thursday in November 1974. Your landlord, old Reuben Kemp, promised you the freehold of your workshop. He wrote to say that he had signed the deed and put it in the desk, "in the drawer behind the drawer". Then he died, and his daughter is selling everything he owned.

    The sale is tonight. He owned three desks. You own eight fifty-pence pieces.
  states: viewing, selling, settled
  use scoring
    rank "Browser" at 0
    rank "Regular" at 15
    rank "Dealer" at 30
    rank "Freeholder" at 50

  when hammer expires
    select on Mr Lusk's state
      when calling-pike
        phrase pike-sold when the gavel is with-nobody
        phrase pike-yours when the gavel is with-you
        move the stuffed pike to Nell Harker when the gavel is with-you
        lower Nell Harker's coins by 2 when the gavel is with-you
        change the gavel to with-nobody
        change Mr Lusk to calling-bureau
        phrase lot-called
        restart hammer
      when calling-bureau
        phrase bureau-to-fenella when the walnut bureau is coveted
        phrase bureau-sold when the walnut bureau is not coveted
        change Mr Lusk to calling-roll-top
        phrase lot-called
        restart hammer
      when calling-roll-top
        phrase roll-top-to-fenella when the roll-top desk is coveted
        phrase roll-top-sold when the roll-top desk is not coveted
        change Mr Lusk to calling-forty
        lose passed-over when the wardrobe is blocking
        phrase lot-called when the wardrobe is shifted
        restart hammer when the wardrobe is shifted
      when calling-forty
        select on the gavel's state
          when with-nobody
            lose outbid-by-major
          when with-major
            lose outbid-by-major
          when with-fenella
            lose outbid-by-fenella
          when with-you
            phrase forty-yours
            lower Nell Harker's coins by 5
            move the brass key to Nell Harker
            move the plain desk to the Collection Room
            move the desk drawer to the Collection Room
            award won-the-desk
            change the story to settled

  score won-the-desk worth 10

## The hammer. Each lot is called, and then it is once, twice and gone.

define timer hammer
  once
  twice
  meanwhile
    phrase going-once when hammer is once
    phrase going-twice when hammer is twice

define phrasebook pike-patter while Mr Lusk is calling-pike
  lot-called:
    "Lot thirty-seven, stuffed pike, glazed, one eye, who'll start me at two? Two for the pike, two, two, he's looking at you, sir."
  going-once:
    "Two for the pike, going once, he'll not eat much—"
  going-twice:
    "Going twice, the pike, last chance to disappoint your wife—"

define phrasebook bureau-patter while Mr Lusk is calling-bureau
  lot-called:
    "Lot thirty-eight, walnut bureau, feet all present, and I have ten on the telephone, ten, twelve, fourteen, thank you, do keep up."
  going-once:
    "Twenty for the bureau, going once, it's a lot of walnut—"
  going-twice:
    "Going twice, the bureau, don't scratch your nose, madam, unless you mean it—"

define phrasebook roll-top-patter while Mr Lusk is calling-roll-top
  lot-called:
    "Lot thirty-nine, roll-top desk, the top rolls, mostly, fifteen on the telephone, sixteen, seventeen, isn't this fun."
  going-once:
    "Eighteen the roll-top, going once—"
  going-twice:
    "Going twice, the roll-top, going up, going down, sticking a bit—"

define phrasebook forty-patter while Mr Lusk is calling-forty
  lot-called:
    "Lot forty, clerk's desk, deal, ink-stained, honest, which is what we say when we can't think of anything else. Three coins, who'll give me three?"
  going-once:
    "Lot forty, going once—"
  going-twice:
    "Lot forty, going twice, the hammer's up—"

## Bidding on lot forty goes three, four, five, and with Fenella six, seven, eight.

define condition on-forty: Mr Lusk is calling-forty
define condition coveted-decoy: it is a decoy and it is coveted
define condition noticed-decoy: it is a decoy and it is noticed
define condition fenella-free: no coveted-decoy

define action bidding
  grammar
    bid
    bid on [the] lot
    raise or wave [the] paddle
    raise [my] hand

  on the player bidding while the player is not in the Saleroom
    refuse bid-nowhere

  on the player bidding while the story is not selling
    refuse bid-not-yet

  on the player bidding while the gavel is with-you
    refuse bid-against-yourself

  on the player bidding while Mr Lusk is calling-pike and Nell Harker's coins is less than 2
    refuse bid-too-poor

  on the player bidding while on-forty and Nell Harker's coins is at most the plain desk's price
    refuse bid-too-poor

  on the player bidding while not (on-forty and Nell Harker's coins is at most the plain desk's price)
    select on Mr Lusk's state
      when calling-pike
        phrase bid-on-pike
        change the gavel to with-you
        restart hammer
      when calling-bureau
        phrase bid-over-bureau
      when calling-roll-top
        phrase bid-over-roll-top
      when calling-forty
        raise the plain desk's price by 1
        change the gavel to with-you
        restart hammer
        phrase you-bid-three when the plain desk's price is 3
        change the gavel to with-major when the plain desk's price is 3
        raise the plain desk's price by 1 when the plain desk's price is 3
        phrase you-bid-five when the plain desk's price is 5
        phrase major-shakes-head when the plain desk's price is 5
        phrase fenella-bids-six when the plain desk's price is 5 and fenella-free
        change the gavel to with-fenella when the plain desk's price is 5 and fenella-free
        raise the plain desk's price by 1 when the plain desk's price is 5 and fenella-free
        phrase you-bid-seven when the plain desk's price is 7
        change the gavel to with-fenella when the plain desk's price is 7
        raise the plain desk's price by 1 when the plain desk's price is 7

define action sitting
  grammar
    sit
    sit down
    sit [down] on [a] chair
    sit [down] in [a] chair
    take [a] seat

  on the player sitting while the player is not in the Saleroom
    refuse sit-nowhere

  on the player sitting while selling
    refuse already-seated

  on the player sitting while settled
    refuse sale-over

  on the player sitting while not the player holds the bidding paddle
    refuse no-paddle

  on the player sitting while the player holds the bidding paddle
    change the story to selling
    phrase you-sit
    phrase lot-called
    stop Fenella Voss's stroll
    move Fenella Voss to the Saleroom
    start hammer

define action standing
  grammar
    stand
    get up

  on the player standing while selling
    refuse keep-your-seat

  on the player standing while not selling
    phrase already-standing

remove from action revealing
  stand up

extend action standing
  grammar
    stand up

extend action looking under
  grammar
    look behind the target
    turn over the target
    turn the target over

## Things sold for coins stay on the counter until they are paid for.

define trait for-sale
  for-sale states: on-offer, paid-for

  on the player taking while it is on-offer
    refuse pay-first

  after the player buying
    change it to paid-for

## The four pieces with a wren under them.

define trait wren-marked
  wren-marked states: unread, copied
  score found-the-wrens worth 12

  on the player looking under
    phrase mark-again when it is copied
    phrase mark-found when it is unread
    change it to copied
    award found-the-wrens when no wren-to-find

define condition copied-piece: it is a wren-marked and it is copied
define condition wren-to-find: it is a wren-marked and it is unread

## The two desks that are not the desk. Fenella wants what you say you do not.

define trait decoy
  decoy states, reversible: overlooked, noticed, coveted

  after the player examining while viewing and Fenella Voss is here
    phrase fenella-asks when it is overlooked
    change it to noticed when it is overlooked
    stop Fenella Voss's stroll when it is noticed

## Her round of the rooms. She stands still while she waits for an answer.

define timer stroll for Fenella Voss
  looking-round
  still-looking
  to-clocks
  among-clocks
  from-clocks
  looking-again
  to-store
  in-store
  from-store
  to-saleroom
  to-china
  among-china
  from-china
  to-tea
  over-tea
  from-tea
  to-furniture
  meanwhile
    phrase fenella-wanders-off when Fenella Voss is here and not fenella-standing
    Fenella Voss goes east when stroll is to-clocks or stroll is to-china or stroll is from-tea
    Fenella Voss goes west when stroll is from-clocks or stroll is from-china or stroll is to-tea
    Fenella Voss goes north when stroll is to-store or stroll is to-furniture
    Fenella Voss goes south when stroll is from-store or stroll is to-saleroom
    phrase fenella-wanders-in when Fenella Voss is here and not fenella-standing

define condition fenella-standing: Fenella Voss's stroll is looking-round or Fenella Voss's stroll is still-looking or Fenella Voss's stroll is among-clocks or Fenella Voss's stroll is looking-again or Fenella Voss's stroll is in-store or Fenella Voss's stroll is among-china or Fenella Voss's stroll is over-tea

define sequence the viewing
  at turn 1
    start Fenella Voss's stroll

## The answer is heard by Fenella if the two of you are talking, and by the room if you are not.

define trait hears-your-answer
  on the player saying no while Fenella Voss is here and any noticed-decoy
    each coveted-decoy
      change the match to overlooked
    each noticed-decoy
      change the match to coveted
    phrase fenella-hooked
    award bluffed
    restart Fenella Voss's stroll

  on the player saying yes while Fenella Voss is here and any noticed-decoy
    each noticed-decoy
      change the match to overlooked
    phrase fenella-laughs
    restart Fenella Voss's stroll

  score bluffed worth 6

## Outside.

create Station Road
  a room
  north to the Forecourt

  Rain comes down Station Road at an angle, as if it had a train to catch. A poster on the station wall says SALE TONIGHT. The lights of the old maltings are to the north.

create a poster aka lights, maltings, old maltings
  a thing, singular, scenery
  in the Station Road

  H. LUSK, AUCTIONEER. THE EFFECTS OF THE LATE R. KEMP, ESQ. VIEWING UNTIL WE START. WE START WHEN YOU SIT DOWN.

create the Forecourt
  a room
  west to Van Lane
  east to the Yard
  north to the Entrance Hall

  A square of puddles in front of the maltings, with dealers' estate cars parked wherever they stopped. The entrance is north. An arch leads east to a yard, and your van is in the lane to the west.

create some estate cars aka cars, puddles
  a thing, plural, scenery
  in the Forecourt

  Every one has blankets in the back and a hopeful expression.

create Van Lane
  a room

  A narrow lane where your van leans against the kerb. The forecourt is back to the east.

create a van
  a container, singular, scenery, openable, starts closed
  in the Van Lane

  A grey van with HARKER, RESTORER on the side. The second R has gone, and so has most of the heater.

create a torch aka flashlight
  a thing, singular, light-source, switchable, starts off
  in the van

  A rubber torch that works if you are firm with it.

create the Yard
  a room
  north to the Packing Shed
  northwest to the Loading Bay

  A cobbled yard, slick with rain. The arch to the forecourt is west, a packing shed stands to the north, and a wide sliding door to the northwest belongs to the loading bay.

create some cobbles
  a thing, plural, scenery
  in the Yard

  Laid for horses, and hard on everybody else.

create the Packing Shed
  a room

  Straw, tea chests and a smell of wet dog, without the dog. The yard is south.

create a straw aka tea chests
  a thing, singular of straws, scenery
  in the Packing Shed

  It gets into everything. That is what it is for.

## The front of the house.

create the Entrance Hall
  a room
  west to the Cloakroom
  east to the Office
  north to the Saleroom
  up to the Landing

  A tiled hall with a long oak settle for people who have been told to wait. The cloakroom is west, the office east and the saleroom north. Stairs go up.

create an oak settle aka settle, cushion, bench
  a thing, singular, scenery
  in the Entrance Hall
  states: unsearched, emptied

  A settle with a cushion the colour of gravy. No lot number: it belongs to the house. Things must go down the back of it.

  on the player searching, looking under
    phrase settle-empty when the oak settle is emptied
    phrase settle-coin when the oak settle is unsearched
    raise Nell Harker's coins by 1 when the oak settle is unsearched
    change the oak settle to emptied

create the Cloakroom
  a room

  Wet coats on brass hooks, dripping in turn. The hall is east.

create some coats aka hooks, wet coats
  a thing, plural, scenery
  in the Cloakroom

  Tweed, mostly. You do not go through other people's pockets.

create a Gladstone bag aka bag
  a container, singular, openable, starts closed
  in the Cloakroom

  A cracked leather bag with R.K. stamped on it, and a ticket saying LOT 61, SUNDRIES.

create some spectacles aka glasses, specs
  a thing, plural
  in the Gladstone bag
  score returned-them worth 4

  Wire spectacles, mended at one hinge with fuse wire. You mended them yourself. They are old Mr Kemp's.

  on the player giving the spectacles to Dora Kemp
    phrase dora-takes-spectacles
    change Dora Kemp to softened when Dora Kemp is guarded
    award returned-them

create the Office
  a room

  A small hot room with a paraffin stove, a counter, and a great many forms. The hall is west.

create a counter aka stove, paraffin stove, forms
  a thing, singular, scenery
  in the Office

  Everything on it is square to the edge.

create a bidding paddle aka paddle
  a thing, singular, for-sale, costs 1 coins
  in the Office

  A wooden bat with 114 painted on it.

  after the player buying
    phrase paddle-bought

create a catalogue aka catalog
  a thing, singular, for-sale, costs 1 coins, readable with text "37, PIKE. 38, WALNUT BUREAU, FURNITURE ROOM. 39, ROLL-TOP DESK, FURNITURE ROOM. 40, CLERK'S DESK, LONG STORE, BEHIND THE WARDROBE. ALL THREE DESKS FROM MR KEMP'S STUDY."
  in the Office

  Four stapled sheets, still damp from the duplicator.

create Miss Pruett aka pruett, clerk
  a person
  pronouns she
  mood calm
  in the Office

  She has the paddles in one box, the money in another, and no intention of confusing the two.

define topics for Miss Pruett
  about "paddle", "paddles", "bidding", "rules", "sale": phrase pruett-rules
  about "mr lusk", "lusk": phrase pruett-lusk
  about "lot forty", "desk", "desks": phrase pruett-desks

define greetings for Miss Pruett
  first time: phrase pruett-hello
  on return: phrase pruett-yes

## Upstairs.

create the Landing
  a room
  north to the Gallery
  east to the Valuation Room
  west to the Book Room

  A landing with a threadbare runner. The gallery is north, the valuation room east and the book room west. The stairs go down.

create a runner aka stairs
  a thing, singular, scenery
  in the Landing

  Turkish, once. It has been walked on ever since.

create the Gallery
  a room

  A narrow gallery with a rail. The landing is south.

  phrase detail while viewing:
    Down in the saleroom, Mr Lusk is talking to rows of empty chairs.

create a rail aka view, rostrum, chairs
  a thing, singular, scenery
  in the Gallery

  From here you can see the rostrum, the rows of chairs, and the top of Mr Lusk's head, where he has combed what there is.

create the Valuation Room
  a room

  A north-lit room with a baize table, and on it one man's life in small heaps. The landing is west.

create some small heaps aka heaps, table, baize table, cufflinks, barometer, fishing flies, flies
  a thing, plural, scenery
  in the Valuation Room

  Cufflinks, a barometer, fishing flies, a tin of keys to nothing. Each heap has a lot number on it.

create the Book Room
  a room

  Books by the yard, tied with string and sold by weight. The landing is east.

create some books aka string, sermons, volumes
  a thing, plural, scenery
  in the Book Room

  Sermons, bound volumes of a farming weekly, and a great deal about drainage.

## The saleroom and what is round it.

create the Saleroom
  a room
  west to the Tea Room
  east to the China Room
  north to the Furniture Room

  The old malting floor, set with rows of chairs facing a rostrum. The tea room is west, the china room east, the furniture room north and the hall south.

  on the player going while selling
    refuse keep-your-seat

create a rostrum
  a supporter, singular, scenery
  in the Saleroom

  It used to be a pulpit. Mr Lusk sees no reason to mention that it used to be anything.

create some rows of chairs aka chairs, chair, seat
  a thing, plural of row of chairs, scenery
  in the Saleroom

  Bentwood chairs in rows. When you sit down with a paddle, Mr Lusk will take it that you are ready.

create a gavel
  a thing, singular, scenery
  on the rostrum
  states, reversible: with-nobody, with-you, with-major, with-fenella

  A small ivory gavel, worn flat on one side.

create a stuffed pike aka pike
  a thing, singular, scenery
  in the Saleroom

  Lot thirty-seven. It has one glass eye and has seen enough with it.

create the Tea Room
  a room
  north to the Kitchen

  Four tables, an urn, and a counter with an honesty box. The saleroom is east and the kitchen north.

create an honesty box aka urn, tables
  a thing, singular of honesty boxes, scenery
  in the Tea Room

  It says ALL ONE COIN. PLEASE BE ADULT ABOUT IT.

create a mug of tea aka tea, mug
  a thing, singular of mugs of tea, for-sale, drinkable, costs 1 coins
  in the Tea Room

  Brown. It could be used to stain oak.

create a raffle ticket aka ticket
  a thing, singular, for-sale, costs 1 coins
  in the Tea Room

  First prize is another raffle ticket.

create the Kitchen
  a room

  A narrow kitchen with a frying pan ticking as it cools. The tea room is south. A card by the pan says SANDWICHES, ONE COIN, USE THE BOX.

create a frying pan aka pan, card
  a thing, singular, scenery
  in the Kitchen

  It has never been washed, and is the better for it.

create a bacon sandwich aka sandwich, bacon
  a thing, singular of bacon sandwiches, for-sale, edible, costs 1 coins
  in the Kitchen
  score fed-alf worth 5

  Two doorsteps of white bread and a great deal of bacon.

  on the player giving the bacon sandwich to Alf
    phrase alf-moves-wardrobe
    change the wardrobe to shifted
    award fed-alf

create the China Room
  a room

  Shelves of dinner services with one plate missing from each. A pine washstand stands under the window. The saleroom is west.

create some dinner services aka china, plates, missing plates, shelves
  a thing, plural, scenery
  in the China Room

  The missing plates are presumably in another sale.

create a washstand
  a thing, singular, scenery, wren-marked
  in the China Room

  A pine washstand with a marble top, plain and properly made. If a joiner signed it, he signed it underneath.

  phrase mark-found:
    You get down on the tiles and look up. Under the back rail is a little bird with its tail cocked, cut in three strokes: a wren. You copy it into your notebook.

create the Furniture Room
  a room, hears-your-answer
  west to the Rug Room
  east to the Clock Room
  north to the Long Store

  The good furniture is here, or at any rate the shiny furniture: a walnut bureau, a roll-top desk and a card table. Doors lead west to the rugs, east to the clocks and north to the long store. The saleroom is south.

create a walnut bureau aka bureau, lot thirty-eight, lot 38
  a thing, singular, scenery, decoy
  in the Furniture Room

  Lot thirty-eight. The walnut is a sixteenth of an inch thick and the wood underneath is orange boxes. It is lovely, from where Fenella Voss is standing.

  on the player looking under
    phrase bureau-under

create a roll-top desk aka roll-top, rolltop, lot thirty-nine, lot 39
  a thing, singular, scenery, decoy
  in the Furniture Room

  Lot thirty-nine. American, about 1910, and built by a machine that was thinking of something else.

  on the player looking under
    phrase roll-top-under

create a card table
  a thing, singular, scenery
  in the Furniture Room

  A folding card table with a baize top and one leg that prefers not to.

  on the player looking under
    phrase thistle-found

create the Rug Room
  a room

  Rolled carpets lie about like sleeping cattle. A blanket chest stands against the far wall. The furniture room is east.

create some rolled carpets aka carpets, rugs
  a thing, plural, scenery
  in the Rug Room

  You could lose a small dealer in here.

create a blanket chest aka chest
  a thing, singular, scenery, wren-marked
  in the Rug Room

  An elm chest with honest dovetails. The bottom boards run the right way.

  phrase mark-found:
    You tip the chest back against the wall. On the bottom board, near the corner, someone has cut a wren in three strokes. You copy it into your notebook.

create the Clock Room
  a room

  Eleven clocks, and eleven opinions. The tallest is a long-case clock in the corner. The furniture room is west.

create some clocks aka opinions
  a thing, plural, scenery
  in the Clock Room

  One of them must be right.

create a long-case clock aka grandfather clock, clock, case
  a thing, singular, scenery, wren-marked
  in the Clock Room

  The movement is a replacement, but the oak case is a good one. The back of it is turned to the wall.

  phrase mark-found:
    You walk the clock out from the wall and look behind it. Low on the backboard is a wren, three strokes, tail up. You copy it into your notebook.

## The back of the house.

create the Long Store
  a room
  west to the Porters' Room
  north to the Loading Bay

  A long, cold room where furniture waits to be wanted. An enormous wardrobe stands across one end. The furniture room is south, the porters' room west and the loading bay north.

  phrase detail while the wardrobe is blocking:
    You can just see the corner of a desk behind the wardrobe.

  phrase detail while the wardrobe is shifted and not settled:
    The clerk's desk stands clear, with a chalked 40 on it.

create a wardrobe aka mirror, mahogany
  a thing, singular, scenery
  in the Long Store
  states: blocking, shifted

  Mahogany, eight feet tall, with a mirror and a lean. It took four men to get it in here, and three of them have retired.

  on the player pulling, pushing while the wardrobe is shifted
    refuse wardrobe-enough

  on the player pulling, pushing while the wardrobe is not shifted
    kill the player wardrobe-falls

create a plain desk aka ink stain, stain, desk, clerk's desk, lot forty, lot 40
  a thing, singular, scenery
  in the Long Store
  counter price starts 2
  states: anonymous, proven
  score knew-the-desk worth 3

  A plain deal desk with one wide drawer. There is an ink stain on it the shape of Ireland.

  on the player examining while the wardrobe is blocking
    refuse desk-behind-wardrobe

  after the player examining while viewing and Fenella Voss is here
    each coveted-decoy
      change the match to overlooked
    phrase fenella-wants-forty

  on the player looking under while the wardrobe is blocking
    refuse desk-behind-wardrobe

  on the player looking under while the wardrobe is not blocking
    phrase desk-scratch when Mr Pym is puzzled
    phrase desk-wren when Mr Pym is satisfied
    award knew-the-desk when Mr Pym is satisfied
    change the plain desk to proven when Mr Pym is satisfied

define condition wardrobe-in-the-way: the wardrobe is blocking

create Alf aka porter
  a person
  pronouns he
  mood cheerful
  in the Long Store

  A broad man in a brown warehouse coat, with a pencil behind each ear and no lunch inside him.

define topics for Alf
  about "wardrobe", "lot forty", "lot 40", "desk", "moving", "favour":
    phrase alf-names-price when wardrobe-in-the-way
    phrase alf-done when not wardrobe-in-the-way
    then asks a-favour
  about "supper", "sandwich", "bacon", "food": phrase alf-supper
  about "mr lusk", "lusk": phrase alf-lusk
  about "fenella", "fenella voss", "miss voss": phrase alf-fenella

define exchange a-favour for Alf
  answer "yes", "aye":
    phrase alf-hand-it-over when the player has the bacon sandwich
    phrase alf-cannot-smell-it when not the player has the bacon sandwich
  answer "no": phrase alf-shame

define greetings for Alf
  first time: phrase alf-hello
  on return, again so soon: phrase alf-again
  on return: phrase alf-hello-back

create the Porters' Room
  a room

  A gas ring, a calendar and three odd boots. The long store is east.

create a calendar aka gas ring, boots, odd boots
  a thing, singular, scenery
  in the Porters' Room

  It is for 1971. Somebody liked March.

create the Loading Bay
  a room
  west to the Collection Room
  up to the Loft
  down to the Cellar

  A raised dock with a sliding door to the yard, southeast. The long store is south and the collection room west. A ladder goes up to a loft, and steps go down to a cellar.

create a ladder aka steps, dock
  a thing, singular, scenery
  in the Loading Bay

  Eleven rungs, and Alf tells people about the fourth one.

create the Loft
  a room

  Low beams, pigeons, and furniture nobody has asked about since the war. One ladder-back chair stands by itself. The ladder goes down.

create some pigeons aka beams
  a thing, plural, scenery
  in the Loft

  They regard you as a late bid.

create a ladder-back chair aka chair
  a thing, singular, scenery, wren-marked
  in the Loft

  Ash, with a rush seat. Nobody has sat in it for thirty years and it does not wobble.

  phrase mark-found:
    You turn the chair over. On the underside of the back seat rail is a wren in three strokes, as sharp as the day it was cut. You copy it into your notebook.

create the Cellar
  a room, dark

  A brick cellar with a drain in the floor and a row of tea chests, empty but for one. The steps go up.

create a drain aka tea chests, tea chest
  a thing, singular, scenery
  in the Cellar

  You can hear the river in it.

create a pattern book aka pattern, book
  a thing, singular, readable with text "J. WREN, JOINER, THRALE. HIS BOOK. A DESK FOR A CAREFUL MAN: LET THE DRAWER BE A HAND SHORT, AND PUT ANOTHER BEHIND IT. HE WILL PUSH THE BACK AND IT WILL COME TO HIM."
  in the Cellar

  A joiner's pattern book, swollen with damp. A few pages can still be read.

create the Collection Room
  a room

  A bare room with a hatch, where people come to be handed what they have done. The loading bay is east.

  phrase detail while settled:
    The clerk's desk stands in the middle of the floor, looking smaller than it did.

create a hatch aka sign
  a thing, singular, scenery
  in the Collection Room

  A sign on it says NO REFUNDS, NO SYMPATHY.

## The desk after the sale: a drawer, a panel, and a drawer behind the drawer.

create a brass key aka key
  a thing, singular

  A small brass key on a loop of string, with a ticket: 40.

create a desk drawer aka drawer, wide drawer
  a container, singular, openable, lockable with the brass key, starts locked, attached to the plain desk, detachable, unlisted

  A wide drawer, lined with marbled paper.

  on the player examining
    phrase drawer-short when the desk drawer is open

  on the player searching
    phrase drawer-bare when the desk drawer is attached

  on the player pulling while the desk drawer is not open
    refuse drawer-will-not-come

  after the player pulling
    move the back panel to the Collection Room
    phrase panel-seen

create a back panel aka panel
  a thing, singular, scenery
  states: flush, sprung

  A thin panel at the back of the space where the drawer was.

  on the player pushing, touching while the back panel is sprung
    refuse panel-done

  on the player pushing, touching while the back panel is not sprung
    change the back panel to sprung
    move the small drawer to the Collection Room
    phrase panel-springs

create a small drawer
  a container, singular, scenery

  A drawer no longer than your hand, with a wren cut in the front of it.

create a deed aka paper
  a thing, singular, readable with text "I, REUBEN KEMP, GIVE TO NELL HARKER THE FREEHOLD OF THE WORKSHOP IN SALT LANE, BECAUSE SHE ASKED ME WHAT I WANTED THE CHAIR FOR BEFORE SHE MENDED IT."
  in the small drawer
  score found-the-deed worth 5

  One sheet, folded in three, signed and witnessed.

  on the player showing the deed to Dora Kemp
    phrase dora-relieved when Dora Kemp is confessed
    phrase dora-cold when Dora Kemp is not confessed
    award found-the-deed
    win freehold

  on the player giving the deed to Dora Kemp
    phrase dora-relieved when Dora Kemp is confessed
    phrase dora-cold when Dora Kemp is not confessed
    award found-the-deed
    win freehold

## The people in the viewing rooms.

create Mr Lusk aka lusk, auctioneer
  a person
  pronouns he
  mood cheerful
  in the Saleroom
  states: calling-pike, calling-bureau, calling-roll-top, calling-forty
  interrupts Major Tuffnell:
    phrase lusk-cuts-in

  A small man in a large bow tie, talking. He is talking before you look at him and goes on when you look away.

  goal keep-talking, medium
    active when viewing
    say lusk-on-chairs to the player
    say lusk-on-coughs to the player

define topics for Mr Lusk
  about "lot forty", "lot 40", "desk", "desks":
    phrase lusk-on-forty when viewing
    phrase lusk-busy when not viewing
  about "sale", "bidding", "rules":
    phrase lusk-on-sale when viewing
    phrase lusk-busy when not viewing
  about "reuben kemp", "mr kemp", "kemp", "dora", "dora kemp":
    phrase lusk-on-kemp when viewing
    phrase lusk-busy when not viewing

define manner for Mr Lusk
  when viewing:
    beat "He straightens a chair with his foot without looking at it."
    beat "He looks at his watch, and then at you, as if comparing them."

create Major Tuffnell aka major, tuffnell
  a person
  pronouns he
  mood content
  in the Saleroom

  A pink old gentleman with a paddle on his knee. He comes every week for the warmth.

  goal explain-himself, medium
    active when viewing
    say major-explains to the player

define topics for Major Tuffnell
  about "bidding", "sale", "lot forty", "desk": phrase major-on-bidding
  about "mr lusk", "lusk": phrase major-on-lusk

create Fenella Voss aka fenella, dealer
  a person, cunning, very vain, hears-your-answer
  temperament desire over honor
  pronouns she
  mood content
  in the Furniture Room

  A dealer in a long suede coat. She is not looking at the furniture. She is looking at who is looking at the furniture.

  when stroll expires
    restart stroll

define topics for Fenella Voss
  about "walnut bureau", "bureau", "lot thirty-eight", "lot 38", "roll-top desk", "roll-top", "lot thirty-nine", "lot 39", "desk", "desks", "lot forty", "lot 40": phrase fenella-doubts
  about "furniture", "sale": phrase fenella-on-furniture

create Mr Pym aka pym
  a person
  pronouns he
  mood calm
  in the Tea Room
  states: puzzled, satisfied

  A retired cabinet-maker with nine fingers and a cold cup of tea. He looks at the underside of the table before he puts his elbows on it.

define topics for Mr Pym
  about "mark", "marks", "wren", "maker", "joiner":
    phrase pym-on-marks when Mr Pym is puzzled
    phrase pym-names-wren when Mr Pym is satisfied
  about "desk", "desks", "lot forty":
    phrase pym-on-desks

create Dora Kemp aka dora
  a person, honest, remorseful
  temperament fear over honor
  pronouns she
  mood nervous
  in the Valuation Room
  states: guarded, softened, confessed
  knows the-promise, witnessed, certain
  burdened by the-promise
  counter denials

  A woman of fifty in a good black coat, sitting very straight among her father's things.

  goal see-the-desk-go, high
    active when settled
    move to the Collection Room

  when Dora Kemp moves
    phrase dora-arrives when Dora Kemp is in the Collection Room and Dora Kemp is here

define condition dora-will-tell: Dora Kemp is not guarded or Dora Kemp's denials is at least 3

define topics for Dora Kemp
  about "promise", "deed", "workshop", "freehold":
    phrase dora-tells when dora-will-tell
    phrase dora-denies when not dora-will-tell
    change Dora Kemp to confessed when dora-will-tell
    raise Dora Kemp's denials by 1
  about "father", "her father", "reuben", "reuben kemp", "mr kemp": phrase dora-on-father
  about "desk", "desks", "lot forty": phrase dora-on-desks

define manner for Dora Kemp
  when Dora Kemp is guarded:
    beat "She moves a cufflink a quarter of an inch, and moves it back."
    beat "She does not look at you while she says it."

define greetings for Dora Kemp
  first time: phrase dora-hello
  on return: phrase dora-again

## The player and what she carries.

create Nell Harker
  a person
  playable
  starts in Station Road
  counter coins starts 8
  carries the purse
  carries the notebook
  carries the letter

  You have sawdust in your cuffs and your best coat on over it.

create a purse aka coins, coin, money
  a thing, singular of purses

  A leather purse, thinner than it was this morning.

  on the player examining
    phrase purse-count with count = Nell Harker's coins

create a notebook aka book of marks
  a thing, singular
  score named-the-maker worth 5

  A carpenter's notebook with a pencil on a string.

  on the player examining, reading
    phrase notebook-empty when no copied-piece
    phrase notebook-heading when any copied-piece
    each copied-piece
      phrase notebook-line with piece = the match

  on the player showing the notebook to Mr Pym
    phrase pym-no-marks when no copied-piece
    phrase pym-wants-four when any copied-piece and any wren-to-find
    phrase pym-names-wren when no wren-to-find
    award named-the-maker when no wren-to-find
    change Mr Pym to satisfied when no wren-to-find

create a letter
  a thing, singular, readable with text "MY DEAR HARKER, IT IS SIGNED AND IT IS IN THE DESK, IN THE DRAWER BEHIND THE DRAWER. NOBODY LOOKS THERE BUT ME. LOOK FOR THE BIRD. R. KEMP."

  Two lines in old Mr Kemp's square hand, on the back of a seed bill.

define phrases en-US
  purse-count:
    Fifty-pence pieces in the purse: {number:count}.
  notebook-empty:
    You have not copied any marks into it yet.
  notebook-heading:
    Wrens, each cut in three strokes:
  notebook-line:
    under {the piece}
  mark-found:
    There is a wren under {the piece}.
  mark-again:
    The wren is still there. You have it in your notebook.
  thistle-found:
    There is a mark, but it is a thistle, stamped with an iron. A factory did that. It is no use to you.
  bureau-under:
    Orange boxes. One of them still says JAFFA.
  roll-top-under:
    A brass plate with a patent number. No joiner ever signed this.
  desk-behind-wardrobe:
    You can see one corner of it. The rest is behind the wardrobe.
  desk-scratch:
    There is a scratch under the top. It could be anything. You would need to know what you were looking for.
  desk-wren:
    Under the top, half filled with old wax, is a scratch that is not a scratch: three strokes, tail up. Josiah Wren made this desk. This is the one.
  settle-coin:
    You slide a hand down behind the cushion and find a pencil, a peppermint, and a fifty-pence piece. You put the peppermint back.
  settle-empty:
    Only the peppermint.
  pay-first:
    It has not been paid for. It costs one coin.
  paddle-bought:
    "One-one-four," says Miss Pruett, and writes it down twice. "Sit down in the saleroom when you are ready. Not before."
  pruett-hello:
    "Good evening. Paddles are one coin. Everything is one coin, except the furniture."
  pruett-yes:
    "Yes?"
  pruett-rules:
    "Buy a paddle and sit down, and the sale begins. Say BID when you mean it. He counts to two, and then it is gone. He does not go back."
  pruett-lusk:
    "Mr Lusk has never finished a sentence at the same speed he started it."
  pruett-desks:
    "Three desks, all from the study. Thirty-eight and thirty-nine are in the furniture room. Forty is in the long store behind a wardrobe, and if it isn't out by the time he calls it, he'll pass it."
  wardrobe-falls:
    You take hold of the wardrobe and pull. It has been waiting for somebody to do that. The last thing you see is yourself, in the mirror, getting rapidly larger.{br}It is entered in next week's sale as lot one, slightly dented.
  wardrobe-enough:
    It has moved once this decade. That will do.
  alf-hello:
    "Evening! Alf. Mind your shins, mind the wardrobe, and mind Mr Lusk, in that order."
  alf-again:
    "You again."
  alf-hello-back:
    "Back for more? It's all still here. Nobody nicks a sideboard."
  alf-names-price:
    "Your lot forty's behind that wardrobe. I could shift it. I could do a lot of things if I'd had my supper, only I'm not to leave the store. You haven't a bacon sandwich about you?"
  alf-done:
    "There she is, all clear. She'll go down when he calls her."
  alf-supper:
    "There's a pan on in the kitchen. I can smell it from here. That's the cruelty of it."
  alf-lusk:
    "Took a breath once, in 1968. We all remember where we were."
  alf-fenella:
    "Miss Voss? Never looks at a stick of furniture. Looks at your face. If you want something, don't let her catch you wanting it."
  alf-hand-it-over:
    "Then don't stand there describing it. Give it here."
  alf-cannot-smell-it:
    "No you haven't. I'd smell it."
  alf-shame:
    "Shame. Nor have I."
  alf-moves-wardrobe:
    Alf eats the sandwich in four bites, wipes his hands on his coat, puts his shoulder to the wardrobe and walks it six feet sideways, humming. Behind it is a plain clerk's desk with a chalked 40 on the side.
  pym-no-marks:
    "Empty," says Mr Pym. "Nice paper, mind."
  pym-wants-four:
    Mr Pym puts his thumb on the page. "One bird doesn't make a joiner. Nor two. Bring me every piece of his in the building, and then I'll put a name to him. There'll be four."
  pym-names-wren:
    "Four," says Mr Pym, and takes his cap off. "That's Josiah Wren, of this town. Signed with his own name, you see. He made desks for careful men. Always a drawer behind the drawer: you have the front one right out, and then you push."
  pym-on-marks:
    "Joiners signed underneath, where the gentry wouldn't look. Copy down what you find and show me the book."
  pym-on-desks:
    "I don't guess. Find me the hand that made it."
  fenella-wanders-off:
    Fenella Voss drifts out, looking at nobody in particular.
  fenella-wanders-in:
    Fenella Voss drifts in, sees you, and pretends to look at the ceiling.
  fenella-asks:
    Fenella Voss is at your elbow. "Something caught your eye, darling?"
  fenella-hooked:
    "No," you say, a little too fast. Fenella Voss looks at you, and then at the desk, and then for a long time at the desk. "No, of course not," she says, and writes a number on her glove.
  fenella-laughs:
    "Yes," you say. Fenella Voss laughs out loud. "Oh, you are sweet. Nobody who wants a thing ever says so."
  fenella-doubts:
    "Do you want it? How brave of you to tell me. People who want a thing never say so, darling, so I shall look elsewhere."
  fenella-on-furniture:
    "I never look at furniture. I look at people looking at it. It saves so much reading."
  fenella-wants-forty:
    Fenella Voss sees you looking. "That one?" she says softly, and everything else in the building goes out of her head.
  lusk-on-chairs:
    "Chairs, chairs, mind the chairs, they're not for sale, unless you're asking," says Mr Lusk to the room.
  lusk-on-coughs:
    "Anybody with a cough, have it now," says Mr Lusk. "After I start, a cough is two pounds."
  lusk-cuts-in:
    "Major, Major, save it for the interval, there isn't one," says Mr Lusk across him.
  lusk-on-forty:
    "Lot forty, clerk's desk, fine old— is that door open? There's a draught— forty, yes, if it's on the floor I'll sell it and if it isn't I shan't, whose is this umbrella?"
  lusk-on-sale:
    "Sit down with a paddle and I'm off, once, twice, and— don't lean on that— gone, and I don't go back for anybody, not for the Bishop, that was a good umbrella."
  lusk-on-kemp:
    "Lovely man, dreadful payer, the daughter's upstairs with the— no, madam, the other door— with the small effects, lovely man."
  lusk-busy:
    Mr Lusk does not talk to people while he is talking.
  major-explains:
    "I'll tell you my system, my dear," says Major Tuffnell. "I bid four on anything. Never five. Five is bedtime."
  major-on-bidding:
    "Four coins, and then I stop. Keeps the blood moving."
  major-on-lusk:
    "Never been able to finish a sentence near the fellow. Eleven years."
  dora-hello:
    "Good evening. The small lots are on the table. I am only here to answer questions."
  dora-again:
    "Miss Harker."
  dora-denies:
    "He never said anything to me about a promise," says Dora Kemp. "I am sorry. I really could not say."
  dora-tells:
    "He gave it to you," says Dora Kemp. "The workshop. He told me so himself. I looked for the paper and I could not find it, and I was glad, and I have not slept since. He wrote at the plain desk, the clerk's one. If it is anywhere it is in there. I hope you find it."
  dora-arrives:
    Dora Kemp comes in with her gloves on, and stands where she can see the desk.
  dora-on-father:
    "He was a careful man. He kept everything, and told one where none of it was."
  dora-on-desks:
    "There were three in the study. He had people in to admire the walnut one."
  dora-takes-spectacles:
    Dora Kemp opens the spectacles and closes them, and runs her thumb along the fuse wire. "I looked everywhere for these," she says. It is a different voice. "Is there something you wanted to ask me?"
  dora-relieved:
    Dora Kemp reads it standing up, and lets out a breath she seems to have been holding since the funeral. "Oh, thank God," she says. "It was in there. It was in there all the time." She shakes your hand, and does not let go of it for a while.
  dora-cold:
    Dora Kemp reads it twice. The colour comes up in her face and goes away again. She folds the deed along its old creases, puts it in your hand, and walks out past the hatch without a word.
  freehold:
    Outside it has stopped raining. You own a workshop in Salt Lane, a desk, and hardly any money, and for the first time in a year you could not be moved by anybody.
  sit-nowhere:
    This is not the place. The chairs are in the saleroom.
  already-seated:
    You are sitting already.
  sale-over:
    The sale is over, and somebody is stacking the chairs.
  no-paddle:
    You bend your knees, and Mr Lusk says, "Paddles only, paddles only, the office is off the hall," without turning his head.
  you-sit:
    You take a chair on the aisle. Fenella Voss slides in behind you. Mr Lusk looks up, sees a paddle, and starts.
  keep-your-seat:
    Nobody gets up while Mr Lusk is selling. You might be mistaken for a bid.
  already-standing:
    You are on your feet.
  bid-nowhere:
    There is nobody here to bid to.
  bid-not-yet:
    Nothing is being sold.
  bid-against-yourself:
    "The bid's with you," says Mr Lusk. "Save your money."
  bid-too-poor:
    You feel in your purse, and count, and put your paddle down again. You have not got it, and Mr Lusk has already moved on.
  bid-on-pike:
    Your paddle goes up by itself. "Two! The pike has a friend!" says Mr Lusk.
  bid-over-bureau:
    You lift your paddle. "Twenty-five on the telephone, thirty behind you, thirty-five, sit down, dear," says Mr Lusk, all in one word.
  bid-over-roll-top:
    You lift your paddle. The telephone goes over you before your arm is straight.
  you-bid-three:
    "Three!" says Mr Lusk. Major Tuffnell raises his paddle with an apologetic smile. "Four, the Major!"
  you-bid-five:
    "Five!" says Mr Lusk.
  major-shakes-head:
    The Major shakes his head and puts his paddle under his chair. It is bedtime.
  fenella-bids-six:
    "Six," says Fenella Voss, behind you, in the voice of somebody ordering tea.
  you-bid-seven:
    "Seven!" says Mr Lusk. "Eight," says Fenella Voss, before he has finished.
  pike-sold:
    The hammer cracks. "Pike, no bids, he goes back on the wall."
  pike-yours:
    The hammer cracks. "Sold! Two coins, the pike, one-one-four!" You pay, and you are given a pike.
  bureau-to-fenella:
    Fenella Voss is bidding before he has drawn breath. She goes over the telephone, and over it again, and does not stop until it does. The hammer cracks. "Sixty pounds, Miss Voss!" She sits back, very pale, and closes an empty purse.
  bureau-sold:
    The hammer cracks. "Sold to the telephone."
  roll-top-to-fenella:
    Fenella Voss stands up to bid. The telephone gives in at last. The hammer cracks. "Fifty-five pounds, Miss Voss!" She sits down, very pale, and closes an empty purse.
  roll-top-sold:
    The hammer cracks. "Telephone again. Greedy."
  forty-yours:
    The hammer cracks. "Sold, five coins, one-one-four, thank you, goodnight, mind the step!"{br}You count five coins into Miss Pruett's box, and she gives you a small brass key. Two men are already carrying the desk through to the collection room, north past the loading bay.
  passed-over:
    "Lot forty," says Mr Lusk. "Lot forty? Where's forty? Alf!" There is a distant shout about a wardrobe. "Not on the floor, passed over, that's all, goodnight!" The clerk's desk goes for firewood on Friday, still behind the wardrobe when they find it.
  outbid-by-major:
    The hammer cracks. "Sold to the Major!" Major Tuffnell looks astonished. He has no idea what he will do with a desk, but he does it a long way from here.
  outbid-by-fenella:
    The hammer cracks. "Miss Voss!" Fenella Voss leans forward. "I've no idea what it is, darling," she says, "but you wanted it so much." By morning it is on a boat.
  drawer-short:
    A wide drawer, lined with marbled paper and quite empty. You hold your arm beside it out of habit. It is a hand shorter than the desk is deep.
  drawer-bare:
    You feel all the way to the back. There is the back of an empty drawer, and that is all you can reach.
  drawer-will-not-come:
    The drawer is shut.
  panel-seen:
    In the dark space it leaves you can see a plain back panel, nearer than it ought to be.
  panel-springs:
    You push. Something gives, very politely, and a small drawer comes forward to meet you. There is a folded deed in it.
  panel-done:
    It has done its trick.

before the game starts
  change the player to Nell Harker
