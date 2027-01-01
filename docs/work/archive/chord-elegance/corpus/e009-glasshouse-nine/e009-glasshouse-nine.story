story
  title: Glasshouse Nine
  id: e009-glasshouse-nine
  story-version: 1.0.0
  on every turn while the player is in the Grounds and one chance in 9
    phrase grounds-sound
  end on
  on every turn while the player is in the Public Houses and one chance in 9
    phrase houses-sound
  end on
  on every turn while the player is in the Glasshouse Nine and one chance in 9
    phrase nine-sound
  end on
  on every turn while the player is in the Science Wing and one chance in 9
    phrase wing-sound
  end on
  authors:
    Claude
  description: A botanist is dead among the orchids, and the humidity chart says nobody came in.
  states, reversible: lodge-lit, lodge-empty
  use scoring
    rank "Night Guard" at 0
    rank "Careful Witness" at 40
    rank "Keeper of the Hours" at 100
  prologue:
    I found Dr Ada Voss at the start of my shift, lying in the cool end of Glasshouse Nine. She had been there since Sunday night. On Sunday night I was on duty, and I walked past that glass four times.

    The humidity chart for Nine is one flat line from dusk to dawn. When the door opens, the line dips. It never dipped. So nobody came in, says the chart, and I hold the only guard's key.

    The river is over the road and the police cannot reach us before six. I have locked the gate. Whoever did this is in here with me.

## The four parts of the garden, each with its own sound.

define sound rain-on-gravel from "audio/rain-on-gravel.wav"
define sound rain-on-glass from "audio/rain-on-glass.wav"
define sound slow-dripping from "audio/slow-dripping.wav"
define sound freezer-hum from "audio/freezer-hum.wav"

create the Grounds
  a region

  after the player entering
    play ambient rain-on-gravel when client has sound
  end after

create the Public Houses
  a region

  after the player entering
    play ambient rain-on-glass when client has sound
  end after

create Glasshouse Nine
  a region

  after the player entering
    play ambient slow-dripping when client has sound
  end after

create the Science Wing
  a region

  after the player entering
    play ambient freezer-hum when client has sound
  end after

define sound mister-roar
  heard: The misters roar, and I am wet to the skin.
  heard from afar: Through the glass I can hear the misters running.
end sound

define phrase grounds-sound, cycling
  Rain ticks on the gravel.
or
  The rain comes across the lawns in a long breath, and passes.
end phrase

define phrase houses-sound, cycling
  High overhead the rain runs down the glass.
or
  A drop finds its way through the roof and lands on a broad leaf.
end phrase

define phrase nine-sound, cycling
  Something drips, counts four, and drips again.
or
  Water ticks from pane to bench to floor.
end phrase

define phrase wing-sound, cycling
  Behind a wall, the seed freezer hums.
or
  The seed freezer shudders, stops, and starts again.
end phrase

## The grounds.

create the Gatehouse
  a room
  in the Grounds
  north to the Avenue
  south is blocked: gate-locked

  on the player sleeping
    phrase doze-to-three when the flower bed is night-blooming
    phrase doze-to-five when the flower bed is small-hours
    lose taken-at-six when the flower bed is daybreak
    change the flower bed to daybreak when the flower bed is small-hours
    change the flower bed to small-hours when the flower bed is night-blooming
  end on

  My post: a desk, a dead kettle and a row of hooks. The garden gate is south, and I have locked it. The Avenue runs north into the dark.

create the desk
  a supporter, singular, scenery
  in the Gatehouse

  A steel desk with a ring on it from every cup of tea I ever drank here.

create the kettle
  a thing, singular, scenery
  in the Gatehouse

  It died in March. I have reported it.

create the garden gate aka gate, hooks
  a thing, singular, scenery
  in the Gatehouse

  Iron bars, a new padlock, and floodwater shining on the road beyond.

create the shift log aka logbook
  a thing, singular, readable with text "SUNDAY. 20:00 all quiet. 22:00 all quiet. 00:00 all quiet. 04:00 all quiet. - Harker"
  on the desk

  My own handwriting, four times over. I wish I had written less.

create the torch aka flashlight
  a thing, singular, light-source, switchable, starts off
  on the desk

  A rubber torch, heavy enough to be a comfort.

create the Avenue
  a room
  in the Grounds
  north to the Flower Clock
  east to the Cafe Terrace
  west to the Founder's Lodge

  Limes stand in two black rows with the rain coming off them. The gatehouse is south and the Flower Clock north. There is a light in the cafe to the east, and a better light in the lodge to the west.

create the limes aka trees, lime
  a thing, plural, scenery
  in the Avenue

  Planted by the first Carrow, and pruned by everyone since.

create the Cafe Terrace
  a room
  in the Grounds
  east to the Cafe Kitchen

  Wet chairs are stacked under an awning. The kitchen door stands open to the east, and the Avenue is west.

create the chairs aka awning, chair
  a thing, plural, scenery
  in the Cafe Terrace

  Forty green chairs, chained together for the night.

create the Cafe Kitchen
  a room
  in the Grounds

  Steel counters, a big urn, and the smell of somebody else's dinner. The terrace is west.

create the urn aka counters, counter
  a thing, singular, scenery
  in the Cafe Kitchen

  The urn is still hot. It is always still hot.

