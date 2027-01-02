story
  title: The Silent Tomb
  id: e013-scribe-of-the-silent-tomb
  story-version: 0.1.0
  ifid: 7C2E94A1-5B0D-4F63-8E1A-D93B60F2C713
  authors:
    The Chord Elegance Corpus
  description: A tomb to be finished by dusk, and its walls have been taught to lie.
  prologue:
    They bury him at dusk. All month I have ground ink and carried water in
    this valley, and in all that month I have learned to read almost nothing.
    This morning Master Khaemwaset stopped before a finished wall, read it
    twice, and went back to his room without a word. Then he sent for me.

## A sign is mine once the master has let me copy it onto my potsherd.

define trait taught-sign
  phrases en-US
    only-drawn:
      It is a drawing. The master decides which ones I may copy.

  on the player taking
    refuse only-drawn

## Every carved text turns on one sign. Until I know that sign, the text stops
## me there; afterwards the same wall gives its meaning.

define trait inscribed
  data
    sign: entity

  phrases en-US
    stopped:
      One sign stops me, and the rest will not go on without it.
    reading:
      I read it through to the end.

  on the player examining, reading
    phrase stopped when not its sign is in the potsherd
    phrase reading when its sign is in the potsherd

## I keep what I still need, and nobody but the master wants a jar or a pattern.

define trait wants-nothing
  on the player giving
    refuse wants-none-of-it

## Mending a false sign is a painter's work, and nobody else's.

define trait mendable
  on Meryet mending
    change it to mended
    phrase meryet-mends

define action mending
  grammar
    mend the target
    correct the target
  the target must be reachable
  default responses
    no answer:
      phrase not-my-hand

## Merneb is moved by praise and by insult, and by nothing else.

define trait touchy
  on the player praising
    phrase merneb-already when it is softened
    phrase merneb-softens when it is guarding
    phrase merneb-thaws when it is insulted
    select on its state
      when insulted
        change it to guarding
      when guarding
        change it to softened

  on the player insulting
    change it to insulted
    phrase merneb-bristles

define action praising
  grammar
    praise or flatter or compliment the target
  the target must be reachable
  default responses
    no answer:
      phrase praise-wasted

define action insulting
  grammar
    insult or threaten the target
  the target must be reachable
  default responses
    no answer:
      phrase no-insult

## The gate opens to the three names in the order the wall gives them.

define trait guardian
  on the player naming while the player is not in the Hall of Gates
    refuse named-to-nobody

  on the player naming while Nebnefer is formal
    refuse named-unheard

  on the player naming while Nebnefer is satisfied
    refuse named-already

  on the player naming while Nebnefer is not satisfied
    phrase name-spoken

define action naming
  grammar
    name the guardian
    call the guardian
  the guardian must be visible
  default responses
    no answer:
      phrase no-guardian

define machine the naming
  starts unnamed

  state unnamed
    when event wakeful-named: one-named
    when event knife-named: faltered
    when event shadows-named: faltered

  state one-named
    when event knife-named: two-named
    when event wakeful-named: faltered
    when event shadows-named: faltered

  state two-named
    when event shadows-named: all-named
    when event wakeful-named: faltered
    when event knife-named: faltered

  state faltered
    on enter
      phrase names-wrong
    when event wakeful-named: one-named
    when event knife-named: faltered
    when event shadows-named: faltered

  state all-named, terminal
    on enter
      change Nebnefer to satisfied
      change the cedar gate to open
      phrase names-right

## The slab sits on two beds. It binds when one side stands two measures lower.

define condition slab-tilted: (the east bed is full and the west bed is spent) or (the west bed is full and the east bed is spent)
define condition slab-seated: the east bed is spent and the west bed is spent

define trait sand-bed
  sand-bed states, reversible: full, half, spent

  on the player tapping while not the player has the mallet
    refuse no-mallet

  on the player tapping while slab-tilted
    refuse slab-bound

  on the player tapping while it is spent
    refuse bed-empty

  on the player tapping while it is not spent
    phrase sand-runs
    select on its state
      when full
        change it to half
      when half
        change it to spent
    phrase slab-tips when slab-tilted
    phrase theft-told when slab-seated and the grain sack is known
    win tomb-finished when slab-seated

  on the player shovelling while not the player has the basket
    refuse no-basket

  on the player shovelling while it is full
    refuse bed-is-full

  on the player shovelling while it is not full
    phrase sand-back
    select on its state
      when half
        change it to full
      when spent
        change it to half

define action tapping
  grammar
    tap or knock the target
    knock out the target
    tap or knock the target with the tool
  the tool is an instrument
  the target must be reachable
  default responses
    no answer:
      phrase nothing-to-tap

define action shovelling
  grammar
    shovel sand into the target
    put sand into or in the target
    fill the target with sand
  the target must be reachable
  default responses
    no answer:
      phrase no-sand-there

## The master hears one name, and only with the proof behind it.

define condition proof-ready: not the offering text is forged and the player has the nicked chisel and the tally ostracon is read

define action accusing
  grammar
    accuse the man
  the man is a topic
  about "huy":
    change Huy to named
    phrase huy-named
    move the mallet to the player
  about "ipy", "qen":
    phrase wrong-man
  default responses
    no answer:
      phrase not-a-carver

  on the player accusing while the player is not in the Draughtsmen's Room
    refuse nobody-to-judge

  on the player accusing while the mallet is not in Khaemwaset
    refuse judged-already

  on the player accusing while proof-lacking
    refuse no-proof

define condition proof-lacking: not proof-ready

create the Valley
  a region

create the Upper Tomb
  a region

create the Lower Tomb
  a region

create the Valley Path
  a room
  in the Valley
  north to the Cut Court
  east to the Workmen's Huts
  west to the Water Station

  A white path climbs between walls of white rock. The tomb's court is north,
  the workmen's huts stand to the east, and the water donkeys are unloaded to
  the west.

create the Workmen's Huts
  a room
  in the Valley
  north to the Grain Store through the reed mat
  north is blocked while not Merneb is softened: merneb-legs
  up to the Cliff Ledge

  Low huts of piled stone, roofed with palm. The crew's grain store is north,
  behind a hanging reed mat, and a goat track goes up the cliff.

