story
  title: The Lunar Games
  id: e021-low-gravity-olympics
  story-version: 1.0.0
  ifid: 6C0E8D12-4B7A-4F35-9A61-21E05D7C8B21
  authors:
    The Chord Corpus
  description: A hurdles final in one-sixth gravity, and somebody has been at the bolts.
  states: unprotested, upheld
  prologue:
    You are the fastest hurdler in the southern half of a planet. You are not, at the moment, on that planet.

    Tycho Rise is a city under a dome, the Lunar Games are its idea of a party, and the hurdles final is in an hour. You have just taken a practice jump. It began well. It went on for rather a long time, and it ended against a wall.

  on every turn
    set load to 0
    raise load by 10 when the player has the tungsten slug
    raise load by 6 when the player has the iron slug
    raise load by 5 when the player has the steel slug
    raise load by 3 when the player has the brass slug
    raise load by 2 when the player has the lead slug

  when final-call expires
    play sound starting-gun
    play music lunar-anthem when race-ready and client has music
    phrase lio-at-the-tape when race-ready and Lio is confessed
    win level-race when race-ready
    lose no-card when at-the-line and not the player has the start card
    lose left-the-track when at-the-line and the player has the start card and not ballast-right
    lose ran-without-you when not at-the-line

## The load is every kilo of ballast you carry, on the belt or in your hands.
## It is counted afresh at the end of each turn. The lead slug is hollow, so it
## counts for two and not for the eight stamped on it.

define counter load

define sound crowd-murmur from "audio/crowd-murmur.wav"
define music lunar-anthem from "audio/lunar-anthem.wav"

define sound starting-gun from "audio/starting-gun.wav"

define condition on-the-mark: load is 14
define condition slug-in-hand: it is a slug and the player has it and it is not in the ballast belt
define condition at-breaking-point: Lio's pangs is at least 3
define condition laden: load is more than 0

define condition at-the-line: the player is in the Start Line
define condition ballast-right: the player wears the ballast belt and on-the-mark
define condition race-ready: at-the-line and ballast-right and the player has the start card

## The gun goes at turn 240, whoever is there. An upheld protest stops that
## clock and starts a shorter one.

define sequence the hour
  at turn 120
    phrase half-gone when unprotested
  at turn 180
    phrase nearly-gone when unprotested
  at turn 220
    phrase almost-out when unprotested
  at turn 240
    lose fell-at-sixth when unprotested and at-the-line
    lose ran-without-you when unprotested and not at-the-line

define timer final-call
  twenty
  nineteen
  eighteen
  seventeen
  sixteen
  fifteen
  fourteen
  thirteen
  twelve
  eleven
  ten
    The loudspeakers clear their throats. "Hurdlers to the Start Line, please. Ten minutes."
  nine
  eight
  seven
  six
  five
    "Hurdlers to the Start Line," say the loudspeakers. "Five minutes. Belts on."
  four
  three
  two
    "Hurdlers," say the loudspeakers, rather plainly now, "take your marks."
  one

define browser classes
  scoreboard
  stamp

## The athletes' village.

create the Village
  a region

create the Practice Pit aka pit
  a room
  in the Village
  east to the Ballast Bay
  south to the Village Passage

  A long trough of grey sand under a low roof, with a springboard at this end and a painted white mark in the middle. Beyond the mark is a crash mat, and beyond the mat is a padded wall with a dent in it. The dent is you. The Ballast Bay is east and the village is south.

  first time
    You peel yourself off a padded wall. It has a dent in it now, about your height. Behind you is a long trough of grey sand with a white mark painted across the middle, which is where you were meant to land, and a springboard, which is where you were when things last made sense. The Ballast Bay is east and the village is south.

  on the player jumping while not the player wears the ballast belt
    refuse jump-no-belt

  on the player jumping while the player wears the ballast belt
    phrase jump-long when load is less than 14
    phrase jump-short when load is more than 14
    phrase hands-full when load is more than 14 and any slug-in-hand
    phrase jump-true when on-the-mark
    phrase coach-signs when on-the-mark and Coach Adeyemi is waiting
    move the start card to the player when on-the-mark and Coach Adeyemi is waiting
    change Coach Adeyemi to satisfied when on-the-mark and Coach Adeyemi is waiting

create a white mark aka mark
  a thing, singular, scenery
  in the Practice Pit

  A stripe of white paint across the sand. A hurdler who lands on it is carrying the right ballast.

create a padded wall aka wall, dent, padding
  a thing, singular, scenery
  in the Practice Pit

  Blue padding, with one dent in the shape of a surprised hurdler.

create a crash mat aka mat
  a thing, singular, scenery
  in the Practice Pit

  You passed over it at some height.

create a springboard aka board
  a thing, singular, scenery
  in the Practice Pit

  A plain sprung board. On Earth you would hardly trouble it. Stand here and jump.

create a grey sand aka sand, trough
  a thing, singular of sands, scenery
  in the Practice Pit

  Moon dust, sieved and washed. It takes its time settling.

create the Ballast Bay aka bay
  a room
  in the Village

  Racks of metal slugs line this narrow room, and a pair of scales stands under a chart on the wall. Nobody on the Moon runs without ballast. The Practice Pit is back to the west.

create some racks aka rack, slugs
  a thing, plural of rack, scenery
  in the Ballast Bay

  The racks have been picked over by the other finalists. What is left is what is left.

create a wall chart aka chart
  a thing, singular, scenery, readable with text "HURDLERS, EARTH-BORN: fourteen kilos, on the belt. Three loops, one slug to a loop. HURDLERS, MOON-BORN: nine. A STAMP IS A PROMISE. THE SCALES ARE A FACT."
  in the Ballast Bay

  A laminated chart of runners, weights and warnings. It is made to be read.

create some scales aka pan
  a supporter, plural of scale, scenery
  in the Ballast Bay

  A flat steel pan with a needle over it. Put something on it and it tells you the truth.

create a ballast belt aka belt
  a container, singular, wearable, needed
  holds 3
  in the Ballast Bay

  A broad webbing belt with three loops, each made to hold one metal slug.

  after the player wearing
    phrase belt-worn with total = load

  after the player putting the scales
    phrase belt-on-scales

define trait slug
  after the player putting
    phrase scale-reading when it is on the scales

