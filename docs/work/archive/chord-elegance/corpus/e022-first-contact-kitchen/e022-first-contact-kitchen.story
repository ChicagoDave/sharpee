story
  title: Dinner for the Visitors
  id: e022-first-contact-kitchen
  story-version: 1.0.0
  ifid: 7C1E5A90-3D44-4B7E-8F0A-22E0C0D1FEED
  authors:
    The Chord Corpus
  states: waiting, admitted, apologised, agreed
  use hunger, announce all
    grows 1 each turn
    peckish at 45 says hunger-peckish
    hungry at 90 says hunger-hungry
    faint at 125 says hunger-faint
    fatal at 150
  description: The visitors speak in flavours, and you are the cook.
  prologue:
    Eleven years ago two peoples met for the first time, had dinner, and did not speak again until this morning.

    The visitors talk in flavours. The linguists have gone home with headaches. The ambassador is hiding behind his own desk. That leaves you, the cook of Halfway Station, who has been on shift since five and has not eaten so much as a crust of the loaf in your own apron pocket.

    There is a pot, and there is a stove. Somewhere aboard there are the words.

## A flavour is a word. The cook can read it or cannot, and its pinch goes into the pot.

define trait flavour
  data
    pinch: entity
    word: name
  states: cryptic, understood

  on the player adding
    it must be understood: word-not-known
    refuse when its pinch is in the stockpot: already-in-pot
    refuse when pinches is at least 2: pot-is-full
    the player must be in the Galley: no-pot-here
    move its pinch to the stockpot
    raise pinches by 1
    phrase pinch-goes-in with thing = it
  end on

  on the player tasting
    phrase tastes-of-nothing-yet when it is cryptic
    phrase tastes-of-a-word with thing = it with word = its word when it is understood
  end on

  after the player giving, showing
    move it to the player
    change it to understood when Amber is here
    select on its word
      when we
        phrase salt-lesson when Amber is here
      when you
        phrase sweet-lesson when Amber is here
      when sorry
        phrase sour-lesson when Amber is here
      when afraid
        phrase bitter-lesson when Amber is here
      when home
        phrase smoke-lesson when Amber is here
      when shared
        phrase lume-lesson when Amber is here
    end select
    phrase slate-tastes when Slate is here
    phrase rust-tastes when Rust is here
    phrase handed-back when no visitor-present
  end after
end trait

define trait pinchful
end trait

## A course can be tasted, and it is served at one table only.

define trait course
  on the player serving
    the player must be in the Banquet Hall: not-at-the-table
  end on

  on the player giving
    refuse course-is-served
  end on

  on the player tasting
    phrase cook-tastes-course
  end on
end trait

## Things the cook will not part with, because dinner depends on them.

define trait kept
  on the player giving
    refuse keep-hold-of-it
  end on
end trait

## Everybody aboard answers thanks, a sharp word and hurrying.

define trait aboard
  on the player thanking
    phrase thanked
  end on

  on the player insulting
    phrase stung
    emit slate-insulted when Slate is here
  end on

  on the player apologising
    phrase sorry-said
  end on

  on the player hurrying
    phrase hurried
    emit slate-insulted when Slate is here
  end on
end trait

define trait visitor
end trait

## Hobart eats what she is asked to eat only when somebody has noticed her work.

define trait taster
  on the player coaxing
    phrase hobart-declines when Hobart is wary
    phrase hobart-tastes when Hobart is mollified
    phrase hobart-wants-seconds when Hobart is satisfied
    change Hobart to satisfied when Hobart is mollified
  end on

  on the player commanding
    phrase hobart-digs-in when Hobart is not satisfied
    phrase hobart-wants-seconds when Hobart is satisfied
    change Hobart to wary when Hobart is mollified
  end on
end trait

define counter pinches

define condition in-pot: it is a pinchful and it is in the stockpot
define condition known-flavour: it is a flavour and it is understood
define condition held-course: it is a course and the player has it
define condition visitor-present: it is a visitor and it is here

define condition we-afraid: the pinch of brine is in the stockpot and the shred of bitterness is in the stockpot
define condition we-sorry: the pinch of brine is in the stockpot and the splash of sourness is in the stockpot
define condition home-shared: the wisp of smokiness is in the stockpot and the speck of blue light is in the stockpot
define condition we-you: the pinch of brine is in the stockpot and the thread of sweetness is in the stockpot
define condition we-home: the pinch of brine is in the stockpot and the wisp of smokiness is in the stockpot
define condition we-shared: the pinch of brine is in the stockpot and the speck of blue light is in the stockpot
define condition you-sorry: the thread of sweetness is in the stockpot and the splash of sourness is in the stockpot
define condition you-afraid: the thread of sweetness is in the stockpot and the shred of bitterness is in the stockpot
define condition you-home: the thread of sweetness is in the stockpot and the wisp of smokiness is in the stockpot
define condition you-shared: the thread of sweetness is in the stockpot and the speck of blue light is in the stockpot
define condition sorry-afraid: the splash of sourness is in the stockpot and the shred of bitterness is in the stockpot
define condition sorry-home: the splash of sourness is in the stockpot and the wisp of smokiness is in the stockpot
define condition sorry-shared: the splash of sourness is in the stockpot and the speck of blue light is in the stockpot
define condition afraid-home: the shred of bitterness is in the stockpot and the wisp of smokiness is in the stockpot
define condition afraid-shared: the shred of bitterness is in the stockpot and the speck of blue light is in the stockpot
define condition wanted-dish: we-afraid or we-sorry or home-shared

## ---- the cook's verbs ----

define action adding
  grammar
    add the item to [the] pot
    add the item to [the] stockpot
    add the item
    put the item in [the] pot
    put the item in [the] stockpot
    season [the] pot with the item
  the item must be reachable
  otherwise refuse not-a-seasoning

define action scraping
  grammar
    scrape or empty [out] [the] pot
    scrape or empty [out] [the] stockpot
  the player must be in the Galley: no-pot-here
  refuse when pinches is 0: pot-is-empty
  each in-pot
    move the match offstage
  end each
  set pinches to 0
  phrase pot-scraped

define action cooking
  grammar
    cook
    cook dinner
    cook or stir or simmer [the] pot
    stir or simmer
  the player must be in the Galley: no-pot-here
  refuse when pinches is 0: pot-is-empty
  refuse when pinches is 1: pot-wants-another
  phrase cooked-broth when we-afraid
  phrase cooked-soup when we-sorry
  phrase cooked-parcels when home-shared
  move the black broth to the player when we-afraid
  move the sharp soup to the player when we-sorry
  move the smoked parcels to the player when home-shared
  phrase cooked-odd when not wanted-dish
  change the odd plate to we-are-you when we-you
  phrase odd-we-are-you when we-you
  change the odd plate to our-home when we-home
  phrase odd-our-home when we-home
  change the odd plate to we-share when we-shared
  phrase odd-we-share when we-shared
  change the odd plate to be-sorry when you-sorry
  phrase odd-be-sorry when you-sorry
  change the odd plate to be-afraid when you-afraid
  phrase odd-be-afraid when you-afraid
  change the odd plate to go-home when you-home
  phrase odd-go-home when you-home
  change the odd plate to divide-you when you-shared
  phrase odd-divide-you when you-shared
  change the odd plate to afraid-to-say-sorry when sorry-afraid
  phrase odd-afraid-to-say-sorry when sorry-afraid
  change the odd plate to pity-your-home when sorry-home
  phrase odd-pity-your-home when sorry-home
  change the odd plate to regret-sharing when sorry-shared
  phrase odd-regret-sharing when sorry-shared
  change the odd plate to haunted-home when afraid-home
  phrase odd-haunted-home when afraid-home
  change the odd plate to all-afraid when afraid-shared
  phrase odd-all-afraid when afraid-shared
  move the odd plate to the player when not wanted-dish
  each in-pot
    move the match offstage
  end each
  set pinches to 0
  phrase hobart-hears-the-pot when Hobart is not in the Anteroom
  move Hobart to the Anteroom when Hobart is not in the Anteroom

