story
  title: The Court of Echoes
  id: e036-mirror-court
  story-version: 0.1.0
  ifid: 7C1E5B52-93A4-4B0F-8D77-2E6A1F0C3A36
  use scoring
    rank "Stranger" at 0
    rank "Petitioner" at 10
    rank "Envoy" at 30
    rank "Ambassador" at 50
  authors:
    The Sharpee Corpus
  description: A palace where nothing said is ever over.
  prologue:
    Four days upriver, and nobody has come out to meet the coach. The Low
    Marches have sent you for one thing: the queen's oath that the river
    gates will stand open. Without it the fields are dust by midsummer.

    They warned you about the palace. Whatever is said aloud here stays
    in the room it was said in. They did not say what that would be like.
    [voice:Is that the coach? Tell them we are not at home.] The words are
    hanging in the air beside your ear, and there is nobody there.
  on every turn while the queen is coming and not the queen is here
    move the queen here
    phrase queen-walks when not the player is in the Still Room
    phrase queen-enters-stillness when the player is in the Still Room

define browser classes
  voice

define sound bell-note

define sound court-breath
  heard: All round the room, faintly, the old voices stop to listen.

## Where the player and the keeper are standing.

define condition player-room: it is a resonant and the player is in it
define condition keeper-room: it is a resonant and the echo keeper is in it
define condition held-echo: it is a loose-echo and the player has it

define condition cellar-bitter: the player is in the Ice Cellar and the wind shutter is open
define condition at-the-door: the player is in the Door Lobby and the listening door is closed
define condition secret-ready: the sealed instructions is known and Lord Vesper is bargaining
define condition bell-answered: not the player is in the Moth Gallery and not the player is in the Still Room

## A room that holds on to what is said in it.

define trait resonant
  resonant states, reversible: hushed, voiced

  on the player listening
    phrase hanging-echo
    phrase sentence-hangs when the passing sentence is here
    phrase promise-hangs when the small promise is here
    phrase own-voice when it is voiced

## Talking to any of the court leaves your voice in the room, and lets go
## of whatever echo you were holding.

define trait courtier
  after the player asking or telling it about anything
    each player-room
      change the match to voiced
    each held-echo
      phrase echo-slips
    move the passing sentence to the Robing Room when the player has the passing sentence
    move the small promise to the Nursery when the player has the small promise

  after the player talking
    each player-room
      change the match to voiced
    each held-echo
      phrase echo-slips
    move the passing sentence to the Robing Room when the player has the passing sentence
    move the small promise to the Nursery when the player has the small promise

define trait loose-echo
  on the player taking
    phrase echo-taken

  on the player giving, showing, throwing, putting, inserting
    refuse echo-wont

  on the player listening
    phrase echo-words

## What the embassy cannot spare.

define trait keepsake
  on the player giving, throwing
    refuse not-to-give

define trait ringable
  on the player ringing
    play sound bell-note
    phrase bell-in-gallery when the player is in the Moth Gallery
    change the moth hanging to suspected when the player is in the Moth Gallery and the moth hanging is ordinary
    phrase bell-in-stillness when the player is in the Still Room
    phrase bell-comes-back when bell-answered

## Ways of treating a queen.

define trait sovereign
  on the player bowing
    phrase queen-nods when not the queen is offended
    phrase queen-mended when the queen is offended
    change the queen to withdrawn when the queen is offended and not the queen has the wooden top
    change the queen to warmed when the queen is offended and the queen has the wooden top

  on the player ordering while the queen is coming
    refuse queen-already-coming

  on the player ordering while the queen is not coming
    change the queen to offended
    change mood to angry
    phrase queen-affronted

  on the player inviting while the queen is coming
    refuse queen-already-coming

  on the player inviting while the queen is offended
    refuse queen-turned-away

  on the player inviting while the queen is withdrawn
    refuse queen-elsewhere

  on the player inviting while the moth hanging is not drawn
    refuse queen-asks-where

  on the player inviting while not the player has the oath
    refuse queen-asks-what

  on the player inviting while the player has the oath
    change the queen to coming
    phrase queen-rises

define action ringing
  grammar
    ring the target
  the target must be held
  default responses
    no answer:
      phrase does-not-ring

define action bowing
  grammar
    bow to the target
    bow before the target
    curtsey to the target
  the target must be visible
  default responses
    no answer:
      phrase bow-wasted

define action ordering
  grammar
    order or command the target
    order or command the target to follow me
    order or command the target to come with me
  the target must be visible
  default responses
    no answer:
      phrase not-yours-to-order

define action inviting
  grammar
    invite the target
    ask the target to follow me
    ask the target to come with me
    beckon to the target
    beckon the target
  the target must be visible
  default responses
    no answer:
      phrase invitation-wasted

extend action dropping
  grammar
    release the item
    say the item
    speak the item
    let go of the item
    free the item

extend action searching
  grammar
    look behind the target
    draw the target

create the Outer Palace
  a region

create the Inner Palace
  a region

  after the player entering, once
    phrase inner-air

create the Low Rooms
  a region

  after the player entering, once
    phrase low-air

create the Embassy Gate
  a room, resonant
  in the Outer Palace
  north to the Carp Court
  south to the Low Road

  Two stone posts and an iron gate that somebody has left open rather
  than come and open it. The palace begins to the north. South is the
  road you came by.

  phrase hanging-echo:
    [voice:Is that the coach? Tell them we are not at home.]

create some gateposts aka gate, posts, iron gate
  a thing, plural, scenery
  in the Embassy Gate

  Each post has a stone ear carved on it, worn shiny by visitors.

create the Low Road
  a room
  south to the Long Road Home

  You are outside. The road runs south between dry ditches to the Low
  Marches, four days off. The gate is still open to the north. Another
  step south and your embassy is over, with nothing to show for it.

