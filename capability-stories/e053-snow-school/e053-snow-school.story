story
  title: The One-Room School
  id: e053-snow-school
  story-version: 0.1.0
  ifid: 7C1E5A34-6B0D-4F0A-9E53-51D2C0A8E053
  states: hard, blinding, howling
  use hunger, announce all
    grows 1 each turn
    peckish at 40 says hunger-first
  use action-sounds
  on every turn
    raise Lydia's fasting by 1
    phrase hunger-second when Lydia's fasting is 70
    phrase hunger-third when Lydia's fasting is 95
  on every turn while the lamp is lit
    lower the lamp's oil by 1
    phrase lamp-low when the lamp's oil is 12 and the lamp is here
    change the lamp to unlit when the lamp's oil is less than 1
    phrase lamp-dies when the lamp's oil is less than 1 and the lamp is here
  on every turn while not fire-will-last
    lower the stove's heat by 1
    phrase fire-sinks when the stove's heat is 60
    phrase fire-embers when the stove's heat is 20
    lose desks-burned when the stove's heat is less than 1
  on every turn while Little Benuel is bolting
    move Little Benuel to a random adjacent room
  on every turn while Little Benuel is bolting
    phrase boots-little-room when Little Benuel is in the Little Room and the player is in the Schoolroom
    phrase boots-cloakroom when Little Benuel is in the Cloakroom and the player is in the Schoolroom
    phrase boots-loft when Little Benuel is in the Bell Loft and the player is in the Schoolroom
    phrase boots-cellar when Little Benuel is in the Cellar and the player is in the Schoolroom
    phrase boots-back when Little Benuel is in the Schoolroom and the player is in the Schoolroom and not shut-in
    phrase benuel-at-the-door when Little Benuel is in the Schoolroom and the player is in the Schoolroom and shut-in
  when flight expires
    change Little Benuel to watchful when Little Benuel is in the Schoolroom and Walter Pruitt is not stranded
    change Little Benuel to lost when Little Benuel is bolting
    change the front door to open when Walter Pruitt is stranded
    move Little Benuel to the Deep Snow when Walter Pruitt is stranded
    phrase benuel-gone when Walter Pruitt is stranded and the player is in the Schoolhouse
  when homing expires
    phrase two-come-in when Walter Pruitt is stranded and the player is in the Schoolhouse
    phrase door-far-off when Walter Pruitt is stranded and the player is not in the Schoolhouse
    change the front door to closed
    phrase benuel-comes-in when Walter Pruitt is not stranded and the player is in the Schoolhouse
    change the lamp to unlit when Walter Pruitt is stranded
    move the matches to the Schoolroom when Walter Pruitt is stranded
    move Walter Pruitt to the Schoolroom when Walter Pruitt is stranded
    change Walter Pruitt to indoors when Walter Pruitt is stranded
    move Little Benuel to the Schoolroom
    change Little Benuel to watchful
  on every turn while Little Benuel is watchful and Little Benuel is here and Walter Pruitt is not stranded and one chance in 25
    phrase shutter-again
    change Little Benuel to bolting
    change the roll book to doubtful
    restart flight
  on every turn while blinding and out-in-it and one chance in 4
    phrase snow-thickens
  on every turn while howling and out-in-it and one chance in 4
    phrase wind-takes-breath
  on every turn while one chance in 5
    the small ones open the toy chest
  on every turn while one chance in 5
    the small ones close the toy chest
  authors:
    The Elegance Corpus
  description: Twenty scholars, one stove, and a night of snow.
  prologue:
    Lancaster County, Pennsylvania, a January afternoon early in the nineteen-sixties.

    At noon the sky was only gray. By two the snow was coming sideways, and at half past three, when the buggies should be standing in the lane, there is no lane. No father can bring a horse through this. So nobody is going home tonight. You are Lydia Beiler, you are eighteen years old, and you have twenty scholars, one stove, one lamp, and until morning to look after them.

## Who belongs under this roof, and who is out of it.

define trait scholar

define condition strayed: it is a scholar and it is not in the Schoolroom and it is not in the Little Room

## Warming, and what the warm stone does to a lock.

define timer heating for the soapstone
  warming

define timer cooling for the soapstone
  steaming
  smoking
  scorching
  toasting
  comfortable
  mild
  lukewarm

define action warming
  grammar
    warm or thaw or melt the target with the tool
    hold the tool to or against the target
    warm or thaw or melt the target
  the target must be reachable
  the tool must be held
  default responses
    no answer:
      phrase no-need-to-warm

  on the player warming while the tool is not a hearthstone
    refuse warm-with-what

  on the player warming while not the player has the soapstone
    refuse warm-with-what

define trait ice-bound
  on the player warming while the coal door is thawed
    refuse lock-already-warm

  on the player warming while the soapstone is not hot
    refuse stone-not-hot

  on the player warming while the soapstone is hot
    change it to thawed
    phrase lock-melts

define trait splashy
  on the player pouring while the target is not a ice-bound
    refuse pour-what

  on the player pouring while the target is a ice-bound
    phrase water-freezes

define action filling
  grammar
    fill the target
    fill the target from [the] coal
  the target must be reachable
  default responses
    no answer:
      phrase cannot-fill

define trait coal-bucket
  on the player filling while it is full
    refuse already-full

  on the player filling while the player is not in the Coal Store
    refuse no-coal-here

  on the player filling while faint-with-hunger
    refuse arms-shake

  on the player filling while not faint-with-hunger
    change it to full
    phrase scuttle-filled

define condition faint-with-hunger: Lydia's fasting is at least 95

define action toasting
  grammar
    put or set or lay or rest the target on [the] stove
    heat the target
    heat or warm the target on [the] stove
  the target must be reachable
  default responses
    no answer:
      phrase not-for-the-stove

define trait hearthstone
  on the player toasting
    move it to the stove top
    phrase stone-to-warm

define condition out-in-it: the player is in the Outdoors or the player is in the Fence Line

define condition shut-in: the inside door is closed and the plank door is closed

define condition fire-will-last: the stove is coaled and the armful of firewood is in the stove

define condition fire-too-small: not fire-will-last

define condition light-will-last: the lamp is on the window sill and the lamp is lit and the lamp is brimming

define condition light-too-weak: not light-will-last

## Counting heads.

define action counting
  grammar
    count
    count [the] scholars or children or heads
    count everybody or everyone
    call or take [the] roll

  on the player counting while the player is not in the Schoolroom
    refuse count-inside

  on the player counting while the lamp is not lit
    refuse count-dark

  on the player counting while the lamp is lit
    phrase count-short when any strayed
    phrase count-esther-out when Esther is in the Cloakroom
    phrase count-twenty when no strayed
    change the roll book to settled when no strayed