create a reed mat aka mat
  a door, singular

  A mat of split reed, tied across the doorway with the foreman's own knot.

create the Grain Store
  a room
  in the Valley

  A square of shade that smells of barley. Sacks lean along one wall. There
  are fewer of them than there are pale rings on the floor where sacks have
  stood.

create the Cliff Ledge
  a room
  in the Valley

  From here the whole valley lies open, and the tomb is one small dark door in
  it. Somebody comes up here to do accounts where he will not be watched.

create the Water Station
  a room
  in the Valley

  Donkeys doze beside a stone cistern sunk to its rim in the gravel. The path
  is back to the east.

create the Cut Court
  a room
  in the Valley
  west to the Chip Heap
  north to the First Doorway

  A court cut square into the foot of the cliff. The tomb's doorway is north.
  West, a trail of white dust leads to the heap where the chips are thrown.

create the Chip Heap
  a room
  in the Valley

  Years of cut stone have been tipped down the slope here. The court is back
  to the east.

create the First Doorway
  a room
  in the Upper Tomb
  north to the First Corridor

  The doorway is taller than it needs to be for a man. A copper mirror is set
  to throw the sun northward down the passage.

create the First Corridor
  a room
  in the Upper Tomb
  east to the Offering Niche
  west to the Pigment Room
  north to the Second Corridor

  Mirrored light lies along the floor like a strip of cloth. The offering niche
  opens to the east and the pigment room to the west, and the corridor goes on
  north.

create the Offering Niche
  a room
  in the Upper Tomb

  A shallow room for the giving of bread and beer. One long offering text is
  carved across its back wall.

create the Pigment Room
  a room
  in the Upper Tomb

  Bowls of ground colour stand in rows: ochre, soot black, and a blue that the
  painters count by the spoon.

create the Second Corridor
  a room
  in the Upper Tomb
  east to the Draughtsmen's Room
  north to the Well Chamber

  The light is thinner here. A lit doorway east is the draughtsmen's, and the
  corridor ends north at the well.

create the Draughtsmen's Room
  a room
  in the Upper Tomb

  A side chamber swept so clean that I always look back at my own footprints.
  A practice board leans on the wall where the light is best.

create the Well Chamber
  a room
  in the Upper Tomb
  north to the Pillared Hall

  A shaft drops through the floor, to swallow flood water and thieves. Planks
  cross it to the north. A well text runs around the walls at the height of my
  chin.

create the Pillared Hall
  a room
  in the Upper Tomb
  west to the Carvers' Bay
  down to the Descending Stair
  down is blocked while not lit-way: stair-too-dark

  first time
    I had been told about the ceiling and had not believed it. Four square
    pillars go up into a painted night, dark blue from wall to wall, and every
    star in it has five yellow arms. When I remember to look down, there is a
    carvers' bay to the west and a stair cut into the floor.

  Four square pillars hold up a painted night. The carvers' bay is west and the
  stair goes down.

create the Carvers' Bay
  a room
  in the Upper Tomb

  Dust as fine as flour covers everything here that has not been picked up
  today. The hall is back to the east.

create the Descending Stair
  a room, dark
  in the Lower Tomb
  down to the Lower Corridor
  states: clean, smudged

  after the player entering while smoking
    phrase soot-touches when the Descending Stair is clean
    phrase soot-again when the Descending Stair is smudged
    change the Descending Stair to smudged
    move the player to the Pillared Hall

  Steep steps, each one cut a little differently from the last. The painted
  stars follow the stair down, close enough to touch.

create the Lower Corridor
  a room, dark
  in the Lower Tomb
  west to the Unfinished Room
  north to the Hall of Gates

  The air is still and old. A gate text is cut in tall columns along the wall.
  A rough opening leads west, and the corridor goes on north.

create the Unfinished Room
  a room, dark
  in the Lower Tomb

  The masons struck bad rock here and went away. Nobody has any reason to come
  in, and the dust by the door has been swept.

create the Hall of Gates
  a room, dark
  in the Lower Tomb
  north to the Burial Chamber through the cedar gate

  Three guardians are painted on a cedar gate in the north wall, side by side
  and all the same height, so that the picture alone does not say who comes
  first.

create a cedar gate
  a door, singular

  Cedar from over the sea, with a bolt as thick as my wrist.

  on the player opening while Nebnefer is formal
    refuse gate-not-greeted

  on the player opening while Nebnefer is asking
    refuse gate-not-named

create the Burial Chamber
  a room, dark
  in the Lower Tomb
  west to the Treasury
  east to the Annexe
  north to the Slab Passage

  first time
    My lamp is a small thing in here. The walls lean back from it, gold and
    red, and in the middle the stone coffin waits with its lid propped open on
    blocks. I find I am walking on the sides of my feet. Doorways lead west and
    east, and a passage goes north.

  The stone coffin waits with its lid propped open. Doorways lead west and
  east, and a passage goes north.

create the Treasury
  a room, dark
  in the Lower Tomb

  Shelves cut in the rock, empty, each with a name painted under it for what
  will stand there tonight.

create the Annexe
  a room, dark
  in the Lower Tomb

  A little room for oil and wine. It has been swept, and the marks of the broom
  are still in the dust.

create the Slab Passage
  a room, dark
  in the Lower Tomb
  up to the Sand Room

  A narrow way under a hanging slab. A shaft with footholds goes up beside it.

create the Sand Room
  a room, dark
  in the Lower Tomb

  The top of the great slab stands in the middle of the floor. A bed of sand
  holds up each end of it, one east and one west. A sand text is cut in the
  wall above.

create a practice board aka board, whitened board
  a supporter, singular, scenery
  in the Draughtsmen's Room

  A whitened board where the master draws for people who are slow. There are
  three signs on it today.

create a leaf sign aka leaf
  a thing, singular of leaf signs, taught-sign
  on the practice board

  A tall narrow door leaf with its pivots, drawn on the practice board.

create an arms sign
  a thing, singular of arms signs, taught-sign
  on the practice board

  Two arms spread wide, with open hands and nothing in them.