create the Founder's Lodge
  a room
  in the Grounds

  after Lionel Carrow going
    phrase lionel-goes-out
  end after

  A fire, two leather chairs and a wall of dead Carrows in gilt frames. The Avenue is east.

create the portraits aka frames, carrows, portrait, chairs, fire
  a thing, plural, scenery
  in the Founder's Lodge

  Five generations of the same chin.

create the Flower Clock
  a room
  in the Grounds
  east to the Palm House
  west to the Science Corridor
  north to the Lily Pool

  A round bed as wide as a bandstand, cut into wedges like a clock face, each planted with a flower that opens at its own hour. A brass plate is set in the kerb. Paths lead south to the Avenue, east to the Palm House, west to the science wing and north to the lily pool.

create the Lily Pool
  a room
  in the Grounds
  north to the Night Garden

  Black water, and pads the size of tea trays. The Flower Clock is south, and the path goes on north between hedges.

create the lilies aka pads, water, pool
  a thing, plural of lily, scenery
  in the Lily Pool

  Shut tight. They are day people.

create the Night Garden
  a room
  in the Grounds
  north to the Vestibule
  west to the Guest Cottage
  east to the Potting Shed

  Everything here is white or grey, and planted to be looked at in the dark. Glasshouse Nine stands north, lit from inside like a lantern. The guest cottage is west, the potting shed east, and the lily pool south.

create the white flowers aka white flower, stocks, tobacco flowers
  a thing, plural, scenery
  in the Night Garden

  White stocks and tobacco flowers, giving their scent to nobody.

create the Guest Cottage
  a room
  in the Grounds

  One room, one lamp, and one suitcase packed so neatly it looks ironed. The window faces Glasshouse Nine across the Night Garden, which is east.

create the suitcase aka lamp, window
  a thing, singular, scenery
  in the Guest Cottage

  From the window there is a clear view of Nine, warm end and cool end both.

create the Potting Shed
  a room
  in the Grounds
  south to the Fern House
  east to the Compost Yard

  Clay pots in towers, a bench, a smell of string. The Night Garden is west, the Fern House south, and the compost yard east.

create the clay pots aka towers, string
  a thing, plural, scenery
  in the Potting Shed

  Sorted by size, by someone patient.

create the Compost Yard
  a room
  in the Grounds
  south to the Arid House

  Three bays of compost steam in the rain. The potting shed is west and the back door of the Arid House is south.

create the compost bays aka compost, bays, bay
  a thing, plural, scenery
  in the Compost Yard

  A summer of cut flowers, on its way to being next summer.

## The public houses.

create the Palm House
  a room
  in the Public Houses
  up to the Palm Gallery
  north to the Fern House
  east to the Arid House

  Iron ribs go up out of the light, and the palms go up after them. An iron stair climbs to the gallery. The Fern House is north, the Arid House east, and the Flower Clock west.

create the iron stair aka stairs, ribs, staircase
  a thing, singular, scenery
  in the Palm House

  Cast iron ivy, painted white every fifth year.

create the Palm Gallery
  a room
  in the Public Houses

  A walkway hung in the crowns of the palms. The whole garden is laid out below the wet glass: the lodge lit, the cottage lit, and Nine glowing at the north end. The stair goes down.

create the lights aka view, crowns, glass
  a thing, plural, scenery
  in the Palm Gallery

  From here a person could watch every door in the garden. Nobody was up here on Sunday. I was asleep at my desk by eleven, and that is the first time I have said so.

create the Fern House
  a room
  in the Public Houses

  Green on green, down to a floor of moss. The Palm House is south and the potting shed north.

create the moss aka ferns, floor
  a thing, singular of mosses, scenery
  in the Fern House

  It is so wet it squeaks.

create the Arid House
  a room
  in the Public Houses

  Sand, stones, and things with spines. It is dry in here, or it is meant to be. The Palm House is west and the compost yard north.

create the desert plants aka cacti, spines, cactus, sand, stones
  a thing, plural, scenery
  in the Arid House

  Several of them are standing in puddles.

## Glasshouse Nine.

create the Vestibule
  a room
  in the Glasshouse Nine
  north to the Warm Aisle through the glass door, audible
  west to the Plant Room through the steel door

  after the player entering while the mister dial is sulphur
    phrase sulphur-warning
  end after

  An airlock of wet glass, one stride long. The glass door to the orchids is north, a grey steel door is west, and the Night Garden is south.

create the glass door
  a door, singular, openable, lockable with the guard keys, starts locked

  A double door with a rubber lip. It sighs when it opens, and the air on the far side changes.

create the steel door
  a door, singular, openable, lockable with the small brass key, starts locked

  Stencilled PLANT ROOM - DR VOSS ONLY.

create the Warm Aisle
  a room
  in the Glasshouse Nine
  north to the Cool Aisle

  on every turn while the mister dial is gentle or the mister dial is full
    play sound mister-roar
  end on

  after the player entering while the mister dial is sulphur
    kill the player sulphur-death
  end after

  Heat, and a long slate bench under the glass. Four plants stand on it: a blue vanda, a moth orchid, a vanilla vine and a queen of the night. The Vestibule is south. North, past a curtain of plastic strips, the house is kept cool.

