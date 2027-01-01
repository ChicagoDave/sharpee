story
  title: The Fifth Ringer
  id: e011-the-fifth-bellringer
  story-version: 0.1.0
  ifid: 466AEDA9-D09E-49D4-B770-28345D24CCD0
  states: staying, leaving
  authors:
    The Sharpee corpus
  description: Six climbed the tower, five came down, and the bells never missed a stroke.
  on every turn while the player is in the Tower and Amos Fell is not unconvinced and one chance in 5
    phrase tower-noise
  end on
  on every turn while the player is in the Churchyard and one chance in 6
    phrase yard-noise
  end on
  prologue:
    Marl Saxby, October 1913. The letter that asked you here came a fortnight ago: a visiting ringer wanted, to make up a full band for the feast.

    On Thursday night six ringers climbed the tower of Saint Wystan's and rang three quarters of an hour without a fault. Five came down. On Friday morning the curate found Josiah Crane under the bells with his skull broken. The village says he fell when the ringing was over, because Josiah rang the fifth, and the fifth never missed a stroke.

    It is Saturday now, and there is a rope with nobody to pull it.

## The four parts of the parish.

create the Village
  a region

create the Churchyard
  a region

create the Church
  a region

create the Tower
  a region

define phrase tower-noise, cycling
  Wind finds the louvres overhead and makes them hum.
or
  A rook says something harsh, and another agrees.
or
  Somewhere above you the clock takes a slow iron breath.
end phrase

define phrase yard-noise, cycling
  The rooks lift off the tower, think better of it, and settle.
or
  Wind goes through the yew with a sound like a skirt on stairs.
or
  A robin follows you at a distance, hoping you will dig.
end phrase

## The church clock is heard differently in each part of the parish.

define sequence the afternoon
  at turn 25
    phrase clock-near when the player is in the Tower
    phrase clock-church when the player is in the Church
    phrase clock-yard when the player is in the Churchyard
    phrase clock-far when the player is in the Village
end sequence

define condition by-lamplight: the hand lantern is lit and the player holds the hand lantern
define condition stroke-known: the fifth bell is not unheard
define condition violet-owned-up: Violet Marsh is not denying

create the Lychgate
  a room
  in the Churchyard
  north to the Church Path
  south to the Village Green

  A tiled roof on four oak posts, with a stone ledge where bearers used to rest a coffin. The church path runs north from here, and the green lies south.

create the Church Path
  a room
  in the Churchyard
  north to the Porch
  east to the South Churchyard

  Yellow gravel between leaning stones, with the tower standing over all of it. The porch is north, the lychgate south. A trodden line in the grass goes east.

create the South Churchyard
  a room
  in the Churchyard
  north to the North Churchyard

  The grass is kept short on this side, where the families still come. The path is west, and the ground runs round the back of the church to the north.

create the North Churchyard
  a room
  in the Churchyard
  east to the Sexton's Shed

  No sun reaches this side. Under a yew a new grave has been measured out with pegs and string. A shed stands east against the wall.

create the Sexton's Shed
  a room
  in the Churchyard

  Spades in a row, biggest to smallest, and a smell of paraffin and turned earth. Two iron hooks as long as your arm stand empty on the back wall. The door is west.

create the Porch
  a room
  in the Church
  north to the Nave

  Stone benches face each other under a board of parish notices. The nave is north, and the path south.

create the Nave
  a room
  in the Church
  east to the Chancel
  west to the Tower Base
  north to the Lady Chapel

  Whitewash, box pews, and light the colour of weak tea. The chancel is east, the Lady chapel north, and the tower arch opens to the west. The porch is south.

create the Chancel
  a room
  in the Church
  north to the Vestry

  Six candlesticks of plain brass stand on the altar, and the cloth between them shows two clean rings where something heavier used to be. The vestry is north, the nave west.

create the Vestry
  a room
  in the Church

  Surplices on pegs, a safe with its door ajar, and a table inked by three generations of parish clerks. The chancel is south.

create the Lady Chapel
  a room
  in the Church

  A small cold room with one window of blue glass. Somebody has put late asters in a jam jar under it, for Josiah. The nave is south.

create the Tower Base
  a room
  in the Tower
  up to the Lower Stair, audible

  You stand on flagstones worn into dishes, with the whole weight of the bells above you. A painted board hangs by the arch. A stone stair climbs in the corner, and the nave is east.

create the Lower Stair
  a room
  in the Tower
  up to the Ringing Chamber, audible

  The stair turns to the right, tight as a shell, with a rope for a handrail.

create the Ringing Chamber
  a room
  in the Tower
  up to the Upper Stair

  Six ropes hang through six holes in the ceiling, their ends looped up like sleeping snakes. A row of pegs runs along one wall, and the tower book lies open on a shelf. The stair goes up and down.

  first time
    A square room with bare boards and one west window. Six ropes hang through six holes in the ceiling. Along the wall there are six pegs and one coat, for the other five went home with their owners on Thursday night. The tower book lies open on a shelf. The stair goes up and down.

create the Upper Stair
  a room
  in the Tower
  up to the Clock Room
  east to the Parapet

  Narrower now, and thick with old jackdaw sticks. A low door stands open to the east, and the stair goes on up.

create the Parapet
  a room
  in the Tower

  A gutter of lead between the battlements and the foot of the spire. All Marl Saxby is spread below: the green, the inn, the lane, and the parsonage under its ivy. The door is west.

create the Clock Room
  a room
  in the Tower
  up to the Bell Chamber

  An iron clock the size of a bedstead ticks to itself in here, winding down its weights by inches. The stair climbs toward the bells and drops toward the ringers.

create the Bell Chamber
  a room, dark
  in the Tower
  up to the Bell Frame

  Six bells hang mouth down in an oak frame, each with its great wheel beside it. Between the louvres the light comes in stripes too thin to use. The planks under the fifth have been scrubbed. You could climb up on the frame, or go down.

create the Bell Frame
  a room, dark
  in the Tower
  up to the Spire Loft
  up is blocked while the long ladder is not raised: no-way-up

  phrase detail while the long ladder is raised:
    The ladder stands under the hole.

  phrase detail while the long ladder is lying:
    The hole is well out of reach.

  You balance on the top timbers with the bells below your boots. Over your head the spire is boarded across, all but one square hole.

