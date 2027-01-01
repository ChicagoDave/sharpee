story
  title: The Borrowed Spell
  id: e034-the-borrowed-spell
  story-version: 1.0.0
  ifid: 3E7A90C4-51BD-4F28-9A66-0D34B0E5C134
  states: noisy, quiet
  use scoring
    rank "Junior Page" at 0
    rank "Page of Good Standing" at 30
    rank "Under-Librarian in Waiting" at 60
    rank "Keeper of the Overdue" at 100
  score returning-learned worth 15
  score five-shelved worth 15
  score corvin-persuaded worth 20
  authors:
    The Chord Corpus
  description: Spells here are lent, not given. One of them is eight years late.
  prologue:
    A spell is a book that does something. The library lends them out and
    people bring them back. That is the whole of the arrangement, and most
    people manage it.

    This morning there was a card on your breakfast plate: [em:Steady. Lent to
    Corvin, mapmaker, Tanner's Row. Eight years overdue and in use the whole
    time. See me. T.]

  on every turn while noisy and one chance in 7
    phrase loose-spells-heard
  end on

define condition wordless: not Tibb knows returning
define condition shelved-spell: it is a loose-spell and it is in the quiet shelf
define condition unshelved-spell: it is a loose-spell and it is not in the quiet shelf
define condition persuaded: the waiting slip is shown and the old chart is remembered

## A spell waiting to be shelved. Each names the book it will stand beside.
## A Small Fire names itself: it wants the brick and nobody else.

define trait loose-spell
  data
    neighbour: entity

  phrases en-US
    shelf-throws:
      {capitalize the item} takes one look at the place it has been given.
      The shelf bucks like a pony, and every book on it lands on the floor.
    spell-settled:
      {capitalize the item} shuffles up against the board and is content.
    spell-asleep:
      It is settled for the first time in weeks. You leave it be.
    all-five-calm:
      The fifth book slides home and the shelf lets out a breath. Then the
      whole building does. You had stopped hearing the noise; now you hear it
      stop.

      From the direction of the Issue Hall comes one dry tap of a pencil. You
      are wanted.

  on the player taking
    refuse when quiet: spell-asleep
  end on

  after the player putting
    phrase shelf-throws with item = it when it is in the quiet shelf and not its neighbour is in the quiet shelf
    phrase spell-settled with item = it when it is in the quiet shelf and its neighbour is in the quiet shelf and any unshelved-spell
    each shelved-spell
      move the match to the Quiet Bay when not its neighbour is in the quiet shelf
    end each
    phrase all-five-calm when no unshelved-spell
    award five-shelved when no unshelved-spell
    change the story to quiet when no unshelved-spell
  end after
end trait

## A thing that used to be something else. If somebody is wearing it, the
## change closes on them, and they will not hold still for it twice.

define trait turned
  data
    before: entity
  states: trusted, guarded

  phrases en-US
    only-a-word:
      You say it firmly. It is only a word, and nobody has taught it to you.
    turned-back:
      You say the word the way the water said it. {capitalize the old} shivers,
      folds in on itself along lines you had not noticed, and is {the new}.
    book-bites:
      You say the word. The glove starts to be a book, with Corvin's hand
      still inside it, and shuts. He shouts and drags it against his chest
      until it goes back to being a glove.

      "Not while I'm [em:in] it!" he says, when he can say anything.
    hand-hidden:
      Corvin puts his right hand behind his back and keeps it there. It would
      have to be off him first.

  on the player returning
    refuse when wordless: only-a-word
    refuse when it is guarded and it is worn: hand-hidden
    phrase book-bites when it is worn
    change it to guarded when it is worn
    phrase turned-back with old = it with new = its before when it is not worn
    move its before to the player's location when it is not worn
    move its before to the player when the player has it
    remove it when it is not worn
  end on
end trait

## Pim's accidents land on the nearest small thing.

define trait jinxed
  states, reversible: gluey, toadlike, frilled

  phrases en-US
    pot-as-ever:
      It is a paste pot, and always has been, except when Pim sneezes.
    pot-restored:
      You say the word, and it is a paste pot again. Pim says thank you
      without meeting your eye.

  on the player returning
    refuse when wordless: only-a-word
    refuse when it is gluey: pot-as-ever
    change it to gluey
    phrase pot-restored
  end on
end trait

## Nothing the page needs is ever lost by giving it to the wrong person. Only
## what the library is owed stays on Madam Threlkeld's side of the desk.

define trait library-debt
end trait

define trait comes-back
  phrases en-US
    handed-back:
      {capitalize the item} is looked at, turned over, and handed back to you.
    not-due-here:
      "This is not what I am owed," says Madam Threlkeld, and {the item} comes
      back across the desk.

  after the player giving
    phrase not-due-here with item = it when Madam Threlkeld is here and not (it is a library-debt and Madam Threlkeld has it)
    phrase handed-back with item = it when not Madam Threlkeld is here and not (it is a library-debt and Madam Threlkeld has it)
    move it to the player when not (it is a library-debt and Madam Threlkeld has it)
  end after
end trait

define trait courteous
  phrases en-US
    thanked:
      You say thank you. It is noticed.

  on the player thanking
    phrase thanked
  end on
end trait

define trait pourable
  phrases en-US
    basin-full:
      The basin is full already, and steaming.
    basin-filled:
      You tip the kettle, and the basin fills with water just short of too
      hot. Steam climbs the window.

  on the player pouring
    the basin must be empty: basin-full
    change the basin to steaming
    phrase basin-filled
    phrase chair-scrapes when persuaded and Corvin is clinging
  end on
end trait

define trait washbowl
end trait

define action returning
  grammar
    cast returning on or at or over the target
    say returning to or over the target
  the target must be visible
  otherwise refuse nothing-to-return

define action murmuring
  grammar
    cast returning
    say returning
  refuse when wordless: only-a-word
  phrase returning-at-what

define action thanking
  grammar
    thank the target
  the target must be visible
  otherwise refuse not-thanked

define action pouring
  grammar
    pour the source into or in the vessel
    fill the vessel with or from the source
  the source must be reachable
  the vessel must be reachable
  the vessel must be a washbowl: pour-elsewhere
  otherwise refuse nothing-to-pour

define action paying
  grammar
    pay [the] fine
    pay [the] fine with or in years
    pay [in] years
    offer years
    offer [my] years to threlkeld
  phrase fine-not-yet when Steady is not home
  phrase fine-no-years when Steady is home

define action settling
  grammar
    pay [the] fine with the payment
  the payment must be reachable
  phrase fine-by-hand

extend action touching
  grammar
    scratch the target
    tickle the target

## The library

create the Issue Hall
  a room
  south to the Porch
  south is blocked while noisy: threlkeld-stops-you
  west to the Returns Room
  north to the Great Reading Room

  The library begins here, with a desk like a harbour wall and a brass rail to
  keep borrowers from leaning on it. The Returns Room is west, the Great
  Reading Room north, and the street door south.