define action tasting
  grammar
    taste the item
  the item must be reachable
  otherwise refuse not-tasty

define action serving
  grammar
    serve the dish
    serve the dish to the person
  the dish must be held
  otherwise refuse not-a-course

define action thanking
  grammar
    thank or praise or compliment the person
  the person must be visible
  otherwise refuse nothing-to-thank

define action insulting
  grammar
    insult or mock the person
  the person must be visible
  otherwise refuse nothing-to-insult

define action hurrying
  grammar
    hurry the person
    tell the person to hurry
  the person must be visible
  otherwise refuse nothing-to-insult

define action apologising
  grammar
    apologise or apologize to the person
  the person must be visible
  otherwise refuse nothing-to-insult

define action coaxing
  grammar
    ask the person to eat or taste or try the dish
    offer the person the dish
  the dish must be reachable
  the dish must be a course: not-a-course
  otherwise refuse nobody-tastes

define action commanding
  grammar
    tell or order the person to eat or taste or try the dish
  the dish must be reachable
  the dish must be a course: not-a-course
  otherwise refuse nobody-tastes

## ---- Slate's temper ----

define machine temper
  starts composed

  state composed
    on enter
      change Slate to composed
      phrase slate-settles
    end on
    when event slate-insulted: stiff

  state stiff
    on enter
      change Slate to stiff
      phrase slate-stiffens
    end on
    when event slate-insulted: offended
    when event slate-soothed: composed

  state offended
    on enter
      change Slate to offended
      phrase slate-takes-offence
    end on
    when event slate-insulted: leaving
    when event slate-soothed: composed

  state leaving, terminal
    on enter
      lose visitors-leave
    end on
end machine

## ---- the kitchens ----

create the Galley
  a room
  west to the Pantry
  down to the Cold Store
  south to the Scullery
  north to the Mess Hall

  Your kitchen: a long steel stove, a big stockpot on its best burner, and a bread board worn hollow in the middle. The Pantry is west, the Scullery is south and the Mess Hall is north. A ladder goes down to the Cold Store.

create the stove aka burner, burners
  a thing, singular, scenery
  in the Galley

  Six burners, five of which work. The stockpot lives on the best one.

create the ladder
  a thing, singular, scenery
  in the Galley

  Nine rungs, the bottom one cold.

create the stockpot aka pot
  a container, singular, scenery
  in the Galley

  It holds forty litres and your whole career. Put two flavours in and cook. A mistake can be scraped out.

  on the player examining
    phrase pot-look
    phrase pot-look-empty when no in-pot
  end on

create the bread board aka board
  a supporter, singular, scenery
  in the Galley

  Older than the station. It came with you, and so did the loaf.

create the loaf aka bread, crust
  a thing, singular of loaves, edible with nutrition 200, kept
  servings 90

  A round brown loaf, carried in the big pocket of your apron. It is always just about to be finished, and never is.

  on the player eating
    phrase ate-bread
  end on

create the menu card aka menu, card
  a thing, singular, readable, kept
  on the bread board

  A stiff card in Ambassador Lund's handwriting, which is getting smaller as it goes.

  on the player reading
    phrase menu-text
  end on

create the pinch of brine
  a thing, singular of pinches of brine, scenery, pinchful

  The sea, in small.

create the thread of sweetness
  a thing, singular of threads of sweetness, scenery, pinchful

  A slow gold thread.

create the splash of sourness
  a thing, singular of splashes of sourness, scenery, pinchful

  It makes the steam wince.

create the shred of bitterness
  a thing, singular of shreds of bitterness, scenery, pinchful

  Dark, and going darker.

create the wisp of smokiness
  a thing, singular of wisps of smokiness, scenery, pinchful

  A smell of somebody's kitchen, long ago.

create the speck of blue light
  a thing, singular of specks of blue light, scenery, pinchful

  A faint blue light, moving about in the stock.

create Pim
  a person, proper, aboard
  pronouns he
  in the Galley
  mood cheerful

  Pim is the kitchen hand: nineteen, delighted by everything, and holding one more plate than he has hands for.

  phrase thanked:
    "Oh, any time, Chef," says Pim, and goes pink to the ears.

  phrase stung:
    "Fair," says Pim, who has never been offended in his life.

  phrase hurried:
    Pim hurries. Something breaks. "Hurrying, Chef!"

  on every turn while Pim is here and one chance in 9
    phrase pim-drops
  end on

create the Pantry
  a room

  Shelves to the ceiling, every one labelled in your own handwriting and most of them wrongly. The Galley is back east.

create the shelves aka label, labels, handwriting
  a thing, plural of shelf, scenery
  in the Pantry

  FLOUR, says the one full of rice.

create the salt cellar aka salt, sea salt
  a thing, singular, flavour with pinch the pinch of brine and word we
  in the Pantry

  Grey sea salt, from a planet that still has a sea, in a squat stone cellar.

  phrase slate-tastes:
    Slate touches a grain. "We," says the voice-box. "Who is we? Finish the sentence, Cook."

  phrase rust-tastes:
    "We, we, we," says Rust. "Everyone in this loft says we. All day."

create the Cold Store
  a room

  Frost furs the racks, and your breath hangs about waiting to be told what to do. The ladder goes back up.

create the racks aka rack, frost
  a thing, plural of rack, scenery
  in the Cold Store

  Mostly peas.

create the crock of smoked butter aka butter, smoke, smoked butter
  a thing, singular of crocks of smoked butter, flavour with pinch the wisp of smokiness and word home
  in the Cold Store

  Butter hung for a week over applewood. It smells of a house with the lamps lit.

  phrase slate-tastes:
    Slate is still for a moment. "Home," says the voice-box. "Yes. Whose?"

  phrase rust-tastes:
    "Home," says Rust. "I am at home. It is very loud."

create the Scullery
  a room
  south to the Cook's Cabin

  Two deep sinks and a draining rack taller than you are. Your own cabin is through the south door, and the Galley is north.

create the sinks aka sink, draining rack
  a thing, plural, scenery
  in the Scullery

  Pim is meant to be doing these.

create the head of chicory aka chicory, bitter leaves, leaves
  a thing, singular of heads of chicory, flavour with pinch the shred of bitterness and word afraid
  in the Scullery

  Dark red leaves, washed and drying. One bite and your whole face closes.

  phrase slate-tastes:
    Slate's fronds fold and slowly unfold. "Afraid," says the voice-box. "Somebody is. You have not said who."

  phrase rust-tastes:
    "Afraid," says Rust, and yawns with several parts at once. "Too tired for afraid."

create the Cook's Cabin
  a room

  A bunk, a porthole, and an alarm clock set for a time that ought not to exist. The Scullery is north.

create the bunk
  a thing, singular, scenery
  in the Cook's Cabin

  You remember it fondly.

create the porthole
  a thing, singular, scenery
  in the Cook's Cabin

  Stars, and one edge of the visitors' ship, which is shaped like a seed.

create the alarm clock aka clock
  a thing, singular, scenery
  in the Cook's Cabin

  04:45, it says, and always will in your heart.

create the clean apron aka apron
  a thing, singular, wearable, kept
  in the Cook's Cabin

  Your good one, kept for weddings and first contact.

create the Mess Hall
  a room
  east to the Hydroponics Garden
  north to the Embassy Corridor

  Long tables, benches bolted down, and a hot-water urn that ticks to itself in the corner. The Galley is south, the Embassy Corridor north, and a warm green light comes from the Hydroponics Garden to the east.