create the Spire Loft
  a room, dark
  in the Tower

  The boards are white with droppings, except for a swept track that leads from the hole to the north corner. The spire narrows over you into black.

create the Village Green
  a room
  in the Village
  west to the Six Bells
  east to the Schoolroom
  south to the Lane

  Wet grass, a pump, and curtains drawn on three sides out of respect. The inn is west, the school east, and the lane goes south. North is the lychgate.

create the Six Bells
  a room
  in the Village

  A low room browned by pipes, with a settle by the fire and one stool turned upside down on the bar. The door is east.

create the Schoolroom
  a room
  in the Village

  Four rows of benches and a map of the Empire. Long division covers the blackboard in a firm round hand. The door is west.

create the Lane
  a room
  in the Village
  west to the Forge
  east to the Parsonage Garden
  south to the Wheelwright's Shop

  Cart ruts full of rain. You hear the forge to the west before you see it. The parsonage gate is east, the wheelwright's shop south, and the green north.

create the Forge
  a room
  in the Village

  Heat and soot, and an anvil bright along its edge with use. The lane is east.

create the Parsonage Garden
  a room
  in the Village
  east to the Parsonage Parlour

  Cabbages, a sundial, and a wall that has disappeared under ivy. The house door is east and the gate west.

create the Parsonage Parlour
  a room
  in the Village

  A room rented with its furniture. A trunk stands strapped in the middle of the carpet, labelled for Harwich. The garden is west.

create the Wheelwright's Shop
  a room
  in the Village

  Elm hubs and ash spokes hang in rows, every one numbered in chalk. A cartwheel waits on the bench for its iron. The lane is north.

create Ellis Ward
  a person, proper
  playable
  starts in the Lychgate
  carries the letter

  You, in a travelling coat, with a ringer's shoulders.

create the letter aka invitation
  a thing, singular, readable with text "Sir or Madam, we should be glad of a visiting ringer for the feast. We ring to a high standard here. A. Fell, tower captain."

  Good plain paper, folded in three.

## The ropes. Nobody pulls one until Amos has heard the stranger's ear.

define trait bell-rope
  on the player pulling
    refuse when Amos Fell is unconvinced: ropes-forbidden
  end on

  after the player pulling
    emit rope-pulled
  end after

  on the player taking
    refuse rope-stays
  end on
end trait

define sound treble-voice
  heard: Thin and bright, a wren in a hedge.
  heard from afar: From overhead: thin and bright, a wren in a hedge.
end sound

create the treble rope
  a thing, singular, scenery, bell-rope
  in the Ringing Chamber

  The lightest rope of the six, its tail white with chalk.

  after the player pulling
    play sound treble-voice
  end after

  after Ned Tull pulling
    play sound treble-voice
  end after

  phrase rope-stays:
    The treble rope is Violet Marsh's, and it is spliced to its wheel besides.

define sound second-voice
  heard: A glass struck with a knife.
  heard from afar: From overhead: a glass struck with a knife.
end sound

create the second rope
  a thing, singular, scenery, bell-rope
  in the Ringing Chamber

  A rope as muddy as the man who pulls it.

  after the player pulling
    play sound second-voice
  end after

  after Ned Tull pulling
    play sound second-voice
  end after

  phrase rope-stays:
    The clay on the second rope would come away in your hands. The rope would not.

define sound third-voice
  heard: Bright, with a crack in her laugh.
  heard from afar: From overhead: bright, with a crack in her laugh.
end sound

create the third rope
  a thing, singular, scenery, bell-rope
  in the Ringing Chamber

  The woollen grip is worn to a waist by the landlady's fists.

  after the player pulling
    play sound third-voice
  end after

  after Ned Tull pulling
    play sound third-voice
  end after

  phrase rope-stays:
    The third rope runs up through its hole and stays there.

define sound fourth-voice
  heard: Broad and calm, like a cow in a far field.
  heard from afar: From overhead: broad and calm, like a cow in a far field.
end sound

create the fourth rope
  a thing, singular, scenery, bell-rope
  in the Ringing Chamber

  Scorched in two places by a smith's hands.

  after the player pulling
    play sound fourth-voice
  end after

  after Ned Tull pulling
    play sound fourth-voice
  end after

  phrase rope-stays:
    The fourth rope belongs to its bell.

define sound fifth-voice
  heard: Honey off a spoon, low and slow.
  heard from afar: From overhead: honey off a spoon, low and slow.
end sound

create the fifth rope
  a thing, singular, scenery, bell-rope
  in the Ringing Chamber

  Josiah Crane's rope. It has been looped up with more care than the rest.

  phrase detail while by-lamplight:
    Close under the lantern the grip is scuffed raw, fresh, and a good foot below where a tall man would hold it. The scuffed place is white with chalk.

  after the player examining while by-lamplight, once
    move the chalky fibres to the Ringing Chamber
    phrase fibres-loose
  end after

  after the player pulling
    play sound fifth-voice
  end after

  after Ned Tull pulling
    play sound fifth-voice
  end after

  phrase rope-stays:
    You have no wish to walk off with a dead man's rope.

define sound tenor-voice
  heard: You feel it in your teeth before you hear it.
  heard from afar: From overhead: you feel it in your teeth before you hear it.
end sound

create the tenor rope
  a thing, singular, scenery, bell-rope
  in the Ringing Chamber

  Thick as a wrist. This is the captain's rope.

  after the player pulling
    play sound tenor-voice
  end after

  after Ned Tull pulling
    play sound tenor-voice
  end after

  phrase rope-stays:
    The tenor rope has a ton of bronze on the other end of it.

create the chalky fibres aka fibres, wisp
  a thing, plural
  states: unremarked, weighed

  A pinch of coloured wool from the fifth rope, white with chalk.

## The band's last change on Thursday: treble, third, fifth, second, fourth, tenor.

