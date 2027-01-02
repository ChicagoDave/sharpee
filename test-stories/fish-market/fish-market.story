## A test story: several clauses for one act, read from the top. A jar that
## will not be poured for three reasons, a gull with two clauses that can both
## hold, a crate whose trait refuses, a medal the scales take only in silver or gold,
## and a verb of the story's own, MEND, with its three default responses.
## Two rooms. Written to be tested and nothing else; `fish-market.test-set.md`
## lists what it must let the tests prove.

story
  title: The Fish Market
  authors:
    Test Story
  id: fish-market
  ifid: 7D0E5B52-3A0B-4C7E-8F55-9B1C2E6A4D13
  story-version: 0.0.1
  use scoring

create the Fish Market
  a room
  north to the Ice House

  A wet stone floor under a tin roof.

  on the player whistling
    phrase gulls-scatter

create the Ice House
  a room
  south to the Fish Market

  A cold dark store.

create a cold box
  a thing, singular
  in the Fish Market
  counter ice

  A box lined with cork.

  on anyone icing while the one who acts is not in the Fish Market
    refuse no-ice-here

  on the player icing while the cold box's ice is less than 60
    set the cold box's ice to 60
    phrase box-iced

  on the player examining
    phrase box-tally with ice = the cold box's ice

create a waiting slip
  a thing, singular
  in the Fish Market
  score slip-read worth 5

  A slip with a number on it.

create Corvin
  a person
  in the Fish Market

  A man behind a counter.

  after the player showing or giving the waiting slip to Corvin
    phrase corvin-reads
    award slip-read

create a jumper lead
  a thing, singular
  in the Fish Market

  A lead with two clips.

create Ozzie
  a person
  in the Fish Market

  A driver.

  on the player asking Ozzie for the jumper lead
    refuse ozzie-keeps-it

create a rope
  a thing, singular
  in the Fish Market

  A wet rope.

create an oil cask
  a thing, singular
  in the Fish Market

  A cask.

create Ada
  a person, net-mender
  in the Fish Market

  She is mending.

create Bram
  a person, net-mender
  in the Fish Market

  He is mending.

create a rain jar aka jar
  a thing, singular, rain-holding
  in the Fish Market
  states, reversible: dry, rainy

  A jar of thick green glass.

create a beacon
  a thing, singular, scenery
  in the Fish Market
  states, reversible: low, brimming

  An iron basin on a post.

create a pump
  a thing, singular, scenery
  in the Fish Market

  A pump with a long handle.

  on the player touching
    change the rain jar to rainy
    phrase jar-filled

create a tray
  a thing, singular, scenery
  in the Fish Market
  states: full, bare

  A tin tray.

  on the player touching
    change the tray to bare
    phrase tray-cleared

create a gull
  a thing, singular, scenery
  in the Fish Market
  states: hungry, fed
  counter pecks
  counter cries

  A gull on the rail.

  on the player touching while the gull is hungry
    raise the gull's pecks by 1
    phrase gull-pecks

  on the player touching while the tray is full
    raise the gull's cries by 1
    phrase gull-cries

  on the player pushing
    change the gull to fed
    phrase gull-eats

create a ledger
  a thing, singular, scenery
  in the Fish Market

  A ledger.

  on the player examining
    phrase ledger-says with pecks = the gull's pecks with cries = the gull's cries with shoves = the crate's shoves

create a crate
  a thing, singular, scenery, roped
  in the Fish Market
  states: tied, loose
  counter shoves

  A crate of ice.

  on the player pushing
    raise the crate's shoves by 1
    phrase crate-slides

  on the player touching
    change the crate to loose
    phrase crate-untied

create some scales
  a thing, plural, scenery
  in the Fish Market

  Brass scales.

create a medal
  a thing, singular, weighable
  in the Fish Market
  states: tin, silver, gold

  A medal.

  on the player touching while the medal is tin
    change the medal to silver
    phrase medal-silvered

create a glass case
  a container, singular, openable, transparent, scenery
  in the Fish Market

  A glass case, shut tight.

create a far net
  a thing, singular
  in the glass case

  A net with a hole in it.

create the porter
  a person, playable, short-armed
  in the Fish Market

  You.

before the game starts
  change the player to the porter

define trait short-armed
  on taking while holding the oil cask
    refuse arms-full

define trait net-mender
  score thanked worth 5

  after the player thanking
    award thanked
    phrase mender-nods

define action icing
  grammar
    ice the target
  the target must be reachable

  default responses
    no answer:
      That does not want ice.

define action whistling
  grammar
    whistle

define action thanking
  grammar
    thank the friend

define topics for Ozzie
  about "jumper lead", "lead":
    phrase ozzie-on-leads

define trait roped
  on the player pushing while the crate is tied
    refuse crate-roped

define trait weighable
  on the player weighing while not (the medal is silver or the medal is gold)
    refuse scales-refuse

  on the player weighing while the medal is silver or the medal is gold
    phrase scales-tip

define trait rain-holding
  on the player pouring while not holding it
    refuse nothing-to-pour

  on the player pouring while it is dry
    refuse jar-dry

  on the player pouring while the beacon is brimming
    refuse beacon-full

  on the player pouring while the beacon is not brimming
    change the beacon to brimming
    change it to dry
    phrase beacon-filled

define action pouring
  grammar
    pour the source
    pour the source into the target
  the source must be reachable
  the target must be reachable
  default responses
    no answer:
      phrase cannot-pour

define action weighing
  grammar
    weigh the target
  the target must be reachable
  default responses
    no answer:
      phrase cannot-weigh

define action mending
  grammar
    mend or fix the target
    mend the target with the tool
  the target must be reachable
  the tool must be held

  default responses
    nothing named:
      Mend what?
    out of reach:
      You can't quite reach {the target}.
    no answer:
      phrase nothing-to-mend

define phrases en-US
  gulls-scatter:
    The gulls go up off the roof.
  no-ice-here:
    There is no ice here.
  box-iced:
    You pack the box with ice.
  box-tally:
    Ice {number:ice}.
  corvin-reads:
    Corvin reads the slip and nods.
  ozzie-keeps-it:
    Ozzie keeps hold of the lead.
  ozzie-on-leads:
    Ozzie tells you about leads.
  arms-full:
    Not with the cask in your arms.
  mender-nods:
    A nod over the net.
  nothing-to-mend:
    There is no mending in {the target}.
  nothing-to-pour:
    You have nothing in your hands to pour.
  jar-dry:
    There is no rain in the jar.
  beacon-full:
    The beacon is full to the brim.
  beacon-filled:
    The rain goes into the beacon.
  cannot-pour:
    Nothing would come of that.
  cannot-weigh:
    That will not go on the scales.
  jar-filled:
    The pump fills the jar with rain.
  tray-cleared:
    You sweep the tray bare.
  gull-pecks:
    The gull pecks you.
  gull-cries:
    The gull cries out over the tray.
  gull-eats:
    The gull gulps a herring and settles.
  ledger-says:
    Pecks {number:pecks}, cries {number:cries}, shoves {number:shoves}.
  crate-roped:
    The crate is roped down.
  crate-slides:
    The crate slides.
  crate-untied:
    You untie the crate.
  medal-silvered:
    The tin comes up silver under your thumb.
  scales-refuse:
    The scales are for gold and silver.
  scales-tip:
    The scales tip.