create a balance sign
  a thing, singular, taught-sign
  on the practice board

  A post, a beam, and a pan hanging from each end.

create a well text
  a thing, singular, scenery, readable, inscribed with sign the arms sign
  in the Well Chamber

  phrase stopped:
    I know the ripple for water and the walking legs. In one place the plaster is
    darker than the rest, and I cannot tell what was there.
  phrase reading:
    The water may rise, but the dead man shall pass. Where the plaster is dark
    and still damp, I can make out the edge of two spread arms underneath. For a
    while this wall said that he shall not.

create a sand text
  a thing, singular, scenery, readable, inscribed with sign the balance sign
  in the Sand Room

  phrase stopped:
    Sand, and stone, and stone, and sand. The sign that comes between them every
    time is a post with a beam across it, and I do not have it yet.
  phrase reading:
    A beam and two pans, over and over: keep them level. Let one measure run from
    the east bed and one from the west, turn about, until both beds are empty. If
    one side falls two measures below the other the stone will bind, and sand
    must be put back under the low side.

## The offering text is the lie the story turns on. Knowing the spread arms
## shows it; Meryet mends it only after I have seen it.

define condition arms-known: the arms sign is in the potsherd

create an offering text
  a thing, singular, scenery, mendable
  in the Offering Niche
  states: forged, exposed, mended

  on the player examining, reading
    phrase offering-stopped when not arms-known
    phrase offering-false when arms-known and not the offering text is mended
    phrase offering-true when arms-known and the offering text is mended
    change the offering text to exposed when arms-known and the offering text is forged

create a gate text
  a thing, singular, scenery, readable, inscribed with sign the leaf sign
  in the Lower Corridor

  phrase stopped:
    I can pick out an eye, a knife and a mouth. Each column begins with the same
    tall shape like a plank on two pegs, and I do not know what it says.
  phrase reading:
    A door leaf stands at the head of each column, so these are gates, and the
    columns are in order. At the first door, the Wakeful One. At the second
    door, the Knife Bearer. At the last door, She Who Swallows Shadows.

## The first task: water for the master's ink.

define trait fillable
  on the player filling while the player is not in the Water Station
    refuse no-water-here

  on the player filling while it is full
    refuse already-full

  on the player filling while it is not full
    change it to full
    phrase dips-it

define action filling
  grammar
    fill the target
    fill the target from or at [the] cistern
    dip the target in [the] cistern
  the target must be reachable
  default responses
    no answer:
      phrase holds-no-water

create a cistern
  a thing, singular, scenery
  in the Water Station

  Cool, dark, and guarded by nobody but the donkeys.

create a water jar aka jar
  a thing, singular, fillable
  in the Draughtsmen's Room
  states: dry, full

  A jar with a blue lotus band and a chip out of its lip.

  phrase detail while the water jar is full:
    It is full to the shoulder.

  on the player giving the water jar to Khaemwaset while the water jar is not full
    refuse jar-is-dry

create Khaemwaset aka master, scribe
  a person, honest, stubborn, devout
  pronouns he
  in the Draughtsmen's Room
  mood calm
  temperament duty over love
  carries the mallet
  never lies
  answers honestly

  A long, stooped man whose white hair has been shaved by somebody with better
  eyes than his. He looks at my hands before he looks at my face.

define greetings for Khaemwaset
  first time:
    phrase master-sends-for-water
  on return:
    phrase master-looks-up
  asked again:
    phrase master-names-tasks

define topics for Khaemwaset
  about the leaf sign while the water jar is not in Khaemwaset:
    refuse sign-not-earned
  about the leaf sign while the leaf sign is in the potsherd:
    refuse sign-already-taught
  about the leaf sign while the leaf sign is not in the potsherd:
    phrase leaf-asked-again
    Khaemwaset asks the-leaf-question
  about the arms sign while the pattern ostracon is not in Khaemwaset:
    refuse sign-not-earned
  about the arms sign while the arms sign is in the potsherd:
    refuse sign-already-taught
  about the arms sign while the arms sign is not in the potsherd:
    phrase arms-asked-again
    Khaemwaset asks the-arms-question
  about the balance sign while the lamp is not lit:
    refuse sign-not-earned
  about the balance sign while the linen strip is not in the lamp:
    refuse sign-not-earned
  about the balance sign while the linen strip is not salted:
    refuse sign-not-earned
  about the balance sign while the balance sign is in the potsherd:
    refuse sign-already-taught
  about the balance sign while the balance sign is not in the potsherd:
    phrase balance-asked-again
    Khaemwaset asks the-balance-question
  about "the tasks", "task", "work", "signs":
    phrase master-names-tasks
  about "huy", "ipy", "qen", "the false signs", "the carver":
    phrase master-wants-proof
  about "merneb", "grain", "sacks":
    phrase master-on-grain when the grain sack is known
    phrase master-on-merneb when not the grain sack is known

define conversation the-leaf-lesson for Khaemwaset, blocking
  opens when Khaemwaset has the water jar
  beat:
    phrase jar-welcome
    Khaemwaset asks the-leaf-question
  conclusion:
    phrase leaf-closing when the leaf sign is in the potsherd
    phrase left-unanswered when not the leaf sign is in the potsherd

define exchange the-leaf-question for Khaemwaset, blocking
  answer "gates", "gate", "among gates", "doors", "door":
    move the leaf sign to the potsherd
    phrase leaf-learned
  answer "boats", "boat", "among boats":
    phrase leaf-wrong
    Khaemwaset asks the-leaf-question

create a firepot aka coal, cup, cord
  a thing, singular

  A lidded clay cup with a live coal in it, wrapped in wet cord so that I can
  carry it.

  on the player giving the firepot to Khaemwaset
    refuse still-needed

