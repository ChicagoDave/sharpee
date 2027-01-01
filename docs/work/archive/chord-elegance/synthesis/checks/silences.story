story
  title: Silences
  id: silences
  story-version: 0.0.1
  authors:
    Test Story
  description: Small checks.
  use scoring

define action sighting
  grammar
    sight
  otherwise refuse no-sight

define action wandering
  grammar
    wander
  phrase wander-begins
  select on the player's location
    when the Yard
      phrase arm-yard
    when the Barn
      phrase arm-barn
  end select
  phrase wander-ends

define trait gem
  score found worth 5
  on the player touching
    award found
    phrase gem-found
  end on
end trait

define timer stroll
  first
    STROLL ONE.
  second
    STROLL TWO.
  third
    STROLL THREE.
  fourth
    STROLL FOUR.
end timer

create the Yard
  a room
  north to the Barn

  A yard.

  after the player sighting
    phrase yard-sighted
  end after

create the Barn
  a room
  south to the Yard

  A barn.

create the ruby
  a thing, singular, gem
  in the Yard

  A ruby.

create the pearl
  a thing, singular, gem
  in the Yard

  A pearl.

create the tray
  a supporter, singular, scenery
  in the Yard

  A tray.

create the coin
  a thing, singular
  in the Yard

  A coin.

  after the player putting while the coin is in the tray
    phrase head-while
  end after

  after the player touching
    start stroll
    phrase coin-start
  end after

  on the player pushing
    stop stroll
    phrase coin-stop
  end on

create the cap
  a thing, singular, wearable
  in the Yard

  A cap.

  on the player taking
    refuse not-yours
  end on

create the dial
  a thing, singular, scenery, settable
  in the Yard
  states, reversible: low, middling, high

  A dial.

  phrase detail while the dial is low:
    IT IS LOW.
  phrase detail while the dial is middling:
    IT IS MIDDLING.
  phrase detail while the dial is high:
    IT IS HIGH.

create Rook
  a person, proper
  in the Yard
  states: shut, open
  mood calm

  Rook.

  on the player asking
    refuse rook-will-not
  end on

define topics for Rook
  about "weather":
    phrase rook-weather
  about "choice":
    select on Rook's state
      when shut
        phrase rook-asks
        then asks the-choice
      when open
        phrase rook-weather
    end select
end topics

define exchange the-choice for Rook
  answer "yes":
    phrase rook-weather
  on leaving:
    phrase rook-calls
end exchange

define conversation the-secret for Rook
  about "secret"
  opens when Rook is open
  beat:
    phrase rook-secret
  conclusion:
    phrase rook-secret-two
end conversation

define greetings for Rook
  first time: phrase rook-hello
  on return: phrase rook-again
end greetings

create Ives
  a person, proper
  playable
  starts in the Yard

  You.

define phrases en-US
  no-sight:
    NOTHING TO SIGHT.
  yard-sighted:
    YARD SIGHTED.
  wander-begins:
    WANDER BEGINS.
  wander-ends:
    WANDER ENDS.
  arm-yard:
    ARM YARD.
  arm-barn:
    ARM BARN.
  gem-found:
    GEM FOUND.
  head-while:
    HEAD WHILE RAN.
  coin-start:
    STROLL STARTED.
  coin-stop:
    STROLL STOPPED.
  not-yours:
    NOT YOURS.
  rook-will-not:
    ROOK WILL NOT SPEAK.
  rook-weather:
    ROOK ON THE WEATHER.
  rook-asks:
    ROOK ASKS.
  rook-calls:
    ROOK CALLS AFTER YOU.
  rook-secret:
    THE SECRET, ONE.
  rook-secret-two:
    THE SECRET, TWO.
  rook-hello:
    ROOK SAYS HELLO.
  rook-again:
    ROOK SAYS HELLO AGAIN.

before the game starts
  change the player to Ives
end before