create the desk aka issue desk
  a supporter, singular, scenery
  in the Issue Hall

  Oak, and very clean. A pencil, a date stamp and a jar of drawing pins are
  set out on it at exact intervals.

create the pencil aka date stamp, stamp, jar, drawing pins, pins
  a thing, singular, scenery
  in the Issue Hall

  Nothing on this desk has ever been out of its place, and it is not going to
  start with you.

create the street door
  a thing, singular, scenery
  in the Issue Hall

  It opens on the porch. Madam Threlkeld can see it from where she is, which is
  the point of where she is.

create the brass rail aka rail
  a thing, singular, scenery
  in the Issue Hall

  Polished by the elbows of people about to be told no.

create Madam Threlkeld aka threlkeld, madam, librarian
  a person, proper, courteous, honest, stubborn
  pronouns she
  in the Issue Hall
  mood calm
  temperament duty over desire
  never lies
  never breaks a promise
  answers honestly
  carries the recall notice

  Madam Threlkeld is narrow, upright and grey, with a pencil through her hair.
  Nobody has ever seen her use it. Nobody has ever been let off anything by
  her, either.

  on the player talking
    phrase threlkeld-hello
  end on

  goal hand-over-the-notice, high
    active when quiet
    give the recall notice to the player
    say threlkeld-sends-you to the player
  end goal

  goal raise-the-fine, high
    active when Steady is home
    say threlkeld-names-the-fine to the player
  end goal

create the recall notice aka notice
  a thing, singular, readable, comes-back

  A stiff cream card with the library's stamp on it.

  on the player reading, examining
    phrase notice-text
  end on

  after the player showing for Corvin
    phrase corvin-notice
  end after

  after the player giving for Corvin
    phrase corvin-notice
  end after

define topics for Madam Threlkeld
  about "steady", "the overdue spell", "overdue":
    phrase threlkeld-steady
  about "corvin", "mapmaker":
    phrase threlkeld-corvin
  about "fine", "fines", "years", "paying":
    phrase threlkeld-fines when Steady is not home
    phrase threlkeld-fines-owed when Steady is home
  about "spells", "shelving", "noise", "books", "shelf":
    phrase threlkeld-shelving when noisy
    phrase threlkeld-shelved when quiet
  about "pim", "apprentice":
    phrase threlkeld-pim when not Pim is settled
    phrase threlkeld-pim-settled when Pim is settled
  about "goose":
    phrase threlkeld-goose
  about "index", "cat":
    phrase threlkeld-index
  about "charter", "rules":
    phrase threlkeld-charter
  about "returning", "rede", "rede of returning":
    phrase threlkeld-rede
  about "berrin", "berrin oake", "bonesetter", "waiting list":
    phrase threlkeld-berrin
end topics

define manner for Madam Threlkeld
  when noisy:
    beat "Something bangs in another room. She shuts her eyes until it has finished."
    beat "She moves the date stamp a quarter of an inch, and then moves it back."
  when quiet:
    beat "She listens to the silence for a moment, as another person might sip tea."
end manner

create the Returns Room
  a room

  Books come through a brass flap in the wall and are supposed to go out again
  on the trolley. The floor is scorched in one place and damp in another. The
  Issue Hall is back to the east.

create the brass flap aka flap
  a thing, singular, scenery
  in the Returns Room

  It is stamped [strong:RETURNS]. Someone has scratched [em:eventually]
  underneath.

create the scorched floor aka floor, scorch, black patch, wet patch
  a thing, singular, scenery
  in the Returns Room

  One black patch, one wet patch. They are not far enough apart to have
  happened by chance.

create the trolley aka cart
  a supporter, singular, scenery
  in the Returns Room

  An iron trolley with one wheel that wants to go somewhere else.

create A Small Fire aka small fire, fire, red book
  a thing, singular of Small Fires, proper, loose-spell with neighbour the A Small Fire, comes-back
  on the trolley

  A thin red book, warm to hold. [em:A Small Fire: for kettles, candles and
  company.]

  phrase detail while noisy:
    Its edges glow whenever you look away.
  phrase detail while quiet:
    It ticks quietly, like a stove cooling.

create Rain on Request aka rain, grey book
  a thing, singular of Rains on Request, proper, loose-spell with neighbour the A Small Fire, comes-back
  on the trolley

  A grey book with a swollen spine. [em:Rain on Request. Please request
  responsibly.]

  phrase detail while noisy:
    It is dripping, and not from anything.
  phrase detail while quiet:
    One bead of water sits on its cover, perfectly round.

create A Long Sleep aka long sleep, sleep, quilted book
  a thing, singular of Long Sleeps, proper, loose-spell with neighbour the Rain on Request, comes-back
  on the trolley

  A fat book bound in quilted cotton. [em:A Long Sleep. Borrowers are asked to
  bring a pillow.]

  phrase detail while noisy:
    It keeps starting awake.
  phrase detail while quiet:
    It is snoring, on the very edge of hearing.

create the Great Reading Room
  a room
  west to the Catalogue Room
  east to the Quiet Bay
  north to the Amber Room
  up to the Spiral Stair

  Long tables run away under green lamps{reading-room-noise}. The Catalogue
  Room is west, a small bay opens east, and yellow light falls through an arch
  to the north. An iron stair winds up. The Issue Hall is south.

define phrase reading-room-noise while noisy
  whose shades rattle every time something thumps
end phrase

create the green lamps aka lamps, green lamp, shades
  a thing, plural, scenery
  in the Great Reading Room

  Brass stems, green glass. They have been lit since before your
  grandmother was a page.

create the long tables aka tables
  a thing, plural, scenery
  in the Great Reading Room

  Scarred with eight generations of initials, most of them borrowers' and one
  of them, rather high up, the cat's.

create the Catalogue Room
  a room
  down to the Low Stacks through the iron gate

  Four walls of little drawers, each with a brass handle and a card saying
  what is inside, or was. Steps go down behind an iron gate. The
  Great Reading Room is east.

create the drawers aka little drawers, cards, handles, brass handle, walls
  a thing, plural, scenery
  in the Catalogue Room

  You pull one at random. The card says [em:Ask the cat.]

create the tabby cat aka index, cat, tabby
  a person, courteous, curious
  pronouns it
  in the Catalogue Room
  mood content
  score index-scratched worth 5

  A broad tabby cat, folded on top of the drawers with its paws put away. It
  answers to "the index", because it is one. It knows where everything is and
  has never once fetched any of it.

  on the player talking
    phrase index-hello
  end on

  on the player touching
    award index-scratched
    phrase index-purrs
  end on