create some ditches aka road
  a thing, plural of ditch, scenery
  in the Low Road

  They were full when you were a child.

create the Long Road Home
  a room

  Four days of dust.

  after the player entering
    lose went-home

create the Carp Court
  a room, resonant
  in the Outer Palace
  north to the Petitioners' Hall
  east to the Guest Lodging
  west to the Kitchen

  A square of wet flagstones round a fountain. Doors stand open to the
  east, where guests are put, and to the west, where there is a smell of
  burnt sugar. The petitioners' hall is north and the gate is south.

  phrase hanging-echo:
    [voice:One for the big one. One for the big one. One for the big one, and none for you.]

create a fountain aka water, basin
  a thing, singular, scenery
  in the Carp Court

  The basin is brim full. You try not to think about that.

create some carp aka fish
  a thing, plural of carp, scenery
  in the Carp Court

  Old, heavy, gold and silent. They must be the best-liked people here.

create the Guest Lodging
  a room, resonant
  in the Outer Palace

  A narrow bed, one candle, and a window onto a wall. Your trunk has been
  put down just inside the door by someone in a hurry. The court is west.

  phrase hanging-echo:
    [voice:Give them the small room. No, smaller.]

create a bed aka narrow bed, window, candle
  a thing, singular, scenery
  in the Guest Lodging

  It would do for a short ambassador on a short visit.

create a trunk
  a container, singular, scenery, openable, starts closed
  in the Guest Lodging

  Your own trunk, with the river of the Marches painted on the lid.

create some sealed instructions aka instructions, orders, seal
  a thing, plural of sealed instruction, openable, starts closed, keepsake
  in the trunk
  states: sealed, known

  A folded sheet from the council of the Low Marches, addressed to you,
  to be read when you arrive.

  on the player reading, opening
    change the sealed instructions to known
    phrase instructions-read

  phrase detail while the sealed instructions is sealed:
    The seal is unbroken.

  phrase detail while the sealed instructions is known:
    The seal is broken, and you know what it says: the Marches have no army.

create a salt casket aka casket, salt, gift
  a thing, singular
  in the trunk

  Salt from the Marches, in a box of bog oak. It is the best thing your
  country makes, and it looks like what it is.

create the Kitchen
  a room, resonant
  in the Outer Palace
  down to the Ice Cellar

  Copper pans, a long table, a fire nobody is watching. The cooks have
  gone to argue somewhere else and left the argument here. Steps go down
  to the ice, and the court is east.

  phrase hanging-echo:
    [voice:Not that pan. Not that pan. What did I say about that pan?]

create some copper pans aka pans, table, fire
  a thing, plural of copper pan, scenery
  in the Kitchen

  One of them is evidently that pan.

create a honey cake aka cake
  a thing, singular
  in the Kitchen

  A square of honey cake, still warm, and nobody's name on it.

create the Ice Cellar
  a room, resonant
  in the Low Rooms

  A brick vault stacked with river ice under straw. A shutter in the far
  wall gives on to the mountain. The kitchen is back up the steps.

  phrase hanging-echo:
    [voice:Shut that shutter. You could freeze the breath in your mouth.]

create a river ice aka ice, straw, blocks
  a thing, singular, scenery
  in the Ice Cellar

  Blocks as long as a man, cut from water that should have come south.

create a wind shutter aka shutter
  a thing, singular, scenery, openable, starts closed
  in the Ice Cellar

  An oak shutter as thick as your arm, there to let the mountain in.

  phrase detail while the wind shutter is open:
    The wind comes through it like a blade. Your breath falls as frost.

  phrase detail while the wind shutter is closed:
    With it shut, the cellar is merely cold.

create the Petitioners' Hall
  a room, resonant
  in the Outer Palace
  north to the Door Lobby
  east to the Robing Room

  Benches run down both sides, dented by three hundred years of waiting.
  The way on is north. A curtained arch opens east, and the carp court is
  south.

  phrase hanging-echo:
    [voice:Next week. Next week. Come back next week.]

create some benches aka bench
  a thing, plural of bench, scenery
  in the Petitioners' Hall

  Someone has scratched a tally on one of them, and given up at ninety.

create the Robing Room
  a room, resonant
  in the Outer Palace

  Stiff old court robes stand about on wooden shoulders, like guests who
  have been told to wait. The arch back to the hall is west.

  phrase hanging-echo:
    [voice:Breathe in, your grace.]

create some court robes aka robes, robe, wooden shoulders
  a thing, plural of court robe, scenery
  in the Robing Room

  One is a girl's, cut down from a woman's. A new queen's, made in a hurry.

create a passing sentence aka sentence
  a thing, singular, loose-echo
  in the Robing Room
  score door-spoken worth 10

  There is nothing to see. In the mouth it feels like a warm coin, and it
  is not in your voice.

  phrase echo-words:
    [voice:Let them in. They have come a long way.] It is the queen, years
    younger, and she means it.

  on the player dropping
    phrase door-hears when at-the-door
    phrase sentence-too-old when cellar-bitter
    phrase echo-goes-home when not at-the-door and not cellar-bitter

  after the player dropping
    award door-spoken when at-the-door
    change the listening door to open when at-the-door
    move the passing sentence to the Robing Room

create the Door Lobby
  a room, resonant
  in the Outer Palace
  north to the Mirror Court through the listening door

  A bare little lobby in front of a very large door. There is no handle,
  no keyhole and no porter. The hall is south.

  phrase hanging-echo:
    [voice:It only listens to her, you know.]

create a listening door aka door, bronze ears, ears
  a door, singular, openable, starts closed

  Bronze, and covered from top to bottom with small bronze ears.

  on the player opening while the listening door is closed
    refuse door-is-listening

  on the player closing while the listening door is closed
    refuse door-already

  on the player closing while the listening door is not closed
    refuse door-stays