create Meryet aka painter
  a person, honest, loyal, remorseful, wants-nothing
  pronouns she
  in the Pillared Hall
  mood calm
  temperament duty over fear
  knows false-signs, witnessed, certain
  burdened by false-signs

  A small woman with blue under her nails. She holds her brush in her teeth when
  she is thinking, and she is thinking now.

  on every turn while the Descending Stair is smudged, once
    change Meryet's mood to angry
    phrase meryet-smells-smoke

  goal confide, high
    active when arms-known
    wait for the player is in the Pillared Hall
    seek the player
    say meryet-confides to the player

  goal mend-in-secret, medium
    active when the offering text is exposed
    wait for the player is not in the Offering Niche
    move to the Offering Niche
    mend the offering text
    move to the Pillared Hall

define topics for Meryet
  about "the false signs", "signs", "wall", "walls", "plaster":
    phrase meryet-evades when not arms-known
    phrase meryet-explains when arms-known
  about "stars", "ceiling", "smoke", "stair":
    phrase meryet-on-stars when the Descending Stair is clean
    phrase meryet-on-smudge when not the Descending Stair is clean
  about "wick", "lamp", "salt":
    phrase meryet-on-wicks
  about "merneb":
    phrase meryet-on-merneb

define greetings for Meryet
  first time:
    phrase meryet-greets
  on return:
    phrase meryet-nods

define manner for Meryet
  when Meryet is angry:
    voice cold
  when Meryet is calm:
    beat "She turns the brush over in her fingers."
    beat "She looks up at her stars and down again."

create Merneb aka foreman
  a person, vain, very impulsive, cunning, touchy, wants-nothing
  pronouns he
  in the Workmen's Huts
  mood content
  temperament fear over honor
  states, reversible: guarding, insulted, softened

  The foreman sits with his back against the doorpost of the grain store, so
  that nobody can go by without his moving his legs. His kilt is very white.

  on every turn while Merneb is here, once
    phrase merneb-looms

  on every turn while Merneb is here and one chance in 5
    phrase merneb-shouts

define phrase merneb-shouts, cycling
  "You there! Lift with the legs!" Merneb shouts, at nobody I can see.
or
  "Is that what I pay for?" Merneb asks the empty path.
or
  Merneb claps his hands twice and looks round to see who has heard it.

define topics for Merneb
  about "the grain", "barley", "sacks", "stolen grain":
    change Merneb to insulted
    change Merneb's mood to angry
    phrase merneb-insulted
  about "salt", "the grain store", "store":
    phrase merneb-lets-in when Merneb is softened
    phrase merneb-refuses when not Merneb is softened
  about "huy":
    phrase merneb-on-huy
  about "the crew", "his work", "tomb", "work":
    phrase merneb-boasts

define greetings for Merneb
  first time:
    phrase merneb-greets
  on return:
    phrase merneb-again

create Nebnefer aka doorkeeper
  a person, devout, stubborn, wants-nothing
  pronouns he
  in the Hall of Gates
  mood calm
  never breaks a promise
  states: formal, asking, satisfied

  The doorkeeper sits on a folding stool with both hands on his staff. He has
  no lamp of his own. I do not think he has needed one for years.

  goal hail-the-stranger, high
    active when the player is in the Hall of Gates and Nebnefer is formal
    say nebnefer-hails to the player

define greetings for Nebnefer
  first time:
    change Nebnefer to asking
    phrase nebnefer-greets
  on return:
    phrase nebnefer-returns

define conversation the-watch for Nebnefer, passive
  opens when Nebnefer is asking
  beat:
    phrase nebnefer-asks-names
  beat, when Nebnefer is satisfied:
    phrase nebnefer-content
  on parting:
    phrase nebnefer-go-in-peace
  conclusion:
    phrase nebnefer-last

define topics for Nebnefer
  about "the names", "guardians", "gate":
    phrase nebnefer-on-names

define manner for Nebnefer
  when Nebnefer is satisfied:
    beat "He smiles, and it takes him some time."
    beat "He pats the side of the gate as if it were a cow."
  when not Nebnefer is satisfied:
    beat "He strikes the floor once with his staff."

create a cliff aka rock, white rock
  a thing, singular of cliffs, scenery
  in the Valley

  White limestone, split by the heat, and too bright to look at for long.

create a path aka track, goat track, gravel
  a thing, singular, scenery
  in the Valley

  Trodden by the crew every morning and every night.

create some donkeys
  a thing, plural, scenery
  in the Water Station

  They have carried water since before dawn and have no opinions left.

create some low huts aka huts, roofs, palm
  a thing, plural, scenery
  in the Workmen's Huts

  Stone below and palm above. The men sleep here all week and go home on the tenth day.

create some sacks aka barley, rings
  a thing, plural, scenery
  in the Grain Store

  Barley for the crew. The pale rings beside them are wider than these sacks.

create a white dust
  a thing, singular of white dusts, scenery
  in the Cut Court

  It has been walked into a path of its own, going west.

create a copper mirror
  a thing, singular, scenery
  in the First Doorway

  A polished copper sheet on a stand. A boy comes every hour to turn it after the sun.

create some bowls of colour aka ochre, pigment, blue, bowls
  a thing, plural of bowl of colour, scenery
  in the Pigment Room

  The blue is made in a furnace and costs more than I do.

create a deep shaft aka shaft
  a thing, singular, scenery
  in the Well Chamber

  I drop a chip in, and have time to wonder about it before it lands.

create some planks
  a thing, plural, scenery
  in the Well Chamber

  Two planks, side by side, worn pale in the middle.

create some pillars aka wet pillar
  a thing, plural, scenery
  in the Pillared Hall

  Square, white, and taller than any tree in my village. One is still wet.

create a ceiling aka stars, star, painted night
  a thing, singular, scenery
  in the Pillared Hall and the Descending Stair

  Dark blue, and full of yellow stars with five arms each.

create some steps aka stair, stairs
  a thing, plural, scenery
  in the Descending Stair

  Cut by several men who did not talk to each other.

create a cracked rock aka bad rock
  a thing, singular, scenery
  in the Unfinished Room

  It comes away in the hand like stale bread.

create a stone coffin aka coffin, lid, sarcophagus
  a thing, singular, scenery
  in the Burial Chamber

  Red granite, polished until my lamp stands in it. It is empty until tonight.