## Each slug tells the scales its own weight.

create a tungsten slug aka ten slug
  a thing, singular, slug
  in the Ballast Bay

  A dull, dense slug. It is stamped [stamp:TEN].

  phrase scale-reading:
    The needle swings over and settles at ten.

create a lead slug aka eight slug
  a thing, singular, slug
  in the Ballast Bay

  A grey slug, stamped [stamp:EIGHT]. There is a neat plug of filler in the base of it, and the paint over the plug is fresh.

  phrase scale-reading:
    The needle gives a small, embarrassed twitch and settles at two. A slug stamped eight, and it weighs two. Somebody has drilled it hollow.

create an iron slug aka six slug
  a thing, singular, slug, needed
  in the Ballast Bay

  A black slug, stamped [stamp:SIX].

  phrase scale-reading:
    The needle settles at six.

create a steel slug aka five slug
  a thing, singular, slug, needed
  in the Ballast Bay

  A bright slug, stamped [stamp:FIVE].

  phrase scale-reading:
    The needle settles at five.

create a brass slug aka three slug
  a thing, singular, slug, needed
  in the Ballast Bay

  A small yellow slug, stamped [stamp:THREE].

  phrase scale-reading:
    The needle settles at three.

create the Village Passage aka passage
  a room
  in the Village
  west to the Bunk Cabin
  east to the Locker Room
  south to the Refectory

  A round-roofed passage hung with the flags of eleven settlements and one planet. A noticeboard has a pad of forms on a string. Cabins are west, lockers east, food south, and the pit is north.

create some flags aka flag of earth
  a thing, plural of flag, scenery
  in the Village Passage

  They hang quite still. There is no wind on the Moon, except where somebody has installed it.

create a noticeboard aka notice, placard
  a thing, singular, scenery, readable with text "PROTESTS. A protest is made on Form Nine, signed by a witness, with the broken thing and the thing that broke it, by a competitor in a sash, on the white line, politely. By order, Judge Prewitt."
  in the Village Passage

  Timetables, a lost glove, and one notice in very small, very straight type. It is there to be read.

create a form pad aka pad, string
  a supporter, singular, scenery
  in the Village Passage

  A pad on a string. There is one Form Nine left on it. The Games have been very well behaved until now.

create a protest form aka form, form nine
  a thing, singular, official
  on the form pad
  states: blank, witnessed

  A yellow form with a great many boxes. You have filled in yours.

  phrase detail while the protest form is blank:
    The box marked WITNESS is empty.

  phrase detail while the protest form is witnessed:
    The box marked WITNESS says "Mags, gear", and has an oily thumbprint in it.

create the Bunk Cabin aka cabin
  a room
  in the Village

  Your cabin is the size of a generous cupboard. The bunk has straps, for people who dream energetically. The passage is east.

create a bunk aka straps, bed
  a thing, singular, scenery
  in the Bunk Cabin

  You floated off it twice last night before you found out what the straps were for.

create a green sash aka sash, competitor's sash
  a thing, singular of sashes, wearable, needed
  in the Bunk Cabin

  A green sash that says EARTH, and under that, smaller, COMPETITOR.

create a towel
  a thing, singular
  in the Bunk Cabin

  A towel from home. It hangs in the air for a moment whenever you let it go, like a well-trained ghost.

create the Locker Room aka lockers room
  a room
  in the Village
  north to the Gear Cage
  south to the Physio Room
  east to the Athletes' Tunnel

  Benches, hooks, and forty lockers that hum. The Gear Cage is north, the Physio Room is south, the passage is west, and the tunnel to the track runs east.

create some lockers aka locker, benches, hooks
  a thing, plural of locker, scenery
  in the Locker Room

  Lio's locker is easy to pick out. It has eleven pictures of Lio on it. You suspect his mother.

create the Physio Room
  a room
  in the Village

  A padded table, a skeleton on a stand, and a smell of liniment that has crossed a quarter of a million miles to be here. The Locker Room is north.

create a skeleton aka stand, bones
  a thing, singular, scenery
  in the Physio Room

  It wears a finisher's medal and looks pleased about it.

create a padded table aka table
  a thing, singular, scenery
  in the Physio Room

  You have spent time on tables like this. You would rather not add to it.

create a jar of liniment aka liniment, jar
  a thing, singular of jars of liniment
  in the Physio Room

  A jar of something orange. The label says FOR EXTERNAL USE, twice.

create the Refectory
  a room
  in the Village
  east to the Concourse

  Long tables under a mural of the first landing. Soup here is served in cups with lids. The passage is north, and the noise of the Concourse comes in from the east.

create a mural
  a thing, singular, scenery
  in the Refectory

  Two figures in white suits, bouncing. The artist has given them both running shoes.

create a cup of soup aka soup, cup
  a thing, singular of cups of soup, drinkable
  in the Refectory

  Tomato, in a cup with a lid. Without the lid it would be a different kind of meal.

create the Gear Cage aka cage
  a room
  in the Village

  Wire shelves from floor to roof, every item on them tagged in the same square hand. The Locker Room is south.

  after the player entering
    phrase mags-nearly when Mags is wary

create some wire shelves aka shelves, tags
  a thing, plural of shelf, scenery
  in the Gear Cage

  Vaulting poles, starting blocks, a crate marked SPARE BOUNCE. Everything has a tag, and one tag has nothing to go with it.

## The track.

create the Track
  a region

  after the player entering
    play ambient crowd-murmur when client has sound

  after the player leaving
    stop ambient when client has sound

create the Athletes' Tunnel aka tunnel
  a room
  in the Track
  east to the Start Line

  A concrete tunnel, sloping up toward the light. The roof is scuffed with the marks of runners who were excited too early. The lockers are west and the track is east.

create some scuff marks aka scuffs, roof
  a thing, plural of scuff mark, scenery
  in the Athletes' Tunnel

  Footprints on the ceiling. You find you are no longer surprised.

create the Start Line
  a room
  in the Track
  east to the Sixth Hurdle

  on the player listening
    phrase crowd-heard

  Eight lanes of red track curve away under the dome, and the whole of Tycho Rise is sitting round them with flags and sandwiches. Your lane is the fourth. A gun waits on the starter's stand. The hurdles go away to the east, and the tunnel is west.