create the curtain aka strips
  a thing, singular, scenery
  in the Warm Aisle

  It keeps two climates from meeting.

create the Cool Aisle
  a room
  in the Glasshouse Nine

  after the player entering
    first time
      phrase good-evening
    second time
      phrase no-greeting
  end after

  Mountain orchids, small and dark, on tiers of cork. Dr Voss lies where I found her, on the wet tiles, with her coat buttoned. The warm end is south.

create the mountain orchids aka orchids, orchid, tiers, cork
  a thing, plural, scenery
  in the Cool Aisle

  They have faces, almost. None of them is looking at me.

create the Plant Room
  a room
  in the Glasshouse Nine

  A concrete cupboard full of pipes. Everything Glasshouse Nine breathes is decided here, by an hour clock, a vent lever, a mister dial and a green button, with a chart recorder to tell on them all. The Vestibule is east.

create the pipes
  a thing, plural, scenery
  in the Plant Room

  Warm ones, cold ones, and one marked SULPHUR in red.

## The science wing.

create the Science Corridor
  a room
  in the Science Wing
  north to the Laboratory
  south to the Herbarium
  west to the Records Office
  down to the Cloakroom

  Lino, notices, a clock that has stopped. The laboratory is north, the herbarium south, the records office west, and a few steps go down to the cloakroom. The Flower Clock is outside to the east.

create the notices aka notice, stopped clock
  a thing, plural, scenery
  in the Science Corridor

  One is mine. CLOAKROOM BULB REPORTED, it says, and the date is in spring.

create the Laboratory
  a room
  in the Science Wing

  White benches, microscopes under covers, and a rack of glass. The corridor is south.

create the microscopes aka microscope, benches, rack, covers
  a thing, plural, scenery
  in the Laboratory

  Hooded for the night, like hawks.

create the Herbarium
  a room
  in the Science Wing

  Steel cabinets of pressed plants, a hundred and forty years of them, and the smell of mothballs. The corridor is north.

create the cabinets aka cabinet, pressed plants
  a thing, plural, scenery
  in the Herbarium

  Every plant that ever came to Carrow has a sheet in here. A flower pressed is a flower stopped, Dr Voss used to say. It keeps for good whatever it was doing when the boards closed.

create the Records Office
  a room
  in the Science Wing

  A narrow room with one chair and one screen. The corridor is east.

create the Cloakroom
  a room, dark
  in the Science Wing

  A row of brass pegs and a smell of damp wool. The corridor is up the steps.

## The five findings, each kept by the thing it was found on.

define condition sunday-night: the hour clock is ten and the vents is closed and the mister dial is full
define condition violet-only: the ultraviolet lamp is lit and the torch is not lit
define condition overheard: Lionel Carrow is in the Laboratory
define condition case-complete: the pressed sheet is timed and the chart is worthless and the queen of the night is shifted and the terminal is unlocked and the dinner jacket is glowing

## The hour, learned at the Flower Clock and read again in the press.

create the brass plate aka plate, plaque
  a thing, singular, scenery
  in the Flower Clock

  The brass is worn, but it reads:{br}
  EVENING PRIMROSE, six in the evening.{br}
  MOONFLOWER, eight.{br}
  NIGHT PHLOX, nine.{br}
  QUEEN OF THE NIGHT, ten, and for one night only.{br}
  GOAT'S-BEARD, three in the morning.{br}
  DAYLILY, five.{br}
  Under that, smaller: THEY ARE NEVER LATE.

create the flower bed aka bed, flowers, wedges, primrose, moonflower, phlox, daylilies
  a thing, singular, scenery
  in the Flower Clock
  states: night-blooming, small-hours, daybreak

  Each wedge has its flower and its hour.

  phrase detail while the flower bed is night-blooming:
    The primroses, the moonflowers and the phlox are wide open. The goat's-beard is shut, so it is not yet three.
  phrase detail while the flower bed is small-hours:
    The goat's-beard is open, pale as a struck match. It is past three, and the daylilies are still shut.
  phrase detail while the flower bed is daybreak:
    The daylilies are open. It is past five, and six is coming.

create the flower press aka press, boards
  a container, singular of flower presses, openable, starts closed
  in the Cool Aisle

  Two beech boards and a pair of wing nuts. Dr Voss carried it everywhere, and shut a flower into it whenever she wanted to know later what the time had been.

create the pressed sheet aka sheet, last sheet, blotting paper
  a thing, singular
  in the flower press
  states: puzzling, timed
  score read-the-hour worth 20

  on the player examining
    phrase sheet-flowers when not the player has examined the brass plate
    phrase sheet-hour when the player has examined the brass plate
    change the pressed sheet to timed when the player has examined the brass plate
    award read-the-hour when the pressed sheet is timed
  end on

## The controller that runs the climate of Nine.

create the hour clock aka clock
  a thing, singular, scenery, settable
  in the Plant Room
  states, reversible: noon, six, eight, nine, ten, three

  The controller's own clock. It tells the house what hour to breathe for: noon, six, eight, nine, ten or three.

  phrase detail while the hour clock is ten:
    It is set to ten.

  on the player setting
    the pressed sheet must be timed: which-hour
  end on

  on the player setting to noon
    change the hour clock to noon
  end on

  on the player setting to six
    change the hour clock to six
  end on

  on the player setting to eight
    change the hour clock to eight
  end on

  on the player setting to nine
    change the hour clock to nine
  end on

  on the player setting to ten
    change the hour clock to ten
  end on

  on the player setting to three
    change the hour clock to three
  end on

