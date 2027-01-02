story
  title: The Understudy
  id: e008-the-understudy
  story-version: 1.0.0
  ifid: 0E5B7A14-93C2-4D6F-8A41-5C7E2B9D0F38
  states: waiting, gathered, unmasked
  use chapters
  authors:
    Claude
  description: One interval, one murder, and the curtain must still go up.
  prologue:
    The Alhambra, Marlsea, a wet Friday in 1953. At twelve minutes to nine Helena Marchant drank her usual glass of stage sherry in the far wing, finished Act Two of "The Widow of Ravenscar" to warm applause, and was dead before it stopped.

    The audience has been told there will be a slight delay. They have been told it by you, the prompter, because nobody else would go out there. Mr Pomfret has given you one interval to find out who did it. After that he will have to refund the stalls.

define chapters
  interval - One: The Interval
    begins when the game starts
  company - Two: The Company Is Called
    begins when the story becomes gathered

define condition in-costume: the player wears the black dress and the player wears the lace cap
define condition half-dressed: (the player wears the black dress and not the player wears the lace cap) or (the player wears the lace cap and not the player wears the black dress)
define condition in-mufti: not the player wears the black dress and not the player wears the lace cap

define condition running-order: the cue board's pinned is 4

## The calls that Mr Pomfret's bell makes, heard in every room.

define sequence the calls
  at turn 40
    change the call bell to quarter
    phrase call-quarter
    change Archie Dell to maudlin when Archie Dell is merry
    raise Vivian Lace's qualms by 1
  at turn 95
    change the call bell to five
    phrase call-five
    raise Vivian Lace's qualms by 1
  at turn 130
    change the call bell to beginners
    phrase call-beginners
  at turn 150
    lose third-act-bell

## A slip stays up only if it is the next one in the running order.

define trait cue-slip
  data
    place: number

  on the player putting while its place is not the cue board's pinned
    refuse out-of-order

  after the player putting
    raise the cue board's pinned by 1
    phrase slip-pinned
    phrase board-complete when running-order

  on the player taking while it is on the cue board
    refuse leave-it-pinned

## Both halves of the maid's costume belong to Miss Quill until she lends them.

define trait borrowed
  on the player taking while Miss Quill is not told
    refuse quill-stops-you

  on the player wearing while Miss Quill is not told
    refuse quill-stops-you

  on the player taking off while the player is in the Stage and the house curtain is jammed
    refuse not-out-here

define trait drinking-glass
  drinking-glass states: tainted, rinsed, filled

  on the player comparing while it is rinsed
    refuse print-has-gone

  on the player comparing while it is filled
    refuse print-has-gone

  on the player comparing while it is not filled
    phrase pink-does-not-match when the target is the pink stick
    phrase carmine-does-not-match when the target is the carmine stick
    phrase brick-matches when the target is the brick stick
    change the brick stick to matched when the target is the brick stick

  on the player rinsing while not the player has it
    refuse pick-it-up-first

  on the player rinsing while it is filled
    refuse already-filled

  on the player rinsing while it is rinsed
    refuse already-rinsed

  on the player rinsing while the player is not in the Dye Room
    refuse no-tap-here

  on the player rinsing while the brick stick is not matched
    refuse evidence-first

  on the player rinsing while the brick stick is matched
    change it to rinsed
    phrase glass-rinsed

  on the player filling while not the player has it
    refuse pick-it-up-first

  on the player filling while it is tainted
    refuse dregs-still-in-it

  on the player filling while it is filled
    refuse already-filled

  on the player filling while not the player can reach the decanter
    refuse nothing-to-pour

  on the player filling while the player can reach the decanter
    change it to filled
    phrase glass-filled

## A stick of paint is only ever tried against the thumbprint on the glass.

define trait greasepaint
  on the player comparing while not the player has the wine glass
    refuse nothing-to-match

  on the player comparing while the wine glass is not tainted
    refuse print-has-gone

## What the case rests on is not to be handed about.

define trait evidence
  on the player giving
    refuse keep-your-evidence

## Praise warms him, accusation hardens him, and he can always be warmed again.

define trait grand-manner
  grand-manner states, reversible: cool, flattered, stiff

  on the player flattering
    phrase roland-already-warm when it is flattered
    phrase roland-warms when it is not flattered
    change it to flattered

  on the player threatening
    change it to stiff
    phrase roland-stiffens

  on the player comforting
    phrase roland-comforted when it is not stiff
    phrase roland-past-comfort when it is stiff

define trait heavy-conscience
  heavy-conscience states: denying, confessed, cleared

  on the player comforting
    raise Vivian Lace's qualms by 2
    phrase vivian-ready when it is cleared
    phrase vivian-dreads when it is confessed
    phrase vivian-leans when it is denying

  on the player threatening
    set Vivian Lace's qualms to 0
    phrase vivian-shuts

  on the player flattering
    phrase vivian-flattered

define trait late-lamented
  late-lamented states: mourned, toasted

  on the player toasting while the story is not gathered
    refuse nobody-to-drink-with

  on the player toasting while the wine glass is not filled
    refuse nothing-to-drink

  on the player toasting while it is toasted
    refuse toasted-already

  on the player toasting while it is not toasted
    change it to toasted
    phrase toast-proposed

define trait rattling
  on the player rattling
    phrase thunder-rolls

define action comparing
  grammar
    compare the item with or to or against the target
    match the item with or to or against the target
    hold the item against the target
  the item must be reachable
  the target must be reachable
  default responses
    no answer:
      phrase nothing-alike

define action rinsing
  grammar
    rinse the target
    wash the target
    rinse the target in or under [the] sink or tap
    wash the target in or under [the] sink or tap
  the target must be reachable
  default responses
    no answer:
      phrase not-washday

define action filling
  grammar
    fill the target
    fill the target from or with the source
    pour the source into or in the target
  the target must be reachable
  the source must be reachable
  default responses
    no answer:
      phrase wont-hold-drink

define action flattering
  grammar
    flatter or praise or compliment or admire the target
  the target must be visible
  default responses
    no answer:
      phrase flattery-wasted

define action comforting
  grammar
    comfort or reassure or console or calm the target
  the target must be visible
  default responses
    no answer:
      phrase comfort-wasted

define action threatening
  grammar
    threaten or bully or browbeat the target
  the target must be visible
  default responses
    no answer:
      phrase threat-wasted

define action toasting
  grammar
    toast the honoree
    propose [a] toast to the honoree
    drink to the honoree
  the honoree must be remembered
  default responses
    no answer:
      phrase wrong-toast

define action rattling
  grammar
    shake or rattle or ring the target
  the target must be reachable
  default responses
    no answer:
      phrase makes-no-noise