define topics for the tabby cat
  about "key", "gate key", "gate", "iron gate":
    phrase index-key-question
    then asks looking-or-finding
  about "rede", "rede of returning", "returning", "learning returning":
    phrase index-rede when wordless
    phrase index-rede-read when not wordless
  about "noise", "a loud noise", "goose":
    phrase index-goose when not Pim is settled
    phrase index-noise when Pim is settled
  about "moths":
    phrase index-where with place = Moths's location
  about "fire", "small fire":
    phrase index-where with place = A Small Fire's location
  about "rain", "rain on request":
    phrase index-where with place = Rain on Request's location
  about "sleep", "long sleep":
    phrase index-where with place = A Long Sleep's location
  about "spells", "books":
    phrase index-spells-loose when noisy
    phrase index-spells-shelved when quiet
  about "steady", "glove", "the overdue spell":
    phrase index-steady when not Corvin is freed
    phrase index-steady-off when Corvin is freed
  about "corvin":
    phrase index-corvin
  about "threlkeld", "madam threlkeld":
    phrase index-threlkeld
  about "pim":
    phrase index-pim
  about "charter", "fine", "fines":
    phrase index-charter
  about "daybook":
    phrase index-daybook
  about "index", "itself", "cat":
    phrase index-itself
end topics

define exchange looking-or-finding for the tabby cat
  answer "find", "find it", "finding", "i want to find it", "to find it":
    phrase index-key-told
  answer "looking", "look", "looking for it", "i am looking for it", "both":
    phrase index-washes-paw
end exchange

create the iron gate aka gate
  a door, singular, lockable with the gate key

  Black bars, and through them steps going down into a smell of old paper.

create the Quiet Bay
  a room

  One shelf runs from a brick wall on the left to a window on the
  right{bay-full}. A card is pinned beside it. The Great Reading Room is west.

define phrase bay-full while quiet
  with five books standing along it in good order
end phrase

create the quiet shelf aka shelf, empty shelf
  a supporter, singular of quiet shelves, scenery
  in the Quiet Bay
  holds 5

  Five books wide and not a finger more. Books go on from the left.

create the shelving card aka card, rules
  a thing, singular, scenery, readable
  in the Quiet Bay

  A card in Madam Threlkeld's hand.

  on the player reading, examining
    phrase card-text
  end on

create the brick wall aka brick, bricks, plain brick
  a thing, singular, scenery
  in the Quiet Bay

  Plain brick, a little blackened at shelf height.

create the bay window aka window
  a thing, singular, scenery
  in the Quiet Bay

  It is propped open an inch, so that noise can be let out.

create the Amber Room
  a room
  north to the Bindery

  A narrow room with one enormous window of yellow glass. Everything in it,
  you included, looks like something kept in honey. The Bindery is north and
  the Great Reading Room south.

create the yellow window aka yellow glass, amber window, window
  a thing, singular, scenery
  in the Amber Room

  Good strong yellow light, all day. The page who had your place before you
  used to read cookery books here.

create Moths aka moth book, brown book
  a thing, singular of moth books, proper, loose-spell with neighbour the A Long Sleep, comes-back
  in the Amber Room

  A soft brown book that sheds a little dust. [em:Moths. In case of moths,
  close.]

  phrase detail while noisy:
    It is opening and shutting itself against the yellow glass.
  phrase detail while quiet:
    Its covers are folded flat, like wings at rest.

create the Bindery
  a room

  Glue, leather, and presses with great iron screws{bindery-goose}. This is
  where books are mended and where Pim is supposed to be learning how. The
  Amber Room is south.

define phrase bindery-goose while Pim is fretful
  and a goose, which is not usual
end phrase

create the presses aka press, iron screws
  a thing, plural of press, scenery
  in the Bindery

  Each one could flatten an atlas, or an apprentice.

create the paste pot aka pot, paste, glue
  a thing, singular, jinxed
  in the Bindery

  Pim's paste pot.

  phrase detail while the paste pot is gluey:
    It is full of brown flour paste, the kind the library uses for everything.
  phrase detail while the paste pot is toadlike:
    At the moment it is a toad. The toad has a brush in it.
  phrase detail while the paste pot is frilled:
    At the moment it is wearing a lace collar and seems pleased.

create the leather
  a thing, singular, scenery
  in the Bindery

  Offcuts in red, brown and green, swept into a heap and then sneezed over.

create the goose
  a thing, singular of geese, turned with before the A Loud Noise
  in the Bindery

  A white goose with a library stamp on one foot. When it opens its beak the
  windows shake.

  on the player taking
    refuse goose-will-not
  end on

  after the player returning
    change Pim to settled
    award goose-undone
  end after

  score goose-undone worth 10

create A Loud Noise aka loud noise, noise, orange book
  a thing, singular of Loud Noises, proper, loose-spell with neighbour the Moths, comes-back

  An orange book with a dented cover. [em:A Loud Noise. For use at a distance.]

  phrase detail while noisy:
    It hums against your fingers like a wasp in a jar.
  phrase detail while quiet:
    It mutters to itself, facing the window.

create Pim aka apprentice
  a person, proper, courteous, remorseful
  pronouns he
  in the Bindery
  mood nervous
  states: fretful, settled
  score pim-thanked worth 5

  Pim is thirteen, inky, and all elbows.

  phrase detail while Pim is fretful:
    He keeps a hand over his mouth, as if something might get out.
  phrase detail while Pim is settled:
    He is humming, and nothing is happening because of it.

  on the player talking
    phrase pim-hello
  end on

  goal confess, high
    active when the player is in the Bindery and not Pim is settled
    say pim-confesses to the player
  end goal

  on every turn while Pim is fretful and Pim is here and one chance in 3
    select cycling
      change the paste pot to toadlike
      phrase pim-sneezes-toad
    or
      change the paste pot to frilled
      phrase pim-sneezes-lace
    or
      change the paste pot to gluey
      phrase pim-sneezes-pot
    end select
  end on

  on every turn while Pim is settled, once
    change mood to calm
  end on

  after the player thanking
    award pim-thanked
    phrase pim-goes-red
  end after

define topics for Pim
  about "goose", "loud noise", "noise":
    phrase pim-goose when Pim is fretful
    phrase pim-goose-gone when Pim is settled
  about "paste", "glue", "paste pot", "binding", "warm water":
    phrase pim-paste
  about "returning", "rede", "rede of returning":
    phrase pim-returning
  about "threlkeld", "madam threlkeld", "fine", "fines":
    phrase pim-threlkeld
  about "steady", "glove", "corvin":
    phrase pim-steady
  about "accidents", "sneezing", "toad", "magic":
    phrase pim-accidents
  about "index", "cat":
    phrase pim-index
end topics

define initiative for Pim
  on silence, when Pim is fretful:
    phrase pim-fills-silence
  on silence, when Pim is settled:
    hold their tongue
end initiative

define manner for Pim
  when Pim is fretful:
    beat "He pinches his nose shut and waits for something to pass."
    beat "He looks at the goose. The goose looks at him."
  when Pim is settled:
    beat "He trims a corner of leather without looking, and gets it right."