create some painted walls
  a thing, plural, scenery
  in the Burial Chamber

  Gold and red, and not one false sign that I can find. Meryet has been here before me.

create some empty shelves
  a thing, plural of empty shelf, scenery
  in the Treasury

  Linen, says the word under one of them. I have to take the rest on trust.

create some broom marks aka marks
  a thing, plural, scenery
  in the Annexe

  Someone walked out backwards, sweeping, so as to leave no footprints.

create a hanging slab aka slab
  a thing, singular, scenery
  in the Slab Passage and the Sand Room

  One stone, longer than two men, held in grooves cut down the walls.

create a stool aka staff
  a thing, singular, scenery
  in the Hall of Gates

  A folding stool, and a staff worn thin where two hands go.

create some guardians
  a thing, plural, scenery
  in the Hall of Gates

  The first has eyes painted wide open, even at the back of his head. The second
  holds a knife in each hand. The third is a woman with her mouth open and the
  dark going into it. Beside each there is a space, but no number.

create Wakeful One aka wakeful
  a thing, singular, scenery, guardian
  in the Hall of Gates

  His eyes are painted open on every side of his head.

  after the player naming
    emit wakeful-named

create Knife Bearer aka knife
  a thing, singular, scenery, guardian
  in the Hall of Gates

  A red man with a knife in each hand.

  after the player naming
    emit knife-named

create She Who Swallows Shadows aka swallower, shadows
  a thing, singular, scenery, guardian
  in the Hall of Gates

  Her mouth is open, and the painted dark runs into it like water.

  after the player naming
    emit shadows-named

create Huy aka carver
  a person, cowardly, honest, remorseful, wants-nothing
  pronouns he
  in the Carvers' Bay
  mood nervous
  temperament love over honor
  states: denying, confessed, named

  A thin young man with stone dust in his eyebrows. He stops work when I come in
  and does not start again.

define topics for Huy
  about "the false signs", "signs", "arms", "offering text", "wall":
    phrase huy-denies when Huy is denying
    phrase huy-explains when not Huy is denying
  about "ipy", "qen", "carvers":
    phrase huy-on-others
  about "children", "family", "grain":
    phrase huy-on-children
  about "merneb":
    phrase huy-on-merneb

define greetings for Huy
  first time:
    phrase huy-greets
  on return:
    phrase huy-flinches

define manner for Huy
  when Huy is nervous:
    beat "He wipes his hands, and then wipes them again."
    beat "He looks past me at the door."

create a tool chest aka chest, box
  a container, singular, scenery, openable, starts open
  in the Carvers' Bay

  A long box for the bronze chisels. Each man scratches his own mark on his
  handles, so that nobody goes home with another man's edge.

create a nicked chisel
  a thing, singular
  in the tool chest

  A scorpion is scratched on the handle. There is a nick in the cutting edge,
  no wider than a barley grain, that would leave a ridge in every stroke.

  after the player showing the nicked chisel to Huy
    phrase huy-owns-up when Huy is denying
    change Huy to confessed when Huy is denying

  on the player giving the nicked chisel to Khaemwaset
    refuse still-needed

create a broad chisel
  a thing, singular
  in the tool chest

  A hare is scratched on the handle. The edge is straight and bright.

create a narrow chisel
  a thing, singular
  in the tool chest

  A lotus is scratched on the handle. The edge is worn but whole.

create a tally ostracon aka tally
  a thing, singular of tally ostraca, readable
  on the ledge stone
  states: dusty, read

  on the player examining, reading
    change the tally ostracon to read
    phrase tally-says

create a ledge stone aka stone
  a supporter, singular, scenery
  in the Cliff Ledge

  A flat stone, warm, at the right height for a man doing sums.

create a grain sack
  a thing, singular
  in the Unfinished Room
  states: unnoticed, known

  A full sack of barley, one of eleven stacked in the dark. The clay seal on its
  neck belongs to the temple stores. This is the burial's grain.

  on the player taking
    refuse sack-too-heavy

  after the player examining
    change the grain sack to known
    phrase sack-understood, once

create a mallet
  a thing, singular

  Acacia wood, dark with one man's hand. It has been used for foundations.

  on the player giving the mallet to Khaemwaset
    refuse still-needed

create a basket
  a thing, singular
  in the Sand Room

  A palm basket for carrying sand, left upside down to keep the sand out of it.

  on the player giving the basket to Khaemwaset
    refuse still-needed

create an east bed aka east plug, east sand
  a thing, singular, scenery, sand-bed
  in the Sand Room

  A pit packed with sand under the eastern end of the slab, with a clay plug low
  in its side.

  phrase detail while the east bed is full:
    It is full.
  phrase detail while the east bed is half:
    One measure has run out of it.
  phrase detail while the east bed is spent:
    It is empty.

create a west bed aka west plug, west sand
  a thing, singular, scenery, sand-bed
  in the Sand Room

  A pit packed with sand under the western end of the slab, with a clay plug low
  in its side.

  phrase detail while the west bed is full:
    It is full.
  phrase detail while the west bed is half:
    One measure has run out of it.
  phrase detail while the west bed is spent:
    It is empty.

create a potsherd aka shard, sherd, sign list, signs, wine jar
  a container, singular

  A curved piece of a broken wine jar, white inside. I copy my signs on it, the
  ones I am allowed to say I know.

  on the player inserting, emptying
    refuse not-a-bowl

  on the player giving the potsherd to Khaemwaset
    refuse still-needed

## The second task: the pattern that somebody threw away.

create a heap of chips aka heap, chips, flakes
  a supporter, singular of heaps of chips, scenery
  in the Chip Heap

  White flakes, thumb-sized to head-sized. A flat one can be written on, and
  a flat one that has been written on can still be thrown away.

create a pattern ostracon aka pattern, flake
  a thing, singular of pattern ostraca, concealed
  on the heap of chips

  A flat flake of limestone covered in the master's small quick hand: every
  text in the tomb, in little. The offering text is there, and it is one sign
  shorter than the wall.