define machine queens
  starts standing

  state standing
    on enter
      phrase clash
    end on
    when pulling the treble rope while Amos Fell is not unconvinced: treble-away

  state treble-away
    when pulling the third rope: third-away
    when event rope-pulled: standing

  state third-away
    when pulling the fifth rope: fifth-away
    when event rope-pulled: standing

  state fifth-away
    when pulling the second rope: second-away
    when event rope-pulled: standing

  state second-away
    when pulling the fourth rope: fourth-away
    when event rope-pulled: standing

  state fourth-away
    when pulling the tenor rope: rung
    when event rope-pulled: standing

  state rung, terminal
    on enter
      change the fifth bell to dead-stroked
      change Mr Lorimer to rattled
      phrase queens-rung
    end on
end machine

create the fifth bell aka clapper
  a thing, singular, scenery
  in the Bell Chamber
  states: unheard, dead-stroked, reported

  The fifth, green and grave, with a band of lettering round her shoulder. Her clapper hangs down into the dark.

  phrase detail while stroke-known and the kid glove is not in the Bell Chamber:
    You know now which side of the clapper to look at.

  after the player examining while stroke-known, once
    move the kid glove to the Bell Chamber
    phrase glove-found
  end after

  on the player taking
    refuse fifth-bell-stays
  end on

create the tenor bell aka tenor
  a thing, singular, scenery
  in the Bell Chamber

  A ton of bronze, and the date of a king who lost his head.

  on the player taking
    refuse tenor-bell-stays
  end on

create the oak frame aka frame, wheels
  a thing, singular, scenery
  in the Bell Chamber and the Bell Frame

  Oak beams a foot square, pegged and not nailed, with six wheels as tall as a man.

create the scrubbed planks aka planks
  a thing, plural, scenery
  in the Bell Chamber

  Someone has been at them with sand and cold water. The rest of the floor has not been washed since the bells were hung.

create the kid glove aka glove
  a thing, singular

  A gentleman's glove in fawn kid, for the left hand, soft as an ear. One finger is torn, and the palm has been beaten black by the clapper.

  on the player showing to Mr Lorimer
    change Mr Lorimer to cornered
    phrase lorimer-sees-glove
  end on

create the ivy
  a container, singular of ivies, scenery
  in the Parsonage Garden

  Generations deep, and glossy. Near the ground some of the stems have been torn and pushed back.

  on the player pulling
    refuse ivy-search-it
  end on

create the long ladder aka ladder
  a thing, singular, concealed, leanable
  in the ivy
  states, reversible: lying, raised

  A slater's ladder in two lengths lashed together, light for its size. N. TULL is burned into one leg.

  after the player taking
    change the long ladder to lying
    phrase ladder-taken
  end after

  on the player climbing
    the long ladder must be raised: ladder-flat
    move the player to the Spire Loft
  end on

define action leaning
  grammar
    lean the item
    lean the item against [the] frame
    set the item against [the] frame
    put the item against [the] frame
    set up the item
  the item must be reachable
  otherwise refuse leans-badly

define trait leanable
  on the player leaning
    the player must be in the Bell Frame: nothing-to-reach
    move it here
    change it to raised
    phrase ladder-raised
  end on
end trait

create the sack
  a container, singular, openable, starts closed
  in the Spire Loft

  A corn sack tied at the neck, set down carefully in the swept corner.

create the chalice aka cup, silver
  a thing, singular
  in the sack

  Silver gilt, with a bishop's name under the foot. It has been wrapped in a clean surplice.

  after the player taking, once
    change Mr Lorimer to cornered
    phrase chalice-found
  end after

create the paten aka plate
  a thing, singular
  in the sack

  The small silver plate that belongs to the chalice.

create the hand lantern aka lantern, lamp
  a thing, singular, light-source, starts unlit
  in the Vestry

  A carbide lantern with a bail handle and a good reflector.

create the tower book aka book
  a thing, singular, readable with text "Thursday. Three quarters of an hour, no fault. Finished in Queens as we always do: treble, third, fifth, second, fourth, tenor. V. Marsh, N. Tull, L. Orme, P. Gant, J. Crane, A. Fell."
  in the Ringing Chamber

  Every ringing for sixty years, in ink, with the faults set down beside the names. Thursday's page is the last.

create the coat aka Josiah's coat, pocket
  a container, singular, scenery
  in the Ringing Chamber

  Josiah Crane's working coat, on the fifth peg. Something small and square weighs down the pocket.

create the notebook
  a thing, singular, concealed, readable with text "Tues. Feet overhead again after evensong. Not jackdaws. Who has the tower key but A. and the Revd.? If I hear it when we are ringing I shall go up and see, and Violet must manage."
  in the coat

  A penny notebook with a pencil down its spine.

create the pegs
  a thing, plural, scenery
  in the Ringing Chamber

  Six pegs, each with initials under it in poker-work.

create the clock
  a thing, singular, scenery
  in the Clock Room

  The maker's name is on it, and so is a hundred and fifty years of oil.

create the altar cloth aka rings, cloth, altar
  a thing, singular, scenery
  in the Chancel

  Two rings of clean linen on a cloth grey with candle smoke. One is the size of a cup's foot, the other of a small plate.

create the safe
  a container, singular of safes, scenery
  in the Vestry

  It holds registers and a mousetrap.

create the new grave aka grave, pegs, string
  a thing, singular, scenery
  in the North Churchyard

  Six feet by two and a half, in string. The ground is not broken yet.

create the iron hooks aka hooks
  a thing, plural, scenery
  in the Sexton's Shed

  Whatever hung on them was long.

create the asters aka jar, card, flowers
  a thing, plural
  in the Lady Chapel

  Purple asters in a jam jar. The card says: From all his friends in the tower.

create the chalk box aka chalk
  a thing, singular of chalk boxes
  in the Schoolroom

  White chalk, the soft kind that gets on everything.

create the blackboard
  a thing, singular, scenery
  in the Schoolroom

  The sums are all correct. The last one has been gone over twice, as though the hand needed something to do.

create the horseshoe
  a thing, singular
  in the Forge

  Still warm.

create the anvil
  a thing, singular, scenery
  in the Forge

  Forty years of blows have dished it. You wonder what they have done to the man.

