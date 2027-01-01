story
  title: The Ice Road
  id: e059-ice-road-sled
  story-version: 0.1.0
  ifid: 3C7E51A2-9D04-4B6F-8E15-59A0D1C2B7F4
  use hunger, announce all
    grows 1 each turn
    peckish at 45 says feeling-peckish
    weak at 110 says feeling-weak
    failing at 150 says feeling-failing
    fatal at 180
  authors:
    The Sharpee Corpus
  on every turn while the player is in the Long Pan and one chance in 3
    play sound ice-groan
    phrase pan-talks
  end on
  on every turn while sled-light and the sled is in the Stretch 5
    phrase wind-takes-the-sled
    move the sled to the Long Pan
  end on
  on every turn while marrow-strikes
    phrase marrow-robs
    move the oil cask to the Marrow's Camp
    move Marrow to the Marrow's Camp
  end on
  on every turn while the player is in the Harbour Ice and the Ostrey lamp is lit
    win ostrey-lit when the Ostrey lamp is filled
    lose one-hour when the Ostrey lamp is dry
  end on
  description: An ember, a sled, and forty miles of moving ice.
  prologue:
    Nine nights ago the lamp at Ostrey went out. Across the frozen sea you
    could see the place where it had been, the way the tongue finds a lost
    tooth.

    Tonight the council of Hallin has given you a sled, a cask of oil, and
    one live coal in a clay pot. You are the last driver they had to ask.

## The state of the load. The iron anchor is the weight that matters.

define condition sled-heavy: the net anchor is in the sled or the player has the net anchor
define condition sled-light: not sled-heavy
define condition cask-aboard: the oil cask is in the sled or the player has the oil cask
define condition cask-crossing: cask-aboard and the player is in the sled and the long boards is laid

define condition open-pan: the sled is in the Long Pan and the sled is not in the Stretch 3
define condition sled-too-heavy: sled-heavy and the player is in the sled

## Marrow comes for the oil when it passes his camp and nobody has turned him.

define condition marrow-strikes: the player is in the Near Lip and cask-aboard and Marrow is not turned

define condition fire-left-behind: Uluk has the fire pot or the fire pot is in the Ridge Hut

define condition ear-to-the-ice: the player has the sounding staff and the player is in the Stretch 3
define condition idle-ear: the player has the sounding staff and the player is not in the Stretch 3
define condition oil-within-reach: the Ostrey lamp is dry and the oil cask is not in the Marrow's Camp


define sound ice-groan from "audio/ice-groan.wav"
define sound gap-wind from "audio/gap-wind.wav"
  heard: The wind in the gap holds one low note, and holds it.
end sound
define music lamp-theme from "audio/lamp-theme.wav"

## Hallin.

create Hallin
  a region
  admits: the sled

create the Lamp House
  a room
  south to Quay Street

  The great lamp of Hallin burns in its cage, and has burned since before
  anybody's grandmother. The walls are black with it. Quay Street is south,
  down the worn step.

create the Hallin lamp aka great lamp, cage
  a thing, singular, scenery
  in the Lamp House

  A flame as tall as a child, behind iron bars.

create Quay Street
  a room
  in the Hallin
  west to the Kennels
  east to the Sledge Shed
  south to the Slipway

  Snow is packed hard between the shuttered houses. The kennels are west,
  by the noise. The sledge shed stands open to the east. South, the street
  tips down to the slipway, and the Lamp House is north.

create the shuttered houses aka shutters
  a thing, plural of shuttered house, scenery
  in the Quay Street

  Everyone who is awake is behind them, looking out through the cracks.

create the Kennels
  a room

  Straw, steam, and thirty dogs lying nose to tail. Harness hangs on one
  wall in loops. The street is back to the east.

create the harness aka loops
  a thing, singular, scenery
  in the Kennels

  Good walrus hide, mended often. It is the keeper's business and nobody
  else's.

create the bone goggles aka goggles
  a thing, plural of goggle, wearable
  in the Kennels

  Two curved pieces of bone with a slit in each, on a hide thong. They cut
  the glare of snow to a thread.

create the dogs' keeper aka keeper, man
  a person, scenery
  pronouns he
  in the Kennels
  mood calm

  A small man with straw in his hair, crouched among the dogs. He has not
  looked at you. He is telling the nearest dog about it.

  phrase present:
    The dogs' keeper is crouched in the straw, talking to one of them.

define manner for the dogs' keeper
  when the dogs' keeper is calm:
    beat "He picks a burr out of the dog's ruff and does not look round."
    beat "The dog thumps her tail, once, as if that settled it."
end manner

define greetings for the dogs' keeper
  first time: phrase keeper-hello
  on return: phrase keeper-again
end greetings

define conversation the-old-ice for the dogs' keeper
  about "the ice", "the road", "the pan", "ostrey"
  beat:
    phrase keeper-one
  beat:
    phrase keeper-two
  conclusion:
    phrase keeper-three
end conversation

define topics for the dogs' keeper
  about "the dogs", "the team", "the sled", "the harness", "tallow": phrase keeper-on-team
end topics

define trait sled-dog
  on the player touching
    phrase dog-patted
  end on
end trait

create Brindle
  a thing, singular, proper, sled-dog
  in the Kennels

  The biggest of them, striped like firewood.

  phrase dog-patted:
    Brindle leans on you until you have to move your feet.

create Smoke
  a thing, singular, proper, sled-dog
  in the Kennels

  Grey, thin, and quick.

  phrase dog-patted:
    Smoke lets you touch the top of her head once, and then is somewhere else.