create the tables aka table, bench, benches
  a thing, plural, scenery
  in the Mess Hall

  Somebody has carved HELLO in one of them in nine languages. None of them is a flavour.

create the hot-water urn aka urn
  a container, singular, scenery
  in the Mess Hall

  Always just off the boil. Put something in it worth steeping and it will give you a cup of tea, out of the little tap.

create the cup of camomile tea aka tea, cup, camomile tea
  a thing, singular of cups of camomile tea

  Pale gold, steaming, and impossible to be frightened of.

  on the player drinking
    refuse tea-is-for-lund
  end on

  on the player giving
    refuse when Lund is not here: tea-is-for-lund
  end on

  after the player giving
    move the cup of camomile tea offstage
    change Lund to steady when Lund is frantic
    phrase lund-drinks
  end after

create the Hydroponics Garden
  a room
  east to the Bee House

  Trays of wet green under violet lamps, and one lemon tree in a barrel that everybody aboard speaks to. The Mess Hall is west, and the humming is east.

create the trays aka tray, lamps, lamp
  a thing, plural of tray, scenery
  in the Hydroponics Garden

  Lettuce, mostly, thinking its long thoughts.

create the barrel aka tree, lemon tree
  a thing, singular, scenery
  in the Hydroponics Garden

  The tree is called Admiral. It outranks you.

create the lemon
  a thing, singular, flavour with pinch the splash of sourness and word sorry
  in the Hydroponics Garden

  A knobbly yellow lemon, sharp enough to be heard.

  phrase slate-tastes:
    Slate takes the lemon in two fronds and holds it for a long moment before giving it back. "Sorry," says the voice-box. "That was properly said."

  phrase rust-tastes:
    "Sorry," says Rust. "Everybody is. It does not make it quieter."

  after the player giving to Slate
    emit slate-soothed
  end after

create the camomile flowers aka camomile, flowers, flower
  a thing, plural, kept
  in the Hydroponics Garden

  Small white daisies with an apple smell. Good for tea and for ambassadors.

  after the player inserting the hot-water urn
    move the camomile flowers offstage
    move the cup of camomile tea to the player
    phrase tea-made
  end after

create the Bee House
  a room

  One glass hive, forty thousand residents. The hum gets into your teeth. The garden is back west.

create the hive aka bees, glass hive, bee
  a thing, singular, scenery
  in the Bee House

  They are having a meeting. It is going better than yours.

create the honey jar aka honey
  a thing, singular, flavour with pinch the thread of sweetness and word you
  in the Bee House

  This morning's honey, still warm from the bees.

  phrase slate-tastes:
    "You," says the voice-box. Slate waits. "I what?"

  phrase rust-tastes:
    "You," says Rust. "Me. Yes. I am here. I am always here."

## ---- the embassy ----

create the Embassy Corridor
  a room
  west to the Ambassador's Office
  east to the Security Post
  north to the Anteroom
  up to the Observation Lounge
  down to the Lift Lobby

  The only carpet on the station. The Ambassador's Office is west, the Security Post east, and the Anteroom of the Banquet Hall north. Stairs go up to the Observation Lounge and down to the Lift Lobby, and the Mess Hall is south{corridor-waiting}{corridor-admitted}{corridor-apologised}.

create the carpet
  a thing, singular, scenery
  in the Embassy Corridor

  Diplomatic blue, with one stain. The stain is eleven years old and is mentioned in a treaty.

create the stairs aka stair, steps
  a thing, plural, scenery
  in the Embassy Corridor and the Observation Lounge and the Lift Lobby

  Broad and carpeted at the top, bare metal at the bottom, like diplomacy.

create the Ambassador's Office
  a room
  west to the Protocol Room

  A very large desk, with every object on it at right angles to every other object. The Protocol Room is west and the Corridor is east.

create the desk aka pen, pens
  a thing, singular, scenery
  in the Ambassador's Office

  You could land something on it.

create Lund aka ambassador, ambassador lund
  a person, proper, aboard
  pronouns he
  in the Ambassador's Office
  mood nervous
  states: frantic, steady, signed
  carries the boarding pass

  Ambassador Lund has a kind face and has chewed the end off his tie.

  phrase detail while Lund is frantic:
    He is in no state to decide anything. Something hot and calming might help.

  phrase detail while Lund is not frantic:
    There is a teacup beside him, and he is breathing.

  phrase thanked:
    "Thank [em:you]," says Lund. "Was that too much? That was too much."

  phrase stung:
    "Yes," says Lund. "I've been thinking the same all morning."

create the boarding pass aka pass
  a thing, singular, kept

  A white card signed LUND, very neatly, and then signed again underneath in case.

  on the player asking_for
    refuse when Lund is frantic: lund-cannot-sign
    refuse when Lund is signed: lund-has-signed
    change Lund to signed
    move the boarding pass to the player
    phrase lund-signs
  end on

create the Protocol Room
  a room

  Paper from floor to ceiling, because the first meeting was too important to trust to a machine. One bound record lies open on a stand. The office is back east.

create the stand aka paper, papers
  a supporter, singular, scenery
  in the Protocol Room

  A brass music stand, promoted.

create the bound record aka record, book
  a thing, singular, readable with text "RECORD OF THE FIRST DINNER. It can be looked up by subject: the menu, the guests, the ending.", kept
  on the stand

  The record of the first dinner, kept by somebody whose handwriting starts to shake at the second course.

define topics for the bound record
  about "menu", "dinner", "food": phrase record-menu
  about "guests", "visitors", "slate": phrase record-guests
  about "ending", "end": phrase record-ending
end topics

create the Security Post
  a room
  south to the Infirmary

  Eleven screens, ten of them showing soup. A logbook lies on the console. The Corridor is west and the Infirmary south.

create the screens aka screen, console
  a thing, plural, scenery
  in the Security Post

  Your stockpot, from ten angles. It looks shifty.

create the logbook aka log
  a thing, singular, readable, kept
  in the Security Post

  Officer Hobart's log, in block capitals.

  on the player reading
    phrase logbook-text
  end on

create the Infirmary
  a room

  Four white beds and a cabinet of things with long names. The Security Post is north.

create the beds aka bed, cabinet
  a thing, plural, scenery
  in the Infirmary

  Crisply made, and hoping for custom.

create the Observation Lounge
  a room
  east to the Language Room

  A curved window full of stars, and two low couches facing it. The visitors' ship hangs outside like a seed on a thread. The Language Room is east and the stairs go down.

create the window aka stars, couch, couches
  a thing, singular, scenery
  in the Observation Lounge

  A great many stars, none of them any help.

create Amber
  a person, proper, aboard, visitor
  pronouns they
  in the Observation Lounge
  mood calm
  never lies
  answers honestly
  states: resting, telling

  Amber is as tall as you and made mostly of soft gold fronds, each with a tasting tip. A small brass voice-box hangs among them and turns flavours into words, one at a time and not very well. Amber will tell you what a flavour means if you ask about it, or hand it over.

  phrase detail while Amber is interrupted:
    Two of the fronds are still raised, holding a sentence that somebody walked through.

  phrase thanked:
    Every frond ripples once. "You," says the voice-box, and then, after thought, "you."

  phrase stung:
    Amber tries the word and does not seem to find any flavour in it.

  phrase hurried:
    "Soup," says Amber, "is also slow."

create the Language Room
  a room

  The linguists left in a hurry. A wall chart, a dead kettle, and a smell of menthol. The Lounge is west.

create the kettle
  a thing, singular, scenery
  in the Language Room

  They were living on it.