end manner

create the Spiral Stair
  a room
  up to the Upper Gallery

  Iron steps wind round an iron post. Down is the Great Reading Room; up is
  the gallery.

create the iron post aka post
  a thing, singular, scenery
  in the Spiral Stair

  Every page slides down it once.

create the Upper Gallery
  a room
  west to the Charter Room
  north to the Cistern Room

  A balcony over the reading tables. The Charter Room is west. To the north a
  door stands open on blue light that will not keep still.

create the iron stair aka balcony, reading tables
  a thing, singular, scenery
  in the Upper Gallery

  The tables look small from up here, and the readers look like full stops.

create the blue light aka light
  a thing, singular, scenery
  in the Upper Gallery

  It wavers over the ceiling like light in a cave by the sea.

create the Charter Room
  a room

  One small room for one large sheet of parchment, framed, under which every
  librarian has signed. The gallery is east.

create the charter aka parchment, sheet
  a thing, singular, scenery, readable
  in the Charter Room

  A framed sheet of parchment.

  on the player reading, examining
    phrase charter-text
  end on

define topics for the charter
  about "fine", "fines", "years", "paying", "payment":
    phrase charter-fines
  about "soup", "food":
    phrase charter-soup
  about "spells", "borrowing", "lending":
    phrase charter-lending
  about "cat", "index":
    phrase charter-cat
end topics

create the Cistern Room
  a room
  up to the Garret

  The ceiling is glass, and above the glass is the rainwater tank. Daylight
  comes down through six feet of water and lies on the floor in moving nets.
  It is like standing at the bottom of a pond. A ladder goes up to your
  garret, and the gallery is south.

create the glass ceiling aka ceiling, tank, water, nets
  a thing, singular, scenery
  in the Cistern Room

  A leaf drifts across, far above you. A page once saw a newt.

create the ladder
  a thing, singular, scenery
  in the Cistern Room and the Garret

  Nine rungs. The fourth one speaks.

create the Garret
  a room

  Your bed, your candle and your coat on its peg, all under a roof you have
  to stoop for. The ladder goes down.

create the roof aka rafters
  a thing, singular of roofs, scenery
  in the Garret

  You have learned where the low beam is. It took four tries.

create the bed aka candle
  a thing, singular, scenery
  in the Garret

  Made, more or less.

create the coat aka pocket, pockets, peg
  a thing, singular, scenery
  in the Garret
  states: heavy, turned-out

  Your winter coat.

  phrase detail while the coat is heavy:
    One pocket hangs lower than the other.

  on the player examining, searching
    phrase coat-key when the coat is heavy
    move the gate key to the player when the coat is heavy
    phrase coat-plain when the coat is turned-out
    change the coat to turned-out
  end on

create the gate key aka key, black key
  a thing, singular, comes-back

  A black key with a luggage label: [em:Low Stacks. Do not leave in coat.]

create the Low Stacks
  a room
  east to the Dim End

  Shelves so close together that you go sideways. The spells down here are old
  and mostly asleep. The steps go up, and the light, such as it is, gives out
  to the east.

create the old shelves aka shelves, old spells, spines
  a thing, plural of old shelf, scenery
  in the Low Stacks

  You read a few spines. [em:Bread from Stones. Stones from Bread. A Better
  Class of Fog.]

create the Dim End
  a room

  The last shelf in the library. One lamp burns here, and it is thinking of
  stopping. The way back is west.

create the last lamp aka lamp
  a thing, singular, scenery
  in the Dim End

  It gives just enough light to see how little there is.

create the Rede of Returning aka rede, blue book
  a thing, singular of Redes of Returning, readable, comes-back
  in the Dim End
  states: shy, legible

  A tall book in blue cloth, gone pale along the edges like something washed
  up. On the flyleaf somebody has written [em:Read me under water.]

  phrase detail while the player is in the Cistern Room and the Rede of Returning is shy:
    The pages are stirring, as if it wanted to be read.

  on the player reading
    phrase rede-known when the Rede of Returning is legible
    phrase rede-blank when the Rede of Returning is shy and the player is not in the Amber Room and the player is not in the Cistern Room
    phrase rede-soup when the Rede of Returning is shy and the player is in the Amber Room
    phrase rede-read when the Rede of Returning is shy and the player is in the Cistern Room
    change the Rede of Returning to legible when the player is in the Cistern Room
    award returning-learned when the player is in the Cistern Room
    make Tibb know returning when the player is in the Cistern Room
  end on

## The town

create the Porch
  a room
  south to Lantern Lane

  Four worn steps and a stone owl. The library is north, the town south.

create the stone owl aka owl
  a thing, singular, scenery
  in the Porch

  It has a book under one foot, to stop it blowing away.

create Lantern Lane
  a room
  east to the Footbridge
  west to the Library Garden

  A crooked lane that smells of toast. A footbridge crosses the brook to the
  east, a garden gate is west, and the library steps are north.

create the lanterns aka lantern
  a thing, plural, scenery
  in the Lantern Lane

  Lit at dusk by a borrowed copy of A Small Fire, renewed weekly and never
  once late.

create the Library Garden
  a room

  A square of grass, one bench, and a bed of lavender grown for keeping out
  bookworm. The lane is east.

create the bench aka lavender, grass
  a thing, singular of benches, scenery
  in the Library Garden

  A brass plate on it says [em:For readers waiting on a reservation.] The
  wood is worn on one side only.

create the Footbridge
  a room
  east to Tanner's Row

  Planks over a quick brown brook. The lane is west and Tanner's Row is east.

create the brook aka water, planks
  a thing, singular, scenery
  in the Footbridge

  In a hurry, and not returning anything.

create Tanner's Row
  a room
  north to the Bonesetter's Shop
  south to the Map Shop through the shop door

  Two rows of narrow shops. A wooden hand hangs over the bonesetter's to the
  north. The mapmaker's green door is south. The footbridge is west.

create the wooden hand aka hand, sign
  a thing, singular, scenery
  in the Tanner's Row

  All five fingers have been broken and mended, as an advertisement.

create the shop door aka green door, mapmaker's door
  a door, singular, openable

  Green paint, and a card in the glass: [em:Maps. The steadiest line in the
  county.]

create the Bonesetter's Shop
  a room

  A couch, a shelf of splints and a good deal of clean linen. The street is
  south.

create the splints aka couch, linen, shelf
  a thing, plural, scenery
  in the Bonesetter's Shop

  Cut, sanded and sorted by size, down to one for a sparrow.

create Berrin Oake aka berrin, bonesetter
  a person, proper, courteous, generous
  pronouns she
  in the Bonesetter's Shop
  mood calm
  states: brisk, candid
  score berrin-thanked worth 5
  carries the waiting slip

  Berrin Oake is broad and unhurried, with a tremor in her left hand that she
  does not hide and does not mention.

  on the player talking
    phrase berrin-hello
  end on

  after the player thanking
    award berrin-thanked
    phrase berrin-thanked-line
  end after