create Tallow aka lead dog, dog
  a person, proper, sled-dog
  pronouns she
  in the Kennels
  mood calm

  The lead dog: cream-coloured, one ear torn, sitting apart from the rest
  with her eyes on you.

  phrase dog-patted:
    Tallow allows it, and goes on looking at you as if you had something to say.

create the Sledge Shed
  a room
  in the Hallin

  A long shed with its seaward end open to the weather. Whale-oil smoke has
  browned the beams. The street is west.

  phrase detail while the sled is resting:
    Your sled lies along the middle of the floor with nothing in front of it.

  on the player going
    refuse when the player is in the sled and the sled is resting: no-dogs
  end on

create the sled aka sledge
  a vehicle, singular, scenery, unlisted
  in the Sledge Shed
  movement: streets
  carries: on
  drive: player
  commands: compass
  states: resting, harnessed

  Birch runners shod with bone, twelve feet long, lashed and not nailed so
  that it can bend.

  phrase present while the long boards is in the sled:
    Marrow's two long boards are lashed along the side of the sled.

  phrase detail while the oil cask is in the sled:
    The oil cask is roped down amidships.

  phrase detail while the net anchor is in the sled:
    The iron anchor sits over the back runners.

  phrase detail while the long boards is in the sled:
    Marrow's boards are lashed along the side.



  phrase detail while the sled is not resting:
    Eight dogs stand in the traces, with Tallow at the head.

  on the player exiting
    refuse when open-pan: stay-on
  end on

create the oil cask aka cask, oil, barrel
  a thing, singular, pourable
  in the Sledge Shed

  Seal oil, enough to keep a lamp until spring. It takes both arms.

  phrase present while the oil cask is in the sled:
    The oil cask is roped down amidships.

create the net anchor aka anchor, iron
  a thing, singular
  in the Sledge Shed

  A four-clawed lump of iron for holding nets to the sea floor. It is heavier
  than you are, and you can just about lift it as far as the sled.

  on every turn while the player has the net anchor and the player has the oil cask
    move the net anchor here
    phrase iron-or-oil
  end on

  phrase present while the net anchor is in the sled:
    The iron anchor sits over the back runners and presses them into the snow.

create the dried fish aka fish
  a thing, singular of dried fishes, edible with nutrition 70
  in the Sledge Shed

  Split cod, hard as a shingle.

create Sessa aka lead driver
  a person, proper
  pronouns she
  in the Sledge Shed
  mood calm
  feels likes the driver
  knows the-pan, witnessed, certain
  states: proud, ashamed, trusting
  carries the sounding staff

  She taught you to drive. She stands with one hand on the wall. When she
  reaches for a strap she reaches a little to the left of it.

  goal walk-to-the-ice, medium
    active when Sessa is ashamed
    move to Shore Ice
  end goal

  goal go-home, high
    active when Sessa is trusting
    move to the Quay Street
  end goal

  on the player giving the bone goggles
    refuse when Sessa is proud: sessa-pretends
  end on

  after the player giving the bone goggles
    change Sessa to trusting
    make Sessa wear the bone goggles
    phrase sessa-gives-staff
    move the sounding staff to the player
  end after

define greetings for Sessa
  first time: phrase sessa-hello
  on return: phrase sessa-waits
end greetings

define topics for Sessa
  about "her eyes", "being blind", "blindness", "the glare", "her sight":
    phrase sessa-ashamed when Sessa is proud
    phrase sessa-admits when Sessa is not proud
    change Sessa to ashamed when Sessa is proud
  about "the pan", "the long pan", "the ice", "the road", "driving", "the sled", "the wind": phrase sessa-on-the-pan
  about "the flags": phrase sessa-on-flags
  about "the staff", "the sounding staff", "listening": phrase sessa-on-staff
  about "ostrey": phrase sessa-on-ostrey
end topics

create the sounding staff aka staff
  a thing, singular of sounding staffs

  Seven feet of ash with a horn tip.

define greetings for Tallow
  first time: phrase tallow-listens
end greetings

define topics for Tallow
  about "the sled", "pulling", "the ice", "ostrey", "work", "the road", "running":
    change the sled to harnessed when the sled is resting
    move Tallow offstage
    move the team to the sled
    phrase tallow-asked
end topics

create the team aka dogs, eight dogs, tallow, lead dog
  a thing, plural of dog, sled-dog

  Eight dogs, breathing all at once. Tallow is in front, with one torn ear up.

  on the player taking
    refuse dogs-stay-hitched
  end on

  phrase present while the team is in the sled:
    The dogs stand steaming in the traces of your sled.

  phrase dog-patted:
    You go down the line and put a hand on every head. Tallow you leave until last, because she expects it.

create the Slipway
  a room
  in the Hallin
  south to Shore Ice
  south is blocked while Uluk is not in the sled: no-fire-aboard

  Planks, then ribs of ice, then no land at all. The town is behind you to
  the north. The frozen sea begins to the south.

create Shore Ice
  a room
  admits: the sled
  south to the Stretch 1
  south is blocked while the player is not in the sled: too-far-on-foot

  Grey ice, heaped where the tide has worked it. A line of flags starts here
  and goes south across the Long Pan until the eye gives out.

create the flags aka flag, line
  a thing, plural, scenery
  in the Shore Ice and the Stretch 1 and the Stretch 2 and the Stretch 3 and the Stretch 4 and the Stretch 5 and the Stretch 6

  Red rag on birch poles, one every hundred paces.

## The Long Pan: one thing, six stretches.

