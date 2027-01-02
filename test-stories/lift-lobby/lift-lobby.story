## The Lift Lobby: talking (ADR-423 changes 23 to 29). One room, a lift man,
## a professor and the lift's own voice. What it has to let the tests prove is
## in lift-lobby.test-set.md.

story
  title: The Lift Lobby
  authors:
    The Sharpee test suite
  id: lift-lobby
  story-version: 1.0.0

create the Lift Lobby
  a room

  Brass doors, a brass lever beside them, and a stool.

create Alex
  a person
  playable
  in the Lift Lobby
  carries the sandwich

  You have an appointment upstairs.

before the game starts
  change the player to Alex

create the lift aka doors
  a thing, singular
  in the Lift Lobby
  states, reversible: unfit, fit

  A cage behind brass doors.

create the lever
  a thing, singular
  in the Lift Lobby

  It is down.

  on the player pulling the lever while the lift is unfit
    change the lift to fit
    phrase lift-hums

  on the player pulling the lever while the lift is fit
    change the lift to unfit
    phrase lift-dies

create the sandwich
  a thing, singular, edible

  Cheese and pickle.

create Ozzie aka lift man
  a person
  in the Lift Lobby
  states, reversible: awake, asleep

  The lift man, on his stool.

  on the player asking or telling Ozzie about anything while Ozzie is asleep
    phrase ozzie-grunts

  on the player touching Ozzie while Ozzie is asleep
    change Ozzie to awake
    phrase ozzie-wakes

  on the player touching Ozzie while Ozzie is awake
    change Ozzie to asleep
    phrase ozzie-nods-off

  after the player asking or telling Ozzie about anything while Ozzie is awake
    phrase ozzie-checks-watch

  after the player giving the sandwich to Ozzie
    phrase ozzie-thanks
    Ozzie asks which-floor when the lift is fit

  default responses
    no answer:
      phrase ozzie-shrugs

  phrase ozzie-shrugs while the lift is fit:
    "Ask me once we're moving."

  phrase ozzie-shrugs while the lift is unfit:
    "Couldn't say."

define topics for Ozzie
  about the lift:
    phrase ozzie-on-the-lift
    first time
      Ozzie invites which-floor

  about "the boss" while the lift is unfit:
    refuse ozzie-hushes

  about "the boss" while the lift is fit:
    phrase ozzie-gossips

define exchange which-floor for Ozzie
  answer "ground", "g" while the lift is fit:
    phrase ozzie-rings-down

  answer "ground", "g" while the lift is unfit:
    phrase ozzie-laughs

define conversation the-old-days for Ozzie, passive
  about "the old days"
  beat:
    phrase days-one
  beat, when asked:
    phrase days-two
  beat, when asked:
    phrase days-three
  conclusion:
    phrase days-done

create Professor Wick aka Wick, professor
  a person
  in the Lift Lobby

  Tweed, and a notebook full of birds.

define greetings for Professor Wick
  first time while the lift is unfit:
    phrase wick-grumbles

  first time while the lift is fit:
    phrase wick-beams

define topics for Professor Wick
  told about "the swallow":
    phrase wick-writes-it-down

  asked about "the swallow":
    phrase wick-lectures

create a lift voice aka voice
  a person
  pronouns it
  in the Lift Lobby

  It comes from a grille above the doors.

  on the player talking
    phrase voice-asks
    the lift voice asks floor-please

define exchange floor-please for the lift voice
  answer "ground", "g" while the lift is fit:
    phrase voice-going-down

  answer "ground", "g" while the lift is unfit:
    phrase voice-regrets

define phrase lift-hums
  Behind the doors something begins to hum.

define phrase lift-dies
  The hum stops.

define phrase ozzie-grunts
  Ozzie grunts, and sleeps on.

define phrase ozzie-nods-off
  Ozzie settles on the stool. His chin drops.

define phrase ozzie-wakes
  Ozzie opens one eye, and then the other.

define phrase ozzie-checks-watch
  He looks at his watch.

define phrase ozzie-thanks
  "Cheese," says Ozzie. "Lovely."

define phrase ozzie-on-the-lift
  "Forty years I've run her," says Ozzie. "You going up, or down?"

define phrase ozzie-hushes
  "Not now," says Ozzie. "He can hear you through the shaft."

define phrase ozzie-gossips
  "He takes the stairs," says Ozzie, under the hum. "Every day."

define phrase ozzie-rings-down
  Ozzie rings twice for the ground floor.

define phrase ozzie-laughs
  "You're on it," says Ozzie, "and she's not going anywhere."

define phrase days-one
  "There were six of us on the lifts," says Ozzie.

define phrase days-two
  "Then they put in the buttons," says Ozzie.

define phrase days-three
  "And then there was me," says Ozzie.

define phrase days-done
  Ozzie looks at the lever for a while. "Anyway," he says.

define phrase wick-grumbles
  "It is stuck again," says Professor Wick.

define phrase wick-beams
  "It is working!" says Professor Wick.

define phrase wick-writes-it-down
  Professor Wick writes down every word. "A swallow? In here?"

define phrase wick-lectures
  "It winters in Africa," says Professor Wick, and goes on for some time.

define phrase voice-asks
  A click, from above. "Which floor, please?"

define phrase voice-going-down
  "Going down," says the voice.

define phrase voice-regrets
  "We regret," says the voice, and does not say what.