create the Mirror Court
  a room, resonant
  in the Inner Palace
  north to the Throne Room
  west to the Colonnade
  east to the Moth Gallery

  A square open to the sky and walled with mirrors, so that you arrive
  from every side at once. Doorways between the glasses lead north, west
  and east, and the bronze door is south.

  phrase hanging-echo:
    [voice:Which one is the ambassador? The one that looks sorry.]

create some mirrors aka mirror, glasses
  a thing, plural of mirror, scenery
  in the Mirror Court

  Forty of you look back. Not one of them says anything, which is a relief.

create the Throne Room
  a room, resonant
  in the Inner Palace
  east to the Queen's Closet

  A long blue room with one chair in it. High on the west wall there is
  an iron grille with darkness behind it. A small door leads east, and
  the mirrors are south.

  phrase hanging-echo:
    [voice:I promise], says the air, and then, where the rest should be, there
    is a clean cut edge.

create a throne aka chair
  a thing, singular, scenery
  in the Throne Room

  Plain oak, and too big for whoever sits in it.

create an iron grille aka grille
  a thing, singular, scenery
  in the Throne Room

  A square of ironwork near the ceiling. You have the feeling of an ear.

create the Queen's Closet
  a room, resonant
  in the Inner Palace
  up to the Nursery

  A small room with a desk in it. Every sheet on the desk begins in the
  same hand and stops after a word or two. A stair winds up, and the
  throne room is west.

  phrase hanging-echo:
    [voice:I had it a moment ago. I had it on the tip of my]

create a desk aka sheets, sheet, papers
  a thing, singular, scenery
  in the Queen's Closet

  "I give." "That the." "As long." Nobody can finish a sentence whose
  words have been carried off.

create the Nursery
  a room, resonant
  in the Inner Palace

  A cot, a rocking horse with no ears, and a round window full of sky.
  The dust is thick, and there are no footprints in it but yours. The
  stair goes down.

  phrase hanging-echo:
    [voice:And then the fox said, no, YOU go to bed.]

create a cot aka horse, rocking horse, round window
  a thing, singular, scenery
  in the Nursery

  Very small, for someone who was going to be a queen.

create a wooden top aka top, toy
  a thing, singular
  in the Nursery

  A painted spinning top. The paint has worn off where a thumb went.

create a small promise aka promise
  a thing, singular, loose-echo
  in the Nursery
  score promise-frozen worth 10

  There is nothing to see. It sits on the tongue like a sweet, and it is
  a child's.

  phrase echo-words:
    [voice:I give my word.] A child, very serious, making the first promise of
    her life.

  on the player dropping
    phrase promise-freezes when cellar-bitter
    phrase promise-not-cold when the player is in the Ice Cellar and not cellar-bitter
    phrase echo-goes-home when not the player is in the Ice Cellar

  after the player dropping
    award promise-frozen when cellar-bitter
    move the small bead to the player when cellar-bitter
    remove the small promise when cellar-bitter
    move the small promise to the Nursery when not cellar-bitter

create a small bead
  a thing, singular, keepsake

  A bead of white glass. Held to the ear, it says [voice:I give my word.]

  on the player taking while the small bead is in the oath frame
    refuse bead-holds

  on the player putting the oath frame
    phrase first-notch

  after the player putting the oath frame
    change the oath frame to begun

create the Colonnade
  a room, resonant
  in the Inner Palace
  north to Vesper's Cabinet
  west to the Library of Breath
  south to the Music Room
  down to the Sweeping Room

  Pillars in pairs, and between each pair a scrap of old gossip. Doors
  lead north, west and south, a narrow stair goes down, and the mirrors
  are east.

  phrase hanging-echo:
    [voice:She said what? In front of whom?]

create some pillars aka pillar
  a thing, plural of pillar, scenery
  in the Colonnade

  Good for standing behind. They have been stood behind a great deal.

create Vesper's Cabinet
  a room, resonant
  in the Inner Palace
  up to the Listening Loft

  Shelves to the ceiling, and on the shelves stoppered jars, hundreds of
  them, all murmuring. A ladder goes up through a hatch. The colonnade is
  south.

  phrase hanging-echo:
    [voice:Forever], says a jar. [voice:On my honour], says another. [voice:Cross my heart.]

create some jars aka jar, shelves, shelf, labels
  a thing, plural of jar, scenery
  in the Vesper's Cabinet

  Each has a label in a neat brown hand: who, where, what it was worth.
  A whole shelf is marked only with a small crown.

  on the player listening
    phrase jar-murmur

  on the player taking
    refuse jars-not-yours

create the Listening Loft
  a room, resonant
  in the Inner Palace

  A low space under the roof with a cushion in it, and beside the cushion
  an iron grille. The ladder goes back down.

  phrase hanging-echo:
    Nothing hangs here. Someone keeps this room very clean.

create a spy grille aka grille, cushion
  a thing, singular, scenery
  in the Listening Loft

  You are looking straight down on the throne. A person lying here could
  hear a promise drawn in, before it was spoken, and be downstairs with a
  jar before it had cooled. She could swear nothing in that room and keep it.

create the Library of Breath
  a room, resonant
  in the Inner Palace

  No books. Instead there are rows of little brass funnels in the wall,
  each with something said into it long ago. The colonnade is east.

  phrase hanging-echo:
    A funnel at your elbow says, [voice:On oaths. An oath has three parts, and
    they go in the order you would say them: who gives it, what is given, and
    for how long.]

create some brass funnels aka funnels, funnel
  a thing, plural of brass funnel, scenery
  in the Library of Breath

  You could listen here for a year. The one about oaths is worn bright.