create the wall chart aka chart
  a thing, singular, scenery, readable
  in the Language Room

  Six empty boxes under the heading SIX WORDS. Along the bottom somebody has written: THEY WILL TELL YOU ANYTHING IF YOU HAND THEM SOMETHING TO TASTE. WHY DID NOBODY BRING LUNCH.

create the Anteroom
  a room
  north to the Banquet Hall
  north is blocked while Hobart is wary and any held-course: hobart-bars
  north is blocked while Hobart is mollified and any held-course: hobart-waits-to-be-asked

  Double doors to the north, a row of coat hooks, and a yellow line on the floor. The Corridor is south.

create the double doors aka doors, hooks, coat hooks
  a thing, plural, scenery
  in the Anteroom

  Beyond them somebody is sitting very upright.

create the yellow line aka line
  a thing, singular, scenery
  in the Anteroom

  NOTHING UNTESTED PAST THIS POINT, it says. The paint is new.

create Hobart aka officer, officer hobart
  a person, proper, aboard, taster
  pronouns she
  in the Observation Lounge
  mood suspicious
  temperament duty over fear
  never breaks a promise
  protects Lund
  states, reversible: wary, mollified, satisfied
  interrupts Amber:
    phrase hobart-cuts-in

  Officer Hobart of station security is square, spotless and watchful. She has not trusted soup since the academy.

  phrase detail while Hobart is wary:
    She has the look of a person whose care goes unnoticed.

  phrase detail while Hobart is mollified:
    She is standing a little taller. She might be asked a favour now.

  phrase detail while Hobart is satisfied:
    There is a spoon in her top pocket.

  phrase thanked:
    "Hm," says Hobart, and the corners of her mouth very nearly lift. "Nobody notices. Eleven years on that door. Nobody notices."

  phrase stung:
    "Noted," says Hobart, and notes it.

  phrase hurried:
    "Safety," says Hobart, "is slow on purpose."

  after the player thanking
    change Hobart to mollified when Hobart is wary
  end after

  goal ask-about-the-soup, high
    active when Amber is telling
    act hobart-coughs
    say hobart-asks to the player
    move to the Anteroom
  end goal

create the Banquet Hall
  a room

  One long white table under one long white lamp, laid for eight. The doors are south{hall-waiting}{hall-admitted}{hall-apologised}.

  on the player saying_sorry
    phrase slate-sorry-has-a-taste
  end on

create the white table aka table, white lamp
  a thing, singular, scenery
  in the Banquet Hall

  Forks of every size. The visitors have no use for forks and are too polite to say so.

create Slate
  a person, proper, aboard, visitor
  pronouns they
  in the Banquet Hall
  mood calm
  honor before anyone
  states, reversible: composed, stiff, offended

  Slate is taller than Amber, grey as rain, and sits as if sitting were a treaty. Courses are to be served here.

  phrase detail while Slate is composed:
    The fronds lie smooth.

  phrase detail while Slate is stiff:
    The fronds stand up like a hedge. Something sour would say sorry.

  phrase detail while Slate is offended:
    Every frond is flat back and shaking. Something sour, handed over now, would say sorry. One more insult would be the last.

  phrase thanked:
    Slate inclines two fronds, exactly as far as is correct.

  phrase stung:
    The voice-box tastes your tone of voice and declines to translate it.

  phrase hurried:
    "Hurry," says the voice-box, giving the word back to you as if by one corner.

  phrase sorry-said:
    Slate waits, politely, for you to hand over the word itself. It is a sour one.

  influence hauteur, passive, room
    makes mood nervous
    phrase slate-hauteur on witnessed
  end influence

  on the player saying_sorry
    phrase slate-sorry-has-a-taste
  end on

  on the player attacking
    refuse not-that
  end on

create the Lift Lobby
  a room
  west to the Cargo Bay
  east to the Docking Ring

  A bare metal lobby where the carpet gives up. The Cargo Bay is west, the Docking Ring is east, and the stairs climb back to the Corridor.

create the lift
  a thing, singular, scenery
  in the Lift Lobby

  OUT OF ORDER, in the same hand as the menu card. PLEASE.

create the Cargo Bay
  a room

  Crates in nets, and a red emergency locker on the wall. The Lobby is east.

create the crates aka crate, nets, net
  a thing, plural, scenery
  in the Cargo Bay

  Folding chairs, for a peace that was going to be better attended.

create the emergency locker aka locker
  a container, singular, scenery, openable, starts closed
  in the Cargo Bay

  FOOD, FINAL, says the stencil.

create the ration biscuit aka biscuit, ration
  a thing, singular, edible with nutrition 1
  in the emergency locker

  A grey square with holes in it. It tastes of nothing whatever. It is the only thing aboard that does.

  on the player eating
    refuse biscuit-tried-once
  end on

  on the player giving
    refuse when Rust is not here: keep-hold-of-it
  end on

  after the player giving
    move the lume jar to the player
    phrase rust-trades
  end after

create the Docking Ring
  a room
  north to the Visitors' Lock

  A curved walkway with frost on the rail. The Visitors' Lock is north and the Lobby is west.

create the rail
  a thing, singular, scenery
  in the Docking Ring

  Cold enough to hold on to you.

create the Visitors' Lock
  a room
  north to the Scent Passage
  north is blocked while Lund is not signed: lock-is-shut

  A round chamber between two kinds of air. The inner hatch, north, has a slot for a boarding pass. The Docking Ring is south.

create the inner hatch aka hatch, slot
  a thing, singular, scenery
  in the Visitors' Lock

  A sign in the ambassador's tidy hand says NOBODY WITHOUT A PASS FROM ME. PLEASE.

## ---- the visitors' ship ----

create the Scent Passage
  a room
  west to the Listening Bowl
  up to the Spice Loft

  A soft, ribbed tunnel, lit from nowhere, where smells hang in bands like curtains. It opens west into a round room and climbs to a loft. The lock is south.

  on the player smelling
    phrase passage-smell when the salt cellar is cryptic
    phrase passage-smell-read when the salt cellar is understood
  end on

create the bands aka curtains, band, smells
  a thing, plural, scenery
  in the Scent Passage

  You walk through somebody's sentence, and apologise.

create the Listening Bowl
  a room

  The floor curves down to a shallow pool where scents settle and mix. This is where the visitors come to hear one another. The passage is east.

  on the player smelling
    phrase bowl-smell-unread when the crock of smoked butter is cryptic
    phrase bowl-smell when the crock of smoked butter is understood
  end on

create the pool
  a thing, singular, scenery
  in the Listening Bowl

  Something between a mist and a choir.

create the Spice Loft
  a room

  Hundreds of bundles hang from the ribs of the roof, every one of them saying something. In the middle of it a blue glow comes from a rack of jars. The passage is down.

  on the player smelling
    phrase loft-smell when the lume jar is cryptic
    phrase loft-smell-read when the lume jar is understood
  end on

create the bundles aka bundle, jars, ribs
  a thing, plural, scenery
  in the Spice Loft

  All of them are talking. None of them is listening.

create Rust
  a person, proper, aboard, visitor
  pronouns they
  in the Spice Loft
  mood resigned
  carries the lume jar

  Rust is small and red-brown and has wrapped most of their fronds in cloth, like somebody with a headache. They keep the spices. The glowing jar beside them must be the lume.

  phrase thanked:
    "Quietly," says Rust, "but yes."

  phrase stung:
    "Put it with the others," says Rust, waving at the noise.

  phrase hurried:
    "I would like," says Rust, "to do nothing. Slowly."