create the vents aka vent, louvres, lever, vent lever
  a thing, plural, scenery, openable, starts open
  in the Plant Room

  A long lever works the roof vents of Nine.

  phrase detail while the vents is open:
    The vents are open, and I can feel the night in the pipework.
  phrase detail while the vents is closed:
    The vents are closed.

create the mister dial aka misters, mister, dial
  a thing, singular, scenery, settable
  in the Plant Room
  states, reversible: idle, gentle, full, sulphur

  A dial with four marks: idle, gentle, full, and sulphur in red. The last is for mildew, and for empty houses.

  on the player setting to idle
    change the mister dial to idle
  end on

  on the player setting to gentle
    change the mister dial to gentle
  end on

  on the player setting to full
    change the mister dial to full
  end on

  on the player setting to sulphur
    change the mister dial to sulphur
  end on

  after the player setting to sulphur
    phrase sulphur-starts
  end after

create the green button aka button
  a thing, singular, scenery, pushable
  in the Plant Room
  score reran-the-night worth 20

  A fat green button. RUN HOUR, it says. It gives Nine one minute of whatever the controls are set to, and trips the outer door to test the seal.

  on the player pushing
    phrase needle-dips when not sunday-night
    phrase needle-holds when sunday-night
    award reran-the-night when sunday-night
  end on

create the chart aka needle, recorder, chart recorder, humidity chart
  a thing, singular, scenery
  in the Plant Room
  states: damning, worthless

  A drum of paper and a needle in a glass case.

  phrase detail while the chart is damning:
    Sunday's line runs dead level from dusk to dawn.
  phrase detail while the chart is worthless:
    Sunday's line runs dead level, and so does the one I have just made with the door wide open.

define machine the retrial
  role button is the green button
  starts waiting

  state waiting
    when pushing the button while sunday-night: proved

  state proved, terminal
    on enter
      change the chart to worthless
    end on
end machine

## The bench. Three of the four plants have never been moved.

define trait potted
  on the player taking, pushing, pulling, turning
    refuse clean-ring
  end on

  phrases en-US
    clean-ring:
      I ease the pot aside. Under it is a clean pale ring in the slate, the width of the pot and years old. I ease it back.
end trait

create the slate bench aka bench, slate
  a supporter, singular, scenery
  in the Warm Aisle

  Four plants stand along it, one to a yard.

create the blue vanda aka vanda
  a thing, singular, scenery, potted, readable with text "BLUE VANDA. Came to Carrow 1978."
  in the Warm Aisle

  Blue, veined, and leaning hard towards the glass, as everything here does. It has a label.

create the moth orchid aka moth
  a thing, singular, scenery, potted, readable with text "MOTH ORCHID. Came to Carrow 2003."
  in the Warm Aisle

  A spray of white moths, all leaning towards the glass. It has a label.

create the vanilla vine aka vanilla, vine
  a thing, singular, scenery, potted, readable with text "VANILLA. Came to Carrow 1990."
  in the Warm Aisle

  A fat green rope of a plant that has reached for the glass and got there. It has a label.

create the queen of the night aka queen, night cactus, spent flower
  a thing, singular of queens of the night, scenery, readable with text "QUEEN OF THE NIGHT. Came to Carrow 1954."
  in the Warm Aisle
  states: planted, shifted
  score found-the-place worth 20

  A sprawl of flat stems and one great flower, spent now and hanging like a wet glove. It opened on Sunday, for its one night. It has a label.

  phrase detail while the queen of the night is planted:
    It leans towards the aisle, with its back to the glass.
  phrase detail while the queen of the night is shifted:
    I have turned it round to face the glass, as it used to.

  on the player taking
    refuse queen-heavy
  end on

  on the player pushing, pulling, turning
    phrase queen-moved when the queen of the night is planted
    phrase queen-again when the queen of the night is shifted
    award found-the-place
    change the queen of the night to shifted
  end on

## The log. Three names, oldest in the garden first.

create the fan palm aka palm, palms, label, post
  a thing, singular, scenery, readable with text "FAN PALM. Came to Carrow 1887."
  in the Palm House

  The tallest thing in the garden, and the oldest. Its label is screwed to a post.

create the staghorn fern aka staghorn, antlers, label
  a thing, singular, scenery, readable with text "STAGHORN FERN. Came to Carrow 1921."
  in the Fern House

  It hangs on the wall like a hunting trophy, antlers and all, with a label wired to one tine.

create the terminal aka screen, computer
  a thing, singular, scenery
  in the Records Office
  states, reversible: locked-out, one-name, two-names, unlocked

  CLIMATE LOG, it says. THREE NAMES, PLEASE.

  phrase detail while the terminal is one-name:
    One name has been taken.
  phrase detail while the terminal is two-names:
    Two names have been taken.
  phrase detail while the terminal is unlocked:
    Sunday's entries are on the screen. 22:04, NINE, OUTER DOOR, KEY: FOUNDER.