create the Music Room
  a room, resonant
  in the Inner Palace

  A harp under a sheet, and chairs in a half circle. The last note anyone
  played is still here, getting no fainter. The colonnade is north.

  phrase hanging-echo:
    One note, high and held. Under it: [voice:Play the slow one again.]

create a harp aka sheet, chairs
  a thing, singular, scenery
  in the Music Room

  The strings shiver a little when you breathe.

create the Sweeping Room
  a room, resonant
  in the Low Rooms

  Here the echo keeper empties his pan. The sweepings of the whole palace
  lie in a soft grey heap that whispers when you walk past. The stair
  goes up.

  phrase hanging-echo:
    Hundreds of voices, all at once, too worn to make out. It sounds like rain.

create a grey heap aka heap, sweepings
  a thing, singular, scenery
  in the Sweeping Room

  Good mornings, mostly. Nobody ever comes back for those.

create the Moth Gallery
  a room, resonant
  in the Inner Palace
  south to the Chapel of Oaths
  east to the Walled Garden
  north to the Still Room while the moth hanging is drawn

  A long gallery with three tall hangings on its north wall: a heron, a
  stag and a moth. The chapel is south, a glass door leads east to a
  garden, and the mirrors are west.

  phrase hanging-echo:
    [voice:I swear there used to be another door in here.]

create a heron hanging aka heron
  a thing, singular, scenery
  in the Moth Gallery

  A grey heron, up to its knees in silver thread.

  on the player searching, pulling
    phrase heron-plaster

create a stag hanging aka stag
  a thing, singular, scenery
  in the Moth Gallery

  A stag looking over its shoulder at whoever is looking.

  on the player searching, pulling
    phrase stag-plaster

create a moth hanging aka moth
  a thing, singular, scenery
  in the Moth Gallery
  states: ordinary, suspected, drawn
  score stillness-found worth 10

  A moth with its wings spread, sewn in white on white. Of the three it
  is the only creature that makes no noise.

  on the player searching, pulling while the moth hanging is ordinary
    refuse moth-plaster

  on the player searching, pulling while the moth hanging is drawn
    refuse moth-already

  on the player searching, pulling while the moth hanging is not drawn
    change the moth hanging to drawn
    award stillness-found
    phrase moth-opens

  phrase detail while the moth hanging is drawn:
    It is hooked back, and there is a doorway behind it.

create the Still Room
  a room
  in the Inner Palace

  Four walls of packed wool, and a floor of cork. Your footsteps stop at
  your feet. Nothing said in here has ever stayed. The gallery is south.

  on the player listening
    phrase real-silence

create some wool walls aka wool, walls, cork
  a thing, plural of wool wall, scenery
  in the Still Room

  Somebody built this for the only luxury the palace lacks.

create a grey bead
  a thing, singular, keepsake
  in the Still Room
  score oath-joined worth 10

  A bead of river-grey glass. Held to the ear, it says [voice:as long as the
  river runs.] The queen must have hidden it here herself.

  on the player putting the oath frame while the green bead is not in the oath frame
    refuse grey-rolls-out

  on the player putting the oath frame while the green bead is in the oath frame
    phrase third-notch

  after the player putting the oath frame
    remove the small bead
    remove the green bead
    remove the grey bead
    change the oath frame to entire
    move the oath to the player
    award oath-joined

create a green bead
  a thing, singular, keepsake

  A bead of green glass. Held to the ear, it says [voice:that the river gates
  shall stand open.]

  on the player taking while the green bead is in the oath frame
    refuse bead-holds

  on the player putting the oath frame while the small bead is not in the oath frame
    refuse green-rolls-out

  on the player putting the oath frame while the small bead is in the oath frame
    phrase second-notch

  after the player putting the oath frame
    change the oath frame to halfway

create an oath aka rod, glass rod
  a thing, singular

  One rod of glass, white and green and grey. Held to the ear, it says the
  whole of it in a queen's voice, at three different ages.

  on the player giving the oath to the queen while the queen is in the Throne Room
    refuse oath-not-here

  on the player giving the oath to the queen while the queen is not in the Still Room
    refuse oath-not-yet

  on the player giving the oath to the queen while the queen is in the Still Room
    phrase oath-taken-up

  after the player giving the oath to the queen
    phrase ninian-own-words when Ninian feels trusts toward the player
    win oath-spoken

  on the player throwing
    refuse not-to-give

  on the player giving the oath to Lord Vesper
    refuse vesper-wants-terms

  on the player giving the oath to Ninian
    refuse not-to-give

  on the player giving the oath to the echo keeper
    refuse not-to-give

create the Chapel of Oaths
  a room, resonant
  in the Inner Palace

  A round white chapel, empty but for a bronze frame on a block of stone.
  The gallery is north.

  phrase hanging-echo:
    [voice:I will], and [voice:I will], and [voice:I will], round and round the wall.

create an oath frame aka frame, notches, notch, stone
  a container, singular, scenery
  in the Chapel of Oaths
  holds 4
  states: bare, begun, halfway, entire

  A bronze frame with three notches in a row. Under them are cut three
  words: WHO, WHAT, HOW LONG.

create the Walled Garden
  a room, resonant
  in the Inner Palace
  up to the Belvedere

  Clipped yew, gravel, and a bench facing the wall. Steps climb to a
  little tower, and the gallery is west.

  phrase hanging-echo:
    [voice:Not here], somebody whispers. [voice:Even the hedge remembers.]

create a yew aka hedge, garden bench, gravel
  a thing, singular, scenery
  in the Walled Garden

  Cut into the shape of people keeping their mouths shut.

create the Belvedere
  a room, resonant
  in the Inner Palace

  From up here you can see the river, wide and slow, and the great gates
  across it, shut. Below the gates there is a brown line, and that is your
  country. The steps go down.

  phrase hanging-echo:
    [voice:One day I shall open them], says a child, a long way off.