create the Long Pan
  a region
  admits: the sled
  landing the Stretch 1
  states: unsounded, understood

  rooms Stretch 1 to 2

    {pan-ice}

  rooms Stretch 4 to 6

    {pan-ice}

  exits
    the Stretch 1: south to the Stretch 2
    the Stretch 2: south to the Stretch 3
    the Stretch 3: east to the Stretch 4
    the Stretch 4: south to the Stretch 5
    the Stretch 5: south to the Stretch 6
    the Stretch 6: south to the Ridge Foot

create the Stretch 3
  a room
  in the Long Pan
  south is deadly: through-the-ice
  south is blocked while the player is in the sled: dogs-sit-down
  east is blocked while the Long Pan is unsounded: dogs-hold-to-the-flags

  {pan-ice}

  on the player going
    refuse when the player is not in the sled: dogs-would-go
  end on

create the white ice aka ice
  a thing, singular, scenery
  in the Long Pan

  You cannot tell thick from thin by looking. Sessa used to say so every
  morning, before she had her breakfast.

create the Ridge Foot
  a room
  admits: the sled
  up to the Ridge Top
  up is blocked while sled-too-heavy: too-heavy-to-climb

  Here two floes have met and neither would give way. The ice is thrown up in
  a wall of blocks, and a sled road goes up it, steep as a roof. The pan is
  back to the north.

create the Ridge Top
  a room
  admits: the sled
  east to the Ridge Hut
  south to the Glass, one-way
  south is blocked while fire-left-behind: fire-is-in-the-hut

  The wind has the whole sky up here. A hut of sod and driftwood squats to the
  east. South, the far side of the ridge is one long slope, polished by the
  wind until it shines, and at the bottom of it the ice is as flat as water.
  Down there you could go. Back is another matter.

  first time
    You come over the top and the dogs stop of themselves. To the south the
    sea of ice goes on, and at the very edge of it is a black notch that was
    once a town with a light in it. A hut squats to the east. In front of the
    runners the ridge falls away south in one long polished slope.

create the slope aka polished slope
  a thing, singular, scenery
  in the Ridge Top and the Glass

  Forty yards of ice at the pitch of a church roof, with not a scratch on it.

  on the player climbing
    refuse when the player is in the Ridge Top: slope-goes-down
    refuse no-way-back
  end on

create the Ridge Hut
  a room

  One room, one bench, and a hearth that nobody has lit. Drivers leave things
  here for other drivers. The door is west.

create the bench
  a supporter, singular, scenery
  in the Ridge Hut

  A split log.

create the tally stick aka tally, stick
  a thing, singular
  on the bench

  A stave of red larch, of the sort they carve in Ostrey. There is a cut for
  every day of the dark: six of them, and the last still has a white edge.
  Somebody left Ostrey alive three days ago and got this far.

create the parcel of seal fat aka fat, seal fat, parcel
  a thing, singular of parcels of seal fat, edible with nutrition 70
  on the bench

  A grey lump in a twist of gut. It tastes of lamp.

create the peat brick aka peat
  a thing, singular
  on the bench

  Dry as biscuit. It would burn slowly and for a long time.

  on the player inserting the fire pot
    refuse when the fire pot is bright: pot-needs-nothing
  end on

  after the player inserting the fire pot
    change the fire pot to bright
    remove the peat brick
    phrase ember-fed
  end after

create the Glass
  a room
  admits: the sled
  south to the Near Lip
  east to the Marrow's Camp
  up is blocked: no-way-back

  first time
    The sled goes over the edge and there is no more driving to be done. The
    dogs run for their lives in front of it, down forty yards of polished ice,
    and then it is level and you are sliding slower and slower across a floor
    of black glass. Behind you the slope shines like a door that has shut. A
    trader's tent stands to the east, and the road goes south.

  The ice here is black and clear and there is no snow on it at all. You can
  see bubbles standing in it like coins. A trader's tent is pitched to the
  east. The road goes south. Behind you is the slope.



create the Marrow's Camp
  a room

  A hide tent, a stove, and bales tied for a journey. It is warm. The Glass is
  back to the west.

  phrase detail while Marrow is not turned:
    Two long boards lean by the door flap.

  after the player entering while Marrow is not turned
    phrase marrow-says-it
  end after

create Marrow aka trader
  a person, proper
  pronouns he
  in the Marrow's Camp
  mood calm
  knows the-autumn-oil, witnessed, certain
  burdened by the-autumn-oil
  states, reversible: grasping, hardened, turned

  A big man in a good coat, with his hands held out to the stove. Now and
  then he looks south and then looks at something else.

  influence despair, passive, room
    makes mood sad
    phrase marrow-despair on witnessed
  end influence

  on the player showing the tally stick
    refuse when Marrow is hardened: marrow-will-not-look
    change Marrow to turned
    move the long boards to the sled
    phrase marrow-turns
    phrase marrow-returns when the oil cask is in the Marrow's Camp
  end on

define greetings for Marrow
  first time: phrase marrow-hello
  on return: phrase marrow-nods
end greetings

define topics for Marrow
  about "the money", "the autumn", "his promise", "stealing", "his shame":
    phrase marrow-breaks when Marrow is breaking
    phrase marrow-hardens when Marrow is not breaking
    change Marrow to hardened when Marrow is grasping
  about "ostrey", "the town":
    phrase marrow-says-dead when Marrow is not turned
    phrase marrow-says-alive when Marrow is turned
  about "his trade", "his skill", "respect", "the ice", "his boards", "the boards":
    phrase marrow-softens when Marrow is hardened
    phrase marrow-on-boards when Marrow is not hardened
    change Marrow to grasping when Marrow is hardened
end topics