## Dressing somebody else.

define action dressing
  grammar
    dress or bundle or button the target
  the target must be reachable
  default responses
    no answer:
      phrase dress-what

define trait shivering
  on the player dressing while it is warm
    refuse katie-is-warm

  on the player dressing while it is not warm
    refuse katie-arms-tight

## Feeding the fire.

define action stoking
  grammar
    stoke or feed or fuel the target
    put [some] coal in or on the target
  the target must be reachable
  default responses
    no answer:
      phrase stoke-what

define trait coal-burner
  on the player stoking while it is coaled
    refuse coaled-already

  on the player stoking while not the player has the coal scuttle
    refuse need-coal

  on the player stoking while the coal scuttle is not full
    refuse need-coal

  on the player stoking while the coal scuttle is full
    change it to coaled
    phrase coal-in

## The ice on the bell.

define action chipping
  grammar
    chip or knock or crack the target
    chip or knock or crack the target with the tool
    knock or chip [the] ice off the target
    knock or chip [the] ice off the target with the tool
  the tool must be held
  the target must be reachable
  default responses
    no answer:
      phrase chip-what

define trait iced-over
  on the player chipping while it is free
    refuse ice-gone

  on the player chipping while not the player has the poker
    refuse need-poker

  on the player chipping while the player has the poker
    change it to free
    phrase ice-falls

define action ringing
  grammar
    ring the target
    ring
  default responses
    nothing named:
      phrase ring-what
    no answer:
      phrase ring-what
  the target must be reachable

define trait bell-pull
  on the player ringing
    phrase bell-thuds when the bell is iced
    phrase bell-rings when the bell is free
    phrase bell-shut-in when the bell is free and the front door is closed
    play sound school-bell when the bell is free

## Calling to somebody you cannot see.

define action calling
  grammar
    call the helper
    call to or on or for the helper
    call the helper for [the] matches
    call to the helper for [the] matches
  the helper must be remembered
  default responses
    no answer:
      phrase nobody-answers

define trait barn-eyed
  on the player calling while the lamp is lit
    refuse amos-shrugs

  on the player calling while the player has the matches and the player has the lamp
    refuse amos-done

  on the player calling while not it can see the matches
    refuse rebecca-blind

  on the player calling while it can see the matches
    move the matches to the player
    move the lamp to the player
    phrase amos-fetches

define trait lamp-eyed
  on the player calling while the lamp is lit
    refuse she-looks-up

  on the player calling while the lamp is not lit
    refuse rebecca-blind

## Pouring.

define action pouring
  grammar
    pour the liquid on or over the target
  the liquid must be held
  the target must be reachable
  default responses
    no answer:
      phrase pour-what

define trait lamp-font
  on the player filling while it is brimming
    refuse already-full

  on the player filling while not the player has the oil can
    refuse need-oil

  on the player filling while the player has the oil can
    change it to brimming
    phrase lamp-filled

## Who will take what from your hands.

define trait teachers-own
  on the player giving
    refuse hands-it-back

define action singing
  grammar
    sing
    sing [a] [the] hymn
  phrase sing-together

## Settling down for the night.

define action watching
  grammar
    keep [the] watch
    keep watch until or till morning
    wait until or till or for morning
    settle for [the] night

  on the player watching while the player is not in the Schoolroom
    refuse watch-inside

  on the player watching while light-too-weak
    refuse watch-light

  on the player watching while fire-too-small
    refuse watch-fire

  on the player watching while Little Benuel is not comforted
    refuse watch-benuel

  on the player watching while the roll book is doubtful
    refuse watch-count

  on the player watching while the roll book is not doubtful
    win morning-come

override message going-too-dark
  You stop on the sill. It is pitch dark in there, and the floor is covered with children.

## Nobody in this school raises a hand to anybody.

remove from action attacking
  attack the target
  kill the target
  fight the target
  slay the target
  murder the target
  hit the target
  strike the target
  break the target
  smash the target
  destroy the target
  attack the target with or using the weapon
  kill the target with or using the weapon
  hit the target with or using the weapon
  strike the target with or using the weapon

define sound benuel-crying
  heard: He is crying without making any more noise than he can help.
  heard from afar: Somebody small is crying in the next room, and trying not to be heard.

define sequence the storm
  at turn 30
    change the story to blinding
    phrase storm-worse
  50 turns later
    change the story to howling
    phrase storm-worst

define sound hymn-singing
  heard: The small ones are singing the slow hymn they know from church, one line at a time, all on one breath.
  heard from afar: From the Little Room come the small ones' voices, singing the slow church hymn one long line at a time.

define sound school-bell
  heard: The bell speaks over your head, one great round note after another.
  heard from afar: Thin and high, the school bell is ringing.

create the Schoolhouse
  a region

create the Schoolroom aka school, classroom
  a room, dark while the lamp is not lit
  in the Schoolhouse
  north to the Little Room through the plank door, audible
  south to the Cloakroom through the inside door, audible
  north is blocked while the plank door is closed: plank-door-shut
  south is blocked while the inside door is closed: inside-door-shut

  Four rows of benches face the blackboard, and the stove stands in the middle of the floor with every bench pulled round it. The one window looks south toward the lane. The Little Room is north, and the cloakroom south.

create the Little Room
  a room
  in the Schoolhouse
  south is blocked while the plank door is closed: plank-door-shut

  A lean-to with a braided rug and a low shelf of slates, where the smallest scholars have their lessons and their naps. A gray square of roof glass lets in what light there is. The schoolroom is south.

create the Cloakroom
  a room
  in the Schoolhouse
  up to the Bell Loft
  down to the Cellar
  south to the Porch through the front door
  north is blocked while the inside door is closed: inside-door-shut
  south is blocked while the front door is closed: front-door-shut

  Black hats, bonnets and shawls hang on two rows of pegs, large above and small below. The bell rope comes down through a hole in the ceiling beside a ladder. The schoolroom is north, the cellar stair goes down, and the front door is south.

create a bell aka clapper, ice
  a thing, singular, scenery, iced-over
  in the Bell Loft
  states: iced, free

  A bronze bell as big as a milk bucket.

  phrase detail while the bell is iced:
    Ice has run down inside it and closed on the clapper like a fist.

create the Bell Loft aka loft
  a room
  in the Schoolhouse

  You cannot stand upright here. Slatted openings on four sides let the wind through, and the snow with it. The bell hangs in the middle at the height of your shoulders. The ladder goes down.