create some river gates aka gates, river
  a thing, plural of river gate, scenery
  in the Belvedere

  They have not moved since the old queen's time.

create the queen aka her majesty, majesty
  a person, scenery, courtier, sovereign
  pronouns she
  in the Throne Room
  mood sad
  temperament duty over fear
  states, reversible: withdrawn, warmed, offended, coming
  feels likes Ninian
  feels wary of Lord Vesper

  About sixty, very upright, with ink on her fingers. Her mouth opens, and
  closes, and she looks away.

  influence majesty, passive, room
    makes mood calm
    phrase majesty-felt on witnessed

  default responses
    no answer:
      phrase queen-no-words

  on the player talking
    phrase queen-no-words

  on the player giving the wooden top while the queen is offended
    refuse queen-wont-look

  on the player giving the wooden top while the queen is not offended
    phrase queen-takes-top

  after the player giving the wooden top
    change the queen to warmed
    change mood to content
    play sound court-breath

  phrase present:
    The queen is here, very upright, saying nothing.

  phrase detail while the queen is warmed:
    She is holding the wooden top, and her thumb has found its old place.

  phrase detail while the queen is offended:
    She has turned her chair a hand's breadth away from you.

define topics for the queen
  about "oath", "her oath", "treaty":
    phrase queen-on-oath
  about "river gates", "gates", "river", "marches":
    phrase queen-on-gates
  about "vesper", "lord vesper":
    phrase queen-on-vesper
  about "ninian", "page":
    phrase queen-on-ninian
  about "promises", "promise", "her promises", "words":
    phrase queen-on-promises
  about "silence", "still room", "silent room", "moth":
    phrase queen-on-silence

create Lord Vesper aka vesper, lord
  a person, courtier, very vain, cunning, curious
  pronouns he
  in the Vesper's Cabinet
  mood content
  never breaks a promise
  score promise-bought worth 10
  states: bargaining, paid

  A slender man in brown velvet, with his head on one side. He looks at
  your mouth when you speak, not your eyes.

  goal hear-the-oath, high
    active when the oath frame is entire
    move to the Listening Loft

  on the player giving
    refuse vesper-no-gifts

  on the player talking
    phrase vesper-greets

  default responses
    no answer:
      phrase vesper-tastes

define topics for Lord Vesper
  about "promises", "promise", "queen's promises", "bead", "beads", "price", "trade", "jars", "gates" while Lord Vesper is paid:
    refuse vesper-paid-already
  about "promises", "promise", "queen's promises", "bead", "beads", "price", "trade", "jars", "gates" while Lord Vesper is not paid:
    phrase vesper-names-price
    Lord Vesper asks the-price
  about "secret", "secrets", "my secret", "instructions", "army", "no army":
    phrase vesper-had-it when Lord Vesper is paid
    phrase vesper-laughs when Lord Vesper is bargaining and not secret-ready
    phrase vesper-pays when Lord Vesper is bargaining and secret-ready
    award promise-bought when secret-ready
    move the green bead to the player when secret-ready
    change Lord Vesper to paid when secret-ready
  about "queen":
    phrase vesper-on-queen
  about "ninian", "page":
    phrase vesper-on-ninian
  about "oath", "sale", "terms" while not the player has the oath:
    refuse vesper-no-oath
  about "oath", "sale", "terms" while the player has the oath:
    phrase vesper-bids
    Lord Vesper asks the-sale

define exchange the-price for Lord Vesper
  answer "secret", "my secret", "yes", "army", "no army":
    phrase vesper-laughs when Lord Vesper is bargaining and not secret-ready
    phrase vesper-pays when Lord Vesper is bargaining and secret-ready
    award promise-bought when secret-ready
    move the green bead to the player when secret-ready
    change Lord Vesper to paid when secret-ready
  answer "no", "nothing", "never":
    phrase vesper-patient

define exchange the-sale for Lord Vesper
  answer "yes", "sold", "aye":
    lose oath-sold
  answer "no", "never":
    phrase vesper-patient

create Ninian aka page, boy
  a person, courtier
  pronouns he
  in the Petitioners' Hall
  mood nervous
  feels devoted to the queen
  feels dislikes toward Lord Vesper
  knows the-theft, witnessed, certain
  feels wary of the player

  A page of eleven or twelve in a coat with too many buttons. He listens
  before he speaks, as if choosing from a shelf.

  goal follow-her, medium
    active when the queen is coming and Ninian feels trusts toward the player
    move to the Moth Gallery

  on the player giving the honey cake
    phrase ninian-eats

  after the player giving the honey cake
    change feeling toward the player to trusts
    change mood to content

  on the player talking
    phrase ninian-greets-warily when not Ninian feels trusts toward the player
    phrase ninian-greets-warmly when Ninian feels trusts toward the player

  default responses
    no answer:
      phrase ninian-shrugs

define manner for Ninian
  when not Ninian feels trusts toward the player:
    beat "He says it to his buttons."
    beat "He glances at the ceiling first."
  when Ninian feels trusts toward the player:
    beat "He licks honey off his thumb."
    beat "He does the voice, too, and does it well."

define topics for Ninian
  about "queen":
    phrase ninian-on-queen
  about "vesper", "lord vesper", "promises", "words", "thief":
    phrase ninian-holds-back when not Ninian feels trusts toward the player
    phrase ninian-on-vesper when Ninian feels trusts toward the player
  about "door", "listening door", "sentence":
    phrase ninian-on-door
  about "echoes", "echo", "voices", "palace":
    phrase ninian-on-echoes
  about "secret", "secrets", "price":
    phrase ninian-holds-back when not Ninian feels trusts toward the player
    phrase ninian-on-secrets when Ninian feels trusts toward the player
  about "nursery", "top", "child", "childhood":
    phrase ninian-holds-back when not Ninian feels trusts toward the player
    phrase ninian-on-nursery when Ninian feels trusts toward the player
  about "ice", "cellar", "glass", "beads", "shutter":
    phrase ninian-on-ice
  about "himself", "ninian", "his voice":
    phrase ninian-on-himself