create Pell aka boy
  a person, proper
  pronouns he
  in the Marrow's Camp
  mood calm

  Marrow's boy, twelve or so, sorting nails by size. He had a sister in
  Ostrey.

define topics for Pell
  about "ostrey", "his sister", "marrow": phrase pell-on-ostrey
end topics

create the long boards aka boards, planks
  a thing, plural of long board, scenery, spanning
  in the Marrow's Camp
  states: stacked, laid

  Two spruce boards, sixteen feet each. Marrow uses them for just what you
  would use them for.

  phrase present while the long boards is laid:
    Two long boards lie side by side across the crack.

  on the player taking
    refuse when Marrow is not turned: boards-are-marrows
    refuse when the long boards is laid: boards-are-down
  end on

define trait spanning
  on the player bridging
    refuse when the player is not in the Near Lip: nothing-to-bridge
    refuse when it is laid: boards-are-down
    change it to laid
    move it to the Near Lip
    phrase boards-go-down
  end on
end trait

extend action entering
  grammar
    sit on the portal
    ride the portal

define action bridging
  grammar
    lay the target
    lay the target across [the] crack
    lay the target over [the] crack
    put the target across [the] crack
    bridge [the] crack with the target
  the target must be reachable
  otherwise refuse not-a-bridge

create the Near Lip
  a room
  admits: the sled
  south to the Far Lip
  south is blocked while the long boards is stacked: crack-too-wide
  south is blocked while cask-crossing: edge-drops
  west to the Tilting Floe

  The ice stops. A crack runs across the road from one end of the world to the
  other, ten feet wide, smoking with cold. The far lip is south. To the west a
  loose cake of ice lies in the gap, so close to both sides that it looks like
  a step. The Glass is north.

create the crack
  a thing, singular, scenery
  in the Near Lip and the Far Lip

  Green at the top, black further down, and a slop of water at the bottom.

create the Tilting Floe
  a room
  deadly: floe-turns

  It was not a step. The cake of ice has already begun to go over, quite
  slowly, and there is nothing on it to hold. The near lip is an arm's length
  behind you and getting higher.

create the Far Lip
  a room
  admits: the sled
  south to the Blue Hollow

  The south side of the crack. The ice here is older and blue and does not
  move underfoot. A berg has run aground ahead, and the road goes into it by a
  cleft to the south.

create the Blue Hollow
  a room, dark
  admits: the sled
  south to the Wind Gap
  south is blocked while not the player has seen the Blue Hollow: dogs-fear-the-dark

  The coal shows you a passage through the inside of the berg, blue as a vein,
  with the roof lost overhead. The way runs north and south. From the south
  comes a noise like a river.

create the Wind Gap
  a room
  admits: the sled
  south to the Harbour Ice

  The passage opens between two walls of ice, and the wind comes through it
  like water through a pipe. It takes the breath out of your mouth. The Hollow
  is north. South, the ice widens towards houses.

  on every turn while the player is in the Wind Gap
    play sound gap-wind
  end on

create Ostrey
  a region
  admits: the sled

create the Harbour Ice
  a room
  in the Ostrey
  south to the Ostrey Square

  {harbour-dark}{harbour-lit} The town climbs up from the ice to the south, and
  the Wind Gap is north.

create the Ostrey Square
  a room
  in the Ostrey
  down to the Net Cellar
  west to the Dark Lamp House

  Doors stand shut with snow against them. But somebody has trodden a path,
  and more than once: it goes from a hatch in the ground, where steps lead
  down, to a well and back. The lamp house is west. The harbour is north.

  phrase detail while the Ostrey lamp is lit:
    Light lies across the whole square. The hatch is open and people are coming up out of it in blankets, not speaking, with their faces turned to it.

create the Net Cellar
  a room, dark

  A cellar hung with nets. Thirty people are sitting in it under everything
  they own, close together, like the dogs in the kennels at Hallin. The steps
  go up.

create Ansa aka lamp keeper
  a person, proper
  pronouns she
  in the Net Cellar
  mood calm
  carries the wick
  states: doubting, convinced

  The keeper of Ostrey's lamp, very old and very upright. She keeps one hand
  flat on the front of her coat.

  on the player showing the fire pot
    refuse when the fire pot is not open: ansa-doubts
  end on

  after the player showing the fire pot
    change Ansa to convinced
    phrase ansa-believes
    move the wick to the player
  end after

define greetings for Ansa
  first time: phrase ansa-speaks
  on return: phrase ansa-waits
end greetings

define topics for Ansa
  about "the lamp", "the wick", "ostrey", "the dark", "the fire": phrase ansa-speaks
end topics

create the wick
  a thing, singular

  A plait of cotton as thick as your thumb, warm from her body.

create the Dark Lamp House
  a room, dark

  The same walls as at Hallin, and the same iron cage. It is as cold as the
  inside of a bell. The square is east.

create the Ostrey lamp aka lamp, great lamp, bowl, clip
  a container, singular, scenery, light-source, starts unlit
  in the Dark Lamp House
  states: dry, filled

  A bronze bowl you could bathe a child in, with a clip at the centre for the
  wick.

  on the player lighting
    the wick must be in the Ostrey lamp: lamp-needs-wick
    the player must have the fire pot: lamp-needs-fire
    the fire pot must be open: lamp-needs-fire
    refuse when oil-within-reach: lamp-needs-oil
  end on

  after the player lighting
    play music lamp-theme when client has music
    phrase lamp-catches when the Ostrey lamp is filled
    phrase lamp-catches-dry when the Ostrey lamp is dry
  end after