create the Cellar
  a room
  in the Schoolhouse

  Stone walls, an earth floor, and shelves of jars the mothers put up in September. It is cold, but the wind does not get in. The stair goes up.

create a plank door
  a door, singular, openable, starts open

  Pine planks and a thumb latch.

create an inside door
  a door, singular, openable, starts open

  A paneled door between the schoolroom and the cloakroom.

create a front door
  a door, singular, openable, starts closed

  A heavy door with a drift already leaning on the other side of it.

create some benches aka blackboard, rows
  a thing, plural of bench, scenery
  in the Schoolroom

  The fathers built them two summers ago, and planed every edge so nobody would catch a sleeve. The long division from this morning is still on the board.

create some slates aka shelf, rug
  a thing, plural, scenery
  in the Little Room

  A cat drawn in chalk, and under it in large letters, KATZ, and under that, more carefully, CAT.

create some pegs aka peg, hats, bonnets, shawls
  a thing, plural, scenery
  in the Cloakroom

  A name is burned into the wood under each one.

create some jars aka shelves
  a thing, plural, scenery
  in the Cellar

  Peaches, beans, chow-chow. You have no way to thaw them, for they have frozen to the shelf.

create a window sill aka window, sill
  a supporter, singular, scenery
  in the Schoolroom
  holds 1

  A deep sill, and beyond the glass nothing but white. On a clear night a lamp set here can be seen from the Stoltzfus farm, a mile off.

create a teachers desk aka teacher's desk
  a supporter, singular, scenery
  in the Schoolroom

  Your own desk, on a low step.

create a roll book aka roll, book
  a thing, singular, readable with text "Twenty names in your best hand. The last five are Amos Fisher, Rebecca Lapp, Esther King, Katie Zook, Benuel Esh.", teachers-own
  on the teachers desk
  states, reversible: doubtful, settled

  A gray ledger with twenty names in it. It is for counting the scholars.

create a lamp aka oil lamp, kerosene lamp
  a thing, singular, light-source with the matches, starts lit, lamp-font, teachers-own
  on the teachers desk
  counter oil starts 110
  states: short, brimming

  on the player lighting while the lamp's oil is less than 1
    refuse lamp-is-dry

  after the player filling
    set the lamp's oil to 600

  A plain kerosene lamp with a glass chimney.

  phrase detail while the lamp's oil is less than 25:
    There is barely a finger of oil in it.

create some matches aka matchbox, box of matches
  a thing, plural of match, teachers-own
  on the teachers desk

  A box of kitchen matches.

  on the player taking while the lamp is lit
    refuse matches-stay

create a stove
  a container, singular, scenery, coal-burner
  in the Schoolroom
  states: low, coaled
  counter heat starts 150

  after the player stoking
    change the coal scuttle to empty
    raise the stove's heat by 80
    phrase shutter-bangs when Walter Pruitt is stranded
    phrase kitten-bolts when Little Benuel is comforted and Walter Pruitt is stranded
    move the kitten to the Cloakroom when Little Benuel is comforted and Walter Pruitt is stranded
    change the roll book to doubtful
    start flight when Walter Pruitt is stranded
    change Little Benuel to bolting when Walter Pruitt is stranded

  A pot-bellied stove with a flat iron top and a door in its belly.

create a stove top aka top of the stove, stovetop
  a supporter, singular of tops of the stove, scenery
  in the Schoolroom

  A flat iron plate, just wide enough for a pot and one thing more.

create a soapstone aka stone, foot warmer
  a thing, singular, hearthstone, teachers-own
  in the Schoolroom

  states, reversible: cold, hot

  after the player taking while the soapstone is hot
    restart cooling
    phrase stone-in-hand

  on every turn while the soapstone is on the stove top and the soapstone is cold
    start heating

  when heating expires
    change the soapstone to hot when the soapstone is on the stove top
    reset heating

  when cooling expires
    change the soapstone to cold when the soapstone is not on the stove top
    phrase stone-cold when the player has the soapstone

  A slab of gray soapstone with a wire handle. On a sleigh ride it goes under the lap robe to keep your feet warm.

create a poker
  a thing, singular, teachers-own
  in the Schoolroom

  An iron rod with a hook at the end.

create a coal scuttle aka scuttle, bucket
  a thing, singular, coal-bucket, teachers-own
  in the Schoolroom
  states, reversible: empty, full

  A black iron bucket for coal.

  phrase detail while the coal scuttle is empty:
    There is a little black dust in the bottom of it.

  phrase detail while the coal scuttle is full:
    It is full to the brim, and it drags at your arm.

create a small coat aka coat
  a thing, singular, wearable
  in the Cloakroom

  on the player giving the small coat to Katie
    refuse katie-arms-tight

  after the player giving the small coat to Esther while not Katie wears the small coat
    make Katie wear the small coat
    change Katie to warm
    phrase esther-dresses-katie

  after the player giving while not Katie wears the small coat
    move the small coat to the player
    phrase hands-it-back

  A very small black coat, fastened with hooks and eyes.

create a wash line aka clothesline, rope, line
  a thing, singular, teachers-own
  in the Cellar
  states: coiled, strung

  on the player tying while the player is not in the Broken Rail
    refuse nothing-to-cross

  after the player tying the wash line to the broken post
    change the wash line to strung
    phrase line-strung

  Sixty feet of good cotton line, coiled over a nail.

create a bell rope aka bellpull, bell
  a thing, singular, scenery, bell-pull
  in the Cloakroom

  on the player pulling
    phrase bell-thuds when the bell is iced
    phrase bell-rings when the bell is free
    phrase bell-shut-in when the bell is free and the front door is closed
    play sound school-bell when the bell is free

  A rope with a knot in the end, worn dark by hands.

create Esther
  a person, scholar, loyal, lamp-eyed
  pronouns she
  in the Schoolroom
  mood calm
  never abandons
  never lies

  goal supper, high
    active when the stove is coaled
    move to the Cloakroom
    acquire the soup pot
    move to the Schoolroom
    put the soup pot on the stove top
    act esther-stirs
    wait for the soup pot is steaming
    act esther-ladles
    move to the Little Room
    act esther-feeds-small-ones
    move to the Schoolroom

  Esther King is fourteen, the eldest scholar, and this is her last winter in school. She has already tied on an apron.

define greetings for Esther
  first time:
    phrase esther-greets
  on return:
    phrase esther-greets

define topics for Esther
  about "going out", "woodshed", "wood", "storm", "help":
    phrase esther-wont-go when any strayed
    phrase esther-would-go when not any strayed
  about "small ones", "all is well", "telling the small ones":
    phrase esther-wont-say when any strayed
    phrase esther-says when not any strayed
  about "katie", "coat", "small coat":
    phrase esther-on-katie
  about "benuel":
    phrase esther-on-benuel
  about "soup", "supper":
    phrase esther-on-soup