define topics for Berrin Oake
  about "steady", "spell", "the overdue spell", "waiting", "waiting list", "slip", "waiting slip", "reservation":
    phrase berrin-gives-slip when Berrin Oake is brisk
    phrase berrin-still-waiting when Berrin Oake is candid
    Berrin Oake gives the waiting slip to the player when Berrin Oake is brisk
    change Berrin Oake to candid
  about "corvin", "mapmaker":
    phrase berrin-corvin
  about "hand", "tremor", "bones", "work":
    phrase berrin-hand when Berrin Oake is brisk
    phrase berrin-hand-candid when Berrin Oake is candid
  about "library", "threlkeld", "madam threlkeld":
    phrase berrin-library
end topics

create the waiting slip aka slip
  a thing, singular, readable, comes-back
  states: folded, shown

  A folded library slip.

  on the player reading, examining
    phrase slip-text
  end on

  after the player showing for Corvin
    phrase corvin-slip-first when the old chart is rolled
    phrase corvin-slip-last when the old chart is remembered
    change the waiting slip to shown
    award corvin-persuaded when persuaded
  end after

  after the player giving for Corvin
    phrase corvin-slip-first when the old chart is rolled
    phrase corvin-slip-last when the old chart is remembered
    change the waiting slip to shown
    award corvin-persuaded when persuaded
  end after

create the Map Shop
  a room
  east to Corvin's Kitchen
  up to the Plan Loft

  Maps cover every wall, and every line on them is perfect{table-note}. A
  steep stair goes up to a loft, a doorway leads east to the kitchen, and the
  street door is north.

define phrase table-note while Corvin is clinging
  as if nobody had drawn them
end phrase

create the maps aka map, walls, lines
  a thing, plural, scenery
  in the Map Shop

  Coastlines, parishes, drains. Not a wobble anywhere, and not much else
  either.

create the drawing table aka table, pen
  a supporter, singular, scenery
  in the Map Shop

  A sloping table under the window.

  phrase detail while Corvin is clinging:
    The ink on it is never dry.
  phrase detail while Corvin is freed:
    The pen has been wiped and laid down.

create Corvin aka mapmaker
  a person, proper, courteous, vain, remorseful
  pronouns he
  in the Map Shop
  mood anxious
  temperament fear over duty
  states: clinging, freed
  knows the-lateness, witnessed, certain
  burdened by the-lateness
  carries the daybook
  wears the grey glove

  Corvin is a long thin man with ink to the elbow on the left side only.

  phrase detail while Corvin is clinging:
    His right hand wears a close grey glove, and it is never quite still
    until it has a pen in it.
  phrase detail while Corvin is freed:
    His right hand is pale and wrinkled as a washed shirt. He keeps looking at
    it.

  goal soak-the-hand, high
    active when persuaded and the basin is steaming
    act corvin-gets-up
    move to Corvin's Kitchen
    act corvin-soaks
    take off the grey glove
    give the grey glove to the player
    say corvin-asks-the-price to the player
  end goal

  on every turn while Corvin is clinging and Corvin is here and not persuaded and one chance in 3
    phrase corvin-draws
  end on

define topics for Corvin
  about "steady", "glove", "grey glove", "spell", "the overdue spell", "library", "giving it up", "returning":
    phrase corvin-refuses when Corvin is clinging and not the waiting slip is shown and not the old chart is remembered
    phrase corvin-ashamed when Corvin is clinging and the waiting slip is shown and not the old chart is remembered
    phrase corvin-tempted when Corvin is clinging and not the waiting slip is shown and the old chart is remembered
    phrase corvin-willing when Corvin is clinging and the waiting slip is shown and the old chart is remembered
    phrase corvin-after when Corvin is freed
  about "maps", "drawing", "work", "lines":
    phrase corvin-maps
  about "old chart", "chart", "loft", "plan loft":
    phrase corvin-loft when not the old chart is remembered
    phrase corvin-chart-known when the old chart is remembered
  about "berrin", "berrin oake", "bonesetter", "slip", "waiting slip":
    phrase corvin-berrin when not the waiting slip is shown
    phrase corvin-berrin-known when the waiting slip is shown
  about "fine", "years", "daybook", "threlkeld", "madam threlkeld":
    phrase corvin-daybook-refused when Corvin is clinging
    phrase corvin-daybook-given when Corvin is freed and Corvin has the daybook
    phrase corvin-daybook-gone when Corvin is freed and not Corvin has the daybook
    Corvin gives the daybook to the player when Corvin is freed and Corvin has the daybook
  about "paste", "water", "warm water", "basin":
    phrase corvin-paste
end topics

define greetings for Corvin
  first time:
    phrase corvin-hello
    then asks from-the-library
  on return: phrase corvin-again
end greetings

define exchange from-the-library for Corvin
  answer "yes", "i am", "library":
    phrase corvin-library-yes
  answer "no", "i am not":
    phrase corvin-library-no
end exchange

define manner for Corvin
  when Corvin is clinging:
    beat "The gloved hand goes on ruling a line while he talks."
    beat "He takes his eyes off the pen, and it does not matter in the least."
  when Corvin is freed:
    beat "He flexes his fingers, one after another, as if counting them."
end manner

create the grey glove aka glove
  a thing, singular, wearable, turned with before the Steady, comes-back

  A close grey glove with no seam. The cuff is edged with something like a
  hinge, and along the back, very small, runs a shelf-mark.

  phrase detail while Corvin wears the grey glove:
    It has been pasted to him by eight years of use.

  on the player taking
    refuse when Corvin wears the grey glove: glove-stuck
  end on

  on the player wearing
    refuse glove-not-yours
  end on

  after Corvin giving
    change Corvin to freed
  end after

  after the player returning
    change Steady to rebound when not Corvin wears the grey glove
    award steady-turned when not Corvin wears the grey glove
  end after

  score steady-turned worth 15

create Steady aka steady book, spell
  a thing, singular of steady books, proper, readable, comes-back, library-debt
  states: gloved, rebound, home
  score steady-home worth 10

  A small grey book.

  on the player reading, examining
    phrase steady-text
  end on

  after the player giving for Madam Threlkeld
    change Steady to home
    award steady-home
    phrase threlkeld-takes-steady
  end after

create the daybook aka diary, day book
  a thing, singular, readable, comes-back, library-debt
  states: private, received

  A fat book tied with string.

  on the player reading, examining
    phrase daybook-text
  end on

  on the player giving for Madam Threlkeld
    the Steady must be home: nothing-due
  end on

  after the player giving for Madam Threlkeld
    change the daybook to received
    award fine-in-kind
    win fine-paid
  end after

  score fine-in-kind worth 15