create the lume jar aka lume, spice
  a thing, singular, edible, flavour with pinch the speck of blue light and word shared
  servings 90

  A blue powder that gives its own light. Far too strong to eat raw, if you are a person.

  on the player eating
    phrase heart-stops
    move the player to the Infirmary
  end on

  on the player asking_for
    phrase rust-will-not-sell
  end on

  phrase slate-tastes:
    "Shared," says the voice-box, and Slate looks at you properly for the first time. "What is?"

  phrase rust-tastes:
    "I know what it says," says Rust. "I grew it."

## ---- the dishes ----

create the black broth aka broth
  a thing, singular, course

  Salt and bitter leaves, dark as a porthole. It says [em:we were afraid].

  after the player serving
    phrase broth-is-late when not waiting
    emit slate-insulted when not waiting
    phrase broth-lands when waiting
    move the black broth offstage when waiting
    change the story to admitted when waiting
  end after

create the sharp soup aka soup
  a thing, singular, course

  Salt and lemon, clear and bright. It says [em:we are sorry].

  after the player serving
    phrase soup-out-of-place when not admitted
    emit slate-insulted when not admitted
    phrase soup-lands when admitted
    move the sharp soup offstage when admitted
    change the story to apologised when admitted
  end after

create the smoked parcels aka parcels, parcel, dumplings
  a thing, plural, course

  Little folded parcels that glow a faint blue at the seams. They say [em:a home, shared].

  after the player serving
    phrase parcels-too-soon when not apologised
    emit slate-insulted when not apologised
    change the story to agreed when apologised
    win supper-shared when agreed
  end after

create the odd plate aka plate
  a thing, singular, course
  states, reversible: we-are-you, our-home, we-share, be-sorry, be-afraid, go-home, divide-you, afraid-to-say-sorry, pity-your-home, regret-sharing, haunted-home, all-afraid

  A dish you did not altogether mean to make.

  on the player examining
    select on the odd plate's state
      when we-are-you
        phrase odd-we-are-you
      when our-home
        phrase odd-our-home
      when we-share
        phrase odd-we-share
      when be-sorry
        phrase odd-be-sorry
      when be-afraid
        phrase odd-be-afraid
      when go-home
        phrase odd-go-home
      when divide-you
        phrase odd-divide-you
      when afraid-to-say-sorry
        phrase odd-afraid-to-say-sorry
      when pity-your-home
        phrase odd-pity-your-home
      when regret-sharing
        phrase odd-regret-sharing
      when haunted-home
        phrase odd-haunted-home
      when all-afraid
        phrase odd-all-afraid
    end select
  end on

  after the player serving
    phrase odd-puzzles when not odd-is-rude
    phrase odd-insults when odd-is-rude
    emit slate-insulted when odd-is-rude
  end after

define condition odd-is-rude: the odd plate is be-sorry or the odd plate is be-afraid or the odd plate is go-home or the odd plate is divide-you or the odd plate is pity-your-home or the odd plate is regret-sharing

## ---- the player ----

create the cook aka me, myself
  a person
  playable
  starts in the Galley
  carries the notebook
  carries the loaf

  You, in your third-best apron, with flour in one eyebrow.

create the notebook aka notes
  a thing, singular, readable, kept

  Your recipe notebook. The back page is headed WORDS.

  on the player reading
    phrase notebook-blank when no known-flavour
    phrase notebook-heading when any known-flavour
    each known-flavour
      phrase notebook-line with thing = the match with word = the match's word
    end each
  end on

## ---- talk ----

define topics for Amber
  about "salt", "salty", "salt cellar", "sea salt":
    change the salt cellar to understood
    phrase salt-lesson
  about "honey", "sweet", "sweetness", "honey jar":
    change the honey jar to understood
    phrase sweet-lesson
  about "lemon", "sour", "sourness", "lemons":
    change the lemon to understood
    phrase sour-lesson
  about "chicory", "bitter", "bitterness", "leaves", "bitter leaves":
    change the head of chicory to understood
    phrase bitter-lesson
  about "smoke", "smoked butter", "butter", "smoky":
    change the crock of smoked butter to understood
    phrase smoke-lesson
  about "lume", "spice", "lume jar":
    change the lume jar to understood
    phrase lume-lesson
  about "words", "flavours", "flavors", "language", "meanings":
    phrase amber-on-words
  about "first dinner", "dinner", "eleven years ago", "past", "order", "courses":
    phrase dinner-in-short when the-first-dinner is concluded
    phrase dinner-not-yet when the-first-dinner is not concluded
  about "slate":
    phrase amber-on-slate
  about "talks", "peace":
    phrase amber-on-talks
  about "ship", "rust":
    phrase amber-on-ship
  about "hobart":
    phrase amber-on-hobart
end topics

define greetings for Amber
  first time: phrase amber-hello
  on return: phrase amber-hello-again
end greetings

define conversation the-first-dinner for Amber
  about "first dinner", "dinner", "eleven years ago", "past"
  beat:
    change Amber to telling
    phrase dinner-one
  beat:
    phrase dinner-two
    then asks are-you-afraid
  beat:
    phrase dinner-three
  conclusion:
    phrase dinner-ends
end conversation

define exchange are-you-afraid for Amber
  answer "yes", "a little", "i am", "very":
    phrase afraid-yes
  answer "no", "not now", "not any more":
    phrase afraid-no
end exchange

define topics for Slate
  about "talks", "peace":
    phrase slate-on-talks
  about "first dinner", "dinner", "eleven years ago":
    phrase slate-on-dinner
  about "amber":
    phrase slate-on-amber
  about "sorry", "apology", "sour", "lemon":
    phrase slate-sorry-has-a-taste
end topics

define greetings for Slate
  first time: phrase slate-hello
end greetings

define topics for Lund
  about "ship", "boarding pass", "pass", "lock", "lume", "spice":
    phrase lund-cannot-sign when Lund is frantic
    phrase lund-signs when Lund is steady
    phrase lund-has-signed when Lund is signed
    move the boarding pass to the player when Lund is steady
    change Lund to signed when Lund is steady
  about "talks", "dinner", "peace":
    phrase lund-on-talks
  about "menu", "card", "menu card":
    phrase lund-on-menu when Lund is not frantic
    phrase lund-on-menu-frantic when Lund is frantic
  about "slate", "visitors", "amber":
    phrase lund-on-visitors when Lund is not frantic
    phrase lund-on-visitors-frantic when Lund is frantic
  about "hobart":
    phrase lund-on-hobart
end topics

define greetings for Lund
  first time: phrase lund-hello
end greetings

define manner for Lund
  when Lund is frantic:
    beat "He straightens a pen that was already straight."
    beat "He looks at the door as if it might be offended."
    beat "He starts a sentence, apologises to it, and starts another."
  when Lund is not frantic:
    beat "He takes a sip of tea."
    beat "He leaves the pen alone."
end manner

define topics for Hobart
  about "soup", "broth", "food", "dinner":
    phrase hobart-on-soup when Hobart is not satisfied
    phrase hobart-on-recipe when Hobart is satisfied
  about "talks", "peace":
    phrase hobart-on-talks
  about "door", "banquet hall", "rules", "job", "her job", "work":
    phrase hobart-on-door
  about "lund", "ambassador":
    phrase hobart-on-lund
end topics

define greetings for Hobart
  first time: phrase hobart-hello
end greetings

define topics for Rust
  about "lume", "spice", "trade", "lume jar":
    phrase rust-will-not-sell
  about "quiet", "noise", "silence", "headache", "nothing":
    phrase rust-on-quiet
  about "talks", "peace":
    phrase rust-on-talks
end topics

define greetings for Rust
  first time: phrase rust-hello
end greetings

define topics for Pim
  about "next", "help", "dinner", "advice", "what to do", "work":
    phrase pim-advice
  about "talks", "peace":
    phrase pim-on-talks
  about "lund", "ambassador":
    phrase pim-on-lund
  about "hobart":
    phrase pim-on-hobart