create Rebecca
  a person, scholar, lamp-eyed
  pronouns she
  in the Schoolroom
  mood calm
  feels likes the player
  knows the-big-snow, told, certain

  default responses
    no answer:
      phrase rebecca-waits

  Rebecca Lapp, twelve, with her chin on her knees and her eyes on the window.

define conversation the-snow-of-ninety-nine for Rebecca, passive
  about "big snow", "grandmother", "her grandmother", "snow", "blizzard", "1899", "story"
  beat:
    phrase rebecca-wash-line
  beat:
    phrase rebecca-window
  beat:
    phrase rebecca-bell
  on parting:
    phrase rebecca-breaks-off
  on resuming:
    phrase rebecca-takes-up
  conclusion:
    change feeling toward the player to devoted to
    phrase rebecca-ends

define greetings for Rebecca
  first time:
    phrase rebecca-greets
  on return:
    phrase rebecca-greets

define topics for Rebecca
  about "benuel", "kitten", "hamper", "dinner hamper":
    phrase rebecca-tells when Rebecca feels devoted to the player
    phrase rebecca-holds-back when not Rebecca feels devoted to the player

create Amos
  a person, scholar, night-vision, barn-eyed
  pronouns he
  in the Schoolroom
  mood calm

  Amos Fisher is thirteen and seldom says a word he can do without. He is up at four every morning to milk, in a barn where nobody troubles to light a lantern.

define greetings for Amos
  first time:
    phrase amos-greets
  on return:
    phrase amos-greets

define topics for Amos
  about the matches:
    phrase amos-shrugs
  about "milking", "dark", "cows", "barn":
    phrase amos-on-dark

create Katie
  a person, scholar, shivering
  pronouns she
  in the Schoolroom
  mood nervous
  states: cold, warm
  carries the store key

  goal open-the-fist, high
    active when Katie is warm
    say katie-opens to the player
    give the store key to the player

  Katie Zook is five. Her nose is red.

  phrase detail while Katie is cold:
    One hand is shut tight. She is shivering in a thin shawl, and will not come closer to the stove for fear of the big boys.

  phrase detail while Katie is warm:
    Buttonless and black from chin to boots, she looks like a very small bishop.

define greetings for Katie
  first time:
    phrase katie-greets
  on return:
    phrase katie-greets

define topics for Katie
  about the store key:
    phrase katie-shakes-head when Katie is cold
    phrase katie-gave when Katie is warm
  about "hand", "fist", "her hand", "her fist":
    phrase katie-shakes-head when Katie is cold
    phrase katie-gave when Katie is warm

create Little Benuel aka benuel, boy
  a person, scholar, acute-hearing
  pronouns he
  in the Schoolroom
  mood nervous
  states, reversible: watchful, bolting, lost, homeward, comforted

  after hearing the school-bell
    restart homing when Little Benuel is lost
    change Little Benuel to homeward when Little Benuel is lost

  on every turn while Little Benuel is lost and Little Benuel is in the Little Room
    play sound benuel-crying

  on the player kissing
    phrase benuel-hugged

  Benuel Esh is six, and small for it.

  phrase detail while Little Benuel is watchful:
    Every time the wind hits the wall he looks at the nearest door.

  phrase detail while Little Benuel is comforted:
    He has the kitten inside his jacket, and only its ears show.

define initiative for Little Benuel
  on silence, when Little Benuel is watchful:
    phrase benuel-asks
  on silence, when Little Benuel is comforted:
    phrase benuel-purrs

define timer flight
  first-door
  second-door
  third-door

define timer homing
  hearing-it
  running-home

define greetings for Little Benuel
  first time:
    phrase benuel-greets
  on return:
    phrase benuel-greets

define topics for Little Benuel
  about "storm", "wind":
    phrase benuel-on-storm
  about "bell":
    phrase benuel-on-bell
  about "kitten":
    phrase benuel-on-kitten

create Walter Pruitt aka stranger, salesman, man, mr pruitt
  a person, remorseful
  pronouns he
  in the Deep Snow
  mood nervous
  knows the-oil, witnessed, certain
  burdened by the-oil
  states: stranded, indoors, fed, confessed
  counter weight
  carries the trunk key
  carries the radio

  goal own-up, high
    active when Walter Pruitt is fed
    wait for Walter Pruitt's weight is at least 3
    say pruitt-owns-up to the player
    give the trunk key to the player
    act pruitt-lighter

  on every turn while Walter Pruitt is fed
    raise Walter Pruitt's weight by 1

  A heavy man of fifty in a city overcoat, with snow in his ears. He holds his hat in front of him in both hands.

define greetings for Walter Pruitt
  first time:
    phrase pruitt-hello
    Walter Pruitt asks the-weather-report
  on return:
    phrase pruitt-nods

define exchange the-weather-report for Walter Pruitt, assertive
  answer "no":
    phrase pruitt-puts-away
  answer "yes":
    phrase pruitt-looks-at-children
  answer "porch", "outside", "on the porch", "out on the porch":
    phrase pruitt-listens

define topics for Walter Pruitt
  about "oil", "oil can", "kerosene":
    phrase pruitt-evades when Walter Pruitt is not confessed
    phrase pruitt-after when Walter Pruitt is confessed
  about "car", "ditch":
    phrase pruitt-on-car
  about "brushes", "brush":
    phrase pruitt-on-brushes
  about "radio", "weather":
    phrase pruitt-on-radio
  about "benuel", "boy", "bell":
    phrase pruitt-on-bell

create the older scholars aka scholars, children, others
  a person, plural of older scholar, scholar
  in the Schoolroom

  Nine of them, from eight years old to thirteen, packed round the stove in their stocking feet.

create the small ones aka little ones, small scholars
  a person, plural of small one, scholar
  in the Little Room

  on every turn while one chance in 16
    play sound hymn-singing

  Six of them on the rug, rolled in shawls like loaves in a cloth.

create a toy chest
  a container, singular, scenery, openable, starts closed
  in the Little Room

  A box of blocks and spools.

create a soup pot aka pot
  a thing, singular
  in the Cloakroom
  states: cold, steaming

  on every turn while the soup pot is on the stove top and the soup pot is cold
    start simmering

  when simmering expires
    change the soup pot to steaming
    move the bowl of soup to the teachers desk

  Bean soup, sent by Esther's mother for tomorrow's dinner.

define timer simmering for the soup pot
  catching
  ticking
  bubbling