## Naming somebody is done to Mr Pomfret, and he answers from the cue board.

define action accusing
  grammar
    accuse the suspect
    name the suspect
    tell pomfret it was the suspect
  the suspect must be remembered

  on the player accusing while the suspect is not a person
    refuse accuse-the-furniture

  on the player accusing while not the player can see Mr Pomfret
    refuse nobody-to-tell

  on the player accusing while the cue board's pinned is not 4
    refuse not-on-the-sheet

  on the player accusing while the cue board's pinned is 4
    phrase finger-on-the-board

extend action putting
  grammar
    pin the item on or to the supporter

## The near side: the working half of the building.

create the Prompt Corner
  a room
  north to the Near Wing
  south to the Stage Door Passage
  up to the Fly Gallery

  A stool, a shaded lamp, and a desk with a cue board hung over it: your whole kingdom. The near wing is north, the stage door passage south, and an iron ladder goes up to the flies.

  phrase detail while waiting:
    Mr Pomfret is standing in the middle of it.

create the Near Wing
  a room
  east to the Stage
  north to the Scene Dock
  down to the Under-Stage
  south to the Prompt Corner
  east is blocked while the house curtain is jammed and in-mufti: hauled-back
  east is blocked while the house curtain is jammed and half-dressed: half-a-maid

  Tall black flats lean together like gossips. East, past the last of them, lies the stage. The scene dock is north, the prompt corner south, and a trap ladder leads down.

  phrase detail while the house curtain is jammed:
    The curtain is stuck open, the lights are full up, and four hundred people are looking at an empty drawing-room.

  phrase detail while the house curtain is drawn:
    The curtain is down.

create the Stage
  a room
  east to the Far Wing
  west to the Near Wing

  The drawing-room at Ravenscar: three painted walls, a sofa nobody can sit on, and a table laid with property fruit. The near wing is west and the far wing east.

  after the player entering while the house curtain is jammed
    first time
      phrase stage-applause
    second time
      phrase stage-again

create the Far Wing
  a room
  west to the Stage
  west is blocked while the house curtain is jammed and in-mufti: waved-back
  west is blocked while the house curtain is jammed and half-dressed: waved-back
  south to the Star Passage

  The far wing is narrow and grand people use it, so somebody has put down a strip of carpet. A small table stands where Helena always found her glass, and anything dropped here rolls underneath it. The stage is west and the star passage south.

create the Star Passage
  a room
  east to Number One through the starred door
  south to Number Two through the green door
  west to the Manager's Office

  Real plaster, real lamps, and a runner that was red before the war. The starred door is east, a green door south, and the manager's office west. The far wing is back to the north.

create Number One
  a room

  Helena's dressing-room, banked with flowers she sent herself. She lies on the couch under a travelling rug. The only way out is west.

create Number Two
  a room

  Roland Thane's dressing-room has three mirrors and one chair. Every photograph on the wall is of him. The door is north.

create the Manager's Office
  a room

  A roll-top desk with a letter lying open on it, a safe, and a carpet worn through in front of the safe. The passage is east.

create the Under-Stage
  a room

  The dark ribs of the trap machinery, with the audience's feet shuffling beyond the brick. Slips of paper and hairpins fall through the boards and end their days here. The ladder goes up to the near wing.

create the Scene Dock
  a room
  north to the Paint Shop
  west to the Property Room

  Three castles, a forest and the deck of a yacht, stacked with their faces to the wall. The paint shop is north, the property room west, and the near wing south.

create the Paint Shop
  a room

  A long cold room smelling of size and boiled rabbit. A half-painted cloth hangs on the frame, sea below and nothing yet above. The dock is south.

create the Property Room
  a room
  south to the Back Passage

  Shelves to the ceiling: swords, telephones, a stuffed pike, six identical babies. The scene dock is east and a back passage goes south.

create the Back Passage
  a room
  south to the Dressing-Room Corridor

  A brick passage with hot pipes along one side and a row of fire buckets along the other. It runs north to the property room and south to the dressing-rooms.

create the Dressing-Room Corridor
  a room
  south to Number Three through the brown door
  west to Number Four through the scuffed door
  northwest to the Supers' Room
  up to the Wardrobe Landing
  east to the Stage Door Passage

  The cheap side of the house, painted the green of old peas. A brown door is south and a scuffed one west; the supers' room is northwest, the stairs to wardrobe go up, the back passage is north and the stage door passage east.

create Number Three
  a room

  Archie Dell's room is the size of a wardrobe and smells like a public bar. The door is north.

create Number Four
  a room

  A shelf, a mirror with a crack in it, and a nail for your coat. Vivian Lace has made it nice with a scarf over the lamp. The door is east.

create the Supers' Room
  a room

  Twelve pegs, twelve hats, one bench. The supers have gone across the road to the pub, as they do whenever anybody dies. The corridor is southeast.

create the Wardrobe Landing
  a room
  west to the Wardrobe
  north to the Dye Room

  A bare landing with a skylight and the rain on it. Wardrobe is west, the dye room north, and the stairs go down.

create the Wardrobe
  a room

  Rails and rails of dead people's evening dress. An ironing board stands beside the hot pipes, which come straight up from the dressing-rooms and carry every word. The landing is east.

create the Dye Room
  a room

  Two coppers, a mangle, and a stone sink with the only tap in the building that runs. The landing is south.

create the Stage Door Passage
  a room
  south to the Alley
  east to the Green Room

  A brick passage with a pigeon-hole rack for letters and a clock that is always right. The prompt corner is north, the alley south, the dressing-rooms west and the green room east.

create the Alley
  a room

  Dustbins, rain, and a poster of Helena Marchant peeling from the top. Nobody has come or gone this way; the puddle on the step is whole. The stage door is north.

create the Green Room
  a room

  It is brown. There are four armchairs, all with the springs gone, and a tea urn somebody has filled with coffee. The passage is west.

create the Fly Gallery
  a room
  north to the Thunder Loft

  A catwalk forty feet up, with ropes cleated along the rail in rows. From here you can see straight down on everybody's partings. A loft opens north, and the ladder goes down.

create the Thunder Loft
  a room

  A boxed-in loft with one bare bulb, built round the thunder sheet. The gallery is south.

create a starred door
  a door, singular

  A white door with a tin star, polished daily by its owner.

create a green door
  a door, singular

  A green baize door. It says MR THANE, and then, smaller, KNOCK.

create a brown door
  a door, singular, openable, starts open

  A brown door with a drawing of a pig on it.

create a scuffed door
  a door, singular, openable, starts open

  A door that has been kicked, low down, over many seasons.