end topics

define greetings for Pim
  first time: phrase pim-hello
end greetings

## ---- what everybody says about the talks, stage by stage ----

define phrasebook before-the-first-course while waiting
  pim-on-talks:
    "Not started, Chef. They're sitting there. Nobody's said anything, because nobody's cooked anything."
  lund-on-talks:
    "They haven't begun," says Lund. "Which means they haven't gone wrong."
  hobart-on-talks:
    "Quiet," says Hobart. "Too quiet. Nothing's been through my door."
  amber-on-talks:
    "The table is waiting," says Amber. "It has been waiting for eleven years. It is a patient table."
  slate-on-talks:
    "Nobody has said a word," says Slate. "First say what was."
  rust-on-talks:
    "Is it today?" says Rust. "Nobody tells me. They only shout."
end phrasebook

define phrasebook after-the-first-course while admitted
  pim-on-talks:
    "One down, Chef! They ate it. The grey one [em:nodded]."
  lund-on-talks:
    "We have admitted to something," says Lund, "and nobody has left."
  hobart-on-talks:
    "First course is in," says Hobart. "No casualties."
  amber-on-talks:
    "You have said what was," says Amber. "Now say what is owed."
  slate-on-talks:
    "You were afraid," says Slate. "So were we. That is what was. Now, what is owed?"
  rust-on-talks:
    "I heard somebody say afraid," says Rust. "From two decks off. It was well said."
end phrasebook

define phrasebook after-the-second-course while apologised
  pim-on-talks:
    "Two down! One to go, Chef. Say something nice for afters."
  lund-on-talks:
    "I believe," says Lund, "that we have said sorry. As a species."
  hobart-on-talks:
    "Going well," says Hobart. "I don't like to say so."
  amber-on-talks:
    "What was, and what is owed," says Amber. "Only what may be is left."
  slate-on-talks:
    "It was well said," says Slate. "One thing is left to say. What may be?"
  rust-on-talks:
    "It is nearly quiet down there," says Rust, with longing.
end phrasebook

## ---- what comes of hurrying people: Lund has two answers, by his nerves ----

define phrasebook hurrying-a-frantic-man while Lund is here and Lund is frantic
  hurried, cycling:
    "Hurry? Hurry!" Lund picks up a pen, puts it down, and picks up the other pen. That has made it worse.
  or
    "I am hurrying," says Lund, from slightly further under the desk. That has made it worse again.
end phrasebook

define phrasebook hurrying-a-calm-man while Lund is here
  hurried:
    "No," says Lund, with wonder. "I don't believe I shall."
end phrasebook

define phrasebook hurrying-anybody
  hurried:
    Nothing goes any faster.
end phrasebook

## ---- the mood of a room, stage by stage ----

define phrase corridor-waiting while waiting
  and everybody who passes is walking on tiptoe
end phrase

define phrase hall-waiting while waiting
  and the silence has been ironed
end phrase

define phrase corridor-admitted while admitted
  and somebody nearby is almost humming
end phrase

define phrase hall-admitted while admitted
  and one empty bowl stands on the cloth
end phrase

define phrase corridor-apologised while apologised
  and a door stands open that is usually shut, with someone laughing inside
end phrase

define phrase hall-apologised while apologised
  and two empty bowls stand on the cloth, beside a chair that Slate has moved out for somebody
end phrase

## ---- Pim's advice: the first book that fits is the one he reads from ----

define phrasebook advice-feed-hobart while any held-course and Hobart is not satisfied
  pim-advice:
    "Officer Hobart won't let that past till she's cleared it. Don't order her about. Thank her for something, then ask her to taste it. Nobody ever thanks her."
end phrasebook

define phrasebook advice-serve while any held-course
  pim-advice:
    "Get it on the table, Chef! Up to the Banquet Hall and serve it, before it goes cold. If it says what you mean it to."
end phrasebook

define phrasebook advice-soothe while Slate is not composed
  pim-advice:
    "You've put the grey one's back up. Take them something sour. That's sorry, isn't it?"
end phrasebook

define phrasebook advice-broth while waiting and the salt cellar is understood and the head of chicory is understood
  pim-advice:
    "You know salt and you know bitter. That's [em:we] and [em:afraid]. Add them both to the pot and cook it. That's what was, isn't it?"
end phrasebook

define phrasebook advice-soup while admitted and the salt cellar is understood and the lemon is understood
  pim-advice:
    "What's owed is a sorry, Chef. Salt and lemon in the pot. [em:We], [em:sorry]."
end phrasebook

define phrasebook advice-parcels while apologised and the lume jar is understood and the crock of smoked butter is understood and the player has the lume jar
  pim-advice:
    "Smoke and lume, Chef. A home, shared. Go on. I've got shivers."
end phrasebook

define phrasebook advice-trade while apologised and Lund is signed
  pim-advice:
    "Lume, that's what you want now, and the only lume there is, is up in the loft of their ship. They've had every flavour there is, up there. I'd take them something with none."
end phrasebook

define phrasebook advice-lund while apologised and Lund is frantic
  pim-advice:
    "You'll be wanting something off the visitors' ship to finish, and only the ambassador can sign a pass. He's in bits. Camomile in the hot-water urn, that's what my nan did."
end phrasebook

define phrasebook advice-pass while apologised
  pim-advice:
    "The ambassador's himself again. Ask him about the ship, and he'll sign you a pass."
end phrasebook

define phrasebook advice-to-begin-with
  pim-advice:
    "You can't cook with a word you can't read, Chef. Collect what's in the stores and take it up to Amber in the Lounge. Hand it over, or just ask. And ask about the first dinner, eleven years back."
end phrasebook

## ---- words ----

define phrase pim-drops, cycling
  Pim drops a ladle. "Got it," he says, and drops the lid he was holding.
or
  Behind you a plate finds the floor. "That one was cracked," says Pim. "It is now."
or
  Pim whistles, salutes the stockpot, and puts his elbow in the flour.
end phrase