create a crowd aka people, sandwiches
  a thing, singular, scenery
  in the Start Line and the Sixth Hurdle and the Finish Arch

  Nine thousand people and one brass band. Whenever they all cheer at once, a few of them leave their seats.

create a starting gun aka gun, starter's stand
  a thing, singular, scenery
  in the Start Line

  A small brass pistol on a stand, polished for the occasion.

  on the player taking
    refuse gun-not-yours

create some lanes aka lane, red track
  a thing, plural of lane, scenery
  in the Start Line

  Red, springy, and marked out for a stride three times as long as yours used to be.

create the Sixth Hurdle
  a room
  in the Track
  east to the Finish Arch

  The sixth hurdle of ten stands across lane four, as high as your shoulder and a good deal less steady. The start is west and the finish is east.

create a hurdle aka crossbar, feet
  a thing, singular, scenery
  in the Sixth Hurdle
  states: loosened, bolted-down

  A white bar on two steel feet.

  phrase detail while the hurdle is loosened:
    The other hurdles are bolted to the track. This one is resting on it. The bolts have been backed out nearly all the way, and the paint round them is scratched.

  phrase detail while the hurdle is bolted-down:
    A steward with a spanner has been, and it stands like a church.

  on the player pushing
    phrase hurdle-rocks when the hurdle is loosened
    phrase hurdle-stands when the hurdle is bolted-down

create a loose bolt aka bolt, bolts, scratches
  a thing, singular, five-sided-head, needed
  in the Sixth Hurdle
  states: unexplained, matched

  A steel bolt as long as your finger, bright with fresh scratches. The head of it has five sides.

  phrase detail while the loose bolt is matched:
    Lio's key fits it exactly.

create the Finish Arch aka arch
  a room
  in the Track
  down to the Under the Stands

  An arch of paper flowers over the finishing tape, with a scoreboard above it. The track runs back to the west, and a hatch leads down under the stands.

create a scoreboard
  a thing, singular, scenery
  in the Finish Arch

  [scoreboard:LANE 3  LIO  TYCHO RISE   LANE 4  VALE  EARTH].

  phrase detail while unprotested:
    The two names are the same size, but only one of them has a picture.

  phrase detail while upheld:
    Under them it now says [scoreboard:FINAL RESET, HURDLE SIX MADE FAST].

create some paper flowers aka flowers, marigolds, papers, tape, finishing tape
  a thing, plural of paper flower, scenery
  in the Finish Arch

  Somebody has written LIO in marigolds. There is a space beside it, which is polite.

create the Under the Stands
  a room
  in the Track

  A dim forest of struts under nine thousand pairs of feet. Things that fall between the seats drift down here and lie in the dust. The hatch is above you.

create some struts aka strut, dust, forest, wrappers
  a thing, plural of strut, scenery
  in the Under the Stands

  Dust, wrappers, and a sandwich that is still coming down.

create a lucky washer aka washer, brass washer, thread
  a thing, singular
  in the Under the Stands

  A brass washer on a loop of thread, worn thin by somebody's thumb. A tag on it says GEAR.

## The middle of the dome.

create the Concourse
  a room
  south to the Souvenir Arcade
  up to the Fountain Terrace
  east is blocked: tansy-turnstile

  The great round floor of the dome, packed with families. A turnstile in the east wall leads to the judges' tower. Steps go up to a terrace, the arcade is south, and the Refectory is west.

create a turnstile
  a thing, singular, scenery
  in the Concourse

  Three brass arms, a light that is red, and Tansy.

create some families aka family
  a thing, plural of family, scenery
  in the Concourse

  Small children are being thrown much higher than small children should be, and are loving it.

create the Souvenir Arcade aka arcade
  a room

  Every stall sells the same six things, and four of them are Lio. The Concourse is north.

create some stalls aka stall, posters, poster
  a thing, plural of stall, scenery
  in the Souvenir Arcade

  Posters. LIO, CHAMPION, with today's date. They were printed last month.

create a squeaky moon aka moon
  a thing, singular
  in the Souvenir Arcade

  A rubber moon with FREE SAMPLE on the far side.

  on the player pushing
    phrase moon-squeaks

create a paper flag
  a thing, singular
  in the Souvenir Arcade

  A flag on a stick. It says HOORAY, which commits you to nothing.

create the Fountain Terrace aka terrace
  a room
  north to the Garden Terrace
  east is blocked: tram-gap

  A fountain throws water up here in slow, fat ropes that take their time coming down. Over the rail to the east, a festival tram has stopped for the crowd, its flat roof level with your knees and twelve metres off. The steps go down, and there are gardens north.

  on the player jumping
    phrase sank when laden
    move the player to the Concourse when laden
    phrase leapt-tram when not laden
    move the player to the Tram Roof when not laden

create a fountain aka water, ropes
  a thing, singular, scenery
  in the Fountain Terrace

  You could walk through it between one drop and the next.

create a tram
  a thing, singular, scenery
  in the Fountain Terrace

  Yellow, flat-topped, and going nowhere until the parade does. On Earth, twelve metres would be ridiculous.

create the Garden Terrace aka garden
  a room

  Bean plants climb strings right up to the lights, forty feet of them, because nothing has told them to stop. The Fountain Terrace is south.

create some bean plants aka beans, plants, strings, lights
  a thing, plural of bean plant, scenery
  in the Garden Terrace

  Soft landings, both in theory and in practice.

create the Tram Roof
  a room
  down to the Concourse, one-way
  up is blocked: gantry-gap
  west is blocked: tram-back

  The roof of a festival tram, yellow and gently humming, with a parade stuck in front of it. High above you is a gantry of lamps, about where a third-floor window would be. A ladder goes down to the Concourse.

  on the player jumping
    phrase sank when laden
    move the player to the Concourse when laden
    phrase leapt-gantry when not laden
    move the player to the Lamp Gantry when not laden

create a parade aka parade float
  a thing, singular, scenery
  in the Tram Roof

  A papier-mache crater, a choir, and a dog in a helmet.