define trait pourable
  on the player pouring
    refuse when the player is not in the Dark Lamp House: nowhere-to-pour
    change the Ostrey lamp to filled
    remove it
    phrase oil-goes-in
  end on
end trait

define action pouring
  grammar
    pour the target
    pour the target into the vessel
    pour the target in the vessel
    fill the vessel with the target
  the target must be held
  otherwise refuse cannot-pour

create Uluk aka fire carrier
  a person, proper, open-inventory
  pronouns he
  in the Lamp House
  mood anxious
  carries the fire pot
  states: travelling, unburdened

  A tall young man with a long serious face. The skin of his left hand is
  shiny and puckered.

  phrase detail while Uluk has the fire pot:
    He is holding a clay pot away from his body, as you would hold something that might bite.

  phrase present while Uluk is in the sled:
    Uluk sits up behind with the pot held out over the snow.



  on every turn while Uluk is in the sled and the fire pot is open and one chance in 3
    select cycling
      phrase uluk-frightened
        "It moved," says Uluk behind you. "The coal. It moved."
    or
      phrase uluk-frightened-again
        "Could somebody shut the lid?" says Uluk. "I can't do it. I'd have to put my hand there."
    end select
  end on

  goal ride-with-the-fire, high
    active when the sled is harnessed
    seek the sled
    get on the sled
  end goal

  goal stop-at-the-hut, critical
    active when the sled is in the Ridge Top
    get off the sled
    act uluk-goes-in
    go east
  end goal

define topics for Uluk
  about "the fire", "the pot", "fear", "his hand", "his hands", "burning", "being afraid":
    phrase uluk-grips when the fire pot is open and Uluk is not unburdened
    phrase uluk-burned when the fire pot is not open and Uluk is travelling and Uluk is not in the Ridge Hut
    phrase uluk-lets-go when the fire pot is not open and Uluk is travelling and Uluk is in the Ridge Hut
    phrase uluk-after when Uluk is unburdened
    move the fire pot to the player when the fire pot is not open and Uluk is travelling and Uluk is in the Ridge Hut
    change Uluk to unburdened when the fire pot is not open and Uluk is in the Ridge Hut
end topics

define greetings for Uluk
  first time: phrase uluk-hello
  on return: phrase uluk-nods
end greetings

define initiative for Uluk
  on silence, when the fire pot is open:
    phrase uluk-mutters
end initiative

create the live coal aka coal, ember
  a thing, singular, scenery
  in the fire pot

  It ticks as it burns.

  phrase detail while the fire pot is bright:
    It is no bigger than a walnut, and it is the only orange thing for forty miles.

  phrase detail while the fire pot is low:
    It has sunk to a dull red thread.

  on the player taking, touching, showing
    refuse coal-stays
  end on

create the fire pot aka pot, clay pot
  a container, singular, openable, starts open, light-source, starts lit
  holds 2
  states, reversible: bright, low, dead

  A lidded clay pot, wrapped in hide.

  phrase detail while the fire pot is open:
    Inside, on a bed of ash, the coal is looking out.

  phrase detail while the fire pot is not open:
    It is warm through the hide.

  on the player taking
    refuse when Uluk has the fire pot: uluk-holds-on
  end on

  after the player opening
    change the fire pot to lit
  end after

  after the player closing
    change the fire pot to unlit
    phrase pot-shuts
  end after

  on the player lighting while the player is not in the Dark Lamp House
    refuse coal-is-coal
  end on

  on the player extinguishing
    refuse coal-is-coal
  end on

  on every turn while the fire pot is open and the fire pot is in the Wind Gap
    select on the fire pot's state
      when bright
        change the fire pot to low
        phrase wind-eats-the-ember
      when low
        change the fire pot to dead
        lose fire-lost
    end select
  end on

create the worn step aka step
  a thing, singular, scenery
  in the Lamp House

  Hollowed by three hundred years of the same boots.

create the black walls aka walls, soot
  a thing, plural of black wall, scenery
  in the Lamp House

  Lamp-black, as thick as a coat. Children are told not to write their names in it, and have.

create the packed snow aka snow, street
  a thing, singular of packed snows, scenery
  in the Quay Street

  Polished by runners. You can see your own sled's track from last week.

create the straw aka steam
  a thing, singular, scenery
  in the Kennels

  Deep, warm, and moving slightly.

create the kennel dogs aka dogs, thirty dogs, team
  a thing, plural of kennel dog, scenery, sled-dog
  in the Kennels

  They open one eye each, and shut it.

create the beams aka beam, rafters, smoke
  a thing, plural of beam, scenery
  in the Sledge Shed

  Ship's timbers, from some ship.

create the strap aka peg
  a thing, singular, scenery
  in the Sledge Shed

  A harness strap on a peg. It has been mended already.

create the slipway planks aka planks, ribs
  a thing, plural of slipway plank, scenery
  in the Slipway

  Greased with seal fat under the snow.

create the frozen sea aka sea, ice
  a thing, singular, scenery
  in the Slipway

  It goes to the edge of the sky, and it makes small noises.

create the grey ice aka ice, tide
  a thing, singular of grey ices, scenery
  in the Shore Ice

  Rotten with salt at the edge and sound further out.

create the wall of blocks aka wall, blocks, ice, sled road
  a thing, singular of walls of blocks, scenery
  in the Ridge Foot

  Blocks as big as carts, blue on the broken sides.

create the sod hut aka hut
  a thing, singular, scenery
  in the Ridge Top

  It has a door in it, and no window, and it is still standing.

create the black notch aka notch, ostrey, sky
  a thing, singular of black notches, scenery
  in the Ridge Top

  You look at the place where the light should be until your eyes invent one.