define action typing
  grammar
    type the word
  the word is a topic
  score opened-the-log worth 20
  the player must be in the Records Office: no-keyboard
  refuse when the terminal is unlocked: log-already-open
  about "fan palm", "palm":
    change the terminal to one-name
    phrase name-taken
  about "staghorn fern", "staghorn", "fern":
    phrase name-taken when the terminal is one-name
    phrase name-refused when the terminal is not one-name
    change the terminal to locked-out when the terminal is not one-name
    change the terminal to two-names when the terminal is one-name
  about "queen of the night", "queen":
    phrase log-opens when the terminal is two-names
    phrase name-refused when the terminal is not two-names
    award opened-the-log when the terminal is two-names
    change the terminal to locked-out when the terminal is not two-names
    change the terminal to unlocked when the terminal is two-names
  about "blue vanda", "vanda", "moth orchid", "vanilla vine", "vanilla":
    change the terminal to locked-out
    phrase name-refused
  otherwise refuse name-unknown

## The sleeve. Pollen shows only under violet light, in the dark.

create the ultraviolet lamp aka uv lamp, violet lamp
  a thing, singular, light-source, switchable, starts off
  in the Laboratory

  A hand lamp with a purple tube. The tag says POLLEN COUNTS - KEEP ROOM DARK.

create the dinner jacket aka cuff, sleeve
  a thing, singular, wearable
  in the Cloakroom
  states: plain-cloth, glowing
  score saw-the-pollen worth 20

  Black barathea, silk lapels, and L. CARROW on a tape inside the collar.

  on the player examining while violet-only and the player is in the Cloakroom
    change the dinner jacket to glowing
    award saw-the-pollen
    phrase cuff-glows
  end on

create the linen jacket
  a thing, singular, wearable
  in the Cloakroom

  Pale linen, mended at the elbow by somebody who can sew. I. SATO, says the collar.

create the cardigan
  a thing, singular, wearable
  in the Cloakroom

  Green wool, damp to the elbows. It smells of ponds, so it is Bea's.

## Dr Voss.

create the wet coat aka coat, dr voss, ada voss, dr ada voss, voss, body, wound, pocket
  a container, singular, scenery
  in the Cool Aisle

  Dr Ada Voss, in her working coat. There is a wound at the back of her head, and no blood on the tiles under it. The coat is soaked through, as if she had lain out in rain. A dead moth is stuck to her sleeve. It came in from the garden and could not get out again.

create the notebook aka diary
  a thing, singular, readable with text "L. means to pull down Nine in the spring and put up a dining pavilion. I have found the deed of gift. The garden belongs to the town and he has no right to a single pane. I shall tell the trustees on Monday. I have told him so."
  in the wet coat

  A black notebook in small square writing.

create the brass pegs aka pegs, bulb, steps
  a thing, plural, scenery
  in the Cloakroom

  A brass peg each for everyone who works here, and one for Lionel, who does not.

create the guard keys aka key ring, my keys, keys
  a thing, plural

  A ring of keys, and the garden owns every one of them.

create the small brass key
  a thing, singular
  in the wet coat

  A small key, worn bright by a careful thumb.

create Harker
  a person, proper
  playable
  starts in the Gatehouse
  carries the guard keys

  Nell Harker, night guard, eleven years. Tonight I am also the suspect.

## The night. The Flower Clock tells it; a doze in the gatehouse spends it.

define sequence the-night
  at turn 140
    phrase goats-beard-opens when the player is in the Flower Clock and the flower bed is night-blooming
    change the flower bed to small-hours when the flower bed is night-blooming
  at turn 230
    phrase daylilies-open when the player is in the Flower Clock and the flower bed is small-hours
    change the flower bed to daybreak when the flower bed is small-hours
  at turn 300
    lose taken-at-six
end sequence

## Naming the killer.

define action accusing
  grammar
    accuse the suspect
  the suspect must be visible
  otherwise refuse not-a-suspect

define trait blameless
  on the player accusing
    lose wrong-name
  end on
end trait

define trait guilty
  on the player accusing
    win nine-answered when case-complete
    phrase lionel-laughs when not case-complete
  end on
end trait

define phrase lionel-laughs, stopping
  "On what grounds, Harker?" says Lionel, and he laughs, and the worst of it is that he waits politely for an answer. I do not have all of it yet.
or
  "Still short of something, Harker?" says Lionel. I am.
end phrase

define action praising
  grammar
    praise or flatter or compliment or thank the person
  the person must be visible
  otherwise refuse praise-wasted

define action insulting
  grammar
    insult the person
  the person must be visible
  otherwise refuse insult-wasted

define trait proud
  on the player praising
    phrase lionel-preens
    change it to preening
  end on

  on the player insulting
    phrase lionel-offended
    change it to affronted
  end on
end trait

## Dr Sato, cold until he sees the press.

