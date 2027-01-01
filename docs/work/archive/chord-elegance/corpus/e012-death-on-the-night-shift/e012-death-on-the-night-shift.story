story
  title: The Night Shift
  id: e012-death-on-the-night-shift
  ifid: 3E7A9C14-52B8-4D0F-9A61-C0D8E4B7F212
  story-version: 1.0.0
  authors:
    The Chord Elegance Corpus
  description: The foreman is dead in the proving room, and the bread still has to go out at five.
  prologue:
    November 1984. Twenty past two on a Thursday night, though by the calendar it has been Friday for a while.

    You came to Ormerod's to load a van. Instead Magda met you at the bay door with flour to her elbows and said that Len Garside was dead in the proving room, that the bridge at Holme was under water, and that the police would be here at five, when it went down.

    "Bread goes at five as well," she said. "Two of us have rung round. There's nobody else coming. So you can stand there, love, or you can help."

    You are only the driver. People say things to a driver.

  on every turn while the driver is fasting
    raise the driver's emptiness by 1
    phrase feeling-peckish when the driver's emptiness is 40
    phrase feeling-hungry when the driver's emptiness is 70
    phrase feeling-shaky when the driver's emptiness is 95
  end on

  on every turn while the oven is not cold
    raise the oven's minutes by 1
    phrase oven-bell when the oven is baking and the oven's minutes is at least 15
    change the oven to ready when the oven is baking and the oven's minutes is at least 15
    phrase oven-smell when the oven is ready and the oven's minutes is 30
    raise the oven's burnt by 1 when the oven's minutes is at least 35
    phrase batch-burns when the oven's minutes is at least 35 and the oven's burnt is less than 3
    lose cold-oven when the oven's burnt is at least 3
    change the oven to baking when the oven's minutes is at least 35
    set the oven's minutes to 0 when the oven's minutes is at least 35
  end on

  on every turn while not Old Benny is here
    raise Old Benny's rounds by 1
    move Old Benny to the Canteen when Old Benny's rounds is 6
    move Old Benny to the Back Stairs Foot when Old Benny's rounds is 12
    move Old Benny to the Flour Store when Old Benny's rounds is 18
    move Old Benny to the Back Stairs Foot when Old Benny's rounds is 24
    set Old Benny's rounds to 0 when Old Benny's rounds is 24
    phrase benny-comes-in when Old Benny is here
  end on

  on every turn while Old Benny is here and not Old Benny remembers the driver
    phrase benny-new-face
  end on

## The case against Magda needs all three: what fell, whose apron, and who
## was seen.

define condition case-made: Old Benny is sorted and Magda's apron is matched and Curtis is spoken

define condition told-who-is-here: Shireen knows lens-death or Shireen knows curtis-blamed

define condition still-to-load: it is a batch and it is not in the van
define condition oven-load: it is a batch and it is in the oven
define condition just-drawn: the oven is not cold and no oven-load
define condition van-tray: it is a batch and it is in the van

import "verbs"
import "ground-floor"
import "upstairs"
import "oven-and-mixer"
import "aprons"
import "magda"
import "curtis"
import "benny"
import "shireen"
import "words"

create the driver
  a person
  playable
  starts in the Loading Bay
  carries the docket
  states: fasting, fed
  counter emptiness

  A brown warehouse coat, a biro behind one ear, and boots that have been wet since Holme.

create the docket aka clipboard, list
  a thing, singular

  Three lines, one round. TINS. COBS. RYE. Underneath, for want of anywhere else to write it, you have started another list.

  after the player examining
    phrase none-ticked when no van-tray
    each van-tray
      phrase ticked-off with tray = the match
    end each
  end after

  phrase detail while Old Benny is sorted:
    Something heavy fell in the sack bay tonight.
  phrase detail while Magda's apron is matched:
    Len and Magda both have loft rye on their aprons.
  phrase detail while Curtis is spoken:
    Curtis saw Magda come out of the proving room at one, grey to the shoulders.

define sequence the night
  at turn 10
    phrase half-past-two
  at turn 40
    phrase three-oclock
  at turn 70
    phrase half-past-three
  at turn 100
    phrase four-oclock
  at turn 130
    phrase half-past-four
  at turn 150
    phrase ten-to-five
  at turn 160
    lose five-oclock
end sequence

before the game starts
  change the player to the driver
end before