create the hearth
  a thing, singular, scenery
  in the Ridge Hut

  Swept clean. Somebody burned the last of the wood and left the peat.

create the black glass aka ice, bubbles, glass
  a thing, singular of black glasses, scenery
  in the Glass

  Under the ice it goes down and down, and it is night there too.

create the tent aka trader's tent
  a thing, singular, scenery
  in the Glass

  Hides over whale rib. A thread of smoke goes up from it.

create the stove
  a thing, singular, scenery
  in the Marrow's Camp

  An iron belly on three legs, with a pan of something on top.

create the bales aka bale, nails, hides
  a thing, plural of bale, scenery
  in the Marrow's Camp

  Hides, nails and needles, roped so that they could be on a sled in ten minutes.

create the cake of ice aka cake, floe, step
  a thing, singular of cakes of ice, scenery
  in the Near Lip

  Flat, white, and the size of a room. It turns a little as you look at it.

create the berg aka cleft
  a thing, singular, scenery
  in the Far Lip

  It is aground, and leaning, and the wind has carved a doorway into it.

create the frozen boats aka boats, moorings
  a thing, plural of frozen boat, scenery
  in the Harbour Ice

  The names on them have been painted fresh, last summer, by people who meant to use them.

create the houses aka doors, roofs, town
  a thing, plural of house, scenery
  in the Harbour Ice

  Shut, and dark, and drifted to the sills.

create the trodden path aka path
  a thing, singular, scenery
  in the Ostrey Square

  Small boots and large ones, going out and coming back.

create the hatch aka steps, well
  a thing, singular of hatches, scenery
  in the Ostrey Square

  A net-store hatch, with rags stuffed round the edge to keep the warmth in.

create the townspeople aka people, thirty people, faces
  a thing, plural of townsperson, scenery
  in the Net Cellar

  They look back at you. One of the children has your sort of nose.

create the nets aka net
  a thing, plural of net, scenery
  in the Net Cellar

  Herring nets, hung double, to keep the cold off.

create the iron cage aka walls, cage
  a thing, singular, scenery
  in the Dark Lamp House

  Frost has furred every bar of it.

create the driver
  a person
  playable
  starts in the Lamp House

  Furs, frost, and hands that know the reins.

  on listening while the player is in the Long Pan
    phrase ice-tells when ear-to-the-ice
    phrase ice-is-thick when idle-ear
    phrase only-wind when not the player has the sounding staff
    change the Long Pan to understood when ear-to-the-ice
  end on

  on taking, opening, closing
    refuse when the player has the oil cask: arms-full
  end on

override message going-too-dark
  It is black in here. You can hear your own breath and nothing else.
end override

override message going-no-exit-that-way
  There is no road that way.
end override

define phrase pan-talks, cycling
  Somewhere under the runners the ice groans, long and low, like a door in a
  dream.
or
  A crack goes by underneath you from left to right, faster than anything
  alive, and is gone.
or
  The ice ticks, like a cooling stove.
or
  Far off to the east something the size of a hill shifts its weight.
end phrase

define phrase harbour-dark while the Ostrey lamp is not lit
  Boats are frozen in at their moorings with snow to the gunwales. There is no
  smoke and no light.
end phrase

define phrase harbour-lit while the Ostrey lamp is lit
  The boats have shadows now. Yellow light comes down from the lamp house
  window, over the roofs and the snow and the ice, as far as the mouth of the
  Wind Gap.
end phrase

define phrase pan-ice
  White ice, flat as a table, and the wind going over it from right to left.
  The flags go by one at a time. Nothing here is different from what was here
  before.
end phrase

