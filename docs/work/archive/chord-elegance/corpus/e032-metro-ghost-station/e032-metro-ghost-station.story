story
  title: The Closed Station
  id: e032-metro-ghost-station
  story-version: 1.0.0
  ifid: 6E1D6B0A-3C52-4F0B-9A77-E0325C1932AA
  authors:
    The Corpus Writers
  description: A station that closed in 1932 is on nobody's map, and the trains slow down as they pass it.
  states: running, halted
  on every turn while beside-the-line and the eastbound rail's traffic is rumbling
    phrase a-train-somewhere
  end on
  on every turn while beside-the-line and the eastbound rail's traffic is singing
    phrase a-train-somewhere
  end on
  on every turn while beside-the-line and the eastbound rail's traffic is roaring
    phrase a-train-goes-through
  end on
  prologue:
    It is ten past one in the morning, and the last trains are carrying ballast instead of people.
    Somewhere between Cordwain Road and Harbour Cross every driver on the line takes his hand
    off the controller. The trains slow, for no reason anyone will write down, and then they go on.

    You are the track inspector. You have been sent to find the reason.

import "places/cordwain"
import "places/tunnels"
import "places/vesper"
import "places/archive"
import "people/railway"
import "people/colette"
import "words/colette-voices"
import "words/phrases"

create Ines Tollary aka Ines, Tollary
  a person, proper
  playable
  pronouns she
  starts in the Concourse
  carries the handlamp

  Orange coat, steel toecaps, and a card that says you may go anywhere on the line.

before the game starts
  change the player to Ines Tollary
  start the eastbound rail's traffic
end before