create a house curtain aka red curtain
  a thing, singular, scenery
  in the Near Wing and the Stage
  states: jammed, drawn

  Red plush, forty years old.

  phrase detail while the house curtain is jammed:
    It is stuck halfway to heaven, and the audience can see everything under it.

  phrase detail while the house curtain is drawn:
    It has come down at last, and the noise of the house has gone soft behind it.

create a call bell aka bell
  a thing, singular, scenery
  in the Prompt Corner
  states: silent, quarter, five, beginners

  An electric push on the desk that rings in every room in the building.

  on the player pushing
    refuse hands-off-the-bell

create a cue board aka board
  a supporter, singular, scenery
  in the Prompt Corner
  holds 4
  counter pinned

  A square of cork where the cue sheet for the end of Act Two ought to be. Helena fell across the desk on her way to being dead, the sheet tore in four, and somebody opened the dock doors.

  phrase detail while the cue board's pinned is more than 0 and not running-order:
    The slips so far run in the right order.

  phrase detail while running-order:
    Shot, thunder, quick change, toast. Read together they are plain. The glass stood waiting in the far wing all that while. Miss Lace was at the thunder sheet, Miss Quill had her mouth full of pins, Mr Dell was on the stage with a tray, and Mr Pomfret was calling the cues. The Colonel had been shot, and had nothing to do at all.

create a shot slip
  a thing, singular, cue-slip with place 0, evidence

  A strip of the cue sheet, with a limerick on the back. SHOT, on the lamp going out. COLONEL falls, dies, is clear to the end of the act. MR DELL enters with tray and stays on.

create a thunder slip
  a thing, singular, cue-slip with place 1, evidence
  in the Thunder Loft

  A strip of the cue sheet. THUNDER, when they find the Colonel. MISS LACE at the sheet, and to keep it up until told.

create a change slip
  a thing, singular, cue-slip with place 2, evidence
  in the Wardrobe

  A strip of the cue sheet with a pin through it. QUICK CHANGE, under the thunder. MISS MARCHANT into the grey silk, near wing. MISS QUILL to dress her.

create a toast slip
  a thing, singular, cue-slip with place 3, evidence
  in the Under-Stage

  A strip of the cue sheet with a heel mark on it. TOAST. MISS MARCHANT, changed, takes her glass from the table in the far wing and enters drinking. CURTAIN.

create a black dress aka maid's dress, dress, costume
  a thing, singular, wearable, borrowed, evidence
  in the Wardrobe

  A parlourmaid's black dress, cut for somebody with fewer elbows.

create a lace cap aka maid's cap, cap
  a thing, singular, wearable, borrowed, evidence
  in the Wardrobe

  A parlourmaid's cap with two streamers.

create a far table aka small table, table
  a thing, singular, scenery
  in the Far Wing

  A small round table with a ring on it where a glass has stood, every night, at the same minute.

create a wine glass aka glass
  a thing, singular, drinking-glass
  in the Far Wing

  A property wine glass with a gilt rim.

  phrase detail while the wine glass is tainted:
    There is a brown bead of something in the bottom that never came out of a sherry bottle, and on the bowl a thumbprint in greasepaint. Whoever set this glass down was made up for the stage.

  phrase detail while the wine glass is rinsed:
    It is clean and empty.

  phrase detail while the wine glass is filled:
    It is full of cold tea, and looks exactly like sherry.

  on the player drinking while the wine glass is tainted
    refuse drink-poison

  on the player drinking while the wine glass is filled
    refuse keep-it-for-him

  on the player drinking while the wine glass is not filled
    refuse nothing-in-it

create a pink stick aka pink greasepaint, pink paint
  a thing, singular, greasepaint, evidence
  in the Number Four

  A stick of greasepaint, shell pink, used down to the last half inch and still used.

  after the player comparing
    phrase pink-does-not-match

create a carmine stick aka carmine greasepaint, carmine paint
  a thing, singular, greasepaint, evidence
  in the Number Three

  A stick of greasepaint in carmine, for noses.

  after the player comparing
    phrase carmine-does-not-match

create a brick stick aka brick greasepaint, brick paint
  a thing, singular, greasepaint, evidence
  in the Number Two
  states: untried, matched

  A stick of greasepaint, number nine brick. It makes a man look as if he had been in India.

  on the player taking while Roland Thane is here
    refuse not-my-paint

  after the player comparing
    change the brick stick to matched
    phrase brick-matches

create a gin bottle aka gin
  a thing, singular, evidence
  in the Number One
  states: overlooked, noticed

  Helena's private gin. The seal is broken and there is a white bloom at the bottom, like a snow scene. The level is right up in the neck. Nobody has had so much as a sip.

  after the player examining
    change the gin bottle to noticed

create a couch aka rug
  a thing, singular of couches, scenery
  in the Number One

  Gilt, with a travelling rug over it, and Helena under that.

create Helena Marchant
  a thing, singular of Helena Marchants, scenery, late-lamented
  in the Number One

  She has been arranged with her good side up. There is a smell of sherry and something bitter under it. She would have been furious about the lighting.

create some flowers
  a thing, plural, scenery
  in the Number One

  Six dozen roses. The cards are all in her own hand.

create a letter
  a thing, singular, scenery, readable with text "Roland. I have taken a season in London and I am taking my money out of this company on Monday. You may keep the scenery. H."
  in the Manager's Office

  Mauve paper, folded once and then crumpled and then folded again.

create a decanter aka sherry, tea
  a thing, singular, evidence
  in the Property Room

  The stage decanter. It says SHERRY on a silver label and it is full of cold tea, as it has been since the war.

create a coffee cup aka coffee, cup
  a thing, singular
  in the Green Room

  Black, and thick enough to stand a brush in.

create a thunder sheet aka sheet
  a thing, singular, scenery, rattling
  in the Thunder Loft

  Eight feet of hanging iron with two handles. Miss Lace has left the prints of her palms on it, all the way down.

create a sink aka tap
  a thing, singular, scenery
  in the Dye Room

  Stone, stained every colour a chorus has ever worn.

create some hot pipes aka pipes
  a thing, plural, scenery
  in the Wardrobe and the Back Passage

  You can hear Archie Dell singing in them.

create a tea urn aka urn
  a thing, singular, scenery
  in the Green Room

  It has a brass tap, and a card that says TEA, which is a lie.

create some photographs
  a thing, plural, scenery
  in the Number Two

  Roland as Hamlet. Roland as Romeo, not recently. Roland shaking hands with a mayor.

create a safe
  a thing, singular of safes, scenery
  in the Manager's Office

  It stands open. It has held nothing but dust since Whitsun.

