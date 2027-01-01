story
  title: The Weighing
  id: e017-feather-and-scale
  story-version: 1.0.0
  ifid: 3E6B7F0A-51C2-4D8E-9A37-0C4F2B8D6E17
  authors:
    Claude
  description: A dead tax collector, a heavy heart, and a great many doors.
  prologue:
    You were Ankhu, Collector of the Grain Tax in the Heron District, and for thirty years no one was pleased to see you. Then you died, in the spring, of a fishbone.{br}
    Your family did it properly. They paid for the linen and the natron, the priest and the painted box. Now the last footsteps have gone up the shaft, the sand has been poured back in, and you find that you are sitting up.{br}
    You are holding something in your two hands. It is your heart. It has always been said that hearts are weighed here. You used to weigh things for a living, and you do not like the feel of this one at all.

  on every turn while the player is in the Gates and one chance in 5
    phrase far-sharpening
  end on
  on every turn while the player is in the Reeds and one chance in 4
    phrase wings-overhead
  end on

import "regions/words"
import "regions/tomb"
import "regions/river"
import "regions/gates"
import "regions/wrongs"
import "regions/baker"
import "regions/reeds"
import "regions/court"

create Ankhu aka me, myself, collector
  a person, proper
  playable
  pronouns he
  starts in the Burial Chamber
  carries the heart
  carries the rod of office

  You are wrapped in good linen, wound by someone who was being paid by the day. You feel no hunger and no cold. You feel your heart, because you are carrying it.

create the heart
  a thing, singular, not-for-eating
  counter burden starts 4 between 0 and 4

  It is your own heart, the size of your fist, dark as a date.

  phrase detail while the heart's burden is 4:
    There are four stones' weight of wrong in it. You could name them without trying: the field, the measure, the grain, the baker.

  phrase detail while the heart's burden is 3:
    There are three stones' weight of wrong left in it.

  phrase detail while the heart's burden is 2:
    There are two stones' weight of wrong left in it. You can hold it in one hand now.

  phrase detail while the heart's burden is 1:
    There is one stone's weight of wrong left in it, lying at the bottom like a pebble in a cup.

  phrase detail while the heart's burden is 0:
    There is nothing in it now but the heart. It weighs what a bird weighs.

  after the player putting the trial balance
    phrase trial-four when the heart's burden is 4
    phrase trial-some when the heart's burden is more than 0 and the heart's burden is less than 4
    phrase trial-level when the heart's burden is 0
  end after

  after the player putting the great scale
    phrase heart-level when the heart's burden is 0
    change the great scale to level when the heart's burden is 0
    phrase heart-hushed when heart-keeps-quiet
    change the great scale to hushed when heart-keeps-quiet
    lose heart-eaten when the heart's burden is more than 0 and not heart-keeps-quiet
  end after

define condition heart-keeps-quiet: the heart's burden is more than 0 and the scarab is in the great scale

define phrases en-US
  far-sharpening:
    Somewhere not far off, somebody is putting an edge on a knife, taking care over it.
  wings-overhead:
    Wings go over, low down, and you do not see whose.
  trial-four:
    You lay your heart in the pan. It goes down like a bucket down a well, and the brass feather flies up and hits the beam. Several people on the benches look at the ceiling.
  trial-some:
    You lay your heart in the pan. It still goes down, but slowly, like a man sitting on a chair he does not trust.
  trial-level:
    You lay your heart in the pan. The two pans swing, and stop, and are level.

create the rod of office aka rod, staff
  a thing, singular of rods of office, not-for-eating

  An acacia rod banded with copper. For thirty years you had only to lean it against a door. You have not once put it down since they gave it to you, and they buried you holding it.

before the game starts
  change the player to Ankhu
end before