create the Lamp Gantry aka gantry
  a room
  down to the Tram Roof
  east is blocked: palm-gap

  A catwalk between lamps as big as cartwheels. East across the gap, the bronze statue of the First Runner holds out one enormous hand. In the floor of the gap is the grille of an air vent.

  on the player jumping
    phrase sank when laden
    move the player to the Concourse when laden
    phrase blown-off when not laden and vent-blowing
    move the player to the Garden Terrace when not laden and vent-blowing
    phrase leapt-palm when not laden and not vent-blowing
    move the player to the Statue's Palm when not laden and not vent-blowing

create some lamps aka lamp, catwalk
  a thing, plural of lamp, scenery
  in the Lamp Gantry

  It is warm up here. Somebody has left a deckchair, but it is folded.

create a bronze statue aka statue, first runner, hand
  a thing, singular, scenery
  in the Lamp Gantry and the Statue's Palm

  The First Runner, in bronze, asking the sky for its ticket.

## The vent blows for three turns and rests for three.

define condition vent-blowing: the air vent's gusts is rising or the air vent's gusts is roaring or the air vent's gusts is falling

define timer gusts for the air vent
  rising
    The air vent draws a breath and begins to blow, straight up.
  roaring
  falling
  quiet
    The air vent sighs and stops.
  still
  waiting

create an air vent aka vent, grille
  a thing, singular, scenery
  in the Lamp Gantry

  A grille as wide as a lane. It airs the whole dome, in puffs.

  phrase detail while vent-blowing:
    It is blowing hard enough to hold up a hat, and somebody's hat is up there now.

  phrase detail while not vent-blowing:
    Just now it is resting.

  when gusts expires
    restart gusts

create the Statue's Palm aka palm
  a room
  east to the Judges' Balcony
  west is blocked: palm-back

  You are standing in a bronze hand the size of a bandstand. The fingers curl up round you. The tip of the longest one touches a balcony on the judges' tower, to the east.

create some bronze fingers aka fingers, finger
  a thing, plural of bronze finger, scenery
  in the Statue's Palm

  Polished by pigeons, until the pigeons were asked to leave.

## The judges' tower.

create the Tower
  a region

create the Judges' Balcony aka balcony
  a room
  in the Tower
  in to the Judges' Chamber

  A narrow balcony with a very good view of everything you might do wrong. Glass doors lead in. The bronze hand is west.

create some glass doors aka glass door
  a thing, plural of glass door, scenery
  in the Judges' Balcony

  Spotless. A small sign asks you to wipe your feet.

create the Judges' Chamber aka chamber
  a room
  in the Tower
  south to the Rules Library
  down to the Tower Stair, one-way

  A panelled room, straight in every line. A desk faces the door, and across the carpet in front of it runs a white line. The library is south, the balcony is out, and a stair goes down.

create a desk aka panels
  a thing, singular, scenery
  in the Judges' Chamber

  Three pencils, in order of length.

create a white line aka line
  a supporter, singular, scenery, enterable
  in the Judges' Chamber

  A line of white wool let into the carpet, worn a little by the feet of the aggrieved. It is wide enough to stand on.

  on the player entering
    phrase feet-on-the-line

create the Rules Library aka library
  a room
  in the Tower

  One wall of this room is the rules. The other three are the exceptions. The chamber is north.

create some shelves of rules aka exceptions, volumes
  a thing, plural of shelf of rules, scenery
  in the Rules Library

  Volume One is called PRELIMINARY REMARKS ON THE WORD "RULE".

create a rule book aka book
  a thing, singular, readable with text "THE RULES OF THE LUNAR GAMES, SHORTER EDITION. You can look things up in it: the sash, the line, the form, the evidence, respect, the gun."
  in the Rules Library

  The shorter edition, which still needs both hands.

define topics for the rule book
  about "the sash", "sashes", "dress": phrase book-sash
  about "the line", "the white line": phrase book-line
  about "the form", "form nine", "protests", "protest", "witness": phrase book-form
  about "the evidence", "proof": phrase book-evidence
  about "respect", "manners": phrase book-respect
  about "the gun", "starting", "the final": phrase book-gun

create the Tower Stair aka stair
  a room
  in the Tower
  west to the Judges' Chamber, one-way
  up to the Observation Blister
  down to the Tower Foyer

  A spiral stair that nobody has ever taken one step at a time. The chamber opens off it to the west, the foyer is below, and there is daylight above.

create a banister
  a thing, singular, scenery
  in the Tower Stair

  Worn smooth by judges, when they thought nobody was looking.

create the Observation Blister aka blister
  a room
  in the Tower

  A bubble of clear plastic on the very top of the dome. The plain outside is grey and perfectly quiet. The Earth hangs over it, blue and small. The stair is below.

create an earth aka planet, plain
  a thing, singular, scenery
  in the Observation Blister

  Everybody you have ever raced, and every track you have ever fallen on, and you could cover it with a sandwich.

create the Tower Foyer aka foyer
  a room
  in the Tower
  west to the Concourse, one-way

  A cool, echoing foyer. The turnstile is west, and it turns outward quite freely. The stair goes up.

create a portrait
  a thing, singular, scenery
  in the Tower Foyer

  Judge Prewitt's predecessor, holding a stopwatch. It is ticking.

## Fitting a tool to the bolt.

define action fitting
  grammar
    fit the tool to the workpiece
    fit or try or use the tool on the workpiece
    compare the tool with or to the workpiece
  the tool must be held
  the workpiece must be reachable
  default responses
    no answer:
      phrase not-a-tool

  on the player fitting while the workpiece is not a five-sided-head
    refuse nothing-to-fit

## The hurdler cannot give away what the final will need.

define trait needed
  after the player giving
    phrase handed-back when Tansy has it or Mags has it or Lio has it or Coach Adeyemi has it
    move it to the player when Tansy has it or Mags has it or Lio has it or Coach Adeyemi has it

define trait five-sided-head

define trait bolt-turner
  data
    socket: one of five-sided, six-sided, square

  on the player fitting
    phrase socket-five when its socket is five-sided
    phrase socket-six when its socket is six-sided
    phrase socket-square when its socket is square
    change the loose bolt to matched when its socket is five-sided

create a torque wrench aka wrench
  a thing, singular of wrenches, bolt-turner with socket six-sided
  in the Gear Cage

  A long wrench, oiled and tagged. The jaw of it has six sides.

create a pocket tool aka tool
  a thing, singular, bolt-turner with socket square

  A folding tool with a square socket, a small saw, and a proverb engraved on the handle: A BORROWED TOOL COMES HOME HEAVIER.