create Dr Imre Sato aka sato, imre, dr sato
  a person, proper, honest, stubborn, blameless
  pronouns he
  in the Guest Cottage
  mood calm
  feels dislikes toward Lionel
  knows the-light-in-nine, witnessed, certain
  states: guarded, thawed

  Tall, grey and exact, in shirtsleeves. He grows orchids better than anyone alive, now.

  on the player showing the flower press
    phrase sato-thaws when Dr Imre Sato is guarded
    phrase sato-again when Dr Imre Sato is thawed
    change Dr Imre Sato to thawed
  end on

  on the player showing the pressed sheet
    phrase sato-thaws when Dr Imre Sato is guarded
    phrase sato-again when Dr Imre Sato is thawed
    change Dr Imre Sato to thawed
  end on

define manner for Dr Imre Sato
  when Dr Imre Sato is guarded:
    beat "He looks at my boots and not at me."
    beat "He squares the edge of a book to the edge of the table."
  when Dr Imre Sato is thawed:
    beat "He turns his chair to face me."
    beat "He almost smiles, and it goes."
end manner

define topics for Dr Imre Sato
  about "the light", "nine", "glasshouse nine", "sunday", "sunday night":
    phrase sato-light when Dr Imre Sato is thawed
    phrase sato-cold when Dr Imre Sato is guarded
  about "dr voss", "voss", "ada", "ada voss":
    phrase sato-on-voss when Dr Imre Sato is thawed
    phrase sato-rival when Dr Imre Sato is guarded
  about "lionel", "lionel carrow", "carrow": phrase sato-on-lionel
end topics

## Bea, who goes round and round with her can.

create Bea Nolan aka bea
  a person, proper, generous, remorseful, blameless, patrol with route [the Fern House, the Palm House, the Arid House, the Palm House] and wait-turns 5 and announces-movement true
  pronouns she
  in the Fern House
  mood anxious
  knows the-misters, witnessed, certain
  states: frightened, soothed

  Small, sixty, in wellingtons, with a watering can she never puts down.

  after the player giving the flask
    change Bea Nolan to soothed
    phrase bea-drinks
  end after

  on every turn while Bea Nolan is here and one chance in 3
    phrase bea-waters
  end on

define phrase bea-waters, cycling
  Bea tips her can over something that is already wet.
or
  Bea feels the soil, finds it sodden, and waters it.
or
  Bea murmurs to a leaf, and waters it.
end phrase

define topics for Bea Nolan
  about "sunday", "sunday night", "misters", "vents", "nine", "glasshouse nine":
    phrase bea-tells when Bea Nolan is soothed
    phrase bea-sorry when Bea Nolan is frightened
  about "dr voss", "voss", "ada", "ada voss":
    phrase bea-on-voss when Bea Nolan is soothed
    phrase bea-sorry when Bea Nolan is frightened
end topics

## Lionel, who believes in his own name.

create Lionel Carrow aka lionel
  a person, proper, very vain, impulsive, guilty, proud
  pronouns he
  in the Founder's Lodge
  mood content
  temperament desire over honor
  honor before Priya
  carries the founder's key
  states, reversible: expansive, preening, affronted

  Silver hair, a good jumper, and one hand always on the furniture, as if it might be taken from him.

  influence founders-weight, passive, room
    makes mood fearful
    phrase lionel-looms on witnessed
  end influence

  on every turn while lodge-lit and one chance in 14
    change the story to lodge-empty
  end on

  when Lionel Carrow moves
    change the story to lodge-lit when Lionel Carrow is in the Founder's Lodge
  end when

  goal lean-on-priya, medium
    active when lodge-empty
    seek Priya
    act lionel-leans
    act lionel-lingers
    act lionel-lingers
    act lionel-straightens
    move to the Founder's Lodge
  end goal

define mood fearful like anxious, but darker

define topics for Lionel Carrow
  about "key", "founder's key":
    phrase lionel-key when Lionel Carrow is preening
    phrase lionel-no-key when Lionel Carrow is expansive
    phrase lionel-silent when Lionel Carrow is affronted
  about "dr voss", "voss", "ada", "ada voss", "sunday", "sunday night":
    phrase lionel-on-voss when Lionel Carrow is not affronted
    phrase lionel-silent when Lionel Carrow is affronted
end topics

create the founder's key aka gilt key
  a thing, singular

  A gilt key on a silk cord, cut to open every lock in the garden.

## Priya, who made a promise and wishes she had not.

create Priya
  a person, proper, honest, loyal, blameless
  pronouns she
  in the Laboratory
  mood anxious
  temperament duty over fear
  never breaks a promise
  knows the-deletion, witnessed, certain
  burdened by the-deletion
  states, reversible: watchful, trusting, stung
  counter pressings

  A student in a borrowed lab coat, sitting very straight in front of nothing.

define exchange did-i-do-it for Priya, assertive
  answer "no", "of course not":
    phrase priya-hushed when overheard
    phrase priya-rhyme when not overheard
    change Priya to trusting when not overheard
  answer "yes", "maybe", "perhaps":
    change Priya to stung
    phrase priya-stung
  on leaving:
    phrase priya-calls-after
    leave
end exchange

define topics for Priya
  about "log", "climate log", "password":
    phrase priya-hushed when overheard
    phrase priya-asks when not overheard and Priya is not trusting
    phrase priya-asks-again when not overheard and Priya is trusting
    then asks did-i-do-it
  about "promise", "lionel", "lionel carrow", "sunday", "sunday night":
    raise Priya's pressings by 1
    phrase priya-hushed when overheard
    phrase priya-promised when not overheard and Priya's pressings is at most 1
    phrase priya-breaks when not overheard and Priya's pressings is more than 1