define conversation the-arms-lesson for Khaemwaset, blocking
  opens when Khaemwaset has the pattern ostracon
  beat:
    phrase pattern-welcome
    Khaemwaset asks the-arms-question
  conclusion:
    phrase arms-closing when the arms sign is in the potsherd
    phrase left-unanswered when not the arms sign is in the potsherd

define exchange the-arms-question for Khaemwaset, blocking
  answer "refuse", "they refuse", "refusing":
    move the arms sign to the potsherd
    phrase arms-learned
  answer "give", "they give", "giving":
    phrase arms-wrong
    Khaemwaset asks the-arms-question

## The third task: a flame that does not smoke. Only salted linen burns clear.

define condition fitted-wick: it is a wick and it is in the lamp
define condition clear-wick: the linen strip is in the lamp and the linen strip is salted
define condition burning-clear: the lamp is lit and clear-wick
define condition smoking: the lamp is lit and not clear-wick
define condition lit-way: the player has the lamp and the lamp is lit

define trait wick

define trait mineral

define trait saltable
  on the player salting while it is not plain
    refuse already-salted

  on the player salting while it is plain
    change it to salted
    phrase salts-it

define action salting
  grammar
    salt the target with the item
    rub the item into or on the target
  the item must be held
  the target must be reachable
  default responses
    no answer:
      phrase salt-wasted

  on the player salting while the item is not a mineral
    refuse only-salt

create a shelf
  a supporter, singular of shelves, scenery
  in the First Corridor

  A ledge left in the rock for lamps.

create a lamp
  a container, singular, light-source with the firepot, starts unlit
  on the shelf
  holds 1

  A clay saucer of oil, pinched at one side to hold a wick.

  phrase detail while smoking:
    It is lit, and it smokes like a kitchen.
  phrase detail while burning-clear:
    It burns with a small clean flame and no smoke at all.

  on the player lighting while no fitted-wick
    refuse no-wick

  on the player lighting while the player is in the Lower Tomb and not clear-wick
    refuse never-down-here

  after the player lighting
    phrase lights-clear when clear-wick
    phrase lights-smoky when not clear-wick

  on every turn while the lamp is lit and no fitted-wick
    change the lamp to unlit
    phrase lamp-dies

  on the player giving the lamp to Khaemwaset
    refuse still-needed

create a dirty wick
  a thing, singular, wick
  in the lamp

  A twist of old rag, black and greasy from end to end.

create a linen strip aka strip, linen
  a thing, singular, wick, saltable
  in the Pigment Room
  states: plain, salted

  A strip torn from a clean painter's cloth, about as long as my hand.

  phrase detail while the linen strip is salted:
    It is stiff and gritty with salt.

  on the player giving the linen strip to Khaemwaset
    refuse still-needed

create a lump of salt aka salt
  a thing, singular of lumps of salt, mineral
  in the Grain Store

  Grey salt from the desert lakes. The crew is paid some of it. The old women
  say that a salted wick burns without smoke.

  on the player giving the lump of salt to Khaemwaset
    refuse still-needed

define conversation the-balance-lesson for Khaemwaset, blocking
  opens when burning-clear and the player has the lamp
  beat:
    phrase lamp-welcome
    Khaemwaset asks the-balance-question
  conclusion:
    phrase balance-closing when the balance sign is in the potsherd
    phrase left-unanswered when not the balance sign is in the potsherd

define exchange the-balance-question for Khaemwaset, blocking
  answer "level", "when level", "both level":
    move the balance sign to the potsherd
    phrase balance-learned
  answer "low", "one low", "when one is low":
    phrase balance-wrong
    Khaemwaset asks the-balance-question