define phrases en-US
  dogs-hold-to-the-flags:
    You lean the sled east. Tallow looks back at you, then at the flags, and does not turn.
  feeling-peckish:
    You have not eaten since Hallin, and your stomach says so.
  feeling-weak:
    Your legs shake on the runners. You should eat, and soon.
  feeling-failing:
    You keep closing your eyes. It would be easy to lie down on the snow. Eat something.
  tallow-asked:
    You crouch and ask her, properly, whether she will run to Ostrey. Tallow
    puts her nose in your glove.

    "She asks you to your face," the keeper says to the dog. "Well. That's
    manners." He is already up and lifting down the harness. In a few minutes
    there are eight dogs in the traces of your sled, and Tallow is at the
    head of them.
  no-dogs:
    You sit on a sled with no dogs, and the sled sits on the ground.
  stay-on:
    The dogs will not stand on the pan. If you stepped off, you would watch them go.
  too-far-on-foot:
    Forty miles, on foot, in the dark of the year. You need the sled.
  through-the-ice:
    The flags go on ahead, bright and straight, and the ice under them is
    new. It does not crack. It bends, like cloth, and then you are in black
    water with the light going up away from you.
  wind-takes-the-sled:
    The wind gets under the light sled and it stops being a sled. It skates.
    Flags go past the wrong way, first singly and then in a blur, with the
    dogs running to keep out from under it, and you hold on. When it stops you
    are back at the top of the pan, with the whole of it still to do.
  dogs-sit-down:
    The flags run on south, straight and bright. Tallow sits down in the
    traces, and the others sit down behind her. If you want to follow the
    flags you will have to get off and walk.
  dogs-would-go:
    If you walked away from the sled the dogs would be gone before you had
    counted ten.
  ice-tells:
    You set the horn tip on the ice and your ear to the wood. South, under
    the flags, the ice sings: a high thin note, like a finger on a glass.
    There is not much of it, and there is water under it. East it only
    mutters, dull and deep. East is thick.

    Tallow has her head on one side. She heard it too.
  ice-is-thick:
    You set the staff to the ice and listen. It mutters, dull and deep. It
    would carry a church.
  only-wind:
    You bend down and listen. All you can hear is the wind in your own hood.
  too-heavy-to-climb:
    The dogs dig in, the runners bite, and the sled goes up its own length
    and comes back down. With that iron aboard you are not going up a roof.
  fire-is-in-the-hut:
    There is no coming back up that slope, and the fire is still in the hut.
  no-way-back:
    You get as high as your own height and slide back down on your face. It
    is a road in one direction. There is no way back up.
  slope-goes-down:
    You are at the top of it. The only way is south, and down, and once.
  pot-needs-nothing:
    The coal is bright. Keep the peat for when it is not.
  ember-fed:
    You crumble the peat in round the coal and breathe on it. It smokes, and
    thinks, and then it is bright again.
  marrow-despair:
    Pell looks at Marrow's face before he looks at yours. In this tent you
    find out how things are by watching Marrow.
  marrow-says-it:
    "Dead," says Marrow to the stove. "Dead as nails, the lot of them." Pell
    puts down the nail he is holding.
  marrow-breaks:
    Marrow puts his face in his hands.
  marrow-hardens:
    "You took their money and you turned round," you say.

    Marrow's face shuts like a door. "I'll not be called a thief in my own
    tent," he says, "by somebody with a cask of good oil and nobody to sell
    it to."
  marrow-says-dead:
    "Ostrey? Dead," says Marrow. "No light, no smoke. You would be pouring
    oil on a grave. I'd give it a better home." He looks at your sled for
    some time.
  marrow-says-alive:
    "Go on, then," says Marrow. "They have been waiting since the autumn."
  marrow-softens:
    You say what is true, that nobody else has kept a camp on this ice for
    twenty winters, and that drivers are alive because of it.

    "Well," says Marrow. He moves over to make room at the stove. "Well. Say
    what you came to say."
  marrow-on-boards:
    "Two good boards," says Marrow. "There's a crack south of here. One man
    can cross it on his luck. A sled needs boards, and it needs to be light."
  marrow-will-not-look:
    Marrow does not turn his head. "I've heard what you think of me," he says.
    "Show it to somebody you respect."
  marrow-turns:
    Marrow takes the stave and runs his thumb along it. He counts the cuts,
    and then he counts them again. He stops at the last one, the white one.

    "I was paid to bring them oil," he says. "In the autumn. I got as far as
    the crack." Nobody says anything. Then he goes out, and you hear wood
    being dragged over ice. He has put his two long boards on your sled.
  marrow-returns:
    From outside he says, "The cask is by the door. It was never mine."
  marrow-robs:
    There are feet on the ice behind you. Marrow does not hurry. He lifts the
    cask as if it were his. "They're dead," he says, "and I am not," and he
    carries your oil back north to his tent.
  pell-on-ostrey:
    "She'd have lit something," Pell says, very low. "If she was alive she'd
    have lit something. Wouldn't she? Unless they had nothing to light."
  boards-are-marrows:
    "Those stay," says Marrow, without raising his voice.
  boards-are-down:
    They are across the crack, where they are wanted.
  nothing-to-bridge:
    There is nothing here to bridge.
  not-a-bridge:
    That would not reach.
  boards-go-down:
    You run the boards out side by side and stamp the ends into the snow. Now
    the weight will lie along sixteen feet of spruce and not on one edge of
    ice.
  crack-too-wide:
    Ten feet. The dogs could jump it. You could not, and the sled would not
    try.
  edge-drops:
    The dogs are over and the runners are on the boards when the edge drops a
    hand's breadth, all at once, with a sound like a cough. Tallow throws the
    team back. It is the cask. Boards or no boards, the sled is too heavy with
    the oil aboard. The oil will have to go over by itself.
  floe-turns:
    You move, and it is enough. The floe goes over like a plate on the edge of
    a table, and the water closes, and the plate comes level again with
    nothing on it.
  dogs-fear-the-dark:
    The dogs stand and whine. They will not run into a place that they have
    not seen.
  ansa-doubts:
    "A pot," says Ansa. "I have pots."
  ansa-believes:
    The light of the coal goes up the nets and over all the faces. Nobody
    speaks. Ansa looks at it for as long as it takes to draw three breaths.

    "Hallin," she says. She unbuttons her coat. "I kept it dry. I did not know
    what I was keeping it for."
  ansa-speaks:
    "The oil went, and then the peat, and then the lamp," says Ansa. "People
    have come down those steps before and said that they had brought us
    something. Show me."
  lamp-needs-wick:
    There is nothing in the bowl to burn. A lamp wants a wick.
  lamp-needs-fire:
    You need the coal for that, with the lid off.
  lamp-needs-oil:
    The wick alone would burn for an hour. Fetch the oil first.
  lamp-catches:
    You tip the coal against the wick. It smokes. Then a flame stands up in
    the bowl, small and blue, and turns yellow, and climbs, until it is as
    tall as a child and the frost is running down the walls. From the harbour
    ice they will see it in Hallin.
  lamp-catches-dry:
    You tip the coal against the wick, and it burns with a clear small flame.
    There is no oil under it. You could go out on the harbour ice and watch it
    while it lasts.
  nowhere-to-pour:
    You did not bring it all this way to pour it out here.
  oil-goes-in:
    The oil goes into the bowl slowly, like honey, and the smell of it is the
    smell of every winter evening of your life. The cask is empty.
  cannot-pour:
    That does not pour.
  ostrey-lit:
    You walk out on to the harbour ice and turn round. Ostrey has a light in
    it. After a time, far off to the north, so low that it might be a star,
    another light goes down, and comes up, and goes down. Somebody in Hallin
    is working the shutter. They have seen you.
  one-hour:
    You stand on the harbour ice and watch the lamp of Ostrey burn for an
    hour. It is a good hour. Then there is nothing in the window but the
    night, and you turn the dogs north to fetch more oil, if there is any, if
    there is time.
  uluk-grips:
    "Don't," says Uluk. He is staring at the coal, and his fingers have gone
    white on the clay. "I can see it. While I can see it I can't let go of it."
  uluk-burned:
    "I was six," says Uluk. "There was a lamp, and a sleeve." He looks at the
    shut lid. "It's better when it's shut. Then it is only a pot."
  uluk-lets-go:
    "I thought I could do the whole road," says Uluk. "I can't go down that
    slope with it in my hands." You tell him that he has carried it further
    than anybody asked him to. He looks at the shut lid for a while. Then he
    opens his fingers, one at a time.
  uluk-goes-in:
    Uluk looks once at the slope and goes into the hut, holding the pot in
    front of him.
  uluk-hello:
    "They gave it to me because I'm careful," says Uluk. "I'm careful because
    I'm afraid of it. Hitch your dogs. I'll come and find the sled."
  uluk-nods:
    Uluk nods. He does not take his eyes off the pot.
  marrow-hello:
    "Another one for Ostrey," says Marrow. "Sit. Get warm. Then turn round.
    They're dead, and that oil is worth money." The word "money" makes him
    look at the stove.
  marrow-nods:
    "Still here," says Marrow.
  sessa-hello:
    "I'd take you over myself," says Sessa, "only there's a strap wants
    mending." She reaches for the strap and closes her hand on nothing.
  sessa-waits:
    "Ask me about the pan," says Sessa. "Ask me while you have me."
  tallow-listens:
    Tallow pricks her good ear and waits to be asked something. The sled,
    say.
  ansa-waits:
    "Well?" says Ansa.
  uluk-after:
    "Go on," says Uluk. He is holding his two empty hands up in front of him
    and looking at them. "I'll be here. I'll light nothing."
  uluk-mutters:
    "It's looking at me," says Uluk, to nobody.
  coal-stays:
    It stays in the pot, for its sake and for yours. If you want somebody to
    see it, show them the pot.
  pot-shuts:
    The coal goes on glowing in there where nobody can see it.
  coal-is-coal:
    It is a live coal. It wants air to be seen by and shelter to live, and
    that is what the lid is for.
  wind-eats-the-ember:
    The wind gets into the open pot and the coal flares white, then sinks to
    a dull red thread. It will not stand another breath of that.
  fire-lost:
    The wind puts its mouth to the pot and the coal is gone. You kneel over it
    for a long time. Then you turn the dogs, and there are two dark towns to
    think about, and forty miles to think about them in.
  no-fire-aboard:
    You are not taking a sled to Ostrey without the fire. Uluk has it, and
    Uluk is not aboard yet.
  sessa-pretends:
    "What would I want with those?" says Sessa, a little to one side of you.
    "Those are for old women. I see as well as I ever did."
  sessa-ashamed:
    You tell her that you have been watching her reach for things. Sessa says
    nothing for a time. Then her face goes dark red.

    "I'll walk down to the ice," she says. "I can find that by the slope."
  sessa-admits:
    "It is all white," says Sessa. "Not dark. People think that it's dark."
  sessa-gives-staff:
    Sessa turns the goggles over in her hands, and puts them on, and looks at
    you: at you, and not beside you.

    "Then you had better have this," she says. "I was going to keep it and
    tell everybody that I was coming with you. Set it on the ice and put your
    ear to it. Where the ice sings, don't go."
  sessa-on-the-pan:
    "The pan throws a light sled," says Sessa. "Always has, about the fifth
    stretch. Put iron on it. Then leave the iron at the foot of the ridge, or
    you'll never get up."
  sessa-on-flags:
    "Those flags are last month's," says Sessa. "The ice has moved since. The
    flags don't know that."
  sessa-on-staff:
    "It hears for you," says Sessa, and her hand closes on it. "I'll be
    needing it myself."
  sessa-on-ostrey:
    "They used to put a second lamp in the window when I was late," says Sessa.
  keeper-hello:
    "Somebody's come in," the keeper says to the dog. "Standing there with
    snow on. What does she want, eh? It'll be the ice. They always want to
    hear about the ice, once they're going out on it."
  keeper-again:
    "Still here," the keeper remarks to the dog.
  keeper-one:
    "She wants to know about the ice," the keeper says to the dog. "Shall we
    tell her? There was a night the whole pan went out from under a team."
    He stops there.
  keeper-two:
    "It sang first," he tells the dog. "High, like a glass. You heard it.
    Nobody asked you." He stops again.
  keeper-three:
    "So now you sit down when you hear it," he says to the dog, "and let them
    shout. That's my girl."
  keeper-on-team:
    "She's asking me," the keeper says to the dog, in wonder. "As if it was me
    that did the pulling. She could ask Tallow. Tallow has a tongue."
  dog-patted:
    A few tails move under the straw.
  dogs-stay-hitched:
    They are hitched, and they are happy. Leave them.
  uluk-holds-on:
    You take hold of the pot. Uluk does not let go of it. His fingers have
    locked.
  iron-or-oil:
    The iron and the oil together are more than anybody can lift. You let the
    anchor go.
  arms-full:
    You have both arms round the cask. You have no arm to spare.

before the game starts
  change the player to the driver
end before