create a bowl of soup aka bowl, soup
  a thing, singular of bowls of soup, edible
  servings 20

  after the player eating
    set Lydia's fasting to 0
    phrase soup-eaten

  after the player giving the bowl of soup to Walter Pruitt while Walter Pruitt is not fed
    change Walter Pruitt to fed
    phrase pruitt-eats

  after the player giving while Walter Pruitt is not fed
    move the bowl of soup to the teachers desk
    phrase hands-it-back

  Bean soup with a piece of ham in it, too hot to hold for long.

create a dinner hamper aka hamper, basket, lid
  a container, singular, openable, starts closed
  in the Cloakroom

  A split-oak hamper with a flat lid, for the dinners of the children who come from far off.

create a ginger cake aka cake, gingerbread
  a thing, singular, edible, smelly
  in the dinner hamper
  servings 3

  after the player eating
    set Lydia's fasting to 0
    phrase cake-eaten

  after the player giving the ginger cake to Walter Pruitt
    change Walter Pruitt to fed when Walter Pruitt is indoors
    phrase pruitt-eats

  Dark, sticky and heavy as a brick.

create a kitten aka cat
  a thing, singular, loud
  in the dinner hamper

  after the player giving the kitten to Little Benuel while not Little Benuel is comforted
    change Little Benuel to comforted
    move Little Benuel to the Schoolroom
    phrase benuel-comforted

  after the player giving while not Little Benuel is comforted
    move the kitten to the player
    phrase hands-it-back

  A gray barn kitten with cake crumbs on its whiskers.

create a trunk key
  a thing, singular, teachers-own

  A flat steel key on a tag that says HALLORAN BRUSH CO.

create a radio aka little radio, transistor radio
  a thing, singular of radios

  A plastic radio no bigger than a hymnbook.

create a store key aka coal key, key
  a thing, singular, teachers-own

  A short iron key on a loop of red yarn.

create Lydia aka teacher
  a person
  playable
  pronouns she
  starts in the Schoolroom

  counter fasting

  You are Lydia Beiler, in a plain blue dress and a black apron, and you are not going to look frightened in front of twenty scholars.

## Out of doors.

create the Outdoors
  a region

create the Porch
  a room
  in the Outdoors
  south to the School Yard
  north is blocked while the front door is closed: front-door-shut
  east to the Deep Snow, one-way
  east is blocked: off-the-porch

  Two steps and a boot scraper, with a roof that keeps off nothing. The door to the cloakroom is north. South of the steps there is a yard, or there was this morning.

create the Deep Snow
  a room
  in the Outdoors

  White, in every direction, and no way to tell one from another.

create the School Yard aka yard
  a room
  in the Outdoors
  east to the Coal Store through the coal door
  west to the Pump
  northeast to the Yard Corner
  south to the Lane
  southwest to the Ball Field
  southeast to the Open Field, one-way
  northwest to the Open Field, one-way

  You know this yard by heart, and tonight you cannot see across it. The porch is north. The coal store is a low brick shape to the east. The pump is west, the ball field southwest, the lane south, and the corner of the pasture fence northeast.

create a coal door aka lock, coal store door
  a door, singular, openable, lockable with the store key, starts locked, ice-bound
  opens when unlocked
  states: frozen, thawed

  Tarred boards in a brick wall, bowed outward a little in the middle.

  phrase detail while the coal door is frozen:
    The lock is a white lump of ice.

  on the player unlocking while not the player has the store key
    refuse no-key

  on the player unlocking while the coal door is not thawed
    refuse lock-frozen

  after the player unlocking
    phrase coal-slides

create the Coal Store aka store
  a room
  in the Outdoors

  A brick box with no window, and black coal heaped to the rafters. The yard is west.

create a coal
  a thing, singular of coals, scenery
  in the Coal Store

  Good hard anthracite.

create the Pump
  a room
  in the Outdoors
  west to the Horse Shed
  north to the Girls Outhouse
  south to the Boys Outhouse

  The pump wears a tall white hat. The horse shed is west, the outhouses are north and south, and the yard is east.

create the Horse Shed aka shed
  a room
  in the Outdoors

  Open on the south side, dry on the rest. It is warmer here by exactly one horse. The pump is east.

create the Girls Outhouse
  a room
  in the Outdoors

  Small, dark and bitterly cold. There is nobody in it. The pump is south.

create the Boys Outhouse
  a room
  in the Outdoors

  Small, dark and bitterly cold. There is nobody in it. The pump is north.

create the Ball Field
  a room
  in the Outdoors
  south to the Open Field, one-way
  west to the Open Field, one-way

  The backstop stands up out of the snow, and past it there is no field at all. The yard is northeast.

create the Open Field
  a room
  in the Outdoors
  exits, one-way: north to the School Yard, south to the School Yard, east to the School Yard, west to the School Yard, northeast to the School Yard, northwest to the School Yard, southeast to the School Yard, southwest to the School Yard

  There is nothing here to see, and nothing to hold. You can only walk and hope to bump into something.

  after the player entering
    phrase lost-in-white

create the Fence Line
  a region

create the Yard Corner
  a room
  in the Fence Line
  east to the Long Rail
  exits, one-way: north to the Open Field, south to the Open Field, west to the Open Field, northwest to the Open Field, southeast to the Open Field, northeast to the Open Field

  Your mitten finds a post, and then the top rail of the pasture fence. Everything else is white. The yard is back to the southwest.

create the Long Rail
  a room
  in the Fence Line
  north to the Locust Post
  exits, one-way: east to the Open Field, south to the Open Field, northeast to the Open Field, northwest to the Open Field, southeast to the Open Field, southwest to the Open Field

  Rail, post, rail, post. You have come some way from the corner, and the fence bends here.

create the Locust Post
  a room
  in the Fence Line
  northeast to the Broken Rail
  exits, one-way: north to the Open Field, east to the Open Field, west to the Open Field, northwest to the Open Field, southeast to the Open Field, southwest to the Open Field

  A thick locust post, taller than the others, with a wire staple you can feel through the wool. The fence bends again.

create the Broken Rail
  a room
  in the Fence Line
  north to the Far Rail
  north is blocked while the wash line is coiled: rail-ends
  exits, one-way: south to the Open Field, east to the Open Field, west to the Open Field, northwest to the Open Field, southeast to the Open Field, northeast to the Open Field

  The rail under your hand ends in a splintered stump beside a broken post. On the far side of the gap, somewhere, the fence begins again.

create the Far Rail
  a room
  in the Fence Line
  east to the Woodshed
  exits, one-way: north to the Open Field, west to the Open Field, northwest to the Open Field, southeast to the Open Field, northeast to the Open Field, southwest to the Open Field

  Rail again, thank God, and a shape beyond it that might be a roof.