create a champion's key aka key
  a thing, singular, bolt-turner with socket five-sided, needed

  A silver key as long as your hand, with a five-sided socket. It is engraved TO LIO, FROM THE TRACK CREW. The silver round the socket is scratched to the steel.

create a start card aka card
  a thing, singular, needed

  A stiff white card: LANE FOUR, VALE, EARTH. It is signed "Adeyemi", with a small drawing of a tortoise.

## Coach Adeyemi, who answers in proverbs.

create Coach Adeyemi aka coach, adeyemi
  a person
  pronouns she
  in the Practice Pit
  carries the pocket tool
  carries the start card
  mood content
  states: waiting, satisfied

  Coach Adeyemi is seventy, small, and planted on the Moon as firmly as if it had been told about her. She has a clipboard and a proverb for everything.

  phrase detail while Coach Adeyemi is waiting:
    She is holding your start card, unsigned.

  on the player asking Coach Adeyemi for the pocket tool while the player has the pocket tool
    refuse tool-lent

  on the player asking Coach Adeyemi for the pocket tool while not the player has the pocket tool
    move the pocket tool to the player
    phrase coach-lends

  on the player asking Coach Adeyemi for the start card
    phrase coach-card-not-yet when Coach Adeyemi is waiting
    phrase coach-card-given when Coach Adeyemi is satisfied

  default responses
    no answer:
      phrase coach-shrugs

define greetings for Coach Adeyemi
  first time:
    phrase coach-hello
  on return:
    phrase coach-hello-again

define topics for Coach Adeyemi
  about "ballast", "the belt", "weight": phrase coach-ballast
  about "lio": phrase coach-lio
  about "mags": phrase coach-mags
  about "the hurdles", "hurdle", "bolt", "the bolts": phrase coach-bolt

define conversation the-proverb for Coach Adeyemi, passive
  about "the jump", "proverbs", "advice", "the fall"
  beat:
    phrase proverb-one
  beat:
    phrase proverb-two
  beat:
    phrase proverb-three
  conclusion:
    phrase proverb-four

define manner for Coach Adeyemi
  when Coach Adeyemi is content:
    beat "She squares her clipboard."
    beat "She looks at the dent in the wall, and then, kindly, does not."
    beat "She taps her pencil on the board, twice."

## Lio, who is much too friendly.

create Lio
  a person, generous, remorseful, patrol with loop true and wait-turns 5 and announces-movement true
  route
    the Locker Room
    the Village Passage
    the Refectory
    the Village Passage
    the Locker Room
    the Athletes' Tunnel
  pronouns he
  in the Locker Room
  carries the champion's key
  knows the-loosening, witnessed, certain
  burdened by the-loosening
  feels likes the player
  states: chummy, forgiven, stung, confessed
  counter pangs

  Lio is champion of the Moon at two distances and beams as if you had just told him so. He is nineteen. He has a silver key on a cord round his neck and he waves to everybody, including the lockers.

  phrase detail while Lio is confessed:
    He looks as though somebody has taken a weight off him, which up here is noticeable.

  on the player asking Lio for the champion's key
    move the champion's key to the player
    phrase lio-lends when Lio is not stung
    phrase lio-lends-sorry when Lio is stung

  on the player showing the loose bolt
    phrase lio-nervous when not the player has the champion's key
    phrase lio-confesses when the player has the champion's key
    change Lio to confessed when the player has the champion's key

  default responses
    no answer:
      phrase lio-anything

define topics for Lio
  about "last night", "the night", "the hurdles", "hurdle":
    raise Lio's pangs by 1
    phrase lio-lies when Lio is not confessed and not at-breaking-point
    phrase lio-cracks when Lio is not confessed and at-breaking-point
    phrase lio-truth when Lio is confessed
    change Lio to confessed when at-breaking-point
  about "hard feelings", "the fall", "the practice fall":
    phrase lio-hello-again
    Lio asks hard-feelings
  about "the posters", "poster", "winning": phrase lio-posters
  about "the key": phrase lio-key
  about "mags": phrase lio-mags

define conversation the-greeting for Lio, assertive
  opens when Lio is here
  beat, when Lio is here:
    phrase lio-hello
    Lio asks hard-feelings
  conclusion:
    phrase lio-relieved when Lio is forgiven
    phrase lio-wilts when Lio is stung
    phrase lio-carries-on when Lio is not forgiven and Lio is not stung

define exchange hard-feelings for Lio
  answer "no", "none", "no hard feelings":
    change Lio to forgiven
    phrase lio-no-hard-feelings
  answer "yes", "some", "plenty":
    change Lio to stung
    phrase lio-hard-feelings

## Mags, who saw something.

create Mags
  a person, honest
  pronouns she
  in the Gear Cage
  mood nervous
  feels wary of the player
  knows lio-at-the-hurdles, witnessed, certain
  states: wary, trusting, signed

  Mags keeps the gear. She has a pencil behind each ear and a loop of bare string round her neck, with nothing on it, which she keeps reaching for.

  after the player giving the lucky washer
    change Mags to trusting
    phrase mags-washer

  on the player giving the protest form while Mags is wary
    refuse mags-wont-sign

  on the player giving the protest form while Mags is not wary
    change the protest form to witnessed
    phrase mags-signs
    move the protest form to the player

  default responses
    no answer:
      phrase mags-gear

  goal tell-what-she-saw, high
    active when Mags is trusting
    say mags-saw to the player

define topics for Mags
  about "last night", "the hurdles", "hurdle", "lio":
    phrase mags-frightened when Mags is wary
    phrase mags-saw-again when Mags is not wary
  about "the washer", "the string": phrase mags-string
  about "the wrench": phrase mags-wrench
  about "the form", "form nine", "witness": phrase mags-form

define greetings for Mags
  first time:
    phrase mags-hello
  on return:
    phrase mags-hello-again

define initiative for Mags
  on silence, when Mags is wary:
    phrase mags-almost

define trait official

define condition gift-to-the-bench: Judge Prewitt has it and it is not an official

## Judge Prewitt, who goes by the book.