create the echo keeper aka keeper, sweeper
  a person, scenery, listener, courtier, patrol with wait-turns 3
  route
    the Sweeping Room
    the Colonnade
    the Mirror Court
    the Throne Room
    the Mirror Court
    the Moth Gallery
    the Chapel of Oaths
    the Moth Gallery
    the Mirror Court
    the Colonnade
  pronouns he
  in the Sweeping Room
  mood calm
  never steals
  never betrays a confidence
  carries the handbell

  An old man in felt slippers, with a long soft broom and a pan. A bell
  hangs from his belt.

  phrase present:
    The echo keeper is here, sweeping.

  on the player giving
    refuse keeper-no-gifts

  on the player talking
    phrase keeper-greets

  default responses
    no answer:
      phrase keeper-sweeps-on

  after hearing the bell-note
    phrase keeper-cocks-head when the echo keeper is here

  when the echo keeper moves
    phrase keeper-arrives when the echo keeper is here

  on every turn
    each keeper-room
      change the match to hushed

define topics for the echo keeper
  about "bell", "handbell", "his bell":
    phrase keeper-has-lent when not the echo keeper has the handbell
    phrase keeper-lends when the echo keeper has the handbell
    the echo keeper gives the handbell to the player when the echo keeper has the handbell
  about "echoes", "echo", "words", "sweepings", "promises", "promise":
    phrase keeper-principle
  about "rooms", "round", "silence", "still room", "quiet", "sweeping":
    phrase keeper-on-stillness
  about "vesper", "lord vesper":
    phrase keeper-on-vesper
  about "queen", "oath", "beads":
    phrase keeper-on-queen

create a handbell aka bell
  a thing, singular, ringable, keepsake

  A small brass bell with a felt-wrapped handle.

  on the player asking the echo keeper for the handbell
    phrase keeper-has-lent when not the echo keeper has the handbell
    phrase keeper-lends when the echo keeper has the handbell
    move the handbell to the player

create a broom aka pan
  a thing, singular, scenery
  in the Sweeping Room

  A spare. It is as soft as a cat.

create a letter of credence aka letter, credence
  a thing, singular of letters of credence, keepsake

  It says that you speak for the Low Marches, and asks that you be heard.
  In this house that is a dangerous thing to ask.

create a river sash aka sash
  a thing, singular, wearable

  A sash of river-green silk, for ambassadors. It was made for somebody
  wider.

create the ambassador
  a person
  playable
  starts in the Embassy Gate
  carries the letter of credence
  wears the river sash

  You have travelled four days in a coach, and it shows.

define phrase keeper-arrives, cycling
  The echo keeper comes in on his felt slippers and begins to sweep. A few
  words skitter ahead of the broom and are gone.
or
  The echo keeper shuffles in, broom first, and the room grows quieter
  behind him.

define phrase jar-murmur, cycling
  You put an ear to a jar. [voice:You have my word], it says, over and over, like
  a fly at a window.
or
  You try another. [voice:I never said that.]
or
  You try one with a crown on the label. It is empty. No: it is holding its
  breath.

define phrase ninian-greets-warily, cycling
  "As the chamberlain says," Ninian offers, "'Wait there, please.'"
or
  "As the cook says, 'Mind your feet.'"