create the trunk
  a thing, singular, scenery
  in the Parsonage Parlour

  Strapped, corded and labelled: LORIMER, HARWICH, TO BE CALLED FOR. It is the luggage of a man who has not told his bishop.

create the mug
  a thing, singular
  in the Six Bells

  Pewter, with J.C. scratched on the bottom.

create the cartwheel aka wheel
  a thing, singular, scenery
  in the Wheelwright's Shop

  Twelve spokes, and you could not slide a hair into any joint.

create the board aka painted board
  a thing, singular, scenery, readable with text "THE BELLS OF SAINT WYSTAN. The Treble pipes like a wren. The Second is a glass struck with a knife. The Third has a crack in her laugh. The Fourth is broad and calm as a cow. The Fifth is honey off a spoon. The Tenor you feel in your teeth."
  in the Tower Base

  Black paint, gold letters, and a date in the reign of George the Third. It has a line for the voice of each bell.

## What a visitor would stop to look at.

create the oak posts aka posts, tiled roof, roof
  a thing, plural, scenery
  in the Lychgate

  Oak, silver with age, and pegged by somebody's grandfather.

create the stone ledge aka ledge
  a thing, singular, scenery
  in the Lychgate

  The constable has most of it.

create the church path gravel aka gravel
  a thing, singular, scenery
  in the Church Path

  Yellow, and raked on Saturdays by Ned Tull.

create the gravestones aka stones, graves
  a thing, plural, scenery
  in the Church Path and the South Churchyard

  Tull, Orme, Gant, Marsh, Crane. The band has been ringing here a long time.

create the tower wall aka tower, steeple, spire
  a thing, singular, scenery
  in the Church Path, the South Churchyard, the North Churchyard and the Lychgate

  Grey flint to the louvres, and a lead spire above.

create the yew aka tree
  a thing, singular, scenery
  in the North Churchyard

  Older than the church, and in no hurry.

create the spades aka tools
  a thing, plural, scenery
  in the Sexton's Shed

  Clean, oiled and hung by size.

create the parish notices aka notices, notice board
  a thing, plural, scenery
  in the Porch

  Flower rota, coal club, and a sheet that says RINGERS WANTED, crossed out.

create the stone benches
  a thing, plural of stone bench, scenery
  in the Porch

  Cold to sit on.

create the box pews aka pews
  a thing, plural, scenery
  in the Nave

  Doors on every one. Marl Saxby likes its neighbours on the other side of something.

create the brass candlesticks aka candlesticks, candlestick
  a thing, plural, scenery
  in the Chancel

  Brass. Nobody would trouble to steal them.

create the surplices aka pegs
  a thing, plural, scenery
  in the Vestry

  Five surplices and six pegs.

create the vestry table aka table
  a thing, singular, scenery
  in the Vestry

  Ink, wax, and initials.

create the blue window aka window, glass
  a thing, singular, scenery
  in the Lady Chapel

  A saint with a boat, in one shade of blue.

create the stone stair aka stair, stairs, steps
  a thing, singular, scenery
  in the Tower Base, the Lower Stair, the Ringing Chamber, the Upper Stair and the Clock Room

  It goes round and round and you with it.

create the rope handrail aka handrail
  a thing, singular, scenery
  in the Lower Stair

  An old bell rope, retired here.

create the six ropes aka ropes, ceiling, holes
  a thing, plural, scenery
  in the Ringing Chamber

  Treble, second, third, fourth, fifth, tenor. By daylight one is much like another.

create the west window aka window
  a thing, singular, scenery
  in the Ringing Chamber

  It gives enough light to see a face by, and not enough for detail.

create the jackdaw sticks aka sticks, nests
  a thing, plural, scenery
  in the Upper Stair

  Forty springs' worth.

create the low door aka door
  a thing, singular, scenery
  in the Upper Stair

  It stands open on the parapet and will not shut.

create the battlements aka gutter, lead
  a thing, plural, scenery
  in the Parapet

  Lead and flint, with ringers' boots drawn round and dated.

create the village view aka view, village, inn, lane
  a thing, singular, scenery
  in the Parapet

  From here you can see into the parsonage garden. The ivy on its wall has a long straight bulge in it.

create the clock weights aka weights
  a thing, plural, scenery
  in the Clock Room

  Two iron drums on cables, on their way to the ground floor by Thursday.

create the louvres aka stripes
  a thing, plural, scenery
  in the Bell Chamber

  Slate slats, set to let sound out and keep rain from coming in.

create the hanging bells aka bells, second bell, third bell, fourth bell
  a thing, plural, scenery
  in the Bell Chamber

  They have been left mouth down, and safe.

create the square hole aka hole, boards, marks, dust
  a thing, singular, scenery
  in the Bell Frame

  It is big enough for a man and a sack. There are two clean marks in the dust beneath it, a ladder's width apart.

create the swept track aka track, droppings, corner
  a thing, singular, scenery
  in the Spire Loft

  Somebody has come this way often enough to mind about his trousers.

create the pump aka grass, curtains
  a thing, singular, scenery
  in the Village Green

  It drips.

create the settle aka fire
  a thing, singular, scenery
  in the Six Bells

  Oak, high-backed, and polished by backs.

create the upturned stool aka stool, bar
  a thing, singular, scenery
  in the Six Bells

  Nobody has asked for it to be taken down.

create the school benches aka map
  a thing, plural of school bench, scenery
  in the Schoolroom

  Small, and carved.

create the cart ruts aka ruts, rain
  a thing, plural, scenery
  in the Lane

  They hold a good deal of sky.

create the forge fire aka soot, fire, hammer
  a thing, singular, scenery
  in the Forge

  It makes a low roar that you stop noticing, if you can hear it to begin with.

create the sundial aka cabbages
  a thing, singular, scenery
  in the Parsonage Garden

  It says I COUNT NONE BUT SUNNY HOURS. It has had an easy week.

create the parlour carpet aka carpet, furniture
  a thing, singular, scenery
  in the Parsonage Parlour

  Brown.

create the wheel hubs aka hubs, spokes
  a thing, plural, scenery
  in the Wheelwright's Shop

  Amos Fell's numbers are the same as in the tower book: square, and pressed hard.