create the Woodshed
  a room
  in the Fence Line

  Split oak stacked to the eaves, and a floor deep in chips. The wind goes over instead of through. The fence is west.

create a fence aka rail, top rail
  a thing, singular, scenery
  in the Fence Line

  You cannot see enough of it to be any use. You will have to go by touch.

  on the player touching
    phrase rail-corner when the player is in the Yard Corner
    phrase rail-long when the player is in the Long Rail
    phrase rail-locust when the player is in the Locust Post
    phrase rail-broken when the player is in the Broken Rail
    phrase rail-far when the player is in the Far Rail
    phrase rail-shed when the player is in the Woodshed

create a broken post aka stump, splintered stump
  a thing, singular, scenery
  in the Broken Rail

  It is snapped at the top but sound in the ground.

create an armful of firewood aka firewood, wood, logs, oak
  a thing, singular of armfuls of firewood, teachers-own
  in the Woodshed

  As much split oak as you can carry.

  after the player inserting the stove
    phrase wood-in

create the Lane
  a room
  in the Outdoors
  south to the Mailbox
  east to the Open Field, one-way
  west to the Open Field, one-way

  Two rows of fence stubs mark where the lane ought to be. The yard is north and the road is south.

create the Mailbox
  a room
  in the Outdoors
  south to the Road
  east to the Open Field, one-way
  west to the Open Field, one-way

  The lane ends at the box, which has a loaf of snow on it. The road is south.

create the Road
  a room
  in the Outdoors
  east to the Ditch
  south to the Open Field, one-way
  west to the Open Field, one-way

  You can tell it is the road because it is flat. Two filling wheel tracks wander off to the east. The lane is north.

create the Ditch
  a room
  in the Outdoors
  in to the Back Seat

  A green sedan lies nose down in the ditch with one back wheel in the air. The road is west. A rear door hangs open enough to climb in.

create the Back Seat
  a room
  in the Outdoors

  Sample cases, a road map, and forty hairbrushes. It is no warmer than outside, only quieter.

create a sedan aka car
  a thing, singular, scenery
  in the Ditch

  Ohio plates. The trunk is at the high end.

create a car trunk aka trunk
  a container, singular, scenery, openable, lockable with the trunk key, starts locked
  in the Ditch

  It has a small round lock.

create an oil can aka can, oil, kerosene
  a thing, singular, smelly, teachers-own
  in the car trunk

  A two-gallon can with SCHOOL painted on it in your own handwriting.

create Dolly aka mare, horse
  a person
  pronouns she
  in the Horse Shed

  Your bay mare, with frost on her eyelashes. She has hay, and more sense than to go out.

create a snow aka drift, storm, blizzard, white
  a thing, singular of snows, scenery
  in the Outdoors

  It does not fall. It goes past.

create a driven snow aka snow, drift, storm, blizzard, white
  a thing, singular of driven snows, scenery
  in the Fence Line

  It does not fall. It goes past.

create a ladder aka hatch
  a thing, singular, scenery
  in the Cloakroom

  Six rungs, nailed to the wall, up to a hatch and the bell.

create a crock
  a thing, singular, scenery
  in the Cloakroom

  The drinking water. There is a skin of ice on it.

create a backstop
  a thing, singular, scenery
  in the Ball Field

  Chicken wire on two poles. Every hole in it is filled in with snow.

create a letter box aka box, mailbox
  a thing, singular of letter boxes, scenery
  in the Mailbox

  The flag is up, and frozen that way.

create some sample cases aka hairbrushes, brushes, road map
  a thing, plural of sample case, scenery
  in the Back Seat

  Boar bristle, nylon, and a very small one for babies.

create a hay
  a thing, singular of hays, scenery
  in the Horse Shed

  Enough for two days, if she is not greedy.

create a dipper of water aka dipper, water
  a thing, singular of dippers of water, splashy, teachers-own
  in the Cloakroom

  A tin dipper, full from the crock.