define phrases en-US
  hunger-peckish:
    Your stomach makes a small enquiry. There is a loaf in your apron pocket.
  hunger-hungry:
    You are properly hungry now, and starting to season things too much. You could eat some of that loaf.
  hunger-faint:
    The floor tilts politely. If you do not eat something soon you are going to fall down. Eat the loaf. Now.
  ate-bread:
    You tear off a heel of bread and eat it standing up, like every cook who ever lived. The world comes back to its proper size.
  word-not-known:
    You are not sending out a word you cannot read. Amber could tell you what it says.
  already-in-pot:
    That word is in the pot already. Saying it twice is shouting.
  pot-is-full:
    Two words make a sentence, and the pot has two. Cook it, or scrape it out.
  no-pot-here:
    The stockpot is in the Galley, and forty litres does not travel.
  pinch-goes-in:
    You add a little from {the thing} to the stockpot. The steam changes its mind about something.
  not-a-seasoning:
    That is not a flavour, and you have standards.
  pot-is-empty:
    There is nothing in the pot but hot stock, which says nothing at all.
  pot-wants-another:
    One word is not a sentence. The pot wants another flavour.
  pot-scraped:
    You scrape out the pot and start again with clean stock. Nobody saw.
  pot-look:
    It holds forty litres and your whole career. Two flavours, cooked, make a dish. A mistake can be scraped out.
  pot-look-empty:
    There is only plain stock in it.
  tastes-of-nothing-yet:
    A very little, on the tip of your tongue. You know exactly what it is. You have no idea what it says.
  tastes-of-a-word:
    A very little, on the tip of your tongue. {capitalize the thing} says [em:{verbatim:word}].
  not-tasty:
    You have tasted a great many things in your career, and will not be adding that.
  slate-tastes:
    Slate tastes it.
  rust-tastes:
    Rust tastes it, and winces.
  handed-back:
    It is looked at, front and back, and returned to you.
  course-is-served:
    It is a course, not a parcel. In the Banquet Hall you serve it. To Officer Hobart you would have to ask, nicely, if she would taste it.
  keep-hold-of-it:
    Better to hang on to that.
  cook-tastes-course:
    You take a spoonful from the edge. It says what it says.
  not-at-the-table:
    Dinner is served in the Banquet Hall, north of the Anteroom.
  not-a-course:
    That is not a dish.
  nobody-tastes:
    That would be a kindness wasted.
  thanked:
    A small nod.
  stung:
    That goes down badly.
  sorry-said:
    That is kind of you, and quite unnecessary.
  nothing-to-thank:
    It was only doing its job.
  nothing-to-insult:
    It does not care.
  not-that:
    There are things even the first dinner did not manage. You keep your hands to yourself.
  menu-text:
    TO BE SAID, SOMEHOW, WITH FOOD:{br}Let us share a home.{br}We are sorry.{br}We were afraid.{br}{br}Under this, smaller: I do not know what order these go in. The visitors care about the order. Please ask somebody. Please do not say I asked.
  cooked-broth:
    You add stock, leaves and salt, and wait for it to go black and quiet. A bowl of black broth. You taste it with your new ears. [em:We were afraid].
  cooked-soup:
    It comes up clear and sharp, and your eyes water. A bowl of sharp soup. [em:We are sorry].
  cooked-parcels:
    You fold the smoke and the lume into little parcels and steam them until the seams glow. [em:A home, shared]. Pim has stopped whistling.
  cooked-odd:
    You cook it, plate it, and only then taste what you have said.
  hobart-hears-the-pot:
    Overhead a pair of boots sets off at a run for the Anteroom. Officer Hobart always knows when a pot has been lifted.
  hobart-bars:
    Hobart puts one arm across the doors. "Nothing untested goes past me. For all I know that soup is an act of war."
  hobart-waits-to-be-asked:
    "Somebody ought to test that first," says Hobart, and looks at the ceiling. She has not moved her arm. She seems to be waiting to be asked.
  hobart-declines:
    "No, thank you," says Hobart, very correctly. "I don't eat on duty. Nobody considers what the duty is."
  hobart-tastes:
    "Test it?" Hobart takes out her own spoon. "Well. That is exactly my job." She tastes. She goes on tasting. A long time later she says, "Cleared. That one, and whatever else comes out of that kitchen," and lowers her arm.
  hobart-digs-in:
    "I do not," says Hobart, "take orders from the kitchen." Her boots actually squeak as they set.
  hobart-wants-seconds:
    Hobart has the spoon out before you have finished speaking. "For safety," she says, with her mouth full.
  hobart-cuts-in:
    "Sorry, Amber. Security," says Officer Hobart, and steps between you.
  hobart-coughs:
    Behind you Officer Hobart clears her throat, and puts away a small notebook.
  hobart-asks:
    "Cook. What is in the soup?" Hobart looks from you to Amber and back. "I'll be on the Banquet Hall door. Nothing goes past it that I haven't cleared." And off she marches.
  slate-stiffens:
    Slate's fronds rise like a hedge. The word for sorry is a sour one, and would be welcome.
  slate-takes-offence:
    Every frond goes flat. "Once more," says the voice-box, "and we go home." Something sour would still say sorry. Nothing else will.
  slate-settles:
    Slate's fronds lie down again, one by one. The insult is put away.
  slate-hauteur:
    You find that you are standing up straight. Slate has that effect.
  slate-sorry-has-a-taste:
    "The word for sorry is sour," says Slate. "You are making a noise instead. Bring me the word."
  lock-is-shut:
    The slot waits for a boarding pass, and the inner hatch does not so much as rattle. Only the ambassador can sign one.
  tea-is-for-lund:
    That is for the ambassador. He needs it more than anybody.
  tea-made:
    The flowers go in at the top, and the urn ticks, considers, and fills you a cup of camomile tea.
  lund-drinks:
    Lund drinks it all without stopping. His shoulders come down from around his ears. "Oh," he says, in a whole new voice. "Hello, Cook. How can I help?"
  lund-cannot-sign:
    "The ship? Their ship? A pass, you'd want a pass, I'd have to sign, and what if it's rude to sign, what if it's rude not to?" His hand is shaking too much to hold the pen.
  lund-signs:
    "You need something from their ship," says Lund. "Then you shall go and ask for it nicely." He signs a boarding pass, reads it over, and gives it to you.
  lund-has-signed:
    "You have your pass," says Lund. "Go well. Wipe your feet."
  biscuit-tried-once:
    You tried one once. You are still not sure that you did.
  rust-trades:
    Rust bites the ration biscuit, and stops. "It says," says the voice-box, and there is a long gap. "It says [em:nothing]." The wrapped fronds loosen, all at once. "It is so quiet." Without opening their eyes they push the lume jar into your hands. "Take it. Take it. Shh."
  rust-will-not-sell:
    "Lume is not for money," says Rust, "and I have tasted everything you could offer me. I have tasted everything. That is what is wrong with me."
  rust-on-quiet:
    "If there were one thing," says Rust, "one thing anywhere that said nothing at all, I would give a jar of lume to hold it in my mouth."
  heart-stops:
    You put a spoonful of raw lume in your mouth, and for an instant you share everything with everyone. Then your heart stops.{br}{br}When it starts again there is a ceiling, and an autodoc saying, in a bored voice, that lume is not to be eaten raw by persons. Your eyebrows are singed. You still have everything you were carrying.
  passage-smell:
    Bands of scent, one after another, like people murmuring in a queue.
  passage-smell-read:
    Bands of scent, one after another, like people murmuring in a queue. Most of the queue is salt. We, we, we.
  loft-smell-read:
    Everything, all of it at the top of its voice. Afraid, home, you, sorry, we. Only the blue jar is speaking softly: shared, shared.
  bowl-smell-unread:
    A hundred smells at once. One of them, smoky and warm, keeps coming round again. You wish you knew what it said.
  bowl-smell:
    A hundred smells at once. The smoky one keeps coming round again: home, home, home.
  loft-smell:
    Everything. It smells of everything, all of it at the top of its voice.
  broth-lands:
    Slate tastes the black broth. Nothing moves. Then the voice-box says, very low, "We were afraid. Yes. You were. And so, Cook, were we." The bowl comes back empty.
  broth-is-late:
    "This has been said," says Slate, and pushes the black broth back to you. "Do you think we did not hear?"
  soup-lands:
    Slate tastes the sharp soup. The fronds go forward, all together, like grass. "We are sorry," says the voice-box. "It has taken you eleven years to say it, and it was still hot." The bowl comes back empty.
  soup-out-of-place:
    "Sorry," says Slate, "comes after what was, and before what may be. Not here." The sharp soup is returned to you.
  parcels-too-soon:
    "You offer a home," says Slate, "before the rest is said? That is how one speaks to a stray animal." The parcels are returned to you.
  supper-shared:
    Slate opens one parcel, and blue light comes up on grey fronds. "A home," says the voice-box, and has to stop. "Shared."{br}{br}Then Slate moves the second chair out, and points to it, and to you.{br}{br}After that it is simply dinner. Amber comes down from the Lounge. Rust arrives wrapped to the eyes and sits next to the biscuits. Ambassador Lund says something about forks and nobody is offended, so he says something else. Pim drops a tray, and the visitors, taking it for applause, drop theirs. At the far end Officer Hobart has a pencil out. "For the file," she says. "How much butter, exactly?"
  visitors-leave:
    Slate stands up. It takes some time, and nobody can find anything to say in it, or to cook. The seed-shaped ship lets go of the station before the plates are cleared. Perhaps in another eleven years.
  odd-puzzles:
    Slate tastes it, courteously. "I follow the words," says the voice-box. "I do not follow why you said them." The plate comes back.
  odd-insults:
    Slate tastes it, and puts it down as one puts down a snake. The plate comes back.
  salt-lesson:
    Amber touches a grain of salt, then sweeps a slow circle that takes in Amber, you, the couches and the ship outside. "Many who are one," says the voice-box. "This is [em:we]."
  sweet-lesson:
    A frond dips in honey, reaches out, and rests very lightly on the end of your nose. "This is [em:you]," says the voice-box.
  sour-lesson:
    At the lemon Amber bows, all the way down, until the fronds brush the floor, and stays there. "This is [em:sorry]," says the voice-box, from below.
  bitter-lesson:
    Bitter makes every frond fold in at once, until Amber is a small tight bud with a voice-box. "This is [em:afraid]," it says, and unfolds.
  smoke-lesson:
    Smoke makes Amber turn to the window, and to the seed-shaped ship on its thread, and say nothing for a little while. "This is [em:home]," says the voice-box.
  lume-lesson:
    "Lume." Amber takes your hand and puts it in among the fronds, where it is warm. "This is [em:shared]. You have no word for it in your kitchen. It grows in the loft of our ship, and Rust keeps it."
  amber-on-words:
    "Six words are enough," says Amber. "Salt. Sweet. Sour. Bitter. Smoke. Lume. Ask me about one, or put it in my fronds. Two together make a sentence."
  amber-on-slate:
    "Slate's parent sat at the first table," says Amber. "Slate is easily hurt. But a sour word, handed over, mends it every time. Do not wait until it is broken."
  amber-on-ship:
    "It is a loud ship," says Amber. "Rust keeps the lume there, and has a headache. Your ambassador holds the pass."
  amber-on-hobart:
    "She guards," says Amber. "Nobody says thank you to a wall."
  amber-hello:
    A frond uncurls towards you and tastes the air. "Cook," says the voice-box, pleased. "Ask me what a flavour says. Or ask me about the first dinner."
  amber-hello-again:
    "Cook," says the voice-box, as warmly as before.
  dinner-one:
    "Eleven years ago," says Amber, "your people cooked for my people. Everything was honey and dark leaves, because somebody thought it was elegant." The fronds draw in. "Sweet and bitter. Course after course. [em:You are afraid. You are afraid.] We went home."
  dinner-two:
    "We were," says Amber. "That was what hurt. So I will ask what nobody asked then." Two fronds lift. "Are you afraid of us?"
  afraid-yes:
    "Good," says Amber. "Then it can be said. Salt and bitter. Begin there."
  afraid-no:
    "Good," says Amber. "But you were, once, all of you. Begin there."
  dinner-three:
    "Slate cares for the order of things," says Amber. "First what was. Then what is owed. Then what may be. Three courses. Any other order is an insult."
  dinner-ends:
    "That is all of it," says Amber. "It was only one dinner. It can be cooked again."
  dinner-in-short:
    "What was, then what is owed, then what may be," says Amber, as gently as the first time. "Afraid. Sorry. A home, shared."
  dinner-not-yet:
    "We were in the middle of that," says Amber. "Stay, and I will go on."
  slate-hello:
    "Cook," says Slate. "You may serve. One course, and then the next. The order matters."
  slate-on-dinner:
    "My parent was told [em:you are afraid], nine times, on good china," says Slate.
  slate-on-amber:
    "Amber forgives before the soup," says Slate. "I wait for the soup."
  lund-hello:
    "Cook! You haven't said anything to them? You haven't not said anything to them?"
  lund-on-menu:
    "Those are the three things we need to say," says Lund. "I don't know the order. Amber would, I think. Amber is very kind about being asked."
  lund-on-menu-frantic:
    "Don't show it to anybody! Show it to somebody! I don't know the order!"
  lund-on-visitors:
    "They mind being misunderstood," says Lund. "I find that I sympathise."
  lund-on-visitors-frantic:
    "I bowed at one, and it bowed, and I bowed, and we were there for forty minutes!"
  lund-on-hobart:
    "Officer Hobart," says Lund. "I should thank her. I always mean to thank her."
  hobart-hello:
    "Cook," says Hobart, and looks at your hands, and then your pockets.
  hobart-on-soup:
    "I don't say it's poisoned," says Hobart. "I say nobody has proved to me it isn't."
  hobart-on-recipe:
    "I'll need the recipe," says Hobart. "For the file."
  hobart-on-door:
    "Two rules," says Hobart. "Nothing untested goes past me, and I don't take orders from the kitchen. It's a careful job, and I do it carefully, and you're the first to ask."
  hobart-on-lund:
    "I look after him," says Hobart. "He thinks he looks after me."
  rust-hello:
    "Shh," says Rust. "Please. Everything in here is talking."
  pim-hello:
    "Morning, Chef! Big day! I've only broken four." He lowers his voice. "Ask me what's next if you get stuck."
  pim-on-lund:
    "The ambassador? In bits, Chef. He wants a cup of something."
  pim-on-hobart:
    "She's all right," says Pim. "She just never gets a thank-you."
  record-menu:
    Nine courses, honey and dark leaves in every one. In the margin, much later, in another hand: WHAT WERE WE SAYING?
  record-guests:
    A list of names, and beside the visitors' names a set of smudges that still smell. The largest of them is Slate's parent.
  record-ending:
    At the ninth course the guests stood up together and went home. Nobody understood why. There is a stain on the carpet.
  logbook-text:
    0600 DOOR SAFE.{br}0700 DOOR SAFE.{br}0800 DOOR SAFE. NOBODY SAID ANYTHING ABOUT IT.{br}0900 SAW COOK. COOK LOOKED LIKE SOUP. WILL NOT BE TOLD WHAT TO EAT.
  notebook-blank:
    WORDS, says the heading. Under it there is a gravy stain.
  notebook-heading:
    WORDS, says the heading. So far:
  notebook-line:
    {the thing}: {verbatim:word}