create Ned Tull aka sexton
  a person, proper, innocent
  pronouns he
  in the Ringing Chamber
  mood calm

  The sexton, built low, with clay to the knee.

  on the player asking
    phrase ned-shrugs
  end on

define topics for Ned Tull
  about "the ladder", "his ladder", "hooks":
    phrase ned-ladder
  about "josiah", "josiah crane", "thursday":
    phrase ned-josiah
  about "bells", "the change", "queens":
    phrase ned-heard-bells when stroke-known
    phrase ned-no-bells when not stroke-known
end topics

create Lettie Orme aka landlady
  a person, proper, innocent
  pronouns she
  in the Six Bells
  mood calm

  Forearms like a carter and black ribbon on her sleeve.

  on the player asking
    phrase lettie-shrugs
  end on

define topics for Lettie Orme
  about "violet", "violet marsh", "chalk":
    phrase lettie-violet
  about "josiah", "josiah crane", "thursday":
    phrase lettie-josiah
  about "curate", "mr lorimer", "lorimer":
    phrase lettie-curate
  about "bells", "the change", "queens":
    phrase lettie-heard-bells when stroke-known
    phrase lettie-no-bells when not stroke-known
end topics

## Violet rang two ropes, and every flat question makes her say she did not.

create Violet Marsh aka schoolmistress
  a person, proper, honest, remorseful, innocent
  pronouns she
  in the Schoolroom
  mood sad
  knows two-ropes, witnessed, certain
  burdened by two-ropes
  states: denying, confessed, reported

  Thirty, neat, and white to the wrists with chalk. She rang the treble.

  phrase detail while Violet Marsh is denying:
    She has rubbed her right palm raw.

  on the player asking
    phrase violet-shrugs
  end on

  on the player showing the chalky fibres
    change Violet Marsh to confessed when Violet Marsh is denying
    phrase violet-confesses
  end on

  on the player showing the kid glove
    phrase violet-knows-glove
  end on

define topics for Violet Marsh
  about "josiah", "josiah crane", "thursday", "the fifth", "ringing":
    phrase violet-lies when not violet-owned-up
    phrase violet-tells when violet-owned-up
  about "glove", "the kid glove":
    phrase violet-glove-again when Violet Marsh remembers the kid glove
    phrase violet-what-glove when not Violet Marsh remembers the kid glove
  about "amos", "amos fell":
    phrase violet-on-amos
end topics

define phrase violet-lies, stopping
  "Josiah was at his rope," says Violet. "From first to last." She says it to the blackboard.
or
  "I have told you. He was at his rope." The chalk snaps in her fingers.
or
  "Please," she says. "I have said it to everyone who asked. If you want something else from me, bring me something I cannot say it to."
end phrase

create Percy Gant aka smith
  a person, proper, thin-skinned, innocent
  pronouns he
  in the Forge
  mood calm
  feels wary of Ellis Ward
  knows the-ear, witnessed, certain
  states, reversible: guarded, sullen, trusting

  Big, scorched and slow to turn round. He keeps his left side toward you.

  on the player asking
    phrase percy-sullen when Percy Gant is sullen
    phrase percy-shrugs when Percy Gant is not sullen
  end on

define topics for Percy Gant
  about "josiah", "josiah crane":
    refuse when Percy Gant is sullen: percy-sullen
    phrase percy-nodded
  about "ear", "his ear", "hearing", "deafness":
    refuse when Percy Gant is sullen: percy-sullen
    change Percy Gant to trusting
    phrase percy-owns-ear
end topics

define conversation what-percy-saw for Percy Gant, passive
  about "thursday", "the tower", "that night"
  opens when Percy Gant is trusting
  beat:
    phrase percy-saw-eyes
  beat:
    phrase percy-saw-light
  beat:
    phrase percy-saw-ladder
  conclusion:
    phrase percy-saw-done
end conversation

define action mocking
  grammar
    mock or tease or taunt the target
    laugh at the target
  the target must be reachable
  otherwise refuse mock-nobody

define action apologising
  grammar
    apologise or apologize to the target
    say sorry to the target
  the target must be reachable
  otherwise refuse nothing-to-mend

define trait thin-skinned
  on the player mocking
    change it to sullen
    phrase percy-mocked
  end on

  on the player apologising
    it must be sullen: nothing-to-mend
    change it to guarded
    phrase percy-mended
  end on
end trait

## The curate comes to the player of his own accord, and each time he is less easy.

create Mr Lorimer aka curate
  a person, proper, guilty
  pronouns he
  in the Nave
  mood calm
  states: easy, rattled, cornered

  A fair young man in good black cloth.

  phrase detail while Mr Lorimer is easy:
    He has a way of standing between you and wherever you were going.

  phrase detail while Mr Lorimer is rattled:
    He is wearing one glove, the right, and has just noticed that you noticed.

  phrase detail while Mr Lorimer is cornered:
    He looks like a boy outside a headmaster's door.

  on every turn while Mr Lorimer is easy and the player has seen Mr Lorimer and Mr Lorimer is not here and one chance in 3
    select cycling
      Mr Lorimer goes east
    or
      Mr Lorimer goes north
    or
      Mr Lorimer goes south
    or
      Mr Lorimer goes west
    end select
  end on

  on every turn while Mr Lorimer is rattled and Mr Lorimer is here, once
    phrase lorimer-frets
  end on

  on every turn while Mr Lorimer is cornered and Mr Lorimer is here, once
    phrase lorimer-begs
  end on

  goal welcome, medium
    active when Mr Lorimer is easy
    wait for Mr Lorimer is here
    say lorimer-welcomes to the player
  end goal

  goal fret, high
    active when Mr Lorimer is rattled
    seek the player
    move to the Vestry
  end goal

  goal beg, critical
    active when Mr Lorimer is cornered
    seek the player
    move to the Parsonage Parlour
  end goal

  on the player asking
    phrase lorimer-shrugs
  end on

define topics for Mr Lorimer
  about "josiah", "josiah crane", "body", "friday":
    phrase lorimer-josiah
  about "silver", "chalice", "plate", "altar":
    phrase lorimer-silver
  about "glove", "gloves":
    phrase lorimer-glove
end topics