define phrases en-US
  hanging-echo:
    Nothing hangs here but the usual rustle.
  own-voice:
    And, a little to one side, your own voice, still politely asking.
  sentence-hangs:
    Clearest of all, the queen's voice: [voice:Let them in. They have come a long way.]
    It is close enough to take.
  promise-hangs:
    And a child, close by: [voice:I give my word.] It is close enough to take.
  echo-taken:
    You close your mouth over it. It hums against your teeth. You had better
    not speak to anyone until you have let it go.
  echo-wont:
    It is only a voice. You can carry it, or you can let it go.
  echo-words:
    It hums.
  echo-slips:
    As you open your mouth, the echo you were holding slips out and flies
    home to its own room.
  echo-goes-home:
    You open your mouth and let it go. The room hears it out politely.
    Then it flies back where it came from.
  door-hears:
    You open your mouth, and the queen says, years younger, [voice:Let them in.
    They have come a long way.] Every small bronze ear turns toward you. The
    door swings open, and stays so. The sentence flies home.
  sentence-too-old:
    You let it go into the freezing wind. The frost feels along it for an
    edge, but it was said to the whole household and has gone soft with use.
    It drifts home.
  door-is-listening:
    There is nothing to push or turn. All its ears are cocked, waiting for
    one voice, and it is not yours.
  door-already:
    It could not be more closed.
  door-stays:
    It was told to let you in, and it is still doing it.
  promise-freezes:
    You open your mouth over the wind. [voice:I give my word], says the child, and
    the words go white, and shrink, and drop into your palm with a click. You
    are holding a small bead of glass.
  promise-not-cold:
    You let the promise go. It smokes a little in the cold, and for a moment
    you can nearly see it. But the air in here is not bitter enough, with the
    shutter closed, and it slips away home.
  instructions-read:
    You break the seal. "Tell her that if the gates stay shut we shall come and
    open them. You should know, and must tell no one, that this is not true.
    There is no army. There are eleven of us and a cart." It is a secret, then,
    and nobody has ever said it aloud in this palace.
  not-to-give:
    That is not a thing you can afford to hand away.
  does-not-ring:
    That will not ring.
  bell-in-gallery:
    The bell sounds, small and very clear. The note runs down the gallery. It comes back from the heron. It comes back
    from the stag. From behind the moth it does not come back at all.
  bell-in-stillness:
    You see the bell swing. The sound is over before it has begun.
  bell-comes-back:
    The bell sounds, small and very clear, and comes back from every wall, one after another, and then from the
    ceiling.
  heron-plaster:
    You lift the heron aside. Plaster, solid and cold.
  stag-plaster:
    You lift the stag aside. Plaster, solid and cold.
  moth-plaster:
    You lift the moth aside. Plaster, just like the others. If there is any
    difference between these walls, it is not one for the eyes.
  moth-opens:
    You lift the moth and lean on the plaster where the sound went in and did
    not come out. It is not plaster. It is painted wool, and it folds away from
    a low doorway to the north.
  jars-not-yours:
    Every jar is numbered. He would know before you reached the door, and he
    would know what you had said on the way.
  moth-already:
    The hanging is already hooked back. The doorway is north.
  real-silence:
    Nothing. Not even the last thing you said. It is the first real silence
    you have heard since the gate.
  bead-holds:
    It has found its place in the sentence and will not leave it.
  first-notch:
    The white bead drops into the first notch. [voice:I give my word], says the
    frame, and waits.
  second-notch:
    The green bead drops in beside the white. [voice:I give my word that the river
    gates shall stand open], says the frame, and still waits.
  third-notch:
    The grey bead drops into the last notch. The three run together like
    drops on a window, and the frame lets go of a single rod of glass. You
    catch it. It is an oath, whole, and it wants only the person who gave it.
  green-rolls-out:
    [voice:That the river gates shall stand open], says the frame, to nobody, on
    behalf of nobody. It is not the start of anything. The bead rolls back
    into your hand.
  grey-rolls-out:
    [voice:As long as the river runs], says the frame, and stops. What is? The bead
    rolls back into your hand.
  inner-air:
    The door is behind you. The air is thicker on this side, and closer to
    the ear: three hundred years of people being careful what they said.
  low-air:
    Down here the voices are fainter, and older, and colder.
  went-home:
    You go home. The council hears you out in silence, a plain, ordinary silence,
    with nothing in it. By midsummer the ditches have cracked.
  bow-wasted:
    You bow. It is not noticed.
  not-yours-to-order:
    You have no one here to order about.
  invitation-wasted:
    That invitation is not taken up.
  majesty-felt:
    Even the air is careful round her.
  queen-no-words:
    The queen opens her mouth. You can see the shape of a word, but there is
    nothing in it. She spreads her inky hands.
  queen-nods:
    You bow. The queen inclines her head by the width of a coin.
  queen-mended:
    You bow, low, and stay down until you hear the chair creak. She has turned
    it back toward you. The matter is closed.
  queen-affronted:
    You tell a queen what to do. Every old voice in the room draws in its
    breath. She turns her chair a hand's breadth away. It would take a proper
    bow to mend that.
  queen-turned-away:
    She does not see you. You have been rude, and not yet bowed.
  queen-elsewhere:
    She looks through you, as you might look through a window at rain. She has
    nothing left of her own to come back for.
  queen-asks-where:
    She half rises. Then she looks up at the grille, and all round at the
    listening walls, and lifts her empty hands. Where?
  queen-asks-what:
    She half rises, looks at your hands, and sits down again. You have
    nothing yet for her to say.
  queen-already-coming:
    She is already on her feet, and waiting for you to lead.
  queen-rises:
    You ask whether her majesty would care to walk as far as the moth. You
    say it to the floor, so that she can refuse. She considers it. Then she
    gets up, and takes your arm.
  queen-walks:
    The queen comes after you, one hand on the wall.
  queen-enters-stillness:
    The queen stoops through the little doorway. She stands and listens to
    nothing at all, and her shoulders come down. She holds out her hand to
    you, palm up.
  queen-wont-look:
    She will not look at it, or at you. You have been rude, and not yet bowed.
  queen-takes-top:
    You hold out the top. The queen looks at it for a long time. Then she
    takes it, and her thumb goes to the worn place, and for the first time
    she looks straight at you.
  queen-on-oath:
    She lays one hand flat on her chest, then opens it, to show you it is
    empty. She holds up three fingers, and moves them apart.
  queen-on-gates:
    She pushes both hands slowly outward, like someone opening something
    heavy. She would do it. She cannot say so.
  queen-on-vesper:
    She cups a hand behind one ear, and with the other hand puts a stopper in
    the air.
  queen-on-ninian:
    She holds her palm at the height of a boy's head, and nearly smiles.
  queen-on-promises:
    She points up, to where a child might sleep. Then at the grille, and makes
    a fist. Then somewhere to the east, and puts a finger to her lips.
  queen-on-silence:
    She folds her two hands together at the thumbs and moves them like wings.
  oath-not-here:
    She reaches for it, and stops, and looks up at the grille. If she says it
    in here it will not be hers for as long as it takes to climb down a ladder.
    She closes your fingers over it again.
  oath-not-yet:
    She looks round at the listening walls and shakes her head. Not where the
    air keeps things.
  oath-taken-up:
    You put the glass into her hand, and it is gone, like ice in warm water.
  oath-spoken:
    "I give my word," says the queen, "that the river gates shall stand open,
    as long as the river runs."

    It does not hang in the air. It does not stay in the room. It is simply
    said, and she is the one who said it. She puts a hand to her throat. "Oh,"
    says the queen. "There I am."

    From the belvedere, that evening, you can see the water going home.
  ninian-own-words:
    There is a shuffle in the doorway, and a coat with too many buttons. "I,"
    says Ninian. He stops, and looks for whose it is, and it is nobody's.
    "I followed you," he says. "I wanted to hear."
  vesper-greets:
    "Ambassador." Lord Vesper lets the word stand a moment, admiring it. "One
    hears so few new voices. Do ask me something. My promises are what people
    generally come about."
  vesper-tastes:
    "Hm," says Vesper, as if he had been given a rather ordinary biscuit.
    "Say something else."
  vesper-no-gifts:
    "Things," says Vesper kindly, and does not put out his hand. "I don't
    collect things."
  vesper-names-price:
    "The queen's? I have several. There's a green one about some gates that you
    would like. My price is a secret. Not court gossip, I have all that. I want
    something that has never once been said aloud in this palace. Have you
    such a secret?"
  vesper-laughs:
    Vesper laughs, very prettily. "You don't know one. I can hear it in your
    voice. A real one, ambassador, the kind that comes under a seal."
  vesper-pays:
    You tell him. There is no army. Eleven people and a cart. It is out in the
    air of his cabinet, and he breathes it in with his eyes shut. "Oh, that is
    good. That is quite new." Lord Vesper keeps his bargains. He unstoppers a
    jar with a crown on its label and tips a green glass bead into your hand.
  vesper-had-it:
    "You have told me yours, and I have paid for it," says Vesper.
  vesper-paid-already:
    "We are quits," says Vesper, "unless you come by something larger. A whole
    oath, say. I should always be glad to talk about an oath."
  vesper-patient:
    "No? I can wait," says Vesper. "Waiting is most of it."
  vesper-on-queen:
    "People will say she is ill. She is only empty. It is what comes of
    promising things in a room with good acoustics."
  vesper-on-ninian:
    "I have never had one word from that boy that was his own. It's maddening."
  vesper-no-oath:
    "I should adore an oath," says Vesper. "Come back when you have one."
  vesper-bids:
    Vesper stops smiling, which is how you know he means it. "I will have you
    driven home tonight, safe, with a purse. You give me the oath, and your
    embassy is over, and the gates stay as they are. I tell you that plainly.
    Will you sell it?"
  vesper-wants-terms:
    "Not like that," says Vesper. His hands are shaking. "One doesn't snatch.
    Ask me about the oath, and I'll tell you honestly what it would cost you."
  oath-sold:
    He takes it in both hands. By the time the coach is through the gate you
    can hear it behind you, very faint, from under a stopper: [voice:as long as the
    river runs.]
  ninian-greets-warmly:
    "As her majesty used to say," says Ninian, "'Oh good, it's you.'"
  ninian-shrugs:
    Ninian goes along his shelf of other people's words and comes back with
    nothing.
  ninian-eats:
    Ninian looks at the cake, and at you, and at the cake. Then it is gone.
    "As the cook's mother says," he tells you, with his mouth full, "'There's
    one that was brought up properly.'"
  ninian-on-queen:
    "As the doctor said, 'There is nothing wrong with her throat.' As the
    doctor said on the stairs, 'It's as if somebody had been in and taken
    them.'"
  ninian-holds-back:
    "As my aunt says," says Ninian, "'Not to strangers.'" He looks toward the
    kitchen and swallows. "As the cook says, 'That boy's always hungry.'"
  ninian-on-vesper:
    "As Lord Vesper says, when he thinks the room's empty, 'One more of hers,
    and the set is complete.'" He does the voice exactly. It is horrible.
  ninian-on-door:
    "As the porter says, 'It won't open for the likes of us, it wants her
    voice.' As the wardrobe mistress says, 'Well, she left some of that in the
    robing room.'"
  ninian-on-echoes:
    "As the nurse said, 'Pick it up if you like, but keep your mouth shut on it,
    and don't stop to chat or it's off home.' As the nurse said, 'And let it go
    when you get there.'"
  ninian-on-secrets:
    "As Lord Vesper says, 'I have every secret in this house, and I'm sick of
    them. What I want is one from outside.'"
  ninian-on-nursery:
    "As the nurse said, 'She made her first promise up there, and she never
    broke it. She'd not let go of that top, either.'"
  ninian-on-ice:
    "As the ice man says, 'With that shutter open you could freeze a word solid
    and put it in your pocket.'"
  ninian-on-himself:
    "As Lord Vesper says," says Ninian, and there is no voice in it at all,
    "'He can't take what you don't say.'"
  keeper-greets:
    "Mind the pan," says the echo keeper. "Ask me what you like. I sweep the
    rooms, and I've a bell for finding what I've missed."
  keeper-sweeps-on:
    "Couldn't say," says the keeper, and sweeps round your feet.
  keeper-no-gifts:
    "I've all I can push," says the keeper.
  keeper-has-lent:
    "You've had it off me already," says the keeper.
  keeper-lends:
    "The bell? It's only a bell. It's not a word, it doesn't belong to anybody."
    He unhooks it from his belt and hands it over. "Ring it anywhere and the
    walls will answer you."
  keeper-cocks-head:
    The echo keeper stops his broom and counts the answers on his fingers.
  keeper-principle:
    "A word belongs to whoever said it," says the keeper. "I sweep up what they
    leave. I don't sell it, I don't give it, and I'll not help you to it. Not
    for a crown."
  keeper-on-stillness:
    "There's one room I never sweep. Nothing to sweep. It's off the gallery with
    the hangings, and I couldn't tell you where, for it looks like wall. My bell
    could. It's the only place that wouldn't answer."
  keeper-on-vesper:
    "He's a tidy man," says the keeper. "He leaves nothing for me. I don't like
    it."
  keeper-on-queen:
    "She's three pieces of an oath and no way to say it. If she had it whole
    she'd need somewhere to say it, mind. Somewhere it wouldn't stick."

before the game starts
  change the player to the ambassador