define phrases en-US
  pattern-welcome:
    Khaemwaset holds the flake at the end of his arm and then against his nose.
    "Mine," he says. "And whole." He taps the board. "Two arms, spread, with
    nothing in the hands. Do they give, or do they refuse?"
  arms-learned:
    "They refuse," I say.{br}
    "They refuse. Put them in front of a thing and it is not so. It is the
    smallest lie a wall can tell." I copy the spread arms on my potsherd.
  arms-wrong:
    "Give what?" says Khaemwaset. "Look at the hands. Give, or refuse?"
  arms-closing:
    "Read the offering text again now that you have the arms," says Khaemwaset.
    "And find me a flame that does not smoke. I will not have soot carried under
    a painted ceiling."
  lamp-welcome:
    Khaemwaset passes his hand above the flame and looks at his palm. It is
    clean. "Good. Then you can go below, and there is a sign you will need
    there." He taps the board. "The balance. When does it speak the truth? When
    one pan is low, or when they are level?"
  balance-learned:
    "When they are level," I say.{br}
    "Remember that, if they ever make you count for them." I copy the balance on
    my potsherd.
  balance-wrong:
    "That is how a thief likes it," says Khaemwaset. "Low, or level?"
  balance-closing:
    "The doorkeeper sits below, at the gates," says Khaemwaset. "He is older than
    I am. Greet him before you ask him for anything."
  already-salted:
    It has all the salt it will hold.
  salts-it:
    I crush the salt with my thumb and work it into the weave until the cloth
    is stiff.
  only-salt:
    There is no use in rubbing that into anything.
  salt-wasted:
    That would only waste the salt.
  no-wick:
    There is no wick in the lamp, only oil.
  never-down-here:
    Not with that wick, and not under this ceiling.
  lights-clear:
    I tip a coal to the wick. The flame stands up straight, and nothing rises
    from it but light.
  lights-smoky:
    I tip a coal to the wick. It catches, and a rope of black smoke goes up.
  lamp-dies:
    With no wick in it, the lamp goes out.
  stair-too-dark:
    I put one foot down and cannot find the second step. No two of them are the
    same height. I will not go down there without a light.
  soot-again:
    The smoke goes ahead of me down the stair as if it knew the way. I turn round
    before it finds another star.
  soot-touches:
    The lamp smokes. I am four steps down when I see the nearest star turn from
    yellow to brown, and I back up the stair with my hand over the flame.
  meryet-mends:
    Meryet wets a brush, looks once over her shoulder, and lays plaster over the
    two spread arms.
  not-my-hand:
    My hand is not fit to touch a finished wall. That is a painter's work.
  merneb-already:
    "Yes, yes," says Merneb, who would hear it again tomorrow.
  merneb-softens:
    I tell Merneb that no crew in the valley is so well led, and that everybody
    says so. He strokes his chin. "Do they?" he says, and draws in his legs from
    the doorway.
  merneb-thaws:
    I say that I spoke like a fool, and that a foreman of his name is above
    noticing it. Merneb breathes out. He is not pleased yet, but he is listening.
  merneb-bristles:
    Merneb goes dark in the face. "To me?" he says, loudly enough for the whole
    valley. "To ME?" He sets both feet against the far doorpost.
  praise-wasted:
    Nobody here is short of praise, or hungry for mine.
  no-insult:
    I have enough trouble without that.
  merneb-legs:
    Merneb's legs are across the doorway, and he does not move them. "Store's
    shut," he says. "To boys."
  merneb-looms:
    Merneb looks me up and down, and I stand straighter without meaning to.
  merneb-insulted:
    "Grain?" Merneb is on his feet. "Who has been talking about grain?" When he
    sits down again his legs are across the doorway and his face is shut.
  merneb-lets-in:
    "Salt? Take a lump. Take two," says Merneb. "Tell them who gave it to you."
  merneb-refuses:
    "Everybody wants something," says Merneb. "Nobody says why they should have
    it from me."
  merneb-on-huy:
    "Huy? Good hands. Too many children." Merneb looks at his own nails.
  merneb-boasts:
    "Finished to the day," says Merneb. "Write that down, when you can write. The
    foreman was Merneb."
  merneb-greets:
    "The scribe's boy," says Merneb. "Do you know who you are talking to? Most
    people find something handsome to say."
  merneb-again:
    "You again," says Merneb.
  named-to-nobody:
    There is nobody here to hear it.
  named-unheard:
    The doorkeeper looks straight ahead. A name is not a greeting, and he has
    not been greeted.
  named-already:
    The gate stands open. I need not trouble them again.
  name-spoken:
    I say the name aloud, as clearly as I can.
  no-guardian:
    That is not one of the guardians on the gate.
  names-wrong:
    Nebnefer shakes his head. "They do not stand in that order. Begin again,
    from the first."
  names-right:
    "They know you," says Nebnefer. He gets up, a joint at a time, and draws the
    bolt. The cedar gate swings back without a sound.
  gate-not-greeted:
    The doorkeeper lays his staff across the gate. "Nobody comes to this door
    without a greeting."
  gate-not-named:
    The doorkeeper lays his staff across the gate. "Name them first. All three,
    as they stand."
  nebnefer-hails:
    "Peace on your coming, whoever you are," says the old man on the stool. He
    waits, and I understand that it is my turn.
  nebnefer-greets:
    "Peace on your sitting, father," I say, and bow.{br}
    "Ah," says the doorkeeper. "Somebody taught you. I am Nebnefer. I keep this
    gate."
  nebnefer-returns:
    "You are welcome back," says Nebnefer.
  nebnefer-asks-names:
    "Three stand before the chamber," says Nebnefer. "Name them to me in their
    order, first door to last, and I will draw the bolt. The wall behind you has
    them, if you can read it."
  nebnefer-go-in-peace:
    "Go in peace," says Nebnefer.
  nebnefer-last:
    "Walk softly in there," says Nebnefer. "He has not come yet, but it is his."
  nebnefer-content:
    "It is a long time since anybody got that right at the first asking or the
    fifth," says Nebnefer.
  nebnefer-on-names:
    "I will not say them for you. I gave my word to the men who painted them,"
    says Nebnefer. "They are on the wall of the corridor, a column to each."
  no-mallet:
    The plug is baked hard. I would need a mallet, and the right to use it.
  slab-bound:
    The slab has tipped and bitten into its groove. Nothing will move until the
    low side is built up with sand.
  bed-empty:
    There is nothing left in it to run out.
  sand-runs:
    I knock the plug out, count one measure as the sand hisses past my feet, and
    drive the plug back.
  slab-tips:
    One end of the slab drops, the other does not, and the stone shrieks and
    stops. It has bound.
  theft-told:
    They will be able to count what is owed him, too. The temple's men have
    carried eleven sealed sacks out of the unfinished room, and nobody has seen
    Merneb since noon.
  tomb-finished:
    The last sand runs out. The slab goes down level, both ends together, and
    settles into its seat with a sound I feel in my teeth. I climb up through the
    painted dark to the doorway. The sun is on the western cliff, and up the
    valley, very small, come the torches. Khaemwaset stands beside me. "Read me
    something," he says, and I turn round to the wall and read.
  no-basket:
    I cannot move enough sand with my hands.
  bed-is-full:
    It will take no more.
  sand-back:
    I carry sand back by the basket and pack it in until one measure is made up
    and the stone groans upward a little.
  nothing-to-tap:
    That does not need knocking about.
  no-sand-there:
    Sand does not belong there.
  nobody-to-judge:
    There is no use in saying it here. It is Khaemwaset who must hear it.
  judged-already:
    "You have told me," says Khaemwaset. "Now finish the work."
  no-proof:
    "No," says Khaemwaset. "A name is a man's whole life. I will not hear one
    until you have seen the false cut, and hold the tool that made it, and can
    tell me whose mark it carries."
  not-a-carver:
    "He is no carver," says Khaemwaset. "There are three. Huy, Ipy and Qen."
  wrong-man:
    Khaemwaset turns the nicked chisel over. "Look at the mark again," he says,
    "and then at the tally, and then be ashamed."
  huy-named:
    "Huy," I say. I show the nick, and I tell him about the ridge in the cut and
    the scorpion on the tally.{br}
    Khaemwaset is quiet for some time. "Then he will cut it again, properly, and
    Meryet will paint it in front of everybody. And he will tell me who paid."
    He holds out his own mallet. "One thing is left. Go through the gate and up
    to the sand, and lower the slab. Keep it level."
  offering-stopped:
    I know bread, and beer, and the seated man. After every gift the same shape
    comes, two lines with little hands, and it stops me each time.
  offering-false:
    A thousand of bread, and then two spread arms: not given. A thousand of beer:
    not given. The arms do not belong. They are cut over the edge of the signs
    beside them, and a thin ridge runs down the middle of every stroke, as if the
    blade had a nick in it.
  offering-true:
    A thousand of bread, a thousand of beer, eleven sacks of barley, given. The
    plaster is still wet where the spread arms used to be. Somebody has been here
    with a brush.
  tally-says:
    Even I can read this one, since it is for carvers. A hare, and beside it a
    man with a big nose: Ipy. A lotus and a fat man: Qen. A scorpion and a thin
    man with five children: Huy. Under the scorpion somebody has added three
    sacks, and no reason.
  sack-too-heavy:
    I cannot lift it. Whoever brought it down had help.
  sack-understood:
    Three rings of dust are empty. Three sacks have gone already, to somebody.
  meryet-confides:
    Meryet comes round the pillar and stands close. "You can read the arms now.
    I saw it in your face," she says quietly. "I have been painting them out. At
    night, one at a time. I should have told him. I was afraid he would think I
    had put them there."
  meryet-evades:
    "I paint what is drawn for me," says Meryet, too quickly.
  meryet-explains:
    "They are cut, not painted, so it was a carver," says Meryet. "Look at the
    strokes in the offering text before I get to it. The blade had something
    wrong with it."
  meryet-on-stars:
    "Two thousand and six," says Meryet. "Do not bring smoke near them."
  meryet-on-smudge:
    "One of my stars is brown," says Meryet. "I will remember who did that."
  meryet-on-wicks:
    "Clean linen, with salt rubbed into it," says Meryet. "There are strips in
    the pigment room. The foreman sits on the salt."
  meryet-on-merneb:
    "Tell him he is a great man," says Meryet. "It costs you nothing, and he
    never checks."
  meryet-greets:
    "Mind the wet pillar," says Meryet round her brush.
  meryet-smells-smoke:
    Meryet has come to the head of the stair. "Out," she says. "Put that out. Do
    you know how long one star takes?"
  meryet-nods:
    Meryet nods to me without taking her eyes off the wall.
  huy-denies:
    "I cut what is on the pattern," says Huy. "And nobody can find the pattern,
    so."
  huy-explains:
    "Merneb drew the arms on my palm with a burnt stick," says Huy. "Cut these
    after every gift, he said, and nobody will count what is not given."
  huy-on-others:
    "Ipy has gone home with his back. Qen is asleep somewhere," says Huy. "It is
    only me today."
  huy-on-children:
    "Five," says Huy. "They eat like ten." He stops, as if he had said too much.
  huy-on-merneb:
    "He is the foreman," says Huy, and looks at the door.
  huy-greets:
    "I was just sweeping," says Huy, who has no broom.
  huy-flinches:
    Huy looks up quickly, and down again.
  huy-owns-up:
    Huy looks at the scorpion for a long time. "The ration was late, and Merneb
    had grain," he says, so low that I have to lean in. "Three sacks. I did not
    know what the arms would do to him. I only cut them. Tell the master. I would
    rather it was you."
  still-needed:
    I still have a use for that today.
  wants-none-of-it:
    I hold it out. It is looked at, politely, and left in my hand.
  not-a-bowl:
    It is only a curved piece of a jar. It is for signs, and signs stay on it.
  master-wants-proof:
    "If you mean to accuse a man, accuse him," says Khaemwaset. "Have the proof
    in your hand when you do it."
  master-on-grain:
    "Eleven sacks, under the temple's own seal?" Khaemwaset closes his eyes. "I
    will send to the temple. You have done what I asked, and then some."
  master-on-merneb:
    "The foreman counts his crew's bread," says Khaemwaset, "and I count signs."
  no-water-here:
    There is no water here to fill it with.
  already-full:
    It is full already.
  dips-it:
    I kneel and hold it under until it stops talking.
  holds-no-water:
    That was not made to hold water.
  jar-is-dry:
    Khaemwaset turns the jar upside down over his palm, and we both watch
    nothing come out. "The cistern is in the valley," he says. "West of the
    path."
  jar-welcome:
    Khaemwaset wets his ink cake at last. Then he taps the practice board. "This
    is a door leaf. It stands after words for opening and shutting. Tell me
    where you would look for it. Among boats, or among gates?"
  leaf-asked-again:
    He taps the door leaf. "Would you look for it among boats, or among gates?"
  arms-asked-again:
    He taps the spread arms. "Do they give, or do they refuse?"
  balance-asked-again:
    He taps the balance. "Does it speak the truth when one pan is low, or when
    they are level?"
  sign-not-earned:
    "You have not earned that one," says Khaemwaset.
  sign-already-taught:
    "It is on your potsherd," says Khaemwaset. "Look there before you look at
    me."
  master-names-tasks:
    "A full jar, for the door leaf," says Khaemwaset. "My lost pattern, for the
    arms. A flame without smoke, for the balance. If I asked you something and
    you walked off, ask me about the sign again."
  leaf-learned:
    "Among gates," I say.{br}
    "So you can think. Copy it." I draw the door leaf on my potsherd, and it is
    mine.
  left-unanswered:
    "I asked you about a sign," says Khaemwaset, "and you went for a walk. Ask me
    about it when you have thought."
  leaf-closing:
    "Now find out who threw away my pattern," says Khaemwaset. "I drew every text
    in this tomb on one flake of stone, and it has gone. Look where things are
    thrown."
  leaf-wrong:
    "Do boats open and shut?" says Khaemwaset. "Think. Boats, or gates?"
  master-sends-for-water:
    "Hori. The texts in this tomb are wrong, and not by accident," says
    Khaemwaset. "I have no eyes for the lower walls and no legs for the valley,
    so I must have yours. I will teach you a sign for each thing you do well.
    Begin with my jar. Bring it to me full."
  master-looks-up:
    "Well?" says Khaemwaset.

create Hori aka me, myself
  a person
  pronouns he
  playable
  starts in the Valley Path
  carries the potsherd
  carries the firepot

  An apprentice with ink on his ear and not much in his head yet. That is me.

before the game starts
  change the player to Hori