define initiative for Mr Lorimer
  on silence, when Mr Lorimer is easy:
    phrase lorimer-train
  on silence, when Mr Lorimer is rattled:
    phrase lorimer-dust
end initiative

define manner for Mr Lorimer
  when Mr Lorimer is calm:
    beat "He smooths the front of his coat."
    beat "He smiles a moment after he should."
end manner

create Constable Hobday aka constable, policeman
  a person, proper
  pronouns he
  in the Lychgate
  mood calm
  counter wrong-names

  A wide man on a narrow ledge, with his helmet beside him and a notebook on his knee. The word misadventure is already written in it.

  on the player asking
    phrase hobday-shrugs
  end on

  on the player showing the chalice
    phrase hobday-theft when Amos Fell is not doubting
    move Mr Lorimer offstage when Amos Fell is doubting
    win fifth-rings when Amos Fell is doubting
  end on

  on the player showing the kid glove
    phrase hobday-glove
  end on

define topics for Constable Hobday
  about "josiah", "josiah crane", "misadventure":
    phrase hobday-josiah
  about "amos", "amos fell", "captain":
    phrase hobday-amos
end topics

define action accusing
  grammar
    accuse the suspect
  the suspect must be remembered
  the player must be in the Lychgate: nobody-to-tell
  otherwise refuse accuse-nobody

define trait innocent
  on the player accusing
    raise Constable Hobday's wrong-names by 1
    phrase hobday-writes when Constable Hobday's wrong-names is less than 3
    lose evening-train when Constable Hobday's wrong-names is at least 3
  end on
end trait

define trait guilty
  on the player accusing
    phrase hobday-wants-more
  end on
end trait

define action departing
  grammar
    catch [the] train
    go to [the] station
    leave [the] village
  lose left-alone when leaving
  phrase sure-to-go when staying
  change the story to leaving

create Amos Fell aka captain
  a person, proper, stubborn, innocent
  pronouns he
  in the Tower Base
  mood calm
  never lies
  temperament honor over fear
  counter doubts
  states: unconvinced, satisfied, doubting

  Seventy and straight as a plumb line, in a wheelwright's apron brushed clean for the church.

  phrase detail while Amos Fell is satisfied and Amos Fell's doubts is at least 1:
    His lips are moving. He is ringing Thursday through again in his head.

  phrase detail while Amos Fell is doubting:
    He is looking at his own hands.

  on the player asking
    phrase amos-shrugs
  end on

  on the player showing the chalky fibres
    raise Amos Fell's doubts by 1 when the chalky fibres is unremarked
    change the chalky fibres to weighed
    phrase amos-fibres
  end on

  on every turn while Amos Fell is satisfied and Amos Fell's doubts is at least 3
    change Amos Fell to doubting
    phrase amos-gives-way
  end on

  on the player showing the kid glove
    phrase amos-glove
  end on

define topics for Amos Fell
  about "the ropes", "ringing", "the test", "ear", "ringer":
    refuse when Amos Fell is not unconvinced: amos-tested
    phrase amos-offers-test
    Ned Tull pulls the fourth rope
    then asks first-bell
  about "dead stroke", "stroke", "the fifth", "fifth bell", "muffled":
    phrase amos-sure when not stroke-known
    raise Amos Fell's doubts by 1 when the fifth bell is dead-stroked
    change the fifth bell to reported when the fifth bell is dead-stroked
    phrase amos-stroke when stroke-known
  about "violet", "violet marsh", "two ropes", "two bells":
    phrase amos-no-liar-stranger when not violet-owned-up and Amos Fell is unconvinced
    phrase amos-no-liar-ringer when not violet-owned-up and Amos Fell is not unconvinced
    raise Amos Fell's doubts by 1 when Violet Marsh is confessed
    change Violet Marsh to reported when Violet Marsh is confessed
    phrase amos-violet when violet-owned-up
  about "josiah", "josiah crane", "thursday":
    phrase amos-josiah
end topics

define manner for Amos Fell
  when Amos Fell is calm:
    beat "He runs a thumb along the wall, checking the plaster."
    beat "He speaks as if words were charged by the foot."
end manner

define greetings for Amos Fell
  first time: phrase amos-hello
  on return: phrase amos-again
end greetings

define greetings for Violet Marsh
  first time: phrase violet-hello
  on return: phrase violet-again
end greetings

define greetings for Percy Gant
  first time: phrase percy-hello
  on return: phrase percy-again
end greetings

define greetings for Lettie Orme
  first time: phrase lettie-hello
  on return: phrase lettie-again
end greetings

define greetings for Ned Tull
  first time: phrase ned-hello
  on return: phrase ned-again
end greetings

define greetings for Mr Lorimer
  first time: phrase lorimer-hello
  on return: phrase lorimer-again
end greetings

define greetings for Constable Hobday
  first time: phrase hobday-hello
  on return: phrase hobday-again
end greetings

define exchange first-bell for Amos Fell, blocking
  answer "fourth":
    phrase ear-one
    Ned Tull pulls the treble rope
    then asks second-bell
  answer "treble", "second", "third", "fifth", "tenor":
    phrase ear-wrong
    Ned Tull pulls the fourth rope
    then asks first-bell
end exchange

define exchange second-bell for Amos Fell, blocking
  answer "treble":
    phrase ear-two
    Ned Tull pulls the fifth rope
    then asks third-bell
  answer "second", "third", "fourth", "fifth", "tenor":
    phrase ear-wrong
    Ned Tull pulls the fourth rope
    then asks first-bell
end exchange

define exchange third-bell for Amos Fell, blocking
  answer "fifth":
    change Amos Fell to satisfied
    phrase ear-three
    move Amos Fell to the Ringing Chamber
    move Ned Tull to the Sexton's Shed
  answer "treble", "second", "third", "fourth", "tenor":
    phrase ear-wrong
    Ned Tull pulls the fourth rope
    then asks first-bell
end exchange