create Corvin's Kitchen
  a room

  A small back kitchen with a range, a stone sink and a table. It is the only
  room in the house with nothing drawn on the walls. The shop is west.

create the range aka stone sink, sink
  a thing, singular, scenery
  in the Corvin's Kitchen

  The range is lit. The sink is dry.

create the kitchen table aka table
  a thing, singular, scenery
  in the Corvin's Kitchen

  One chair, one cup, and a great deal of table left over.

create the kettle
  a thing, singular, pourable
  in the Corvin's Kitchen

  A black kettle, kept just off the boil.

create the basin aka bowl
  a thing, singular, scenery, washbowl
  in the Corvin's Kitchen
  states: empty, steaming

  A white enamel basin, wide enough for a pair of hands.

  phrase detail while the basin is empty:
    It is empty.
  phrase detail while the basin is steaming:
    It is full of warm water.

create the Plan Loft
  a room

  Rolled plans are stacked to the rafters, tied and labelled by year. The
  recent ones are all the same thickness. The stair goes down.

create the rolled plans aka plans, rolls, labels
  a thing, plural, scenery
  in the Plan Loft

  Year after year of perfect lines. The labels go back eight years, and then
  there is one roll at the bottom with no label at all.

create the old chart aka chart, roll, harbour chart
  a thing, singular, readable, comes-back
  in the Plan Loft
  states: rolled, remembered

  A chart of the harbour.

  on the player reading, examining
    phrase chart-text
  end on

  after the player showing for Corvin
    phrase corvin-chart-first when the waiting slip is folded
    phrase corvin-chart-last when the waiting slip is shown
    change the old chart to remembered
    award corvin-persuaded when persuaded
  end after

  after the player giving for Corvin
    phrase corvin-chart-first when the waiting slip is folded
    phrase corvin-chart-last when the waiting slip is shown
    change the old chart to remembered
    award corvin-persuaded when persuaded
  end after

create Tibb
  a person, proper
  playable
  starts in the Issue Hall
  mood calm

  You are the page: fourteen, quick on stairs, and trusted with a trolley.

define phrase loose-spells-heard, cycling
  Somewhere in the library a book slams itself shut.
or
  Something thumps along the floor overhead, stops, and thumps back.
or
  There is a smell of scorching, then a hiss, then a smell of wet wool.
or
  A bang, a rush of wings, and somebody a long way off says "Shh!"
end phrase

define phrase corvin-draws, cycling
  Corvin's gloved hand goes back to the table and rules a line. He does not
  seem to have told it to.
or
  The grey glove dips the pen, and Corvin goes with it.
or
  Another perfect line. Corvin looks at it the way you look at a clock.
end phrase

define phrase threlkeld-hello, stopping
  "You are the page," says Madam Threlkeld. "You are four minutes late. I
  shall not fine you. I shall mention it." She squares a card on the desk.
  "Steady. Eight years. You will bring it home. But first there are five
  spells loose in this building, and you will shelve them."
or
  "Yes?" says Madam Threlkeld.
end phrase

define phrase index-hello, stopping
  "I am the index," says the cat. "Ask me about a thing and I will tell you
  where it is."
or
  "You again," says the index, not unkindly.
end phrase

define phrase pim-hello, stopping
  "Oh, good, it's you," says Pim. "It isn't Madam, is it? No. Good."
or
  "Hello again," says Pim.
end phrase

define phrase berrin-hello, stopping
  "Sit down if it's broken, stand up if it isn't," says Berrin Oake, and
  then sees your badge. "Oh. You're from the library."
or
  "Still in one piece?" says Berrin Oake.
end phrase

define phrase pim-confesses, stopping
  "I have to tell somebody," says Pim, all in one breath. "I was only
  mending it. I sneezed, and I must have sneezed something, because it was A
  Loud Noise and now it's a goose. Please don't tell Madam. Can you turn it
  back? Isn't there a word?"
or
  "It's still a goose," says Pim, before you can ask.
end phrase

