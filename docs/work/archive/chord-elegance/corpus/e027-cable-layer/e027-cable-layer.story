story
  title: The Cable Layers
  id: cable-layers
  story-version: 1.0.0
  ifid: 4E1B7B52-90C6-4D0B-8E55-27A3C0E2F027
  authors:
    The Chord Elegance Corpus
  description: A telegraph cable ship in the 1860s, a signal that keeps dying, and a fault that somebody made by hand.
  states: laying, silent, hauled, named, spliced
  use expanses
  use sailing
  when holding expires
    change the Constant Anne to steaming
    change the cable ends to raw-ended
    move the cable ends offstage
    restart Captain Orde's pause
    phrase time-gone
  end when
  prologue:
    Nine hundred miles of cable lie behind the Constant Anne, and eleven hundred are still coiled in her tank. Twice this week the signal has died, and twice the hands have hauled back the cable, cut out the bad length and gone on.

    You are the junior electrician. This morning there are not hands enough at the paying-out drum, and they have sent for you.

import "deck"
import "below"
import "water"
import "drum"
import "wire"
import "proof"
import "splice"
import "people"

create the junior electrician aka junior, electrician, myself
  a person
  playable
  remembers Chief Whitlock
  remembers Miss Farrow
  remembers Splicer Doyle
  remembers Captain Orde
  remembers Tolley
  starts in the Drum Platform

  You have a coat with the company's buttons on it, ink on one cuff, and eight months at the work.

before the game starts
  change the player to the junior electrician
  start Captain Orde's pause
end before