define phrases en-US
  amos-offers-test:
    "Nobody touches a rope of mine on the strength of a letter, stranger. Ned's above. He'll pull one bell, and you'll tell me which."
  ear-one:
    "Aye. The fourth. Another."
  ear-two:
    "The treble. One more."
  ear-three:
    "The fifth," says Amos, and says it quietly. "You've an ear. Go up, then, and mind the stays."
  ear-wrong:
    "No." He looks at the ceiling. "From the first again."
  ropes-forbidden:
    You are a stranger in another captain's tower. You had better ask him first.
  rope-stays:
    The rope is spliced to a wheel two floors up.
  no-way-up:
    The hole is ten feet above the frame. In the dust on the top timber there are two clean marks, a ladder's width apart.
  queens-rung:
    You bring the six round in Queens, odd bells and then even, and in the gap after the third the fifth stands alone. Her second stroke is dead. Not cracked: muffled, as if she had spoken with her mouth full. Then the tenor closes the row.

  amos-hello:
    "You'll be the visitor. I'm Fell. There's no touching a rope till I've heard what your ears are like. Ask, when you're ready."
  amos-again:
    "Well?" says Amos.
  violet-hello:
    "You are the visiting ringer," says Violet, and looks at your hands first, as ringers do. "I rang the treble."
  violet-again:
    Violet puts down the chalk and waits.
  percy-hello:
    Percy does not look up until you come round the anvil. "Didn't hear you for the hammer," he says. The hammer is lying on the bench.
  percy-again:
    "Aye?" says Percy.
  lettie-hello:
    "You'll want feeding," says Lettie, "but you'll be asked about first."
  lettie-again:
    "What'll it be?"
  ned-hello:
    "I dig," says Ned, "and I ring the second. Not much else to know."
  ned-again:
    Ned nods.
  lorimer-hello:
    "If it is about the feast," says Mr Lorimer, "I expect it will be put off."
  lorimer-again:
    "Still here?" says Mr Lorimer pleasantly.
  hobday-hello:
    "Six up and five down," says the constable, "and nobody thought to count. I'm to write it up before the cart comes."
  hobday-again:
    "Anything I can hold in my hand?" says the constable.
  clash:
    The bells fall over one another. You have lost your place, and must begin again from the treble.
  clock-near:
    The clock gathers itself and strikes three, and the stones carry it into your boots.
  clock-church:
    Up in the tower the clock strikes three, and the pews tick in answer.
  clock-yard:
    The clock strikes three above you, and every rook goes up at once.
  clock-far:
    Across the roofs the church clock strikes three, thin with distance.
  glove-found:
    You reach up under the lip. Something soft is jammed on the clapper, on the backstroke side. You work it down until it drops at your feet: a glove.
  fifth-bell-stays:
    She weighs more than the congregation.
  tenor-bell-stays:
    The tenor has not moved for anybody since they hung her.
  ivy-search-it:
    It is tougher than you are. Something behind it shifts, though. You could search it.
  ladder-taken:
    You get it on your shoulder. It is awkward, not heavy.
  ladder-flat:
    It is lying down.
  leans-badly:
    That would not lean anywhere useful.
  nothing-to-reach:
    There is nothing here you need a ladder to reach.
  ladder-raised:
    You walk the ladder upright and set its feet on the top timber. They fit the two marks in the dust as if they had been there before.
  fibres-loose:
    A few of the fibres are loose enough to take.
  ned-shrugs:
    "You'd have to ask Amos," says Ned.
  ned-ladder:
    "Gone. Long one, my slating ladder, off them two hooks. It was there Wednesday. Nobody pinches a ladder in Marl Saxby. Where would you put it?"
  ned-josiah:
    "He was on my left hand, one but two. I look at my rope, me, not at faces. We came down in the dark and I counted nobody." He looks at the spades. "I should have counted."
  ned-heard-bells:
    "That was you? Queens. I stopped with the spade in my hand. There was something not right in it."
  ned-no-bells:
    "They'll not be rung till he's buried. Not by us."
  lettie-shrugs:
    "I pour it," says Lettie. "I don't ask what it's for."
  lettie-violet:
    "Miss Marsh? She's chalk to the elbows, that one. Leaves it on the settle, on her glass, on every mortal thing she takes hold of."
  lettie-josiah:
    "That's his stool. He'd have been in at nine for his half, and I drew it before I thought."
  lettie-curate:
    "Mr Lorimer pays what he owes on the day after you've stopped expecting it."
  lettie-heard-bells:
    "I heard you at it. The whole bar went quiet. You don't know what you're missing in a bell till it's missing."
  lettie-no-bells:
    "I rang the third. It'll be a while before I want to again."
  violet-shrugs:
    "I am afraid I can't help you," says Violet.
  violet-confesses:
    Violet looks at the white wool in your palm for a long time.

    "That is my hand," she says. "I had both. There were feet over our heads, in the middle of it, and Josiah looked at me, and nodded at his rope, and I took it. The treble in my right hand and the fifth in my left. He went up. I thought he would be a minute. I rang him for twenty minutes, and he was dead for most of it, and I never missed." She folds your fingers shut over the wool. "One ringer, one rope. It is the first thing Amos teaches you. Tell him. I haven't been able to."
  violet-tells:
    "He heard feet, and gave me his rope, and went up. You know the rest. I wish I did."
  violet-knows-glove:
    "Mr Lorimer has a pair like that," says Violet. "He had. On Friday his left hand was in his pocket the whole morning."
  violet-glove-again:
    "I saw it when you had it in here. I have been thinking of it ever since. It is Mr Lorimer's."
  violet-what-glove:
    "What glove?"
  violet-on-amos:
    "He taught me to ring when half the band said a girl would drop it. I cannot bear him to know."
  percy-shrugs:
    "Can't say," says Percy.
  percy-sullen:
    Percy goes on hammering. He has heard you well enough this time.
  percy-nodded:
    "He stood on my right. He said something, about halfway, and I nodded." Percy turns the iron over. "You do nod, don't you."
  percy-owns-ear:
    You come round to his left side, and say it quietly: he did not hear what Josiah said.

    Percy puts down the hammer. "Right one's been dead two winters. It's the anvil. You'll not tell Amos? A ringer that can't hear." He breathes out. "Ask me about Thursday. I'll tell you what I saw, for I saw it plain."
  percy-saw-eyes:
    "I saw Josiah look up. At the ceiling, like a man hearing mice. Then I looked at my own rope, as you should, and when I looked back there was somebody's arm where his had been." He stops.
  percy-saw-light:
    "Then going home. I looked round from the gate, and there was a light behind the louvres. I thought, that's Josiah, seeing to his bell. But Josiah never took a light up. He was proud of it." He stops again.
  percy-saw-ladder:
    "And Friday, early, before anybody was found, there was the curate in his garden with Ned's long ladder, feeding it into the ivy like a man posting a letter."
  percy-saw-done:
    "That's all of it. I should have said it Friday. But then they'd ask what Josiah said to me, wouldn't they."
  percy-mocked:
    You say something clever about cloth ears. Percy's face shuts like a furnace door.
  percy-mended:
    "Aye, well," says Percy. The hammer slows. "Say what you came to say."
  mock-nobody:
    There has been enough unkindness in this parish for one week.
  nothing-to-mend:
    You have nothing to apologise for there.
  lorimer-welcomes:
    "You will be the visiting ringer. A wasted journey, I'm afraid. I am Lorimer, the curate. It was I who found him." He offers you his right hand and keeps the left one in his pocket.
  lorimer-frets:
    "I heard the bells," says Mr Lorimer, out of breath. "Was that wise? With him not buried? Tell me you have not been up among them. The floor is quite rotten." He does not wait for an answer.
  lorimer-begs:
    "It was silver," says Mr Lorimer. "It was only silver. He need not have come up." He seems to hear himself. "You can't prove that I said that." He is already looking past you for the way out.
  lorimer-shrugs:
    "I really couldn't say," says Mr Lorimer.
  lorimer-josiah:
    "He was lying under his own bell. He must have gone up afterwards to look at something, poor fellow, and missed his footing. After the ringing. It must have been after, mustn't it? Everybody heard the fifth."
  lorimer-silver:
    "The plate is at Harwich, being mended." He adds, "Both pieces."
  lorimer-glove:
    "I have mislaid one. One does."
  lorimer-train:
    "There is a train at ten past six," Mr Lorimer remarks, to nobody in particular.
  lorimer-dust:
    Mr Lorimer looks at the dust on your knees. "You have been climbing," he says.
  lorimer-sees-glove:
    You hold out the glove. Mr Lorimer's left hand comes out of his pocket, bare and bruised, before he can stop it.
  hobday-shrugs:
    "I'm only here for the carrier's cart," says the constable. "And to write down what people tell me."
  hobday-josiah:
    "Fell after the ringing. The captain swears the fifth never stopped, so he was alive till it did. That's evidence, that is."
  hobday-amos:
    "If Amos Fell tells me that ringing wasn't what it seemed, I'll tear this page out. He never will."
  hobday-theft:
    The constable turns the cup round by its stem. "Silver in a loft is a theft, and I'll look into it. It isn't a killing. The man was ringing his bell, wasn't he? The captain says so. Until the captain says different, he fell."
  hobday-glove:
    "A glove," says the constable. "There's a good many of those."
  hobday-writes:
    The constable writes the name down, looks at it, and sighs. "I'd be careful of that, if I was you. These people have to live here."
  hobday-wants-more:
    "The curate?" The constable stops writing. "I'd want to see something, for that. I'd want to hold it in my hand."
  chalice-found:
    The cup is the size of the larger ring on the altar cloth. Far below you a door bangs, and somebody starts up the stair.
  nobody-to-tell:
    There is no use saying that to anyone but the constable.
  accuse-nobody:
    That could hardly have done it.
  sure-to-go:
    There is an evening train, and no one would blame you for being on it. You would have to mean it, though.
  amos-shrugs:
    "That's not a tower matter," says Amos.
  amos-tested:
    "You've been tried and you'll do. Go careful, ringer."
  amos-sure:
    "The fifth never missed a stroke. I had her in my ear all night."
  amos-stroke:
    "Dead on the backstroke," Amos repeats. "Halfway through. Aye, a clapper with a rag on it would do that."
  amos-fibres:
    Amos rolls the wool between finger and thumb. "Fresh. And low down. Josiah was six foot one." He rubs the white off on his apron. "He never used chalk in his life."
  amos-no-liar-stranger:
    "Every one of my ringers has told me there were six pairs of hands to six ropes. I'll not hear one of them called a liar by a stranger." He turns his shoulder to you.
  amos-no-liar-ringer:
    "Every one of my ringers has told me there were six pairs of hands to six ropes. You're a ringer. You should know better than to call another one a liar." He turns his shoulder to you.
  amos-violet:
    "Violet told you that? Both ropes?" He is quiet for some time. "Twenty minutes, treble and fifth. There aren't three ringers in England could do it. God forgive me, the first thing I thought was that it was well rung."
  amos-josiah:
    "Best fifth I ever had. He rang her to the end and then he fell. That's what happened, for I heard it."
  amos-gives-way:
    Amos sits down on the bench under the pegs. "I heard her go," he says. "Thursday. I heard the fifth go dead, and I said to myself, Amos, you're seventy, it's your ears. Because if it wasn't my ears it was my tower." He looks up. "Tell Hobday I was wrong. Tell him I'll sign it. But find him something he can hold, for that man wouldn't believe rain."
  amos-glove:
    "That's no ringer's," says Amos. "You'd not hold a rope in that."
  fifth-rings:
    You put the cup in the constable's hands. He looks from it to Amos Fell's name in his own notebook, and then he tears out the page with misadventure on it.

    They take Mr Lorimer off the Harwich cart at the corner of the lane, with one glove on.

    At dusk the band goes up again, and there are six coats on the pegs. Amos Fell gives his own rope to Ned, and stands to the fifth himself. You have the tenor. Violet looks at him, and he nods. "One rope each," he says. "Look to."
  evening-train:
    "That's three," says the constable, and closes the notebook. "Three decent people, in a week with a burying in it." He walks you to the station himself and waits until the train has gone.
  left-alone:
    You walk to the station in the last of the light. As the train pulls out the bells begin, five of them, with a gap where the fifth should be. It sounds quite deliberate.

before the game starts
  change the player to Ellis Ward
end before