create a property fruit aka fruit
  a thing, singular of property fruits, scenery
  in the Stage

  Wax. Somebody has bitten the pear.

## Things to look at.

create a prompt desk aka desk, stool, lamp
  a thing, singular, scenery
  in the Prompt Corner

  A sloping desk, a stool worn to your shape, and a lamp with a brown paper shade so that nobody in front can see you exist.

create an iron ladder aka ladder
  a thing, singular, scenery
  in the Prompt Corner and the Fly Gallery

  Forty feet of iron rungs, cold and slightly greasy.

create a trap ladder aka ladder
  a thing, singular, scenery
  in the Near Wing and the Under-Stage

  Steep, wooden, and missing the third rung.

create some black flats aka flats
  a thing, plural, scenery
  in the Near Wing

  Canvas and size, painted black, with rude remarks pencilled on the backs going back to 1911.

create some painted walls aka walls, sofa
  a thing, plural, scenery
  in the Stage

  The walls shake when a door is shut. The sofa is an orange box under chintz.

create a laid table aka table
  a thing, singular, scenery
  in the Stage

  It is nailed down, like everything here that anybody might want.

create an audience aka people, stalls, circle
  a thing, singular, scenery
  in the Near Wing and the Stage

  Four hundred raincoats, steaming.

create a strip of carpet aka carpet
  a thing, singular of strips of carpet, scenery
  in the Far Wing

  The good carpet. It stops exactly where the stars stop.

create a runner aka red runner, lamps, plaster
  a thing, singular, scenery
  in the Star Passage

  Threadbare, but it is a runner, and there is not one on your side.

create some three mirrors aka mirrors, mirror, chair
  a thing, plural, scenery
  in the Number Two

  Between them they miss nothing. The chair faces all three.

create a roll-top desk aka desk
  a thing, singular, scenery
  in the Manager's Office

  Bills, in order of size. The letter lies on top of them.

create a worn carpet aka carpet
  a thing, singular, scenery
  in the Manager's Office

  Somebody has stood here a great deal, looking into an empty safe.

create a trap machinery aka machinery, trap, ribs
  a thing, singular of trap machines, scenery
  in the Under-Stage

  Windlasses and counterweights. The last demon to come up on it was in 1926.

create some hairpins aka pins
  a thing, plural, scenery
  in the Under-Stage

  Generations of them.

create some castles aka castle, forest, yacht, scenery
  a thing, plural, scenery
  in the Scene Dock

  Three castles, and they are all Ravenscar when they are wanted.

create a painted cloth aka cloth, frame
  a thing, singular, scenery
  in the Paint Shop

  A sea, very well done, under a blank where the painter went for his tea.

create some property shelves aka shelves, swords, telephones, pike, babies
  a thing, plural of property shelf, scenery
  in the Property Room

  Each thing has a label with the name of the play that needed it. The babies are numbered.

create some fire buckets aka buckets, sand
  a thing, plural, scenery
  in the Back Passage

  Sand and cigarette ends.

create a dressing table aka shelf, mirror, bottle, tooth-glass
  a thing, singular, scenery
  in the Number Three

  A shelf with a mirror, a bottle and a tooth-glass, and the last two do all the work.

create a cracked mirror aka mirror, crack, scarf, shelf, nail
  a thing, singular, scenery
  in the Number Four

  Whoever sits here has two faces, not quite level. The scarf over the lamp makes both of them pink.

create some pegs aka hats, bench
  a thing, plural, scenery
  in the Supers' Room

  Twelve bowler hats, which are twelve policemen on Tuesdays and twelve undertakers on Fridays.

create a skylight aka rain, stairs
  a thing, singular, scenery
  in the Wardrobe Landing

  The rain is getting in at one corner, into a chamber pot from Act One.

create some costume rails aka rails, evening dress, clothes
  a thing, plural, scenery
  in the Wardrobe

  Tailcoats and tea-gowns. Every one has a name tape in it, and none of the names is still in the company.

create an ironing board aka board, iron
  a thing, singular, scenery
  in the Wardrobe

  Scorched in the shape of an iron, once, long ago. She has never forgiven it.

create some coppers aka copper, mangle
  a thing, plural, scenery
  in the Dye Room

  One is full of black and one of what used to be purple.

create a letter rack aka rack, pigeon-holes, letters
  a thing, singular, scenery
  in the Stage Door Passage

  M for Marchant is stuffed full. P for prompter is where they put the raffle tickets.

create a stage door clock aka clock
  a thing, singular, scenery
  in the Stage Door Passage

  Mr Pomfret sets it himself, by the wireless.

create some dustbins aka bins, puddle, step
  a thing, plural, scenery
  in the Alley

  Nothing in them but chrysanthemums. The puddle on the step has not been trodden in.

create a poster aka picture
  a thing, singular, scenery
  in the Alley

  HELENA MARCHANT, it says, in letters a foot high, and then, a good deal lower down, everybody else.

create some armchairs aka chairs, springs
  a thing, plural, scenery
  in the Green Room

  You have to be helped out of them.

create some ropes aka rope, rail, cleats, catwalk
  a thing, plural, scenery
  in the Fly Gallery

  Hemp, as thick as your wrist, each with a tag to say what falls down if you untie it.

create a bare bulb aka bulb
  a thing, singular, scenery
  in the Thunder Loft

  It swings a little, still.

## The people.

create Mr Pomfret aka stage manager
  a person, stubborn
  pronouns he
  in the Prompt Corner
  mood nervous
  never lies
  never trespasses
  answers honestly
  interrupts Archie Dell while gathered:
    phrase pomfret-cuts-in

  A narrow man in plimsolls and evening dress, with a stopwatch round his neck. He has never been late for anything, including the birth of his children, which he called.

  on the player giving the wine glass
    refuse wrong-hands

  goal hurry-them, high
    active when gathered
    say pomfret-hurries to the player

  after the player accusing
    phrase pomfret-was-calling

create Archie Dell
  a person
  pronouns he
  in the Number Three
  mood cheerful
  carries the shot slip
  states, reversible: merry, maudlin, steady

  A stout man in a butler's tailcoat, with a red nose that is only partly paint.

  phrase detail while Archie Dell is merry:
    He is conducting an orchestra with a tooth-glass.

  phrase detail while Archie Dell is maudlin:
    Tears are making two clean lines down his face.

  phrase detail while Archie Dell is steady:
    He holds on to the shelf and looks at one thing at a time.

  on the player giving the wine glass
    refuse wrong-hands

  goal grumble, medium
    active when gathered
    say archie-grumbles to the player

  after the player giving the coffee cup
    remove the coffee cup
    change Archie Dell to steady
    phrase archie-drinks-coffee

  after the player accusing
    phrase archie-had-the-tray