define phrases en-US
  hunger-first:
    You gave your dinner to a boy who forgot his, and you are beginning to notice.
  hunger-second:
    Your stomach is hollow. You cannot remember when you last ate.
  hunger-third:
    Your hands have begun to shake. You must eat something.
  storm-worse:
    The wind drops for one breath and then comes back from the north, harder. The window goes from gray to white.
  storm-worst:
    The whole schoolhouse has begun to hum, like a jar when you blow across it.
  matches-stay:
    The lamp is burning, and with this many children about, the matches stay on your desk where you can see them.

  stone-in-hand:
    You wrap the wire handle in your apron. The heat comes right through.
  not-for-the-stove:
    There is room up there for a pot and a warming stone, and nothing else.
  stone-to-warm:
    You set the soapstone on the flat top of the stove to warm.
  stone-cold:
    The soapstone has given up the last of its heat.
  lock-frozen:
    The key goes in a quarter of an inch and stops. The lock is packed solid with ice.
  lock-melts:
    You hold the soapstone flat against the lock and count to a hundred. Water runs down the boards, and something inside the lock lets go with a click.
  stone-not-hot:
    The stone is as cold as the lock is.
  warm-with-what:
    That will not thaw anything.
  no-need-to-warm:
    That does not want thawing.
  lock-already-warm:
    The lock is free of ice already.
  coal-slides:
    The coal has been leaning on the door since October. It pushes the door wide and comes rattling out over your boots.
  no-coal-here:
    There is nothing here to fill it with.
  already-full:
    It is full already.
  cannot-fill:
    That is not a thing you can fill.
  arms-shake:
    You get the full scuttle an inch off the ground and your arms shake so that you have to put it down. You have had nothing to eat since breakfast.
  scuttle-filled:
    You shovel with both hands until the scuttle is full.
  lost-in-white:
    You take three steps with nothing under your hand, and the world goes. White above, white below, white at the end of your own arm. You walk with your hands out in front of you.
  no-key:
    You have no key for it.
  water-freezes:
    The water runs down over the lock and is ice before it stops moving. You have made it worse.
  pour-what:
    That would only make a mess, and then a frozen mess.
  lamp-low:
    The lamp flame shrinks and smokes. It is nearly dry.
  lamp-dies:
    The lamp flame turns blue, stands up once, and goes out.
  lamp-is-dry:
    The wick is dry. There is no oil to light.
  lamp-filled:
    You unscrew the burner and pour until the font is full to the collar. That is a whole night's light.
  need-oil:
    You have no oil to put in it. The school's oil can should be at the end of the lane, where Mr. Esh leaves it, and you had not fetched it yet.
  fire-sinks:
    The stove ticks as it cools. There is not much left in it.
  fire-embers:
    Only a handful of red is left in the stove. The children have stopped talking.
  desks-burned:
    The fire goes out, and there is only one thing left in the school that will burn. You take the poker to the first desk yourself so that no child has to. You burn them one by one until morning, all four rows, and the fathers' careful planing with them. Everybody lives. When the bobsled comes there is nothing in the schoolroom but twenty children, a stove, and you.
  plank-door-shut:
    The plank door is shut.
  inside-door-shut:
    The inside door is shut.
  front-door-shut:
    The front door is shut.
  snow-thickens:
    The snow comes so thick now that you find your way by counting steps.
  wind-takes-breath:
    The wind takes the breath out of your mouth.
  benuel-at-the-door:
    Benuel throws himself at a door, and it is shut, and he cannot work the latch.
  hands-it-back:
    It comes straight back to you, politely. Nobody here will be left holding what belongs to the teacher.
  sing-together:
    You start the slow hymn, and by the second word they have all come in under you, nine voices from the benches and six from the next room. It takes a long time to sing one verse. For as long as it lasts nobody listens to the wind.
  cake-eaten:
    It is mostly molasses. Your hands are steady before you have swallowed it.
  esther-greets:
    "Yes, Teacher," says Esther, with a spoon in her hand.
  rebecca-greets:
    "Mammi told me about a snow like this one," says Rebecca. "Her big snow."
  amos-greets:
    Amos nods.
  katie-greets:
    Katie looks at your shoes.
  benuel-greets:
    "Teacher," says Benuel, "how thick is the wall?"
  two-come-in:
    The front door bangs, and there is a stamping of boots much too heavy for a scholar. Benuel comes in out of the snow towing a big man in a city overcoat by the sleeve. "I heard it," says Benuel. "He didn't. I heard it all the way from the road." The wind comes in with the two of them, goes through the schoolhouse from end to end, and blows out the lamp. You hear the matches go off the desk and scatter somewhere on the floor.

    It is as black as the inside of a boot. Several of the small ones begin to cry. "It is only dark," says Amos's voice, quite near you, as if that were nothing. The big man gets the door shut. You could call to any one of them.
  door-far-off:
    From the direction of the schoolhouse comes the bang of a door.
  benuel-comes-in:
    Benuel creeps back into the schoolroom, red to the ears. "I heard the bell," he says.
  off-the-porch:
    There is no rail at the end of the porch, and nothing after it but white. Ten steps that way and you would be as lost as anyone could be.
  bell-shut-in:
    With the front door shut, most of the noise stays in here with you.
  boots-little-room:
    Small boots hammer through the north doorway into the Little Room.
  boots-cloakroom:
    Small boots hammer out through the south doorway into the cloakroom.
  boots-loft:
    Somebody is scrambling up the ladder to the bell.
  boots-cellar:
    Small boots go down the cellar stair, two steps at a time.
  boots-back:
    Benuel comes tearing back in among the desks with his eyes shut.
  shutter-bangs:
    Then a shutter tears loose and slams against the wall like a gun going off. Benuel is on his feet before anyone else has moved.
  shutter-again:
    The loose shutter slams again, and Benuel is up and running.
  benuel-gone:
    The front door crashes open against the wall. The cold comes all the way through to the stove, and Benuel does not come back.
  benuel-hugged:
    He holds on very hard, and lets go when he remembers he is six.
  benuel-on-storm:
    "It wants to come in," says Benuel.
  benuel-asks:
    "Is it going to get in?" says Benuel, not looking at you but at the door.
  benuel-purrs:
    "She is purring," says Benuel. "She thinks it is only weather."
  benuel-on-bell:
    "I can hear it at our house," says Benuel. "Dat says nobody can. But I can."
  benuel-on-kitten:
    "I brought her in my jacket. Then she was gone," says Benuel. "Don't be cross."
  benuel-comforted:
    Benuel opens his jacket and the kitten walks in as if it were her own front door. He carries her in to the stove and sits down on the floor with his back to it. When the shutter bangs he only puts his hand over her ears.
  count-inside:
    You can only count them properly in the schoolroom, with the inner doors open and the lamp lit.
  count-dark:
    You touch heads in the dark and lose your place at seven.
  count-short:
    You count, and count again. It comes out short. Somebody is missing.
  count-esther-out:
    Then you see that Esther is not at her place either. She has gone out to the cloakroom for the pot.
  rebecca-waits:
    Rebecca looks from you to the one you were talking to, and waits for you to be done.
  kitten-bolts:
    The kitten shoots out of the front of his jacket and away through the door.
  count-twenty:
    You go down the roll and touch every head, here and in the Little Room. Twenty. All twenty.
  dress-what:
    There is no call for that.
  katie-is-warm:
    Katie is hooked up to the chin already.
  katie-arms-tight:
    Katie clamps both arms to her sides and shakes her head. She will not have you do it, and those tiny hooks want somebody she will hold still for. She is looking at Esther.
  esther-dresses-katie:
    "Kumm, Katie," says Esther, and kneels. She works Katie's stiff arms into the sleeves, one and then the other, and does up every hook and eye to the chin.
  katie-opens:
    "I found it in the snow," Katie says, and holds out her fist to you, and opens it.
  katie-shakes-head:
    Katie shakes her head. Her fist stays shut. "Too cold," she whispers.
  katie-gave:
    "You have it," says Katie.
  coaled-already:
    There is as much coal in it as it will take.
  need-coal:
    You have no coal. The scuttle wants filling at the coal store.
  coal-in:
    You tip the scuttle and the coal goes roaring down into the stove.
  stoke-what:
    That is not something you feed.
  wood-in:
    You lay the oak in on top of the coals and shut the damper halfway. It will hold till morning now.
  chip-what:
    That does not want breaking.
  ice-gone:
    The ice is gone from it already.
  need-poker:
    You beat at the ice with your fist and only hurt your fist. You want something iron.
  ice-falls:
    You swing the poker, and the ice comes off the bell in one piece and goes past you down the hatch. The clapper swings free.
  ring-what:
    Nothing rings. The bell is rung from below, by the rope in the cloakroom.
  bell-thuds:
    The rope comes down, and overhead there is a dull thud, like a boot on a barn floor. That is not a bell.
  bell-rings:
    You haul on it with all your weight, let it go, and haul again.
  nothing-to-cross:
    There is nothing here that wants a line across it.
  line-strung:
    You knot the line to the broken post, take the coil over your shoulder and go out into the gap on the end of it. Nine steps, ten, and your hand hits wood. You make the other end fast and come back along the line.
  rail-ends:
    You stretch as far as you can without letting go of the stump, and there is no rail there. If you go on with nothing in your hand you will not find it, and you will not find your way back.
  rail-corner:
    You take off a mitten. The rail runs away from the post to the east.
  rail-long:
    The rail turns at this post. It goes on to the north.
  rail-locust:
    Your fingers follow the wood round. It goes on to the northeast.
  rail-broken:
    By the way the stump points, the fence went on to the north.
  rail-far:
    The rail runs to the east, and there is bark and sawdust in the snow under it.
  rail-shed:
    The last rail is nailed to the woodshed wall. It leads back to the west.
  esther-stirs:
    Esther stirs the pot with a long spoon and tells two boys to move their feet.
  esther-ladles:
    "It is hot," says Esther. She ladles out soup for everyone, and sets a full bowl on your desk.
  esther-feeds-small-ones:
    Esther goes from one small one to the next with the ladle.
  esther-wont-go:
    "Not while there is one of us not here," says Esther. "I will stay by the door till we are twenty. Then ask me."
  esther-would-go:
    "I would go if you told me," says Esther. "But you know the fence better, and they will mind me while you are out."
  esther-wont-say:
    "I will not tell them all is well," says Esther quietly. "It is not. I will tell them you are seeing to it."
  esther-says:
    "I told them we are all here and there is soup," says Esther. "That is true, so I could say it."
  esther-on-katie:
    "She is cold to the bone, and her fingers will not do the hooks," says Esther. "If I had her coat I would put it on her. It is on the low pegs."
  esther-on-benuel:
    "When he is frightened he runs. It is not badness," says Esther.
  esther-on-soup:
    "Mamm sent a pot. Get me a hot stove and I will see to it," says Esther.
  rebecca-wash-line:
    "Mammi was nine," says Rebecca. "It was the big snow of 'ninety-nine. Her dat could not see the barn from the kitchen step, so he tied the wash line to the door and took the other end with him. That is how he fed the cows. He never let go of the line."
  rebecca-window:
    "And her mam put the lamp in the window," says Rebecca, "and she did not move it, not even to sew by. She said somebody might be steering by it."
  rebecca-bell:
    "They rang the dinner bell," says Rebecca. "All night, by turns. Mammi's arms hurt for a week."
  rebecca-ends:
    "And a man came in at three in the morning with his beard frozen to his scarf," says Rebecca. "He had heard the bell. He was nobody they knew. They gave him soup." She looks at you. "You listened to the whole of it."
  rebecca-breaks-off:
    "I will tell you the rest after," says Rebecca.
  rebecca-takes-up:
    "I had got to the wash line," says Rebecca.
  rebecca-tells:
    Rebecca leans close. "He brought his kitten to school in his jacket. I saw it climb in the dinner hamper after the cake, and somebody shut the lid. I did not want him to be in trouble."
  rebecca-holds-back:
    Rebecca looks at her stockings. "I should not carry tales," she says.
  rebecca-blind:
    "I cannot see my own hand," says {the helper} out of the dark.
  amos-shrugs:
    Amos looks at the box on your desk, and then at you.
  amos-fetches:
    "I see them," says Amos. You hear him walk straight to where the matches lie, in the pitch dark, without touching anything. He puts the box of matches in your one hand and the lamp in the other.
  amos-done:
    "You have them," says Amos.
  she-looks-up:
    {capitalize the helper} looks up at her name.
  nobody-answers:
    Nobody answers to that.
  amos-on-dark:
    "Cows know where they are," says Amos. "After a while so do you."
  pruitt-hello:
    "Walter Pruitt, ma'am. Halloran brushes." He turns his hat round by the brim. "I have a little radio here. Would it be all right with you if I turned it on, for the weather?"
  pruitt-nods:
    "Ma'am," says Mr. Pruitt.
  pruitt-puts-away:
    "No, ma'am. Of course." He puts it away in his coat and buttons the coat over it. "I should have thought."
  pruitt-looks-at-children:
    He gets it as far as his knee. Then he looks round at eighteen interested faces, and at yours, and puts it back in his pocket. "I don't believe I will, though," he says. "It's your school."
  pruitt-listens:
    "That's fair." He goes out to the porch and is back in two minutes with snow on his hat. "Blowing itself out before dawn, they say. We just have to last."
  pruitt-evades:
    "Oil?" says Mr. Pruitt, and drops his hat. "I couldn't say, ma'am."
  pruitt-after:
    "In the trunk. You have the key," says Mr. Pruitt. "I'm ashamed of it."
  pruitt-on-car:
    "She's in the ditch, east along the road from your mailbox. She'll keep," says Mr. Pruitt.
  pruitt-on-brushes:
    "I couldn't sell you one tonight, ma'am. I'd feel I should give you the case."
  pruitt-on-radio:
    He pats his pocket. "It'll stay where it is unless you say."
  pruitt-on-bell:
    "I never heard any bell," says Mr. Pruitt. "Not a note. But that boy stopped dead in the road and said, That's our school, and took hold of my sleeve. I just went where he pulled."
  pruitt-eats:
    Mr. Pruitt looks at the bowl for some time before he eats. "You don't know a thing about me," he says.
  pruitt-owns-up:
    "Ma'am, I have to say this," says Mr. Pruitt. "There was an oil can at the end of your lane. It says SCHOOL on it as plain as day. I put it in my trunk to light a fire with. Then you go and feed me."
  pruitt-lighter:
    Mr. Pruitt sits down among the boys and begins, for the first time, to get warm.
  soup-eaten:
    It goes down like a hot brick, and your hands stop shaking. Esther fills the bowl again and says nothing about it.
  watch-inside:
    Your place tonight is in the schoolroom.
  watch-fire:
    You look at the stove. It wants coal and good oak both, or it will not last till morning.
  watch-light:
    You think of the fathers, out there with nothing to steer by. There should be a lamp burning in that window, with oil enough in it to burn until morning.
  watch-benuel:
    You look at Benuel. He is watching the door again, and at the next bang he will be through it.
  watch-count:
    You cannot settle. You have not counted them since the last fright, and you will not close your eyes on a number you only hope is right.
  morning-come:
    You sit by the stove with your back to the desk and the roll in your lap, and you count them by their breathing. At four the wind stops. At six there is a color in the window behind the lamp, and then a sound you have to hold your breath to hear: harness bells. Six fathers and a bobsled are coming across the top of the drifts in a straight line, and the line comes from the Stoltzfus farm to your lamp. "We saw it all night," says Benuel's father, and then he sees Benuel and does not say anything else. You open the roll book on your knee and count them out through the door. Twenty.

before the game starts
  change the player to Lydia