define phrases en-US
  notice-text:
    A stiff cream card. "[strong:STEADY] is recalled. The bearer is a page of
    this library and is to be given it."
  card-text:
    In Madam Threlkeld's hand:{br}
    [em:Shelve from the brick towards the window.]{br}
    [em:A Small Fire stands first, against the brick, where it can do no
    harm.]{br}
    [em:Rain on Request stands next to it, in case.]{br}
    [em:Moths must not touch Rain on Request. Wet wings.]{br}
    [em:A Loud Noise goes last, by the window, and must not touch A Long Sleep.
    You would think this obvious.]
  charter-text:
    The library's rules, in brown ink. Most are about soup. The part on fines
    has been underlined: [em:Fines are reckoned in years, one for one. A year may
    be paid in kind. A year written down is a year kept, and the library keeps
    books.] You could look things up in it.
  slip-text:
    A library slip gone soft with folding. [em:Reserved: Steady. For: B. Oake,
    bonesetter. Purpose: setting small bones.] The date is eight years ago, less
    a week.
  steady-text:
    A small grey book, not much thicker than a hand. [em:Steady. For those who
    need to be, for as long as they need.]
  daybook-text:
    A fat book tied with string: one page for every day of eight years, in a
    neat small hand. [em:Rain. Drew the estuary. Did not return the spell.]
  chart-text:
    A chart of the harbour, dated eleven years ago, before he ever set foot in
    the library. The coast wavers a little where the hand did. Every boat has a
    different man in it. It is signed [em:Corvin, by hand.]
  nothing-to-return:
    You say the word, and nothing changes. That has never been anything but
    what it is.
  returning-at-what:
    The word wants something to be said to. Try casting returning on something.
  not-thanked:
    You thank it. It does no harm.
  pour-elsewhere:
    That is no place to pour hot water.
  nothing-to-pour:
    There is nothing in that to pour.
  goose-will-not:
    The goose explains, at a volume that lifts your hair, that it is not for
    carrying.
  glove-stuck:
    It does not come. You pull, and the skin comes with it, and Corvin says a
    word that is not in any of the library's books. Eight years of paste.
  glove-not-yours:
    One person has already put it on just for a minute.
  threlkeld-stops-you:
    "Five spells are loose in my library," says Madam Threlkeld, without
    looking up. "Shelve them in the Quiet Bay. Then you may have the street."
  fine-not-yet:
    You owe nothing today, and nobody pays Madam Threlkeld in advance.
  fine-no-years:
    "You are fourteen," says Madam Threlkeld. "You have not got eight to spare.
    I have looked." She waits. "The charter allows for payment in kind. It is
    upstairs, on the wall, where I am told pages can read it."
  fine-by-hand:
    Fines are paid into Madam Threlkeld's own hand. You would have to give it
    to her.
  nothing-due:
    "Nothing is due on that," says Madam Threlkeld, and turns it round to face
    you. "First the spell. Then the fine."
  fine-paid:
    Madam Threlkeld unties the string. She reads the first page, and the last,
    and eleven in between, chosen by a method she does not explain.

    "Eight years," she says. "All present. Every one of them says that he did
    not return the spell." She takes the pencil out of her hair. You did not
    know that it came out. She writes [strong:PAID] on the card, and under it a
    shelf-mark, because the library keeps books.

    By evening Steady has gone out again, for a fortnight, to B. Oake,
    bonesetter. Across the brook a man is drawing the harbour, slowly, with his
    own hand. The coast wavers. There is somebody in every boat.
  threlkeld-sends-you:
    "That is what quiet sounds like," says Madam Threlkeld. "Remember it. That
    is your notice. Over the brook, Tanner's Row, green door. Bring back the
    spell, and bring back the borrower's hand still on the borrower."
  threlkeld-names-the-fine:
    "Eight years late," says Madam Threlkeld. "The fine is eight years. I do
    not waive fines. Somebody will pay it, and I shall not pretend to you that
    it is nothing."
  threlkeld-takes-steady:
    Madam Threlkeld opens Steady, checks that every page is there, and stamps
    it. The stamp comes down like a door closing.
  threlkeld-steady:
    "Lent for a fortnight, to steady a hand. He has worn it ever since, and a
    spell that is never put down takes the shape of whatever it is doing. You
    will have to turn it back. Learn how before you go near him."
  threlkeld-corvin:
    "A good mapmaker who thought he was a bad one. I should have sent somebody
    in the first year. I have entered that against myself."
  threlkeld-fines:
    "One year for each year. It is the only coin people do not try to pass
    twice."
  threlkeld-fines-owed:
    "Eight years. In years, or in kind. The charter is upstairs. I will not
    explain it to you, because then I should be advising a borrower."
  threlkeld-shelving:
    "Five. Three on the trolley. One has gone to look at the light. One has not
    been seen since Pim was asked to mend it. The order is on the card in the
    Quiet Bay."
  threlkeld-shelved:
    "Five spells, five places. Thank you. I say that once a year."
  threlkeld-pim:
    "Pim is hiding something from me. I know what, but it is better for him if
    he says it."
  threlkeld-pim-settled:
    "I have had a note about a goose, with a drawing. I have fined him a
    minute. I am told that he was very pleased."
  threlkeld-goose:
    "I have heard no goose," says Madam Threlkeld, who does not lie. She lets
    a moment go by. "I have heard A Loud Noise."
  threlkeld-index:
    "It has been here longer than I have. It answers questions about where
    things are. Do not expect it to go and get them."
  threlkeld-charter:
    "Up the stair, off the gallery. Read all of it, not only the soup."
  threlkeld-rede:
    "The Rede of Returning turns a thing back into what it was. It is in the
    Dim End, below the Catalogue Room. It is particular about its light."
  threlkeld-berrin:
    "I do not discuss one borrower with another," says Madam Threlkeld. "You
    are not a borrower. Berrin Oake has been first in line for Steady for eight
    years, and has never once complained. I wish that she had."
  corvin-notice:
    Corvin reads the notice, and then reads it again as if it might have got
    kinder. "I know," he says. "I know it's late. I have known every day." He
    does not take off the glove.
  index-key-question:
    The index opens one eye. "Tell me something first," it says. "Are you
    looking for it, or do you want to find it?"
  index-key-told:
    "Good. People who are looking go on looking," says the index. "It is in
    your coat, in your garret, where you left it."
  index-washes-paw:
    "Then look," says the index, and washes a paw. After a while it adds, "You
    may ask me again when you want to find it."
  index-rede:
    "In the Dim End, below here, behind the gate. It is a shy book. It will
    not show itself in just any light. Try the light that falls through water."
  index-rede-read:
    "You have it in your head," says the index. "I can see it from here."
  index-goose:
    "A Loud Noise is in the Bindery," says the index, "being a goose. Somebody
    ought to say a word to it. It has to be the right one."
  index-noise:
    "It is a book again, and you know where, because you were there," says the
    index.
  index-where:
    "In {the place}," says the index, without opening its eyes. "At this
    moment. If you carry it about, I cannot answer for the next one."
  index-spells-loose:
    "All over the place," says the index. "Ask me about them one at a time."
  index-spells-shelved:
    "In the Quiet Bay, being quiet," says the index. "Well done. I shall sleep
    until spring."
  index-steady:
    "On the end of Corvin's right arm," says the index. "It has been a glove
    for seven of the eight years."
  index-steady-off:
    "Off," says the index. "At last. The rest of it is only carrying."
  index-corvin:
    "Over the brook, in the Map Shop. He keeps his own hand in there too, but
    he has not looked for it. Try the loft. Try the bottom of the pile."
  index-threlkeld:
    "At the desk," says the index. "Where else would the desk keep her?"
  index-pim:
    "In the Bindery, under a cloud. I mean that exactly. It was there on
    Tuesday."
  index-charter:
    "In the Charter Room, off the gallery. The part about fines is about
    halfway down. Hardly anyone gets past the soup."
  index-daybook:
    "Under Corvin's arm," says the index. "Eight years, one page a day. I call
    that a kind of catalogue."
  index-itself:
    "Here," says the index.
  index-purrs:
    You scratch the index behind the ear. Several drawers begin to hum.
  pim-goose:
    "It was a book when I started," Pim says. "There's a word that turns things
    back into what they were. It's in the Rede of Returning, and I'm not
    allowed in the stacks since the ladder."
  pim-goose-gone:
    "You did it," says Pim. "I'm writing Madam a note about it, with a
    drawing. I feel about a stone lighter."
  pim-paste:
    "Flour paste. It holds for a hundred years," says Pim, glad to be asked
    something he knows. "But it lets go in warm water. That's how you lift an
    old cover without tearing what's under it. Never pull. Soak."
  pim-returning:
    "The Rede. It's the blue one, right at the end of the stacks. People say
    the pages are blank. I think they just never took it anywhere nice."
  pim-threlkeld:
    "She's fair," says Pim. "That's what's so frightening."
  pim-steady:
    "Eight years on one hand? It'll be pasted on by now. The library glue gets
    into everything that a book does. You couldn't just pull it off."
  pim-accidents:
    "I sneeze when I'm worried, and a spell comes out," says Pim. "I'm not
    worried when nothing's a goose."
  pim-index:
    "It knew about the goose before I did," says Pim.
  pim-fills-silence:
    "It's very quiet," says Pim, which it is not. "Did I say about the goose?
    There's a word for it. In the stacks. I'm just saying."
  pim-goes-red:
    Pim goes red to the ears and tidies something that was tidy.
  pim-sneezes-toad:
    Pim sneezes. There is a smell of struck matches, and the paste pot is a
    toad.
  pim-sneezes-lace:
    Pim sneezes again, into his sleeve this time. The paste pot has a lace
    collar on.
  pim-sneezes-pot:
    Pim holds his breath until his eyes water. The paste pot goes back to being
    a paste pot, a little smugly.
  coat-key:
    You go through the pockets: a biscuit, some string, and a black key with a
    luggage label on it. You had wondered where that was. You take the key.
  coat-plain:
    Your winter coat. The pockets are empty now, except for the biscuit.
  rede-blank:
    Page after page of thick blue paper, and nothing on any of it. You have the
    feeling that it can see you squinting.
  rede-known:
    The words come up at once, in any light, now that you have met. You know
    them already. Cast returning on something.
  rede-soup:
    In the yellow light brown letters come up on the page, clear as anything.
    It is a recipe for lentil soup. It looks like a good one, but it is not
    what you came for, and you suspect the book of doing it on purpose.
  rede-read:
    You hold the book open under the glass. The moving light crosses the page,
    and where it crosses, words come up like fish. They are about how a thing
    remembers what it was, and how to ask it. You read them once and find that
    you cannot stop knowing them.

    You have learned Returning. To use it, cast returning on something.
  charter-fines:
    "Fines are reckoned in years, one for one. A year may be paid in kind. A
    year written down is a year kept, and the library keeps books."
  charter-soup:
    "No soup." There are eleven clauses about it.
  charter-lending:
    "A spell is lent and not given. Whoever has it in use has it on loan."
  charter-cat:
    "The index shall not be moved, contradicted or fed at the desk."
  berrin-gives-slip:
    Berrin Oake dries her hands for rather a long time. "I put my name down for
    that one," she says. "My left hand shakes. It's nothing for an arm or a
    leg. But a child's wrist has eight little bones in it, and I wanted to be
    steady for those." She takes a folded slip from her apron. "Eight years I've
    carried this. You have it. Perhaps he never knew that there was anyone
    behind him in the line."
  berrin-still-waiting:
    "I've waited eight years. I can wait until you've had your tea," says
    Berrin Oake. She says it lightly, now that she has said the other thing.
  berrin-corvin:
    "He lives across the street. He waves with his left," says Berrin Oake.
    "I used to wonder why."
  berrin-hand:
    "It does what it does," says Berrin Oake, and puts it in her pocket.
  berrin-hand-candid:
    She holds it out and lets you watch it shake. "I tell the children it's
    waving at them," she says.
  berrin-library:
    "They're honest over there," says Berrin Oake. "She writes to me every
    spring to say that it's still out."
  berrin-thanked-line:
    "What for?" says Berrin Oake, and is pleased all afternoon.
  corvin-hello:
    The man at the table does not turn round, but his right hand stops. "Are
    you from the library?" he says.
  corvin-again:
    "You're back," says Corvin, to the paper.
  corvin-library-yes:
    "I thought that you'd be older," says Corvin. "I've been expecting you for
    eight years, you see. I thought that they'd send somebody older."
  corvin-library-no:
    "You've got a badge on that says [strong:PAGE]," says Corvin. "It's kind of
    you, though."
  corvin-refuses:
    "I can't," says Corvin. "Ask me for the house. My own hand shook, before.
    Without this I'm a man who used to draw maps. And who's it hurting? Who
    else ever wanted it?" The glove picks up the pen.
  corvin-ashamed:
    "I know she's waiting," says Corvin. "I know it. But what would I be, with
    it gone? Show me one thing that this hand ever did by itself."
  corvin-tempted:
    "I could draw, once," says Corvin. "I'd nearly like to try. But it's only
    me that wants me to. If somebody needed it, now, that would be different."
  corvin-willing:
    "Yes," says Corvin. "Take it. Only it won't come off. I have tried, some
    nights. I think that it's stuck. If there were some way to soak it, in the
    kitchen..."
  corvin-after:
    "It's lighter," says Corvin, looking at his hand. "It shakes. I'd
    forgotten that it was mine."
  corvin-maps:
    "The line's perfect," says Corvin. "It always is. I haven't been surprised
    by a map in eight years."
  corvin-loft:
    "It's only old work up there. Look if you like," says Corvin. "The bottom
    of the pile's no good. That's from before."
  corvin-chart-known:
    "I'd forgotten the boats," says Corvin.
  corvin-berrin:
    "Across the street? I wave to her," says Corvin. "We've never spoken. She
    always looks as though she's about to ask me something."
  corvin-berrin-known:
    "Eight years," says Corvin. "And she waved [em:back]."
  corvin-daybook-refused:
    He tightens his elbow on it. "That's private. I put down every day what I
    drew, and that I hadn't taken it back. You can't have that and the glove as
    well."
  corvin-daybook-given:
    "Eight years, she'll want," says Corvin. "I haven't got them. I've only got
    this." He looks at the daybook, and then he holds it out. "Every day of
    them is in there. She may as well have them. I've finished with them."
  corvin-daybook-gone:
    "You've got all eight of them there," says Corvin. "Tell her I was sorry on
    most of the pages."
  corvin-paste:
    "The basin's in the kitchen, and the kettle's always on," says Corvin.
    "Help yourself."
  corvin-slip-first:
    Corvin reads the slip. He reads the date, and he turns to look through the
    window at the wooden hand across the street. "All this time?" he says.
    "Nobody said that there was somebody waiting." The pen has stopped. "But
    I'd be no use without it. You don't know what my own hand is like. There's
    nothing left to show that I ever had one."
  corvin-slip-last:
    Corvin reads the slip, with the harbour chart open beside him. "Small
    bones," he says. "And I've been using it on drains." He puts down the pen,
    and it takes him some time. "All right. She's to have it. But look, it's
    stuck fast. It would have to be soaked off, in something warm."
  corvin-chart-first:
    Corvin unrolls the chart and says nothing for a while. "That's my hand," he
    says. "It wobbles. I'd forgotten that I put people in the boats." Then the
    glove takes up the pen again. "It was good enough, wasn't it? But I've got
    used to this. And nobody else is asking for it, are they?"
  corvin-chart-last:
    Corvin unrolls the chart beside the slip and looks from one to the other.
    "That's my hand," he says. "It wobbles, and it's good." He puts down the
    pen, and it takes him some time. "All right. She's to have it. But look,
    it's stuck fast. It would have to be soaked off, in something warm."
  chair-scrapes:
    In the shop a chair scrapes back. Corvin has heard the water.
  corvin-gets-up:
    Corvin gets up from the table, for once without the pen, and goes towards
    the kitchen and the warm water.
  corvin-soaks:
    Corvin stands at the basin. He rolls up his sleeve and puts the gloved hand into the warm water.
    Nobody says anything. After a minute a grey edge lifts at the wrist, and
    then, a finger at a time, the paste lets go.
  corvin-asks-the-price:
    "There," says Corvin. His voice is not steady at all. "What will she want
    for it? Eight years, I suppose. Ask me about the fine when you're ready.
    I've got one thing that might do."

before the game starts
  change the player to Tibb
end before