create Vivian Lace
  a person, remorseful, heavy-conscience
  pronouns she
  in the Number Four
  mood anxious
  counter qualms

  Twenty-two, very pretty, and the colour of candle wax. She knows every line of Helena's part, and most of yours.

  on the player giving the wine glass
    refuse wrong-hands

  influence misery, passive, room
    phrase vivian-misery on witnessed

  on every turn while Vivian Lace is denying and Vivian Lace's qualms is at least 3 and Vivian Lace is here
    change Vivian Lace to confessed
    phrase vivian-confesses

  after the player showing the gin bottle
    phrase vivian-sees-bottle when Vivian Lace is denying
    phrase vivian-relieved when Vivian Lace is confessed
    change Vivian Lace to cleared when Vivian Lace is confessed

  after the player accusing
    phrase vivian-had-the-thunder

create Miss Quill aka wardrobe mistress
  a person, curious
  pronouns she
  in the Wardrobe
  mood calm
  states: curious-still, misled, told
  feels dislikes toward Roland Thane
  feels likes toward Vivian Lace
  knows the-row, witnessed, certain
  knows the-drops, told, suspects
  spreads the-row to anyone

  Sixty, upright, with pins in her mouth and a tape round her neck like a doctor's. She talks round the pins.

  on the player giving the wine glass
    refuse wrong-hands

  goal remark, medium
    active when gathered
    say quill-remarks to the player

  after the player accusing
    phrase quill-had-the-pins

create Roland Thane
  a person, vain, grand-manner
  pronouns he
  in the Number Two
  mood calm

  Tall, silver, and lit from slightly above, wherever he stands. There is a bullet hole in his dress shirt and number nine brick on his face and hands.

  phrase detail while Roland Thane is flattered:
    He is giving you his good profile.

  phrase detail while Roland Thane is stiff:
    His chin has gone up and stayed up.

  goal see-to-the-books, medium
    active when waiting and the call bell is not silent
    act roland-goes-out
    move to the Manager's Office

  goal protest, low
    active when gathered
    say roland-protests to the player

  on the player giving the wine glass while the story is not gathered
    refuse roland-not-here

  on the player giving the wine glass while the wine glass is not filled
    refuse that-would-make-two

  on the player giving the wine glass while Roland Thane is stiff
    refuse roland-too-stiff

  on the player giving the wine glass while Roland Thane is cool
    refuse roland-declines

  on the player giving the wine glass while Helena Marchant is mourned
    refuse roland-wants-a-reason

  after the player giving the wine glass
    change the story to unmasked
    phrase roland-drinks
    win curtain-up when Vivian Lace is cleared
    lose house-lights when Vivian Lace is not cleared

  after the player accusing
    select on the house curtain's state
      when jammed
        select on the brick stick's state
          when untried
            phrase free-but-no-paint
          when matched
            phrase company-called
            move Archie Dell to the Stage
            move Miss Quill to the Stage
            move Vivian Lace to the Stage
            move Roland Thane to the Stage
            move Mr Pomfret to the Stage
            change the house curtain to drawn
            change the story to gathered
      when drawn
        change Roland Thane to stiff
        phrase roland-stiffens

create the prompter
  a person
  playable
  starts in the Prompt Corner
  remembers Mr Pomfret
  remembers Archie Dell
  remembers Vivian Lace
  remembers Miss Quill
  remembers Roland Thane
  remembers Helena Marchant

  A grey cardigan, a pencil behind the ear, and every line of the play in your head.

## What people say.

define greetings for Mr Pomfret
  first time: phrase pomfret-hello
  on return: phrase pomfret-again

define topics for Mr Pomfret
  about "the time", "the bell", "the interval": phrase pomfret-time
  about "the cue sheet", "the slips", "the cue board": phrase pomfret-sheet
  about "the stage", "crossing", "crossing the stage", "the curtain": phrase pomfret-stage
  about "helena", "helena marchant", "the murder": phrase pomfret-helena
  about "vivian", "vivian lace", "archie", "archie dell", "roland", "roland thane", "miss quill": phrase pomfret-people

define greetings for Archie Dell
  first time:
    phrase archie-hello when Archie Dell is merry
    phrase archie-weeps when Archie Dell is maudlin
    phrase archie-sober when Archie Dell is steady
  on return:
    phrase archie-jokes when Archie Dell is merry
    phrase archie-weeps when Archie Dell is maudlin
    phrase archie-sober when Archie Dell is steady

define topics for Archie Dell
  about "helena", "helena marchant", "the murder": phrase archie-helena
  about "roland", "roland thane": phrase archie-roland
  about "vivian", "vivian lace": phrase archie-vivian
  about "drink", "the bottle": phrase archie-bottle
  about "the ghost", "the colonel", "what he saw", "tonight", "the far wing":
    phrase archie-too-merry when Archie Dell is merry
    phrase archie-weeps when Archie Dell is maudlin
    phrase archie-told-you when Archie Dell is steady and the-ghost is concluded

define conversation the-ghost for Archie Dell
  about "the ghost", "the colonel", "what he saw", "tonight", "the far wing"
  beat, when Archie Dell is steady:
    phrase archie-ghost-one
  beat, when Archie Dell is steady:
    phrase archie-ghost-two
  beat, when Archie Dell is steady:
    phrase archie-ghost-three
  conclusion:
    phrase archie-ghost-four
    move the shot slip to the player

define greetings for Vivian Lace
  first time:
    phrase vivian-hello when Miss Quill is not told
    phrase vivian-has-heard when Miss Quill is told
  on return:
    phrase vivian-again when Vivian Lace is not cleared
    phrase vivian-ready when Vivian Lace is cleared

define topics for Vivian Lace
  about "helena", "helena marchant", "the murder", "the part":
    raise Vivian Lace's qualms by 1
    phrase vivian-helena
  about "the glass", "the sherry", "poison", "tonight":
    raise Vivian Lace's qualms by 1
    phrase vivian-glass
  about "the thunder", "the thunder sheet": phrase vivian-thunder
  about "the gin", "the gin bottle", "the bottle", "the salts":
    phrase vivian-startled when Vivian Lace is denying
    phrase vivian-relieved when Vivian Lace is confessed and the gin bottle is noticed
    phrase vivian-dreads when Vivian Lace is confessed and the gin bottle is not noticed
    phrase vivian-ready when Vivian Lace is cleared
    change Vivian Lace to cleared when Vivian Lace is confessed and the gin bottle is noticed

