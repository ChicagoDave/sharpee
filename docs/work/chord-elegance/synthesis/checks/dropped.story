story
  title: Dropped
  id: dropped
  story-version: 0.0.1
  authors:
    Test Story
  description: Small checks.

define action sighting
  grammar
    sight
  the player must be in the Yard or in the Barn: not-here
  phrase sighted

define action checking
  grammar
    check
  phrase coin-in-yard when the coin is in the Yard
  phrase sure when Rook knows the-row, certain

define action judging
  grammar
    judge
  select on the lamp's state
    when red or green
      phrase stop-or-go
    when blue
      phrase is-blue
  end select

define trait loaded
  on the player pushing
    phrase push-begins
    set its burden to 9
    phrase push-ends
  end on
end trait

create the Yard
  a room
  north to the Barn

  A yard.

create the Barn
  a room
  south to the Yard

  A barn.

create the lamp
  a thing, singular, scenery
  in the Yard
  states, reversible: red, green, blue

  A lamp.

  on the player touching
    change the lamp to green
    phrase now-green
  end on

create the sledge
  a thing, singular, scenery, loaded
  in the Yard
  counter burden starts 3

  A sledge.

create the coin
  a thing, singular
  in the Yard

  A coin.

create the hat
  a thing, singular
  in the Yard

  A hat.

create Rook
  a person, proper
  in the Barn
  states: shut, open
  mood calm
  knows the-row, witnessed, suspects

  Rook.

  influence weight, passive, room
    phrase rook-looms on witnessed
  end influence

  influence frown, passive, room
    phrase rook-frowns on witnessed
  end influence

  on the player giving
    refuse rook-no
  end on

  on the player giving the coin
    phrase rook-takes-coin
  end on

define phrase rook-looms, cycling
  ROOK LOOMS, ONE.
or
  ROOK LOOMS, TWO.
end phrase

define phrase rook-frowns while Rook is open
  ROOK FROWNS THOUGH THE GATE IS SHUT.
end phrase

define topics for Rook
  about "weather":
    phrase rook-weather
  about "harvest":
    phrase weather-discussed when weather was discussed
  about "barley":
    phrase weather-fresh when weather is fresh
    phrase harvest when weather is not fresh
  about "oats":
    phrase weather-stale when weather is stale
    phrase harvest when weather is not stale
end topics


define conversation the-secret for Rook
  about "secret"
  opens when Rook is open
  beat:
    phrase rook-secret
  conclusion:
    phrase rook-secret-two
end conversation

define topics for Moll
  about "choice":
    phrase rook-weather
    then asks moll-choice
end topics

define exchange moll-choice for Moll
  answer "yes":
    phrase rook-weather
  on leaving:
    phrase rook-calls
end exchange

create Moll
  a person, proper
  in the Barn
  mood calm

  Moll.

create Ives
  a person, proper
  playable
  starts in the Yard

  You.

define phrases en-US
  not-here:
    NOT HERE.
  sighted:
    SIGHTED.
  coin-in-yard:
    COIN IN YARD.
  sure:
    ROOK IS CERTAIN.
  harvest:
    HARVEST.
  weather-discussed:
    WEATHER WAS DISCUSSED.
  weather-fresh:
    WEATHER IS FRESH.
  weather-stale:
    WEATHER IS STALE.
  stop-or-go:
    RED OR GREEN.
  is-blue:
    BLUE.
  push-begins:
    PUSH BEGINS.
  push-ends:
    PUSH ENDS.
  now-green:
    NOW GREEN.
  rook-no:
    ROOK REFUSES.
  rook-takes-coin:
    ROOK WANTS THE COIN.
  rook-weather:
    ON THE WEATHER.
  rook-calls:
    CALLED AFTER YOU.
  rook-secret:
    THE SECRET, ONE.
  rook-secret-two:
    THE SECRET, TWO.

before the game starts
  change the player to Ives
end before
