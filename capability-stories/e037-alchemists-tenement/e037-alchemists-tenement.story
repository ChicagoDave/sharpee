story
  title: The Tenement of Small Magics
  id: e037-alchemists-tenement
  story-version: 1.0.0
  ifid: 3C7E1A52-8D0F-4B61-A4E9-52F0B7D6C137
  states, reversible: ordinary, meeting, kept
  authors:
    The Chord Elegance Corpus
  description: A caretaker, an apartment block, and what comes of tipping magic down the sink.
  prologue:
    Tansy Court has four floors, five tenants and one set of pipes. The advertisement said "some light plumbing". It did not say what was in the plumbing.
    {br}{br}Mr Pell, the caretaker before you, has retired to the seaside in something of a hurry. The office is yours now: west of the entrance hall, just inside the front door.

  on every turn while one chance in 16
    phrase pipes-in-the-basement when the player is in the Basement
    phrase pipes-on-the-ground-floor when the player is in the Ground Floor
    phrase pipes-on-the-first-floor when the player is in the First Floor
    phrase pipes-on-the-second-floor when the player is in the Second Floor
    phrase pipes-on-the-top-floor when the player is in the Top Floor
  end on

  on every turn while the Dregs is climbing
    raise the Dregs's pressure by 1
    raise the Dregs's level by 1 when dregs-surge
    phrase dregs-at-first when dregs-surge and the Dregs's level is 1
    phrase dregs-at-second when dregs-surge and the Dregs's level is 2
    phrase dregs-at-top when dregs-surge and the Dregs's level is 3
    set the Dregs's pressure to 0 when dregs-surge
    lose dregs-in-the-tank when the Dregs's level is 4
  end on

import "verbs"

import "tenants/dragomir"

import "tenants/achterberg"

import "tenants/felix"

import "tenants/ola"

import "tenants/hasp"

import "floors/ground"

import "floors/basement"

import "floors/first"

import "floors/second"

import "floors/top"

import "voices/house"

create the caretaker aka me, myself, self
  a person
  playable
  starts in the Front Steps

  You have sensible shoes and a new job.

before the game starts
  change the player to the caretaker
end before

define phrases en-US
  dregs-at-first:
    There is a long wet heave inside the walls, all the way up to the first floor. The Dregs are climbing. Mr Pell's drain cock would take them down again.
  dregs-at-second:
    Something hauls itself up behind the plaster. The Dregs have reached the second floor. The drain cock in the boiler room would take them down again.
  dregs-at-top:
    The whole building shudders. The Dregs are on the top floor, just below the water tank. If they get into that, it is all over. The drain cock in the boiler room is the thing to pull, and soon.
  dregs-in-the-tank:
    High overhead there is a heavy, satisfied splash. The Dregs are in the tank, and out of every tap in Tansy Court comes something grey that knows your name. By evening the council has put a red sign on the door. The building is condemned, and Mr Achterberg did not even need his vote.