create Judge Prewitt aka prewitt, judge
  a person, stubborn
  pronouns he
  in the Judges' Chamber
  never lies
  never breaks a promise
  answers honestly
  temperament duty over desire
  states: stiff, addressed

  Judge Prewitt is long, grey and upright, and appears to have been ruled with a straight edge. He is wearing three watches.

  on the player giving the protest form while not the player wears the green sash
    refuse rule-sash

  on the player giving the protest form while the player is not on the white line
    refuse rule-line

  on the player giving the protest form while the judge is not addressed
    refuse rule-respect

  on the player giving the protest form while the protest form is not witnessed
    refuse rule-witness

  on the player giving the protest form while not the player has the loose bolt
    refuse rule-evidence

  on the player giving the protest form while not the player has the champion's key
    refuse rule-tool

  on the player giving the protest form while the loose bolt is not matched
    refuse rule-fit

  on the player giving the protest form while the loose bolt is matched
    change the story to upheld
    change the hurdle to bolted-down
    start final-call
    phrase protest-upheld

  after the player giving
    phrase rule-gifts when any gift-to-the-bench
    each gift-to-the-bench
      move the match to the player

  default responses
    no answer:
      phrase prewitt-no-rule

define greetings for Judge Prewitt
  first time:
    phrase prewitt-hello
  on return:
    phrase prewitt-hello-again

define topics for Judge Prewitt
  about "the sash", "dress": phrase prewitt-sash
  about "the line", "white line": phrase prewitt-line
  about "the form", "form nine", "protest", "protests": phrase prewitt-form
  about "the evidence", "the bolt", "hurdle": phrase prewitt-evidence
  about "respect", "manners": phrase prewitt-respect
  about "the gun", "final", "the race": phrase prewitt-gun
  about "a favour", "please", "mercy", "exception": phrase prewitt-favour

define action paying-respect
  grammar
    with respect
    say with respect

  on the player paying-respect while not the player can see the judge
    refuse respect-to-nobody

  on the player paying-respect while the player can see the judge
    change Judge Prewitt to addressed
    phrase respect-paid

create Tansy aka steward
  a person
  pronouns she
  in the Concourse
  mood cheerful

  Tansy is a steward. Her tabard says ASK ME, and she means it.

  default responses
    no answer:
      phrase tansy-shrugs

define greetings for Tansy
  first time:
    phrase tansy-hello
  on return:
    phrase tansy-hello

define topics for Tansy
  about "the tower", "the turnstile", "judge", "protest": phrase tansy-tower
  about "the tram", "roofs", "the terrace": phrase tansy-tram
  about "lio": phrase tansy-lio

extend action pushing
  grammar
    squeeze or squeak the target

extend action entering
  grammar
    stand or step on the portal

extend action jumping
  grammar
    jump or leap or hop
    jump or leap east
    jump or leap up
    jump or leap to [the] tram or roof or gantry or statue or palm or hand
    jump or leap across

override messages en-US
  dropping-dropped:
    {capitalize the item} sinks to the floor in its own good time.
  asking-too-far:
    Judge Prewitt holds up one finger. "From the line one protests," he says. "From the carpet one asks."
  going-not-in-room:
    You are still standing on the white line. Get off the line first.
  jumping-jumped:
    You go up. After a while, having seen the sights, you come down.

define phrase mags-nearly, cycling
  Mags looks up. "I was going to say," she says, and looks down again. "It doesn't matter."
or
  "Oh, it's you," says Mags. "Only I wondered whether, no. Never mind."
or
  Mags takes a breath, holds it, and counts some straps instead.

define phrase sank, cycling
  You jump. With all that ballast on you it is an Earth jump, and it goes as far as an Earth jump goes. You sink past the rail, slowly and with dignity, and settle on the Concourse. A small child applauds.
or
  You jump, and the ballast votes against it. Down you go, upright, like a man in a lift. What you carry weighs the same in your hands as it does on your belt.