end topics

define greetings for Priya
  first time: phrase priya-hello
  on return: phrase priya-nods
end greetings

define greetings for Lionel Carrow
  first time: phrase lionel-hello
  on return: phrase lionel-nods
end greetings

define greetings for Dr Imre Sato
  first time: phrase sato-hello
  on return: phrase sato-nods
end greetings

define greetings for Bea Nolan
  first time: phrase bea-hello
  on return: phrase bea-nods
end greetings

define greetings for Tamsin
  first time: phrase tamsin-hello
  on return: phrase tamsin-nods
end greetings

## Tamsin, who only wants to go home.

create Tamsin aka cook
  a person, proper, blameless
  pronouns she
  in the Cafe Kitchen
  carries the flask
  mood calm

  The cook, in her coat already, with her bag on her knee.

define topics for Tamsin
  about "tea", "flask":
    phrase tamsin-gives when Tamsin has the flask
    phrase tamsin-gave when not Tamsin has the flask
    move the flask to the player when Tamsin has the flask
  about "home", "going home": phrase tamsin-home
end topics

create the flask aka tea, thermos
  a thing, singular

  A tartan flask of sweet tea.

  on the player asking_for
    phrase tamsin-gives
    move the flask to the player
  end on

define phrases en-US
  gate-locked:
    I locked it myself, and it stays locked until six.
  good-evening:
    I say good evening to her. I said it on Sunday too, through the glass, at ten past ten, and thought her rude.
  no-greeting:
    This time I do not say anything.
  sheet-flowers:
    The last thing she pressed: a primrose, a moonflower and a sprig of phlox, all wide open, and one petal-tip of queen of the night, just parting. It is pretty. If it means something, it means it to somebody who knows when flowers open.
  sheet-hour:
    A primrose, open: past six. A moonflower, open: past eight. Phlox, open: past nine. And the queen of the night, just parting. The boards closed on Sunday at ten o'clock, and she never opened them again.
  doze-to-three:
    I put my head down on the desk for a minute. When I lift it the rain has changed its mind twice, and it is past three.
  doze-to-five:
    I put my head down again. This is how it happened on Sunday. When I lift it, it is past five.
  which-hour:
    Which hour? I would be guessing, and this machine has had enough guesses from me.
  sulphur-starts:
    Far off in Nine, something begins to hiss, and it is not water.
  sulphur-warning:
    A yellow reek leaks round the glass door and takes me by the throat. That is sulphur. Nobody goes in there and comes out.
  sulphur-death:
    I hold my breath for the first six steps. It is not a house that lets you hold your breath.
  needle-dips:
    Nine breathes for a minute. Then the outer door swings open, and the needle drops like a stone. That is not how Sunday looked.
  needle-holds:
    The vents are shut and the misters roar. The outer door swings wide open on the night, and I watch the needle. It does not move. There is so much water in the air that a door is nothing to it. Anybody could have walked in on Sunday.
  queen-moved:
    I walk the great pot round until it faces the glass. Behind it the edge of the slate is chipped, and the chip is brown with dried blood, and there are grey hairs in it. She was struck here, in the warm. Somebody carried her to the cold, and then hid the place with the queen of the night, in flower, held against his chest.
  queen-heavy:
    It is far too heavy to lift alone and still in its pot. I could turn it where it stands, though, or push it.
  queen-again:
    I have moved it once. I have seen what it was there to hide.
  no-keyboard:
    There is nothing here to type on.
  name-taken:
    The screen thinks about it, and draws a line under the name.
  name-refused:
    NOT IN THAT ORDER, says the screen, and wipes itself clean.
  name-unknown:
    NO SUCH PLANT AT CARROW, says the screen, and waits.
  log-already-open:
    The log is open. I do not want to be the one who closes it.
  log-opens:
    The screen clears. SUNDAY. 22:04. NINE, OUTER DOOR. KEY: FOUNDER. And below it, in red: DELETION OF THIS LINE REQUESTED, NOT DONE.
  goats-beard-opens:
    Beside my knee the goat's-beard uncurls, all at once, like a hand. It is three o'clock.
  daylilies-open:
    The daylilies open along their wedge, one after another. It is five. The police will be here at six.
  taken-at-six:
    At six there is a boat at the gate, and two officers, and they are very tired. They look at the chart. It is a flat line, and I hold the guard's key. They are not rough with me.
  not-a-suspect:
    I have been alone with this too long. That did not kill anybody.
  wrong-name:
    I say the name aloud, and I am believed. That is the terrible part. It takes the inspector two days to find that I was wrong, and by then the one who did it has had the slate bench replaced.
  nine-answered:
    I lay it out for him in order. At ten, by the flowers in her press, she died. The chart could not see a door open, for the misters were on. She was struck at the slate bench, and the queen of the night was carried across to hide the place. The log has the founder's key at four minutes past. And the queen's pollen is on his sleeve to the elbow.{br}
    Lionel looks at his cuff. He has no answer. He goes on having no answer until six, when the boat comes, and the daylilies are open, and they are never late.
  praise-wasted:
    A kind word is received, and changes nothing.
  insult-wasted:
    I have no quarrel there.
  lionel-preens:
    I tell him the garden is lucky to have him. Lionel grows an inch. "Well," he says. "One does what one can."
  lionel-offended:
    I tell him what I think of him. The blood goes up his face like a blind. "I shall not say another word to you," says Lionel.
  lionel-silent:
    Lionel looks over my head. He has nothing to say to me.
  lionel-key:
    "The founder's key," says Lionel, and draws it out on its cord for me to admire. "Opens every door in the garden. Always has. Even hers."
  lionel-no-key:
    "Keys are your department, Harker," says Lionel. "I am only the man whose name is on the gate."
  lionel-on-voss:
    "A great loss," says Lionel. "I was at dinner until nine and in bed by half past. Do write that down."
  lionel-looms:
    Lionel comes one step nearer than he needs to. People stand up straight for Lionel, and dislike themselves for it.
  lionel-leans:
    Lionel bends down to Priya and says something short. She nods without looking up.
  lionel-straightens:
    Lionel shoots his cuffs, says "Good girl," and makes for the door.
  lionel-goes-out:
    Lionel takes an umbrella and goes out, towards the science wing by the sound of it.
  lionel-lingers:
    Lionel looks along the benches as if he were pricing them.
  sato-thaws:
    Dr Sato takes the press in both hands. He reads the flowers as I would read a clock, and he is quiet for some time. "She was working," he says. "At ten at night. Of course she was." When he looks up it is at my face. "Ask me what you like."
  sato-again:
    "I have read it," says Dr Sato, gently enough. "It will not say anything different."
  sato-light:
    "There was a light in Nine," says Dr Sato. "A little after ten, on Sunday. It went from the warm end to the cool end, low down and slowly, as if whoever held it had a load to carry. Then it went back."
  sato-cold:
    "I am a guest here," says Dr Sato. "I do not discuss the house."
  sato-on-voss:
    "She was the better botanist, and I the better grower," says Dr Sato. "I never told her the first part."
  sato-rival:
    "We were rivals," says Dr Sato. "You will have been told so already."
  sato-on-lionel:
    "Mr Carrow believes a garden is a kind of furniture," says Dr Sato.
  bea-drinks:
    Bea holds the flask in both hands and drinks, and the can stands still for once. Her breath comes slower. "You're good," she says. "Ask me. I'll tell you."
  bea-sorry:
    "I'm sorry," says Bea. "I'm so sorry. I can't." The can shakes in her hand.
  bea-tells:
    "They looked so thirsty," says Bea. "On Sunday, after supper, I went in the back way. I shut the vents and I turned the misters right up to full. Nobody's to touch them but Ada. Did I do something dreadful?"
  bea-on-voss:
    "She used to follow me round with a cloth," says Bea, "drying things."
  priya-hushed:
    Priya looks at Lionel, and then at the bench. "I don't know anything about that," she says.
  priya-asks:
    "I have the only password now," says Priya. "Everyone will say so. Do you think I did it?"
  priya-asks-again:
    "I'll tell you again," says Priya. "Only say it again first. Do you think I did it?"
  priya-rhyme:
    "Thank you," says Priya. "The password's three of her plants. Oldest in the garden first, she said, because manners matter. The first is in the Palm House, the second is in the Fern House, and the third she could never stop talking about, because it only opens once. The years are on the labels."
  priya-stung:
    "Then there's nothing to say," says Priya, and there is not.
  priya-calls-after:
    "You didn't answer," says Priya behind me.
  priya-promised:
    "I promised him I wouldn't say," says Priya. "I don't break promises." She does not look proud of it.
  priya-breaks:
    "He asked me to delete a line from the log," says Priya, all at once. "Lionel. On Monday, before anyone had found her. I said I'd do it, and I haven't, and I promised not to tell you."
  priya-hello:
    "It's about the log, isn't it," says Priya.
  priya-nods:
    Priya nods, and waits.
  lionel-hello:
    "Harker," says Lionel. "Still at your post. Good."
  lionel-nods:
    Lionel inclines his head by an inch.
  sato-hello:
    "You are the guard," says Dr Sato. He makes it sound like a finding.
  sato-nods:
    "Yes?" says Dr Sato.
  bea-hello:
    "Oh," says Bea. "Oh, hello, Nell. Mind the wet."
  bea-nods:
    Bea gives me half a wave with the can.
  tamsin-hello:
    "Is it unlocked yet?" says Tamsin. "Then you'll want tea, I suppose. Ask, if you do."
  tamsin-nods:
    "Still locked, then," says Tamsin.
  tamsin-gives:
    "Take the flask," says Tamsin. "It's sweet, for shock. Give it to somebody who's had one."
  tamsin-gave:
    "You've had my flask," says Tamsin. "There's no more where that came from."
  tamsin-home:
    "I've a cat," says Tamsin, "and you've a padlock."
  cuff-glows:
    In the violet light the black cloth vanishes, and the right cuff burns yellow. It is pollen, a whole flower's worth, and it goes up the sleeve to the elbow. Only one thing in this garden throws pollen like that, and it opened for one night, on Sunday, at ten.

before the game starts
  change the player to Harker
end before

override message going-too-dark
  It is pitch dark down here. The bulb has been dead since spring.
end override