define greetings for Miss Quill
  first time:
    phrase quill-hello
    Miss Quill asks is-she-dead
  on return:
    phrase quill-again when Miss Quill is told
    phrase quill-waits when Miss Quill is not told

define exchange is-she-dead for Miss Quill
  answer "yes", "she is dead", "dead", "the truth":
    change Miss Quill to told
    phrase quill-lends
  answer "no", "she is resting", "not dead":
    change Miss Quill to misled
    phrase quill-sniffs

define topics for Miss Quill
  about "the costume", "the dress", "the cap", "the maid", "helena", "helena marchant", "the murder" while Miss Quill is told:
    refuse quill-on-helena
  about "the costume", "the dress", "the cap", "the maid", "helena", "helena marchant", "the murder" while Miss Quill is not told:
    phrase quill-asks-again
    Miss Quill asks is-she-dead
  about "roland", "roland thane": phrase quill-roland
  about "vivian", "vivian lace": phrase quill-vivian
  about "archie", "archie dell": phrase quill-archie
  about "the drops", "poison", "her heart": phrase quill-drops

define greetings for Roland Thane
  first time: phrase roland-hello
  on return: phrase roland-again

define topics for Roland Thane
  about "helena", "helena marchant", "his wife", "the murder": phrase roland-helena
  about "the glass", "the sherry", "poison", "the drops": phrase roland-glass
  about "the second act", "the far wing", "where he was", "tonight": phrase roland-alibi
  about "the letter", "the money", "the company": phrase roland-money
  about "his performance", "himself", "hamlet": phrase roland-himself

define phrase vivian-misery while Vivian Lace is not cleared
  You can feel Vivian Lace being unhappy from the far side of the room.