define phrases en-US
  jump-no-belt:
    Coach Adeyemi clears her throat. "The river does not ask the stone to float," she says. "Put on a belt."
  jump-long:
    You run, spring, and rise. The mark goes by beneath you. So does the mat. You have time to read the maker's name on the wall before you meet it.{br}"The kite that forgets its string," says Coach Adeyemi, "is litter. More ballast."
  jump-short:
    You run, spring, and come straight down again into the sand, a good two metres short of the mark.{br}"Even the elephant," says Coach Adeyemi, "leaves the piano at home. Less ballast."
  hands-full:
    She looks at the spare metal in your hands. "The pocket is also part of the coat," she adds.
  jump-true:
    You run, spring, and rise, and hang for one long easy moment over the sand. Then you come down with both heels on the white mark.
  coach-signs:
    Coach Adeyemi looks at the mark for some time. "The arrow does not boast," she says. She signs your start card and gives it to you. "Fourteen on the belt when the gun goes. Now go and look at those hurdles. The wise goat counts the planks before the bridge."
  belt-worn:
    You buckle on the belt. All told, you are carrying {verbatim:total} kilos of honest weight.
  belt-on-scales:
    The needle wobbles and will not say. These scales like one slug at a time.
  scale-reading:
    The needle settles.
  crowd-heard:
    Nine thousand people, all humming slightly different anthems, and one brass band trying to settle it.
  gun-not-yours:
    The gun is for starting other people.
  hurdle-rocks:
    You put one finger on the crossbar and the whole thing rocks. It would come down with anybody who touched it at speed.
  hurdle-stands:
    It does not move at all.
  tansy-turnstile:
    "Not before a final, love," says Tansy, and leans on the turnstile. "No athletes in the tower. If you were a pigeon I could do nothing about it."
  tram-gap:
    There is nothing that way but twelve metres of air and then a tram. You would have to jump.
  tram-back:
    The terrace is higher than the tram, and there is no run-up. The ladder goes down.
  gantry-gap:
    There is no ladder to the gantry. You would have to jump.
  palm-gap:
    There is a gap, with a vent under it. You would have to jump.
  palm-back:
    The fingers curl the wrong way for it. The balcony is east.
  leapt-tram:
    You run three steps and jump. The terrace goes away. There is a peaceful interval. Then you come down on the roof of the tram, and somebody inside knocks on the ceiling.
  leapt-gantry:
    You bend your knees and go straight up past two rows of windows, wave to a woman watering a fern, and take hold of the gantry rail as it comes by.
  blown-off:
    You jump just as the vent is blowing. It lifts you like a paper bag, over the lamps, over the fountain, and lets you down among the beans.
  leapt-palm:
    You jump while the vent is resting. The gap goes by underneath, grille and all, and you land on one knee in the middle of a bronze hand.
  moon-squeaks:
    It squeaks. On Earth it would not be worth the freight.
  book-sash:
    Rule 19. A competitor is a person in a sash. A person not in a sash is a visitor.
  book-line:
    Rule 20. Protests are made from the white line. Not near it.
  book-form:
    Rule 9. A protest is made on Form Nine, and Form Nine is signed by a witness.
  book-evidence:
    Rule 30. The protester brings the thing that was tampered with, and the tool that did it, and shall have tried the one upon the other.
  book-respect:
    Rule 21. A protest begins with the words "with respect". The bench does not mind whether they are meant.
  book-gun:
    Rule 1. The final is run when the gun goes. An upheld protest moves the gun.
  half-gone:
    The loudspeakers chime. "Half an hour to the hurdles final. Half an hour."
  nearly-gone:
    The loudspeakers chime. "Fifteen minutes to the hurdles final."
  almost-out:
    The loudspeakers chime twice. "Five minutes. Hurdlers to the Start Line, please."
  nothing-to-fit:
    There is nothing on that for a tool to turn.
  not-a-tool:
    That is not much of a tool.
  socket-five:
    You fit the champion's key over the head of the bolt. Five sides meet five sides with a click. The scratches on the one run straight on into the scratches on the other.
  socket-six:
    Six sides into five will not go. The wrench slides round the bolt without gripping it.
  socket-square:
    The square socket will not even start on it.
  tool-lent:
    You have it already.
  coach-hello:
    "The early tortoise," says Coach Adeyemi, "finds the hare still looking for his shoes. Ask me about that jump."
  coach-hello-again:
    "The bucket returns to the well," says Coach Adeyemi.
  coach-ballast:
    "Ask a stamp, get an answer. Ask the scales, get the truth," she says. "The chart is in the Ballast Bay. So are the scales."
  coach-lio:
    "The dog that licks every hand," she says, "has eaten something."
  coach-mags:
    "She who counts the spoons knows who came to dinner. But she is missing something, and people who are missing something do not talk."
  coach-bolt:
    "A loose tooth did not loosen itself. Find the hand that fits the tool, and the tool that fits the tooth."
  coach-lends:
    She unfolds it, folds it again, and hands it over. "Water does not stay lent," she says.
  coach-card-not-yet:
    "The hen is not signed for before the egg," she says. "Land on the mark."
  coach-card-given:
    "The hand that holds the cup asks for the cup," she says. You have your card.
  coach-shrugs:
    "On that," says Coach Adeyemi, "the ancestors were busy."
  proverb-one:
    "The bird that weighs nothing," says Coach Adeyemi, "goes where the wind has a house."
  proverb-two:
    "It means you were too light," she says. "It is a proverb about ballast."
  proverb-three:
    "When I say it is about ballast, I mean that it is about ballast. Fourteen kilos. A proverb is a small box with a large label."
  proverb-four:
    "I have explained the explanation," she says. "After that comes silence, or lunch."
  lio-hello:
    "You're the hurdler from Earth!" says Lio, and shakes your hand with both of his. "I saw the wall. I mean, I saw you. I mean, are there any hard feelings? About the practice fall?"
  lio-no-hard-feelings:
    "Oh, brilliant," says Lio. "Anything you want, just ask me for it. Anything at all."
  lio-hard-feelings:
    "Right," says Lio. "No. That's fair." He looks at his shoes, which are gold.
  lio-relieved:
    Lio hums something. It is his own theme tune.
  lio-wilts:
    Lio opens his mouth, shuts it, and straightens somebody's towel.
  lio-carries-on:
    "Anyway!" says Lio. "Great to have you up here."
  lio-lends:
    "My key? Sure! The track crew gave it to me, it does all the..." He has already put it in your hand when he hears himself. "...the lockers," he says.
  lio-lends-sorry:
    "Take it," says Lio. "It's the least I can do." Then he seems to wonder why he said that.
  lio-nervous:
    "That's a bolt," says Lio brightly. "I've never seen one before." One hand goes to his key.
  lio-confesses:
    You hold up the bolt in one hand and the key in the other. Lio stops smiling. It takes years off him.{br}"They'd printed the posters," he says. "Last month. Every shop in the dome. I only thought, if it wobbled, you'd slow down. I drilled your slug as well." He sits down slowly, as people do here. "I feel sick. Tell the judge. I'd rather you did."
  lio-anything:
    "Ask me anything!" says Lio. It is not clear that he knows anything.
  lio-lies:
    "Last night? In bed by nine," says Lio. "Fast asleep. Snoring." He has gone pink. "Ask me for something else. Do you want to borrow something?"
  lio-hello-again:
    "About the fall," says Lio. "I do want to know. Any hard feelings?"
  lio-cracks:
    "In bed by nine," says Lio. "Fast..." He stops. That is the third time you have asked him, and it is the third time he has said it.{br}"No, I wasn't," he says. "I was on the track. I undid the sixth hurdle, and I drilled your slug, and I haven't slept since. They'd printed the posters. Take my key to the judge. Ask me for it, I'll give it to you."
  lio-truth:
    "I went out with the key and I undid the sixth," says Lio. "Only the sixth. I've felt terrible at every one of the others since."
  lio-posters:
    "They're a bit much, aren't they?" says Lio. "It's got today's date on. I haven't even run yet."
  lio-key:
    "It's a five-sided one, there's only one like it," says Lio proudly. "You can borrow it if you ask."
  lio-mags:
    "Mags is great. She's been a bit quiet today." He frowns. "She lost her washer, the lucky one. She was sitting up in the stands last night, I mean, I expect she was. I was asleep."
  mags-washer:
    Mags takes the washer in both hands. She threads it back on the string without looking, as you would put on your own glasses.
  mags-wont-sign:
    Mags looks at the form, and at the door, and at the form. "I keep gear," she says. "I don't keep secrets and I don't sign things." Her hand goes to the bare string round her neck.
  mags-signs:
    "Witness," reads Mags. "Well, I was one." She takes a pencil from behind one ear, changes her mind, takes the other, and signs. Then she gives you back the form.
  mags-hello:
    "Gear's all tagged," says Mags. "Take what you need. Bring it back." She watches you as if you might ask her something.
  mags-hello-again:
    "Still all tagged," says Mags.
  mags-gear:
    "I just do the gear," says Mags.
  mags-saw:
    "It was Lio," says Mags, all at once. "Last night. I was up in the stands with my sandwich and I saw him at the sixth hurdle with that silver key of his. I dropped my washer, I was so surprised. If you've got a form for it, I'll sign."
  mags-frightened:
    "I didn't see anything," says Mags. "I'd lose my job if I'd seen anything. I'd lose my head if it was loose. I've already lost my washer."
  mags-saw-again:
    "Lio, at the sixth hurdle, with the silver key," says Mags. "I'd say it to anyone, now."
  mags-string:
    "My lucky washer was on that," says Mags. "Brass. I had it last night up in the stands, and then I didn't. It'll have gone down through the seats."
  mags-wrench:
    "Take it if you like, it's tagged. Six-sided. Fits everything on the track that I look after." She thinks. "The hurdles aren't mine. The track crew does the hurdles."
  mags-form:
    "Form Nine wants a witness," says Mags. "I know what Form Nine wants."
  mags-almost:
    "It's only that," says Mags. Then she counts some buckles.
  feet-on-the-line:
    You put both feet on the white line. It is surprisingly hard to stand still on.
  rule-sash:
    "Rule 19," says Judge Prewitt, not looking up. "A competitor is a person in a sash. I see a visitor."
  rule-line:
    "Rule 20," says Judge Prewitt. "Protests are made from the white line. You are standing on the carpet."
  rule-respect:
    "Rule 21," says Judge Prewitt. "There are two words that come first. They are not 'I want'."
  rule-witness:
    "Rule 9," says Judge Prewitt, and turns the form round to show you the empty box. "A witness."
  rule-evidence:
    "Rule 30," says Judge Prewitt. "You say that a thing was loosened. Where is the thing?"
  rule-tool:
    "Rule 30, second part," says Judge Prewitt. "You have brought the thing that was loosened. Where is the tool that loosened it?"
  rule-fit:
    "Rule 30, third part," says Judge Prewitt. "Have you tried the one on the other? Then try it. I have three watches. I can wait."
  rule-gifts:
    "Rule 44," says Judge Prewitt, and moves it back across the desk to you with one pencil. "No gifts to the bench."
  protest-upheld:
    Judge Prewitt reads the form from top to bottom, and the bolt from end to end. He fits the key to it himself, and there is a click. Then he stands up, which takes some time.{br}"Upheld," he says. He presses a button. Far below, a steward with a spanner starts to run in long slow bounds. "The hurdle will be made fast. The final is reset. You have a quarter of an hour to be at the Start Line, with your card, and with fourteen kilos on your belt. The stairs are there. Good luck is not in the rules, so I have not said it."
  prewitt-hello:
    "The bench is sitting," says Judge Prewitt, who is. "You may ask about a rule."
  prewitt-hello-again:
    "Still sitting," says Judge Prewitt.
  prewitt-no-rule:
    "There is no rule about that," says Judge Prewitt, with regret.
  prewitt-sash:
    "Rule 19. A competitor wears a sash."
  prewitt-line:
    "Rule 20. The white line. Both feet."
  prewitt-form:
    "Rule 9. Form Nine, signed by a witness, and given to me."
  prewitt-evidence:
    "Rule 30. The thing, and the tool, and the one tried on the other."
  prewitt-respect:
    "Rule 21. One begins, 'with respect'. You would be surprised how many people do not get so far."
  prewitt-gun:
    "Rule 1. The gun goes when it goes. Only an upheld protest moves it."
  prewitt-favour:
    "Rule 3," says Judge Prewitt. "There are no favours. I was once asked for one by my mother. She came fourth."
  respect-to-nobody:
    You say it very nicely. There is nobody here who needs it.
  respect-paid:
    "With respect," you begin.{br}Judge Prewitt puts down his pencil. "You may go on," he says.
  handed-back:
    It is admired, and handed back to you. "You'll be wanting that."
  tansy-hello:
    "Lost?" says Tansy hopefully.
  tansy-shrugs:
    "I only do directions," says Tansy.
  tansy-tower:
    "Judge Prewitt's up there. Nobody in by this door before a final, but anybody can come out by it. There's a balcony too, if you can think of a way to a balcony."
  tansy-tram:
    "It's stuck till the parade moves. The little ones keep jumping on the roof from up on the terrace. You want empty pockets for that."
  tansy-lio:
    "Lovely lad," says Tansy. "He gave me a poster. He gave me six."
  lio-at-the-tape:
    In lane three, Lio has unpinned the marigolds. He waits until you look, and then he nods, and means it.
  level-race:
    The gun cracks, small and sharp, and you go. Fourteen kilos and not a gram over: ten hurdles come up one after another, and you sail over each like a well-thrown hat. The sixth stands like a church. You and Lio are level at the ninth. At the tenth you hear nine thousand people breathe in, and a few of them leaving their seats.{br}You break the tape by the thickness of a sash. It takes you another forty metres to stop.
  no-card:
    "Card?" says the starter. You have no card. The final of the Lunar Games is run past you, in long and lovely bounds, by seven people who do.
  left-the-track:
    The gun cracks, and you go, and at the first hurdle you find out what your ballast weighs. It is not fourteen. You leave lane four in a direction the track does not have, and the judges spend a long time looking for the rule.
  ran-without-you:
    Far off, a gun goes, and nine thousand people shout. They have run it without you. Lio wins. It has been on the posters for a month.
  fell-at-sixth:
    The gun goes, and so do you. One, two, three, four, five. At the sixth hurdle your heel brushes the bar, and the whole thing comes away and travels with you, end over end, down the track and gently into the band. Nobody is hurt. Lio wins, and cannot look at you.

create Robin Vale
  a person
  playable
  pronouns they
  starts in the Practice Pit

  You are built for a heavier world. In the mirror of the scoreboard you look like somebody waiting for the floor to come back.

before the game starts
  change the player to Robin Vale
  start the air vent's gusts