define phrases en-US
  odd-we-are-you:
    The dish says [em:we are you]. A bold claim, before the fish.
  odd-our-home:
    The dish says [em:this is our home]. True, and nobody asked.
  odd-we-share:
    The dish says [em:we share]. Share what? It stops there, like a man on a landing.
  odd-be-sorry:
    The dish says [em:you are sorry]. That is not an apology. That is an order for one.
  odd-be-afraid:
    The dish says [em:you are afraid]. That was the first dinner, nine times over. If there is one thing not to serve, it is this.
  odd-go-home:
    The dish says [em:you, home]. Or, as it would sound at table: go home.
  odd-divide-you:
    The dish says [em:you, shared]. Shared out, presumably. With a carving knife.
  odd-afraid-to-say-sorry:
    The dish says [em:afraid, sorry]. Nervous, and about nothing in particular.
  odd-pity-your-home:
    The dish says [em:sorry about your home]. They are proud of that ship.
  odd-regret-sharing:
    The dish says [em:sorry we shared]. Which takes back the only nice thing anybody has said.
  odd-haunted-home:
    The dish says [em:a frightened home]. It sounds like a ghost story.
  odd-all-afraid:
    The dish says [em:fear, shared]. Accurate, probably. Not helpful.

override message hunger-starved
  You sit down for one minute on the edge of the nearest solid thing, to let the stars go by. That is all anybody remembers of the cook. They find you face down in your own stockpot, alive, seasoned, and in no state to serve. The talks are put off for ever.
end override

before the game starts
  change the player to the cook
end before