define phrases en-US
  hauled-back:
    You get one foot into the light before Mr Pomfret has you by the collar of your cardigan. "Nobody," he whispers, "crosses my stage who is not in the play."
  waved-back:
    Across the whole lit width of the stage you can see Mr Pomfret in the opposite wing, shaking his head and plucking at an invisible apron. Not like that. The dress and the cap, both.
  half-a-maid:
    Mr Pomfret looks you up and down from the shadows. "That is half a parlourmaid," he whispers. "Go and find the rest of her."
  not-out-here:
    There are four hundred people watching, and it is not that sort of play.
  stage-applause:
    You walk on as if your feet hurt. Four hundred people stop unwrapping toffees. You flick your apron strings over the sofa, straighten a pear, and from somewhere in the circle comes a small, sincere round of applause.
  stage-again:
    "It's her again," says a voice in the stalls, quite pleased.
  call-quarter:
    The bell shrills in every room at once, and Mr Pomfret's voice comes after it down the speaking tube. "Quarter of an hour, please. Quarter of an hour. And no running in the passages."
  call-five:
    The bell again, longer. "Five minutes! Five minutes, please, and will somebody tell me who is playing the Widow?"
  call-beginners:
    The bell does not so much ring as scream. "Beginners! Act Three beginners! Oh, please, somebody, begin!"
  third-act-bell:
    The third-act bell rings, and there is nobody to go on and nobody in handcuffs. Mr Pomfret walks out in front of four hundred people and tells them the truth, badly. By half past ten the Alhambra is dark, the money has gone back over the counter, and the murderer has caught the last train.
  hands-off-the-bell:
    Mr Pomfret slaps your hand without looking round.
  out-of-order:
    You pin it up. Mr Pomfret takes it down again before you have let go of the pin. "That does not come next," he says. "Read it. What has already happened?"
  slip-pinned:
    Mr Pomfret looks at it, looks at his stopwatch, and lets it stay.
  board-complete:
    "That's my sheet," he says, almost tenderly. "Read it, then, and tell me who was free. I shall want a name."
  leave-it-pinned:
    Mr Pomfret would have your fingers off.
  quill-stops-you:
    "That's costume," says Miss Quill round the pins. "Nothing goes off my rail till I know what it's for."
  nothing-to-match:
    You would want something in your hand with paint on it to match that against.
  print-has-gone:
    The glass has been washed, and there is nothing on it to match.
  nothing-alike:
    There is nothing to be learned from putting those side by side.
  pink-does-not-match:
    You hold the glass to the light and the pink stick beside it. Beside that sweet-pea pink the thumbprint looks like a brick wall. Not hers.
  carmine-does-not-match:
    Carmine is a red that wants to be laughed at. The thumbprint is browner, and in earnest. Not his.
  brick-matches:
    You lay the stick against the thumbprint, and the one goes into the other like a word into its line. Number nine brick. Roland Thane set this glass down.
  pick-it-up-first:
    You would need to be holding it.
  not-washday:
    It has been dirtier than this and gone on.
  already-filled:
    It is full already.
  already-rinsed:
    It is clean already.
  no-tap-here:
    There is no tap here that runs. There is only one in the building that does, upstairs in the dye room.
  evidence-first:
    You have it almost under the tap when you think of the thumbprint. Wash that off and there is nothing to show whose it was. Match it first.
  glass-rinsed:
    You let the tap run over it for a full minute. The brown bead goes, and so does the thumbprint. A dead woman's glass comes up as clean as a new one.
  dregs-still-in-it:
    Whatever killed Helena is still lying in the bottom. You are a prompter, not a poisoner. Rinse it first.
  nothing-to-pour:
    You have nothing here to fill it with. The stage decanter lives in the property room.
  glass-filled:
    You pour from the decanter. Cold tea comes up the glass, and under any light at all it is sherry.
  wont-hold-drink:
    That would not hold it.
  drink-poison:
    One leading lady tonight is enough.
  keep-it-for-him:
    It is cold tea, and you have somebody else in mind for it.
  nothing-in-it:
    It is empty.
  flattery-wasted:
    It takes an actor to be flattered to any purpose.
  comfort-wasted:
    That is past comforting, or does not need it.
  threat-wasted:
    You have a voice made for whispering. It does not threaten well.
  keep-your-evidence:
    You think better of handing that over. It is about all the case you have.
  wrong-hands:
    That is not a glass to leave in the wrong hands.
  wrong-toast:
    Nobody would drink to that.
  makes-no-noise:
    It makes no noise worth the name.
  accuse-the-furniture:
    There is a good deal of wooden stuff about, but it was not that.
  nobody-to-tell:
    Mr Pomfret is the one to tell, and he is not here.
  not-on-the-sheet:
    "I dare say," says Mr Pomfret. "But is it on the cue sheet? If it is not on the sheet, it did not happen. Put my board back together and then give me a name."
  finger-on-the-board:
    Mr Pomfret puts one finger on the board and runs it down the slips.
  thunder-rolls:
    You take both handles and shake. The iron goes off like the end of the world, and rolls away through every brick of the house. Up the speaking tube comes Mr Pomfret's voice, very thin. "That is not your cue. That is nobody's cue. Leave it alone."
  not-my-paint:
    "One does not touch another man's paint," says Roland Thane, and moves the stick two inches further off.
  roland-goes-out:
    Roland Thane rises, consults all three mirrors, and says that somebody had better look at the books.

  pomfret-hello:
    "You have until the third-act bell," says Mr Pomfret. "I shall call the quarter, the five and beginners. After that I ring up, and if there is nobody to ring up on, I give four hundred people their money back. You will have heard that you cannot cross the stage. You cannot. The curtain has jammed and they can see right in."
  pomfret-again:
    "Yes?" says Mr Pomfret, to the stopwatch.
  pomfret-time:
    He holds up the stopwatch. "It is later than it was. The quarter, the five, beginners, and then the bell. I have never held a curtain and I shall not hold this one."
  pomfret-sheet:
    "It tore in four when she fell on it, and there was a wind. They'll be all over the house. Bring them back and pin them up, in the order they happened."
  pomfret-stage:
    "Nobody crosses who is not in the play," says Mr Pomfret. "I would not let the Queen across in a coat. If you must get to the far side, be somebody who belongs there. Wardrobe has a parlourmaid."
  pomfret-helena:
    "She was on her mark," says Mr Pomfret. "She died in the wrong wing, but she was on her mark."
  pomfret-people:
    "I do not have opinions about the company," says Mr Pomfret. "I have cues. Put my sheet together and I will tell you where anybody was, to the second. Then you may name whom you like."
  pomfret-was-calling:
    "Me?" says Mr Pomfret. He is not offended. He looks it up. "Calling cues, forty to forty-six. You were sitting next to me."
  pomfret-cuts-in:
    "Not now, Mr Dell," says Mr Pomfret.
  pomfret-hurries:
    "We are eleven minutes over," says Mr Pomfret to you. "The curtain is freed and down. They are all here. Whatever you are going to do, do it at a decent pace."

  archie-hello:
    "It's the prompter!" cries Archie Dell. "I've forgotten what I'm drinking. Give us a line."
  archie-jokes:
    "I say, I say," says Archie. "Why did the leading lady cross the river? To get to the other side." He thinks about it. "Too soon?"
  archie-too-merry:
    "I saw a ghost," says Archie, "and I said to him, I said," and then he laughs so much that he has to be propped up. He would tell it better sober.
  archie-told-you:
    "I've told you all of it," says Archie. "I'd sooner not tell it twice."
  archie-weeps:
    "She once lent me a pound," says Archie, and weeps into the tooth-glass. "I never paid it back. I never liked her. Oh, dear." There is no getting sense out of him like this.
  archie-sober:
    "I can see one of you now," says Archie. "I liked it better when you were a crowd. Ask me about tonight, if you want to. I saw something."
  archie-drinks-coffee:
    Archie drinks it down in one, and shudders from the feet up. His eyes come slowly round to face the same way. "That," he says, "was cruel. What did you want to know? I saw something tonight."
  archie-helena:
    "Every inch a lady," says Archie, "and she charged by the inch."
  archie-roland:
    "Roland? Dies beautifully. Has done for years."
  archie-vivian:
    "Nice kid. Shakes a lovely thunder."
  archie-bottle:
    "It's medicinal. I'm ill if I don't."
  archie-ghost-one:
    Archie lowers his voice. "I'm on with the tray, aren't I, right through. And I can see straight off into the far wing. Lovely view. Table, glass, bit of carpet." He stops, and rubs his nose.
  archie-ghost-two:
    "Well, the Colonel's just been shot. Bang, down he goes. Dead as mutton, blackout, off. And the thunder's going." He stops again.
  archie-ghost-three:
    "And there he is. The Colonel. Up on his feet in the far wing, hole in his shirt, bending over that little table. A dead man walking. I nearly dropped the tray." He looks at you to see if you are laughing.
  archie-ghost-four:
    "I swore off it there and then," says Archie. "Till the interval. Here, I wrote it down, on the back of something." He goes through his pockets and gives you a strip of the cue sheet. It is a limerick.
  archie-grumbles:
    "I've left a full glass down there," says Archie Dell, "and it'll be getting lonely."
  archie-had-the-tray:
    "Mr Dell was on the stage with a tray from the shot to the curtain. Four hundred people had their eyes on him. Some of them laughed."

  vivian-hello:
    "Is it true I'm to go on?" says Vivian Lace. "I can't. Don't ask me why. I was at the thunder sheet, I don't know anything about it, and I can't."
  vivian-has-heard:
    "Miss Quill says she's dead," says Vivian Lace. "Really dead. They'll want me to go on, and I can't. Don't ask me why. I was at the thunder sheet, and I don't know anything, and I can't."
  vivian-again:
    "You're very kind to keep coming," says Vivian, not looking at you. "I wish you wouldn't."
  vivian-ready:
    "I'm all right now," says Vivian. She is doing up the grey silk by herself, very fast. "Tell them I'm all right. Tell them I know it backwards."
  vivian-helena:
    "She was wonderful," says Vivian. "She was horrible to me every single day, and I wanted, I only wanted," and she stops.
  vivian-glass:
    "I never touched the glass." It comes out much too quickly. "Not the glass."
  vivian-thunder:
    "I was up there till my arms gave out. You must have heard me."
  vivian-startled:
    All the colour she has left goes out of her. "What gin?" says Vivian. "Who told you about any gin?"
  vivian-dreads:
    "It was in her room," says Vivian. "On the far side. I can't go and look. How much had she drunk? I can't bear not knowing how much."
  vivian-leans:
    You tell her it is all right. She takes hold of your sleeve and hangs on to it. "It isn't, though," says Vivian. "You don't know."
  vivian-shuts:
    You try it loud. Vivian's face closes like a door. "I've nothing to say to you," she says, and for the moment she hasn't.
  vivian-flattered:
    "Don't," says Vivian. "Not tonight."
  vivian-confesses:
    "It was me," says Vivian Lace, all in one breath. "I put salts in her gin. The bottle in her room. Only salts, only to keep her in the lavatory for Act Three so I could go on, just once, and now she's dead, and I did it, and I can't put on her dress."
  vivian-sees-bottle:
    She looks at the bottle in your hand and makes a small noise. "Where did you get that?" says Vivian.
  vivian-relieved:
    You tell her where the level is: right up in the neck, and not a sip gone. Vivian looks at you for as long as it takes to breathe in. "She never drank it," she says. "It wasn't me. Then who," and then, in quite another voice, "What time is it? Where's the grey silk?"
  vivian-had-the-thunder:
    "Miss Lace was at the thunder sheet," Mr Pomfret reads, "from the finding of the body until the toast. I could hear her. Folkestone could hear her."

  quill-hello:
    "Mind the hem," says Miss Quill. She takes three pins out of her mouth, which is a sign of respect. "I've heard running and I've heard whispering, and I've heard Mr Pomfret say a word I didn't know he had. So I'll ask you straight. Is Miss Marchant dead?"
  quill-asks-again:
    "I asked you a question first," says Miss Quill. "Is she dead?"
  quill-waits:
    Miss Quill goes on pinning. You owe her an answer, and she can wait.
  quill-again:
    "Still here," says Miss Quill. "Still listening."
  quill-lends:
    "I thought so," says Miss Quill. "It went quiet in the wrong way. Thank you for telling me to my face." She nods at the rail. "You'll be wanting to get across. Take the parlourmaid, the dress and the cap both, and mind you walk as if your feet hurt."
  quill-sniffs:
    "That's not what the pipes say," says Miss Quill, and puts the pins back in her mouth one at a time. "You come back when you've remembered."
  quill-on-helena:
    "She'd a waist like a girl's and a tongue like a bradawl," says Miss Quill. "I dressed her for the last act of her life, and my mouth was full of pins, and I never said goodbye."
  quill-roland:
    "I know this, because I heard it up that pipe with my own ears," says Miss Quill. "Sunday. She told him she was off to London with her money. He said over his dead body. She said that would be an improvement."
  quill-vivian:
    "That girl couldn't hurt a moth. She's got something on her mind, though. Go gently. You'll get nothing by shouting."
  quill-archie:
    "Three parts gone by nine, every night, and he never drops the tray. Black coffee does it. There's an urn in the green room."
  quill-drops:
    "Now this I've only been told," says Miss Quill. "She took something for her heart, in drops, and he used to count them out for her. I couldn't tell you what it's called. I doubt if anybody could, bar the two of them."
  quill-had-the-pins:
    "Miss Quill was in the near wing with a mouthful of pins and Miss Marchant's left arm," says Mr Pomfret. "That is a two-handed job."

  roland-protests:
    "I am a dead man," says Roland Thane to the upper circle, which cannot hear him. "I am not called for Act Three. I should like that noted."
  quill-remarks:
    "Forty years," says Miss Quill round the pins, "and I've never been called on stage for anything nice."
  roland-hello:
    "Ah," says Roland Thane. "The little voice from the corner. I gather Wardrobe has told the whole building. You find me prostrate." He is standing up very straight.
  roland-again:
    "You again," says Roland. "How they do use you."
  roland-helena:
    "My wife," says Roland, "my leading lady, and my partner in business. I have lost all three, and I am expected to take a call."
  roland-glass:
    "She would have her sherry. I never went near it. Tea, isn't it? One forgets."
  roland-alibi:
    "I was shot, dear heart. You will have heard the bang. I went straight to my room and lay down with a cold cloth, and knew nothing till the screaming."
  roland-money:
    "We were on the very best of terms," says Roland, "about money." A small pulse has started in his temple.
  roland-himself:
    "Did you catch the fall tonight?" says Roland. "I took it on the left shoulder. One gives and gives."
  roland-warms:
    You tell him that when he fell tonight a woman in the second row bit through her glove. Roland closes his eyes to hear it better. "One does it for them," he says. "Do go on."
  roland-already-warm:
    You tell him some more. There is no bottom to it.
  roland-stiffens:
    Roland draws himself up until you are talking to his shirt front. "I beg your pardon?" he says. He will take nothing from you now, not even the time.
  roland-comforted:
    "You are good," says Roland. "I shall bear it. I have the shoulders."
  roland-past-comfort:
    "I require no comfort," says Roland, "from the prompter." He might require an audience.
  roland-not-here:
    "With nobody watching?" says Roland. "My dear, no."
  that-would-make-two:
    There may be a murderer on this stage, but there is not going to be another. It wants rinsing out and filling with something harmless.
  roland-too-stiff:
    "I do not drink," says Roland icily, "with persons who take that tone."
  roland-declines:
    "I never touch it before a call," says Roland, and turns his shoulder to you. You have given him no reason to be gracious.
  roland-wants-a-reason:
    "Charming thought," says Roland, "but what are we drinking to?"

  nobody-to-drink-with:
    A toast wants company, and a stage would help.
  nothing-to-drink:
    You have nothing to drink it in.
  toasted-already:
    The words are said. Somebody has to drink.
  toast-proposed:
    You have never said a line above a whisper in this building. You say this one. "Helena Marchant. And her husband to drink it for us, from her own glass." Nobody breathes. Every face on the stage turns to Roland Thane.
  free-but-no-paint:
    The finger stops, and stays where it is for a long time. "Mr Thane," says Mr Pomfret. "Shot at forty-one, and clear. Yes. He was free. But being free is not being guilty, or we should have hanged the supers. Show me that he touched that glass."
  company-called:
    The finger stops. "Mr Thane," says Mr Pomfret. "Shot at forty-one, and clear. And that is his paint." He sets down the stopwatch, spits on his palms, and goes up the curtain line like a sailor. There is a crack and a long red rush, and the noise of the house goes soft. "Full company!" he shouts down the tube, in a voice you did not know he had. "Full company on stage, please! Everybody!" He looks back at you. "He'll deny it. Think of something. I shall be out there."
  roland-drinks:
    He cannot refuse it. You watch him look for a way to, along the row of faces, and there isn't one. He takes the glass. He says, "Helena," quite well, and he sips.

    Then it reaches him which glass it is. The colour goes out from under the brick. "Digitalis!" shouts Roland Thane. "It's the digitalis! Fetch a doctor, there's a thing they give you, for God's sake, somebody!"

    "It's cold tea," you say. "Nobody told us what it was, Mr Thane. Nobody knew."
  curtain-up:
    Archie Dell sits on him until the constable comes. It takes four minutes, and Mr Pomfret times it.

    Then Vivian Lace walks out of the wings in the grey silk, with her chin up, and takes her place by the sofa. "Beginners," says Mr Pomfret, very softly, to nobody. The curtain rises on Act Three, seventeen minutes late. In the prompt corner you find the page. She never needs you once.
  house-lights:
    Archie Dell sits on him until the constable comes. But when Mr Pomfret turns to Vivian Lace, she is crying in the grey silk and shaking her head. There is something she has done, or thinks she has, and nobody has told her otherwise. The house lights come up. Four hundred people queue in the rain for their money, and there is no third act.

before the game starts
  change the player to the prompter
